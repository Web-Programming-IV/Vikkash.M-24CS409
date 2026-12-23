const assert = require('node:assert/strict');
const { after, before, test } = require('node:test');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const jwt = require('jsonwebtoken');
const { startServer } = require('../server');
const Expense = require('../models/Expense');
const Room = require('../models/Room');
const User = require('../models/User');

let server;
let baseUrl;
let token;
let room;
let users;
let outsiderToken;
let mongoServer;

before(async () => {
  process.env.JWT_SECRET = 'test-only-secret-that-is-at-least-32-characters';
  mongoServer = await MongoMemoryServer.create({ instance: { launchTimeout: 60000 } });
  process.env.MONGO_URI = mongoServer.getUri();
  process.env.PORT = '0';
  server = await startServer();
  await Room.createIndexes();
  users = await User.create([
    { name: 'Avery Roommate', email: 'avery@example.test', password: 'safe-test-password-1' },
    { name: 'Blair Roommate', email: 'blair@example.test', password: 'safe-test-password-2' },
    { name: 'Casey Roommate', email: 'casey@example.test', password: 'safe-test-password-3' },
    { name: 'Drew Roommate', email: 'drew@example.test', password: 'safe-test-password-4' },
    { name: 'Outside User', email: 'outside@example.test', password: 'safe-test-password-5' },
  ]);
  room = await Room.create({
    roomName: 'Integration Test Room',
    createdBy: users[0]._id,
    members: users.slice(0, 4).map((user) => user._id),
  });
  await Expense.insertMany([
    {
      title: 'January rent',
      amount: 1200,
      category: 'Rent',
      paidBy: users[0]._id,
      room: room._id,
      date: new Date('2026-01-15T12:00:00.000Z'),
      shares: users.slice(0, 4).map((user, index) => ({
        member: user._id,
        amount: 300,
        paid: index === 0 || index === 2,
      })),
    },
    {
      title: 'February groceries',
      amount: 100,
      category: 'Groceries',
      paidBy: users[1]._id,
      room: room._id,
      date: new Date('2026-02-05T12:00:00.000Z'),
      shares: users.slice(0, 4).map((user, index) => ({
        member: user._id,
        amount: 25,
        paid: index < 2,
      })),
    },
    {
      title: 'February electricity',
      amount: 200,
      category: 'Electricity',
      paidBy: users[2]._id,
      room: room._id,
      date: new Date('2026-02-10T12:00:00.000Z'),
      shares: users.slice(0, 4).map((user, index) => ({
        member: user._id,
        amount: 50,
        paid: index === 0 || index === 2,
      })),
    },
    {
      title: 'March Wi-Fi',
      amount: 80,
      category: 'Wi-Fi',
      paidBy: users[3]._id,
      room: room._id,
      date: new Date('2026-03-01T12:00:00.000Z'),
      shares: users.slice(0, 4).map((user) => ({
        member: user._id,
        amount: 20,
        paid: true,
      })),
    },
  ]);
  token = jwt.sign({ userId: users[0]._id.toString() }, process.env.JWT_SECRET);
  outsiderToken = jwt.sign({ userId: users[4]._id.toString() }, process.env.JWT_SECRET);
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (server) {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
  await mongoose.disconnect();
  if (mongoServer) await mongoServer.stop();
});

test('health endpoint responds', async () => {
  const response = await fetch(`${baseUrl}/api/health`);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: 'ok', database: 'connected' });
});

test('private analytics endpoints require a JWT', async () => {
  const response = await fetch(`${baseUrl}/api/analytics/rooms/${room._id}/summary`);
  assert.equal(response.status, 401);
  assert.match((await response.json()).message, /token is required/i);
});

test('protected room listing rejects requests without a JWT', async () => {
  const response = await fetch(`${baseUrl}/api/rooms`);
  assert.equal(response.status, 401);
});

test('rejects malformed room IDs before querying MongoDB', async () => {
  const response = await fetch(`${baseUrl}/api/analytics/rooms/not-an-object-id/summary`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.equal(response.status, 400);
  assert.match((await response.json()).message, /invalid room id/i);
});

test('validates query parameters before attempting a database request', async () => {
  const response = await fetch(`${baseUrl}/api/analytics/rooms/${room._id}/expenses?page=0`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.equal(response.status, 400);
  assert.match((await response.json()).message, /Page must be between/);
});

test('aggregation endpoint returns actual room, payer, member, category, monthly, and payment totals', async () => {
  const response = await fetch(`${baseUrl}/api/analytics/rooms/${room._id}/summary`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.equal(response.status, 200);
  const { summary } = await response.json();

  assert.deepEqual(summary.totals, {
    expenseCount: 4,
    totalAmount: 1580,
    averageAmount: 395,
  });
  assert.equal(summary.byPayer.find((item) => item.name === 'Avery Roommate').paidAmount, 1200);
  assert.equal(summary.byMember.length, 4);
  assert.ok(summary.byMember.every((item) => item.allocatedAmount === 395));
  assert.equal(summary.byCategory.find((item) => item.category === 'Groceries').totalAmount, 100);
  assert.deepEqual(summary.byMonth.map((item) => item.period), ['2026-01', '2026-02', '2026-03']);
  assert.equal(summary.byPaymentStatus.find((item) => item.status === 'Paid').totalAmount, 830);
  assert.equal(summary.byPaymentStatus.find((item) => item.status === 'Unpaid').totalAmount, 750);
});

test('filters, sorts, and paginates expenses in MongoDB', async () => {
  const query = new URLSearchParams({
    startDate: '2026-02-01',
    endDate: '2026-02-28',
    paid: 'false',
    sortBy: 'amount',
    sortOrder: 'asc',
    page: '1',
    pageSize: '1',
  });
  const firstResponse = await fetch(
    `${baseUrl}/api/analytics/rooms/${room._id}/expenses?${query}`,
    { headers: { Authorization: `Bearer ${token}` } },
  );
  assert.equal(firstResponse.status, 200);
  const firstPage = await firstResponse.json();
  assert.equal(firstPage.pagination.total, 2);
  assert.equal(firstPage.pagination.pageCount, 2);
  assert.equal(firstPage.expenses[0].title, 'February groceries');

  query.set('page', '2');
  const secondResponse = await fetch(
    `${baseUrl}/api/analytics/rooms/${room._id}/expenses?${query}`,
    { headers: { Authorization: `Bearer ${token}` } },
  );
  const secondPage = await secondResponse.json();
  assert.equal(secondPage.expenses[0].title, 'February electricity');
});

test('room analytics do not disclose data to non-members', async () => {
  const response = await fetch(`${baseUrl}/api/analytics/rooms/${room._id}/summary`, {
    headers: { Authorization: `Bearer ${outsiderToken}` },
  });
  assert.equal(response.status, 404);
  assert.deepEqual(await response.json(), { message: 'Room not found.' });
});

test('index endpoint reports the indexes present in the isolated MongoDB database', async () => {
  const response = await fetch(`${baseUrl}/api/analytics/rooms/${room._id}/indexes`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.equal(response.status, 200);
  const { indexes } = await response.json();
  const names = indexes.map((index) => index.name);

  assert.ok(names.includes('room_date'));
  assert.ok(names.includes('room_category_date'));
  assert.ok(names.includes('room_paid_date'));
  assert.ok(names.includes('room_amount'));
});

test('explain endpoint returns execution statistics for an authorized query', async () => {
  const response = await fetch(`${baseUrl}/api/analytics/rooms/${room._id}/expenses/explain`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.equal(response.status, 200);
  const result = await response.json();

  assert.ok(result.winningPlan?.stage);
  assert.equal(typeof result.executionStats.totalDocsExamined, 'number');
  assert.equal(typeof result.executionStats.nReturned, 'number');
});

test('registration and login return a token without exposing the password hash', async () => {
  const registration = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'New Test User',
      email: 'new-user@example.test',
      password: 'another-safe-test-password',
    }),
  });
  assert.equal(registration.status, 201);
  const registered = await registration.json();
  assert.ok(registered.token);
  assert.equal(Object.hasOwn(registered.user, 'password'), false);

  const loginResponse = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'avery@example.test', password: 'safe-test-password-1' }),
  });
  assert.equal(loginResponse.status, 200);
  assert.ok((await loginResponse.json()).token);
});

test('returns a JSON error for malformed request bodies', async () => {
  const response = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{invalid',
  });
  assert.equal(response.status, 400);
  assert.match((await response.json()).message, /valid JSON/i);
});

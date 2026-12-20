const assert = require('node:assert/strict');
const { after, before, test } = require('node:test');
const jwt = require('jsonwebtoken');
const { app } = require('../server');

let server;
let baseUrl;
let token;

before(async () => {
  process.env.JWT_SECRET = 'test-only-secret-that-is-at-least-32-characters';
  token = jwt.sign({ userId: '507f1f77bcf86cd799439011' }, process.env.JWT_SECRET);
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
});

test('health endpoint responds without a database connection', async () => {
  const response = await fetch(`${baseUrl}/api/health`);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: 'ok' });
});

test('private room list requires a JWT', async () => {
  const response = await fetch(`${baseUrl}/api/rooms`);
  assert.equal(response.status, 401);
  assert.match((await response.json()).message, /token is required/i);
});

test('private expense reads require a JWT', async () => {
  const response = await fetch(`${baseUrl}/api/expenses/room/507f1f77bcf86cd799439011`);
  assert.equal(response.status, 401);
  assert.match((await response.json()).message, /token is required/i);
});

test('room-specific reads reject malformed room IDs before querying MongoDB', async () => {
  const response = await fetch(`${baseUrl}/api/expenses/room/not-an-object-id`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.equal(response.status, 400);
  assert.match((await response.json()).message, /invalid room id/i);
});


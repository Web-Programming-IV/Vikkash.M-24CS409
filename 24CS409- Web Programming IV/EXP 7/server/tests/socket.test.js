const assert = require('node:assert/strict');
const http = require('node:http');
const jwt = require('jsonwebtoken');
const { after, before, test } = require('node:test');
const { Server } = require('socket.io');
const { io: createClient } = require('socket.io-client');
const attachSocketHandlers = require('../sockets/socketHandler');
const { roomChannel } = require('../utils/roomEvents');

process.env.JWT_SECRET = 'test-only-secret-key-with-at-least-thirty-two-characters';

const ROOM_A = 'aaaaaaaaaaaaaaaaaaaaaaaa';
const ROOM_B = 'bbbbbbbbbbbbbbbbbbbbbbbb';
const USER_A = '111111111111111111111111';
const USER_B = '222222222222222222222222';
const userRecords = new Map([
  [USER_A, { _id: USER_A, name: 'Arun' }],
  [USER_B, { _id: USER_B, name: 'Bala' }],
]);
const memberships = new Map([
  [ROOM_A, new Set([USER_A, USER_B])],
  [ROOM_B, new Set([USER_B])],
]);

let server;
let io;
let origin;
let presenceByRoom;

function tokenFor(userId) {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '5m' });
}

function connect(token) {
  return new Promise((resolve, reject) => {
    const socket = createClient(origin, {
      auth: { token },
      reconnection: false,
      timeout: 3000,
    });
    socket.once('connect', () => resolve(socket));
    socket.once('connect_error', (error) => {
      socket.close();
      reject(error);
    });
  });
}

function joinRoom(socket, roomId) {
  return new Promise((resolve) => {
    socket.emit('room:join', { roomId }, resolve);
  });
}

function waitForPresence(socket, predicate) {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      socket.off('user:presence', listener);
      reject(new Error('Timed out waiting for presence update.'));
    }, 2500);
    function listener(payload) {
      if (!predicate(payload)) return;
      clearTimeout(timeout);
      socket.off('user:presence', listener);
      resolve(payload);
    }
    socket.on('user:presence', listener);
  });
}

before(async () => {
  server = http.createServer();
  io = new Server(server);
  const UserModel = {
    findById(userId) {
      return { select: async () => userRecords.get(String(userId)) ?? null };
    },
  };
  const RoomModel = {
    exists: async ({ _id, members }) =>
      memberships.get(String(_id))?.has(String(members)) ? { _id } : null,
  };
  ({ presenceByRoom } = attachSocketHandlers(io, { RoomModel, UserModel }));
  await new Promise((resolve) => server.listen(0, resolve));
  origin = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (io) await new Promise((resolve) => io.close(resolve));
});

test('socket handshake rejects missing and invalid JWT credentials', async () => {
  await assert.rejects(connect(), /Authentication required/);
  await assert.rejects(connect('not-a-jwt'), /Authentication required/);
})

test('authenticated members may join authorized rooms only', async () => {
  const socket = await connect(tokenFor(USER_A));
  try {
    const authorized = await joinRoom(socket, ROOM_A);
    assert.equal(authorized.ok, true);

    const unauthorized = await joinRoom(socket, ROOM_B);
    assert.equal(unauthorized.ok, false);
    assert.equal(Boolean(presenceByRoom.get(ROOM_B)?.has(USER_A)), false);
  } finally {
    socket.disconnect();
  }
})

test('room events stay isolated to authorized Socket.IO rooms', async () => {
  const member = await connect(tokenFor(USER_A));
  const unrelated = await connect(tokenFor(USER_B));
  try {
    assert.equal((await joinRoom(member, ROOM_A)).ok, true);
    assert.equal((await joinRoom(unrelated, ROOM_B)).ok, true);

    const received = new Promise((resolve) => member.once('expense:created', resolve));
    let unrelatedReceived = false;
    unrelated.once('expense:created', () => { unrelatedReceived = true });
    io.to(roomChannel(ROOM_A)).emit('expense:created', { roomId: ROOM_A, expenseId: 'expense-1' });
    assert.deepEqual(await received, { roomId: ROOM_A, expenseId: 'expense-1' });
    await new Promise((resolve) => setTimeout(resolve, 50));
    assert.equal(unrelatedReceived, false);
  } finally {
    member.disconnect();
    unrelated.disconnect();
  }
})

test('same user tabs count as one online presence until the last tab leaves', async () => {
  const observer = await connect(tokenFor(USER_B));
  const firstTab = await connect(tokenFor(USER_A));
  const secondTab = await connect(tokenFor(USER_A));
  try {
    assert.equal((await joinRoom(observer, ROOM_A)).ok, true);
    const cameOnline = waitForPresence(observer, (event) => event.userId === USER_A && event.online);
    assert.equal((await joinRoom(firstTab, ROOM_A)).ok, true);
    await cameOnline;

    let duplicateOnlineEvent = false;
    observer.on('user:presence', (event) => {
      if (event.userId === USER_A && event.online) duplicateOnlineEvent = true;
    });
    assert.equal((await joinRoom(secondTab, ROOM_A)).ok, true);
    await new Promise((resolve) => setTimeout(resolve, 80));
    assert.equal(duplicateOnlineEvent, false);

    let offlineEvent = false;
    observer.on('user:presence', (event) => {
      if (event.userId === USER_A && !event.online) offlineEvent = true;
    });
    firstTab.disconnect();
    await new Promise((resolve) => setTimeout(resolve, 80));
    assert.equal(offlineEvent, false);

    const wentOffline = waitForPresence(observer, (event) => event.userId === USER_A && !event.online);
    secondTab.disconnect();
    await wentOffline;
    assert.equal(Boolean(presenceByRoom.get(ROOM_A)?.has(USER_A)), false);
  } finally {
    observer.disconnect();
    firstTab.disconnect();
    secondTab.disconnect();
  }
})

test('an authorized member can leave a room without disconnecting', async () => {
  const socket = await connect(tokenFor(USER_A));
  try {
    assert.equal((await joinRoom(socket, ROOM_A)).ok, true);
    const response = await new Promise((resolve) => {
      socket.emit('room:leave', { roomId: ROOM_A }, resolve);
    });
    assert.equal(response.ok, true);
    assert.equal(Boolean(presenceByRoom.get(ROOM_A)?.has(USER_A)), false);
    assert.equal(socket.connected, true);
  } finally {
    socket.disconnect();
  }
})

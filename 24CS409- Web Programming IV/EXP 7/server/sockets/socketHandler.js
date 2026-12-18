const mongoose = require('mongoose');
const Room = require('../models/Room');
const configureSocketAuthentication = require('./socketAuth');
const { roomChannel, userChannel } = require('../utils/roomEvents');

function attachSocketHandlers(io, { RoomModel = Room, UserModel } = {}) {
  configureSocketAuthentication(io, UserModel ? { UserModel } : undefined);
  const presenceByRoom = new Map();

  function removePresence(socket, roomId) {
    const users = presenceByRoom.get(roomId);
    const sockets = users?.get(socket.data.userId);
    if (!sockets) return;

    sockets.delete(socket.id);
    if (sockets.size === 0) {
      users.delete(socket.data.userId);
      io.to(roomChannel(roomId)).emit('user:disconnected', {
        roomId,
        userId: socket.data.userId,
      });
      io.to(roomChannel(roomId)).emit('user:presence', {
        roomId,
        userId: socket.data.userId,
        online: false,
      });
    }
    if (users.size === 0) presenceByRoom.delete(roomId);
  }

  io.on('connection', (socket) => {
    socket.data.joinedRooms = new Set();
    socket.join(userChannel(socket.data.userId));

    socket.on('room:join', async (payload = {}, acknowledge = () => {}) => {
      const roomId = String(payload.roomId ?? '');
      if (!mongoose.isValidObjectId(roomId)) {
        return acknowledge({ ok: false, message: 'A valid room ID is required.' });
      }

      try {
        const authorized = await RoomModel.exists({ _id: roomId, members: socket.data.userId });
        if (!authorized) {
          return acknowledge({ ok: false, message: 'You are not a member of this room.' });
        }

        const firstConnection = !presenceByRoom.get(roomId)?.has(socket.data.userId);
        let users = presenceByRoom.get(roomId);
        if (!users) {
          users = new Map();
          presenceByRoom.set(roomId, users);
        }
        let sockets = users.get(socket.data.userId);
        if (!sockets) {
          sockets = new Set();
          users.set(socket.data.userId, sockets);
        }
        sockets.add(socket.id);
        socket.data.joinedRooms.add(roomId);
        await socket.join(roomChannel(roomId));

        if (firstConnection) {
          io.to(roomChannel(roomId)).emit('user:connected', {
            roomId,
            userId: socket.data.userId,
            userName: socket.data.userName,
          });
          io.to(roomChannel(roomId)).emit('user:presence', {
            roomId,
            userId: socket.data.userId,
            userName: socket.data.userName,
            online: true,
          });
        }
        socket.emit('room:online', {
          roomId,
          userIds: Array.from(users.keys()),
        });
        return acknowledge({ ok: true, roomId });
      } catch {
        return acknowledge({ ok: false, message: 'Unable to join this room right now.' });
      }
    });

    socket.on('room:leave', async (payload = {}, acknowledge = () => {}) => {
      const roomId = String(payload.roomId ?? '');
      if (!socket.data.joinedRooms.has(roomId)) {
        return acknowledge({ ok: true, roomId });
      }
      socket.data.joinedRooms.delete(roomId);
      removePresence(socket, roomId);
      await socket.leave(roomChannel(roomId));
      return acknowledge({ ok: true, roomId });
    });

    socket.on('disconnect', () => {
      for (const roomId of socket.data.joinedRooms) {
        removePresence(socket, roomId);
      }
      socket.data.joinedRooms.clear();
    });
  });

  return { presenceByRoom };
}

module.exports = attachSocketHandlers;

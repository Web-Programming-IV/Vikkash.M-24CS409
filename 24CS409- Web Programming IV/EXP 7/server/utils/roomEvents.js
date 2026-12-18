const Activity = require('../models/Activity');

function roomChannel(roomId) {
  return `room:${roomId}`;
}

function userChannel(userId) {
  return `user:${userId}`;
}

async function createActivity({ roomId, actorId, type, message, expenseId, metadata = {} }) {
  const activity = await Activity.create({
    room: roomId,
    actor: actorId,
    type,
    message,
    expenseId,
    metadata,
  });
  await activity.populate('actor', 'name');
  return {
    id: activity._id.toString(),
    roomId: activity.room.toString(),
    actor: {
      id: activity.actor._id.toString(),
      name: activity.actor.name,
    },
    type: activity.type,
    message: activity.message,
    expenseId: activity.expenseId?.toString() ?? null,
    metadata: activity.metadata,
    createdAt: activity.createdAt,
  };
}

function publishActivity(io, activity, invitedUserIds = []) {
  if (!io) return;
  io.to(roomChannel(activity.roomId)).emit('activity:new', activity);
  invitedUserIds.forEach((userId) => {
    io.to(userChannel(userId)).emit('room:invitation', {
      roomId: activity.roomId,
      roomName: activity.metadata.roomName,
      message: activity.message,
    });
  });
}

function publishRoomEvent(io, roomId, event, payload) {
  if (io) io.to(roomChannel(roomId)).emit(event, { roomId, ...payload });
}

module.exports = {
  createActivity,
  publishActivity,
  publishRoomEvent,
  roomChannel,
  userChannel,
};

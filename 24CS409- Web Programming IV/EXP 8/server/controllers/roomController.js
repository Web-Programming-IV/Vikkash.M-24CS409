const mongoose = require('mongoose');
const Room = require('../models/Room');
const AppError = require('../utils/AppError');

function publicRoom(room) {
  const object = room.toObject();
  const creatorId = String(object.createdBy?._id ?? object.createdBy);
  return {
    ...object,
    members: (object.members ?? []).map((member) => ({
      ...member,
      role: String(member._id) === creatorId ? 'Organizer' : 'Member',
    })),
  };
}

async function getRooms(req, res) {
  const rooms = await Room.find({ members: req.userId })
    .sort({ createdAt: -1 })
    .populate('createdBy', 'name email')
    .populate('members', 'name email createdAt');
  return res.json({ rooms: rooms.map(publicRoom) });
}

async function getRoom(req, res) {
  const { roomId } = req.params;
  if (!mongoose.isValidObjectId(roomId)) throw new AppError(400, 'Invalid room ID.');
  const room = await Room.findOne({ _id: roomId, members: req.userId })
    .populate('createdBy', 'name email')
    .populate('members', 'name email createdAt');
  if (!room) throw new AppError(404, 'Room not found.');
  return res.json({ room: publicRoom(room) });
}

module.exports = { getRoom, getRooms };


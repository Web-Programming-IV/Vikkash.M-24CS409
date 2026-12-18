const mongoose = require('mongoose');
const Room = require('../models/Room');
const User = require('../models/User');
const AppError = require('../utils/AppError');

function isValidId(value) {
  return mongoose.isValidObjectId(value);
}

async function getRooms(req, res) {
  const rooms = await Room.find({ members: req.userId })
    .sort({ createdAt: -1 })
    .populate('createdBy', 'name email')
    .populate('members', 'name email createdAt');
  return res.json({ rooms });
}

async function getRoom(req, res) {
  if (!isValidId(req.params.roomId)) throw new AppError(400, 'Invalid room ID.');
  const room = await Room.findOne({
    _id: req.params.roomId,
    members: req.userId,
  })
    .populate('createdBy', 'name email')
    .populate('members', 'name email createdAt');
  if (!room) throw new AppError(404, 'Room not found.');
  return res.json({ room });
}

async function createRoom(req, res) {
  const { roomName, members = [] } = req.body ?? {};
  if (typeof roomName !== 'string' || !roomName.trim()) {
    throw new AppError(400, 'Room name is required.');
  }
  if (roomName.trim().length > 100) throw new AppError(400, 'Room name must be 100 characters or fewer.');
  if (!Array.isArray(members)) throw new AppError(400, 'Room members must be a list.');

  const memberEmails = members.map((member) => {
    if (!member || typeof member.email !== 'string' || !member.email.trim()) {
      throw new AppError(400, 'Each roommate must have a valid email address.');
    }
    return member.email.trim().toLowerCase();
  });
  if (new Set(memberEmails).size !== memberEmails.length) {
    throw new AppError(400, 'A roommate email can only be added once.');
  }

  const matchingUsers = memberEmails.length
    ? await User.find({ email: { $in: memberEmails } }).select('name email')
    : [];
  if (matchingUsers.length !== memberEmails.length) {
    const found = new Set(matchingUsers.map((user) => user.email));
    const missingEmail = memberEmails.find((email) => !found.has(email));
    throw new AppError(404, `No SmartRoom account was found for ${missingEmail}. Ask them to sign up first.`);
  }
  if (matchingUsers.some((user) => user._id.toString() === req.userId)) {
    throw new AppError(400, 'You are already included as the room organizer.');
  }

  const room = await Room.create({
    roomName: roomName.trim(),
    createdBy: req.userId,
    members: [req.userId, ...matchingUsers.map((user) => user._id)],
  });
  await room.populate([
    { path: 'createdBy', select: 'name email' },
    { path: 'members', select: 'name email createdAt' },
  ]);
  return res.status(201).json({ message: 'Room created.', room });
}

async function addRoomMembers(req, res) {
  if (!isValidId(req.params.roomId)) throw new AppError(400, 'Invalid room ID.');
  const { members } = req.body ?? {};
  if (!Array.isArray(members) || members.length === 0) {
    throw new AppError(400, 'Add at least one roommate.');
  }

  const room = await Room.findOne({ _id: req.params.roomId, members: req.userId });
  if (!room) throw new AppError(404, 'Room not found.');

  const emails = members.map((member) => {
    if (!member || typeof member.email !== 'string' || !member.email.trim()) {
      throw new AppError(400, 'Each roommate must have a valid email address.');
    }
    return member.email.trim().toLowerCase();
  });
  if (new Set(emails).size !== emails.length) {
    throw new AppError(400, 'A roommate email can only be added once.');
  }
  const users = await User.find({ email: { $in: emails } }).select('name email');
  if (users.length !== emails.length) {
    const found = new Set(users.map((user) => user.email));
    const missingEmail = emails.find((email) => !found.has(email));
    throw new AppError(404, `No SmartRoom account was found for ${missingEmail}.`);
  }

  const existing = new Set(room.members.map(String));
  const duplicate = users.find((user) => existing.has(user._id.toString()));
  if (duplicate) throw new AppError(409, `${duplicate.name} is already a room member.`);

  room.members.push(...users.map((user) => user._id));
  await room.save();
  await room.populate([
    { path: 'createdBy', select: 'name email' },
    { path: 'members', select: 'name email createdAt' },
  ]);
  return res.json({ message: 'Room members added.', room });
}

module.exports = { addRoomMembers, createRoom, getRoom, getRooms };

const mongoose = require('mongoose');
const Expense = require('../models/Expense');
const Room = require('../models/Room');
const AppError = require('../utils/AppError');
const { calculateBalances } = require('../utils/expenseSplit');

async function findAuthorizedRoom(roomId, userId) {
  if (!mongoose.isValidObjectId(roomId)) throw new AppError(400, 'Invalid room ID.');
  const room = await Room.findOne({ _id: roomId, members: userId });
  if (!room) throw new AppError(404, 'Room not found.');
  return room;
}

async function getRoomExpenses(req, res) {
  const room = await findAuthorizedRoom(req.params.roomId, req.userId);
  const expenses = await Expense.find({ room: room._id })
    .sort({ date: -1, createdAt: -1 })
    .populate('paidBy', 'name email')
    .populate('shares.member', 'name email');
  return res.json({ expenses });
}

async function getRoomBalances(req, res) {
  const room = await findAuthorizedRoom(req.params.roomId, req.userId);
  const expenses = await Expense.find({ room: room._id })
    .select('amount paidBy shares')
    .populate('paidBy', 'name')
    .populate('shares.member', 'name');
  const balances = calculateBalances(room.members, expenses);
  const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const unpaidTotal = expenses.reduce(
    (sum, expense) => sum + expense.shares.reduce(
      (shareTotal, share) => shareTotal + (share.paid ? 0 : share.amount),
      0,
    ),
    0,
  );
  return res.json({
    balances,
    total: Math.round(total * 100) / 100,
    expenseCount: expenses.length,
    unpaidTotal: Math.round(unpaidTotal * 100) / 100,
  });
}

module.exports = { getRoomBalances, getRoomExpenses };


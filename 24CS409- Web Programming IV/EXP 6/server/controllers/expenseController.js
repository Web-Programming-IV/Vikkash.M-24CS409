const mongoose = require('mongoose');
const Expense = require('../models/Expense');
const Room = require('../models/Room');
const AppError = require('../utils/AppError');
const { CATEGORIES, calculateBalances, calculateShares } = require('../utils/expenseSplit');

function isValidId(value) {
  return mongoose.isValidObjectId(value);
}

async function findAuthorizedRoom(roomId, userId) {
  if (!isValidId(roomId)) throw new AppError(400, 'Invalid room ID.');
  const room = await Room.findOne({ _id: roomId, members: userId });
  if (!room) throw new AppError(404, 'Room not found.');
  return room;
}

function validateExpenseInput(body) {
  const { title, amount, category, paidBy, splitType = 'equal', shares } = body;
  if (typeof title !== 'string' || !title.trim()) {
    throw new AppError(400, 'Expense title is required.');
  }
  if (title.trim().length > 120) throw new AppError(400, 'Expense title must be 120 characters or fewer.');
  if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
    throw new AppError(400, 'Expense amount must be a valid positive number.');
  }
  if (!CATEGORIES.includes(category)) throw new AppError(400, 'Select a valid expense category.');
  if (!isValidId(paidBy)) throw new AppError(400, 'Select a valid room member who paid.');
  return { title: title.trim(), amount: Number(amount), category, paidBy, splitType, shares };
}

function formatExpenseInput(input, roomId, memberIds, date) {
  const shares = calculateShares({
    amount: input.amount,
    splitType: input.splitType,
    memberIds,
    shares: input.shares,
  });
  if (!memberIds.some((memberId) => String(memberId) === String(input.paidBy))) {
    throw new AppError(400, 'The payer must be a member of this room.');
  }
  const parsedDate = date === undefined ? new Date() : new Date(date);
  if (Number.isNaN(parsedDate.getTime())) throw new AppError(400, 'Enter a valid expense date.');

  return {
    title: input.title,
    amount: input.amount,
    category: input.category,
    paidBy: input.paidBy,
    room: roomId,
    splitType: input.splitType,
    shares,
    date: parsedDate,
  };
}

async function createExpense(req, res) {
  const input = validateExpenseInput(req.body ?? {});
  const roomId = req.body.roomId;
  const room = await findAuthorizedRoom(roomId, req.userId);
  const expense = await Expense.create(
    formatExpenseInput(input, room._id, room.members, req.body.date),
  );
  await expense.populate([
    { path: 'paidBy', select: 'name email' },
    { path: 'shares.member', select: 'name email' },
  ]);
  return res.status(201).json({ message: 'Expense added.', expense });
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
  const expenses = await Expense.find({ room: room._id }).select('amount paidBy shares');
  const balances = calculateBalances(room.members, expenses);
  return res.json({
    balances,
    total: Math.round(expenses.reduce((total, expense) => total + expense.amount, 0) * 100) / 100,
  });
}

async function updateExpense(req, res) {
  if (!isValidId(req.params.expenseId)) throw new AppError(400, 'Invalid expense ID.');
  const existing = await Expense.findById(req.params.expenseId);
  if (!existing) throw new AppError(404, 'Expense not found.');
  const room = await findAuthorizedRoom(existing.room, req.userId);
  const input = validateExpenseInput({ ...existing.toObject(), ...req.body });
  const updated = await Expense.findOneAndUpdate(
    { _id: existing._id, room: room._id },
    formatExpenseInput(
      input,
      room._id,
      room.members,
      req.body.date === undefined ? existing.date : req.body.date,
    ),
    { new: true, runValidators: true },
  )
    .populate('paidBy', 'name email')
    .populate('shares.member', 'name email');
  return res.json({ message: 'Expense updated.', expense: updated });
}

async function deleteExpense(req, res) {
  if (!isValidId(req.params.expenseId)) throw new AppError(400, 'Invalid expense ID.');
  const expense = await Expense.findById(req.params.expenseId);
  if (!expense) throw new AppError(404, 'Expense not found.');
  await findAuthorizedRoom(expense.room, req.userId);
  await expense.deleteOne();
  return res.json({ message: 'Expense deleted.' });
}

module.exports = {
  createExpense,
  deleteExpense,
  getRoomBalances,
  getRoomExpenses,
  updateExpense,
};

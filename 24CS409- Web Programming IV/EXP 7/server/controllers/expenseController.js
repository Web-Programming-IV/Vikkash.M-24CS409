const mongoose = require('mongoose');
const Expense = require('../models/Expense');
const Room = require('../models/Room');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const { CATEGORIES, calculateBalances, calculateShares } = require('../utils/expenseSplit');
const { createActivity, publishActivity, publishRoomEvent } = require('../utils/roomEvents');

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

function formatExpenseInput(input, roomId, memberIds, date, previousExpense = null) {
  const calculatedShares = calculateShares({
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
  const payerId = String(input.paidBy);
  const canKeepPaymentStatus = previousExpense
    && String(previousExpense.paidBy) === payerId;
  const previousShares = new Map(
    (previousExpense?.shares ?? []).map((share) => [String(share.member), share]),
  );
  const shares = calculatedShares.map((share) => {
    const memberId = String(share.member);
    const previous = previousShares.get(memberId);
    const unchanged = canKeepPaymentStatus && previous
      && Math.round(previous.amount * 100) === Math.round(share.amount * 100);
    return {
      ...share,
      paid: memberId === payerId || Boolean(unchanged && previous.paid),
      paidAt: memberId === payerId ? null : unchanged ? previous.paidAt : null,
    };
  });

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

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(amount);
}

async function getActorName(userId) {
  const actor = await User.findById(userId).select('name');
  if (!actor) throw new AppError(404, 'User profile not found.');
  return actor.name;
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
  const actorName = await getActorName(req.userId);
  const io = req.app.get('io');
  const activity = await createActivity({
    roomId: room._id,
    actorId: req.userId,
    type: 'expense.created',
    message: `${actorName} added ${formatCurrency(expense.amount)} for ${expense.category.toLowerCase()}.`,
    expenseId: expense._id,
    metadata: { expenseTitle: expense.title },
  });
  publishActivity(io, activity);
  publishRoomEvent(io, room._id.toString(), 'expense:created', {
    expenseId: expense._id.toString(),
  });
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
      existing,
    ),
    { new: true, runValidators: true },
  )
    .populate('paidBy', 'name email')
    .populate('shares.member', 'name email');
  if (!updated) throw new AppError(404, 'Expense not found.');
  const actorName = await getActorName(req.userId);
  const io = req.app.get('io');
  const activity = await createActivity({
    roomId: room._id,
    actorId: req.userId,
    type: 'expense.updated',
    message: `${actorName} updated ${updated.title}.`,
    expenseId: updated._id,
    metadata: { expenseTitle: updated.title },
  });
  publishActivity(io, activity);
  publishRoomEvent(io, room._id.toString(), 'expense:updated', {
    expenseId: updated._id.toString(),
  });
  return res.json({ message: 'Expense updated.', expense: updated });
}

async function deleteExpense(req, res) {
  if (!isValidId(req.params.expenseId)) throw new AppError(400, 'Invalid expense ID.');
  const expense = await Expense.findById(req.params.expenseId);
  if (!expense) throw new AppError(404, 'Expense not found.');
  const room = await findAuthorizedRoom(expense.room, req.userId);
  const actorName = await getActorName(req.userId);
  const expenseTitle = expense.title;
  const expenseId = expense._id.toString();
  await expense.deleteOne();
  const io = req.app.get('io');
  const activity = await createActivity({
    roomId: room._id,
    actorId: req.userId,
    type: 'expense.deleted',
    message: `${actorName} deleted ${expenseTitle}.`,
    expenseId,
    metadata: { expenseTitle },
  });
  publishActivity(io, activity);
  publishRoomEvent(io, room._id.toString(), 'expense:deleted', { expenseId });
  return res.json({ message: 'Expense deleted.' });
}

async function updatePayment(req, res) {
  if (!isValidId(req.params.expenseId)) throw new AppError(400, 'Invalid expense ID.');
  if (req.body?.paid !== true) throw new AppError(400, 'Payment status can only be marked as paid.');

  const expense = await Expense.findById(req.params.expenseId);
  if (!expense) throw new AppError(404, 'Expense not found.');
  const room = await findAuthorizedRoom(expense.room, req.userId);
  const requestedShare = expense.shares.find((item) => String(item.member) === req.userId);
  if (!requestedShare || String(expense.paidBy) === req.userId) {
    throw new AppError(403, 'You do not have an outstanding share for this expense.');
  }
  if (requestedShare.paid) {
    await expense.populate([
      { path: 'paidBy', select: 'name email' },
      { path: 'shares.member', select: 'name email' },
    ]);
    return res.json({ message: 'This payment is already marked as paid.', expense });
  }

  const paidAt = new Date();
  const updatedExpense = await Expense.findOneAndUpdate(
    {
      _id: expense._id,
      room: room._id,
      shares: {
        $elemMatch: {
          member: req.userId,
          paid: { $ne: true },
        },
      },
    },
    {
      $set: {
        'shares.$.paid': true,
        'shares.$.paidAt': paidAt,
      },
    },
    { new: true, runValidators: true },
  );
  if (!updatedExpense) {
    const current = await Expense.findById(expense._id)
      .populate('paidBy', 'name email')
      .populate('shares.member', 'name email');
    if (!current) throw new AppError(404, 'Expense not found.');
    return res.json({ message: 'This payment is already marked as paid.', expense: current });
  }
  await updatedExpense.populate([
    { path: 'paidBy', select: 'name email' },
    { path: 'shares.member', select: 'name email' },
  ]);

  const actorName = await getActorName(req.userId);
  const io = req.app.get('io');
  const activity = await createActivity({
    roomId: room._id,
    actorId: req.userId,
    type: 'payment.completed',
    message: `${actorName} paid ${formatCurrency(requestedShare.amount)} for ${expense.title}.`,
    expenseId: updatedExpense._id,
    metadata: { memberId: req.userId, amount: requestedShare.amount },
  });
  publishActivity(io, activity);
  publishRoomEvent(io, room._id.toString(), 'payment:updated', {
    expenseId: updatedExpense._id.toString(),
    memberId: req.userId,
  });
  return res.json({ message: 'Payment marked as paid.', expense: updatedExpense });
}

module.exports = {
  createExpense,
  deleteExpense,
  getRoomBalances,
  getRoomExpenses,
  updatePayment,
  updateExpense,
};

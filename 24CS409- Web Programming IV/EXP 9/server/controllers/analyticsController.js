const mongoose = require('mongoose');
const Expense = require('../models/Expense');
const Room = require('../models/Room');
const AppError = require('../utils/AppError');
const { parseExpenseQuery } = require('../utils/expenseQuery');
const { getRoomSummary: buildRoomSummary } = require('../services/expenseAnalytics');

async function findAuthorizedRoom(roomId, userId) {
  if (!mongoose.isValidObjectId(roomId)) throw new AppError(400, 'Invalid room ID.');
  const room = await Room.findOne({ _id: roomId, members: userId }).select('_id roomName members');
  if (!room) throw new AppError(404, 'Room not found.');
  return room;
}

async function getRoomSummary(req, res) {
  const room = await findAuthorizedRoom(req.params.roomId, req.userId);
  const summary = await buildRoomSummary(room._id);
  return res.json({
    room: { id: room._id.toString(), roomName: room.roomName, memberCount: room.members.length },
    summary,
  });
}

async function getRoomExpenses(req, res) {
  if (!mongoose.isValidObjectId(req.params.roomId)) throw new AppError(400, 'Invalid room ID.');
  let options;
  try {
    options = parseExpenseQuery(req.query, req.params.roomId);
  } catch (error) {
    throw new AppError(400, error.message);
  }

  await findAuthorizedRoom(req.params.roomId, req.userId);
  const [total, expenses] = await Promise.all([
    Expense.countDocuments(options.filter),
    Expense.find(options.filter)
      .sort(options.sort)
      .skip(options.skip)
      .limit(options.pageSize)
      .populate('paidBy', 'name')
      .populate('shares.member', 'name')
      .lean(),
  ]);

  return res.json({
    expenses,
    pagination: {
      page: options.page,
      pageSize: options.pageSize,
      total,
      pageCount: Math.ceil(total / options.pageSize),
    },
    applied: {
      category: req.query.category || null,
      startDate: req.query.startDate || null,
      endDate: req.query.endDate || null,
      paid: req.query.paid || null,
      sortBy: req.query.sortBy || 'date',
      sortOrder: req.query.sortOrder || 'desc',
    },
  });
}

function findWinningIndex(plan) {
  if (!plan || typeof plan !== 'object') return null;
  if (plan.stage === 'IXSCAN') {
    return { stage: plan.stage, indexName: plan.indexName, keyPattern: plan.keyPattern };
  }

  const children = [plan.inputStage, ...(plan.inputStages ?? []), plan.queryPlan];
  for (const child of children) {
    const result = findWinningIndex(child);
    if (result) return result;
  }
  return plan.stage ? { stage: plan.stage, indexName: null, keyPattern: null } : null;
}

async function explainRoomExpenses(req, res) {
  if (!mongoose.isValidObjectId(req.params.roomId)) throw new AppError(400, 'Invalid room ID.');
  let options;
  try {
    options = parseExpenseQuery(req.query, req.params.roomId);
  } catch (error) {
    throw new AppError(400, error.message);
  }

  await findAuthorizedRoom(req.params.roomId, req.userId);
  const result = await Expense.find(options.filter)
    .sort(options.sort)
    .skip(options.skip)
    .limit(options.pageSize)
    .explain('executionStats');
  const winningPlan = result.queryPlanner?.winningPlan;
  const queryPlan = winningPlan?.queryPlan ?? winningPlan;

  return res.json({
    winningPlan: findWinningIndex(queryPlan),
    executionStats: {
      executionTimeMillis: result.executionStats?.executionTimeMillis ?? null,
      totalKeysExamined: result.executionStats?.totalKeysExamined ?? null,
      totalDocsExamined: result.executionStats?.totalDocsExamined ?? null,
      nReturned: result.executionStats?.nReturned ?? null,
    },
    note: 'These measurements describe this query on the connected database and are not benchmark guarantees.',
  });
}

async function getExpenseIndexes(req, res) {
  await findAuthorizedRoom(req.params.roomId, req.userId);
  const indexes = await Expense.collection.indexes();
  return res.json({
    indexes: indexes.map((index) => ({
      name: index.name,
      key: index.key,
      unique: Boolean(index.unique),
      sparse: Boolean(index.sparse),
    })),
  });
}

module.exports = {
  explainRoomExpenses,
  findAuthorizedRoom,
  getExpenseIndexes,
  getRoomExpenses,
  getRoomSummary,
};

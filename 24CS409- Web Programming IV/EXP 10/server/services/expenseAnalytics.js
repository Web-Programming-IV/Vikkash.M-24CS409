const mongoose = require('mongoose');
const Expense = require('../models/Expense');

function buildSummaryPipelines(roomId) {
  const room = new mongoose.Types.ObjectId(roomId);
  const matchRoom = () => ({ $match: { room } });

  return {
    totals: [
      matchRoom(),
      {
        $group: {
          _id: null,
          expenseCount: { $sum: 1 },
          totalAmount: { $sum: '$amount' },
          averageAmount: { $avg: '$amount' },
        },
      },
      {
        $project: {
          _id: 0,
          expenseCount: 1,
          totalAmount: { $round: ['$totalAmount', 2] },
          averageAmount: { $round: ['$averageAmount', 2] },
        },
      },
    ],
    byPayer: [
      matchRoom(),
      {
        $group: {
          _id: '$paidBy',
          paidAmount: { $sum: '$amount' },
          expenseCount: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'payer',
        },
      },
      { $unwind: { path: '$payer', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: 0,
          memberId: '$_id',
          name: { $ifNull: ['$payer.name', 'Unknown member'] },
          paidAmount: { $round: ['$paidAmount', 2] },
          expenseCount: 1,
        },
      },
      { $sort: { paidAmount: -1, name: 1 } },
    ],
    byMember: [
      matchRoom(),
      { $unwind: '$shares' },
      {
        $group: {
          _id: '$shares.member',
          allocatedAmount: { $sum: '$shares.amount' },
          paidAmount: {
            $sum: { $cond: ['$shares.paid', '$shares.amount', 0] },
          },
          unpaidAmount: {
            $sum: { $cond: ['$shares.paid', 0, '$shares.amount'] },
          },
          shareCount: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'member',
        },
      },
      { $unwind: { path: '$member', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: 0,
          memberId: '$_id',
          name: { $ifNull: ['$member.name', 'Unknown member'] },
          allocatedAmount: { $round: ['$allocatedAmount', 2] },
          paidAmount: { $round: ['$paidAmount', 2] },
          unpaidAmount: { $round: ['$unpaidAmount', 2] },
          shareCount: 1,
        },
      },
      { $sort: { allocatedAmount: -1, name: 1 } },
    ],
    byCategory: [
      matchRoom(),
      {
        $group: {
          _id: '$category',
          totalAmount: { $sum: '$amount' },
          expenseCount: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          category: '$_id',
          totalAmount: { $round: ['$totalAmount', 2] },
          expenseCount: 1,
        },
      },
      { $sort: { totalAmount: -1, category: 1 } },
    ],
    byMonth: [
      matchRoom(),
      {
        $group: {
          _id: { year: { $year: '$date' }, month: { $month: '$date' } },
          totalAmount: { $sum: '$amount' },
          expenseCount: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          year: '$_id.year',
          month: '$_id.month',
          period: {
            $concat: [
              { $toString: '$_id.year' },
              '-',
              {
                $cond: [
                  { $lt: ['$_id.month', 10] },
                  { $concat: ['0', { $toString: '$_id.month' }] },
                  { $toString: '$_id.month' },
                ],
              },
            ],
          },
          totalAmount: { $round: ['$totalAmount', 2] },
          expenseCount: 1,
        },
      },
      { $sort: { year: 1, month: 1 } },
    ],
    byPaymentStatus: [
      matchRoom(),
      { $unwind: '$shares' },
      {
        $group: {
          _id: '$shares.paid',
          totalAmount: { $sum: '$shares.amount' },
          shareCount: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          status: { $cond: ['$_id', 'Paid', 'Unpaid'] },
          totalAmount: { $round: ['$totalAmount', 2] },
          shareCount: 1,
        },
      },
      { $sort: { status: 1 } },
    ],
  };
}

async function getRoomSummary(roomId) {
  const pipelines = buildSummaryPipelines(roomId);
  const [
    totals,
    byPayer,
    byMember,
    byCategory,
    byMonth,
    byPaymentStatus,
  ] = await Promise.all([
    Expense.aggregate(pipelines.totals),
    Expense.aggregate(pipelines.byPayer),
    Expense.aggregate(pipelines.byMember),
    Expense.aggregate(pipelines.byCategory),
    Expense.aggregate(pipelines.byMonth),
    Expense.aggregate(pipelines.byPaymentStatus),
  ]);

  return {
    totals: totals[0] ?? { expenseCount: 0, totalAmount: 0, averageAmount: 0 },
    byPayer,
    byMember,
    byCategory,
    byMonth,
    byPaymentStatus,
  };
}

module.exports = { buildSummaryPipelines, getRoomSummary };

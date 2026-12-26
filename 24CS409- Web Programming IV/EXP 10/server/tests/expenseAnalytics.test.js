const assert = require('node:assert/strict');
const { test } = require('node:test');
const Expense = require('../models/Expense');
const { buildSummaryPipelines } = require('../services/expenseAnalytics');

const roomId = '507f1f77bcf86cd799439011';

test('builds room-scoped aggregation pipelines for the report panels', () => {
  const pipelines = buildSummaryPipelines(roomId);
  const names = ['totals', 'byPayer', 'byMember', 'byCategory', 'byMonth', 'byPaymentStatus'];

  assert.deepEqual(Object.keys(pipelines), names);
  for (const pipeline of Object.values(pipelines)) {
    assert.equal(pipeline[0].$match.room.toString(), roomId);
  }
  assert.ok(pipelines.byPayer.some((stage) => stage.$lookup?.from === 'users'));
  assert.ok(pipelines.byMember.some((stage) => stage.$unwind === '$shares'));
  assert.ok(pipelines.byMember.some((stage) => stage.$lookup?.from === 'users'));
  assert.ok(pipelines.byCategory.some((stage) => stage.$group?._id === '$category'));
  assert.ok(pipelines.byMonth.some((stage) => stage.$group?._id?.year?.$year === '$date'));
  assert.ok(pipelines.byPaymentStatus.some((stage) => stage.$group?._id === '$shares.paid'));
});

test('declares compound indexes for room/date, category, payment status, and amount queries', () => {
  const indexes = Expense.schema.indexes().map(([, options]) => options.name);

  assert.ok(indexes.includes('room_date'));
  assert.ok(indexes.includes('room_category_date'));
  assert.ok(indexes.includes('room_paid_date'));
  assert.ok(indexes.includes('room_amount'));
});

const assert = require('node:assert/strict');
const { test } = require('node:test');
const { parseExpenseQuery } = require('../utils/expenseQuery');

const roomId = '507f1f77bcf86cd799439011';

test('builds a whitelisted room, category, date, paid-share, sort, and page filter', () => {
  const options = parseExpenseQuery({
    category: 'Groceries',
    startDate: '2026-04-01',
    endDate: '2026-04-30',
    paid: 'false',
    sortBy: 'amount',
    sortOrder: 'asc',
    page: '2',
    pageSize: '25',
  }, roomId);

  assert.deepEqual(options.filter, {
    room: roomId,
    category: 'Groceries',
    date: {
      $gte: new Date('2026-04-01T00:00:00.000Z'),
      $lte: new Date('2026-04-30T23:59:59.999Z'),
    },
    shares: { $elemMatch: { paid: false } },
  });
  assert.deepEqual(options.sort, { amount: 1, _id: -1 });
  assert.equal(options.page, 2);
  assert.equal(options.pageSize, 25);
  assert.equal(options.skip, 25);
});

test('uses bounded defaults for an unfiltered query', () => {
  const options = parseExpenseQuery({}, roomId);

  assert.deepEqual(options.filter, { room: roomId });
  assert.deepEqual(options.sort, { date: -1, _id: -1 });
  assert.equal(options.page, 1);
  assert.equal(options.pageSize, 10);
  assert.equal(options.skip, 0);
});

test('rejects unsupported categories and injected filter values', () => {
  assert.throws(() => parseExpenseQuery({ category: 'Utilities' }, roomId), /Category is not supported/);
  assert.throws(() => parseExpenseQuery({ category: { $ne: 'Rent' } }, roomId), /Category is not supported/);
});

test('rejects invalid, reversed, and impossible calendar dates', () => {
  assert.throws(() => parseExpenseQuery({ startDate: 'not-a-date' }, roomId), /Start date must be a valid date/);
  assert.throws(() => parseExpenseQuery({ startDate: '2026-02-30' }, roomId), /Start date must be a valid date/);
  assert.throws(() => parseExpenseQuery({ startDate: '2026-05-02', endDate: '2026-05-01' }, roomId), /on or before/);
});

test('rejects invalid paid filters, sort fields, and sort directions', () => {
  assert.throws(() => parseExpenseQuery({ paid: 'yes' }, roomId), /Paid filter must be true or false/);
  assert.throws(() => parseExpenseQuery({ sortBy: 'title' }, roomId), /Sort field must be date or amount/);
  assert.throws(() => parseExpenseQuery({ sortOrder: 'random' }, roomId), /Sort order must be asc or desc/);
});

test('bounds pagination and rejects non-integer values', () => {
  assert.throws(() => parseExpenseQuery({ page: '0' }, roomId), /Page must be between/);
  assert.throws(() => parseExpenseQuery({ page: '1.5' }, roomId), /Page must be a whole number/);
  assert.throws(() => parseExpenseQuery({ pageSize: '101' }, roomId), /Page size must be between/);
  assert.throws(() => parseExpenseQuery({ page: '10001', pageSize: '100' }, roomId), /too far/);
});

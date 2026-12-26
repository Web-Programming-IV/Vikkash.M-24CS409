const EXPENSE_CATEGORIES = ['Rent', 'Groceries', 'Electricity', 'Wi-Fi', 'Maintenance', 'Other'];
const SORT_FIELDS = ['date', 'amount'];

function parseInteger(value, label, fallback, maximum) {
  if (value === undefined || value === '') return fallback;
  if (typeof value !== 'string' || !/^\d+$/.test(value)) {
    throw new Error(`${label} must be a whole number.`);
  }

  const number = Number(value);
  if (!Number.isSafeInteger(number) || number < 1 || number > maximum) {
    throw new Error(`${label} must be between 1 and ${maximum}.`);
  }
  return number;
}

function parseDate(value, label, includeWholeDay = false) {
  if (value === undefined || value === '') return undefined;
  if (typeof value !== 'string') throw new Error(`${label} must be a valid date.`);

  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value);
  const date = new Date(dateOnly ? `${value}T00:00:00.000Z` : value);
  if (!Number.isFinite(date.getTime())) throw new Error(`${label} must be a valid date.`);
  if (dateOnly && date.toISOString().slice(0, 10) !== value) {
    throw new Error(`${label} must be a valid date.`);
  }
  if (dateOnly && includeWholeDay) date.setUTCHours(23, 59, 59, 999);
  return date;
}

function parseExpenseQuery(query, roomId) {
  const filter = { room: roomId };

  if (query.category !== undefined && query.category !== '') {
    if (typeof query.category !== 'string' || !EXPENSE_CATEGORIES.includes(query.category)) {
      throw new Error('Category is not supported.');
    }
    filter.category = query.category;
  }

  const startDate = parseDate(query.startDate, 'Start date');
  const endDate = parseDate(query.endDate, 'End date', true);
  if (startDate && endDate && startDate > endDate) {
    throw new Error('Start date must be on or before end date.');
  }
  if (startDate || endDate) {
    filter.date = {};
    if (startDate) filter.date.$gte = startDate;
    if (endDate) filter.date.$lte = endDate;
  }

  if (query.paid !== undefined && query.paid !== '') {
    if (query.paid !== 'true' && query.paid !== 'false') {
      throw new Error('Paid filter must be true or false.');
    }
    filter.shares = { $elemMatch: { paid: query.paid === 'true' } };
  }

  const sortBy = query.sortBy === undefined || query.sortBy === '' ? 'date' : query.sortBy;
  if (typeof sortBy !== 'string' || !SORT_FIELDS.includes(sortBy)) {
    throw new Error('Sort field must be date or amount.');
  }
  const sortOrder = query.sortOrder === undefined || query.sortOrder === '' ? 'desc' : query.sortOrder;
  if (sortOrder !== 'asc' && sortOrder !== 'desc') {
    throw new Error('Sort order must be asc or desc.');
  }

  const page = parseInteger(query.page, 'Page', 1, 10001);
  const pageSize = parseInteger(query.pageSize, 'Page size', 10, 100);
  const skip = (page - 1) * pageSize;
  if (skip > 100000) throw new Error('Requested page is too far into the result set.');

  return {
    filter,
    sort: { [sortBy]: sortOrder === 'asc' ? 1 : -1, _id: -1 },
    page,
    pageSize,
    skip,
  };
}

module.exports = { EXPENSE_CATEGORIES, parseExpenseQuery };

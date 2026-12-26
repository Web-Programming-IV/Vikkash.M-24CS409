const AppError = require('./AppError');

const CATEGORIES = ['Rent', 'Groceries', 'Electricity', 'Wi-Fi', 'Maintenance', 'Other'];

function toCents(value, label) {
  const amount = Number(value);
  const scaledAmount = amount * 100;
  const roundedCents = Math.round(scaledAmount);
  if (!Number.isFinite(amount) || amount < 0 || !Number.isSafeInteger(roundedCents)
    || Math.abs(scaledAmount - roundedCents) > 1e-7) {
    throw new AppError(400, `${label} must be a valid amount with at most two decimal places.`);
  }
  return roundedCents;
}

function calculateShares({ amount, splitType = 'equal', memberIds, shares = [] }) {
  const totalCents = toCents(amount, 'Expense amount');
  if (totalCents <= 0) throw new AppError(400, 'Expense amount must be greater than zero.');
  if (!Array.isArray(memberIds) || memberIds.length === 0) {
    throw new AppError(400, 'The room must have at least one member.');
  }

  if (splitType === 'equal') {
    const eachShare = Math.floor(totalCents / memberIds.length);
    const remainder = totalCents % memberIds.length;
    return memberIds.map((member, index) => ({
      member,
      amount: (eachShare + (index < remainder ? 1 : 0)) / 100,
    }));
  }

  if (splitType !== 'unequal') {
    throw new AppError(400, 'Split type must be equal or unequal.');
  }
  if (!Array.isArray(shares) || shares.length !== memberIds.length) {
    throw new AppError(400, 'Provide one share amount for every room member.');
  }

  const memberSet = new Set(memberIds.map(String));
  const seen = new Set();
  const normalized = shares.map((share) => {
    const member = String(share.memberId ?? share.member ?? '');
    if (share.amount === undefined || share.amount === null || String(share.amount).trim() === '') {
      throw new AppError(400, 'Enter a share amount for every room member.');
    }
    if (!memberSet.has(member) || seen.has(member)) {
      throw new AppError(400, 'Each share must reference a different member of this room.');
    }
    seen.add(member);
    return { member, cents: toCents(share.amount, 'Share amount') };
  });

  if (seen.size !== memberSet.size) {
    throw new AppError(400, 'Provide one share amount for every room member.');
  }
  if (normalized.reduce((total, share) => total + share.cents, 0) !== totalCents) {
    throw new AppError(400, 'Individual shares must add up to the full expense amount.');
  }

  return normalized.map(({ member, cents }) => ({ member, amount: cents / 100 }));
}

function calculateBalances(memberIds, expenses) {
  const balances = new Map(memberIds.map((member) => [String(member), 0]));

  for (const expense of expenses) {
    const payerId = String(expense.paidBy?._id ?? expense.paidBy);
    for (const share of expense.shares) {
      const memberId = String(share.member?._id ?? share.member);
      if (memberId !== payerId && !share.paid && balances.has(memberId) && balances.has(payerId)) {
        const shareCents = toCents(share.amount, 'Share amount');
        balances.set(payerId, balances.get(payerId) + shareCents);
        balances.set(memberId, balances.get(memberId) - shareCents);
      }
    }
  }

  return memberIds.map((member) => ({
    memberId: String(member),
    balance: balances.get(String(member)) / 100,
  }));
}

module.exports = { CATEGORIES, calculateBalances, calculateShares, toCents };

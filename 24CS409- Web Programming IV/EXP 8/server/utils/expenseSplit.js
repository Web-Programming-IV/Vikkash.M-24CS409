const AppError = require('./AppError');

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

module.exports = { calculateBalances };


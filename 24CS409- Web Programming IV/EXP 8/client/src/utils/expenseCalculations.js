function roundCurrency(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100
}

export function calculateMemberBalances(members, expenses) {
  const balances = new Map(members.map((member) => [String(member._id ?? member.id), 0]))

  for (const expense of expenses) {
    const payerId = String(expense.paidBy?._id ?? expense.paidBy)
    for (const share of expense.shares ?? []) {
      const memberId = String(share.member?._id ?? share.member)
      if (memberId !== payerId && !share.paid && balances.has(memberId) && balances.has(payerId)) {
        const cents = Math.round(Number(share.amount) * 100)
        balances.set(payerId, balances.get(payerId) + cents)
        balances.set(memberId, balances.get(memberId) - cents)
      }
    }
  }

  return members.map((member) => ({
    memberId: String(member._id ?? member.id),
    balance: balances.get(String(member._id ?? member.id)) / 100,
  }))
}

export function calculateExpenseSummary(expenses, members) {
  const summary = expenses.reduce((result, expense) => {
    result.total += Number(expense.amount) || 0
    for (const share of expense.shares ?? []) {
      const amount = Number(share.amount) || 0
      if (share.paid) {
        result.paidShareCount += 1
        result.paidShareAmount += amount
      } else {
        result.unpaidShareCount += 1
        result.unpaidShareAmount += amount
      }
    }
    return result
  }, {
    total: 0,
    paidShareCount: 0,
    paidShareAmount: 0,
    unpaidShareCount: 0,
    unpaidShareAmount: 0,
  })

  return {
    total: roundCurrency(summary.total),
    expenseCount: expenses.length,
    unpaidTotal: roundCurrency(summary.unpaidShareAmount),
    paidShareCount: summary.paidShareCount,
    paidShareAmount: roundCurrency(summary.paidShareAmount),
    unpaidShareCount: summary.unpaidShareCount,
    unpaidShareAmount: roundCurrency(summary.unpaidShareAmount),
    balances: calculateMemberBalances(members, expenses),
  }
}

export function getExpensePaymentStatus(expense) {
  const shares = expense.shares ?? []
  if (shares.length === 0) return 'Unpaid'
  const paidCount = shares.filter((share) => share.paid).length
  if (paidCount === shares.length) return 'Paid'
  return paidCount === 0 ? 'Unpaid' : 'Partial'
}


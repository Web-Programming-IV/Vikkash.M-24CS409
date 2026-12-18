export function calculateMemberBalances(members, expenses) {
  const balances = new Map(members.map((member) => [member.id, 0]))

  expenses.forEach((expense) => {
    const payerId = getId(expense.paidBy)
    if (balances.has(payerId)) {
      balances.set(payerId, balances.get(payerId) + Math.round(expense.amount * 100))
    }
    expense.shares?.forEach((share) => {
      const memberId = getId(share.member)
      if (balances.has(memberId)) {
        balances.set(memberId, balances.get(memberId) - Math.round(share.amount * 100))
      }
    })
  })

  return members.map((member) => ({
    ...member,
    balance: balances.get(member.id) / 100,
  }))
}

function getId(value) {
  return typeof value === 'string' ? value : value?.id ?? value?._id ?? ''
}

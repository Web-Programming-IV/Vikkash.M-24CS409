export function calculateMemberBalances(members, expenses) {
  const balances = new Map(members.map((member) => [member.id, 0]))

  expenses.forEach((expense) => {
    const payerId = getId(expense.paidBy)
    expense.shares?.forEach((share) => {
      const memberId = getId(share.member)
      if (memberId !== payerId && !share.paid && balances.has(memberId) && balances.has(payerId)) {
        const shareCents = Math.round(share.amount * 100)
        balances.set(payerId, balances.get(payerId) + shareCents)
        balances.set(memberId, balances.get(memberId) - shareCents)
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

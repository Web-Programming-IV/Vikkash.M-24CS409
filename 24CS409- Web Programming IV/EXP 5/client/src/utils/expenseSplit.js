export function calculateMemberBalances(members, expenses) {
  const totalCents = expenses.reduce(
    (total, expense) => total + Math.round(expense.amount * 100),
    0,
  )
  const equalShareCents = Math.floor(totalCents / members.length)
  const extraShareCents = totalCents % members.length

  return members.map((member, index) => {
    const paidCents = expenses.reduce(
      (total, expense) =>
        expense.paidBy === member.id
          ? total + Math.round(expense.amount * 100)
          : total,
      0,
    )
    const shareCents = equalShareCents + (index < extraShareCents ? 1 : 0)

    return { ...member, balance: (paidCents - shareCents) / 100 }
  })
}

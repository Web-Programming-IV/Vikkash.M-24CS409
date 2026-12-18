const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function isValidEmail(email) {
  return EMAIL_PATTERN.test(email.trim())
}

export function validateLogin(values) {
  const errors = {}
  const email = values.email.trim()
  if (!email) errors.email = 'Email address is required.'
  else if (!isValidEmail(email)) errors.email = 'Enter a valid email address.'
  if (!values.password) errors.password = 'Password is required.'
  return errors
}

export function validateSignup(values) {
  const errors = {}
  if (!values.name.trim()) errors.name = 'Full name is required.'

  const email = values.email.trim()
  if (!email) errors.email = 'Email address is required.'
  else if (!isValidEmail(email)) errors.email = 'Enter a valid email address.'

  if (!values.password) errors.password = 'Password is required.'
  else if (values.password.length < 8) errors.password = 'Use at least 8 characters.'

  if (!values.confirmPassword) errors.confirmPassword = 'Please confirm your password.'
  else if (values.confirmPassword !== values.password) errors.confirmPassword = 'Passwords do not match.'

  if (!values.roomName.trim()) errors.roomName = 'Room name is required.'
  return errors
}

export function validateExpense(values, categories, members) {
  const errors = {}
  if (!values.title.trim()) errors.title = 'Expense title is required.'
  if (!String(values.amount).trim()) errors.amount = 'Amount is required.'
  else if (!Number.isFinite(Number(values.amount)) || Number(values.amount) <= 0) {
    errors.amount = 'Enter an amount greater than ₹0.'
  }
  if (!values.category) errors.category = 'Select an expense category.'
  else if (!categories.includes(values.category)) errors.category = 'Choose a category from the list.'
  if (!values.paidBy) errors.paidBy = 'Select who paid for this expense.'
  else if (!members.some((member) => member.id === values.paidBy)) errors.paidBy = 'Choose a current room member.'
  if (values.splitType === 'unequal') {
    const total = Number(values.amount)
    const rawShares = members.map((member) => values.shares?.[member.id])
    const shares = rawShares.map(Number)
    if (rawShares.some((share) => share === undefined || String(share).trim() === '')
      || shares.some((share) => !Number.isFinite(share) || share < 0)) {
      errors.shares = 'Enter a non-negative share for every roommate.'
    } else if (Math.round(shares.reduce((sum, share) => sum + share, 0) * 100) !== Math.round(total * 100)) {
      errors.shares = 'Roommate shares must add up to the full expense amount.'
    }
  }
  return errors
}

export function validateRoom(values) {
  const errors = { roommates: [] }
  if (!values.roomName.trim()) errors.roomName = 'Room name is required.'
  if (!Array.isArray(values.roommates) || values.roommates.length === 0) {
    errors.roommatesGeneral = 'Add at least one roommate to this room.'
    return errors
  }

  values.roommates.forEach((roommate, index) => {
    const roommateErrors = {}
    if (!roommate.name.trim()) roommateErrors.name = 'Roommate name is required.'
    const email = roommate.email.trim()
    if (!email) roommateErrors.email = 'Email address is required.'
    else if (!isValidEmail(email)) roommateErrors.email = 'Enter a valid email address.'
    errors.roommates[index] = roommateErrors
  })

  if (errors.roommates.every((item) => Object.keys(item).length === 0)) delete errors.roommates
  return errors
}

import assert from 'node:assert/strict'
import test from 'node:test'
import { calculateMemberBalances } from './expenseSplit.js'
import {
  validateExpense,
  validateLogin,
  validateRoom,
  validateSignup,
} from './validation.js'

const members = [
  { id: 'arun', name: 'Arun' },
  { id: 'maya', name: 'Maya' },
  { id: 'noah', name: 'Noah' },
  { id: 'sofia', name: 'Sofia' },
]

test('login requires a valid email and a password', () => {
  assert.deepEqual(validateLogin({ email: '', password: '' }), {
    email: 'Email address is required.',
    password: 'Password is required.',
  })
  assert.equal(validateLogin({ email: 'not-an-email', password: 'x' }).email, 'Enter a valid email address.')
})

test('signup validates required fields, password length, and matching passwords', () => {
  const errors = validateSignup({
    name: '   ',
    email: 'person@example.com',
    password: 'short',
    confirmPassword: 'different',
    roomName: '  ',
  })

  assert.equal(errors.name, 'Full name is required.')
  assert.equal(errors.password, 'Use at least 8 characters.')
  assert.equal(errors.confirmPassword, 'Passwords do not match.')
  assert.equal(errors.roomName, 'Room name is required.')
})

test('expenses require a title, positive amount, category, and room member', () => {
  const errors = validateExpense(
    { title: '  ', amount: '0', category: '', paidBy: '' },
    ['Rent', 'Groceries'],
    members,
  )

  assert.equal(errors.title, 'Expense title is required.')
  assert.equal(errors.amount, 'Enter an amount greater than ₹0.')
  assert.equal(errors.category, 'Select an expense category.')
  assert.equal(errors.paidBy, 'Select who paid for this expense.')
})

test('room creation validates its name and roommate contact details', () => {
  const errors = validateRoom({
    roomName: 'Flat',
    roommates: [{ name: 'Jordan', email: 'invalid' }],
  })

  assert.equal(errors.roommates[0].email, 'Enter a valid email address.')
  assert.equal(validateRoom({ roomName: '', roommates: [] }).roomName, 'Room name is required.')
})

test('valid form values pass without validation errors', () => {
  assert.deepEqual(validateLogin({ email: 'arun@example.com', password: 'pass' }), {})
  assert.deepEqual(validateSignup({
    name: 'Arun Shah',
    email: 'arun@example.com',
    password: 'securepass',
    confirmPassword: 'securepass',
    roomName: 'Maple House',
  }), {})
  assert.deepEqual(validateExpense({
    title: 'Water bill',
    amount: '850.50',
    category: 'Other',
    paidBy: 'arun',
  }, ['Rent', 'Other'], members), {})
  assert.deepEqual(validateRoom({
    roomName: 'Maple House',
    roommates: [{ name: 'Maya Patel', email: 'maya@example.com' }],
  }), {})
})

test('payer keeps their own share out of what others owe', () => {
  const balances = calculateMemberBalances(members, [
    { amount: 4000, paidBy: 'arun' },
  ])

  assert.deepEqual(balances.map(({ balance }) => balance), [3000, -1000, -1000, -1000])
})

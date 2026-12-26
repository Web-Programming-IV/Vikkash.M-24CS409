import assert from 'node:assert/strict'
import test from 'node:test'
import { calculateMemberBalances } from './expenseSplit.js'
import { validateExpense, validateLogin, validateRoom, validateSignup } from './validation.js'

const members = [
  { id: 'arun', name: 'Arun' },
  { id: 'bala', name: 'Bala' },
  { id: 'charan', name: 'Charan' },
  { id: 'david', name: 'David' },
]

test('login and signup enforce their required fields', () => {
  assert.equal(validateLogin({ email: '', password: '' }).email, 'Email address is required.')
  assert.equal(validateLogin({ email: 'bad', password: 'pass' }).email, 'Enter a valid email address.')
  const errors = validateSignup({
    name: '',
    email: 'maya@example.com',
    password: 'short',
    confirmPassword: 'different',
    roomName: '',
  })
  assert.equal(errors.name, 'Full name is required.')
  assert.equal(errors.password, 'Use at least 8 characters.')
  assert.equal(errors.confirmPassword, 'Passwords do not match.')
  assert.equal(errors.roomName, 'Room name is required.')
})

test('expense validation requires a positive amount and selected room fields', () => {
  const errors = validateExpense(
    { title: '', amount: '0', category: '', paidBy: '', splitType: 'equal', shares: {} },
    ['Rent', 'Other'],
    members,
  )
  assert.equal(errors.title, 'Expense title is required.')
  assert.equal(errors.amount, 'Enter an amount greater than ₹0.')
  assert.equal(errors.category, 'Select an expense category.')
  assert.equal(errors.paidBy, 'Select who paid for this expense.')
})

test('custom shares must sum to the expense total', () => {
  const errors = validateExpense(
    {
      title: 'Food',
      amount: '100',
      category: 'Groceries',
      paidBy: 'arun',
      splitType: 'unequal',
      shares: { arun: '25', bala: '25', charan: '25', david: '20' },
    },
    ['Groceries'],
    members,
  )
  assert.equal(errors.shares, 'Roommate shares must add up to the full expense amount.')
  const missingShare = validateExpense({
    title: 'Food',
    amount: '100',
    category: 'Groceries',
    paidBy: 'arun',
    splitType: 'unequal',
    shares: { arun: '', bala: '100', charan: '0', david: '0' },
  }, ['Groceries'], members)
  assert.equal(missingShare.shares, 'Enter a non-negative share for every roommate.')
})

test('room validation checks roommate name and email', () => {
  const errors = validateRoom({
    roomName: 'Maple House',
    roommates: [{ name: '', email: 'invalid' }],
  })
  assert.equal(errors.roommates[0].name, 'Roommate name is required.')
  assert.equal(errors.roommates[0].email, 'Enter a valid email address.')
})

test('valid account and expense data passes client validation', () => {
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
    splitType: 'unequal',
    shares: { arun: '850.50', bala: '0', charan: '0', david: '0' },
  }, ['Rent', 'Other'], members), {})
})

test('client balances use payer net of their own share', () => {
  const balances = calculateMemberBalances(members, [{
    amount: 4000,
    paidBy: 'arun',
    shares: members.map((member) => ({ member: member.id, amount: 1000 })),
  }])
  assert.deepEqual(balances.map((member) => member.balance), [3000, -1000, -1000, -1000])
})

test('paid shares no longer appear as outstanding balances', () => {
  const balances = calculateMemberBalances(members, [{
    amount: 4000,
    paidBy: 'arun',
    shares: members.map((member) => ({
      member: member.id,
      amount: 1000,
      paid: member.id === 'arun' || member.id === 'bala',
    })),
  }])
  assert.deepEqual(balances.map((member) => member.balance), [2000, 0, -1000, -1000])
})

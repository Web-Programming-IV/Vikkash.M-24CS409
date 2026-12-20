import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  calculateExpenseSummary,
  calculateMemberBalances,
  getExpensePaymentStatus,
} from './expenseCalculations.js'

test('calculates SmartRoom member net balances from unpaid shares', () => {
  const result = calculateMemberBalances(
    [{ _id: 'payer' }, { _id: 'roommate' }],
    [{
      paidBy: { _id: 'payer' },
      shares: [
        { member: { _id: 'payer' }, amount: 40, paid: true },
        { member: { _id: 'roommate' }, amount: 60, paid: false },
      ],
    }],
  )
  assert.deepEqual(result, [
    { memberId: 'payer', balance: 60 },
    { memberId: 'roommate', balance: -60 },
  ])
})

test('summarizes expense and settled share amounts', () => {
  const summary = calculateExpenseSummary(
    [{
      amount: 12,
      paidBy: 'payer',
      shares: [
        { member: 'payer', amount: 6, paid: true },
        { member: 'roommate', amount: 6, paid: false },
      ],
    }],
    [{ id: 'payer' }, { id: 'roommate' }],
  )
  assert.equal(summary.total, 12)
  assert.equal(summary.expenseCount, 1)
  assert.equal(summary.paidShareAmount, 6)
  assert.equal(summary.unpaidShareAmount, 6)
})

test('distinguishes paid, partial, and unpaid expense rows', () => {
  assert.equal(getExpensePaymentStatus({ shares: [{ paid: true }] }), 'Paid')
  assert.equal(getExpensePaymentStatus({ shares: [{ paid: true }, { paid: false }] }), 'Partial')
  assert.equal(getExpensePaymentStatus({ shares: [{ paid: false }] }), 'Unpaid')
})


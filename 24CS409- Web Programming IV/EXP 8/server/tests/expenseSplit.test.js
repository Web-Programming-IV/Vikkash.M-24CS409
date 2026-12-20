const assert = require('node:assert/strict');
const { test } = require('node:test');
const { calculateBalances } = require('../utils/expenseSplit');

test('uses the SmartRoom unsettled-share net balance formula', () => {
  const balances = calculateBalances(
    ['payer', 'roommate'],
    [{
      paidBy: 'payer',
      shares: [
        { member: 'payer', amount: 40, paid: true },
        { member: 'roommate', amount: 60, paid: false },
      ],
    }],
  );
  assert.deepEqual(balances, [
    { memberId: 'payer', balance: 60 },
    { memberId: 'roommate', balance: -60 },
  ]);
});

test('ignores settled shares and rounds balances in cents', () => {
  const balances = calculateBalances(
    ['payer', 'roommate'],
    [{
      paidBy: 'payer',
      shares: [
        { member: 'payer', amount: 0.34, paid: true },
        { member: 'roommate', amount: 0.33, paid: true },
      ],
    }],
  );
  assert.deepEqual(balances, [
    { memberId: 'payer', balance: 0 },
    { memberId: 'roommate', balance: 0 },
  ]);
});


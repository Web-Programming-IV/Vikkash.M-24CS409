const assert = require('node:assert/strict');
const test = require('node:test');
const AppError = require('./AppError');
const { calculateBalances, calculateShares } = require('./expenseSplit');

const memberIds = ['arun', 'bala', 'charan', 'david'];

test('equal split distributes remainder cents and exactly adds up', () => {
  const shares = calculateShares({ amount: 10, memberIds: ['a', 'b', 'c'] });
  assert.deepEqual(shares, [
    { member: 'a', amount: 3.34 },
    { member: 'b', amount: 3.33 },
    { member: 'c', amount: 3.33 },
  ]);
  assert.deepEqual(calculateShares({ amount: 0.29, memberIds: ['a'] }), [
    { member: 'a', amount: 0.29 },
  ]);
  assert.throws(() => calculateShares({ amount: 0.291, memberIds: ['a'] }), AppError);
  assert.throws(() => calculateShares({ amount: Number.MAX_SAFE_INTEGER, memberIds: ['a'] }), AppError);
})

test('four members sharing a 4000 expense produces correct net balances', () => {
  const shares = calculateShares({ amount: 4000, memberIds }).map((share) => ({
    ...share,
    paid: share.member === 'arun',
  }));
  const balances = calculateBalances(memberIds, [
    { amount: 4000, paidBy: 'arun', shares },
  ]);
  assert.deepEqual(balances.map(({ balance }) => balance), [3000, -1000, -1000, -1000]);
})

test('marking a member share paid clears both sides of that debt', () => {
  const shares = calculateShares({ amount: 4000, memberIds }).map((share) => ({
    ...share,
    paid: share.member === 'arun' || share.member === 'bala',
  }));
  const balances = calculateBalances(memberIds, [
    { amount: 4000, paidBy: 'arun', shares },
  ]);
  assert.deepEqual(balances.map(({ balance }) => balance), [2000, 0, -1000, -1000]);
})

test('unequal split must reconcile and include each room member once', () => {
  const shares = calculateShares({
    amount: 100,
    splitType: 'unequal',
    memberIds: ['a', 'b'],
    shares: [{ memberId: 'a', amount: 25 }, { memberId: 'b', amount: 75 }],
  });
  assert.deepEqual(shares, [{ member: 'a', amount: 25 }, { member: 'b', amount: 75 }]);
  assert.throws(() => calculateShares({
    amount: 100,
    splitType: 'unequal',
    memberIds: ['a', 'b'],
    shares: [{ memberId: 'a', amount: 25 }, { memberId: 'b', amount: 70 }],
  }), AppError);
  assert.throws(() => calculateShares({
    amount: 100,
    splitType: 'unequal',
    memberIds: ['a', 'b'],
    shares: [{ memberId: 'a', amount: '' }, { memberId: 'b', amount: 100 }],
  }), AppError);
})

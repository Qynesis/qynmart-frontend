import test from 'node:test'
import assert from 'node:assert/strict'
import { rewards, coinQuote, creditLimit } from './rewards.js'

const day = 86400000
const order = { member: 'A', status: 'delivered', deliveredAt: 1, returnDays: 1, total: 1000 }
const shop = { profile: { code: 'A' }, profiles: [], orders: [] }

test('release after returns, photo replaces written credit, exclude reversed orders', () => {
  const purchase = { ...order, reviews: [{ at: 2, stars: 1, photo: 'image' }, { at: 2, stars: 5 }] }
  const s = { ...shop, orders: [purchase, { ...order, status: 'returned' }, { ...order, status: 'cancelled' }] }
  assert.equal(rewards(s, day).pending, 45)
  assert.equal(rewards(s, day).balance, 0)
  assert.equal(rewards(s, day + 1).balance, 45)
  assert.equal(rewards(s, day + 1).completed, 1)
})

test('tier thresholds, first bonus once and pilot limit', () => {
  for (const [count, title] of [[0,'Member'], [4,'Member'], [5,'Silver'], [15,'Gold'], [30,'Platinum'], [200,'Platinum']]) {
    const result = rewards({ ...shop, orders: Array.from({ length: count }, (_, no) => ({ ...order, no })) }, day + 2)
    assert.equal(result.tier.title, title)
    assert.equal(result.balance, Math.min(creditLimit, count ? 20 + count * 10 : 0))
  }
})

test('a referral pays only once, with no cross-account purchase credit', () => {
  const s = { ...shop, profiles: [{ code: 'B', invitedBy: 'A' }],
    orders: [1,2].map(no => ({ ...order, member: 'B', no })) }
  assert.equal(rewards(s, day + 2).balance, 30)
  assert.equal(rewards(s, day + 2).completed, 0)
  assert.equal(rewards({ ...s, profile: null }).balance, 0)
})

test('redemption respects inventory budgets, 5% and available balance', () => {
  const lines = [{ product: { store: 'shop', categoryId: 'audio', price: 450 }, qty: 1 }]
  const s = { ...shop, coinBudgets: { 'shop/audio': 30 }, orders: [{ store: 'shop', coinAllocation: { audio: 20 }, status: 'new' }] }
  assert.equal(coinQuote(s, lines, 200).coins, 10)
  s.orders[0].status = 'returned'
  assert.equal(coinQuote(s, lines, 200).coins, 22)
  assert.equal(coinQuote(s, lines, 7).coins, 7)
})

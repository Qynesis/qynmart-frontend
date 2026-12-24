export const tiers = [
  { title: 'Member', orders: 0, perk: 'Standard rewards' },
  { title: 'Silver', orders: 5, perk: 'Bonus coins' },
  { title: 'Gold', orders: 15, perk: 'Selected delivery discounts' },
  { title: 'Platinum', orders: 30, perk: 'Priority support and early access' },
]
export const creditLimit = 1000
export const releaseTime = order => order.deliveredAt + order.returnDays * 86400000
export const canReturn = (order, now = Date.now()) => order.status === 'delivered' && order.mine &&
  (!order.deliveredAt || now < releaseTime(order))
export const ownsOrder = (s, order) => !!order.member && order.member === s.profile?.code
export const maxDiscount = total => Math.floor(total / 20)

// Rebuild credits from unique order and review records, never from page visits.
export function rewards(s, now = Date.now()) {
  const code = s.profile?.code
  const orders = s.orders.filter(o => ownsOrder(s, o))
  const delivered = orders.filter(o => o.status === 'delivered').sort((a,b) => releaseTime(a) - releaseTime(b))
  const completed = delivered.filter(o => releaseTime(o) <= now).length
  const tier = tiers.filter(t => t.orders <= completed).at(-1)
  const next = tiers.find(t => t.orders > completed)
  const entries = []
  for (const order of orders) {
    if (order.coins && !['cancelled', 'returned'].includes(order.status)) {
      entries.push({ label: 'Redeemed', amount: -order.coins, at: order.placedAt, no: order.no })
    }
  }
  delivered.forEach((o, index) => {
    const at = releaseTime(o)
    if (!index) entries.push({ label: 'First completed order', amount: 20, at, no: o.no })
    const amount = Math.floor((o.total - (o.coins || 0)) / 100)
    if (amount) entries.push({ label: 'Order reward', amount, at, no: o.no })
    for (const review of o.reviews || []) {
      entries.push({
        label: review.photo ? 'Photo review' : 'Written review',
        amount: review.photo ? 10 : 5, at: Math.max(at, review.at), no: o.no,
      })
    }
  })
  if (code) {
    for (const friend of s.profiles.filter(p => p.invitedBy === code)) {
      const times = s.orders.filter(o => o.member === friend.code && o.status === 'delivered').map(releaseTime)
      if (times.length) entries.push({ label: 'Successful referral', amount: 30, at: Math.min(...times) })
    }
  }
  let room = creditLimit, balance = 0, pending = 0
  entries.sort((a,b) => a.at - b.at)
  for (const entry of entries) {
    if (entry.amount > 0) {
      entry.amount = Math.min(room, entry.amount)
      room -= entry.amount
    }
    entry.pending = entry.at > now
    if (entry.pending) pending += entry.amount
    else balance += entry.amount
  }
  return { balance, pending, completed, tier, next, entries: entries.filter(e => e.amount).reverse() }
}

// Reserve the platform-funded discount at checkout. Reversed orders free the budget.
export function budgetRemaining(s, store, category) {
  const key = store + '/' + category
  const limit = s.coinBudgets[key]
  if (limit == null) return Infinity
  const spent = s.orders.reduce((sum, o) => {
    if (o.store !== store || ['cancelled', 'returned'].includes(o.status)) return sum
    return sum + (o.coinAllocation?.[category] ?? 0)
  }, 0)
  return Math.max(0, limit - spent)
}

export function coinQuote(s, lines, available) {
  const totals = new Map()
  for (const { product, qty } of lines) {
    totals.set(product.categoryId, (totals.get(product.categoryId) || 0) + product.price * qty)
  }
  let coins = 0
  const coinAllocation = {}
  for (const [category, total] of totals) {
    const amount = Math.min(maxDiscount(total), available - coins, budgetRemaining(s, lines[0].product.store, category))
    if (amount > 0) {
      coinAllocation[category] = amount
      coins += amount
    }
  }
  return { coins, coinAllocation }
}

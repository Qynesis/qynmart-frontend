/**
 * Everything the screens read and change, kept in this browser. When QynMart's backend exists, the functions below are
 * the ones to point at it; the screens don't know where the data lives.
 */
import { useSyncExternalStore } from 'react'
import { BANNERS, BOOSTED, CATEGORIES, PAYMENT_FEE_BP, PRODUCTS, STORES } from './seed'

const KEY = 'qynmart:2'
const DAY = 86_400_000
const ago = (days) => Date.now() - days * DAY

const orderFrom = (no, store, productId, size, qty, status, days, customer) => {
  const product = PRODUCTS.find((x) => x.id === productId)
  return {
    no, store, status, placedAt: ago(days), payment: 'cod', delivery: 70, customer,
    lines: [{ productId, title: product.title, size, qty, price: product.price }],
    total: product.price * qty, ...(status === 'shipped' || status === 'delivered' ? { courier: 'Pathao', tracking: `PT-${no.slice(-4)}` } : {}),
  }
}

const initial = () => ({
  products: PRODUCTS,
  stores: STORES,
  cart: [],
  district: 'Dhaka',
  recent: [],
  saved: [],
  user: null,
  /** The shop this person sells with */
  sellerStore: null,
  orders: [
    orderFrom('QM-204118', 'meghna', 'p01', '42', 1, 'new', 0.1, { name: 'Sadia Rahman', phone: '01711000011', address: 'Road 5, Dhanmondi', district: 'Dhaka' }),
    orderFrom('QM-204097', 'meghna', 'p04', '41', 1, 'accepted', 0.8, { name: 'Imran Kabir', phone: '01811000012', address: 'GEC Circle', district: 'Chattogram' }),
    orderFrom('QM-203990', 'meghna', 'p02', '38', 2, 'shipped', 2, { name: 'Lamia Haque', phone: '01911000013', address: 'Shibbari', district: 'Khulna' }),
    orderFrom('QM-203871', 'meghna', 'p31', '', 1, 'delivered', 6, { name: 'Rafiq Uddin', phone: '01611000014', address: 'Uttara Sector 7', district: 'Dhaka' }),
    orderFrom('QM-203804', 'meghna', 'p03', '30', 2, 'delivered', 9, { name: 'Mitu Das', phone: '01511000015', address: 'Ambarkhana', district: 'Sylhet' }),
  ],
  boosts: BOOSTED.map(([productId, days]) => ({ productId, until: Date.now() + days * DAY })),
  banners: BANNERS.map((b) => ({ ...b, status: 'live' })),
  payments: [],
  rates: Object.fromEntries(CATEGORIES.map((c) => [c.id, c.commissionBp])),
  prices: { boostPerDay: 60, bannerPerDay: 900 },
})

const read = () => {
  try {
    const kept = JSON.parse(localStorage.getItem(KEY))
    return kept ? { ...initial(), ...kept } : initial()
  } catch {
    return initial()
  }
}

let state = read()
const listeners = new Set()
const set = (patch) => {
  state = { ...state, ...patch }
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    window.dispatchEvent(new Event('storage-full'))
  }
  listeners.forEach((l) => l())
}
const subscribe = (listener) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
export const useShop = () => useSyncExternalStore(subscribe, () => state)

// ─── Reading ───────────────────────────────────

export const storeOf = (s, id) => s.stores.find((x) => x.id === id)
export const categoryOf = (id) => CATEGORIES.find((c) => c.id === id)
export const productOf = (s, id) => s.products.find((x) => x.id === id)
export const boostOf = (s, productId, now = Date.now()) => s.boosts.find((b) => b.productId === productId && b.until > now)
export const onSale = (s) => s.products.filter((x) => x.status === 'live')
export const cartCount = (s) => s.cart.reduce((n, l) => n + l.qty, 0)
export const cartLines = (s) => s.cart.flatMap((l) => {
  const product = productOf(s, l.productId)
  return product ? [{ ...l, product }] : []
})

const SORTS = {
  popular: (a, b) => b.sold - a.sold,
  new: (a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0) || b.id.localeCompare(a.id),
  cheap: (a, b) => a.price - b.price,
  dear: (a, b) => b.price - a.price,
  rated: (a, b) => b.rating - a.rating,
}

/** Products for a list. Paid spots come first only in the default order, at most two, and always carry their label */
export function search(s, { q = '', top, categoryId, store, offers, inStock, live, min, max, sort = 'popular' } = {}) {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean)
  const list = onSale(s).filter((x) => {
    const category = categoryOf(x.categoryId)
    const shop = storeOf(s, x.store)
    const text = `${x.title} ${category.name} ${category.top} ${shop.name}`.toLowerCase()
    return (
      words.every((w) => text.includes(w)) &&
      (!top || category.top === top) && (!categoryId || x.categoryId === categoryId) && (!store || x.store === store) &&
      (!offers || x.regular) && (!inStock || x.stock > 0) && (!live || shop.qynpos) &&
      (min == null || x.price >= min) && (max == null || x.price <= max)
    )
  }).sort(SORTS[sort] ?? SORTS.popular)
  if (sort !== 'popular' || store) return list
  const paid = list.filter((x) => x.stock > 0 && boostOf(s, x.id)).slice(0, 2)
  return [...paid.map((x) => ({ ...x, sponsored: true })), ...list.filter((x) => !paid.includes(x))]
}

/** What a seller is left with from one sale */
export function earnings(s, categoryId, price) {
  const bp = s.rates[categoryId] ?? 0
  const commission = Math.round((price * bp) / 100) / 100
  const fee = Math.round((price * PAYMENT_FEE_BP) / 100) / 100
  return { bp, commission, fee, net: price - commission - fee }
}

export const setDistrict = (district) => set({ district })
export const rememberSearch = (q) => set({ recent: [q, ...state.recent.filter((x) => x !== q)].slice(0, 5) })
export const deliveryFee = (district) => (district === 'Dhaka' ? 70 : 130)
/** First and last day a parcel should arrive */
export const deliveryDays = (district) => (district === 'Dhaka' ? [1, 2] : [3, 5])

// ─── Shopping ──────────────────────────────────

const sameLine = (a, b) => a.productId === b.productId && a.size === b.size

export function bagSummary(s) {
  const lines = cartLines(s)
  const parcels = [...new Set(lines.map(l => l.product.store))].map(id => ({
    store: storeOf(s, id), lines: lines.filter(l => l.product.store === id),
  }))
  const subtotal = lines.reduce((sum, l) => sum + l.product.price * l.qty, 0)
  const delivery = deliveryFee(s.district) * parcels.length
  return { lines, parcels, subtotal, delivery, total: subtotal + delivery }
}

// Restore the original line position so undo also restores the parcel order.
export function restoreLine({ productId, size, qty }, index) {
  const cart = [...state.cart]
  if (cart.some(line => sameLine(line, { productId, size }))) return
  cart.splice(index, 0, { productId, size, qty })
  set({ cart })
}

export function addToCart(productId, size, qty = 1) {
  const line = { productId, size, qty }
  const stock = productOf(state, productId).stock
  const found = state.cart.find((l) => sameLine(l, line))
  set({ cart: found ? state.cart.map((l) => (l === found ? { ...l, qty: Math.min(stock, l.qty + qty) } : l)) : [...state.cart, line] })
}
export const setQty = (line, qty) =>
  set({ cart: qty < 1 ? state.cart.filter((l) => !sameLine(l, line)) : state.cart.map((l) => (sameLine(l, line) ? { ...l, qty } : l)) })
export const toggleSaved = (id) => set({ saved: state.saved.includes(id) ? state.saved.filter((x) => x !== id) : [...state.saved, id] })

/** One order per shop: each packs and sends its own parcel */
export function placeOrder(customer, payment) {
  const lines = cartLines(state)
  const stores = [...new Set(lines.map((l) => l.product.store))]
  const base = 204_200 + state.orders.length * 13
  const placed = stores.map((store, n) => {
    const mine = lines.filter((l) => l.product.store === store)
    return {
      no: `QM-${base + n}`, store, status: 'new', placedAt: Date.now(), payment, mine: true, customer, delivery: deliveryFee(customer.district),
      lines: mine.map(({ product, size, qty }) => ({ productId: product.id, title: product.title, size, qty, price: product.price })),
      total: mine.reduce((sum, l) => sum + l.product.price * l.qty, 0),
    }
  })
  set({
    orders: [...placed, ...state.orders],
    cart: [],
    user: state.user ?? { name: customer.name, phone: customer.phone },
    products: state.products.map((x) => {
      const taken = lines.filter((l) => l.productId === x.id).reduce((n, l) => n + l.qty, 0)
      return taken ? { ...x, stock: Math.max(0, x.stock - taken) } : x
    }),
  })
  return placed.map((o) => o.no)
}

export function updateOrder(no, patch) {
  const order = state.orders.find((o) => o.no === no)
  const back = patch.status === 'cancelled' && order.status !== 'cancelled'
  set({
    orders: state.orders.map((o) => (o.no === no ? { ...o, ...patch } : o)),
    ...(back && {
      products: state.products.map((x) => {
        const line = order.lines.find((l) => l.productId === x.id)
        return line ? { ...x, stock: x.stock + line.qty } : x
      }),
    }),
  })
}

// ─── Selling ───────────────────────────────────

const COLORS = ['#2f6f8f', '#8a3f4d', '#2f8a4e', '#7a3d7d', '#d98c2b']

export function openStore({ name, area, phone }) {
  const id = `shop-${Date.now().toString(36)}`
  set({
    stores: [...state.stores, { id, name, area, phone, since: new Date().getFullYear(), rating: 0, qynpos: false, color: COLORS[state.stores.length % COLORS.length], about: '' }],
    sellerStore: id,
  })
  return id
}
/** `null`: leave the selling side */
export const sellAs = (storeId) => set({ sellerStore: storeId })
export const updateStore = (id, patch) => set({ stores: state.stores.map((x) => (x.id === id ? { ...x, ...patch } : x)) })

export function saveProduct(product, publish) {
  const status = !publish ? 'draft' : categoryOf(product.categoryId).needsApproval ? 'pending' : 'live'
  const defaults = { rating: 0, reviews: 0, sold: 0, sizes: [], photos: [] }
  if (product.id) set({ products: state.products.map((x) => (x.id === product.id ? { ...x, ...product, status } : x)) })
  else set({ products: [{ ...defaults, ...product, id: `n${Date.now().toString(36)}`, createdAt: Date.now(), status }, ...state.products] })
  return status
}
export const setProductStatus = (id, status, reason) => set({ products: state.products.map((x) => (x.id === id ? { ...x, status, reason } : x)) })

/** Paid: the product takes one of the marked top spots in its category and in search */
export function boostProduct(productId, days, method) {
  const running = boostOf(state, productId)
  const until = (running?.until ?? Date.now()) + days * DAY
  const amount = days * state.prices.boostPerDay
  set({
    boosts: [...state.boosts.filter((b) => b.productId !== productId), { productId, until }],
    payments: [{ id: `pay${Date.now()}`, store: state.sellerStore, at: Date.now(), what: `${productOf(state, productId).title}, ${days} days on top`, amount, method }, ...state.payments],
  })
}
/** Paid, then looked at by QynMart before it shows on the home page */
export function bookBanner(banner, days, method) {
  const amount = days * state.prices.bannerPerDay
  set({
    banners: [...state.banners, { ...banner, id: `b${Date.now()}`, store: state.sellerStore, days, status: 'pending' }],
    payments: [{ id: `pay${Date.now()}`, store: state.sellerStore, at: Date.now(), what: `Home page banner, ${days} days`, amount, method }, ...state.payments],
  })
}

// ─── Running the marketplace ───────────────────

export const setRate = (categoryId, bp) => set({ rates: { ...state.rates, [categoryId]: bp } })
export const setPrices = (prices) => set({ prices: { ...state.prices, ...prices } })
export const reviewBanner = (id, ok) => set({ banners: state.banners.map((b) => (b.id === id ? { ...b, status: ok ? 'live' : 'refused' } : b)) })
export const startOver = () => set(initial())

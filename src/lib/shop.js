/**
 * Everything the screens read and change, kept in this browser. When QynMart's backend exists, the functions below are
 * the ones to point at it; the screens don't know where the data lives.
 */
import { rewards, coinQuote, ownsOrder, canReturn } from './rewards'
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

const newCode = () => 'QM' + Array.from(crypto.getRandomValues(new Uint8Array(5)), n => n.toString(16).padStart(2, '0')).join('').toUpperCase()

const initial = () => ({
  products: PRODUCTS,
  stores: STORES,
  cart: [],
  reels: [],
  reelActivity: {},
  coinBudgets: {},
  district: 'Dhaka',
  recent: [],
  saved: [],
  user: null,
  profiles: [],
  profile: null,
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
    if (!kept) return initial()
    const defaults = initial()
    const shop = { ...defaults, ...kept, rates: { ...defaults.rates, ...kept.rates } }
    // Retire the old category without losing receipts or unrelated cart items.
    const retired = new Set(shop.products.filter(p => p.categoryId === 'grocery').map(p => p.id))
    if (retired.size || shop.stores.some(store => store.id === 'haor')) {
      shop.products = shop.products.filter(p => !retired.has(p.id))
      shop.orders = shop.orders.map(order => order.store === 'haor' ? { ...order, formerSeller: 'Haor Grocers' } : order)
      shop.stores = shop.stores.filter(store => store.id !== 'haor')
      if (shop.sellerStore === 'haor') shop.sellerStore = null
      shop.banners = shop.banners.filter(b => b.store !== 'haor' && !retired.has(b.to?.split('/').pop()))
      shop.saved = shop.saved.filter(id => !retired.has(id))
      for (const key of ['cart', 'boosts', 'reels']) {
        shop[key] = shop[key].filter(item => !retired.has(item.productId))
      }
      delete shop.rates.grocery
    }
    return shop
  } catch {
    return initial()
  }
}

let state = read()
if (state.profiles.some(p => !p.code)) {
  const profiles = state.profiles.map(p => p.code ? p : { ...p, code: newCode() })
  const profile = profiles.find(p => p.email === state.profile?.email && p.provider === state.profile?.provider)
  state = { ...state, profiles, profile: profile ?? null }
  try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* Changes remain local to this tab. */ }
}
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

export const ADDRESS_LIMIT = 3

// The first address is the default. Keep it when Google refreshes profile details.
export function selectProfile(details) {
  const matches = p => p.email === details.email && p.provider === details.provider
  const profile = { ...state.profiles.find(matches), ...details }
  profile.code ??= newCode()
  const profiles = state.profiles.filter(p => !matches(p))
  set({ profile, profiles: [...profiles, profile], district: profile.addresses?.[0]?.district ?? state.district })
}

export function updateAddresses(addresses) {
  if (!state.profile || addresses.length > ADDRESS_LIMIT) return
  selectProfile({ ...state.profile, addresses })
}
export const signOut = () => set({ profile: null, user: null })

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
export function placeOrder(customer, payment, requestedCoins = 0) {
  let remaining = Math.min(rewards(state).balance, Math.max(0, Math.floor(requestedCoins)))
  const lines = cartLines(state)
  const stores = [...new Set(lines.map((l) => l.product.store))]
  const base = 204_200 + state.orders.length * 13
  const placed = stores.map((store, n) => {
    const mine = lines.filter((l) => l.product.store === store)
    const total = mine.reduce((sum, l) => sum + l.product.price * l.qty, 0)
    const { coins, coinAllocation } = coinQuote(state, mine, remaining)
    remaining -= coins
    return {
      no: `QM-${base + n}`, store, status: 'new', placedAt: Date.now(), payment, mine: true, customer, delivery: deliveryFee(customer.district),
      lines: mine.map(({ product, size, qty }) => ({ productId: product.id, title: product.title, size, qty, price: product.price })),
      total, coins, coinAllocation, member: state.profile?.code,
      returnDays: Math.max(...mine.map(l => l.product.returnDays ?? 7)),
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

export function submitReview(no, review) {
  const order = state.orders.find(o => o.no === no)
  if (!order || !ownsOrder(state, order) || order.status !== 'delivered' ||
      !order.lines.some(l => l.productId === review.productId) ||
      order.reviews?.some(r => r.productId === review.productId)) return
  updateOrder(no, { reviews: [...(order.reviews || []), { ...review, at: Date.now(), name: state.profile.name }] })
}

export function updateOrder(no, patch) {
  const order = state.orders.find((o) => o.no === no)
  if (patch.status === 'return_requested' && !canReturn(order)) return
  if (patch.status === 'delivered' && !order.deliveredAt) {
    patch = { ...patch, deliveredAt: Date.now(), returnDays: order.returnDays ?? 7 }
  }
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

export function setCoinBudget(key, limit) {
  set({ coinBudgets: { ...state.coinBudgets, [key]: limit } })
}
export const setRate = (categoryId, bp) => set({ rates: { ...state.rates, [categoryId]: bp } })
export const setPrices = (prices) => set({ prices: { ...state.prices, ...prices } })
export const reviewBanner = (id, ok) => set({ banners: state.banners.map((b) => (b.id === id ? { ...b, status: ok ? 'live' : 'refused' } : b)) })
export const startOver = () => {
  if (state.reels.length) videoTransaction('readwrite', store => store.clear()).catch(() => {})
  set(initial())
}

const demos = [
  ['p19', 3182, 287, 'Is the shade metal?', 'Yes, it has a curved metal shade.', 'That warm light would look so good on my desk.'],
  ['p09', 9140, 762, 'Does it come with a blouse piece?', 'Yes, an unstitched one.', 'Such a pretty shade of rose!'],
  ['p01', 6372, 514, 'How do these fit?', 'True to size. For wide feet we suggest going up half a size.', 'Love the all-black sole.'],
  ['p08', 4803, 396, 'What fabric is this?', 'Handloom cotton with a hand-stitched placket.', 'Saving this for Eid.'],
].map(([productId, views, loves, question, answer, note]) => ({
  id: 'demo-' + productId, productId, src: '/reels/' + productId + '.mp4',
  views, loves, comments: [
    { id: 'question', name: 'Nabila', text: question, loves: 7 },
    { id: 'answer', parent: 'question', seller: true, text: answer, loves: 3 },
    { id: 'note', name: 'Rafi', text: note, loves: 11 },
  ],
}))

function updateActivity(id, patch) {
  set({ reelActivity: { ...state.reelActivity, [id]: { ...state.reelActivity[id], ...patch } } })
}

export function countView(id) {
  updateActivity(id, { views: (state.reelActivity[id]?.views || 0) + 1 })
}

export function toggleLove(id, target = 'reel') {
  const hearts = state.reelActivity[id]?.hearts || {}
  updateActivity(id, { hearts: { ...hearts, [target]: !hearts[target] } })
}

export function addComment(id, text, parent) {
  if (!text.trim()) return
  const comments = state.reelActivity[id]?.comments || []
  const comment = { id: 'post-' + comments.length, name: 'You', text: text.trim(), parent }
  updateActivity(id, { comments: [...comments, comment] })
}
export const reelFeed = s => [...s.reels,...demos].flatMap(reel=>{
  const product=productOf(s,reel.productId)
  if(product?.status!=='live'||(reel.store && reel.store!==product.store))return []
  const activity = s.reelActivity[reel.id] || {}
  return [{
    ...reel, product, shop: storeOf(s,product.store),
    views: (reel.views || 0) + (activity.views || 0),
    hearts: activity.hearts || {},
    comments: [...(reel.comments || []), ...(activity.comments || [])],
  }]
})

// Video files exceed the localStorage budget. Keep only their IDs in the shop snapshot.
function videoTransaction(mode, action){
  return new Promise((resolve,reject)=>{
    const open=indexedDB.open('qynmart-video',1)
    open.onupgradeneeded=()=>open.result.createObjectStore('clips')
    open.onerror=()=>reject(open.error)
    open.onsuccess=()=>{
      const db=open.result
      const tx=db.transaction('clips',mode)
      const request=action(tx.objectStore('clips'))
      tx.oncomplete=()=>resolve(request.result)
      tx.onabort=()=>reject(tx.error)
      db.close()
    }
  })
}

export const readClip=id=>videoTransaction('readonly',store=>store.get(id))

export function checkClip(file){
  return new Promise((resolve,reject)=>{
    if(!file?.type.startsWith('video/'))return reject(new Error('Choose a video file.'))
    const video=document.createElement('video')
    const url=URL.createObjectURL(file)
    const finish=(error)=>{
      clearTimeout(timer)
      video.onloadeddata=null
      video.onerror=null
      video.removeAttribute('src')
      video.load()
      URL.revokeObjectURL(url)
      if(error)reject(new Error(error))
      else resolve()
    }
    const timer=setTimeout(()=>finish('Could not read this video. Try another clip.'),15000)
    video.onloadeddata=()=>{
      const seconds=video.duration
      if(!video.videoWidth||!Number.isFinite(seconds)||seconds<=0)finish('Choose a playable video with a known duration.')
      else if(seconds>30)finish('This reel is over 30 seconds. Trim it before uploading.')
      else finish()
    }
    video.onerror=()=>finish('This browser cannot play the file. Try an MP4 video.')
    video.preload='auto'
    video.src=url
  })
}

export async function publishReel(productId,file){
  const store=state.sellerStore
  await checkClip(file)
  const id='reel-'+Date.now().toString(36)+'-'+crypto.getRandomValues(new Uint32Array(1))[0].toString(36)
  await videoTransaction('readwrite',clips=>clips.put(file,id))
  const product=productOf(state,productId)
  if(!store||store!==state.sellerStore||product?.store!==store||product.status!=='live'){
    await videoTransaction('readwrite',clips=>clips.delete(id))
    throw new Error('Choose a live product from your shop.')
  }
  set({reels:[{id,productId,store},...state.reels]})
}

export async function removeReel(id){
  if(!state.reels.some(r=>r.id===id && r.store===state.sellerStore))return
  await videoTransaction('readwrite',clips=>clips.delete(id))
  const reelActivity = { ...state.reelActivity }
  delete reelActivity[id]
  set({reels:state.reels.filter(r=>r.id!==id), reelActivity})
}

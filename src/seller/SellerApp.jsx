import SellerReels from "./SellerReels"
import { Clapperboard, ArrowRight, Banknote, House, LogOut, Megaphone, Package, Settings, Tags } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, NavLink, Route, Routes, useNavigate } from 'react-router'
import { Logo } from '../components/Layout'
import { Button, Empty, Field, Row, Status } from '../components/ui'
import { day, plural, taka } from '../lib/format'
import { earnings, productOf, sellAs, storeOf, updateStore, useShop } from '../lib/shop'
import Promote from './Promote'
import QynposNote from './QynposNote'
import SellerOrders from './SellerOrders'
import { ProductForm, SellerProducts } from './SellerProducts'

const PAGES = [
  { to: '/seller', label: 'Today', icon: House, end: true },
  { to: '/seller/orders', label: 'Orders', icon: Package },
  { to: '/seller/products', label: 'Products', icon: Tags },
  { to: '/seller/reels', label: 'Reels', icon: Clapperboard },
  { to: '/seller/promote', label: 'Promote', icon: Megaphone },
  { to: '/seller/money', label: 'Money', icon: Banknote },
  { to: '/seller/settings', label: 'Settings', icon: Settings },
]

/** What an order leaves after QynMart's share */
const netOf = (s, order) => order.lines.reduce((n, l) => n + earnings(s, productOf(s, l.productId)?.categoryId, l.price).net * l.qty, 0)

export default function SellerApp() {
  const s = useShop()
  const navigate = useNavigate()
  const store = storeOf(s, s.sellerStore)
  if (!store) return <Navigate to="/sell" replace />
  const fresh = s.orders.filter((o) => o.store === store.id && o.status === 'new').length
  return (
    <div className="min-h-dvh md:grid md:grid-cols-[14rem_minmax(0,1fr)]">
      <header className="sticky top-0 z-20 border-b border-line bg-white md:h-dvh md:border-r md:border-b-0">
        <div className="flex items-center justify-between gap-3 px-4 pt-4 md:block md:px-5 md:pt-6">
          <Logo />
          <p className="truncate font-semibold md:mt-5">{store.name}</p>
        </div>
        <nav className="no-bar mt-2 flex overflow-x-auto px-2 md:mt-4 md:flex-col md:gap-1 md:px-3" aria-label="Your shop">
          {PAGES.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => `flex min-h-11 shrink-0 items-center gap-2.5 border-b px-3 md:rounded-md md:border-b-0 ${isActive ? 'border-leaf font-semibold text-leaf md:bg-rail' : 'border-transparent hover:bg-mist'}`}>
              <Icon className="hidden size-5 md:block" aria-hidden />{label}
              {label === 'Orders' && fresh > 0 && <span className="figures min-w-5 rounded-full bg-leaf px-1.5 text-center text-sm leading-5 font-semibold text-white md:ml-auto">{fresh}</span>}
            </NavLink>
          ))}
          <button type="button" onClick={() => { sellAs(null); navigate('/') }} className="flex min-h-11 shrink-0 items-center gap-2.5 rounded-md px-3 text-soft hover:bg-mist md:mt-4"><LogOut className="hidden size-5 md:block" aria-hidden />Leave</button>
        </nav>
      </header>
      <main className="min-w-0 px-4 py-8 md:px-10">
        <div className="mx-auto max-w-5xl">
          <Routes>
            <Route index element={<Today store={store} />} />
            <Route path="orders" element={<SellerOrders store={store} netOf={netOf} />} />
            <Route path="products" element={<SellerProducts store={store} />} />
            <Route path="products/new" element={<ProductForm store={store} />} />
            <Route path="products/:id" element={<ProductForm store={store} />} />
            <Route path="reels" element={<SellerReels key={store.id} store={store} />} />
            <Route path="promote" element={<Promote store={store} />} />
            <Route path="money" element={<Money store={store} />} />
            <Route path="settings" element={<StoreSettings key={store.id} store={store} />} />
            <Route path="*" element={<Navigate to="/seller" replace />} />
          </Routes>
        </div>
      </main>
    </div>
  )
}

function Today({ store }) {
  const s = useShop()
  const orders = s.orders.filter((o) => o.store === store.id)
  const products = s.products.filter((p) => p.store === store.id)
  const count = (status) => orders.filter((o) => o.status === status).length
  const low = products.filter((p) => p.status === 'live' && p.stock <= 5)
  const sold = orders.filter((o) => ['accepted', 'shipped', 'delivered'].includes(o.status))
  const todo = [
    [count('new'), '/seller/orders', (n) => `${plural(n, 'order')} to accept`],
    [count('accepted'), '/seller/orders', (n) => `${plural(n, 'parcel')} to hand to the courier`],
    [count('return_requested'), '/seller/orders', (n) => `${plural(n, 'return')} to take back`],
    [low.length, '/seller/products', (n) => `${plural(n, 'product')} nearly sold out`],
    [products.filter((p) => p.status === 'draft').length, '/seller/products', (n) => `${plural(n, 'draft')} to finish`],
  ].filter(([n]) => n)

  if (!products.length) {
    return (
      <>
        <Empty title={`${store.name} is open`} text="Put your first product on the shelf. It takes a photo, a price and a few words." action={<Button to="/seller/products/new" size="lg">Add a product</Button>} />
        {!store.qynpos && <QynposNote />}
      </>
    )
  }
  return (
    <>
      <h1 className="font-semibold text-4xl">Today at {store.name}</h1>
      <section className="mt-6">
        <h2 className="sr-only">To do</h2>
        {todo.length ? (
          <ul className="divide-y divide-line border-y border-line">
            {todo.map(([n, to, text]) => <li key={text(n)}><Link to={to} className="group flex min-h-14 items-center justify-between gap-3 text-lg font-semibold hover:text-leaf">{text(n)}<ArrowRight className="size-5 text-leaf" aria-hidden /></Link></li>)}
          </ul>
        ) : <p className="rounded-md bg-rail p-4">Nothing waits for you. New orders show up here.</p>}
      </section>
      <dl className="mt-10 grid gap-x-10 gap-y-6 sm:grid-cols-3">
        {[
          ['Sold, last 30 days', taka(sold.reduce((n, o) => n + o.total, 0))],
          ['Yours after fees', taka(sold.reduce((n, o) => n + netOf(s, o), 0))],
          ['Products on sale', products.filter((p) => p.status === 'live').length],
        ].map(([label, value]) => <div key={label} className="border-t-4 border-leaf pt-2"><dt className="text-soft">{label}</dt><dd className="font-semibold figures mt-1 text-4xl">{value}</dd></div>)}
      </dl>
      {!store.qynpos && <QynposNote />}
    </>
  )
}

function Money({ store }) {
  const s = useShop()
  const orders = s.orders.filter((o) => o.store === store.id && ['shipped', 'delivered'].includes(o.status))
  const ready = orders.filter((o) => o.status === 'delivered')
  const total = (list) => list.reduce((n, o) => n + netOf(s, o), 0)
  const paid = s.payments.filter((p) => p.store === store.id)
  return (
    <>
      <h1 className="font-semibold text-4xl">Money</h1>
      <dl className="mt-6 max-w-md space-y-2 rounded-lg bg-mist p-5">
        <Row label="On its way to customers">{taka(total(orders) - total(ready))}</Row>
        <Row label="Ready for your next payout" strong>{taka(total(ready))}</Row>
      </dl>
      <p className="mt-2 max-w-md text-base text-soft">An order is ready once it is delivered. Commission and the payment fee are already taken off.</p>
      <section className="mt-10">
        <h2 className="font-semibold text-2xl">Orders</h2>
        {orders.length ? (
          <div className="relative mt-3 overflow-x-auto"><table className="w-full text-left">
            <thead className="text-base text-soft"><tr className="border-b border-line">{['Order', 'Date', 'Sold for', 'Fees', 'Yours', ''].map((h, n) => <th key={h + n} scope="col" className={`py-2 pr-4 font-normal ${n > 1 && n < 5 ? 'text-right' : ''} ${n === 1 || n === 3 ? 'max-sm:hidden' : ''}`}>{h || <span className="sr-only">Status</span>}</th>)}</tr></thead>
            <tbody className="figures">{orders.map((o) => <tr key={o.no} className="border-b border-line"><td className="py-3 pr-4 font-semibold">{o.no}</td><td className="pr-4 max-sm:hidden">{day(o.placedAt)}</td><td className="pr-4 text-right">{taka(o.total)}</td><td className="pr-4 text-right max-sm:hidden">{taka(netOf(s, o) - o.total)}</td><td className="pr-4 text-right font-semibold">{taka(netOf(s, o))}</td><td><Status tone={o.status === 'delivered' ? 'good' : 'wait'}>{o.status === 'delivered' ? 'Ready' : 'On its way'}</Status></td></tr>)}</tbody>
          </table></div>
        ) : <p className="mt-2 text-soft">Sent orders are listed here with what they earn you.</p>}
      </section>
      {paid.length > 0 && (
        <section className="mt-10"><h2 className="font-semibold text-2xl">Paid for promotion</h2><ul className="mt-3 divide-y divide-line border-y border-line">{paid.map((p) => <li key={p.id} className="flex justify-between gap-4 py-3"><span>{p.what}<span className="block text-base text-soft">{day(p.at)}, {p.method}</span></span><span className="figures font-semibold">{taka(p.amount)}</span></li>)}</ul></section>
      )}
    </>
  )
}

function StoreSettings({ store }) {
  const [form, setForm] = useState({ name: store.name, area: store.area, about: store.about })
  const [saved, setSaved] = useState(false)
  const set = (k) => (e) => { setForm({ ...form, [k]: e.target.value }); setSaved(false) }
  return (
    <>
      <h1 className="font-semibold text-4xl">Settings</h1>
      <form className="mt-6 max-w-xl space-y-4" onSubmit={(e) => { e.preventDefault(); updateStore(store.id, form); setSaved(true) }}>
        <Field label="Shop name">{(f) => <input {...f} required minLength={2} value={form.name} onChange={set('name')} />}</Field>
        <Field label="Where it is">{(f) => <input {...f} required value={form.area} onChange={set('area')} />}</Field>
        <Field label="About the shop" hint="One or two sentences on your shop's page.">{(f) => <textarea {...f} className={`${f.className} py-2`} rows={3} maxLength={240} value={form.about} onChange={set('about')} />}</Field>
        <div className="flex items-center gap-4"><Button type="submit">Save</Button><span role="status">{saved && 'Saved'}</span></div>
      </form>
      <section className="mt-12 max-w-xl">
        <h2 className="font-semibold text-2xl">Connected apps</h2>
        {store.qynpos ? (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-4 rounded-md border border-line p-4">
            <div><p className="font-semibold">QynPOS</p><p className="text-base text-soft">Keeps stock and prices the same, and receives your orders.</p></div>
            <Button look="danger" onClick={() => updateStore(store.id, { qynpos: false })}>Stop access</Button>
          </div>
        ) : <QynposNote />}
      </section>
    </>
  )
}

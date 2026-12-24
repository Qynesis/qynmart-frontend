import OrderReviews from '../components/OrderReviews'
import { coinQuote, ownsOrder, canReturn, rewards } from '../lib/rewards'
import Select from '../components/Select'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { Photo } from '../components/Photo'
import { ProductGrid } from '../components/Products'
import { Button, Choice, Tick, Empty, Field, Row, Status, Steps } from '../components/ui'
import { arrival, dayTime, PHONE, plural, taka } from '../lib/format'
import { DISTRICTS } from '../lib/seed'
import { bagSummary, deliveryDays, onSale, placeOrder, productOf, setDistrict, storeOf, updateOrder, useShop } from '../lib/shop'

const Title = ({ children }) => <h1 className="font-semibold text-2xl md:text-4xl">{children}</h1>

function Thumb({ item }) {
  // Order lines carry no photo of their own
  const photos = productOf(useShop(), item.productId ?? item.id)?.photos
  return <span className="flex size-18 shrink-0 items-end justify-center border-b border-leaf bg-mist px-2 pt-2"><Photo photos={photos} className="size-full" /></span>
}

const PAYMENTS = [
  ['cod', 'Cash when it arrives', 'Pay the courier. Check the parcel first.'],
  ['bkash', 'bKash', 'You confirm in the bKash app.'],
  ['nagad', 'Nagad', 'You confirm in the Nagad app.'],
  ['card', 'Card', 'Visa, Mastercard or Amex.'],
]

export function CheckoutPage() {
  const s = useShop()
  const navigate = useNavigate()
  const addresses = s.profile?.addresses ?? []
  const [draft, setForm] = useState(() => addresses.find(a => a.district === s.district) ?? {
    name: s.profile?.name ?? s.user?.name ?? '', phone: s.profile ? '' : s.user?.phone ?? '', address: '',
  })
  // A district change must never reuse a saved street from a different district.
  const form = addresses.includes(draft) && draft.district !== s.district
    ? addresses.find(a => a.district === s.district) ?? { name: draft.name, phone: draft.phone, address: '' }
    : draft
  const [payment, setPayment] = useState('cod')
  const [errors, setErrors] = useState({})
  const {lines, parcels, delivery, subtotal, total} = bagSummary(s)
  const [apply, setApply] = useState(false)
  const balance = rewards(s).balance
  const limit = parcels.reduce((sum, parcel) => sum + coinQuote(s, parcel.lines, balance).coins, 0)
  const redeemable = Math.min(limit, balance)
  const discount = apply ? redeemable : 0
  const set = (k) => (e) => {
    setForm({ ...form, [k]: e.target.value })
    setErrors({ ...errors, [k]: undefined })
  }
  if (!lines.length) return <div className="page"><Empty title="Nothing to check out" text="Your bag is empty." action={<Button to="/">Look around</Button>} /></div>

  const submit = (e) => {
    e.preventDefault()
    const wrong = {
      ...(!form.name.trim() && { name: 'Enter the name for the parcel.' }),
      ...(!PHONE.test(form.phone.trim()) && { phone: 'Enter an 11-digit mobile number, like 01712345678.' }),
      ...(form.address.trim().length < 8 && { address: 'Enter the house, road and area.' }),
    }
    setErrors(wrong)
    const first = Object.keys(wrong)[0]
    if (first) return e.currentTarget.elements[first].focus()
    const numbers = placeOrder({ name: form.name.trim(), phone: form.phone.trim(), district: s.district, address: form.address.trim() }, payment, discount)
    navigate(`/orders/${numbers[0]}?placed=${numbers.length}`, { replace: true })
  }
  return (
    <form onSubmit={submit} noValidate className="page py-8">
      <Title>Checkout</Title>
      <div className="mt-6 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="max-w-2xl space-y-10">
          <section>
            <h2 className="font-semibold mb-4 text-2xl">Where should it go?</h2>
            {addresses.length > 0 && (
              <div className="mb-5 grid gap-2">
                {addresses.map((entry, i) => (
                  <button type="button" key={i} aria-pressed={form === entry}
                    className="rounded-md border border-transparent bg-white px-4 py-3 text-left wrap-anywhere aria-pressed:border-leaf aria-pressed:text-leaf"
                    onClick={() => {
                      setDistrict(entry.district)
                      setForm(entry)
                      setErrors({})
                    }}>
                    <strong>{entry.district}{i === 0 && ' · Default'}</strong>
                    <span className="block text-sm">{entry.address} · {entry.name}</span>
                  </button>
                ))}
              </div>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Name" error={errors.name}>{(f) => <input {...f} name="name" autoComplete="name" value={form.name} onChange={set('name')} />}</Field>
              <Field label="Mobile number" error={errors.phone} hint="The courier calls this number.">{(f) => <input {...f} name="phone" type="tel" inputMode="numeric" autoComplete="tel-national" value={form.phone} onChange={set('phone')} />}</Field>
              <Field label="District">{(f) => <Select placeholder="Search districts" {...f} name="district" value={s.district} onChange={e => setDistrict(e.target.value)}>{DISTRICTS.map((d) => <option key={d}>{d}</option>)}</Select>}</Field>
              <Field label="Address" error={errors.address} className="sm:col-span-2">{(f) => <textarea {...f} className={`${f.className} py-2`} name="address" rows={3} autoComplete="street-address" placeholder="House, road, area" value={form.address} onChange={set('address')} />}</Field>
            </div>
          </section>
          <fieldset>
            <legend className="font-semibold mb-4 text-2xl">How do you want to pay?</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {PAYMENTS.map(([value, label, note]) => <Choice key={value} name="payment" value={value} current={payment} onChange={setPayment}><span className="block font-semibold">{label}</span><span className="block text-base text-soft">{note}</span></Choice>)}
            </div>
            {payment !== 'cod' && <p className="mt-3 text-base text-soft">Payments are not connected yet: no money is taken in this preview.</p>}
          </fieldset>
        </div>
        <aside className="rounded-lg bg-mist p-5 lg:sticky lg:top-36">
          <h2 className="font-semibold text-2xl">Your order</h2>
          {parcels.map(({ store, lines: mine }) => (
            <div key={store.id} className="border-b border-line py-3">
              <p className="font-semibold">{store.name}</p>
              <ul>{mine.map((l) => <li key={l.productId + l.size} className="flex justify-between gap-3 text-soft"><span>{l.qty} × {l.product.title}{l.size && `, ${l.size}`}</span><span className="figures">{taka(l.product.price * l.qty)}</span></li>)}</ul>
              <p className="mt-1 text-base">Arrives {arrival(deliveryDays(s.district))}</p>
            </div>
          ))}
          {redeemable > 0 && <Tick checked={apply} onChange={setApply}>Use {redeemable} QynCoins</Tick>}
          <dl className="mt-3 space-y-2">
            <Row label="Products">{taka(subtotal)}</Row>
            <Row label={`Delivery, ${plural(parcels.length, 'parcel')}`}>{taka(delivery)}</Row>
            {discount > 0 && <Row label="QynCoins">{taka(-discount)}</Row>}
            <Row label="You pay" strong>{taka(total - discount)}</Row>
          </dl>
          <Button type="submit" size="lg" className="mt-5 w-full">Place order</Button>
        </aside>
      </div>
    </form>
  )
}

const BUYER = {
  new: ['wait', 'Waiting for the shop'], accepted: ['wait', 'Being packed'], shipped: ['good', 'On its way'], delivered: ['good', 'Delivered'],
  cancelled: ['off', 'Cancelled'], return_requested: ['wait', 'Return asked for'], returned: ['off', 'Returned'],
}

export function OrdersPage() {
  const s = useShop()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const mine = s.orders.filter((o) => o.mine)
  const find = (e) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const no = f.get('no').trim().toUpperCase()
    const order = s.orders.find((o) => o.no === no && o.customer.phone === f.get('phone').trim())
    if (order) navigate(`/orders/${no}`)
    else setError('No order has this number and phone together. Check both.')
  }
  return (
    <div className="page py-8">
      <Title>Your orders</Title>
      {mine.length ? (
        <ul className="mt-6 divide-y divide-line border-y border-line">
          {mine.map((o) => (
            <li key={o.no}>
              <Link to={`/orders/${o.no}`} className="group flex flex-wrap items-center gap-x-5 gap-y-2 py-4">
                <Thumb item={o.lines[0]} />
                <span className="min-w-40 flex-1"><span className="block font-semibold group-hover:underline">{o.lines[0].title}{o.lines.length > 1 && ` and ${o.lines.length - 1} more`}</span><span className="block text-base text-soft">{o.no}, {storeOf(s, o.store)?.name ?? o.formerSeller ?? 'Former seller'}</span></span>
                <Status tone={BUYER[o.status][0]}>{BUYER[o.status][1]}</Status>
                <span className="figures w-24 text-right font-semibold">{taka(o.total + o.delivery - (o.coins || 0))}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-soft">Orders placed on this phone or computer show up here.</p>
      )}
      <form onSubmit={find} className="mt-12 max-w-md space-y-4">
        <h2 className="font-semibold text-2xl">Track another order</h2>
        <Field label="Order number">{(f) => <input {...f} name="no" required placeholder="QM-204118" />}</Field>
        <Field label="Mobile number used for it" error={error}>{(f) => <input {...f} name="phone" type="tel" required />}</Field>
        <Button type="submit" look="plain">Find order</Button>
      </form>
    </div>
  )
}

const FLOW = ['new', 'accepted', 'shipped', 'delivered']

export function OrderPage() {
  const { no } = useParams()
  const s = useShop()
  const placed = new URLSearchParams(window.location.search).get('placed')
  const order = s.orders.find((o) => o.no === no)
  if (!order) return <div className="page"><Empty title="No order with this number" action={<Button to="/orders">Your orders</Button>} /></div>
  const store = storeOf(s, order.store) ?? { name: order.formerSeller ?? 'Former seller' }
  const at = FLOW.indexOf(order.status)
  const returnable = canReturn(order)
  return (
    <div className="page py-8">
      {placed && (
        <div className="mb-8 rounded-lg bg-rail p-5" role="status">
          <p className="font-semibold text-3xl">Order placed. Thank you!</p>
          <p className="mt-1">{Number(placed) > 1 ? `Your bag came from ${placed} shops, so it is ${placed} orders, one parcel each. ` : ''}{store.name} now checks and packs it. <Link to="/orders" className="font-semibold text-leaf underline">See all your orders</Link></p>
        </div>
      )}
      <Title>Order {order.no}</Title>
      <p className="mt-1 text-soft">Placed {dayTime(order.placedAt)}</p>
      <div className="mt-8">
        {at < 0 ? <Status tone={BUYER[order.status][0]}><span className="text-lg font-semibold">{BUYER[order.status][1]}{order.reason && `: ${order.reason}`}</span></Status> : (
          <Steps at={at} steps={[
            { label: 'Ordered', note: 'The shop checks its stock' },
            { label: 'Packed', note: `At ${store.name}` },
            { label: 'On its way', note: order.courier ? `${order.courier}${order.tracking ? ` ${order.tracking}` : ''}` : 'The courier will call you' },
            { label: 'Delivered', note: at < 3 ? arrival(deliveryDays(order.customer.district), order.placedAt) : undefined },
          ]} />
        )}
      </div>
      <div className="mt-10 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <ul className="divide-y divide-line border-y border-line">
          {order.lines.map((l) => <li key={l.productId + l.size} className="flex items-center gap-4 py-4"><Thumb item={l} /><span className="flex-1">{productOf(s, l.productId) ? <Link to={`/p/${l.productId}`} className="font-semibold hover:underline">{l.title}</Link> : <strong>{l.title}</strong>}<span className="block text-base text-soft">{[`${l.qty} ×`, taka(l.price), l.size && `size ${l.size}`].filter(Boolean).join(' ')}</span></span><span className="figures font-semibold">{taka(l.qty * l.price)}</span></li>)}
        </ul>
        <aside className="space-y-5 rounded-lg bg-mist p-5">
          <dl className="space-y-2"><Row label="Products">{taka(order.total)}</Row><Row label="Delivery">{taka(order.delivery)}</Row>{order.coins > 0 && <Row label="QynCoins">{taka(-order.coins)}</Row>}<Row label={order.payment === 'cod' ? 'Pay on delivery' : 'Total'} strong>{taka(order.total + order.delivery - (order.coins || 0))}</Row></dl>
          <address className="not-italic"><p className="font-semibold">{order.customer.name}</p><p>{order.customer.phone}</p><p>{order.customer.address}, {order.customer.district}</p></address>
          {order.mine && (order.status === 'new' || order.status === 'accepted') && <Button look="danger" className="w-full" onClick={() => updateOrder(no, { status: 'cancelled', reason: 'you cancelled it' })}>Cancel order</Button>}
          {returnable && <Button look="plain" className="w-full" onClick={() => updateOrder(no, { status: 'return_requested' })}>Ask to return it</Button>}
        </aside>
      </div>
      {ownsOrder(s, order) && order.status === 'delivered' && <OrderReviews order={order} />}
    </div>
  )
}

export function SavedPage() {
  const s = useShop()
  const products = onSale(s).filter((p) => s.saved.includes(p.id))
  return (
    <div className="page py-8">
      {products.length ? <><Title>Saved</Title><ProductGrid savedOptions products={products} className="mt-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5" /></> : <Empty title="Nothing saved yet" text="Press the heart on a product to keep it here." action={<Button to="/">Look around</Button>} />}
    </div>
  )
}

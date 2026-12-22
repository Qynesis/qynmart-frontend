import Select from '../components/Select'
import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { Photo } from '../components/Photo'
import { Button, Choice, Empty, Field, Row, Status } from '../components/ui'
import { day, plural, taka } from '../lib/format'
import { boostOf, boostProduct, bookBanner, categoryOf, useShop } from '../lib/shop'

const METHODS = ['bKash', 'Nagad', 'Card']
const BACKDROPS = [['Green', '#e1f0e8'], ['Rose', '#f9e3ea'], ['Blue', '#e2e7f6'], ['Sand', '#f1ecd8']]
const BANNER = { live: ['good', 'On the home page'], pending: ['wait', 'Being checked'], refused: ['bad', 'Not accepted, money returned'] }

function Days({ options, value, onChange, perDay }) {
  return (
    <fieldset>
      <legend className="mb-2 font-semibold">For how long</legend>
      <div className="grid gap-3 sm:grid-cols-3">{options.map((d) => <Choice key={d} name="days" value={d} current={value} onChange={onChange}><span className="block font-semibold">{plural(d, 'day')}</span><span className="figures block text-base text-soft">{taka(d * perDay)}</span></Choice>)}</div>
    </fieldset>
  )
}

function Pay({ amount, method, setMethod, label, disabled }) {
  return (
    <div className="rounded-lg bg-mist p-5">
      <fieldset><legend className="mb-2 font-semibold">Pay with</legend><div className="flex flex-wrap gap-3">{METHODS.map((m) => <Choice key={m} name="method" value={m} current={method} onChange={setMethod} className="bg-white">{m}</Choice>)}</div></fieldset>
      <dl className="mt-4"><Row label="To pay now" strong>{taka(amount)}</Row></dl>
      <Button type="submit" size="lg" className="mt-4 w-full" disabled={disabled}>{label} {taka(amount)}</Button>
      <p className="mt-2 text-base text-soft">Payments are not connected yet: no money is taken in this preview.</p>
    </div>
  )
}

/** Paid visibility: a product on top of its category, or a banner on the home page */
export default function Promote({ store }) {
  const s = useShop()
  const [params, setParams] = useSearchParams()
  const kind = params.get('kind') ?? 'top'
  const [done, setDone] = useState('')
  const products = s.products.filter((p) => p.store === store.id && p.status === 'live')
  const running = products.map((p) => ({ p, boost: boostOf(s, p.id) })).filter((x) => x.boost)
  const banners = s.banners.filter((b) => b.store === store.id)
  if (!products.length) return <Empty title="Nothing to promote yet" text="Put a product on sale first." action={<Button to="/seller/products/new">Add a product</Button>} />
  return (
    <>
      <h1 className="font-semibold text-4xl">Promote</h1>
      <p className="mt-2 max-w-2xl text-soft">Paid places are always marked “Sponsored”. They change where your product is seen, never its rating or reviews.</p>
      {(running.length > 0 || banners.length > 0) && (
        <section className="mt-8"><h2 className="font-semibold text-2xl">Yours now</h2>
          <ul className="mt-2 divide-y divide-line border-y border-line">
            {running.map(({ p, boost }) => <li key={p.id} className="flex flex-wrap justify-between gap-3 py-3"><span className="font-semibold">{p.title}</span><Status tone="good">On top until {day(boost.until)}</Status></li>)}
            {banners.map((b) => <li key={b.id} className="flex flex-wrap justify-between gap-3 py-3"><span className="font-semibold">Banner: {b.title}</span><Status tone={BANNER[b.status][0]}>{BANNER[b.status][1]}</Status></li>)}
          </ul>
        </section>
      )}
      {done && <p className="mt-6 rounded-md bg-rail p-4 font-semibold" role="status">{done}</p>}
      <div className="mt-8 flex gap-6 border-b border-line" role="group" aria-label="What to buy">
        {[['top', 'Product on top'], ['banner', 'Home page banner']].map(([k, label]) => <button key={k} type="button" aria-pressed={kind === k} onClick={() => { setParams({ kind: k }); setDone('') }} className="-mb-px min-h-11 border-b border-transparent aria-pressed:border-leaf aria-pressed:font-semibold">{label}</button>)}
      </div>
      <div className="mt-6">{kind === 'banner' ? <BannerForm store={store} products={products} onDone={setDone} /> : <TopForm products={products} onDone={setDone} />}</div>
    </>
  )
}

function TopForm({ products, onDone }) {
  const s = useShop()
  const inStock = products.filter((p) => p.stock > 0)
  const [productId, setProductId] = useState(inStock[0]?.id ?? '')
  const [days, setDays] = useState(7)
  const [method, setMethod] = useState('bKash')
  const product = products.find((p) => p.id === productId)
  return (
    <form className="max-w-2xl space-y-6" onSubmit={(e) => { e.preventDefault(); boostProduct(productId, days, method); onDone(`${product.title} is on top now.`) }}>
      <Field label="Which product" hint={product && `Shown first in ${categoryOf(product.categoryId).top} and in matching searches, at most two paid products per list.`}>
        {(f) => <Select {...f} value={productId} onChange={(e) => setProductId(e.target.value)}>{inStock.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}</Select>}
      </Field>
      <Days options={[3, 7, 14]} value={days} onChange={setDays} perDay={s.prices.boostPerDay} />
      <Pay amount={days * s.prices.boostPerDay} method={method} setMethod={setMethod} label="Pay" disabled={!product} />
    </form>
  )
}

function BannerForm({ store, products, onDone }) {
  const s = useShop()
  const [form, setForm] = useState({ title: '', text: '', productId: products[0].id, bg: BACKDROPS[0][1] })
  const [days, setDays] = useState(3)
  const [method, setMethod] = useState('bKash')
  const product = products.find((p) => p.id === form.productId)
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })
  const submit = (e) => {
    e.preventDefault()
    bookBanner({ title: form.title.trim(), text: form.text.trim(), to: `/p/${product.id}`, productId: product.id, bg: form.bg }, days, method)
    setForm({ ...form, title: '', text: '' })
    onDone('Banner sent. QynMart looks at it first, then it goes on the home page.')
  }
  return (
    <form className="max-w-2xl space-y-6" onSubmit={submit}>
      <div className="flex h-48 overflow-hidden rounded-lg" style={{ background: form.bg }} aria-label="Preview">
        <div className="flex min-w-0 flex-1 flex-col justify-between p-5"><div><p className="font-semibold text-3xl">{form.title || 'Your headline'}</p><p className="mt-1">{form.text || 'One line about the offer'}</p></div><p className="text-base text-ink/75">Sponsored by {store.name}</p></div>
        <Photo photos={product.photos} className="w-2/5 self-end" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Headline" className="sm:col-span-2">{(f) => <input {...f} required maxLength={42} value={form.title} onChange={set('title')} />}</Field>
        <Field label="One line below it" className="sm:col-span-2">{(f) => <input {...f} required maxLength={60} value={form.text} onChange={set('text')} />}</Field>
        <Field label="Leads to">{(f) => <Select {...f} value={form.productId} onChange={set('productId')}>{products.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}</Select>}</Field>
        <Field label="Backdrop">{(f) => <Select {...f} value={form.bg} onChange={set('bg')}>{BACKDROPS.map(([name, v]) => <option key={v} value={v}>{name}</option>)}</Select>}</Field>
      </div>
      <Days options={[1, 3, 7]} value={days} onChange={setDays} perDay={s.prices.bannerPerDay} />
      <Pay amount={days * s.prices.bannerPerDay} method={method} setMethod={setMethod} label="Pay" />
    </form>
  )
}

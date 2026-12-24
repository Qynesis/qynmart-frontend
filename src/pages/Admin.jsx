import { useState } from 'react'
import Select from '../components/Select'
import { budgetRemaining } from '../lib/rewards'
import { Photo } from '../components/Photo'
import { Logo } from '../components/Layout'
import { Button, controlClass, Field, inputClass } from '../components/ui'
import { number, taka } from '../lib/format'
import { CATEGORIES, TOPS } from '../lib/seed'
import { categoryOf, reviewBanner, setCoinBudget, setPrices, setProductStatus, setRate, startOver, storeOf, useShop } from '../lib/shop'

/** What QynMart's own team does: commission per category, the price of paid places, and what needs a look */
export default function Admin() {
  const s = useShop()
  const waitingProducts = s.products.filter((p) => p.status === 'pending')
  const waitingBanners = s.banners.filter((b) => b.status === 'pending')
  const sold = s.orders.filter((o) => ['accepted', 'shipped', 'delivered'].includes(o.status))
  const commission = sold.flatMap((o) => o.lines).reduce((n, l) => n + (l.price * l.qty * (s.rates[s.products.find((p) => p.id === l.productId)?.categoryId] ?? 0)) / 10_000, 0)
  return (
    <div className="page max-w-5xl py-8">
      <Logo />
      <h1 className="font-semibold mt-8 text-4xl">Marketplace admin</h1>
      <p className="mt-2 max-w-2xl text-soft">A preview without sign-in. The backend must open this to QynMart's own staff only.</p>

      <dl className="mt-8 grid gap-x-10 gap-y-6 sm:grid-cols-3">
        {[['Sold through QynMart', taka(sold.reduce((n, o) => n + o.total, 0))], ['Commission', taka(Math.round(commission))], ['Promotion sales', taka(s.payments.reduce((n, p) => n + p.amount, 0))]].map(([label, value]) => <div key={label} className="border-t-4 border-leaf pt-2"><dt className="text-soft">{label}</dt><dd className="font-semibold figures mt-1 text-4xl">{value}</dd></div>)}
      </dl>

      <section className="mt-12">
        <h2 className="font-semibold text-3xl">To check</h2>
        {waitingProducts.length + waitingBanners.length === 0 && <p className="mt-2 text-soft">Nothing is waiting.</p>}
        <ul className="mt-3 divide-y divide-line">
          {waitingBanners.map((b) => <Review key={b.id} item={b} title={`Banner: ${b.title}`} note={`${storeOf(s, b.store).name}, ${number(b.days)} days. ${b.text}`} onYes={() => reviewBanner(b.id, true)} onNo={() => reviewBanner(b.id, false)} />)}
          {waitingProducts.map((p) => <Review key={p.id} item={p} title={p.title} note={`${storeOf(s, p.store).name}, ${categoryOf(p.categoryId).name}, ${taka(p.price)}`} needsReason onYes={() => setProductStatus(p.id, 'live')} onNo={(reason) => setProductStatus(p.id, 'refused', reason)} />)}
        </ul>
      </section>

      <section className="mt-12">
        <h2 className="font-semibold text-3xl">Commission</h2>
        <p className="mt-1 text-soft">In percent of the selling price. A change applies to the next sale.</p>
        <div className="mt-5 gap-x-12 sm:columns-2">
          {TOPS.map((t) => (
            <fieldset key={t.slug} className="mb-7 break-inside-avoid">
              <legend className="w-full border-b border-leaf pb-1 font-semibold">{t.name}</legend>
              {CATEGORIES.filter((c) => c.top === t.name).map((c) => (
                <label key={c.id} className="flex items-center justify-between gap-4 border-b border-line py-1.5">{c.name}
                  <input type="number" min="0" max="30" step="0.25" defaultValue={s.rates[c.id] / 100} onBlur={(e) => { const v = Number(e.target.value); if (e.target.value !== '' && v >= 0 && v <= 30) setRate(c.id, Math.round(v * 100)); else e.target.value = s.rates[c.id] / 100 }} className={`${controlClass} figures w-24 text-right`} />
                </label>
              ))}
            </fieldset>
          ))}
        </div>
      </section>

      <CoinBudget shop={s} />
      <section className="mt-8 max-w-xl">
        <h2 className="font-semibold text-3xl">Price of paid places, per day</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {[['boostPerDay', 'Product on top'], ['bannerPerDay', 'Home page banner']].map(([k, label]) => <Field key={k} label={label}>{(f) => <input {...f} type="number" min="0" defaultValue={s.prices[k]} onBlur={(e) => Number(e.target.value) >= 0 && e.target.value !== '' && setPrices({ [k]: Number(e.target.value) })} />}</Field>)}
        </div>
      </section>

      <section className="mt-14 border-t border-line pt-6"><p className="max-w-xl text-soft">Everything here is kept in this browser only.</p><Button look="danger" className="mt-3" onClick={startOver}>Put the example data back</Button></section>
    </div>
  )
}

function Review({ item, title, note, needsReason, onYes, onNo }) {
  const [reason, setReason] = useState(null)
  return (
    <li className="flex flex-wrap items-center gap-4 py-4">
      <Photo photos={item.photos} className="size-14 shrink-0" />
      <div className="min-w-48 flex-1"><p className="font-semibold">{title}</p><p className="text-base text-soft">{note}</p></div>
      {reason === null ? (
        <div className="flex gap-2"><Button size="sm" onClick={onYes}>Accept</Button><Button size="sm" look="danger" onClick={() => (needsReason ? setReason('') : onNo())}>Refuse</Button></div>
      ) : (
        <form className="flex w-full gap-2 sm:w-auto" onSubmit={(e) => { e.preventDefault(); onNo(reason) }}><input autoFocus required aria-label="What has to change" placeholder="What has to change" value={reason} onChange={(e) => setReason(e.target.value)} className={inputClass} /><Button type="submit" look="danger">Refuse</Button></form>
      )}
    </li>
  )
}

function CoinBudget({ shop }) {
  const [store, setStore] = useState(shop.stores[0].id)
  const categories = CATEGORIES.filter(c => shop.products.some(p => p.store === store && p.categoryId === c.id))
  const [selected, setSelected] = useState('')
  const category = categories.find(c => c.id === selected)?.id ?? categories[0]?.id
  const key = store + '/' + category
  const left = budgetRemaining(shop, store, category)
  return (
    <section className="mt-10 rounded-lg bg-mist p-6">
      <h2 className="text-2xl font-semibold">QynCoins promotion budget</h2>
      <p className="my-3 text-soft">Set a total redemption budget per shop and category. Enter zero to pause or leave blank for no extra cap.</p>
      <div className="grid gap-4 md:grid-cols-3">
        <Field label="Shop">{f => <Select {...f} value={store} onChange={e => setStore(e.target.value)}>
          {shop.stores.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </Select>}</Field>
        {category && <>
          <Field label="Product category">{f => <Select {...f} value={category} onChange={e => setSelected(e.target.value)}>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>}</Field>
          <Field label="Budget in taka" hint={Number.isFinite(left) ? taka(left) + ' remaining' : 'No extra cap'}>{f =>
            <input {...f} key={key} type="number" min="0" step="1" defaultValue={shop.coinBudgets[key] ?? ''}
              onBlur={e => {
                const el = e.target
                if (el.validity.valid) setCoinBudget(key, el.value === '' ? null : Number(el.value))
                else el.value = shop.coinBudgets[key] ?? ''
              }} />}
          </Field>
        </>}
        {!category && <p>No products in this shop yet.</p>}
      </div>
    </section>
  )
}

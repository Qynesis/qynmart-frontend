import Select from '../components/Select'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Button, Field, Row } from '../components/ui'
import { percent, PHONE, taka } from '../lib/format'
import { CATEGORIES, PAYMENT_FEE_BP, TOPS } from '../lib/seed'
import { earnings, openStore, sellAs, useShop } from '../lib/shop'

/** What a sale leaves, worked out as you type: the question every shop asks first */
function Calculator() {
  const s = useShop()
  const [categoryId, setCategoryId] = useState('shoes-men')
  const [price, setPrice] = useState('950')
  const amount = Math.max(0, Number(price) || 0)
  const e = earnings(s, categoryId, amount)
  return (
    <div className="rounded-lg border border-line bg-white p-5 md:p-7">
      <h2 className="font-semibold text-3xl">What you keep from a sale</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Field label="You sell">{(f) => <Select placeholder="Search categories" {...f} value={categoryId} onChange={(x) => setCategoryId(x.target.value)}>{TOPS.map((t) => <optgroup key={t.slug} label={t.name}>{CATEGORIES.filter((c) => c.top === t.name).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</optgroup>)}</Select>}</Field>
        <Field label="For, in taka">{(f) => <input {...f} type="number" min="0" inputMode="numeric" value={price} onChange={(x) => setPrice(x.target.value)} />}</Field>
      </div>
      <dl className="mt-5 space-y-2">
        <Row label={`Commission, ${percent(e.bp)}`}>{taka(-e.commission)}</Row>
        <Row label={`Payment fee, ${percent(PAYMENT_FEE_BP)}`}>{taka(-e.fee)}</Row>
        <Row label="Paid to you" strong>{taka(e.net)}</Row>
      </dl>
    </div>
  )
}

export default function Sell() {
  const s = useShop()
  const navigate = useNavigate()
  const [errors, setErrors] = useState({})
  const open = (e) => {
    e.preventDefault()
    const f = Object.fromEntries(new FormData(e.currentTarget))
    const wrong = {
      ...(f.name.trim().length < 2 && { name: 'Enter the name customers know.' }),
      ...(f.area.trim().length < 3 && { area: 'Enter the area and city.' }),
      ...(!PHONE.test(f.phone.trim()) && { phone: 'Enter an 11-digit mobile number, like 01712345678.' }),
    }
    setErrors(wrong)
    const first = Object.keys(wrong)[0]
    if (first) return e.currentTarget.elements[first].focus()
    openStore({ name: f.name.trim(), area: f.area.trim(), phone: f.phone.trim() })
    navigate('/seller')
  }
  return (
    <>
      <section className="bg-mist">
        <div className="page grid items-center gap-10 py-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:py-20">
          <div>
            <h1 className="font-semibold text-5xl md:text-7xl">Your shop, open to the whole country</h1>
            <p className="mt-5 max-w-lg text-lg text-soft">Opening a shop and listing products is free. QynMart takes a commission only when something sells.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button size="lg" onClick={() => document.getElementById('open-shop').scrollIntoView({ behavior: 'smooth' })}>Open a free shop</Button>
              <Button size="lg" look="plain" onClick={() => { sellAs('meghna'); navigate('/seller') }}>Try it with an example shop</Button>
            </div>
          </div>
          <Calculator />
        </div>
        <div className="h-6" />
      </section>

      <section id="fees" className="page mt-16">
        <h2 className="font-semibold text-4xl">Commission by category</h2>
        <p className="mt-2 max-w-xl text-soft">Lower where margins are thin, like phones and groceries. The payment fee is {percent(PAYMENT_FEE_BP)} everywhere.</p>
        <div className="mt-6 gap-x-12 sm:columns-2 lg:columns-3">
          {TOPS.map((t) => (
            <section key={t.slug} className="mb-7 break-inside-avoid">
              <h3 className="border-b border-leaf pb-1 font-semibold">{t.name}</h3>
              <dl>{CATEGORIES.filter((c) => c.top === t.name).map((c) => <div key={c.id} className="flex justify-between border-b border-line py-1.5"><dt>{c.name}</dt><dd className="figures font-semibold">{percent(s.rates[c.id])}</dd></div>)}</dl>
            </section>
          ))}
        </div>
      </section>

      <section className="page mt-14">
        <div className="grid gap-8 rounded-lg bg-leaf-deep p-6 text-white md:grid-cols-2 md:p-10">
          <div><h2 className="font-semibold text-4xl">Counting stock twice?</h2><p className="mt-3 max-w-md text-white/85">With QynPOS at your till, a sale in the shop lowers your QynMart stock by itself, and online orders become invoices. Your products show “Live stock”.</p></div>
          <ul className="space-y-3 self-center">
            <li>Publish products you already have, without typing them again</li>
            <li>Keep a few pieces back so the shop never runs out under an order</li>
            <li>Cost prices and customers stay in QynPOS</li>
          </ul>
        </div>
      </section>

      <section id="open-shop" className="page mt-16">
        <form onSubmit={open} noValidate className="max-w-xl space-y-4">
          <h2 className="font-semibold text-4xl">Open your shop</h2>
          <Field label="Shop name" error={errors.name}>{(f) => <input {...f} name="name" autoComplete="organization" />}</Field>
          <Field label="Where it is" error={errors.area} hint="Customers see this, e.g. Mirpur 10, Dhaka.">{(f) => <input {...f} name="area" />}</Field>
          <Field label="Mobile number" error={errors.phone} hint="For orders and payouts. Not shown to customers.">{(f) => <input {...f} name="phone" type="tel" inputMode="numeric" autoComplete="tel-national" />}</Field>
          <Button type="submit" size="lg">Open my shop</Button>
        </form>
      </section>
    </>
  )
}

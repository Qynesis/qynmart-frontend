import Select from '../components/Select'
import { useState } from 'react'
import { ArrowLeft, ArrowUpRight, BadgeCheck, Camera, ChevronDown, PackageCheck, Store, Wallet } from 'lucide-react'
import CategoryIcon from '../components/CategoryIcon'
import Showcase from '../components/Showcase'
import { Link, useNavigate } from 'react-router'
import { Button, Field, Row } from '../components/ui'
import { percent, PHONE, taka } from '../lib/format'
import { CATEGORIES, PAYMENT_FEE_BP, PRODUCTS, TOPS } from '../lib/seed'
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

function Register() {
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
      <section className="page my-8">
        <form onSubmit={open} noValidate className="mx-auto max-w-xl space-y-5 rounded-lg bg-white p-6 md:p-10">
          <Link to="/sell" className="inline-flex items-center gap-2 text-leaf"><ArrowLeft size={16} /> Seller guide</Link>
          <h1 className="font-semibold text-4xl">Open your shop</h1>
          <Field label="Shop name" error={errors.name}>{(f) => <input {...f} name="name" autoComplete="organization" />}</Field>
          <Field label="Where it is" error={errors.area} hint="Customers see this, e.g. Mirpur 10, Dhaka.">{(f) => <input {...f} name="area" />}</Field>
          <Field label="Mobile number" error={errors.phone} hint="For orders and payouts. Not shown to customers.">{(f) => <input {...f} name="phone" type="tel" inputMode="numeric" autoComplete="tel-national" />}</Field>
          <Button type="submit" size="lg" className="w-full">Open my shop</Button>
          <Button look="quiet" className="w-full" onClick={() => { sellAs('meghna'); navigate('/seller') }}>Try an example shop</Button>
        </form>
      </section>
  )
}

const rules = [
  [Store, 'Open a shop for free', 'Use your shop name, area and a working mobile number. Registration and product listings are free.'],
  [Camera, 'Show the actual product', 'Use clear photos and describe the size, materials and price. Product reels can be up to 30 seconds long.'],
  [PackageCheck, 'Keep stock up to date', 'List quantities you can supply. Check each order and pack the correct size and colour for delivery.'],
  [Wallet, 'Plan for selling fees', 'Each sale includes a category commission and a ' + percent(PAYMENT_FEE_BP) + ' payment fee. Estimate your payout below.'],
]

function RateGroup({ top, rates }) {
  const categories = CATEGORIES.filter(c => c.top === top.name)
  const values = categories.map(c => rates[c.id] ?? c.commissionBp)
  const low = Math.min(...values)
  const high = Math.max(...values)
  return (
    <details className="rate-group">
      <summary>
        <span className="rate-icon"><CategoryIcon slug={top.slug} size={19} /></span>
        {top.name}
        <span className="rate-range figures">
          {low === high ? percent(low) : percent(low) + '–' + percent(high)}
        </span>
        <ChevronDown size={18} aria-hidden />
      </summary>
      <dl>
        {categories.map((category, i) => (
          <div key={category.id}>
            <dt>{category.name}</dt>
            <dd className="figures">{percent(values[i])}</dd>
          </div>
        ))}
      </dl>
    </details>
  )
}

export default function Sell({ register }) {
  const s = useShop()
  if (register) return <Register />
  return (
    <>
      <section className="page">
        <div className="merchant-banner">
          <div>
            <p className="flex items-center gap-2 text-sm font-semibold"><Store size={18} /> Sell on QynMart</p>
            <h1>Take your shop online.</h1>
            <p className="max-w-md text-white/85">Reach shoppers across Bangladesh with your own storefront, product listings and short reels.</p>
            <Button look="plain" className="mt-6" to={s.sellerStore ? '/seller' : '/sell/register'}>
              {s.sellerStore ? 'Manage my shop' : 'Become a seller'} <ArrowUpRight size={19} />
            </Button>
          </div>
          <div className="merchant-art" aria-hidden="true">
            <div className="shop-window">
              <Showcase product={PRODUCTS.find(p => p.id === 'p31')} eager />
            </div>
          </div>
        </div>
        <h2 className="mt-9 mb-5 text-3xl font-semibold">Before you start selling</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {rules.map(([Icon, title, text]) => (
            <div className="flex gap-4 rounded-lg bg-white p-5 md:p-7" key={title}>
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-canvas text-leaf"><Icon size={21} /></span>
              <div>
                <h3 className="text-xl font-semibold">{title}</h3>
                <p className="mt-1 max-w-lg text-soft">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
      <section id="fees" className="page mt-12">
        <div className="mb-10 grid items-center gap-6 lg:grid-cols-2">
          <div>
            <h2 className="text-4xl font-semibold">Commission by category</h2>
            <p className="mt-3 max-w-md text-soft">Choose a category and enter a selling price to see how much you keep after fees.</p>
            <p className="mt-5 flex max-w-md items-start gap-2 text-leaf"><BadgeCheck className="shrink-0" />Beauty and health products need approval before they appear in the shop.</p>
          </div>
          <Calculator />
        </div>
        <div className="rate-panel">
          <div className="rate-heading">
            <h3>Commission rates</h3>
            <span>Excludes the {percent(PAYMENT_FEE_BP)} payment fee</span>
          </div>
          <div className="rate-columns">
            {[TOPS.slice(0, 4), TOPS.slice(4)].map(group => (
              <div key={group[0].slug}>
                {group.map(top => <RateGroup key={top.slug} top={top} rates={s.rates} />)}
              </div>
            ))}
          </div>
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

    </>
  )
}

import Select from '../components/Select'
import { ImagePlus, Plus } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { Photo } from '../components/Photo'
import { PriceLabel } from '../components/Products'
import { Button, Empty, Field, Row, Status } from '../components/ui'
import { percent, taka } from '../lib/format'
import { CATEGORIES, PAYMENT_FEE_BP, TOPS } from '../lib/seed'
import { boostOf, categoryOf, earnings, productOf, saveProduct, setProductStatus, useShop } from '../lib/shop'
import QynposNote from './QynposNote'

const STATUS = { live: ['good', 'On sale'], pending: ['wait', 'Being checked'], draft: ['off', 'Draft'], off: ['off', 'Taken down'], refused: ['bad', 'Needs a change'] }

export function SellerProducts({ store }) {
  const s = useShop()
  const products = s.products.filter((p) => p.store === store.id)
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="font-semibold text-4xl">Products</h1><Button to="/seller/products/new"><Plus className="size-5" aria-hidden />Add a product</Button></div>
      {store.qynpos && <p className="mt-3 max-w-2xl text-soft">Stock and prices come from QynPOS. Change them there and they follow here.</p>}
      {products.length ? (
        <ul className="mt-6 divide-y divide-line border-y border-line">
          {products.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center gap-x-6 gap-y-2 py-3">
              <div className="flex min-w-60 flex-1 items-center gap-3">
                <Photo photos={p.photos} className="size-12 shrink-0" />
                <div><Link to={`/seller/products/${p.id}`} className="font-semibold hover:underline">{p.title}</Link><p className="text-base text-soft">{categoryOf(p.categoryId)?.name}{boostOf(s, p.id) && ', promoted'}</p></div>
              </div>
              <div className="w-36"><Status tone={STATUS[p.status][0]}>{STATUS[p.status][1]}</Status>{p.status === 'refused' && <p className="text-base text-bad">{p.reason}</p>}</div>
              <p className={`figures w-24 ${p.stock < 1 ? 'text-bad' : ''}`}>{p.stock ? `${p.stock} in stock` : 'Sold out'}</p>
              <div className="w-40"><PriceLabel price={p.price} regular={p.regular} /></div>
              <div className="w-28 text-right">{p.status === 'live' ? <Button look="quiet" size="sm" onClick={() => setProductStatus(p.id, 'off')}>Take down</Button> : p.status === 'off' && <Button look="quiet" size="sm" onClick={() => setProductStatus(p.id, 'live')}>Put back</Button>}</div>
            </li>
          ))}
        </ul>
      ) : <Empty title="No products yet" text="Add one by hand, or bring them from QynPOS." />}
      {!store.qynpos && <QynposNote />}
    </>
  )
}

/** Shrinks a photo so it fits in this browser's storage; the backend will keep the original */
const shrink = (file) => new Promise((resolve, reject) => {
  const url = URL.createObjectURL(file)
  const image = new Image()
  image.onload = () => {
    const scale = Math.min(1, 700 / Math.max(image.width, image.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(image.width * scale)
    canvas.height = Math.round(image.height * scale)
    canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height)
    URL.revokeObjectURL(url)
    resolve(canvas.toDataURL('image/webp', 0.8))
  }
  image.onerror = () => {
    URL.revokeObjectURL(url)
    reject(new Error('not a picture'))
  }
  image.src = url
})

const EMPTY = { title: '', categoryId: '', price: '', regular: '', stock: '', sizes: '', text: '', weight: '', warranty: '', returnDays: 7, photos: [] }

export function ProductForm({ store }) {
  const { id } = useParams()
  const s = useShop()
  const navigate = useNavigate()
  const existing = id ? productOf(s, id) : null
  const [form, setForm] = useState(() => (existing ? { ...EMPTY, ...existing, regular: existing.regular ?? '', sizes: existing.sizes.join(', ') } : EMPTY))
  const [errors, setErrors] = useState({})
  if (id && existing?.store !== store.id) return <Empty title="This product isn't in your shop" action={<Button to="/seller/products">Your products</Button>} />

  const locked = Boolean(existing && store.qynpos)
  const price = Number(form.price) || 0
  const e = earnings(s, form.categoryId, price)
  const change = (patch) => {
    setForm({ ...form, ...patch })
    setErrors({ ...errors, ...Object.fromEntries(Object.keys(patch).map((k) => [k, undefined])) })
  }
  const set = (k) => (event) => change({ [k]: event.target.value })
  const addPhoto = async (event) => {
    const file = event.target.files[0]
    if (!file) return
    try {
      change({ photos: [await shrink(file), ...form.photos.slice(1)] })
    } catch {
      setErrors({ ...errors, photo: 'This file is not a picture. Choose a JPG, PNG or WebP.' })
    }
  }

  const save = (publish) => {
    const wrong = {
      ...(form.title.trim().length < 3 && { title: 'Enter a name customers would search for.' }),
      ...(publish && {
        ...(!form.photos.length && { photo: 'Add a photo. Products without one are not shown.' }),
        ...(!form.categoryId && { categoryId: 'Choose a category.' }),
        ...(price <= 0 && { price: 'Enter the price.' }),
        ...(form.regular && Number(form.regular) <= price && { regular: 'Must be above the price, or empty.' }),
        ...(!(Number(form.stock) >= 0 && form.stock !== '') && { stock: 'Enter how many you have.' }),
        ...(!(Number(form.weight) > 0) && { weight: 'Enter the weight with packing.' }),
      }),
    }
    setErrors(wrong)
    if (Object.keys(wrong).length) return
    saveProduct({
      ...(existing ? { id: existing.id } : { store: store.id }),
      title: form.title.trim(), categoryId: form.categoryId || 'home', price, regular: form.regular ? Number(form.regular) : null, stock: Number(form.stock) || 0,
      sizes: form.sizes.split(',').map((x) => x.trim()).filter(Boolean), text: form.text.trim(), weight: Number(form.weight) || 0, warranty: form.warranty.trim(), returnDays: Number(form.returnDays), photos: form.photos,
    }, publish)
    navigate('/seller/products')
  }

  return (
    <form noValidate onSubmit={(event) => { event.preventDefault(); save(true) }}>
      <h1 className="font-semibold text-4xl">{existing ? 'Edit product' : 'Add a product'}</h1>
      {locked && <p className="mt-2 text-soft">Price and stock are kept by QynPOS.</p>}
      <div className="mt-6 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Photo" error={errors.photo} hint="Plain background, the whole product in view." className="sm:col-span-2">
            {(f) => (
              <div className="relative w-fit">
                <input {...f} type="file" accept="image/*" onChange={addPhoto} className="peer absolute inset-0 cursor-pointer opacity-0" />
                <div className="flex size-40 items-center justify-center overflow-hidden rounded-md border-2 border-dashed border-line text-soft peer-hover:border-leaf peer-focus-visible:outline-3 peer-focus-visible:outline-leaf">
                  {form.photos.length ? <img width="960" height="1200" src={form.photos[0]} alt="Your product" className="size-full object-contain" /> : <span className="flex flex-col items-center gap-1"><ImagePlus className="size-7" aria-hidden />Choose a photo</span>}
                </div>
              </div>
            )}
          </Field>
          <Field label="Name" error={errors.title} className="sm:col-span-2">{(f) => <input {...f} maxLength={120} value={form.title} onChange={set('title')} />}</Field>
          <Field label="Category" error={errors.categoryId} hint={form.categoryId && `Commission ${percent(e.bp)}${categoryOf(form.categoryId).needsApproval ? '. QynMart checks these before they go on sale.' : ''}`} className="sm:col-span-2">
            {(f) => <Select placeholder="Search categories" {...f} value={form.categoryId} onChange={set('categoryId')}><option value="">Choose</option>{TOPS.map((t) => <optgroup key={t.slug} label={t.name}>{CATEGORIES.filter((c) => c.top === t.name).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</optgroup>)}</Select>}
          </Field>
          <Field label="Price in taka" error={errors.price}>{(f) => <input {...f} type="number" min="1" inputMode="numeric" disabled={locked} value={form.price} onChange={set('price')} />}</Field>
          <Field label="Regular price (optional)" error={errors.regular} hint="Shown crossed out, with a yellow label.">{(f) => <input {...f} type="number" min="1" inputMode="numeric" disabled={locked} value={form.regular} onChange={set('regular')} />}</Field>
          <Field label="Pieces in stock" error={errors.stock}>{(f) => <input {...f} type="number" min="0" inputMode="numeric" disabled={locked} value={form.stock} onChange={set('stock')} />}</Field>
          <Field label="Weight with packing, in grams" error={errors.weight}>{(f) => <input {...f} type="number" min="1" inputMode="numeric" value={form.weight} onChange={set('weight')} />}</Field>
          <Field label="Sizes (optional)" hint="Separate with commas: S, M, L" className="sm:col-span-2">{(f) => <input {...f} value={form.sizes} onChange={set('sizes')} />}</Field>
          <Field label="About it" className="sm:col-span-2" hint="What it is made of, how it fits, what is in the box.">{(f) => <textarea {...f} className={`${f.className} py-2`} rows={4} maxLength={2000} value={form.text} onChange={set('text')} />}</Field>
          <Field label="Warranty (optional)">{(f) => <input {...f} maxLength={60} placeholder="6 months" value={form.warranty} onChange={set('warranty')} />}</Field>
          <Field label="Returns accepted for">{(f) => <Select {...f} value={form.returnDays} onChange={set('returnDays')}><option value={0}>No returns once opened</option>{[3, 7, 14, 30].map((d) => <option key={d} value={d}>{d} days</option>)}</Select>}</Field>
        </div>
        <aside className="rounded-lg bg-mist p-5 lg:sticky lg:top-8">
          <h2 className="font-semibold text-2xl">From each sale</h2>
          <dl className="mt-3 space-y-2">
            <Row label="Price">{taka(price)}</Row>
            <Row label={`Commission, ${percent(e.bp)}`}>{taka(-e.commission)}</Row>
            <Row label={`Payment fee, ${percent(PAYMENT_FEE_BP)}`}>{taka(-e.fee)}</Row>
            <Row label="Paid to you" strong>{taka(e.net)}</Row>
          </dl>
          <div className="mt-5 grid gap-2"><Button type="submit">Put on sale</Button><Button look="plain" onClick={() => save(false)}>Save as draft</Button></div>
          {Object.values(errors).some(Boolean) && <p className="mt-3 text-bad" role="alert">Some details are missing. They are marked in the form.</p>}
        </aside>
      </div>
    </form>
  )
}

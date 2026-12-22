import Select from '../components/Select'
import { SlidersHorizontal, X } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { Photo } from '../components/Photo'
import { ProductGrid } from '../components/Products'
import { Button, controlClass, Empty, inputClass, Panel, Stars, Tick } from '../components/ui'
import { plural, slugOf, taka } from '../lib/format'
import { CATEGORIES, TOPS } from '../lib/seed'
import { search, storeOf, useShop } from '../lib/shop'
import NotFound from './NotFound'

const SORTS = [
  ['popular', 'Most bought'],
  ['new', 'Newest'],
  ['cheap', 'Price, low to high'],
  ['dear', 'Price, high to low'],
  ['rated', 'Best rated'],
]

/** The filters live in the address, so "back" and a shared link keep them */
function Browser({ title, intro, base, hideOffers }) {
  const s = useShop()
  const [params, setParams] = useSearchParams()
  const [open, setOpen] = useState(false)
  const set = (patch) => {
    const next = new URLSearchParams(params)
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)))
    setParams(next, { replace: true, preventScrollReset: true })
  }
  const num = (k) => (params.get(k) ? Number(params.get(k)) : null)
  const on = (k) => params.get(k) === '1'
  const categoryId = params.get('cat') || undefined
  const sort = params.get('sort') ?? 'popular'
  const filters = {
    min: num('min'),
    max: num('max'),
    inStock: on('stock'),
    offers: on('offers') || base.offers,
    live: on('live'),
    categoryId,
  }
  const products = search(s, { ...base, ...filters, sort })
  const catalog = search(s, base)
  const limit = Math.max(100, ...catalog.map((p) => p.price))
  const low = filters.min ?? 0
  const high = filters.max ?? limit
  const found = new Set(catalog.map((p) => p.categoryId))
  const subs = CATEGORIES.filter((c) => found.has(c.id))

  const applied = [
    categoryId && { label: CATEGORIES.find((c) => c.id === categoryId)?.name, clear: { cat: '' } },
    (filters.min != null || filters.max != null) && {
      label:
        filters.max == null
          ? `From ${taka(filters.min)}`
          : filters.min == null
            ? `Up to ${taka(filters.max)}`
            : `${taka(filters.min)} to ${taka(filters.max)}`,
      clear: { min: '', max: '' },
    },
    on('stock') && { label: 'In stock', clear: { stock: '' } },
    on('offers') && { label: 'Reduced', clear: { offers: '' } },
    on('live') && { label: 'Live stock', clear: { live: '' } },
  ].filter(Boolean)
  const clearAll = () => set({ cat: '', min: '', max: '', stock: '', offers: '', live: '' })

  const panel = (
    <div className="flex flex-col gap-6">
      {subs.length > 1 && (
        <fieldset className="order-last">
          <legend className="mb-1 font-semibold">Category</legend>
          {[{ id: '', name: 'All' }, ...subs].map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => set({ cat: c.id })}
              aria-pressed={(categoryId ?? '') === c.id}
              className="block min-h-11 w-full text-left hover:underline aria-pressed:font-semibold aria-pressed:text-leaf"
            >
              {c.name}
            </button>
          ))}
        </fieldset>
      )}
      <fieldset>
        <legend className="font-semibold">Price range (৳)</legend>
        <div className="range relative my-2 h-11">
          <div className="absolute inset-x-0 top-5 h-1 bg-line">
            <div
              className="absolute h-full bg-leaf"
              style={{ left: Math.min(low / limit, 1) * 100 + '%', right: Math.max(0, 1 - high / limit) * 100 + '%' }}
            />
          </div>
          <input
            aria-label="Minimum price"
            type="range"
            max={limit}
            value={low}
            onChange={(e) => set({ min: String(Math.min(high, +e.target.value)) })}
          />
          <input
            aria-label="Maximum price"
            type="range"
            max={limit}
            value={high}
            onChange={(e) => set({ max: String(Math.max(low, +e.target.value)) })}
          />
        </div>
        <div className="flex items-center gap-2">
          <input
            aria-label="Lowest price"
            type="number"
            min="0"
            inputMode="numeric"
            value={params.get('min') ?? ''}
            placeholder="Min"
            onChange={(e) => set({ min: e.target.value })}
            className={inputClass}
          />
          <span>–</span>
          <input
            aria-label="Highest price"
            type="number"
            min="0"
            inputMode="numeric"
            value={params.get('max') ?? ''}
            placeholder="Max"
            onChange={(e) => set({ max: e.target.value })}
            className={inputClass}
          />
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-1 font-semibold">Show only</legend>
        <Tick checked={on('stock')} onChange={(v) => set({ stock: v && '1' })}>
          In stock
        </Tick>
        {!hideOffers && (
          <Tick checked={on('offers')} onChange={(v) => set({ offers: v && '1' })}>
            Reduced
          </Tick>
        )}
        <Tick checked={on('live')} onChange={(v) => set({ live: v && '1' })}>
          Live stock from the shop
        </Tick>
      </fieldset>
    </div>
  )

  return (
    <div className="page py-5 md:py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        {intro ?? (
          <div className="flex flex-wrap items-baseline gap-3">
            <h1 className="text-[28px] font-semibold md:text-4xl">{title}</h1>
            <p role="status" className="text-soft">
              {plural(products.length, 'product')}
            </p>
          </div>
        )}
        <div className="flex gap-3 max-sm:w-full">
          <Button look="plain" className="max-sm:flex-1" onClick={() => setOpen(true)}>
            <SlidersHorizontal size={18} />
            Filters{applied.length > 0 && ' (' + applied.length + ')'}
          </Button>
          <Select
            aria-label="Sort by"
            value={sort}
            onChange={(e) => set({ sort: e.target.value === 'popular' ? '' : e.target.value })}
            className={controlClass + ' max-sm:flex-1'}
          >
            {SORTS.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </div>
      </div>
      {applied.length > 0 && (
        <ul className="mt-3 flex flex-wrap items-center gap-2">
          {applied.map((a) => (
            <li key={a.label}>
              <button
                type="button"
                onClick={() => set(a.clear)}
                className="flex min-h-11 items-center gap-2 rounded-md bg-rail px-3 hover:bg-line"
              >
                {a.label}
                <X className="size-4" aria-hidden />
                <span className="sr-only">Remove filter</span>
              </button>
            </li>
          ))}
          <li>
            <Button look="quiet" size="sm" onClick={clearAll}>
              Clear all
            </Button>
          </li>
        </ul>
      )}
      {products.length ? (
        <ProductGrid products={products} className="mt-6 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4" />
      ) : (
        <Empty
          title="No products found"
          text={applied.length ? 'Remove a filter to see more.' : 'Try another word, or look through the categories.'}
          action={
            applied.length ? (
              <Button onClick={clearAll}>Clear all filters</Button>
            ) : (
              <Button to="/categories">All categories</Button>
            )
          }
        />
      )}
      {open && (
        <Panel title="Filters" side onClose={() => setOpen(false)}>
          {panel}
          <Button className="sticky bottom-0 mt-4 w-full" onClick={() => setOpen(false)}>
            Show {plural(products.length, 'product')}
          </Button>
        </Panel>
      )}
    </div>
  )
}

export function CategoryPage() {
  const { slug } = useParams()
  const top = TOPS.find((c) => c.slug === slug)
  return top ? <Browser key={slug} title={top.name} base={{ top: top.name }} /> : <NotFound />
}

export function SearchPage() {
  const q = useSearchParams()[0].get('q') ?? ''
  return <Browser key={q} title={q ? `Results for “${q}”` : 'All products'} base={{ q }} />
}

export const OffersPage = () => <Browser title="Offers" base={{ offers: true }} hideOffers />

export function StorePage() {
  const { id } = useParams()
  const store = storeOf(useShop(), id)
  if (!store) return <NotFound />
  return (
    <Browser
      key={id}
      base={{ store: id }}
      intro={
        <header className="flex flex-wrap items-center gap-5 border-b border-line pb-8">
          <span
            className="font-semibold flex size-20 items-center justify-center rounded-lg text-5xl text-white"
            style={{ background: store.color }}
            aria-hidden
          >
            {store.name[0]}
          </span>
          <div>
            <h1 className="font-semibold text-2xl md:text-4xl">{store.name}</h1>
            <p className="mt-1 text-soft">
              {store.area}, open since {store.since}
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-x-5">
              <Stars rating={store.rating} />
              {store.qynpos && <span>Live stock from the shop</span>}
            </div>
          </div>
          {store.about && <p className="w-full max-w-2xl md:ml-auto md:w-80">{store.about}</p>}
        </header>
      }
    />
  )
}

export function CategoriesPage() {
  return (
    <div className="page py-8">
      <h1 className="font-semibold text-2xl md:text-4xl">All categories</h1>
      <div className="mt-8 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {TOPS.map((top) => (
          <section key={top.slug} className="flex gap-5">
            <span className="w-24 shrink-0">
              <Photo photos={top.photos} className="aspect-4/5 w-full" />
            </span>
            <div>
              <h2 className="font-semibold text-2xl">
                <Link to={`/c/${top.slug}`} className="hover:underline">
                  {top.name}
                </Link>
              </h2>
              <ul className="mt-1">
                {CATEGORIES.filter((c) => slugOf(c.top) === top.slug).map((c) => (
                  <li key={c.id}>
                    <Link
                      to={`/c/${top.slug}?cat=${c.id}`}
                      className="inline-flex min-h-11 items-center text-soft hover:text-leaf hover:underline"
                    >
                      {c.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}

import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Footprints,
  Headphones,
  LayoutGrid,
  QrCode,
  Shirt,
  ShoppingBasket,
  Sofa,
  Sparkles,
  Store,
  TabletSmartphone,
  ToyBrick,
  Watch,
  ShoppingBag,
} from 'lucide-react'
import { useState, useRef } from 'react'
import { Link } from 'react-router'
import { Photo } from '../components/Photo'
import Showcase from '../components/Showcase'
import { ProductGrid } from '../components/Products'
import { TOPS } from '../lib/seed'
import { search, storeOf, useShop } from '../lib/shop'
import { taka } from '../lib/format'

const features = [
  { id: 'p12', title: 'Feel every beat.', icon: Headphones, label: 'Wireless audio' },
  { id: 'p01', title: 'Own every step.', icon: Footprints, label: 'Everyday footwear' },
  { id: 'p18', title: 'Move your way.', icon: Watch, label: 'Smart wearables' },
]
const icons = [ShoppingBag, Shirt, Footprints, TabletSmartphone, Sofa, Sparkles, ShoppingBasket, ToyBrick, BookOpen]
const picks = ['p01', 'p18', 'p31', 'p12', 'p03', 'p15', 'p13', 'p21']

export function Heading({ title, to, more = 'View all' }) {
  return (
    <div className="section-heading">
      <h2>{title}</h2>
      {to && (
        <Link to={to}>
          {more}
          <ArrowUpRight size={17} />
        </Link>
      )}
    </div>
  )
}

function Feature({ catalog }) {
  const [index, setIndex] = useState(0)
  const start = useRef(0)
  const slides = features.filter((f) => catalog.some((p) => p.id === f.id && p.stock))
  const active = index % slides.length
  if (!slides.length)
    return (
      <Link className="hero" to="/search">
        <h1>Explore QynMart</h1>
      </Link>
    )
  const { id, title, label, icon: Icon } = slides[active]
  const product = catalog.find((p) => p.id === id)
  const move = (by) => setIndex((active + by + slides.length) % slides.length)
  return (
    <section
      className="hero"
      aria-label="Featured products"
      onTouchStart={(e) => {
        start.current = e.touches[0].clientX
      }}
      onTouchEnd={(e) => {
        const dx = e.changedTouches[0].clientX - start.current
        if (Math.abs(dx) > 48) move(dx < 0 ? 1 : -1)
      }}
    >
      <Link className="hero-link" to={'/p/' + id} aria-live="polite">
        <div key={id} className="hero-copy">
          <span>
            <Icon size={17} />
            {label}
          </span>
          <h1>{title}</h1>
          <p>
            {product.title} · {taka(product.price)}
          </p>
          <strong>
            Shop now <ArrowUpRight size={19} />
          </strong>
        </div>
        <div className="hero-image">
          <Showcase key={id} product={product} className={'feature-' + id} eager />
        </div>
      </Link>
      {slides.length > 1 && (
        <div className="slide-controls">
          <button aria-label="Previous feature" onClick={() => move(-1)}>
            <ChevronLeft size={18} />
          </button>
          <span>
            {slides.map((f, i) => (
              <i key={f.id} className={i === active ? 'current' : ''} />
            ))}
          </span>
          <button aria-label="Next feature" onClick={() => move(1)}>
            <ChevronRight size={18} />
          </button>
        </div>
      )}
    </section>
  )
}

function Bento({ catalog }) {
  const bag = catalog.find((p) => p.id === 'p31' && p.stock)
  return (
    <div className="bento">
      <Feature catalog={catalog} />
      <Link to="/offers" className="deal">
        <div>
          <span>Special offers</span>
          <h2>Shop deals</h2>
          <i>
            <ArrowUpRight size={19} />
          </i>
        </div>
        {bag && <Showcase product={bag} eager />}
      </Link>
      <aside className="download">
        <div>
          <span>QynMart app</span>
          <h2>Shop on the go</h2>
          <p>Coming soon</p>
        </div>
        <div aria-label="QR code placeholder" role="img">
          <QrCode strokeWidth={1.5} />
        </div>
      </aside>
    </div>
  )
}

function Sponsors() {
  const s = useShop()
  const banners = s.banners.filter((b) => b.status === 'live')
  if (!banners.length) return null
  return (
    <section className="mt-12">
      <Heading title="From our shops" />
      <div className="no-bar flex snap-x gap-4 overflow-x-auto">
        {banners.map((b) => (
          <Link
            key={b.id}
            to={b.to}
            className="flex w-[86%] shrink-0 snap-start overflow-hidden rounded-lg bg-white md:w-[calc((100%-2rem)/3)]"
          >
            <div className="flex flex-1 flex-col justify-between gap-3 p-5">
              <span className="text-xs text-soft">Sponsored by {storeOf(s, b.store)?.name}</span>
              <h3 className="text-xl font-bold">{b.title}</h3>
              <p className="text-sm text-soft">{b.text}</p>
            </div>
            <Photo
              photos={b.photos ?? s.products.find((p) => p.id === b.productId)?.photos}
              label={b.title}
              className="w-1/3"
            />
          </Link>
        ))}
      </div>
    </section>
  )
}

export default function Home() {
  const s = useShop()
  const [top, setTop] = useState('')
  const catalog = search(s, { sort: 'rated' })
  const products = top ? search(s, { top }) : picks.map((id) => catalog.find((p) => p.id === id)).filter(Boolean)
  const category = TOPS.find((c) => c.name === top)
  return (
    <div className="page storefront">
      <Bento catalog={catalog} />
      <section className="departments">
        <Heading title="Categories" to="/categories" />
        <div className="pills no-bar">
          {[{ name: 'All', slug: '' }, ...TOPS].map(({ name, slug }, i) => {
            const Icon = i ? icons[i - 1] : LayoutGrid
            return (
              <button key={slug} aria-pressed={top === (slug ? name : '')} onClick={() => setTop(slug ? name : '')}>
                <Icon size={18} />
                {name}
              </button>
            )
          })}
        </div>
      </section>
      <section className="collection">
        <Heading title={top || 'Top picks'} to={category ? '/c/' + category.slug : '/search'} more="See all" />
        <ProductGrid products={products} />
      </section>
      <Sponsors />
      <section className="mt-10">
        <Heading title="Popular products" to="/search" />
        <ProductGrid
          products={search(s)
            .filter((p) => !products.some((x) => x.id === p.id))
            .slice(0, 8)}
        />
      </section>
      <section className="mt-10">
        <Heading title="Local shops" />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {s.stores
            .filter((x) => x.rating)
            .slice(0, 4)
            .map((x) => (
              <Link
                key={x.id}
                to={'/s/' + x.id}
                className="flex items-center gap-3 rounded-lg bg-white p-5 hover:bg-rail"
              >
                <Store />
                <div>
                  <h3 className="font-bold">{x.name}</h3>
                  <p className="text-sm text-soft">{x.area}</p>
                </div>
                <ArrowRight className="ml-auto" size={17} />
              </Link>
            ))}
        </div>
      </section>
    </div>
  )
}

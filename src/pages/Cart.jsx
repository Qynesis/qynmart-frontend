import { ArrowLeft, ArrowRight, ChevronRight, HandCoins, MapPin, ShoppingBag, Store, Trash2, Truck } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Link } from 'react-router'
import { Button, Quantity, Row } from '../components/ui'
import { SaveButton, ProductGrid } from '../components/Products'
import Select from '../components/Select'
import Showcase from '../components/Showcase'
import { arrival, plural, taka } from '../lib/format'
import { DISTRICTS } from '../lib/seed'
import {
  bagSummary,
  cartCount,
  deliveryDays,
  deliveryFee,
  restoreLine,
  search,
  setDistrict,
  setQty,
  useShop,
} from '../lib/shop'

function BagItem({ line, remove }) {
  const { product: p, qty, size } = line
  const label = p.title + (size ? ', size ' + size : '')
  return (
    <li className="bag-item">
      <Link className={'bag-photo photo-' + p.id} to={'/p/' + p.id}>
        <Showcase product={p} className="size-full primary-photo" />
      </Link>
      <div className="bag-description">
        <Link to={'/p/' + p.id}>{p.title}</Link>
        <p>
          {size && <span>Size {size}</span>}
          {qty > 1 && <span>{taka(p.price)} each</span>}
        </p>
        {p.stock < qty && (
          <p className="text-bad">
            {p.stock ? `Only ${p.stock} left. Reduce quantity.` : 'Sold out. Remove to continue.'}
          </p>
        )}
      </div>
      <div className="bag-line-total figures">
        <strong>{taka(p.price * qty)}</strong>
        {p.regular > p.price && <s>{taka(p.regular * qty)}</s>}
      </div>
      <div className="bag-tools">
        <Quantity
          value={qty}
          max={Math.min(10, p.stock)}
          onChange={(n) => setQty(line, n)}
          label={'Quantity of ' + label}
        />
        <SaveButton id={p.id} title={label} />
        <button className="bag-remove" aria-label={'Remove ' + label} onClick={() => remove(line)}>
          <Trash2 size={19} />
        </button>
      </div>
    </li>
  )
}

function EmptyBag({ shop }) {
  const saved = search(shop, { sort: 'rated' }).filter((p) => shop.saved.includes(p.id))
  return (
    <>
      <section className="empty-bag">
        <span>
          <ShoppingBag size={32} />
        </span>
        <h1>Your bag is empty</h1>
        <p>
          {saved.length ? 'Your saved items are ready to browse.' : 'Explore the shops and add something you like.'}
        </p>
        <Button to="/">
          Start shopping <ArrowRight size={18} />
        </Button>
      </section>
      <section className="mt-10">
        <h2 className="mb-4 text-2xl font-bold">{saved.length ? 'Saved for later' : 'Popular right now'}</h2>
        <ProductGrid products={(saved.length ? saved : search(shop, { inStock: true })).slice(0, 4)} />
      </section>
    </>
  )
}

export default function CartPage() {
  const shop = useShop()
  const { lines, parcels, subtotal, delivery, total } = bagSummary(shop)
  const count = cartCount(shop)
  const savings = lines.reduce((sum, { product: p, qty }) => sum + Math.max(0, p.regular - p.price) * qty, 0)
  const unavailable = lines.some((l) => l.qty > l.product.stock)
  const [removed, setRemoved] = useState(null)
  const timer = useRef()
  useEffect(() => () => clearTimeout(timer.current), [])

  function remove(line) {
    const index = lines.indexOf(line)
    const update = () => {
      setQty(line, 0)
      setRemoved({ line, index })
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setRemoved(null), 6000)
    }
    if (document.startViewTransition && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.startViewTransition(() => flushSync(update))
    } else update()
  }

  return (
    <div className="page bag-page">
      {!lines.length ? (
        <EmptyBag shop={shop} />
      ) : (
        <>
          <div className="bag-heading">
            <h1>
              Shopping bag <span>{count}</span>
            </h1>
            <Link to="/">
              <ArrowLeft size={17} />
              Continue shopping
            </Link>
          </div>
          <div className="bag-layout">
            <div className="parcels">
              {parcels.map(({ store, lines: mine }, i) => (
                <section className="parcel" key={store.id}>
                  <header>
                    <Link to={'/s/' + store.id}>
                      <span>
                        <Store size={19} />
                      </span>
                      <h2>{store.name}</h2>
                      <ChevronRight size={17} />
                    </Link>
                    <span>
                      Parcel {i + 1} of {parcels.length}
                    </span>
                  </header>
                  <ul>
                    {mine.map((line) => (
                      <BagItem key={JSON.stringify([line.productId, line.size])} line={line} remove={remove} />
                    ))}
                  </ul>
                </section>
              ))}
            </div>
            <aside className="bag-summary">
              <section className="bag-shipping">
                <div>
                  <span>
                    <MapPin size={18} />
                    Deliver to
                  </span>
                  <Select
                    aria-label="Bag delivery district"
                    placeholder="Search districts"
                    value={shop.district}
                    onChange={(e) => setDistrict(e.target.value)}
                  >
                    {DISTRICTS.map((d) => (
                      <option key={d}>{d}</option>
                    ))}
                  </Select>
                </div>
                <p>
                  <Truck size={18} />
                  Arrives {arrival(deliveryDays(shop.district))}
                </p>
              </section>
              <section className="bag-receipt">
                <h2>Order summary</h2>
                <dl>
                  <Row label={`Subtotal (${plural(count, 'item')})`}>{taka(subtotal)}</Row>
                  <Row label={`Delivery (${plural(parcels.length, 'parcel')})`}>{taka(delivery)}</Row>
                </dl>
                <p className="text-sm text-soft">
                  Each shop sends a separate parcel at {taka(deliveryFee(shop.district))} per parcel.
                </p>
                <div className="bag-total" aria-live="polite">
                  <span>Total</span>
                  <strong>{taka(total)}</strong>
                </div>
                {savings > 0 && <p className="bag-savings">You save {taka(savings)} on these items</p>}
                {unavailable && (
                  <p role="alert" className="mt-3 text-bad">
                    Update unavailable items before checkout.
                  </p>
                )}
                <div className="checkout-action">
                  <div className="md:hidden">
                    <span className="block text-xs text-soft">Total with delivery</span>
                    <strong className="text-xl tracking-tight">{taka(total)}</strong>
                  </div>
                  <Button
                    to={unavailable ? undefined : '/checkout'}
                    disabled={unavailable}
                    size="lg"
                    className="md:w-full"
                  >
                    <span className="hidden md:inline">Go to checkout</span>
                    <span className="md:hidden">Checkout</span> <ArrowRight size={20} />
                  </Button>
                </div>
                <p className="bag-cod">
                  <HandCoins size={17} />
                  Cash on delivery available
                </p>
              </section>
            </aside>
          </div>
        </>
      )}
      {removed && (
        <div role="status" className="bag-undo">
          <span>{removed.line.product.title} removed</span>
          <button
            onClick={() => {
              restoreLine(removed.line, removed.index)
              setRemoved(null)
              clearTimeout(timer.current)
            }}
          >
            Undo
          </button>
        </div>
      )}
    </div>
  )
}

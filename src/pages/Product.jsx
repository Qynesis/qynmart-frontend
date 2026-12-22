import Select from '../components/Select'
import { HandCoins, ShoppingBag, Store, ChevronRight, RotateCcw, ShieldCheck, Truck } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import Gallery from '../components/Gallery'
import { PriceLabel, ProductRow } from '../components/Products'
import { Button, controlClass, Quantity, Stars } from '../components/ui'
import { arrival, day, plural, slugOf, taka } from '../lib/format'
import { DISTRICTS, REVIEWS } from '../lib/seed'
import {
  addToCart,
  categoryOf,
  deliveryDays,
  deliveryFee,
  productOf,
  search,
  setDistrict,
  storeOf,
  useShop,
} from '../lib/shop'
import { Heading } from './Home'
import NotFound from './NotFound'

function Fact({ icon: Icon, title, children }) {
  return (
    <li className="flex gap-3 py-3">
      <Icon className="mt-0.5 size-5 shrink-0" aria-hidden />
      <div>
        <p className="font-semibold">{title}</p>
        <div className="text-soft">{children}</div>
      </div>
    </li>
  )
}

export default function ProductPage() {
  const { id } = useParams()
  const product = productOf(useShop(), id)
  if (!product) return <NotFound />
  return <Details key={id} product={product} />
}

function Details({ product }) {
  const s = useShop()
  const navigate = useNavigate()
  const [size, setSize] = useState('')
  const [qty, setQty] = useState(1)
  const [asked, setAsked] = useState(false)
  const [added, setAdded] = useState(false)
  const district = s.district
  const actions = useRef(null)
  const [sticky, setSticky] = useState(false)
  useEffect(() => {
    if (!actions.current) return
    const observer = new IntersectionObserver(([entry]) => setSticky(entry.boundingClientRect.bottom <= 0), {
      rootMargin: '0px',
    })
    observer.observe(actions.current)
    return () => observer.disconnect()
  }, [])
  const store = storeOf(s, product.store)
  const category = categoryOf(product.categoryId)
  const out = product.stock < 1
  const mustPick = product.sizes.length > 0 && !size
  const similar = search(s, { top: category.top })
    .filter((p) => p.id !== product.id)
    .slice(0, 8)

  const add = (buyNow) => {
    if (mustPick) {
      setAsked(true)
      document.getElementById('sizes')?.focus()
      return
    }
    addToCart(product.id, size, qty)
    if (buyNow) navigate('/checkout')
    else {
      setAdded(true)
      setTimeout(() => setAdded(false), 2200)
    }
  }

  return (
    <div className="detail page md:py-6">
      <nav aria-label="You are here" className="hidden md:flex items-center gap-2 text-sm text-soft">
        <Link to="/">Home</Link>
        <ChevronRight size={14} />
        <Link to={`/c/${slugOf(category.top)}`} className="hover:underline">
          {category.top}
        </Link>{' '}
        <ChevronRight size={14} />{' '}
        <Link to={`/c/${slugOf(category.top)}?cat=${category.id}`} className="hover:underline">
          {category.name}
        </Link>
      </nav>
      <div className="md:mt-4 grid gap-y-5 lg:grid-cols-[1.12fr_1fr] lg:gap-x-12 xl:gap-x-20">
        <Gallery product={product} />
        <div className="purchase min-w-0">
          <Link to="/cart" aria-label="Open bag" className="open-bag">
            <ShoppingBag size={20} />
          </Link>
          <Link className="inline-flex items-center gap-2 font-medium text-leaf hover:underline" to={'/s/' + store.id}>
            <Store size={17} />
            {store.name}
          </Link>
          <h1 className="mt-2 text-[26px] leading-tight font-semibold md:text-4xl">{product.title}</h1>
          <div className="mt-2 mb-4 flex items-center gap-3 text-sm text-soft">
            <Stars rating={product.rating} count={product.reviews} />
            {product.sold > 0 && (
              <span className="border-l border-line pl-3">{plural(product.sold, 'sold', 'sold')}</span>
            )}
          </div>
          <div className="price-row">
            <PriceLabel big price={product.price} regular={product.regular} />
            {!out && <Quantity value={qty} max={Math.min(10, product.stock)} onChange={setQty} label="Quantity" />}
          </div>
          <p className="mt-1 text-sm text-soft">
            {taka(product.price * qty + deliveryFee(district))} with delivery to {district}
          </p>
          {product.sizes.length > 0 && (
            <fieldset className="mt-6">
              <legend className="mb-2 font-semibold">Select size</legend>
              <div id="sizes" tabIndex={-1} className="flex flex-wrap gap-2">
                {product.sizes.map((x) => (
                  <label
                    key={x}
                    className="flex h-11 min-w-14 items-center justify-center rounded-md border border-line px-3 font-semibold has-checked:border-leaf has-checked:text-leaf has-checked:ring-1 has-checked:ring-leaf has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-leaf"
                  >
                    <input
                      type="radio"
                      name="size"
                      className="sr-only"
                      checked={size === x}
                      onChange={() => setSize(x)}
                    />
                    {x}
                  </label>
                ))}
              </div>
              {asked && mustPick && (
                <p className="mt-2 text-bad" role="alert">
                  Choose a size first.
                </p>
              )}
            </fieldset>
          )}

          {out ? (
            <p className="mt-6 rounded-md bg-rail p-4">
              Sold out at {store.name}. Save it, and it stays in your list for when it is back.
            </p>
          ) : (
            <>
              <div className="mt-1 text-sm">
                <span className={product.stock <= 5 ? 'text-mango' : 'text-soft'}>
                  {product.stock} in stock {store.qynpos && '· Live'}
                </span>
              </div>
              <div ref={actions} className="my-6 grid grid-cols-2 gap-3">
                <Button look="plain" size="lg" onClick={() => add(false)}>
                  <ShoppingBag size={19} />
                  {added ? 'Added' : 'Add to bag'}
                </Button>
                <Button size="lg" onClick={() => add(true)}>
                  Buy for {taka(product.price * qty)}
                </Button>
              </div>
              {sticky && (
                <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between border-t border-line bg-white p-3 md:hidden">
                  <strong>{taka(product.price * qty)}</strong>
                  <Button onClick={() => add(false)}>{added ? 'Added' : 'Add to bag'}</Button>
                </div>
              )}
            </>
          )}

          <ul className="border-y border-line py-2">
            <li className="flex flex-wrap items-center gap-3 py-2">
              <Truck size={20} />
              <div className="flex-1">
                <p className="font-semibold">Delivery · {taka(deliveryFee(district))}</p>
                <p className="text-soft">Arrives {arrival(deliveryDays(district))}</p>
              </div>
              <Select placeholder="Search districts"
                aria-label="Deliver to"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className={controlClass + ' max-w-32'}
              >
                {DISTRICTS.map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </Select>
            </li>
            <Fact icon={HandCoins} title="Cash on delivery">
              Also accepts bKash, Nagad and cards.
            </Fact>
            <Fact
              icon={RotateCcw}
              title={product.returnDays ? plural(product.returnDays, 'day') + ' to return' : 'No returns once opened'}
            >
              {product.returnDays
                ? 'The shop covers return shipping for items that differ from the photo.'
                : 'Wrong or damaged items are still replaced.'}
            </Fact>
            {product.warranty && (
              <Fact icon={ShieldCheck} title={`${product.warranty} warranty`}>
                From {store.name}.
              </Fact>
            )}
          </ul>

          {product.text && (
            <section className="mt-6">
              <h2 className="font-semibold text-2xl">Product details</h2>
              <p className="mt-2 max-w-prose whitespace-pre-line">{product.text}</p>
            </section>
          )}
          <Link
            to={`/s/${store.id}`}
            className="group mt-6 flex items-center gap-4 rounded-md border border-line p-4 hover:border-leaf"
          >
            <Store size={24} />
            <span>
              <span className="block font-semibold group-hover:underline">{store.name}</span>
              <span className="block text-base text-soft">{store.area}</span>
            </span>
          </Link>
        </div>
      </div>

      {product.reviews > 0 && (
        <section className="mt-16 max-w-3xl">
          <Heading title="From people who bought it" />
          <ul className="divide-y divide-line border-y border-line">
            {REVIEWS.map((r) => (
              <li key={r.name} className="py-4">
                <div className="flex items-center gap-3">
                  <span className="font-semibold">{r.name}</span>
                  <Stars rating={r.stars} />
                  <span className="text-base text-soft">{day(new Date(r.at))}</span>
                </div>
                <p className="mt-1">{r.text}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
      {similar.length > 0 && (
        <section className="mt-16">
          <Heading
            title="You may also like"
            to={`/c/${slugOf(category.top)}`}
            more={`All ${category.top.toLowerCase()}`}
          />
          <ProductRow products={similar} />
        </section>
      )}
    </div>
  )
}

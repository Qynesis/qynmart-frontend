import Select from './Select'
import Support from './Support'
import { Clapperboard, Heart, House, LayoutGrid, MessageCircle, Package, MapPin, Search, ShoppingBag, Store } from 'lucide-react'
import { SearchBox } from './SearchBox'
import { useState, useEffect, useRef } from 'react'
import { Link, NavLink, Outlet, useLocation, useSearchParams } from 'react-router'
import { DISTRICTS } from '../lib/seed'
import { cartCount, setDistrict, toggleSaved, useShop } from '../lib/shop'

export function Logo() {
  return (
    <Link to="/" className="brand" aria-label="QynMart home">
      <img src="/qynmart.webp" alt="QynMart" width="624" height="164" />
    </Link>
  )
}

/** A new page starts at its top */
export function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    // In braces: newer browsers return a promise from this, which React would take for a clean-up function
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

function Count({ n }) {
  if (!n) return null
  return (
    <span className="figures absolute -top-1 -right-2 min-w-5 rounded-full bg-leaf px-1 text-center text-sm leading-5 font-semibold text-white">
      {n}
    </span>
  )
}

const headerLink = 'flex min-h-11 min-w-11 justify-center items-center gap-2 rounded-md px-2 xl:px-3 hover:bg-rail'

function Header({ onSupport }) {
  const s = useShop()
  const { pathname } = useLocation()
  const [params] = useSearchParams()
  const q = pathname === '/search' ? params.get('q') || '' : ''
  const count = cartCount(s)
  const [searching, setSearching] = useState(false)
  const product = pathname.startsWith('/p/')
  return (
    <header className="site-head sticky top-0 z-30">
      <div className="page flex flex-wrap items-center gap-x-4 gap-y-2 pt-2 pb-3 lg:gap-x-8 md:py-4">
        <Logo />
        <Select
          aria-label="Delivery district"
          value={s.district}
          onChange={(e) => setDistrict(e.target.value)}
          className="location-select"
          placeholder="Search districts"
          prefix={
            <>
              <MapPin size={20} />
              <span className="address-label">Deliver to</span>
            </>
          }
        >
          {DISTRICTS.map((d) => (
            <option key={d}>{d}</option>
          ))}
        </Select>
        <SearchBox
          key={pathname + q}
          initial={q}
          className={`order-last w-full md:order-none md:w-auto md:flex-1 ${product && !searching ? 'max-md:hidden' : ''}`}
        />
        <nav className="ml-auto flex items-center" aria-label="Your account">
          <button
            aria-label="Open support chat"
            aria-haspopup="dialog"
            className="grid size-11 place-items-center md:hidden"
            onClick={onSupport}
          >
            <MessageCircle size={20} />
          </button>
          {product && (
            <button
              aria-label="Toggle search"
              aria-expanded={searching}
              onClick={() => setSearching(!searching)}
              className="grid size-11 place-items-center md:hidden"
            >
              <Search size={20} />
            </button>
          )}
          <NavLink
            to="/reels"
            aria-label="Reels"
            className={headerLink + ' hidden md:flex aria-[current=page]:bg-white'}
          >
            <Clapperboard size={20} />
            <span className="hidden lg:inline">Reels</span>
          </NavLink>
          <Link
            to={s.sellerStore ? '/seller' : '/sell'}
            aria-label={s.sellerStore ? 'My shop' : 'Sell'}
            className={headerLink + ' shop-entry' + (product ? ' max-md:hidden' : '')}
          >
            <Store className="size-5" aria-hidden />
            <span>{s.sellerStore ? 'My shop' : 'Sell'}</span>
          </Link>
          <Link to="/orders" aria-label="Orders" className={headerLink + ' orders-link'}>
            <Package className="size-5" aria-hidden />
            <span className="hidden lg:inline">Orders</span>
          </Link>
          <Link aria-label="Saved" to="/saved" className={`${headerLink} gap-3 max-md:hidden`}>
            <span className="relative">
              <Heart className="size-5" aria-hidden />
              <Count n={s.saved.length} />
            </span>
            <span className="hidden xl:inline">Saved</span>
          </Link>
          <Link aria-label="Bag" to="/cart" className={`${headerLink} bag-link`}>
            <span className="relative">
              <ShoppingBag className="size-5" aria-hidden />
              <Count n={count} />
            </span>
            <span className="sr-only">Bag</span>
          </Link>
        </nav>
      </div>
    </header>
  )
}

function TabBar() {
  const count = cartCount(useShop())
  const tabs = [
    { to: '/', label: 'Home', icon: House },
    { to: '/categories', label: 'Categories', icon: LayoutGrid },
    { to: '/reels', label: 'Reels', icon: Clapperboard },
    { to: '/saved', label: 'Saved', icon: Heart },
    { to: '/cart', label: 'Bag', icon: ShoppingBag, n: count },
  ]
  return (
    <nav className="dock md:hidden" aria-label="Main">
      {tabs.map(({ to, label, icon: Icon, n }) => (
        <NavLink
          key={to}
          to={to}
          aria-label={label}
          end={to === '/'}
          className={({ isActive }) => (isActive ? 'selected' : '')}
        >
          <span className="relative">
            <Icon className="size-5.5" aria-hidden />
            <Count n={n} />
          </span>
          <span className="dock-label">{label}</span>
        </NavLink>
      ))}
    </nav>
  )
}

function Footer() {
  const link = 'inline-flex min-h-11 items-center hover:underline'
  return (
    <footer className="mt-16 bg-mist">
      <div className="page grid gap-10 py-12 sm:grid-cols-3">
        <div className="max-w-xs">
          <Logo />
          <p className="mt-4 text-soft">
            Products from real shops in Bangladesh, delivered to your door. Pay when it arrives.
          </p>
        </div>
        <nav aria-label="Shopping" className="flex flex-col">
          <h2 className="mb-1 font-semibold">Shopping</h2>
          <Link to="/categories" className={link}>
            All categories
          </Link>
          <Link to="/offers" className={link}>
            Offers
          </Link>
          <Link to="/orders" className={link}>
            Track an order
          </Link>
        </nav>
        <nav aria-label="Selling" className="flex flex-col">
          <h2 className="mb-1 font-semibold">Selling</h2>
          <Link to="/sell" className={link}>
            Open a free shop
          </Link>
          <Link to="/sell#fees" className={link}>
            Commission by category
          </Link>
          <Link to="/admin" className={link}>
            Marketplace admin
          </Link>
        </nav>
      </div>
    </footer>
  )
}

export function Feedback() {
  const [notice, setNotice] = useState(null)
  useEffect(() => {
    let timer
    function show(e) {
      clearTimeout(timer)
      setNotice(e.detail || { error: true })
      timer = setTimeout(() => setNotice(null), e.detail ? 5000 : 10000)
    }
    window.addEventListener('saved-change', show)
    window.addEventListener('storage-full', show)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('saved-change', show)
      window.removeEventListener('storage-full', show)
    }
  }, [])
  return (
    notice && (
      <div
        role="status"
        className="fixed inset-x-4 bottom-20 z-50 mx-auto flex w-fit max-w-[90vw] items-center gap-4 rounded-md bg-ink px-4 py-2 text-white shadow-lg md:bottom-6"
      >
        {notice.error ? (
          'Browser storage is unavailable or full. Changes will be lost on reload.'
        ) : (
          <>
            {notice.saved ? 'Saved' : 'Removed from saved'}
            <button
              className="min-h-11 underline"
              onClick={() => {
                toggleSaved(notice.id)
                setNotice(null)
              }}
            >
              Undo
            </button>
          </>
        )}
      </div>
    )
  )
}

export default function Layout() {
  const support = useRef(null)
  return (
    <div className="market flex min-h-dvh flex-col pb-24 md:pb-0">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3">
        Skip to content
      </a>
      <Header onSupport={() => support.current.showModal()} />
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <TabBar />
      <Support dialog={support} />
    </div>
  )
}

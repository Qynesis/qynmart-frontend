import { BookmarkMinus, Check, Ellipsis, Heart, Plus, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { taka } from '../lib/format'
import { addToCart, storeOf, toggleSaved, useShop } from '../lib/shop'
import { Photo } from './Photo'
import Showcase from './Showcase'
import { hasFrame } from './frames'
import { Stars } from './ui'

export function PriceLabel({ price, regular, big, tight }) {
  const sale = regular > price
  return (
    <span className="figures inline-flex flex-wrap items-baseline gap-x-2">
      <strong className={`current-price font-semibold ${big ? 'text-3xl' : 'text-lg'} ${sale ? 'text-bad' : ''}`}>
        {taka(price)}
      </strong>
      {sale && (
        <>
          <s className={`text-soft ${big ? 'text-xl' : 'text-sm'} ${tight ? 'max-lg:hidden' : ''}`}>{taka(regular)}</s>
          <span className={`price-off font-medium text-bad ${big ? 'text-base' : 'text-sm'}`}>
            {Math.round(100 * (1 - price / regular))}% off
          </span>
        </>
      )}
    </span>
  )
}

function changeSaved(id, saved) {
  toggleSaved(id)
  window.dispatchEvent(new CustomEvent('saved-change', { detail: { id, saved } }))
}

function SavedOptions({ product }) {
  const [open, setOpen] = useState(false)
  const menu = useRef(null)
  const trigger = useRef(null)

  useEffect(() => {
    if (!open) return
    function dismiss(e) {
      if (!menu.current?.contains(e.target)) setOpen(false)
    }
    function escape(e) {
      if (e.key === 'Escape') {
        setOpen(false)
        trigger.current.focus()
      }
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
      document.removeEventListener('keydown', escape)
    }
  }, [open])

  return (
    <div ref={menu} className="pointer-events-none absolute inset-x-1.5 top-1.5 z-10 *:pointer-events-auto">
      <button
        ref={trigger}
        type="button"
        aria-label={`More options for ${product.title}`}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="ml-auto grid size-11 place-items-center rounded-full bg-white/95 shadow-sm hover:bg-mist aria-expanded:bg-pine aria-expanded:text-white"
      >
        <Ellipsis size={22} />
      </button>
      {open && (
        <button
          type="button"
          className="mt-1 ml-auto flex min-h-12 max-w-full items-center gap-2 rounded-md bg-white px-3 py-2 text-left text-sm font-semibold text-bad shadow-lg ring-1 ring-black/5 hover:bg-red-50"
          onClick={() => changeSaved(product.id, false)}
        >
          <BookmarkMinus className="size-4 shrink-0" />
          Remove from Saved
        </button>
      )}
    </div>
  )
}

export function SaveButton({ id, title, className = '', icon: Icon = Heart }) {
  const saved = useShop().saved.includes(id)
  return (
    <button
      type="button"
      onClick={() => changeSaved(id, !saved)}
      aria-pressed={saved}
      aria-label={`Save ${title}`}
      className={`save-heart grid size-11 place-items-center rounded-full transition active:scale-90 ${className}`}
    >
      <Icon className={`size-5 ${saved ? 'fill-white text-white' : ''}`} />
    </button>
  )
}

function ProductCell({ product: p, row, savedOptions }) {
  const store = storeOf(useShop(), p.store)
  const [picking, setPicking] = useState(false)
  const [added, setAdded] = useState(false)
  function add(size) {
    addToCart(p.id, size)
    setPicking(false)
    setAdded(true)
    setTimeout(() => setAdded(false), 1800)
  }
  return (
    <li
      className={`tile ${hasFrame(p) ? 'cutout' : ''}`}
      onKeyDown={(e) => {
        if (e.key === 'Escape') setPicking(false)
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setPicking(false)
      }}
    >
      <Link to={`/p/${p.id}`} viewTransition className="group block">
        <div
          style={{ viewTransitionName: row ? 'row-' + p.id : 'product-' + p.id }}
          className={'tile-photo photo-' + p.id}
        >
          <Showcase product={p} className="primary-photo" />
          {p.photos[1] && <Photo photos={p.photos} index={1} className="secondary-photo" />}
        </div>
        <div className="tile-meta">
          <span className={p.sponsored ? 'sponsor-label' : ''}>{p.sponsored ? 'Sponsored' : store.name}</span>
          <Stars rating={p.rating} />
        </div>
        <h3>{p.title}</h3>
        <div className="tile-price">
          {taka(p.price)}
          {p.regular > p.price && (
            <>
              <s>{taka(p.regular)}</s>
              <span className="discount" style={savedOptions ? { right: 'auto', left: 8 } : undefined}>−{Math.round((1 - p.price / p.regular) * 100)}%</span>
            </>
          )}
        </div>
        {p.stock < 1 ? <p>Sold out</p> : p.stock <= 5 && <p className="text-mango">{p.stock} left</p>}
      </Link>
      {savedOptions && <SavedOptions product={p} />}
      <SaveButton id={p.id} title={p.title} className="tile-heart" />
      {p.stock > 0 && (
        <button
          aria-label={`Add ${p.title} to bag`}
          onClick={() => (p.sizes.length ? setPicking(true) : add(''))}
          className={`tile-add ${added ? '' : 'quick'}`}
        >
          {added ? <Check /> : <Plus size={20} />}
        </button>
      )}
      {picking && (
        <div className="absolute inset-x-1 bottom-8 z-10 rounded-md bg-white p-2 shadow-lg">
          <div className="flex items-center justify-between pl-2">
            Select size
            <button
              className="grid size-11 place-items-center"
              aria-label="Close sizes"
              onClick={() => setPicking(false)}
            >
              <X size={18} />
            </button>
          </div>
          <div className="flex flex-wrap gap-1">
            {p.sizes.map((size) => (
              <button
                key={size}
                onClick={() => add(size)}
                className="min-h-11 min-w-11 rounded-md border border-line hover:border-leaf"
              >
                {size}
              </button>
            ))}
          </div>
        </div>
      )}
    </li>
  )
}

export function ProductGrid({ products, savedOptions = false, className = 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4' }) {
  return (
    <ul className={`grid gap-x-3 gap-y-13 md:gap-x-6 md:gap-y-10 *:[container-type:inline-size] ${className}`}>
      {products.map((p) => (
        <ProductCell key={p.id} product={p} savedOptions={savedOptions} />
      ))}
    </ul>
  )
}

export function ProductRow({ products }) {
  return (
    <ul className="no-bar flex snap-x gap-4 overflow-x-auto pt-2 pb-8 *:w-44 *:shrink-0 *:snap-start *:[container-type:inline-size] sm:*:w-64">
      {products.map((p) => (
        <ProductCell row key={p.id} product={p} />
      ))}
    </ul>
  )
}

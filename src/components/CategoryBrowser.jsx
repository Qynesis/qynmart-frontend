import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { ArrowUpRight, ChevronRight, X } from 'lucide-react'
import { CATEGORIES, TOPS } from '../lib/seed'
import { search, useShop } from '../lib/shop'
import { taka } from '../lib/format'
import CategoryIcon from './CategoryIcon'
import Showcase from './Showcase'

function CategoryContent({ top, browse, close }) {
  const shop = useShop()
  const products = search(shop, { top: top.name, sort: 'rated' })
  const brands = shop.stores.filter(store => products.some(p => p.store === store.id))
  const links = CATEGORIES.filter(c => c.top === top.name)
  return (
    <div className={browse ? 'department-content' : undefined}>
      <div className="department-heading">
        <h2>{top.name}</h2>
        <Link to={'/c/' + top.slug} aria-label={'View all ' + top.name}>View all <ArrowUpRight size={16} /></Link>
        {close && <button aria-label="Close categories" onClick={close}><X size={18} /></button>}
      </div>
      <div className="category-groups">
        <section>
          <h3>Recommended</h3>
          <div className="menu-products">
            {products.slice(0, browse ? 6 : 4).map(p => (
              <Link key={p.id} to={'/p/' + p.id}>
                <Showcase product={p} />
                <span className="line-clamp-2">{p.title}</span>
                <strong>{taka(p.price)}</strong>
              </Link>
            ))}
            {!products.length && <p>More products coming soon.</p>}
          </div>
        </section>
        <section>
          <h3>Shop by brand</h3>
          <div className="menu-brands">
            {brands.map(store => (
              <Link key={store.id} to={'/s/' + store.id}>
                <span style={{ background: store.color }} aria-hidden>{store.name[0]}</span>
                {store.name}
              </Link>
            ))}
            {!brands.length && <p>No shops yet.</p>}
          </div>
        </section>
        <section>
          <h3>Subcategories</h3>
          <div className="menu-links">
            {links.map(c => (
              <Link key={c.id} to={'/c/' + top.slug + '?cat=' + c.id}>
                {c.name}{browse && <ChevronRight size={15} />}
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}

export default function CategoryBrowser({ active, close }) {
  const [selected, setSelected] = useState(TOPS[0])
  const hover = useRef(null)
  useEffect(() => () => clearTimeout(hover.current), [])
  if (active?.slug) return <CategoryContent top={active} close={close} />
  return (
    <div className="department-browser">
      <div className="department-rail" role="group" aria-label="Departments">
        {TOPS.map(top => (
          <button key={top.slug} aria-pressed={selected === top}
            onPointerEnter={e => {
              if (e.pointerType === 'mouse') hover.current = setTimeout(() => setSelected(top), 110)
            }}
            onPointerLeave={() => clearTimeout(hover.current)}
            onClick={() => setSelected(top)}
            onKeyDown={e => {
              if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
              e.preventDefault()
              const next = e.key === 'ArrowDown' ? e.currentTarget.nextElementSibling : e.currentTarget.previousElementSibling
              next?.focus()
              next?.click()
            }}>
            <CategoryIcon slug={top.slug} size={20} />
            {top.name}
            <ChevronRight size={16} />
          </button>
        ))}
      </div>
      <CategoryContent key={selected.slug} top={selected} browse close={close} />
    </div>
  )
}

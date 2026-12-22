import { Search } from 'lucide-react'
import { useId, useState } from 'react'
import { useNavigate } from 'react-router'
import { slugOf, taka } from '../lib/format'
import { CATEGORIES } from '../lib/seed'
import { rememberSearch, search, useShop } from '../lib/shop'
import { Photo } from './Photo'

export function SearchBox({ initial = '', className = '' }) {
  const s = useShop()
  const navigate = useNavigate()
  const id = useId()
  const [value, setValue] = useState(initial)
  const [open, setOpen] = useState(false)
  const [at, setAt] = useState(-1)
  const q = value.trim()
  const match = (x) => x.name.toLowerCase().includes(q.toLowerCase())
  const items = q
    ? [
        ...search(s, { q })
          .slice(0, 4)
          .map((p) => ({
            name: p.title,
            photos: p.photos,
            note: taka(p.price),
            sponsored: p.sponsored,
            to: '/p/' + p.id,
          })),
        ...CATEGORIES.filter((c) => match(c) || match({ name: c.top }))
          .slice(0, 2)
          .map((c) => ({ name: c.top + ' / ' + c.name, note: 'Category', to: `/c/${slugOf(c.top)}?cat=${c.id}` })),
        ...s.stores
          .filter(match)
          .slice(0, 2)
          .map((x) => ({ name: x.name, note: 'Shop', to: '/s/' + x.id })),
      ]
    : s.recent.map((name) => ({ name, note: 'Recent' }))
  const visible = open && items.length > 0
  function go(item) {
    const term = q || item?.name
    if (!term) return
    rememberSearch(term)
    navigate(item?.to || '/search?q=' + encodeURIComponent(term))
    setOpen(false)
    setAt(-1)
  }
  function keys(e) {
    if (e.key === 'Escape') {
      setOpen(false)
      setAt(-1)
      e.preventDefault()
    }
    if (!items.length || !['ArrowUp', 'ArrowDown'].includes(e.key)) return
    e.preventDefault()
    setOpen(true)
    const next = e.key === 'ArrowUp' ? (at <= 0 ? items.length - 1 : at - 1) : (at + 1) % items.length
    setAt(next)
    requestAnimationFrame(() => document.getElementById(id + next)?.scrollIntoView({ block: 'nearest' }))
  }
  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault()
        go(open && items[at])
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false)
      }}
      className={`relative flex items-center rounded-full bg-white px-1 focus-within:ring-2 focus-within:ring-leaf ${className}`}
    >
      <button className="grid size-11 place-items-center text-soft" aria-label="Search">
        <Search size={19} />
      </button>
      <input
        type="search"
        role="combobox"
        aria-label="Search products and shops"
        aria-autocomplete="list"
        aria-expanded={visible}
        aria-controls={id}
        aria-activedescendant={visible && at >= 0 ? id + at : undefined}
        placeholder="Search products"
        value={value}
        onFocus={() => setOpen(true)}
        onClick={() => setOpen(true)}
        onKeyDown={keys}
        onChange={(e) => {
          setValue(e.target.value)
          setOpen(true)
          setAt(-1)
        }}
        className="h-11 min-w-0 flex-1 pr-3 placeholder:text-soft focus:outline-none"
      />
      {visible && (
        <ul
          role="listbox"
          id={id}
          aria-label="Suggestions"
          className="absolute inset-x-0 top-full z-40 mt-2 max-h-[60dvh] overflow-auto rounded-md border border-line bg-white p-2 shadow-lg"
        >
          {items.map((x, i) => (
            <li
              role="option"
              id={id + i}
              key={i}
              aria-selected={at === i}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => go(x)}
              className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md p-2 hover:bg-mist aria-selected:bg-rail"
            >
              {x.photos && <Photo photos={x.photos} className="h-12 w-10" />}
              <span className="flex-1">
                {x.name}
                {x.sponsored && <small className="block text-soft">Sponsored</small>}
              </span>
              <span className="text-soft">{x.note}</span>
            </li>
          ))}
        </ul>
      )}
    </form>
  )
}

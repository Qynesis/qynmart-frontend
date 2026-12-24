import { useEffect, useRef, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import CategoryIcon from './CategoryIcon'
import { TOPS } from '../lib/seed'
import CategoryBrowser from './CategoryBrowser'

const departments = [{ name: 'All categories', slug: '' }, ...TOPS]

export default function CategoryNav() {
  const [active, setActive] = useState(null)
  const nav = useRef(null)
  const trigger = useRef(null)

  useEffect(() => {
    if (!active) return
    function outside(e) {
      if (!nav.current.contains(e.target)) setActive(null)
    }
    function escape(e) {
      if (e.key === 'Escape') {
        trigger.current?.focus({ preventScroll: true })
        setActive(null)
      }
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [active])

  return (
    <div className="page category-wrap">
      <nav ref={nav} aria-label="Browse categories" className="category-nav"
        onPointerLeave={e => { if (e.pointerType === 'mouse') setActive(null) }}>
        <div className="category-strip no-bar">
          {departments.map(item => {
            function open(e) {
              trigger.current = e.currentTarget
              setActive(item)
            }
            return (
              <button key={item.slug} aria-expanded={active === item}
                aria-controls={active === item ? 'category-panel' : undefined}
                onPointerEnter={e => { if (e.pointerType === 'mouse') open(e) }}
                onClick={e => {
                  if (active === item && e.nativeEvent.pointerType !== 'mouse') setActive(null)
                  else open(e)
                }}
                onKeyDown={e => {
                  if (e.key !== 'ArrowDown') return
                  e.preventDefault()
                  open(e)
                  requestAnimationFrame(() => nav.current?.querySelector('.category-panel button, .category-panel a')?.focus())
                }}>
                <CategoryIcon slug={item.slug} size={17} />{item.name}
                {!item.slug && <ChevronDown size={15} />}
              </button>
            )
          })}
        </div>
        {active && (
          <div key={active.slug} className={'category-panel' + (active.slug ? '' : ' all-departments')}
            id="category-panel" onClick={e => { if (e.target.closest('a')) setActive(null) }}>
            <CategoryBrowser active={active} close={() => setActive(null)} />
          </div>
        )}
      </nav>
    </div>
  )
}

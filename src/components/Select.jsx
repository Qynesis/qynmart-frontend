import { Check, ChevronDown, Search } from 'lucide-react'
import { Children, useId, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

function optionsOf(children, group) {
  return Children.toArray(children).flatMap(({ type, props }) => {
    if (type === 'optgroup') return optionsOf(props.children, props.label)
    const label = Children.toArray(props.children).join('')
    return [{ group, label, value: String(props.value ?? label) }]
  })
}

export default function Select({
  children,
  value,
  onChange,
  name,
  className = '',
  prefix,
  placeholder = 'Search options',
  ...props
}) {
  const options = optionsOf(children)
  const selected = options.find((o) => o.value === String(value))
  const searchable = options.length > 7
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const trigger = useRef(null)
  const panel = useRef(null)
  const input = useRef(null)
  const listId = useId()
  const filtered = options.filter((o) =>
    [o.group, o.label].join(' ').toLowerCase().includes(query.trim().toLowerCase()),
  )
  const activeId = filtered[active] ? listId + '-' + active : undefined

  function show(text = '') {
    setQuery(text)
    setActive(text ? 0 : Math.max(0, options.indexOf(selected)))
    setOpen(true)
  }
  function close() {
    setOpen(false)
    trigger.current.focus({ preventScroll: true })
  }
  function choose(option) {
    close()
    if (option && option !== selected) onChange({ target: { name, value: option.value } })
  }
  function keys(e) {
    if (e.key === 'Escape' && open) {
      e.preventDefault()
      e.stopPropagation()
      close()
      return
    }
    if (e.key === 'Tab' && open) {
      close()
      return
    }
    if (!open && e.key.length === 1 && e.key !== ' ' && !e.ctrlKey && !e.altKey && !e.metaKey && searchable) {
      e.preventDefault()
      show(e.key)
      return
    }
    if (!['ArrowDown', 'ArrowUp', 'Enter', 'Home', 'End', ' '].includes(e.key)) return
    if (open && searchable && ['Home', 'End', ' '].includes(e.key)) return
    e.preventDefault()
    if (!open) return show()
    if (!filtered.length) return
    if (e.key === 'Enter' || e.key === ' ') choose(filtered[active])
    else if (e.key === 'Home') setActive(0)
    else if (e.key === 'End') setActive(filtered.length - 1)
    else setActive((active + (e.key === 'ArrowDown' ? 1 : -1) + filtered.length) % filtered.length)
  }

  useLayoutEffect(() => {
    if (!open) return
    const menu = panel.current
    const anchor = trigger.current
    const viewport = window.visualViewport
    function position() {
      const rect = anchor.getBoundingClientRect()
      const top = viewport?.offsetTop ?? 0
      const height = viewport?.height ?? window.innerHeight
      const below = height + top - rect.bottom - 16
      const above = rect.top - top - 16
      const up = below < 300 && above > below
      const width = Math.min(Math.max(rect.width, searchable ? 280 : 216), document.documentElement.clientWidth - 24)
      Object.assign(menu.style, {
        width: width + 'px',
        left: Math.max(12, Math.min(rect.left, document.documentElement.clientWidth - width - 12)) + 'px',
        maxHeight: Math.min(368, Math.max(120, up ? above : below)) + 'px',
        top: (up ? rect.top - 6 : rect.bottom + 6) + 'px',
        transform: up ? 'translateY(-100%)' : 'none',
      })
    }
    function outside(e) {
      if (!anchor.contains(e.target) && !menu.contains(e.target)) setOpen(false)
    }
    position()
    input.current?.focus({ preventScroll: true })
    document.addEventListener('pointerdown', outside, true)
    document.addEventListener('focusin', outside, true)
    window.addEventListener('resize', position)
    window.addEventListener('scroll', position, true)
    viewport?.addEventListener('resize', position)
    viewport?.addEventListener('scroll', position)
    return () => {
      document.removeEventListener('pointerdown', outside, true)
      document.removeEventListener('focusin', outside, true)
      window.removeEventListener('resize', position)
      window.removeEventListener('scroll', position, true)
      viewport?.removeEventListener('resize', position)
      viewport?.removeEventListener('scroll', position)
    }
  }, [open, searchable])

  useLayoutEffect(() => {
    if (!open || !activeId) return
    // Keep keyboard navigation inside the list without scrolling the page.
    const list = document.getElementById(listId)
    const option = document.getElementById(activeId)
    if (!list || !option) return
    const bounds = list.getBoundingClientRect()
    const item = option.getBoundingClientRect()
    if (item.top < bounds.top) list.scrollTop += item.top - bounds.top
    else if (item.bottom > bounds.bottom) list.scrollTop += item.bottom - bounds.bottom
  }, [open, activeId, listId, query])

  return (
    <>
      {name && <input type="hidden" name={name} value={value} />}
      <button
        {...props}
        ref={trigger}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-activedescendant={open && !searchable ? activeId : undefined}
        className={`select-trigger ${className}`}
        onClick={() => (open ? close() : show())}
        onKeyDown={keys}
      >
        {prefix}
        <span className="truncate">{selected?.label || 'Choose'}</span>
        <ChevronDown size={17} />
      </button>
      {open &&
        createPortal(
          <div ref={panel} className="option-panel" onKeyDown={keys}>
            {searchable && (
              <div className="option-search">
                <Search size={17} />
                <input
                  ref={input}
                  type="text"
                  role="combobox"
                  autoComplete="off"
                  aria-label={placeholder}
                  aria-controls={listId}
                  aria-activedescendant={activeId}
                  aria-expanded="true"
                  aria-autocomplete="list"
                  placeholder={placeholder}
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value)
                    setActive(0)
                  }}
                />
              </div>
            )}
            <div role="listbox" id={listId} aria-label={props['aria-label'] || placeholder} className="option-list">
              {filtered.map((o, i) => (
                <div key={o.value} role="presentation">
                  {o.group && filtered[i - 1]?.group !== o.group && <div className="option-group">{o.group}</div>}
                  <div
                    role="option"
                    aria-selected={o === selected}
                    aria-label={o.group ? o.group + ' · ' + o.label : o.label}
                    id={listId + '-' + i}
                    data-active={i === active}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => choose(o)}
                  >
                    <span>{o.label}</span>
                    {o === selected && <Check size={17} />}
                  </div>
                </div>
              ))}
            </div>
            {!filtered.length && (
              <p role="status" className="p-4 text-sm text-soft">
                No matches. Try another search.
              </p>
            )}
          </div>,
          document.body,
        )}
    </>
  )
}

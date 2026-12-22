import { Check, Minus, Plus, Star, X } from 'lucide-react'
import { useEffect, useId, useRef } from 'react'
import { Link } from 'react-router'

const LOOKS = {
  primary: 'bg-ink text-white hover:bg-leaf-deep',
  plain: 'border border-line bg-white text-ink hover:border-leaf hover:text-leaf',
  quiet: 'text-leaf hover:bg-rail',
  danger: 'border border-line bg-white text-bad hover:border-bad',
}
const SIZES = { md: 'min-h-11 px-5', sm: 'min-h-11 px-3.5 text-base', lg: 'min-h-13 px-4 text-lg' }

/** A button, or a link that looks like one when `to` is given */
export function Button({ look = 'primary', size = 'md', className = '', to, ...rest }) {
  const classes = `inline-flex items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap transition-colors disabled:pointer-events-none disabled:opacity-45 ${LOOKS[look]} ${SIZES[size]} ${className}`
  return to ? <Link to={to} className={classes} {...rest} /> : <button type="button" className={classes} {...rest} />
}

/** Without a width, for the few controls that aren't as wide as their column */
export const controlClass =
  'min-h-11 rounded-md border border-line bg-white px-3 text-ink placeholder:text-soft/70 focus:border-leaf focus:outline-none focus:ring-2 focus:ring-leaf/25 aria-invalid:border-bad'
export const inputClass = `${controlClass} w-full`

/** A labelled control with its hint or error. `children` gets the ids to spread on the control */
export function Field({ label, hint, error, className = '', children }) {
  const id = useId()
  const note = error || hint
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block font-semibold">
        {label}
      </label>
      {children({
        id,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': note ? `${id}-note` : undefined,
        className: inputClass,
      })}
      {note && (
        <p id={`${id}-note`} className={`mt-1 text-base ${error ? 'text-bad' : 'text-soft'}`}>
          {note}
        </p>
      )}
    </div>
  )
}

/** One of a few, as big targets */
export function Choice({ name, value, current, onChange, children, className = '' }) {
  return (
    <label
      className={`relative flex items-center gap-3 rounded-md border border-line px-4 py-3 has-checked:border-leaf has-checked:bg-rail has-focus-visible:outline-3 has-focus-visible:outline-leaf ${className}`}
    >
      <input
        type="radio"
        name={name}
        value={value}
        checked={current === value}
        onChange={() => onChange(value)}
        className="size-4 shrink-0 accent-leaf"
      />
      <span className="min-w-0 flex-1">{children}</span>
    </label>
  )
}

export function Tick({ checked, onChange, children }) {
  return (
    <label className="flex min-h-11 items-center gap-2.5">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="size-4.5 accent-leaf"
      />
      {children}
    </label>
  )
}

export function Quantity({ value, max, onChange, label }) {
  const step =
    'flex size-11 items-center justify-center text-ink hover:bg-rail disabled:text-soft/40 disabled:hover:bg-transparent'
  return (
    <div className="inline-flex items-center rounded-md border border-line" role="group" aria-label={label}>
      <button
        type="button"
        className={step}
        onClick={() => onChange(value - 1)}
        disabled={value <= 1}
        aria-label="One less"
      >
        <Minus className="size-4" />
      </button>
      <span className="figures w-8 text-center font-semibold" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        className={step}
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        aria-label="One more"
      >
        <Plus className="size-4" />
      </button>
    </div>
  )
}

export function Stars({ rating, count }) {
  if (!rating) return <span className="text-base text-soft">No reviews yet</span>
  return (
    <span className="figures inline-flex items-center gap-1 text-sm text-soft">
      <Star className="size-3.5 fill-ink text-ink" aria-hidden />
      <span className="sr-only">Rated</span>
      <span className="text-ink">{rating.toFixed(1)}</span>
      {count != null && <span>({count.toLocaleString('en-IN')})</span>}
    </span>
  )
}

const TONES = { good: 'bg-leaf', wait: 'bg-mango', bad: 'bg-bad', off: 'bg-line' }
export function Status({ tone, children }) {
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap">
      <span className={`size-2.5 rounded-full ${TONES[tone]}`} aria-hidden />
      {children}
    </span>
  )
}

export function Empty({ title, text, action }) {
  return (
    <div className="max-w-md py-14">
      <h2 className="font-semibold text-3xl">{title}</h2>
      {text && <p className="mt-2 text-soft">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

/** Opens over the page; Escape, the cross and a click outside close it */
export function Panel({ title, onClose, side, children }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    if (!dialog.open) dialog.showModal()
  }, [])
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && ref.current.close()}
      aria-label={title}
      className={`bg-white text-ink ${side ? 'mt-auto mb-0 w-full max-w-none max-h-[85dvh] rounded-t-lg md:mr-0 md:ml-auto md:h-dvh md:max-h-none md:w-96' : 'm-auto w-[min(32rem,calc(100vw-2rem))] rounded-lg'}`}
    >
      <div className="sticky top-0 z-10 bg-white flex items-center justify-between gap-4 border-b border-line px-5 py-3">
        <h2 className="font-semibold text-2xl">{title}</h2>
        <button
          type="button"
          onClick={() => ref.current.close()}
          className="-mr-2 flex size-11 items-center justify-center rounded-md hover:bg-rail"
          aria-label="Close"
        >
          <X className="size-5" />
        </button>
      </div>
      <div className="p-5">{children}</div>
    </dialog>
  )
}

/** What has been done, in order */
export function Steps({ steps, at }) {
  return (
    <ol className="grid gap-3 sm:grid-flow-col sm:auto-cols-fr sm:gap-0">
      {steps.map((step, n) => (
        <li key={step.label} className="flex items-start gap-3 sm:block" aria-current={n === at ? 'step' : undefined}>
          <div className="flex items-center sm:mb-2">
            <span
              className={`flex size-7 shrink-0 items-center justify-center rounded-full border-2 ${n <= at ? 'border-leaf bg-leaf text-white' : 'border-line bg-white'}`}
            >
              {n <= at && <Check className="size-4" aria-hidden />}
            </span>
            {n < steps.length - 1 && (
              <span className={`hidden h-1 flex-1 sm:block ${n < at ? 'bg-leaf' : 'bg-line'}`} />
            )}
          </div>
          <div className={`pr-4 ${n <= at ? '' : 'text-soft'}`}>
            <p className="font-semibold">{step.label}</p>
            {step.note && <p className="text-base text-soft">{step.note}</p>}
          </div>
        </li>
      ))}
    </ol>
  )
}

export function Row({ label, strong, children }) {
  return (
    <div className={`flex justify-between gap-4 ${strong ? 'border-t border-line pt-2 text-lg font-semibold' : ''}`}>
      <dt className={strong ? '' : 'text-soft'}>{label}</dt>
      <dd className="figures text-right">{children}</dd>
    </div>
  )
}

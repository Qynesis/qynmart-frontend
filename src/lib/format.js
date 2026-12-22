/** Whole taka plain, anything else with both poisha digits */
export const taka = (n) => {
  const digits = Math.round(n * 100) % 100 ? 2 : 0
  return `${n < 0 ? '−' : ''}৳${Math.abs(n).toLocaleString('en-IN', { minimumFractionDigits: digits, maximumFractionDigits: digits })}`
}
export const number = (n) => n.toLocaleString('en-IN')
export const percent = (bp) => `${(bp / 100).toLocaleString('en', { maximumFractionDigits: 2 })}%`
export const plural = (n, one, many = `${one}s`) => `${number(n)} ${n === 1 ? one : many}`

const date = (options) => {
  const f = new Intl.DateTimeFormat('en-GB', options)
  return (at) => f.format(at)
}
export const day = date({ day: 'numeric', month: 'short' })
export const weekday = date({ weekday: 'short', day: 'numeric', month: 'short' })
export const dayTime = date({ day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })

/** "Mon 21 Dec to Tue 22 Dec" */
export const arrival = ([from, to], now = Date.now()) => `${weekday(now + from * 86_400_000)} to ${weekday(now + to * 86_400_000)}`

export const PHONE = /^01[3-9]\d{8}$/
export const slugOf = (name) => name.toLowerCase().replace(/&/g, '').replace(/\s+/g, '-')

import { useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { Pause, Play, Star, Tag, TrendingUp } from 'lucide-react'
import { number, taka } from '../lib/format'
import Showcase from './Showcase'

function TrendBadge({ product }) {
  const { regular, price, sold, rating, reviews } = product
  const discount = regular > price ? Math.round(100 * (regular - price) / regular) : 0
  if (discount > 0) {
    return <span className="trend-badge trend-deal"><Tag aria-hidden />{discount}% off</span>
  }
  if (rating >= 4.8 && reviews > 0) {
    return <span className="trend-badge trend-rating"><Star aria-hidden fill="currentColor" />{rating} rated</span>
  }
  if (sold > 0) {
    return <span className="trend-badge"><TrendingUp aria-hidden />{number(sold)} sold</span>
  }
  return null
}

export default function Trending({ products }) {
  const row = useRef(null)
  const [paused, setPaused] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [hovered, setHovered] = useState(false)
  const [touching, setTouching] = useState(false)
  const loop = products.length > 6

  useLayoutEffect(() => {
    if (paused || hovered || !loop) return
    const track = row.current
    const belt = track.firstElementChild
    let animation, timer

    function start() {
      const cycle = belt.getBoundingClientRect().width / 2
      if (!cycle) return
      const offset = track.scrollLeft % cycle
      // Each half includes its trailing gap, so both ends of the animation match.
      const duration = cycle * 1000 / 34
      animation = belt.animate(
        [{ transform: 'translate3d(0,0,0)' }, { transform: 'translate3d(-50%,0,0)' }],
        { duration, iterations: Infinity, easing: 'linear' },
      )
      animation.currentTime = duration * offset / cycle
      track.scrollLeft = 0
      track.style.overflowX = 'hidden'
    }

    function stop() {
      if (!animation) return
      // Hand the visible position back to native scrolling for swipes and keyboard focus.
      const offset = track.getBoundingClientRect().left - belt.getBoundingClientRect().left
      animation.cancel()
      animation = null
      track.style.overflowX = ''
      track.scrollLeft = offset
    }

    function resumeAfterSwipe() {
      clearTimeout(timer)
      timer = setTimeout(start, 250)
    }

    if (touching) return
    if (track.scrollLeft) resumeAfterSwipe()
    else start()
    function onScroll() {
      if (!animation) resumeAfterSwipe()
    }
    track.addEventListener('scroll', onScroll)
    return () => {
      clearTimeout(timer)
      track.removeEventListener('scroll', onScroll)
      stop()
    }
  }, [paused, hovered, touching, loop, products.length])

  if (!products.length) return null
  return (
    <section className="trending" aria-label="Trending on Qynmart">
      <div className="section-heading">
        <h2>Trending on Qynmart <TrendingUp aria-hidden /></h2>
        {loop && <button aria-label={paused ? 'Play trending products' : 'Pause trending products'}
          onClick={() => setPaused(!paused)}>
          {paused ? <Play size={17} /> : <Pause size={17} />}
        </button>}
      </div>
      <div ref={row} className="trend-track no-bar"
        onPointerEnter={e => { if (e.pointerType === 'mouse') setHovered(true) }}
        onPointerLeave={() => setHovered(false)}
        onTouchStart={() => setTouching(true)} onTouchEnd={() => setTouching(false)}
        onTouchCancel={() => setTouching(false)}
        onFocus={e => { if (e.target.matches(':focus-visible')) setPaused(true) }}>
        <div className="trend-belt">
          {(loop ? [0, 1] : [0]).map(copy => (
            <div className="trend-group" key={copy} aria-hidden={copy ? true : undefined}>
              {products.map(p => (
                <Link key={p.id} to={'/p/' + p.id} tabIndex={copy ? -1 : 0}>
                  <Showcase product={p} />
                  <div>
                    <TrendBadge product={p} />
                    <span className="line-clamp-2">{p.title}</span>
                    <strong>{taka(p.price)}</strong>
                  </div>
                </Link>
              ))}
          </div>
        ))}
        </div>
      </div>
    </section>
  )
}

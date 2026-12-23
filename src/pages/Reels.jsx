import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { ArrowLeft, Bookmark, Camera, Eye, MessageCircle, ChevronDown, ChevronUp, Play, Share2, Store, Volume2, VolumeX } from 'lucide-react'
import { countView, useShop, readClip, reelFeed } from '../lib/shop'
import { taka } from '../lib/format'
import { SaveButton } from '../components/Products'
import { Comments, Love } from '../components/ReelComments'
import { Empty } from '../components/ui'


const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 })

function Player({ reel }) {
  const video = useRef(null)
  const counted = useRef(false)
  const seek = useRef(null)
  const [error, setError] = useState(false)
  const [paused, setPaused] = useState(true)
  const [muted, setMuted] = useState(true)
  useEffect(() => {
    const el = video.current
    let active = true,
      url
    async function load() {
      let src = reel.src
      if (!src) {
        const file = await readClip(reel.id)
        if (!active) return
        url = URL.createObjectURL(file)
        src = url
      }
      el.src = src
      if (!document.hidden && !matchMedia('(prefers-reduced-motion: reduce)').matches) el.play().catch(() => {})
    }
    load().catch(() => {
      if (active) setError(true)
    })
    const pause = () => el.pause()
    document.addEventListener('visibilitychange', pause)
    return () => {
      active = false
      document.removeEventListener('visibilitychange', pause)
      el.pause()
      el.removeAttribute('src')
      el.load()
      if (url) URL.revokeObjectURL(url)
    }
  }, [reel.id, reel.src])

  function toggle() {
    const el = video.current
    if (el.paused) el.play().catch(() => setError(true))
    else el.pause()
  }

  if (error) return <p className="grid h-full place-items-center">Video unavailable</p>
  return (
    <>
      <video
        ref={video}
        muted={muted}
        playsInline
        loop
        poster={reel.product.photos[0]}
        aria-label={reel.product.title}
        onPlay={() => setPaused(false)}
        onPlaying={() => {
          if (counted.current) return
          counted.current = true
          countView(reel.id)
        }}
        onPause={() => setPaused(true)}
        onError={() => setError(true)}
        onTimeUpdate={({ currentTarget: el }) => {
          if (el.currentTime >= 30) el.currentTime = 0
          if (!el.duration || !seek.current) return
          const percent = (100 * el.currentTime) / el.duration
          seek.current.value = percent
          seek.current.style.setProperty('--played', percent + '%')
        }}
      />
      <button className="reel-toggle" aria-label={paused ? 'Play reel' : 'Pause reel'} onClick={toggle}>
        {paused && <Play fill="currentColor" size={56} />}
      </button>
      <button className="reel-sound" aria-label={muted ? 'Unmute reel' : 'Mute reel'} onClick={() => setMuted(!muted)}>
        {muted ? <VolumeX /> : <Volume2 />}
      </button>
      <input
        className="reel-seek"
        ref={seek}
        aria-label="Video progress"
        type="range"
        min="0"
        max="100"
        step="0.1"
        defaultValue="0"
        onChange={(e) => {
          const el = video.current
          if (el.duration) el.currentTime = (el.duration * e.target.value) / 100
        }}
      />
    </>
  )
}

function Views({ count }) {
  const [expanded, setExpanded] = useState(false)
  return (
    <button aria-label={count + ' views'} aria-expanded={expanded}
      onClick={() => setExpanded(!expanded)} onBlur={() => setExpanded(false)}>
      <Eye />
      {compact.format(count)}
      {expanded && <span role="status">{count.toLocaleString('en')} {count === 1 ? 'view' : 'views'}</span>}
    </button>
  )
}

function Share({ product }) {
  const [message, setMessage] = useState('')
  async function share() {
    const url = new URL('/p/' + product.id, location.href).href
    try {
      if (navigator.share) await navigator.share({ title: product.title, url })
      else {
        await navigator.clipboard.writeText(url)
        setMessage('Product link copied')
      }
    } catch (e) {
      if (e.name !== 'AbortError') setMessage('Could not share this link')
    }
    setTimeout(() => setMessage(''), 2400)
  }
  return (
    <>
      <button aria-label="Share product" onClick={share}>
        <Share2 />
      </button>
      {message && <span role="status">{message}</span>}
    </>
  )
}

export default function Reels() {
  const s = useShop()
  const reels = reelFeed(s)
  const comments = useRef(null)
  const feed = useRef(null)
  const [at, setAt] = useState(0)
  function move(n) {
    const el = feed.current
    el.scrollTo({
      top: (at + n) * el.clientHeight,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
  }
  if (!reels.length)
    return (
      <div className="page">
        <Empty title="No reels available" />
      </div>
    )
  return (
    <div className="reel-page">
      <div className="reel-top">
        <Link to="/" aria-label="Back to shop">
          <ArrowLeft />
        </Link>
        <h1>Reels</h1>
        <Link
          to={s.sellerStore ? '/seller/reels' : '/sell'}
          aria-label={s.sellerStore ? 'Upload reel' : 'Sell on QynMart'}
        >
          <Camera />
        </Link>
      </div>
      <div
        className="reel-feed no-bar"
        ref={feed}
        tabIndex={0}
        aria-label="Product reels"
        onScroll={(e) => {
          const el = e.currentTarget
          setAt(Math.max(0, Math.min(reels.length - 1, Math.round(el.scrollTop / el.clientHeight))))
        }}
        onKeyDown={(e) => {
          if (e.target.type === 'range') return
          if (['ArrowDown', 'ArrowUp'].includes(e.key)) {
            e.preventDefault()
            move(e.key === 'ArrowUp' ? -1 : 1)
          }
        }}
      >
        {reels.map((r, i) => (
          <article key={r.id} inert={i !== at} aria-label={`${i + 1} of ${reels.length}`}>
            {Math.abs(i - at) <= 1 && (
              <>
                <img className="reel-backdrop" src={r.product.photos[0]} alt="" />
                <div className="reel-screen">
                  {i === at ? <Player reel={r} /> : <img src={r.product.photos[0]} alt="" width="540" height="960" />}
                  <div className="reel-actions">
                    <Views count={r.views} />
                    <Love reel={r} />
                    <button aria-label={'Comments, ' + r.comments.length} aria-haspopup="dialog"
                      onClick={() => comments.current.showModal()}>
                      <MessageCircle />
                      {r.comments.length}
                    </button>
                    <SaveButton icon={Bookmark} id={r.product.id} title={r.product.title} />
                    <Share product={r.product} />
                  </div>
                  <div className="reel-product">
                    <Link className="reel-store" to={'/s/' + r.shop.id}>
                      <Store size={18} />
                      <span>{r.shop.name}</span>
                    </Link>
                    <div>
                      <h2>{r.product.title}</h2>
                      <strong>{taka(r.product.price)}</strong>
                    </div>
                    <Link className="order-now" to={'/p/' + r.product.id}>
                      {r.product.stock ? 'Order now' : 'View product'}
                    </Link>
                  </div>
                </div>
              </>
            )}
          </article>
        ))}
      </div>
      <Comments key={reels[at].id} reel={reels[at]} dialog={comments} />
      <div className="reel-arrows">
        <button aria-label="Previous reel" disabled={!at} onClick={() => move(-1)}>
          <ChevronUp />
        </button>
        <button aria-label="Next reel" disabled={at >= reels.length - 1} onClick={() => move(1)}>
          <ChevronDown />
        </button>
      </div>
    </div>
  )
}

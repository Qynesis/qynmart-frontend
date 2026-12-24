import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowUpRight, BadgeCheck, ChevronRight, MessageCircle, Star, X } from 'lucide-react'
import { day, plural } from '../lib/format'
import { Panel } from './ui'

function Rating({ value }) {
  return (
    <span className="review-stars" role="img" aria-label={value + ' out of 5 stars'}>
      {[0, 1, 2, 3, 4].map(i => (
        <span key={i}>
          <Star aria-hidden />
          <Star aria-hidden style={{ clipPath: 'inset(0 ' + Math.max(0, Math.min(100, (i + 1 - value) * 100)) + '% 0 0)' }} />
        </span>
      ))}
    </span>
  )
}

const reviewId = r => r.name + '-' + r.at

function ReviewCard({ review, onPhoto, onDetails, inList, selected }) {
  const { name, text, stars, at, productId, photo, replies = [] } = review
  const author = productId ? name.split(' ')[0] : name
  return (
    <article aria-current={selected || undefined} className="review-card" onClick={e => {
      if (!e.target.closest('button') && window.getSelection()?.isCollapsed) onDetails?.()
    }}> 
      <div className="review-byline">
        <span className="review-avatar" aria-hidden>{author[0].toUpperCase()}</span>
        <div>
          <strong>{author}</strong>
          <Rating value={stars} />
        </div>
        <time dateTime={new Date(at).toISOString()}>{day(new Date(at))}</time>
      </div>
      <p>{text}</p>
      {photo && (
        <button className="review-photo" aria-label={'Enlarge photo from ' + author} onClick={() => onPhoto(photo)}>
          <img src={photo} alt="Customer review" />
        </button>
      )}
      {productId && (
        <div className="review-proof">
          <span><BadgeCheck size={16} /> Verified purchase</span>
          <small>Coin incentive offered</small>
        </div>
      )}
      {onDetails && (
        <div className="review-actions">
          <span><MessageCircle size={16} />{plural(replies.length, 'reply', 'replies')}</span>
          <button onClick={onDetails} aria-haspopup={inList ? undefined : 'dialog'}>
            View details <ChevronRight size={16} />
          </button>
        </div>
      )}
    </article>
  )
}

function ReviewDialog({ reviews, initial, onClose, onPhoto }) {
  const dialog = useRef(null)
  const thread = useRef(null)
  const [selected, setSelected] = useState(initial)
  const single = !!initial
  const current = reviews.find(r => reviewId(r) === selected)
  const replies = current?.replies ?? []

  useEffect(() => {
    dialog.current.showModal()
  }, [])

  function choose(id) {
    setSelected(id)
    requestAnimationFrame(() => {
      dialog.current?.querySelector('[aria-current="true"]')?.scrollIntoView({ block: 'nearest' })
      const target = thread.current ?? dialog.current?.querySelector('.review-feed > div')
      target?.focus({ preventScroll: true })
    })
  }

  return (
    <dialog ref={dialog} className={current && !single ? 'review-dialog review-split' : 'review-dialog'} aria-labelledby="reviews-title"
      onClose={onClose} onClick={e => { if (e.target === dialog.current) dialog.current.close() }}>
      <div className="review-window">
        <header>
          {!single && selected && (
            <button aria-label="Back to all reviews" onClick={() => choose(null)}><ArrowLeft size={20} /></button>
          )}
          <h2 id="reviews-title">{single ? 'Review details' : 'All reviews'}</h2>
          <button aria-label="Close reviews" onClick={() => dialog.current.close()}><X size={20} /></button>
        </header>
        {!single && (
          <section className="review-feed" aria-label="All reviews">
            <div tabIndex={0}>
              {reviews.map(r => (
                <ReviewCard key={reviewId(r)} review={r} onPhoto={onPhoto} inList
                  selected={r === current} onDetails={() => choose(reviewId(r))} />
              ))}
            </div>
          </section>
        )}
        {current && (
          <section ref={thread} key={selected} className="review-thread" tabIndex={0} aria-label="Selected review and replies">
            <ReviewCard review={current} onPhoto={onPhoto} />
            <h3>Replies ({replies.length})</h3>
            {replies.length ? replies.map((reply, i) => (
              <div key={i} className="review-response">
                <span className="review-avatar" aria-hidden>{reply.name[0]}</span>
                <div>
                  <strong>{reply.name}</strong>
                  {reply.seller && <BadgeCheck size={15} aria-label="Seller" />}
                  <p>{reply.text}</p>
                </div>
              </div>
            )) : <p className="text-sm text-soft">No replies yet.</p>}
          </section>
        )}
      </div>
    </dialog>
  )
}

export default function ProductReviews({ reviews, count, rating }) {
  const [sort, setSort] = useState('Recent')
  const [photo, setPhoto] = useState(null)
  const [modal, setModal] = useState(null)
  const sorted = [...reviews].sort((a, b) => {
    if (sort === 'Highest' && a.stars !== b.stars) return b.stars - a.stars
    if (sort === 'Lowest' && a.stars !== b.stars) return a.stars - b.stars
    return new Date(b.at) - new Date(a.at)
  })
  return (
    <section className="review-section" id="reviews" aria-labelledby="review-heading">
      <div className="section-heading">
        <h2 id="review-heading">Customer reviews</h2>
        <div className="review-sort" role="group" aria-label="Sort reviews">
          {['Recent', 'Highest', 'Lowest'].map(option => (
            <button key={option} aria-pressed={sort === option} onClick={() => setSort(option)}>
              {option}
            </button>
          ))}
        </div>
      </div>
      <div className="review-layout">
        <div className="review-summary">
          <strong>{rating.toFixed(1)}<small> / 5</small></strong>
          <div>
            <Rating value={Number(rating.toFixed(1))} />
            <p>{plural(count, 'rating')}</p>
          </div>
        </div>
        <div className="review-list">
          {sorted.slice(0, 3).map(r => (
            <ReviewCard key={reviewId(r)} review={r} onPhoto={setPhoto} onDetails={() => setModal({ id: reviewId(r) })} />
          ))}
        </div>
      </div>
      <button className="review-more" aria-haspopup="dialog" onClick={() => setModal({})}>
        View all reviews <ArrowUpRight size={17} />
      </button>
      {modal && <ReviewDialog reviews={sorted} initial={modal.id} onPhoto={setPhoto} onClose={() => setModal(null)} />}
      {photo && <Panel title="Customer photo" onClose={() => setPhoto(null)}>
        <img src={photo} alt="Customer review" className="max-h-[70dvh] w-full object-contain" />
      </Panel>}
    </section>
  )
}

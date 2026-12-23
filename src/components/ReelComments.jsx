import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ArrowUp, Heart, Store, X } from 'lucide-react'
import { addComment, toggleLove } from '../lib/shop'

export function Love({ reel, comment }) {
  const target = comment?.id ?? 'reel'
  const loved = !!reel.hearts[target]
  const count = ((comment ?? reel).loves || 0) + Number(loved)
  return (
    <button className="love" aria-pressed={loved}
      aria-label={'Love ' + (comment ? 'comment' : 'reel') + ', ' + count}
      onClick={() => toggleLove(reel.id, target)}>
      <Heart fill={loved ? 'currentColor' : 'none'} />
      {count}
    </button>
  )
}

export function Comments({ reel, dialog }) {
  const [draft, setDraft] = useState('')
  const [reply, setReply] = useState(null)
  const input = useRef(null)
  const list = useRef(null)
  const threads = new Map()
  for (const post of reel.comments) {
    if (post.parent) threads.get(post.parent)?.push(post)
    else threads.set(post.id, [post])
  }

  function send(e) {
    e.preventDefault()
    if (!draft.trim()) return
    addComment(reel.id, draft, reply?.id)
    setDraft('')
    setReply(null)
    input.current.focus()
    requestAnimationFrame(() => {
      const thread = reply ? list.current?.querySelector('[data-thread="' + reply.id + '"]') : list.current?.lastElementChild
      thread?.lastElementChild?.scrollIntoView({ block: 'nearest' })
    })
  }

  return createPortal(
    <dialog className="reel-comments" ref={dialog} aria-label="Comments"
      onClick={e => { if (e.target === dialog.current) dialog.current.close() }}>
      <div className="discussion">
        <header>
          <button className="sheet-handle" aria-label="Dismiss comments" onClick={() => dialog.current.close()} />
          <h2>Comments <span>{reel.comments.length}</span></h2>
          <button aria-label="Close comments" onClick={() => dialog.current.close()}><X size={20} /></button>
        </header>
        <div className="thread-list" ref={list} aria-live="polite">
          {!threads.size && <p className="m-auto text-center text-white/70">Be the first to comment.</p>}
          {[...threads].map(([id, posts]) => (
            <div key={id} data-thread={id}>
              {posts.map(post => {
                const name = post.seller ? reel.shop.name : post.name
                return (
                  <div key={post.id} className="reel-post">
                    <span className="post-avatar" aria-hidden>{post.seller ? <Store size={17} /> : name[0]}</span>
                    <div>
                      <strong>{name}</strong>
                      {post.seller && <small>Seller</small>}
                      <p>{post.text}</p>
                      <button onClick={() => {
                        setReply({ id, name })
                        input.current.focus()
                      }}>Reply</button>
                    </div>
                    <Love reel={reel} comment={post} />
                  </div>
                )
              })}
            </div>
          ))}
        </div>
        <form onSubmit={send}>
          {reply && <div>Replying to {reply.name}
            <button type="button" aria-label="Cancel reply" onClick={() => setReply(null)}><X size={16} /></button>
          </div>}
          <label>
            <input ref={input} aria-label="Add a comment" placeholder="Join the conversation…"
              maxLength={500} value={draft} onChange={e => setDraft(e.target.value)} />
            <button disabled={!draft.trim()} aria-label="Post comment"><ArrowUp size={20} /></button>
          </label>
        </form>
      </div>
    </dialog>, document.body
  )
}

import { useState } from 'react'
import { Button, Field, Panel } from './ui'
import { submitReview } from '../lib/shop'
import { shrink } from '../lib/shrink'

export default function OrderReviews({ order }) {
  const [product, setProduct] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const products = [...new Map(order.lines.map(l => [l.productId, l])).values()]
  async function post(e) {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)
    const text = data.get('text').trim()
    if (!text) return setError('Write a review first.')
    setBusy(true)
    try {
      const image = data.get('photo')
      const photo = image.size ? await shrink(image) : null
      if (!form.isConnected) return
      submitReview(order.no, { productId: product.productId, text, stars: Number(data.get('stars')), photo })
      setProduct(null)
    } catch {
      setError('Choose a valid image and try again.')
    } finally {
      setBusy(false)
    }
  }
  return (
    <section className="reward-box mt-6">
      <h2>Verified reviews</h2>
      {products.map(p => (
        <div key={p.productId} className="flex flex-wrap items-center justify-between gap-2 py-2">
          <span>{p.title}</span>
          {order.reviews?.some(r => r.productId === p.productId) ? <strong>Reviewed</strong> :
            <Button look="plain" onClick={() => { setError(''); setProduct(p) }}>Write a review</Button>}
        </div>
      ))}
      {product && <Panel title="Write a review" onClose={() => setProduct(null)}>
        <form className="grid gap-4" onSubmit={post}>
          <strong>{product.title}</strong>
          <p>Earn 5 coins for a written review or 10 with a photo, regardless of rating. Your first name, review and photo will be visible on the product page.</p>
          <fieldset>
            <legend>Rating</legend>
            <div className="flex flex-wrap gap-3">{[1,2,3,4,5].map(n => (
              <label className="flex min-h-11 items-center gap-1" key={n}><input type="radio" name="stars" value={n} required />{n}★</label>
            ))}</div>
          </fieldset>
          <Field label="Your review">{f => <textarea {...f} name="text" required rows={3} maxLength={800} />}</Field>
          <Field label="Photo (optional)">{f => <input {...f} type="file" name="photo" accept="image/*" />}</Field>
          {error && <p role="alert">{error}</p>}
          <Button type="submit" disabled={busy}>Post review</Button>
        </form>
      </Panel>}
    </section>
  )
}

import { useState, useEffect } from 'react'
import { Link } from 'react-router'
import { Clapperboard, Upload, Trash2 } from 'lucide-react'
import { Button, Field, Empty } from '../components/ui'
import Select from '../components/Select'
import { Photo } from '../components/Photo'
import { useShop, productOf, onSale, publishReel, removeReel, checkClip } from '../lib/shop'

export default function SellerReels({ store }) {
  const s = useShop()
  const products = onSale(s).filter((p) => p.store === store.id)
  const mine = s.reels.filter((r) => r.store === store.id)
  const [id, setId] = useState(products[0]?.id ?? '')
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [posted, setPosted] = useState(false)
  useEffect(() => {
    if (!file) return
    let current = true
    const url = URL.createObjectURL(file)
    checkClip(file).then(
      () => {
        if (current) setPreview(url)
      },
      (e) => {
        if (current) setError(e.message)
      },
    )
    return () => {
      current = false
      URL.revokeObjectURL(url)
    }
  }, [file])
  async function submit(e) {
    e.preventDefault()
    if (!preview || busy) return
    setBusy(true)
    setError('')
    try {
      await publishReel(id, file)
      setPosted(true)
      setFile(null)
      setPreview('')
    } catch (e) {
      setError(
        e instanceof DOMException ? 'Cannot store this reel. Check browser storage or try a smaller file.' : e.message,
      )
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">Product reels</h1>
        <Button to="/reels" look="plain">
          <Clapperboard size={18} />
          View feed
        </Button>
      </div>
      <p className="mt-3 text-soft">
        Show one product in up to 30 seconds. In this preview, videos are saved and visible only in this browser.
      </p>
      {products.length ? (
        <form className="mt-6 grid gap-6 rounded-lg bg-mist p-5 sm:grid-cols-[minmax(0,1fr)_180px]" onSubmit={submit}>
          <div className="space-y-5">
            <Field label="Product">
              {(f) => (
                <Select {...f} value={id} onChange={(e) => setId(e.target.value)} disabled={busy}>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
            <label className="flex min-h-16 cursor-pointer items-center gap-3 rounded-md border border-dashed border-soft bg-white p-3 has-focus-visible:ring-2">
              <Upload size={19} />
              <span className="truncate">{file?.name || 'Choose video'}</span>
              <input
                type="file"
                className="sr-only"
                accept="video/*"
                disabled={busy}
                onChange={(e) => {
                  const next = e.target.files[0]
                  if (!next) return
                  setPreview('')
                  setPosted(false)
                  setError('')
                  setFile(next)
                  e.target.value = ''
                }}
              />
            </label>
            <Button type="submit" disabled={busy || !id || !preview}>
              {busy ? 'Publishing…' : 'Publish reel'}
            </Button>
            {posted && (
              <p role="status">
                Reel published.{' '}
                <Link to="/reels" className="underline">
                  Watch it
                </Link>
              </p>
            )}
          </div>
          {preview ? (
            <video className="h-64 w-full rounded-md bg-ink" playsInline controls src={preview} />
          ) : (
            <div className="grid min-h-36 place-items-center rounded-md bg-rail text-soft">
              <Clapperboard size={36} />
            </div>
          )}
        </form>
      ) : (
        <Empty title="Publish a product first" action={<Button to="/seller/products/new">Add product</Button>} />
      )}
      {error && (
        <p className="mt-4 text-bad" role="alert">
          {error}
        </p>
      )}
      {mine.length > 0 && <h2 className="mt-8 mb-3 text-xl font-semibold">Your reels</h2>}
      {mine.map((r) => {
        const product = productOf(s, r.productId)
        return (
          <div key={r.id} className="flex items-center gap-3 border-b border-line py-3">
            <Photo photos={product?.photos} className="size-14" />
            <div className="flex-1">
              {product?.title}
              <p className="text-sm text-soft">
                {product?.status === 'live' ? 'Published' : 'Hidden until the product is live'}
              </p>
            </div>
            <Button
              look="plain"
              onClick={() => {
                if (window.confirm('Delete this reel?'))
                  removeReel(r.id).catch(() => setError('Could not delete this reel.'))
              }}
            >
              <Trash2 size={16} />
              Delete
            </Button>
          </div>
        )
      })}
    </>
  )
}

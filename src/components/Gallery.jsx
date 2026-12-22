import { ArrowLeft, ChevronLeft, ChevronRight, Expand, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import Showcase from './Showcase'
import { hasFrame } from './frames'
import { Photo } from './Photo'
import { SaveButton } from './Products'

export default function Gallery({ product }) {
  const navigate = useNavigate()
  const { photos, title, id } = product
  const [index, setIndex] = useState(0)
  const start = useRef(null)
  const dialog = useRef(null)
  const move = (n) => setIndex((i) => (i + n + photos.length) % photos.length)
  const slide = {
    onKeyDown(e) {
      if (!photos.length) return
      if (e.key === 'ArrowLeft') move(-1)
      if (e.key === 'ArrowRight') move(1)
    },
    onTouchStart(e) {
      start.current = e.touches[0].clientX
    },
    onTouchEnd(e) {
      const dx = e.changedTouches[0].clientX - start.current
      if (Math.abs(dx) > 48 && photos.length) move(dx < 0 ? 1 : -1)
    },
  }
  const circle = 'absolute grid size-11 place-items-center rounded-full bg-white hover:text-leaf'
  return (
    <section
      aria-label="Product photos"
      {...slide}
      className="gallery relative mx-auto w-full max-w-lg self-start lg:sticky lg:top-28 lg:flex lg:max-w-none lg:gap-4"
    >
      {photos.length > 1 && (
        <div className="hidden flex-col gap-3 lg:flex">
          {photos.map((src, i) => (
            <button
              key={src}
              aria-pressed={index === i}
              onClick={() => setIndex(i)}
              aria-label={`Photo ${i + 1}`}
              className="w-20 rounded-md p-0.5 ring-1 ring-line aria-pressed:ring-2 aria-pressed:ring-leaf"
            >
              <Photo photos={photos} index={i} className="aspect-4/5 w-full" />
            </button>
          ))}
        </div>
      )}
      <div
        className={
          'stage stage-' +
          id +
          ' ' +
          (index === 0 && hasFrame(product) ? 'isolated' : '') +
          ' relative min-w-0 flex-1 overflow-hidden rounded-lg'
        }
      >
        <button
          className="zoom-target block aspect-4/5 w-full cursor-zoom-in focus-visible:-outline-offset-4"
          aria-label="Zoom photo"
          onClick={() => dialog.current.showModal()}
        >
          <span className="zoom-image" style={{ viewTransitionName: 'product-' + id }}>
            {index === 0 ? (
              <Showcase product={product} eager className="size-full" />
            ) : (
              <Photo photos={photos} index={index} className="size-full" loading="eager" label={title} />
            )}
          </span>
          <span className={circle + ' bottom-3 right-3'}>
            <Expand size={19} />
          </span>
        </button>
        <button
          className={circle + ' top-3 left-3 md:hidden'}
          aria-label="Back"
          onClick={() => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/'))}
        >
          <ArrowLeft size={20} />
        </button>
        <SaveButton id={id} title={title} className="absolute top-3 right-3" />
        {photos.length > 1 && (
          <>
            <button
              className={circle + ' top-1/2 left-3 -translate-y-1/2 max-lg:hidden'}
              aria-label="Previous photo"
              onClick={() => move(-1)}
            >
              <ChevronLeft size={21} />
            </button>
            <button
              className={circle + ' top-1/2 right-3 -translate-y-1/2 max-lg:hidden'}
              aria-label="Next photo"
              onClick={() => move(1)}
            >
              <ChevronRight size={21} />
            </button>
            <button
              className="absolute bottom-3 left-3 min-h-11 rounded-full bg-white px-4 text-sm"
              aria-label="Next photo"
              onClick={() => move(1)}
              aria-live="polite"
            >
              {index + 1} / {photos.length}
            </button>
          </>
        )}
      </div>
      <dialog ref={dialog} aria-label="Zoomed photo" className="m-auto max-h-dvh max-w-full">
        <button
          className="sticky top-0 z-10 float-right -mb-11 grid size-11 place-items-center rounded-full bg-white"
          aria-label="Close zoom"
          onClick={() => dialog.current.close()}
        >
          <X />
        </button>
        <Photo photos={photos} index={index} className="max-w-none" label={title} />
      </dialog>
    </section>
  )
}

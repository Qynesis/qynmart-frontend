import { useId } from 'react'
import { Photo } from './Photo'

import { frames, hasFrame } from './frames'
export default function Showcase({ product, className = '', eager = false }) {
  const uid = useId()
  if (!hasFrame(product))
    return (
      <Photo photos={product.photos} label={product.title} className={className} loading={eager ? 'eager' : 'lazy'} />
    )
  const [viewBox, path] = frames[product.id]
  return (
    <svg viewBox={viewBox} className={className} role="img" aria-label={product.title}>
      <defs>
        <clipPath id={uid}>
          <path d={path} clipRule="evenodd" />
        </clipPath>
      </defs>
      <image href={product.photos[0]} width="240" height="300" clipPath={`url(#${uid})`} />
    </svg>
  )
}

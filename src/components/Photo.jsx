import { useState } from 'react'

export function Photo({ photos, index = 0, label = '', className = '', ...props }) {
  const [failed, setFailed] = useState('')
  const src = photos?.[index]
  if (!src || failed === src)
    return <span className="grid h-full place-items-center text-sm text-soft">Photo unavailable</span>
  return (
    <img
      src={src}
      width="960"
      height="1200"
      alt={label}
      loading="lazy"
      onError={() => setFailed(src)}
      className={`object-cover ${className}`}
      {...props}
    />
  )
}

import {
  BookOpen, CloudDownload, Footprints, LayoutGrid, Shirt, Sofa, TabletSmartphone, ToyBrick,
} from 'lucide-react'

function Dress({ size = 24, ...props }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M8 2v4m8-4v4M9 11 7 6q2-2 5 0 3-2 5 0l-2 5 5 9q-8 3-16 0zM9 11h6" />
    </svg>
  )
}

function Makeup({ size = 24, ...props }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <rect x="2" y="11" width="7" height="11" rx="1" />
      <path d="M3.5 11V6l4-2v7M2 15h7" />
      <path d="M15 10 13 5q-.5-3 4.5-3T22 5l-2 5zM15 10l1 10.5a1.5 1.5 0 0 0 3 0L20 10m-4.5 4h4" />
    </svg>
  )
}

const icons = {
  '': LayoutGrid, women: Dress, men: Shirt, shoes: Footprints, electronics: TabletSmartphone,
  home: Sofa, beauty: Makeup, kids: ToyBrick, 'books-sport': BookOpen,
  'digital-product': CloudDownload,
}

export default function CategoryIcon({ slug, ...props }) {
  const Icon = icons[slug] || LayoutGrid
  return <Icon aria-hidden {...props} />
}

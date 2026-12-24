import { Link, Navigate, useNavigate } from 'react-router'
import { ChevronRight, Heart, LogOut, MapPin, Package, ShoppingBag } from 'lucide-react'
import Membership from '../components/Membership'
import AddressBook from '../components/AddressBook'
import { cartCount, signOut, useShop } from '../lib/shop'

export default function ProfilePage() {
  const shop = useShop()
  const navigate = useNavigate()
  const { profile } = shop
  if (!profile) return <Navigate to="/" replace />

  const links = [
    { to: '/orders', icon: Package, label: 'My orders', count: shop.orders.filter(order => order.mine).length },
    { to: '/saved', icon: Heart, label: 'Saved products', count: shop.saved.length },
    { to: '/cart', icon: ShoppingBag, label: 'Shopping bag', count: cartCount(shop) },
  ]

  return (
    <div className="page py-5 md:py-10">

        <h1 className="mb-6 text-3xl font-semibold md:text-4xl">My profile</h1>
        <div className="grid gap-5 md:grid-cols-[2fr_3fr]">
          <section className="flex min-w-0 flex-col items-start rounded-lg profile-card p-6 text-white md:p-8">
            <span aria-hidden className="profile-avatar text-3xl font-bold">
              {profile.name[0].toUpperCase()}
            </span>
            <h2 className="mt-4 text-2xl font-semibold">{profile.name}</h2>
            <p className="mb-6 max-w-full wrap-anywhere text-white/80">{profile.email}</p>
            <div className="mt-auto flex w-full items-center gap-3 border-t border-white/20 pt-4">
              <MapPin size={20} />
              <div>
                <p className="text-sm text-white/75">Delivery location</p>
                <strong>{shop.district}</strong>
              </div>
              <a className="ml-auto py-2 text-sm font-semibold underline underline-offset-4" href="#addresses">Manage</a>
            </div>
          </section>
          <nav aria-label="Profile shortcuts" className="flex flex-col divide-y divide-line rounded-lg bg-white px-5 md:px-7">
            {links.map(({ to, icon: Icon, label, count }) => (
              <Link key={to} to={to} className="group flex flex-1 items-center gap-3 py-4 font-semibold hover:text-leaf">
                <span className="grid size-10 place-items-center rounded-full bg-mist text-leaf group-hover:bg-canvas">
                  <Icon size={20} />
                </span>
                {label}
                <span className="figures ml-auto text-sm text-soft">{count}</span>
                <ChevronRight size={18} />
              </Link>
            ))}
            <button className="flex items-center gap-3 py-4 pl-2.5 font-semibold text-soft hover:text-bad"
              onClick={() => {
                signOut()
                navigate('/', { replace: true })
              }}>
              <LogOut size={19} /> Log out
            </button>
          </nav>
        </div>
        <div className="mt-5"><Membership overview /></div>
        <AddressBook profile={profile} district={shop.district} />
    </div>
  )
}

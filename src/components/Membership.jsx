import { Crown, ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router'
import { rewards, tiers } from '../lib/rewards'
import { plural } from '../lib/format'
import { useShop } from '../lib/shop'

export default function Membership({ overview = false }) {
  const shop = useShop()
  const { completed, tier, next, balance } = rewards(shop)
  return (
    <section className="membership">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-xl font-bold"><Crown size={22} /> QynPlus</h2>
        {overview && <Link className="flex items-center gap-1 font-semibold text-leaf" to="/coins">
          {plural(balance, 'QynCoin')} <ArrowUpRight size={18} />
        </Link>}
      </div>
      <div className="mt-5 flex items-center justify-between gap-2">
        <strong className="tier-badge" data-tier={tier.title}>{shop.profile ? tier.title : 'Guest'}</strong>
        <span className="text-sm text-soft">{plural(completed, 'completed order')}</span>
      </div>
      <progress aria-label="Membership progress" max={next?.orders ?? 30} value={completed} />
      <p>{!shop.profile ? 'Join QynPlus when you sign up.' : next ? <>{plural(next.orders - completed, 'more order')} to reach <strong>{next.title}</strong></> : 'You’ve reached the highest tier.'}</p>
      <details className="mt-4 border-t border-line pt-4">
        <summary className="font-semibold text-leaf">Membership levels</summary>
        {tiers.map(level => (
          <div className="mt-3 flex flex-wrap items-baseline justify-between gap-1" key={level.title}>
            <strong>{level.title}</strong>
            <span>{level.orders ? level.orders + ' orders' : 'Registration'}</span>
            <p className="w-full text-sm text-soft">{level.perk}{level.orders > 0 && ' · Planned'}</p>
          </div>
        ))}
      </details>
    </section>
  )
}

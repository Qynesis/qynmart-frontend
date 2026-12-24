import { useState } from 'react'
import { Link, useOutletContext } from 'react-router'
import { ArrowUpRight, Camera, Copy, Gift, MessageSquareText, Users, ShoppingBag } from 'lucide-react'
import { useShop } from '../lib/shop'
import { creditLimit, rewards } from '../lib/rewards'
import { day, number, taka } from '../lib/format'
import Membership from '../components/Membership'
import { Button } from '../components/ui'

const ways = [
  [Gift, 'First completed order', 'One welcome bonus per member', 20],
  [ShoppingBag, 'Every ৳100 spent', 'After discounts, excluding delivery', 1],
  [MessageSquareText, 'Verified written review', 'Share your experience from My orders', 5],
  [Camera, 'Verified photo review', 'Instead of the written review reward', 10],
  [Users, 'Refer a friend', 'After their first completed order', 30],
]

export default function Coins() {
  const shop = useShop()
  const { login } = useOutletContext()
  const [copy, setCopy] = useState('Copy')
  const { balance, pending, entries } = rewards(shop)
  const code = shop.profile?.code
  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code)
      setCopy('Copied')
    } catch {
      setCopy('Select code to copy')
    }
  }
  return (
    <div className="page py-6">
      <div className="coin-layout">
        <section className="wallet">
          <div className="coin-mark" aria-hidden>Q</div>
          <h1 className="text-xl font-semibold">QynCoins</h1>
          {code ? (
            <>
              <p className="wallet-total">{number(balance)}</p>
              <p>Available · {taka(balance)} in discounts</p>
              <p className="mt-2 text-white/75">{number(pending)} pending</p>
              <Button className="mt-6" look="plain" to={shop.cart.length ? '/checkout' : '/search'}>
                {shop.cart.length ? 'Go to checkout' : 'Start shopping'} <ArrowUpRight size={17} />
              </Button>
            </>
          ) : (
            <>
              <h2 className="my-4 max-w-xs text-4xl font-bold">Earn coins as you shop</h2>
              <Button look="plain" onClick={login}>Log in or sign up <ArrowUpRight size={18} /></Button>
            </>
          )}
        </section>
        <Membership />
        <section className="reward-box">
          <h2>Ways to earn</h2>
          {ways.map(([Icon, title, description, amount]) => (
            <div className="reward-row" key={title}>
              <span><Icon size={20} /></span>
              <div><strong>{title}</strong><p>{description}</p></div>
              <b>+{amount}</b>
            </div>
          ))}
          <Link className="mt-3 inline-flex items-center gap-2 font-semibold text-leaf" to="/orders">My orders & reviews <ArrowUpRight size={16} /></Link>
        </section>
        <div className="grid content-start gap-5">
          {code && <section className="reward-box">
            <h2>Invite a friend</h2>
            <p>Share your code for email signup. In this demo both profiles must use this browser.</p>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-md bg-mist px-3">
              <strong className="select-all">{code}</strong>
              <Button look="quiet" size="sm" onClick={copyCode}><Copy size={16} />{copy}</Button>
            </div>
          </section>}
          <section className="reward-box">
            <h2>How coins work</h2>
            <p>1 coin saves ৳1. Apply coins at checkout for up to 5% of eligible products. We round down per category at each shop. Campaign budgets may reduce the discount.</p>
            <p>Each shop ships a separate order. Only signed-in orders count. Rewards and tier progress unlock after the longest return window in that order closes.</p>
            <p>Earn once per product per order, regardless of your rating. Cancelled and returned orders earn nothing and redeemed coins are restored.</p>
            <p>Pilot earning limit · {number(creditLimit)} coins per profile.</p>
          </section>
        </div>
      </div>
      {code && <section className="reward-box mt-5">
        <h2>Coin activity</h2>
        {!entries.length && <p>Your first delivery or referral will appear here.</p>}
        {entries.map((e,i) => (
          <div key={i} className="flex items-center justify-between gap-3 border-t border-line py-3">
            <div>
              <strong>{e.label}</strong>
              <p>{e.pending && 'Pending until '}{day(new Date(e.at))} {e.no && <Link className="underline" to={'/orders/' + e.no}>{e.no}</Link>}</p>
            </div>
            <strong className="text-leaf">{e.amount > 0 && '+'}{e.amount}</strong>
          </div>
        ))}
      </section>}
    </div>
  )
}

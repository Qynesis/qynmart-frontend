import { ArrowLeftRight, Check } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { Logo } from '../components/Layout'
import { Button, Choice, Empty, Field } from '../components/ui'
import { openStore, sellAs, storeOf, updateStore, useShop } from '../lib/shop'

const SCOPES = {
  'listings.write': 'Publish and update your products',
  'inventory.write': 'Update your stock',
  'prices.write': 'Update your prices',
  'orders.read': 'Receive your orders',
  'orders.fulfil': 'Accept and ship your orders',
  'returns.read': 'See your returns',
}

const base64url = (value) => {
  const bytes = new TextEncoder().encode(JSON.stringify(value))
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

const webAddress = (value) => {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.hostname === 'localhost' ? url : null
  } catch {
    return null
  }
}

/**
 * Where QynPOS sends a shop owner to say yes (see docs/QYNMART_INTEGRATION.md in qynpos-v2-backend). Until QynMart's
 * backend issues real codes, the code is one only a QynPOS server in test mode accepts. The backend must also check
 * `redirect_uri` against the app's registered address.
 */
export default function Authorize() {
  const s = useShop()
  const [params] = useSearchParams()
  const [choice, setChoice] = useState(params.get('mode') === 'create' || !s.sellerStore ? 'new' : 'mine')
  const [error, setError] = useState('')
  const back = webAddress(params.get('redirect_uri'))
  const state = params.get('state')
  const challenge = params.get('code_challenge')
  const scopes = (params.get('scope') ?? '').split(' ').filter((x) => SCOPES[x])
  const mine = storeOf(s, s.sellerStore)

  if (params.get('client_id') !== 'qynpos' || !back || !state || !challenge || !scopes.length) {
    return <main className="page py-10"><Logo /><Empty title="This link can't be used" text="Go back to QynPOS and press “Connect” again." action={<Button to="/">Go to QynMart</Button>} /></main>
  }

  const leave = (answer) => {
    Object.entries({ ...answer, state }).forEach(([k, v]) => back.searchParams.set(k, v))
    window.location.assign(back)
  }
  const allow = (e) => {
    e.preventDefault()
    let store = mine
    if (choice === 'new') {
      const f = Object.fromEntries(new FormData(e.currentTarget))
      if (f.name.trim().length < 2) return setError('Enter the name customers know.')
      store = { id: openStore({ name: f.name.trim(), area: f.area.trim() || 'Bangladesh', phone: '' }), name: f.name.trim() }
    }
    updateStore(store.id, { qynpos: true })
    sellAs(store.id)
    leave({ code: `sbx.${base64url({ storeId: store.id, storeName: store.name, challenge })}` })
  }

  return (
    <main className="flex min-h-dvh flex-col items-center bg-mist px-4 py-10 md:py-16">
      <div className="flex items-center gap-4"><Logo /><ArrowLeftRight className="size-5 text-soft" aria-hidden /><span className="font-semibold text-[1.7rem]">QynPOS</span></div>
      <form onSubmit={allow} noValidate className="mt-8 w-full max-w-lg rounded-lg border border-line bg-white p-6 md:p-8">
        <h1 className="font-semibold text-4xl">Let QynPOS work with your shop?</h1>
        <fieldset className="mt-6 space-y-3">
          <legend className="mb-2 font-semibold">Which shop</legend>
          {mine && <Choice name="store" value="mine" current={choice} onChange={setChoice}><span className="block font-semibold">{mine.name}</span><span className="block text-base text-soft">{mine.area}</span></Choice>}
          <Choice name="store" value="new" current={choice} onChange={setChoice}><span className="font-semibold">Open a new free shop</span></Choice>
        </fieldset>
        {choice === 'new' && (
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Shop name" error={error}>{(f) => <input {...f} name="name" onChange={() => setError('')} />}</Field>
            <Field label="Where it is">{(f) => <input {...f} name="area" placeholder="Mirpur 10, Dhaka" />}</Field>
          </div>
        )}
        <h2 className="mt-6 mb-2 font-semibold">QynPOS will be able to</h2>
        <ul className="space-y-1.5">{scopes.map((x) => <li key={x} className="flex gap-2.5"><Check className="mt-1 size-4 shrink-0 text-leaf" aria-hidden />{SCOPES[x]}</li>)}</ul>
        <p className="mt-4 text-base text-soft">It can't see your payouts or change your shop's details. You can stop this at any time in your shop's settings.</p>
        <div className="mt-6 flex flex-wrap gap-3"><Button type="submit" size="lg" className="flex-1">Allow</Button><Button size="lg" look="plain" onClick={() => leave({ error: 'access_denied' })}>Don't allow</Button></div>
        <p className="mt-4 text-base text-soft">You go back to {back.host}.</p>
      </form>
    </main>
  )
}

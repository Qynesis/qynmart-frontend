import { useEffect, useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { Button, Field, Panel } from './ui'
import { selectProfile, useShop } from '../lib/shop'

import { passwordDigest } from '../lib/demoPassword'

const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID
let googleReady

function loadGoogle() {
  if (!googleReady) {
    googleReady = new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = 'https://accounts.google.com/gsi/client'
      script.onload = resolve
      script.onerror = reject
      document.head.append(script)
    })
  }
  return googleReady
}

function GoogleAccess({ onClose }) {
  const [message, setMessage] = useState('')
  const [ready, setReady] = useState(false)
  useEffect(() => {
    if (!clientId) return
    loadGoogle().then(() => setReady(true), () => setMessage('Google sign-in could not load.'))
  }, [])

  function connect() {
    if (!clientId) return setMessage('Google sign-in isn’t configured yet. Try a local profile below.')
    setMessage('')
    const failed = () => setMessage('Google sign-in was interrupted. Please try again.')
    window.google.accounts.oauth2.initTokenClient({
      client_id: clientId,
      scope: 'openid email profile',
      error_callback: failed,
      callback: async result => {
        if (!result.access_token) return failed()
        try {
          const response = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
            headers: { Authorization: 'Bearer ' + result.access_token },
          })
          if (!response.ok) return failed()
          const { email, name } = await response.json()
          if (!email) return failed()
          selectProfile({ email, name: name || email, provider: 'google' })
          onClose()
        } catch {
          failed()
        }
      },
    }).requestAccessToken()
  }

  return (
    <>
      <Button className="w-full" look="plain" onClick={connect} disabled={!!clientId && !ready}>
        <img src="/google.svg" width="20" height="20" alt="" />
        Sign in with Google
      </Button>
      {message && <p className="mt-2 text-sm text-soft" role="status">{message}</p>}
    </>
  )
}

export default function LoginDialog({ onClose, onSuccess }) {
  const { profiles } = useShop()
  const [signup, setSignup] = useState(false)
  const [error, setError] = useState('')

  const [visible, setVisible] = useState(false)
  const [busy, setBusy] = useState(false)

  async function submit(event) {
    event.preventDefault()
    if (busy) return
    const form = event.currentTarget
    const data = new FormData(form)
    const password = data.get('password')
    setError('')
    const email = data.get('email').trim().toLowerCase()
    const name = data.get('name')?.trim()
    const existing = profiles.find(p => p.provider === 'local' && p.email === email)
    const code = data.get('referral')?.trim().toUpperCase()
    if (code && (existing || !profiles.some(p => p.code === code && p.email.toLowerCase() !== email))) {
      return setError('Use a valid referral code from another shopper on this browser.')
    }
    if (signup && !name) return setError('Enter your name.')
    if (signup && existing?.digest) return setError('This profile already exists. Please log in.')
    if (!signup && existing && !existing.digest) {
      return setError('This demo profile has no password yet. Choose Sign up to set one.')
    }
    if (!window.crypto?.subtle) return setError('Open QynMart over HTTPS or localhost to use passwords.')
    setBusy(true)
    try {
      const salt = existing?.salt ?? Array.from(crypto.getRandomValues(new Uint8Array(16)))
      const digest = await passwordDigest(password, salt)
      if (!form.isConnected) return
      if (!signup && existing?.digest !== digest) return setError('Incorrect email or password.')
      selectProfile(signup ? { email, name, provider: 'local', salt, digest, invitedBy: code } : existing)
      onSuccess()
    } catch {
      setError('Could not check your password. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Panel title={signup ? 'Sign up' : 'Log in to QynMart'} onClose={onClose}>
      <GoogleAccess onClose={onSuccess} />
      <div className="my-5 flex items-center gap-3 text-sm text-soft">
        <hr className="flex-1 border-line" />or use email<hr className="flex-1 border-line" />
      </div>
      <form onSubmit={submit} className="grid gap-4">
        {signup && <Field label="Full name">{f => <input {...f} name="name" autoComplete="name" required maxLength={80} />}</Field>}
        <Field label="Email address">{f => <input {...f} type="email" name="email" autoComplete="email" required />}</Field>
        <Field label="Password">{f => (
          <div className="relative">
            <input {...f} key={signup ? 'new' : 'current'} className={f.className + ' pr-12'}
              name="password" type={visible ? 'text' : 'password'} required
              autoComplete={signup ? 'new-password' : 'current-password'}
              minLength={signup ? 8 : undefined} placeholder={signup ? 'At least 8 characters' : undefined} />
            <button type="button" className="absolute inset-y-0 right-1 grid w-11 place-items-center text-soft hover:text-leaf"
              onClick={() => setVisible(!visible)} aria-label={visible ? 'Hide password' : 'Show password'}>
              {visible ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </div>
        )}</Field>
        {signup && <Field label="Referral code (optional)">{f => <input {...f} name="referral" autoComplete="off" />}</Field>}
        <p className="text-sm text-soft">Browser-only demo. Use a test password.</p>
        {error && <p className="text-bad" role="alert">{error}</p>}
        <Button type="submit" disabled={busy}>{busy ? 'Please wait…' : signup ? 'Create account' : 'Log in'}</Button>
      </form>
      <p className="mt-4 text-center">
        {signup ? 'Already have an account?' : 'Don’t have an account?'}{' '}
        <button className="min-h-11 font-bold text-leaf" disabled={busy} onClick={() => { setError(''); setVisible(false); setSignup(!signup) }}>
          {signup ? 'Log in' : 'Sign up'}
        </button>
      </p>
    </Panel>
  )
}

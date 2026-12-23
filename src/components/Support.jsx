import { useRef, useState } from 'react'
import { Link } from 'react-router'
import { Headphones, MessageCircle, ArrowUp, X } from 'lucide-react'
import { useShop, deliveryFee, deliveryDays } from '../lib/shop'
import { arrival, taka } from '../lib/format'

function answer(text, shop) {
  const district = shop.district
  if (/refund|return|damag|wrong|exchange/i.test(text))
    return {
      text: 'Return windows depend on the product. Open your order to see the available actions for each parcel.',
      to: '/orders',
      label: 'Find my order',
    }
  if (/track|status|where|order|cancel|late/i.test(text))
    return {
      text: 'Open your order to check its latest status. Items from different shops travel separately.',
      to: '/orders',
      label: 'View my orders',
    }
  if (/delivery|deliver|shipping|courier|fee|cost|arrive/i.test(text))
    return {
      text: `Delivery to ${district} costs ${taka(deliveryFee(district))} per shop. Estimated arrival for a new order is ${arrival(deliveryDays(district))}. Change your district in the bag or at checkout.`,
      to: '/cart',
      label: 'View bag',
    }
  if (/reel|upload|video/i.test(text))
    return {
      text: 'Sellers can publish a video up to 30 seconds long for a live product in My shop → Reels.',
      to: shop.sellerStore ? '/seller/reels' : '/sell',
      label: shop.sellerStore ? 'Manage reels' : 'Open a shop',
    }
  if (/sell|shop owner|commission/i.test(text))
    return {
      text: 'Opening a shop is free. Commission depends on the product category.',
      to: '/sell',
      label: 'See seller fees',
    }
  if (/payment|pay|cash|cod|bkash|nagad/i.test(text))
    return { text: 'Cash on delivery is available. Payments in this preview are simulated and no money is collected.' }
  return {
    text: 'I can help with tracking, delivery costs, returns, payment or selling. This automated preview cannot contact a live agent.',
  }
}

export default function Support({ dialog }) {
  const shop = useShop()
  const log = useRef(null)
  const input = useRef(null)
  const [messages, setMessages] = useState([])
  function send(text) {
    const body = text.trim()
    if (!body) return
    setMessages((previous) => [...previous, { text: body, mine: true }, answer(body, shop)])
    input.current.value = ''
    requestAnimationFrame(() => {
      if (log.current) log.current.scrollTop = log.current.scrollHeight
    })
  }
  return (
    <>
      <button
        className="support-launch"
        aria-label="Open support chat"
        aria-haspopup="dialog"
        onClick={() => {
          document.querySelector('.reel-feed video')?.pause()
          dialog.current.showModal()
        }}
      >
        <MessageCircle size={23} />
      </button>
      <dialog
        className="support-chat"
        aria-label="QynMart support"
        ref={dialog}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close()
        }}
      >
        <div className="support-body">
          <header>
            <Headphones size={24} />
            <div>
              <h2>QynMart support</h2>
              <p>Automated help</p>
            </div>
            <button aria-label="Close support" onClick={() => dialog.current.close()}>
              <X size={21} />
            </button>
          </header>
          <div role="log" aria-label="Support conversation" ref={log}>
            <p>Hi! What can I help you with?</p>
            {messages.map((m, i) => (
              <p key={i} className={m.mine ? 'outgoing' : ''}>
                {m.text}
                {m.to && (
                  <Link to={m.to} onClick={() => dialog.current.close()}>
                    {m.label}
                  </Link>
                )}
              </p>
            ))}
          </div>
          <div className="support-topics no-bar">
            {['Track order', 'Delivery cost', 'Returns', 'Payment', 'Seller reels'].map((q) => (
              <button key={q} onClick={() => send(q)}>
                {q}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              send(input.current.value)
            }}
          >
            <input
              ref={input}
              aria-label="Message support"
              maxLength={500}
              placeholder="Ask a question…"
              autoComplete="off"
            />
            <button aria-label="Send message">
              <ArrowUp size={21} />
            </button>
          </form>
        </div>
      </dialog>
    </>
  )
}

import { useState } from 'react'
import { Link } from 'react-router'
import { ArrowUp, Headset, Mail, Phone } from 'lucide-react'
import { apps, contact, policies, socials } from '../lib/footer'
import { Button, Panel } from './ui'
import Logo from './Logo'
import './footer.css'

function Channel({ item, preview, children }) {
  const content = <><img src={'/brands/' + item.icon + '.svg'} width="20" height="20" alt="" />{children}</>
  return item.url ? (
    <a href={item.url} aria-label={item.name} target="_blank" rel="noopener noreferrer">{content}</a>
  ) : (
    <button aria-label={item.name} title={item.name + ' · Coming soon'} onClick={() => preview(item.name)}>{content}</button>
  )
}

export default function Footer({ support }) {
  const [preview, setPreview] = useState('')
  return (
    <footer className="market-footer">
      <div className="page">
        <div className="footer-main">
          <div className="footer-identity">
            <Logo />
            <p>Discover local shops across Bangladesh. Get your favourites delivered to your door.</p>
            <h2>Get the QynMart app</h2>
            <div className="footer-apps">
              {apps.map(item => (
                <Channel key={item.icon} item={item} preview={setPreview}>
                  <span><small>{item.url ? 'Download on' : 'Coming soon'}</small>{item.name}</span>
                </Channel>
              ))}
            </div>
          </div>
          <nav aria-label="Shopping">
            <h2>Shop</h2>
            <Link to="/categories">All categories</Link>
            <Link to="/c/women">Women’s fashion</Link>
            <Link to="/c/men">Men’s fashion</Link>
            <Link to="/c/electronics">Electronics</Link>
            <Link to="/offers">Special offers</Link>
            <Link to="/reels">Reels</Link>
          </nav>
          <nav aria-label="Customer care">
            <h2>Customer care</h2>
            <button onClick={support}>Help centre</button>
            <Link to="/orders">Track my orders</Link>
            <Link to="/coins">QynCoins & QynPlus</Link>
            <Link to="/delivery-policy">{policies['delivery-policy']}</Link>
            <Link to="/return-refund-policy">{policies['return-refund-policy']}</Link>
          </nav>
          <nav aria-label="QynMart">
            <h2>QynMart</h2>
            <Link to="/sell">Become a seller</Link>
            <Link to="/sell#fees">Commission rates</Link>
            {['seller-policy', 'privacy-policy', 'terms-and-conditions'].map(slug => (
              <Link key={slug} to={'/' + slug}>{policies[slug]}</Link>
            ))}
            <Link to="/admin">Marketplace admin</Link>
          </nav>
          <div className="footer-connect">
            <h2>Follow us</h2>
            <div className="footer-socials">
              {socials.map(item => <Channel key={item.icon} item={item} preview={setPreview} />)}
            </div>
            <div className="footer-contact">
              <button onClick={support}><Headset size={20} /> Need help?</button>
              {/^[+\d][\d -]+$/.test(contact.phone)
                ? <a href={'tel:' + contact.phone.replace(/[ -]/g, '')}><Phone size={16} />{contact.phone}</a>
                : <span><Phone size={16} />{contact.phone}</span>}
              {contact.email.endsWith('.example')
                ? <span><Mail size={16} />{contact.email}</span>
                : <a href={'mailto:' + contact.email}><Mail size={16} />{contact.email}</a>}
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <small>© {new Date().getFullYear()} QynMart</small>
          <button aria-label="Back to top" onClick={() => window.scrollTo({ top: 0 })}><ArrowUp size={19} /></button>
        </div>
      </div>
      {preview && (
        <Panel title={preview} onClose={() => setPreview('')}>
          <p>QynMart on {preview} is coming soon. You can keep shopping here on the web.</p>
          <Button className="mt-5" onClick={() => setPreview('')}>Got it</Button>
        </Panel>
      )}
    </footer>
  )
}

import { Link, NavLink, useOutletContext } from 'react-router'
import { ArrowUpRight, Headset } from 'lucide-react'
import { policies } from '../lib/footer'
import { deliveryDays, deliveryFee } from '../lib/shop'
import { PAYMENT_FEE_BP } from '../lib/seed'
import { percent, taka } from '../lib/format'

function shipping(district) {
  const [min, max] = deliveryDays(district)
  return taka(deliveryFee(district)) + ' per shop, with an estimated delivery time of ' + min + '–' + max + ' days'
}

const content = {
  'return-refund-policy': [
    ['Check your return window', 'Each product page shows its return period. The window starts when the shop marks your parcel as delivered. For a parcel with different return periods, the order screen uses the longest period in that parcel.'],
    ['Request a return', <>Go to <Link to="/orders">My orders</Link>, open the parcel and select “Ask to return it” while the option is available. Keep the item, packaging and order number together. The shop marks the parcel as returned once it receives it.</>],
    ['Wrong or damaged items', 'If an item arrives damaged or differs from its listing, keep photos of the item and packaging. Check the product page for replacement and return shipping information. The automated help centre can guide you to your order.'],
    ['Refunds and coins', 'This preview does not collect payments or issue monetary refunds. Refund methods and processing times are not yet set. QynCoins used on a cancelled or returned parcel are restored to your balance. Returned purchases do not earn coins.'],
  ],
  'delivery-policy': [
    ['Delivery charges', <>Dhaka orders cost {shipping('Dhaka')}. Other supported districts cost {shipping('Chattogram')}. Check the estimate for your location in <Link to="/cart">your bag</Link> before ordering.</>],
    ['Separate parcels', 'Each shop packs its own parcel. If you order from two shops, you will see two delivery charges and two order numbers. The parcels may arrive on different days.'],
    ['Your address', 'Enter the recipient’s name, mobile number, district, house, road and area at checkout. You can save up to three addresses in your profile. Editing a saved address does not change an order already placed.'],
    ['Tracking and delivery', <>Use <Link to="/orders">Track my orders</Link> to check each parcel. The courier and tracking number appear when the shop provides them. For cash on delivery, check the amount on your order before paying.</>],
  ],
  'seller-policy': [
    ['Opening a shop', <>Registration and product listings are free. Provide your shop name, area and a working mobile number when you <Link to="/sell/register">register as a seller</Link>. Your shop name and location appear on your storefront.</>],
    ['Products and reels', 'Use accurate photos and descriptions. List the correct price, sizes, available stock, warranty and return period. Only use media you have permission to share. Reels must feature a live product from your shop and run for no more than 30 seconds. Beauty and health listings require approval.'],
    ['Orders and returns', 'Check stock before accepting an order. Pack the agreed items, enter the courier details and update the status when the parcel ships and arrives. Confirm returned parcels only after receiving them.'],
    ['Fees and promotions', <>Category commission and a {percent(PAYMENT_FEE_BP)} payment fee apply to sales. Check the <Link to="/sell#fees">commission calculator</Link> before pricing an item. Optional promoted placements have separate charges. Payments and seller payouts are simulated in this preview.</>],
  ],
  'privacy-policy': [
    ['Information you enter', 'This browser-based preview stores profile details, delivery addresses, purchases, saved items, searches and rewards on your device. Seller listings, reviews and uploaded reels also use browser storage. Use test details and a password you do not use elsewhere.'],
    ['How information is used', 'Your district sets delivery estimates. Checkout uses recipient and address details to create parcel records. The shop view displays the recipient’s name, phone and address. Product reviews can display your first name, rating, comment and attached photo.'],
    ['Sign-in and external services', 'Email profiles store a salted password digest in this browser. When Google sign-in is configured, it requests your name and email from Google. External websites and apps manage data under their own privacy policies.'],
    ['Your controls', 'Edit or remove saved addresses in My profile. Logging out does not erase order history or other local records. Anyone using this browser may see them. Clearing site data removes local profiles, orders and uploads from this device. There is no recovery service in this preview.'],
  ],
  'terms-and-conditions': [
    ['Using QynMart', 'QynMart is a marketplace preview for browsing shops, saving products and trying the order process. Listings and reviews include examples. Orders, payments and payouts in this preview are simulations.'],
    ['Orders and cancellations', <>Check the selected size, price, quantity, delivery charge and address before submitting an order. Each shop receives a separate order. You can cancel from <Link to="/orders">My orders</Link> before the parcel ships. After delivery, check the <Link to="/return-refund-policy">return and refund policy</Link>.</>],
    ['Reviews and uploads', 'Share only content you have permission to use. Keep reviews relevant to your purchase and avoid sharing private details in comments or photos. Review rewards do not depend on a positive rating.'],
    ['Rewards', <>QynCoins apply to eligible product purchases. See <Link to="/coins">QynCoins and QynPlus</Link> for earning rules, redemption limits and membership levels. Rewards in the preview have no cash value.</>],
  ],
}

export default function PolicyPage({ slug }) {
  const { support } = useOutletContext()
  return (
    <div className="page policy-page">
      <nav aria-label="Policies">
        <h2>Policies</h2>
        {Object.entries(policies).map(([path, title]) => (
          <NavLink key={path} to={'/' + path}>{title}<ArrowUpRight size={16} /></NavLink>
        ))}
      </nav>
      <article>
        <span>Draft · QynMart preview</span>
        <h1>{policies[slug]}</h1>
        {content[slug].map(([heading, text]) => (
          <section key={heading}><h2>{heading}</h2><p>{text}</p></section>
        ))}
        <button onClick={support}><Headset size={19} /> Open help centre</button>
      </article>
    </div>
  )
}

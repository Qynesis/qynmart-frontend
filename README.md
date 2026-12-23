# QynMart web app

The marketplace: shoppers buy from many shops, shops sell for free and pay a commission per sale, and
shops that run QynPOS keep stock, prices and orders in step from there.

React 19, Vite, Tailwind 4, React Router. JavaScript.

See the [storefront](http://localhost:5174/), [Offers](http://localhost:5174/offers) and a
[product page](http://localhost:5174/p/p12). Screenshots are in `review/`.
See [UI_REDESIGN.md](UI_REDESIGN.md) for the remaining work.

```
npm install
npm run dev      # http://localhost:5174
npm run lint
npm run build
```

## There is no backend yet

Everything is kept in the browser (localStorage, key `qynmart:2`) and starts from the example data in
`src/lib/seed.js`. Shops, products, reviews and commission rates there are invented.
"Put the example data back" at `/admin` starts over.

Simulated until the backend exists:

- payments, for orders and for paid places: no money moves
- accounts: there is no sign-in; "My shop" is whichever shop this browser opened
- `/admin` is open to anyone. The backend must limit it to QynMart staff
- orders, stock and products passing between QynMart and QynPOS

All reads and actions are in `src/lib/shop.js`. Connecting the backend means replacing the inside of that
file; commission, fees and stock must then be worked out on the server.

## Where things are

| Path | What |
| --- | --- |
| `src/pages` | Shopping pages, `/sell`, `/admin`, and `/connect/authorize` (where a shop lets QynPOS in) |
| `src/seller` | The shop's own side: orders, products, promotion, money |
| `src/components` | Product tiles, photo gallery, search suggestions, form controls and page frame |
| `src/index.css` | Colours and type |

The storefront uses DM Sans with Anek Bangla for Bengali and taka. A manually controlled feature
banner sits alongside deals and an intentionally non-scannable app QR placeholder in `Home.jsx`.
Category pills filter the first product grid. Selected seed photos use SVG clipping paths
in `src/components/frames.js` to float over the cards. Other photos keep their backgrounds.
The storefront layout and colours are in `src/storefront.css` and `src/index.css`.

## Product reels and support

At `/reels`, swipe vertically or use the arrows to browse videos. Order now opens the
linked product. The four silent demo clips use photos credited in
`public/products/CREDITS.md` for p19, p09, p01 and p08, including their second views.

Open the example shop at `/sell` and go to `/seller/reels` to publish a video of
up to 30 seconds for a live product. This preview stores the video in IndexedDB
and its reference in the local shop snapshot. Uploads stay in this browser.
The support chat uses local automated replies and links. It does not send messages to staff.
Paid places always say "Sponsored", with at most two promoted products in the default list order.
The first entry in each product's `photos` array is its cover. See the
[photo credits](public/products/CREDITS.md) for sources and licences.

## With QynPOS

In the QynPOS backend set `QYNMART_SANDBOX=true` and `QYNMART_APP_URL=http://localhost:5174`, then connect from
Sales Channels, QynMart. The contract the QynMart backend has to meet is in
`docs/QYNMART_INTEGRATION.md` of the QynPOS backend. Category ids in `seed.js` match its sandbox.

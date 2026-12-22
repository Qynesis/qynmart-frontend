# QynMart UI redesign brief

You are redesigning the interface of a working app. The flows, data and rules stay. The look, layout and
interaction change. Read this file and `README.md` before you edit anything.

## The task

The owner does not like the current UI. They asked for a UI that is:

1. **More realistic:** it should look like a real shop selling real things.
2. **Minimalistic:** few elements, few colours, a lot of calm space.
3. **Modern.**
4. **Interactive:** the page responds when people touch it.

Two earlier instructions still hold. Don't copy Govaly, Myntra or any other marketplace. Choose colours for
what they make a shopper feel and do, not as decoration.

## What QynMart is

A marketplace in Bangladesh. Many shops sell fashion, shoes, electronics, home goods, beauty, groceries,
toys and books. Selling is free and QynMart takes a commission per sale, which differs by category. Shops
that run QynPOS (a separate shop system) keep their stock and prices in step from there.

Most shoppers are on a phone, often a mid-range Android on mobile data, and most prefer to pay cash on
delivery. They need to answer four questions quickly: is the product real, is it in stock, what does it cost
with delivery, and when does it arrive?

## What to remove

These come from the current design and are the likeliest reasons it feels unreal:

- **The drawn products** (`src/components/Art.jsx`). Flat vector drawings make the shop look like a toy.
  This is the most important change.
- **The shelf**: the thick green line under products and the pale green band holding the price.
- **The heavy condensed headlines** (the `sign` utility) and the oversized home page headline.
- **The thick green rules and pale green panels** used across every page.
- **The drop-in animation** on the home page (`.settle`).

## Design direction

Photographs carry the design. The interface around them is nearly invisible.

### Photographs

- Give all 32 products in `src/lib/seed.js` a real photograph, and two to four for the products most likely
  to be opened: `p01`, `p05`, `p08`, `p09`, `p12`, `p14`, `p19`, `p31`.
- Use pictures whose licence allows commercial use, for example from Unsplash or Pexels. Download them to
  `public/products/` as WebP, about 1200 px on the long side and under 150 KB each. Don't link to other
  sites' servers, and don't take pictures from other shops or marketplaces.
- List each file with its source page and licence in `public/products/CREDITS.md`.
- The picture must match the title and colour: a handloom saree, not any dress. Avoid visible brand logos.
  If nothing fits, change the example product to suit a good photograph.
- Keep lists calm: one image ratio everywhere (4:5 suits fashion and works for the rest), the same light
  neutral background where possible, and no text on the pictures.
- Add one good photograph per category, and one per home page banner.
- If you can't download images, stop and ask the owner for them. Don't go back to drawings or grey boxes.

### Colour

Keep to one neutral family, one accent and two signal colours. A starting point, which you may improve:

| Use | Value | Why |
| --- | --- | --- |
| Page | `#ffffff` | Photographs look true on white |
| Quiet surface | `#f6f6f4` | Behind photographs and grouped fields |
| Text | `#16181a` | Strong contrast, calm |
| Secondary text | `#5f6468` | Readable on white |
| Lines | `#e6e6e3` | Seen only where needed |
| Accent | `#0b6b4f` | Green reads as safe and "go". Buying buttons, selected states and links only |
| Reduced price | `#c2321f` | Urgency. The reduced price and its percentage only |
| Low stock, pending | `#8a5a00` | Attention without alarm |

If everything is accented, nothing is. There should normally be one filled accent button in view.

### Type

- One clean sans family with normal width, in two or three weights. It must support Bangla and the ৳ sign,
  because a Bangla version will follow. Hind Siliguri, Noto Sans Bengali and Anek Bangla at normal width all
  do. Install it from `@fontsource`; don't load fonts from a CDN.
- Sentence case. Headlines around 28 to 40 px on desktop and 22 to 28 px on phones.
- Prices use tabular figures.

### Space and shape

- Use a 4 px scale, with clear gaps between sections rather than lines or boxes.
- Product tiles have no border and no shadow: the photograph, then the text.
- One small corner radius throughout. Shadows only on things that float, such as menus, sheets and toasts.

### Avoid

Gradients, glass effects, decorative blobs, emoji as icons, a carousel that moves by itself, countdown
timers, "only 2 people left" pressure, cards inside cards, and an entrance animation on every section.

## Interaction

Every movement should answer something the person did, or show what changed. Keep it between 150 and 300 ms.

| Where | What should happen |
| --- | --- |
| Product tile | Hovering shows the second photograph. A quick-add button appears; on touch it is always visible. With sizes, it opens a small size picker in place |
| Adding to the bag | The button confirms, the bag count updates, and a bag drawer slides in with the line, the subtotal and "Checkout". The shopper stays on the page |
| Search | Suggestions while typing: products with a thumbnail and price, categories and shops. Arrow keys, Enter and Escape work. Recent searches show when the field is empty |
| List to product | The photograph grows into the product page. React Router's `viewTransition` on `Link` can do this; browsers without support simply change page |
| Product photographs | Thumbnails and arrow keys on desktop, swipe with a position indicator on phones, and zoom |
| Product page on a phone | A bar with price and "Add to bag" stays at the bottom once the main button has scrolled away |
| Filters | Results update at once, with the number of results. A two-ended price slider plus typed amounts. A bottom sheet on phones |
| Saving a product | The heart fills at once. A toast offers "Undo" |
| Removing from the bag | The line collapses. A toast offers "Undo" |
| Delivery place | Chosen once, kept, and used for the fee and arrival date everywhere |
| Checkout | Errors appear when leaving a field, not while typing. The total updates as choices change |
| Order tracking | A timeline with the current step emphasised |
| Seller: products | Price and stock can be edited in the list. Photographs can be dropped in and reordered |
| Seller: earnings | "Paid to you" updates while the price is being typed |
| Loading | Placeholder shapes the size of the real content, so nothing jumps |

With `prefers-reduced-motion`, use simple fades or no movement.

## Screens

### Shopping

- **Home (`/`)**: search and categories first. Then one large photographic feature, the paid banners, reduced
  products, popular products, and a few shops. Products must be visible without scrolling on a 390 x 844
  phone. No slogan filling the screen.
- **Lists (`/c/:slug`, `/search`, `/offers`)**: photograph, title, price and rating. Two columns on phones, four
  on desktop. Filters stay in the address, as now.
- **Product (`/p/:id`)**: gallery on the left. On the right the title, price, size, quantity, both buttons, then
  delivery fee and date, cash on delivery, returns and the shop. This is the page to get perfect.
- **Shop (`/s/:id`)**: cover photograph, name, place, rating, and its products.
- **Bag, checkout, orders, tracking, saved** (`/cart`, `/checkout`, `/orders`, `/orders/:no`, `/saved`): one
  column on phones, with a summary that stays in view on desktop. The bag groups products by shop, because
  each shop sends its own parcel.
- **Categories (`/categories`)**: photographs with names.

### Selling

- **`/sell`**: explains that selling is free, with the earnings calculator as its centre, the commission table
  and the form that opens a shop.
- **`/seller/*`**: a calm work tool, denser than the shop front. "Today" starts with what needs doing. Make a
  chart only where it answers a question the seller has, such as how sales are going this month.
- **`/connect/authorize`**: where a shop owner lets QynPOS in. Plain and trustworthy: both names, which shop,
  what QynPOS may do, what it may not, and "Allow" or "Don't allow".
- **`/admin`**: commission per category, prices of paid places, and banners to approve.

## What must not change

**Routes.** Keep every path in `src/App.jsx`.

**Data layer.** All reads and changes go through `src/lib/shop.js`, because a backend will replace its inside
later. Keep the exported names and what they do. You may add functions there. Don't read or write
`localStorage` in components.

**Business rules**

- Paid products and banners always say "Sponsored", clearly. At most two paid products in a list, and only
  in the default order. `search()` already does this.
- Payment places a product higher. It never changes its rating or reviews.
- Commission comes from `earnings()`. Don't write rates into components.
- One order and one delivery fee per shop.
- Shops with `qynpos: true` have live stock. Their existing products' price and stock can't be edited here.
- Beauty and health products wait for approval before they go on sale.
- Show stock numbers, reviews and discounts only from the data. Don't invent any to add pressure.
- Keep the notes saying payments aren't connected and `/admin` has no sign-in.

**The QynPOS hand-off.** `src/pages/Authorize.jsx` is used by a real integration. Restyle it, but leave its
logic alone: the query parameters it reads, the checks on them, the `sbx.` code, and the redirect that returns
`code` and `state`.

## Code notes

- React 19, Vite 8, Tailwind 4 and React Router 8, in JavaScript. Don't convert it to TypeScript.
- Colours and type are in `src/index.css` under `@theme`. Change them there, not in components.
- `src/components/ui.jsx` has the buttons, fields, sheet and status. Redesign these first and most pages follow.
- `src/components/Shelf.jsx` has the product tile and price. Replace it and give it a name that fits.
- Products now have one optional `photo`. Change this to a `photos` list, in order, with the first as the main
  picture. Search for `photo` and `<Art` to find every use: the pages, the seller screens, the product form,
  and the banners, which only carry `kind` and `color`.
- **Raise the storage key** in `shop.js` from `qynmart:1` to `qynmart:2` when you change the example data.
  Saved data wins over `seed.js`, so otherwise the browser keeps showing the old products.
- Photographs added by sellers are shrunk and kept in the browser, which holds about 5 MB. Keep the shrinking,
  and show a message when there is no room. At present `set()` ignores that error.
- New packages: allowed when they earn their size. `motion` is reasonable for the drawer and sheets. Don't add
  a full component library.
- Delete what you no longer use, including `Art.jsx` and the `shelf`, `sign` and `settle` styles.

## Order of work

1. Collect the photographs and credits, and change the data to `photos`.
2. Set colours and type, then redesign `ui.jsx`, the product tile, header and footer.
3. Build the product page and one list. **Stop and show the owner screenshots at 390 and 1440 px.** Continue
   once they like the direction.
4. Home, bag drawer, checkout, orders.
5. Seller pages, `/sell`, `/connect/authorize`, `/admin`.
6. Go through the checks below.

This folder is not a git repository yet. Ask the owner whether to create one before you start, so the
current version can be recovered.

## Done when

- [ ] No drawn product remains, and every photograph is listed in `CREDITS.md`.
- [ ] Every page was looked at at 390, 768 and 1440 px, and none scrolls sideways.
- [ ] This works from start to finish: search, filter, choose a size, add products from two shops, check out, and
      see two orders.
- [ ] So does this: open a shop, add a product with photographs, find it in search, and promote it.
- [ ] `/connect/authorize` still returns to the address it was given, with `code` and `state`.
- [ ] Everything works with the keyboard alone, with a visible focus ring. Drawers and sheets keep focus
      inside, close with Escape, and return focus.
- [ ] Text contrast is at least 4.5:1, and touch targets are at least 44 px.
- [ ] Images have `width` and `height`, load lazily below the first screen, and have useful alt text.
- [ ] Long names, a missing photograph, sold-out products, empty lists and a ৳46,500 price all look right.
- [ ] No errors in the browser console. `npm run lint` and `npm run build` pass.
- [ ] `README.md` describes the new design.

To see the app: `npm install`, then `npm run dev`, and open http://localhost:5174. On `/sell`, "Try it with an
example shop" opens the selling side with data in it. "Put the example data back" on `/admin` starts over.

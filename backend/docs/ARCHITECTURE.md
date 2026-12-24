# QynMart architecture and product context

[Backend brief and v1 API inventory](../README.md) · Design proposal for the first production backend

[Open the six-page visual architecture guide (PDF)](QynMart-Architecture.pdf)

![QynMart clients, API, database, workers and external services](QynMart-System-Overview.png)

**Design goal.** A shopper can return on a phone, resume the same bag, place one payment for several shops and follow each parcel independently. Sellers see only their business. Staff can explain and safely correct any order, publication, payment or loyalty decision. Each change must be traceable to a person, a verified provider event or a scheduled rule.

## 1. What exists today

The React preview is local to a browser. It uses localStorage key qynmart:2, IndexedDB video clips, static demo reviews and mock support replies. The seller switcher, open admin, sample credentials, invented sales and simulated gateway are development conveniences. Treat all client state as untrusted. Never import balances, account ownership, reviews, orders, credentials, sessions or seller approvals from that snapshot.

| Frontend entry or behavior | Integration boundary |
|---|---|
| /, /categories, /c/:slug, /search, /offers, /p/:id, /s/:id | Bootstrap, home composition, search, department tree, storefront and product detail. Preserve canonical IDs and existing deep links |
| /cart, /checkout, /orders, /orders/:no | Versioned bag, quote, checkout group, individual seller orders, verified tracking, return, review and refund |
| /profile, /saved, /coins | Login modal for guests, account dashboard for members, addresses, saved items, referral history, wallet, membership, devices |
| /reels and support launcher | Product-linked vertical feed, comment drawer, love-only reactions, view counts and private chat threads |
| /sell, /sell/register, /seller/* | Published seller terms and commission estimator, merchant application, dashboard, orders, products, reels, promote, money and settings |
| /admin, /connect/authorize | Protected staff console and consent view for a registered POS integration |
| Footer documents | return-refund-policy, privacy-policy, terms-and-conditions, delivery-policy, seller-policy. Link to published version by stable slug |

If the web repository is available, inspect src/App.jsx for routes, src/lib/shop.js for transitions, src/lib/seed.js for category IDs, src/lib/rewards.js and rewards.test.js for pilot logic, src/pages/Buying.jsx, src/pages/Authorize.jsx, src/seller and src/lib/footer.js for interfaces. Extract an API client and query cache. Existing synchronous selectors cannot simply become promises. Load by route, support pending/error/empty states, invalidate after writes and re-fetch on rejected optimistic changes. Convert poisha to taka exactly once. Migrate a guest bag and saves only after revalidating SKU, eligibility and price. Clear cached private data on logout or account change.

### Preserve these product rules

- Departments are women, men, shoes, electronics, home, beauty, kids, books-sport and digital-product. Grocery is retired. Keep existing historical receipts. Beauty and health need approval. Digital Product contains ebooks, templates and software. Never activate digital checkout before entitlements and return terms are ready.
- Category IDs for sandbox interoperability: men-tshirts, men-shirts, men-panjabi, men-trousers, women-saree, women-kameez, women-tops, bags, shoes-men, shoes-women, shoes-kids, mobiles, laptops, audio, appliances, home, hardware, beauty, health, kids-clothing, toys, books, sports, ebooks, templates, software. Confirm new IDs with QynPOS.
- Search sorts popular, new, cheap, dear and rated. The live filter currently means QynPOS-connected shops. Suppress inactive shops and unpublished products. Show at most two sponsored, in-stock placements in the default non-store result, label each, deduplicate and preserve pagination. Use evidence for trending badges such as discount from regular price or completed units over a stated window.
- The bag identifies a variant by product and size today. Model a SKU even when there is only one choice. Up to three addresses, one default whenever any exist. Snapshot recipient, district, phone and full address at order time. Updating the address book never changes an existing order.
- Pilot physical shipping per store parcel is ৳70 and 1–2 days in Dhaka, ৳130 and 3–5 days in other enabled districts. Reject unsupported areas. Seller return options are 0, 3, 7, 14 or 30 days. Store per-line terms and a precise deadline. The preview uses the longest window in the parcel for reward release. Clarify unopened-item exceptions for a zero-day listing before publishing it.
- Pilot commission in basis points by ID group: clothing and bags 1000, shoes and kids-clothing 900, beauty, toys and sports 800, home 700, hardware and audio 600, books, health and digital 500, appliances 400, laptops 300, mobiles 250. Preview payment fee 200 bp, boost ৳60/day and banner ৳900/day. All are illustrative business inputs, never merchant contract facts. Configure effective versions and simulate changes before approval.

## 2. Deployment and trust boundaries

~~~mermaid
flowchart TB
  Web["Web storefront and dashboards"] --> Edge["HTTPS edge, request limits and routing"]
  Native["iOS and Android"] --> Edge
  POS["QynPOS"] --> Edge
  Gateway["SSLCommerz and couriers"] -->|callbacks| Edge
  Edge --> API["Stateless v1 API"]
  API --> IAM["Identity and policy checks"]
  IAM --> Commerce["Catalog, cart, orders and fulfillment"]
  IAM --> Finance["Payments, ledger, rewards and billing"]
  IAM --> Content["CMS, media, reels and support"]
  Commerce --> DB[("PostgreSQL, inbox and outbox")]
  Finance --> DB
  Content --> DB
  IAM --> DB
  API --> Redis[("Redis cache and rate limits")]
  Scheduler["Scheduler with lease"] --> DB
  DB --> Relay["Outbox relay"]
  Relay --> Queue[("BullMQ on Redis")]
  Queue --> Worker["Domain and integration workers"]
  Queue --> Media["Isolated media workers"]
  Worker --> DB
  Worker --> Gateway
  Worker --> POS
  Worker --> Messaging["Mail, SMS and mobile push"]
  Web -->|signed upload| Private[("Private object storage")]
  Native -->|signed upload| Private
  Private --> Media
  Media --> DB
  Media --> CDN["Approved media through CDN"]
  CDN --> Web
  CDN --> Native
~~~

Keep order, inventory, wallet and accounting commits in one relational database. This permits an atomic reservation and avoids a network transaction on the checkout path. Modules own their tables. Cross-module commands run in a shared transaction when an invariant requires it. Slow work starts from committed events. Separate cache and queue eviction policies. PostgreSQL must be sufficient to recover pending tasks after Redis loss. Scale stateless API, video workers and provider workers separately. Start search with PostgreSQL indexes and measured Bangla/English query tests. Introduce a separate index only if latency or relevance warrants it.

### Core entities

~~~mermaid
erDiagram
  USER ||--o{ SESSION : owns
  USER ||--o{ ADDRESS : keeps
  USER ||--o{ STORE_MEMBER : joins
  STORE ||--o{ STORE_MEMBER : authorizes
  STORE ||--o{ PRODUCT : sells
  PRODUCT ||--|{ SKU : offers
  SKU ||--o{ RESERVATION : reserves
  USER o|--o{ CHECKOUT : places
  CHECKOUT ||--|{ SELLER_ORDER : splits
  SELLER_ORDER ||--|{ ORDER_LINE : snapshots
  SKU ||--o{ ORDER_LINE : identifies
  ORDER_LINE ||--o{ RETURN_LINE : references
  SELLER_ORDER ||--o{ SHIPMENT : dispatches
  CHECKOUT ||--o{ PAYMENT_ALLOCATION : funds
  PAYMENT ||--o{ PAYMENT_ALLOCATION : distributes
  PAYMENT ||--o{ REFUND : reverses
  USER ||--o{ COIN_ENTRY : earns
  USER ||--o{ MEMBERSHIP_PERIOD : qualifies
  PRODUCT ||--o{ REEL : features
  REEL ||--o{ COMMENT : receives
  PRODUCT ||--o{ REVIEW : receives
  PLAN_VERSION ||--o{ SUBSCRIPTION : defines
  SUBSCRIPTION ||--o{ INVOICE : bills
~~~

This is a conceptual map. A payment allocation must also identify its seller order or invoice. A checkout with zero current gateway attempts can be valid COD. Use a billing subject table or constrained foreign keys for polymorphic owners. Never authorize a resource from an unvalidated type/id pair.

| Module | Minimum persistence and enforcement |
|---|---|
| Accounts | users, verified_contacts, identities unique(provider,subject), credentials, auth_challenges, sessions, refresh_generations, login_events, installations, consents. Unique normalized verified contact and provider subject. One active default address per user via partial unique index and user lock |
| Sellers | applications, private documents, stores, store_members unique(store,user), role_grants, payout_accounts and change requests. Enforce storeId on composite keys for child records |
| Catalog | departments, categories, products, revisions, variants, inventory, movements and holds. Unique(store,skuCode), nonnegative onHand and reserved, reserved ≤ onHand, stock source and version. Index status/category/sort/id |
| Commerce | carts, cart_items unique(cart,sku), saves unique(owner,kind,target), quotes, checkouts unique(quote), orders unique(publicNo), lines, shipments, timeline, returns, return_lines, digital_grants. Index customer/date and store/status/date |
| Billing | payment_attempts unique(provider,merchant,tranId), validated external identifiers unique per merchant, allocations, refunds unique(businessRef), journals, postings, settlement_lines, payouts, COD remittances. Balance journals by currency before posting |
| Growth | campaigns, eligibility, coupon_codes, redemption_holds, campaign_budgets, coin_rules, coin_entries, referral_edges, tier_rules, membership_periods, benefit_usage. Unique(source,action,beneficiary,ruleVersion) plus lifetime business constraints |
| Subscription | billing_owners, plan_versions, subscriptions, entitlements, invoices unique(subscription,periodStart,kind), payment links and entitlement grants unique(invoice,benefit) |
| Engagement | uploads, assets, reels, playback_events, reactions, comments, reviews unique(order,product), replies, reports, support_threads, messages unique(thread,clientMessageId), notification_deliveries |
| Governance | policy_versions unique(slug,locale,version), publication windows, acceptances, app_releases, settings_versions, immutable audit log, idempotency_records, inbox, outbox, job_runs and dead_letters |

Use generated primary keys, explicit foreign keys, check constraints, row versions and server time. Index foreign keys and work queues by state and nextAttemptAt. Treat order lines, price components, approvals, journal postings and published rules as historical records. Correct with a linked new version or reversal. Keep private details out of audit diffs and public representations.

## Persistent sessions

A customer signs in once on a laptop and once in the app. Each receives its own session family. Opening a new tab or restarting the app restores the active session silently until expiry, revocation, account suspension or a security challenge. The device list shows current and past activity. Login history is an audit feed and cannot authenticate anyone.

~~~mermaid
sequenceDiagram
  participant C as Web or native client
  participant A as Identity API
  participant D as Session store
  C->>A: Password or verified Google credential
  A->>A: Check account, rate limits and MFA
  A->>D: Create device family and first refresh digest
  A-->>C: Short access credential and persistent refresh token
  C->>A: Resume app and fetch profile
  A-->>C: 401 ACCESS_EXPIRED
  C->>A: Single refresh for this device
  A->>D: Lock family and consume active generation
  alt Current and within lifetime
    D-->>A: Rotate generation and commit
    A-->>C: New access and refresh credentials
  else Previously consumed token
    A->>D: Revoke family and record security event
    A-->>C: 401 REAUTH_REQUIRED
  end
~~~

**Proposed defaults** for customers are a 10-minute opaque access token, 30-day sliding idle timeout and 180-day absolute family lifetime. Offer a session-only browser option for shared devices. Trade durability for tighter control on privileged accounts. Use isolated staff sessions with 15-minute idle and 8-hour absolute limits, mandatory MFA and recent step-up for sensitive work. Require seller MFA for owners and finance roles. These durations need product and security approval.

1. Use established password libraries with Argon2id, tuned costs and per-password salts. Never use demo password records. Use single-use expiring challenges with attempt limits, resend cooldown and generic responses. Google verification uses Google's supported library, signature, allowed audience, issuer, expiry and nonce checks. Key identity by provider subject. Account linking requires proof of both accounts.
2. Generate opaque credentials from a secure random source, retain only keyed digests and key IDs, family ID, generation, user, issuedAt, lastSeenAt, idleExpiresAt, absoluteExpiresAt, revokedAt, reason and coarse device context. Store consumed digests until replay detection is no longer needed. Validate family, credential expiry and account state on each authenticated request. Propagate revocation to open streams and invalidate caches immediately.
3. Prefer a same-origin web deployment. Return Secure, HttpOnly, SameSite=Lax host-only cookies with explicit lifetime, no Domain, correct Path and matching clear-cookie attributes. Use __Host- prefix with Path=/ where applicable. Enforce origin checks, CSRF token and an exact CORS allowlist. Keep tokens out of localStorage, analytics and URLs. Mobile uses a system browser and registered callback with PKCE for OAuth, in-memory access token and refresh token in Keychain or Keystore-backed secure storage. Never ship a confidential client secret in an app.
4. Serialize refresh per family with a database lock and atomic consume/issue. Browser tabs coordinate via Web Locks or a single auth broker. Queue dependent requests during refresh and retry once, preserving original idempotency keys. Do not retry an ambiguous refresh blindly. On lost rotation response require sign-in if the active credential cannot be recovered. Reuse of a consumed generation revokes that family and alerts the owner. Logout revokes the current family and push bindings. Password reset, suspension and logout-all revoke all families.
5. Session list exposes device label, rough location if permitted, first and last use, current flag and revoke control. Separate login events include successful login, failed challenge, new device, revocation, reset and replay. Minimize IP retention and never use device fingerprints as proof. Enforce recent verification before exposing exports, changing contact details, adding payout destinations or granting roles.

Reference implementations should follow [OWASP session management](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html), [OAuth security best practice, particularly refresh replay](https://www.rfc-editor.org/rfc/rfc9700.html#section-4.14) and [Google backend verification](https://developers.google.com/identity/gsi/web/guides/verify-google-id-token).

## 3. Authorization and dashboards

| Actor | Allowed scope | Explicit boundary |
|---|---|---|
| Guest | Public catalog, guest bag and verified order tracking | No loyalty, private profile or general order search |
| Customer | Own addresses, orders, returns, wallet, saves, reviews, devices, subscriptions and support | Cannot set prices, post credits or mark delivery |
| Seller owner | Approved stores, team invitations, billing and payout change requests | Cannot approve own payout or change commission |
| Store catalog / fulfillment / finance staff | Assigned store and explicit capability group | No cross-store joins, document access or default access to buyer contact lists |
| Support | Assigned conversations, masked order history and approved remedies | Cannot grant roles, transfer money or read credentials |
| Trust and safety / vendor review | Assigned applications, evidence, listings, reels, comments and disputes | No direct wallet or settlement editing |
| Marketing / editor | Campaigns, banners, publishing and scoped analytics | Finance approves funding limits. Legal approver publishes legal text |
| Finance operator / approver | Refund, reconciliation, coin corrections, payout and settlement workflows | Distinct maker and checker. Approver cannot approve their own proposal |
| Platform administrator | Invite staff, configure scopes, review audit and platform health | No hidden impersonation or override of dual controls |
| Worker / partner | Narrow service identity or exact store grant | Same domain commands and invariants as interactive clients |

Enforce authorization at the API and domain boundary, including batch, event, export, thumbnail, chat and job paths. For staff operations record requestId, actor, effective scope, action, target, reason, sanitized before/after, approval chain and time. Emergency access expires automatically and requires independent review. Re-evaluate active grants after role changes.

**Dashboard read models.** Customer shows pending action, next parcel, saved products, delivery book, coins and tier. Seller shows new orders, SLA deadlines, stock risk, disputed returns, conversion, pending and settled balances. Platform shows sales, paid vs COD outstanding, cancellations, return rate, active vendors, approval queues, promotion burn, reward liability, subscription renewals, failed jobs and unresolved provider differences. Show asOf on projections. Define gross merchandise value as accepted merchandise before discounts and excluding delivery, disclose cancellations separately. Collected cash and seller payable come only from journals. Tie reports to Asia/Dhaka date boundaries and store filters.

## 4. Checkout, delivery and settlement

~~~mermaid
sequenceDiagram
  participant B as Buyer
  participant A as API
  participant D as PostgreSQL
  participant W as Worker
  participant G as SSLCommerz
  participant S as Seller
  B->>A: Request quote
  A-->>B: Price snapshot and expiration by parcel
  B->>A: Consume quote with idempotency key
  A->>D: Lock and reserve stock, coupon, coins and budgets
  A->>D: Commit checkout, seller orders and outbox
  alt Cash on delivery
    A-->>B: Seller orders and COD due per parcel
    W-->>S: New order ready to accept
  else Online
    B->>A: Request payment attempt
    A->>D: Persist unique transaction and initiation task
    W->>G: Start hosted payment
    G-->>W: GatewayPageURL
    W->>D: Save redirect and pending state
    B->>A: Poll payment
    A-->>B: Hosted redirect
    B->>G: Pay on hosted page
    G->>A: IPN or browser return
    A->>D: Save inbox event
    W->>G: Validate transaction independently
    G-->>W: Verified amount, IDs, risk and status
    W->>D: Commit payment, allocations, stock and events once
    W-->>S: New order after clearance
    B->>A: Fetch confirmed status
  end
~~~

### Reservation protocol

1. Build a quote from live catalog, SKU stock, serviceability, address, promotion eligibility, tier, wallet and method. Snapshot rule IDs, version, expiry and the ordered result. Use a proposed 10-minute quote expiry. Quoting alone holds nothing.
2. On checkout, lock cart and quote, verify ownership and expiry, compare price/availability versions, aggregate duplicate SKUs and lock inventory in sorted ID order. Lock coupon, wallet and budget rows in a consistent global order. Use conditional updates, constraints and bounded retries for serialization failures. A stale total requires explicit acceptance of a new quote.
3. Within one transaction insert one group, one seller order per store, line snapshots, fulfillment groups and financial allocations, holds, idempotency result and outbox. Clear only consumed cart lines. Never wait on an external system while holding stock locks. Preserve checkout recovery after client disconnect.
4. For online checkout default to a 15-minute payment reservation with a reconciliation check before release. Reserve reduces available stock. Commit decrements onHand and reserved together. COD commits at placement after phone and risk checks. On expiry release each hold once. Only allow a fresh payment attempt after reconciling the prior one. Never permit two successful allocations for the same obligation.
5. A paid digital SKU requires an authenticated customer. Split digital from physical fulfillment, charge no shipping on digital, disable COD for mixed/digital checkout and grant access once payment is cleared. Audit private downloads, respect license limits, and revoke future access upon eligible refund. Keep seller license keys encrypted. Stock may represent a finite entitlement pool.
6. Seller queue uses new → accepted → shipped → delivered. Cancellation before dispatch needs a reason. Reject impossible transitions with 409 INVALID_TRANSITION. For online orders, hide awaiting_payment and risk_hold from fulfillment. A verified courier event or audited operations correction sets deliveredAt. Seller actions cannot manufacture reward eligibility. Failed delivery and return-to-origin have separate tracking and inspection paths.
7. For returns retain the delivered history. Open a case requested → authorized or rejected → in_transit → inspected → approved or disputed → refunded/closed. Prevent over-return by locking line quantities. Freeze affected rewards and payout while open. Restore inventory only after cancellation of an unshipped commitment or inspection of resalable units. Match the UI return_requested and returned states through a projection. Partial returns keep remaining lines intact.

### Worked incident from the README

Two Dhaka stores share one ৳1,480 capture. First parcel costs ৳1,000 less ৳100 coupon and 45 coins plus ৳70 shipping = ৳925. Second costs ৳500 less 15 coins plus ৳70 shipping = ৳555. The first seller rejects before shipping.

- Record a cancellation and create a refund for exactly 92500 poisha against the validated original payment. The second parcel stays paid. Restore the first SKU commitment once, return 45 coins, free the first funding allocation and reverse the coupon budget as policy allows. Preserve the other 15 coins spent. Coupon reuse is a separate explicit policy.
- If the gateway times out, show refund pending. Query by the provider reference and escalate unresolved attempts. When confirmed, the group is partially refunded with ৳555 retained. Never deduct the second seller's share. Repeated callbacks cannot re-credit the wallet.
- If payment succeeds after all holds expired, record the cash receipt in suspense, block dispatch and open a recovery case. Reacquire all obligations atomically only if still valid and authorized. Otherwise issue a tracked refund. A second distinct capture creates an overpayment case even if an earlier one succeeded.

### SSLCommerz adapter

Use hosted checkout and BDT for v1. Keep provider credentials exclusively server-side. Treat bKash, Nagad and card as customer preferences only when enabled for the merchant. Do not promise direct wallet debits. Never collect card numbers, CVV, wallet PINs or payment OTPs. Test via the [official sandbox integration guide](https://sandbox.sslcommerz.com/docs) and confirm production settings with the merchant account.

| Operation | Provider contract to implement |
|---|---|
| Initiate | Server form POST /gwprocess/v4/api.php on sandbox.sslcommerz.com or securepay.sslcommerz.com over HTTPS. Unique tran_id up to 30 characters per attempt, store credentials, exact two-decimal amount, BDT, merchant-approved product, buyer and shipping fields, success_url, fail_url, cancel_url and ipn_url. Persist session reference, allowlist HTTPS GatewayPageURL |
| Receive | Follow [IPN fields](https://sandbox.sslcommerz.com/doc/v4/ipn.html). Limit size, accept provider form encoding, validate provider signature per contract, persist deduplicated receipt before acknowledgement. Route browser returns to a fixed status page. Neither browser parameters nor IPN alone authorize shipment |
| Validate | [Order validation](https://sandbox.sslcommerz.com/doc/v4/order-validation.html) via /validator/api/validationserverAPI.php with val_id and server credentials. Require VALID or VALIDATED, merchant binding, matching tran_id, gross BDT amount, currency and unique bank_tran_id. Repeated validation is not additional revenue. Compare gross amount, not net settlement. Hold high-risk or inconsistent results for review |
| Recover | [Order query](https://sandbox.sslcommerz.com/doc/v4/order-query.html) by tran_id or session key, then validate matching success records. Resolve missing IPN, duplicate attempts and network ambiguity. Failure, cancellation or expiration signals cannot downgrade a validated receipt |
| Refund | Use the [merchant refund and status operations](https://sandbox.sslcommerz.com/docs) with original bank_tran_id, authorized amount, reason and merchant reference. Save refund_ref_id, poll status until confirmed or escalated. Verify refund access, production IP allowlisting and partial-refund support before activation |

Persist inbound evidence encrypted with restricted retention. Deduplicate notifications by provider, merchant, transaction, validation reference and event status. Deduplicate financial effects independently by verified external payment ID and internal obligation. Unrecognized callbacks go to quarantine. Do not follow user-supplied redirect URLs. Enforce TLS validation and redact query strings, request bodies, headers and traces containing credentials. Provider query APIs may place secrets in the URL. Keep payment provider latency outside the customer's order transaction.

### Accounting

Maintain append-only double-entry BDT journals. Each journal balances before commit. Separate merchandise, shipping, platform promotion expense, seller discount, processor fee, commission, clearing, COD receivable, customer refund liability and vendor payable. Link every posting to seller order, source action and rule snapshot. Keep the integer coin ledger separate from BDT and link it by redemption ID.

Example for the ৳1,480 receipt before fees, assuming platform funding: debit processor clearing ৳1,480 and promotion expense ৳160, credit merchandise suspense ৳1,500 and delivery clearing ৳140. Reclassify eligible merchandise to seller payable and commission upon recognition. Record actual payment processing cost separately from any seller-facing fee. Reverse the exact captured allocations on cancellation. Have finance approve recognition timing, tax treatment and the chart of accounts before production.

Calculate commission on the agreed basis per line using integer basis points, deterministic half-up rounding and stable largest-remainder allocation for shared discounts. Never recalculate past fees from current settings. Proposed basis is merchandise after seller-funded discounts, excluding shipping and platform subsidies. Available payout equals matured seller payable less holds, refunds, approved deductions and previously scheduled payouts. Unique settlement lines prevent double inclusion. Pay only verified accounts after the return window, collection and disputes clear. A post-payout refund creates a seller receivable or reserve claim according to agreement.

For COD, a delivery event records fulfillment. Match collection proof and courier remittance separately by parcel and batch. Treat shortages as reconciliation cases. A COD return goes through a verified disbursement workflow, never the card refund API. Reconcile gateway captures, refunds, courier receipts, fees and bank deposits daily by currency, merchant, amount and external reference. Alert on unmatched entries and prevent affected payouts.

## 5. Growth, subscriptions and publishing

### Campaigns, QynCoins and QynPlus

Keep seller-funded, shared and platform-funded amounts separate. Configure validity, audience, SKU/store/category, minimum spend, per-user quota, new-customer rule, maximum amount, stacking group, total budget and timezone. Recommended v1 order is effective sale price → compatible automatic offer → one coupon → coins on remaining eligible merchandise → delivery benefit. Allocate discounts proportionally and never below zero. A coupon claim does not consume budget until checkout. On conflict quote again. Persist each hold, capture, expiry or reversal exactly once.

| Pilot rule | Release and deduplication |
|---|---|
| First completed seller order | 20 coins once per beneficiary across all stores |
| Merchandise spend | 1 coin per full ৳100 after discounts and coins, excluding delivery, per eligible seller order |
| Verified review | 5 written or 10 with photo, never both. One award per order/product. Require delivered purchase and moderation. Disclose incentive regardless of rating |
| Successful referral | 30 to inviter once after invited customer first qualifies. Bind code at registration, block self-referrals, cycles and duplicate beneficiaries, review suspicious clusters |
| Redemption | 1 coin = ৳1. Cap at floor(eligiblePoisha / 2000) whole coins per store/category bucket, remaining budget and available balance. Allocate in stable order across stores |
| Credit ceiling | Pilot lifetime positive earnings limit 1,000 coins per user. Restoring a spent coin is not new earnings. Define adjustment and reversal effects explicitly |

At delivery schedule eligibility at deliveredAt plus snapshotted return window. Evaluate later review awards at the later of eligibility and review approval. On open dispute defer evaluation. On closure recompute only eligible retained spend, and require cleared payment or confirmed COD collection. Write one immutable award per business event in the same transaction as the wallet projection. Track pending, available, held, redeemed and reversed amounts. Never mutate a balance directly. Prevent concurrent redemption and make budget limits explicit before enabling campaigns. If late reversal exceeds available coins, freeze further spend and resolve against future credits per published rules.

**Earned membership.** Member at registration, Silver at 5 completed seller orders, Gold at 15 and Platinum at 30. Pilot perks are standard rewards, bonus coins, selected shipping discounts, then priority help and early campaigns. Configure amount, quota and funding for each before display. Show current level, completed count, next threshold and remaining orders. Preserve the preview's seller-order basis, which can advance a multi-store buyer faster. Product must approve this before launch. Full returns disqualify the order. Audit adjustments and tier transitions. Never charge for these tiers by default.

**Paid subscriptions.** Preserve the free seller path. Proposed optional store plans can unlock listing quotas, promotion credits or reports. Customer plans stay feature-flagged separately. Draft → published → retired plan versions retain historical pricing. Subscription states are pending, trialing, active, past_due, grace, expired and cancelled. Invoice success grants benefits once for the paid period. Default renewal is a reminder plus a new hosted payment. Only add automatic collection after written provider support, consent, revocation and failure handling are verified. Do not assume recurring billing is enabled.

Example: a store cancels on day 12 of a prepaid month. Save cancelAtPeriodEnd and suppress future invoices. Keep benefits until paidThrough, then downgrade to free without deleting existing products or blocking open orders. Enforce new limits on future creations. Default plan changes apply at renewal, with no implicit proration. A missed payment prompts a reminder, optional configured grace and eventual expiry. A duplicate invoice event cannot extend the term twice.

### Publishing, media and communication

- A marketer drafts a hero banner with locale, device, priority, slot, dates, accessible description, approved media and internal destination. Preview by device and audience. Resolve overlapping slots deterministically. Paid seller creatives need both approval and cleared invoice. On publish invalidate home cache. If a product goes offline, skip its placement and display the next eligible fallback. Archive revisions and metrics.
- Policies move from draft to reviewer approval to scheduled publication. Sanitize content, validate links, prevent overlapping effective versions per locale, record acceptances by actor and exact version. Rollback republishes a prior body as a new revision. Retain the version governing each order and seller agreement. Configure contact, social, QR and app URLs independently. Hide placeholders until approved. Legal text requires local review.
- Upload to quarantine with short scoped credentials. Verify actual bytes, dimensions, file signature, duration, owner and quota. Scan, strip sensitive metadata, decode in a resource-limited sandbox and publish only approved derivatives. Reject reels over 30 seconds, invalid duration or foreign/unavailable product. Generate poster and mobile playback variants. Remove public delivery on takedown. Keep identity evidence and digital purchases private.
- Reels link Order now to /p/:id. Count one qualified view per playback session using a configurable threshold and deduplicated event. Separate product/reel saves from hearts. Include visible reply totals. Hide moderation targets from public feeds and rebuild counters on drift. Product review list and reply panel use independent cursors. A user can switch threads without resetting the list.
- Persist support messages before emitting events. Route to assigned staff with priority, ownership checks, escalation and clear operating hours. Keep internal notes private. Deduplicate clientMessageId on retries. Send email, SMS and push through channel-specific queues. Respect consent, quiet hours, opt-out and failed-device suppression. Do not promise around-the-clock staffing until operationally supported.

## 6. QynPOS and external integrations

Existing web consent starts at /connect/authorize with client_id=qynpos, redirect_uri, state, code_challenge and requested scope. The current browser-generated sandbox code has no production authority. Obtain **docs/QYNMART_INTEGRATION.md from qynpos-v2-backend** before implementing the adapter. The proposed partner routes in the README are placeholders until the actual token, payload, signing, event and error contracts are compared. Keep an adapter mapping and contract fixtures.

Register exact redirect URIs, require owner consent for one store, PKCE S256 and short, single-use authorization codes bound to client, callback, grant, store and challenge. Authenticate confidential clients at token exchange. Support revocation and scoped tokens. Consent scopes from the preview are listings.write, inventory.write, prices.write, orders.read, orders.fulfil and returns.read. Reject unknown scopes. Partner credentials never grant staff or general customer API access.

For each synced SKU designate one stock authority. Store external product, SKU, store, revision and last applied event ID. Ignore older revisions. Detect gaps and request resync. Do not overwrite marketplace reservations with incoming absolute numbers. Agree whether stock snapshots already include acknowledged orders before subtracting local obligations. If the POS cannot reserve synchronously, require a bounded marketplace stock allocation and stop sales when stale. Never guarantee last-unit availability across both systems without an agreed reservation protocol.

Publish signed order and return events with eventId, store, sequence, timestamp and version. Verify signatures with established provider libraries and enforce replay windows. Retry with the original ID. Use a cursor for missed changes. Accepting in QynPOS and the seller dashboard concurrently must resolve to one accepted event. Record source and reject conflicting state changes. On disconnect disable grants, halt outbound traffic, retain history and require inventory handoff before accepting manual changes.

## 7. Background work and recovery

Every domain change and its outbox event commit together. Consumers assume at-least-once delivery. Use eventId, type, schemaVersion, occurredAt, aggregateId, aggregateVersion, storeId where applicable, correlationId and a minimal payload. Do not include credentials or customer address data. An event such as order.delivered.v1 references an order and revision. Workers load current authorized details and check eligibility again.

| Queue / cadence, proposed | Job and safe retry identity |
|---|---|
| Outbox relay continuously, recovery each minute | Lease rows with SKIP LOCKED, publish committed events, mark dispatched after acknowledgement. Reclaim expired leases. Consumer receipt unique(consumer,eventId) |
| Gateway high priority, immediate | Initialize attempt, validate IPN, risk screening, refund initiation and query. Keys are attemptId, verified external ID and refundId. Resolve unknown provider outcomes before sending again |
| Reservation sweep each minute | Reconcile unpaid obligations, expire stale holds, release stock, coupon and wallet once per reservation. Hold uncertain captures for bounded review with alerts |
| Order and fulfillment on event | Send new seller order, queue courier requests, track delayed shipments, deliver digital grant, schedule returns and settlement. Key by shipment, line or case version |
| Loyalty every 5 minutes and on status change | Release due awards, recheck return and collection, process referral, recalculate tier and reverse invalid credits using business source keys |
| Billing hourly | Issue renewal reminders and invoices, enforce grace, expire benefits, start or end ads and policy versions. Unique owner, period and operation |
| Media isolated on upload | Inspect, transcode, moderate and publish by asset revision. Limit memory, CPU, time and output. Daily orphan sweep for abandoned uploads |
| Messaging on event | Transactional receipts, support updates, push fan-out and permitted reminders. Unique recipient, channel, template and event. Retry only transient failures |
| Catalog and partner on event | Update search, invalidate caches, update trending aggregates, relay POS changes, account for version gaps. Periodically rebuild projections |
| Finance daily plus on demand | Reconcile gateway, refunds, bank and COD imports, create provisional settlements. Unique provider, business date and external row. Never auto-approve an exception |
| Maintenance daily | Apply approved retention rules, purge expired challenges and exports, check backups, process privacy requests and verify wallet/journal reconciliation |

Implement scheduler leases with a unique(jobName,scheduledFor) occurrence and catch-up scans after downtime. Store due times in PostgreSQL, not exclusively delayed Redis jobs. For local DB effects write receipt and mutation in one transaction. For external effects persist intent first, send with stable provider reference and record result. If a worker dies after the provider accepts, query existing state before retry. Persist completion state so a Redis rebuild can requeue missing work without repeating side effects.

Suggested retry policy is exponential backoff with jitter, five attempts, then dead-letter with sanitized diagnostic, original event ID and operator alert. Respect provider retry windows and Retry-After. Permanent rejection goes straight to review. A replay requires permission, reason and the same business key. Never apply generic retry to unknown payment, refund or transfer outcomes.

## 8. Production readiness

**Deployment.** Separate dev, sandbox, staging and live databases, buckets, keys and queues. Terminate HTTPS at a managed edge, restrict internal network paths, run least-privilege containers, verify dependencies and scan secrets in CI. Apply expand → backfill → contract migrations across compatible releases. Deploy readers before writers for new event versions. Drain workers gracefully. Roll back application versions while preserving accepted payments and events. Keep kill switches for online initiation, payouts, campaigns, uploads and new POS sync. Keep callbacks, status and recovery available during a freeze.

**Privacy.** Classify contacts, identity evidence, addresses, payout destinations, IP and device records as restricted. Encrypt in transit and at rest, use managed keys for sensitive fields, redact logs and require a stated purpose for privileged reads. Keep signed links short-lived. Before launch approve retention by data class, legal holds, export format and deletion handling. On deletion revoke sessions, disconnect partners as appropriate, anonymize eligible records and retain only justified accounting obligations. Keep backups access-controlled and rehearse restoration.

**Service objectives to test.** Starting targets are 99.9% monthly API availability, p95 reads below 300 ms and checkout database work below 800 ms at agreed peak load, excluding gateway and media latency. Record endpoint latency, errors, queue age, stale stock, open holds, payment validation lag, payout disputes, reward drift, refresh failures and media failures. Correlate requestId → checkout → order → payment → outbox → job in restricted traces. Avoid customer identifiers as metric labels. Page on financial imbalance, duplicate capture, paid order without allocation or lost callback processing. Set production thresholds from measured traffic.

**Incident practice**

| Symptom | First response and verification |
|---|---|
| Buyer charged, UI pending | Locate merchant transaction, query provider, validate once, inspect allocation and outbox. Block second payment. Route unresolved funds to finance |
| Queue outage | Keep durable receipts, disable affected initiation if lag crosses safety limit, rebuild from database, drain priority queues, reconcile pending operations |
| Inventory mismatch | Pause SKU, compare source revision, commitments, holds and returns. Post audited correction and verify available stock before reactivation |
| Suspicious account activity | Revoke affected sessions, require verification, notify owner, inspect changes and hold sensitive transfers pending review |
| Database recovery | Proposed RPO 5 minutes and RTO 60 minutes. Use encrypted point-in-time recovery in isolation, compare provider activity since backup, reconcile external effects before resuming workers. Practice quarterly |

### Automated acceptance scenarios

1. Two sessions race for the final SKU and final coupon. Exactly one commits. No negative stock, leaked reservation or additional seller order. A fourth address also fails under concurrent creation.
2. Refresh once across multiple tabs, revoke one device, then reset password. All old credentials fail after reset. An expired access token cannot revive a suspended family. Staff sessions cannot be established by a customer token.
3. A seller guesses another seller's order, asset, report, payout or event cursor. Each read/write is denied without accidental disclosure. A staff user cannot approve their own adjustment.
4. Test duplicate, reordered and absent IPN, browser success without validation, wrong amount, risk hold, cancellation followed by late capture, two successful attempts and ambiguous refund. Assert one normal allocation and balanced postings. Re-run the README arithmetic fixture.
5. Complete COD, collect, match remittance, partially return, dispute and inspect. A duplicate courier message cannot restock twice. A payout cannot include a held line.
6. Test first-order, referral and photo review arriving together. Check exact return deadline, spend rounding, cap, reversed redemption, 4→5, 14→15 and 29→30 thresholds, duplicate jobs and delayed returns.
7. Reject a 31-second reel and cross-store upload. Hide an offline product and its reel. Load independent reply cursors, remove a saved item and reconnect support with no duplicate messages.
8. Schedule a replacement banner and legal revision across midnight in Dhaka. Verify previous acceptance history, cache invalidation and rollback. Simulate a cancelled paid plan and repeated renewal notice without duplicate invoice or grant.
9. Kill workers after database commit, after queue publish and after external acceptance. Rebuild Redis, replay safely, reconcile ledgers and verify oldest supported app can still read its orders.

### Decisions needed before live rollout

| Owner | Confirm before enabling |
|---|---|
| Product and finance | Commission, tax, settlement delay, coupon stacking, seller-order vs checkout membership count, tier benefits, budgets, cancellation rules and subscription pricing |
| Merchant operations | SSLCommerz merchant provisioning, payment channels, production hosts, refunds, split accounting, settlement reports and any future recurring arrangement |
| Logistics and support | Courier contracts, evidence of delivery, return windows, digital refund exceptions, COD remittance and staffed support hours |
| Security and legal | Identity verification, MFA and duration defaults, staff controls, privacy retention, policy language, regulatory review and incident obligations |
| Engineering | Hosting region, forecast peak, backup objectives, QynPOS partner contract, notification providers, mobile app IDs, Google audiences and supported client window |

Keep unconfirmed settings visible in development fixtures and disabled in production. The first production release needs signed-off operating rules, tested provider credentials and a named owner for every financial exception queue.

# QynMart backend
**Implementation brief and HTTP API contract · v1 · Bangladesh · BDT**

Start here if you are building the backend in a new repository. Read [Architecture, data and operating scenarios](docs/ARCHITECTURE.md) before creating migrations. Copy this directory as a unit. Both documents stand alone without the React source. They describe a proposed build. There is no running backend, merchant account, client secret or working server command in this handoff.

## Instructions for the implementing agent

Build a versioned marketplace API for the existing React web client and future iOS and Android clients. Deliver the same capabilities to the platform console, store dashboard and shopper dashboard through separate authorization policies. Keep one identity per person with multiple store memberships. A vendor operates a store. A buyer pays once even when several stores ship independently.

1. Initialize the repository, write an architecture decision record for any departure from these defaults, configure CI and write the first OpenAPI contract. Keep the two documents as living acceptance criteria.
2. Build the milestones in order below. Deliver working vertical slices including migrations, policy checks, audit events, tests and observable failure paths. Use real PostgreSQL in integration tests. Ship generated TypeScript client types and a Postman or Bruno collection with each slice.
3. Keep demo and live configurations isolated. Use deterministic fake adapters for local payment, SMS, mail, shipping and storage events. Prove the real SSLCommerz sandbox path before enabling online checkout. Never fabricate successful provider responses outside tests or explicit local mode.
4. After each milestone publish the migration and rollback procedure, updated OpenAPI, commands actually run, test results and remaining risks. Keep frontend integration separate from the backend implementation. Expose server capabilities so the UI can disable unfinished actions.

### Proposed runtime and repository

Use a modular TypeScript monolith with NestJS on Node LTS, PostgreSQL and Prisma migrations, Redis with BullMQ, S3-compatible storage, CDN, OpenTelemetry and structured logs. Pin supported versions in the new project's lockfile and container images. Use explicit SQL in migrations for constraints and transactions the ORM cannot express. One release artifact can run three processes. Keep media processing in a restricted worker pool.

~~~text
apps/api            HTTP, auth guards, DTO validation, OpenAPI, SSE
apps/worker         outbox relay, queue consumers, provider integrations
apps/scheduler      leased periodic jobs and recovery scans
packages/domain     module-owned commands, policies, events and state machines
packages/db         schema, migrations, transaction helpers and dev fixtures
packages/adapters   SSLCommerz, courier, QynPOS, object storage, email, SMS, push
packages/contracts  OpenAPI, event schemas, generated client
tests               integration, concurrency, contract, end-to-end and load
infra               Compose, deployment manifests, dashboards and runbooks
~~~

**Local developer experience to implement.** Support a clean checkout on Windows, macOS and Linux. Include a safe .env.example with validation and no usable credentials. Provide these target commands as npm scripts or Compose services. They are acceptance criteria for the future repo.

~~~sh
npm ci
docker compose up -d postgres redis minio mailpit
npm run db:migrate
npm run db:seed:dev
npm run dev          # API :4000, worker and scheduler together
npm run openapi
npm run lint
npm test
npm run test:integration
npm run test:e2e
npm run build
~~~

Seed two stores, a seller with access to only one, two buyers, a support agent, an approver, a finance operator, a split cart, a low-stock variant, a delivered order, a pending return and a moderated reel. Bootstrap the first administrator by an audited, one-use CLI invitation with MFA enrollment. No HTTP demo reset, public admin signup or static admin password.

| Configuration group | Required inputs |
|---|---|
| Process | NODE_ENV, PORT, PUBLIC_API_URL, WEB_ORIGIN, ADMIN_ORIGIN, allowed mobile redirect URIs, TRUSTED_PROXY_CIDRS, LOG_LEVEL, OTEL_EXPORTER_OTLP_ENDPOINT |
| State | DATABASE_URL, migration-only database credential, REDIS_URL, storage endpoint, region, private bucket, public derivative bucket, CDN origin |
| Identity | token key references and rotation IDs, secret manager / KMS reference, Google client IDs per platform, mail and OTP adapter settings, session durations |
| Commerce | PAYMENT_MODE=fake/sandbox/live, SSLC_STORE_ID, SSLC_STORE_PASSWORD, callback base, courier credentials, approved return URLs, QynPOS client registration and webhook keys |
| Operations | queue namespace, media limits, push credentials, alert destinations, feature flags, retention and backup settings |

Use separate secrets per environment and adapter. Reject fake providers, non-HTTPS public origins, wildcard credentialed CORS and sandbox keys on production startup. Keep credentials out of client bundles, database seed files, query logs and traces. For local web development proxy /api through Vite on localhost:5174. Use a dedicated public HTTPS sandbox callback endpoint for gateway testing.

## Wire contract

All routes below are relative to **/api/v1** unless specified. Route templates use {id}. Each listed verb is one operation. Commas between verbs sharing a path mean each verb is supported. Prefixes in headings compose with the paths underneath. Use OpenAPI 3.1 with an operationId, authentication scheme, required fields, examples, error cases and least-privilege response schema per operation. Reject unknown write properties. Never serialize database models directly.

- JSON UTF-8, camelCase, opaque IDs, UTC ISO 8601 timestamps, Asia/Dhaka business calendar and BDT integer **poisha**. Thus ৳1,690 = 169000. Percentages use basis points. Coins and quantities are integers. Use exact decimal conversion only at provider and display boundaries. Store normalized Bangladesh numbers in E.164. Support en and bn content with explicit fallback.
- Read one returns 200 {data,requestId}. Lists return 200 {data:[...],page:{nextCursor,hasMore},requestId}. Default limit 20, maximum 100. Use opaque query-bound cursors with stable sort and ID tie-breaker. Creates return 201 and Location, asynchronous work 202 with a status resource, successful empty deletes 204. Send private responses with Cache-Control: no-store. Use ETag and If-Match on editable resources, 428 if required but absent and 412 on stale writes.
- Return application/problem+json with type, title, status, code, detail, requestId and optional fieldErrors. Use 400 malformed, 401 expired or absent session, 403 denied, 404 missing or foreign private object, 409 business conflict, 413 oversized, 422 invalid data, 429 with Retry-After, 503 unavailable. Never include credentials, provider payloads or stack traces.
- Require Idempotency-Key on POST business commands, especially checkout, payment, return, review, media completion, award, subscription, moderation and payout. Bind to principal or guest session, store, operation, target and body fingerprint. Same request replays the original result, changed input gives 409 KEY_REUSED, concurrent attempt gives 409 IN_PROGRESS with retry delay. Persist result with the mutation, retain at least 24h. Permanent business keys protect money beyond that window. Provider callbacks, credentials and token exchanges use their own replay controls. PUT and DELETE express the desired state.
- Authenticate browser sessions through secure cookies, mobile through bearer tokens. See [session lifecycle](docs/ARCHITECTURE.md#persistent-sessions). Require CSRF protection on cookie writes including login, logout and refresh. Rate-limit by operation, actor, IP and destination. Apply strict limits to credentials, tracking, OTP, posting, uploads and checkout.
- Web and native share v1. Send X-Client-Platform (web, ios, android), X-App-Version, X-Build-Number and Accept-Language. Only use these for compatibility and telemetry. Add fields compatibly. Release breaking changes under /api/v2 in parallel, publish deprecation and sunset dates, measure active old builds, notify affected stores and keep order history, refresh and support accessible during upgrades. Test the oldest supported build. Version events independently.

## API inventory

### Public discovery and compatibility

| Method and path | Input and result |
|---|---|
| GET /bootstrap | Platform, version, build and locale → supported/minimum/latest build, upgrade mode and store URL, feature flags, support contacts, social links, policy versions, server time, enabled payment methods |
| GET /home | districtId, locale → ordered hero, offer tiles, app links, trending with reason, top picks, sponsored shops, reel previews and placement IDs |
| GET /categories · GET /categories/{slug} | Department tree with stable IDs, icons, approval and public commission info. Detail includes children, recommended products, brands and links |
| GET /districts · GET /delivery-options | districtId, skuId, qty → serviceability, couriers, fee and ETA estimates |
| GET /products · GET /search/suggestions | q, top, categoryId, storeId, offers, inStock, live, min, max, sort, cursor. Suggestions return products, shops and categories |
| GET /products/{id} · GET /products/{id}/related | Media, variants, availability, seller, price, warranty, return terms, ratings and related cards |
| GET /stores/{id} · GET /stores/{id}/products | Public profile, rating, verified status and live catalog |
| GET /offers · GET /offers/{id} · GET /trending | Active audience-eligible offers, conditions, qualifying products, discount or sales/rating evidence |
| GET /pages/{slug} · GET /pages/{slug}/versions/{version} | Published localized content, effective date and immutable version for acceptance links |
| GET /plans · GET /membership/tiers · GET /coins/rules | audience=store or customer, public plan terms, tier qualifications, coin earning and use limits |
| POST /placements/{id}/events | impression or click, eventId, placement token. Deduplicate and filter abuse before analytics |

### Identity and device history

| Method and path | Contract |
|---|---|
| GET /auth/csrf | Issue a CSRF token bound to the browser session or pre-login challenge |
| POST /auth/register | name, email, password, optional phone, referralCode and accepted policy versions → verification challenge |
| POST /auth/register/confirm | registrationId and single-use verification proof → activate account, attach eligible referral, create first session |
| POST /auth/guest | Issue a short-lived anonymous session for bag, saves and guest support. Rotate and retire it after authenticated merge |
| POST /auth/google/challenge | Issue nonce, challengeId and expiry for the registered client. Bind Google sign-in to this challenge |
| GET /auth/mobile/authorize · POST /auth/mobile/exchange | Registered native redirect, state and S256 PKCE challenge → system browser sign-in and single-use code. Exchange with verifier for a device session. Keep QynPOS grants separate |
| POST /auth/challenges · POST /auth/challenges/verify | purpose, destination or challengeId and code → generic acknowledgement or short single-use proof bound to subject, purpose and session |
| POST /auth/login · POST /auth/google | email/password or Google ID credential with server nonce and client context → session bundle or MFA challenge. Never auto-link on email alone |
| POST /auth/mfa/enroll · POST /auth/mfa/confirm · POST /auth/mfa/verify · POST /auth/mfa/recover | Enroll factor, confirm possession, finish challenge or consume recovery code. Require recent authentication for changes |
| POST /auth/step-up | Current password or fresh provider proof plus required MFA → short action-bound authorization |
| POST /auth/refresh · POST /auth/logout · POST /auth/logout-all | Rotate this device's refresh credential, revoke family, or revoke every family |
| POST /auth/password/forgot · POST /auth/password/reset · PUT /me/password | Generic reset initiation, one-use proof plus new password, authenticated change. Revoke sessions after reset |
| GET /me/sessions · DELETE /me/sessions/{id} · GET /me/login-history | Device name, platform, approximate region, created, last active, current, expiry or revoked time and security events. Never return stored tokens |
| GET, POST /me/identities · DELETE /me/identities/{id} | Link verified provider after step-up, prevent removing final sign-in method |
| PUT, DELETE /me/devices/{installationId} | Bind or remove push registration, locale, platform and build. Unbind on logout |
| GET, PATCH /me · POST /me/contact-changes · POST /me/contact-changes/{id}/confirm | Profile, preferences, verified phone/email change. No writes to roles, tier or balance |
| GET, POST /me/consents · POST /me/exports · GET /me/exports/{id} · POST /me/deletion-requests | Record policy version, purpose, grant or withdrawal. Step-up for export/deletion, report holds and status |

**Session response.** Return user summary, sessionId, accessExpiresAt, refreshExpiresAt and requiresStepUp. Browser credentials travel only in Set-Cookie. A registered native authorization flow returns accessToken, refreshToken and tokenType=Bearer in the protected exchange and refresh responses. Never switch to token-in-body mode based on a platform header. An unfinished MFA challenge returns only challengeId, permitted factors and expiry. GET /me after a reload restores the customer context. On 401 ACCESS_EXPIRED refresh once. On 401 REAUTH_REQUIRED clear private state and show login.

### Shopping, checkout and customer dashboard

Guest cart and saved items use a server-issued opaque guest session. Require verified phone for guest checkout. Only signed-in customers receive account rewards. Bind guest reads to the original session or a short order-scoped grant after phone verification. All /me routes require a user.

| Method and path | Contract |
|---|---|
| GET /me/dashboard | Profile, default delivery location, order counts by state, recent orders, shopping bag count, saved count, QynPlus progress, coins, support and notices |
| GET, POST /me/addresses · GET, PATCH, DELETE /me/addresses/{id} · PUT /me/addresses/{id}/default | label, name, phone, districtId, address, isDefault. Maximum three active addresses. Serialize changes per user |
| GET /cart · PUT, DELETE /cart/items/{skuId} · DELETE /cart | Set absolute quantity for a variant, group by store, show invalid lines and cart version. Undo via PUT |
| POST /cart/merge · GET /saved · PUT, DELETE /saved/{kind}/{id} | Merge guest cart and saves once on login. Union saves, combine SKU quantities and flag stock conflicts. kind=product or reel |
| POST /checkout/quotes · GET /checkout/quotes/{id} | cartVersion or buy-now lines, addressId or inline destination, couponCode, requestedCoins and method. Return expiring quote, parcel breakdown, available discounts, limits, return terms and expected delivery |
| POST /checkouts · GET /checkouts/{id} | Consume quote and required policy/phone proofs → immutable amounts, seller order numbers and payment state |
| POST /checkouts/{id}/payment-attempts · GET /payments/{id} | Start or safely resume hosted payment and obtain redirectUrl. Owner polls authoritative status |
| POST /tracking/challenges · POST /tracking/verify | orderNo and phone → generic response, then challengeId and OTP → masked tracking grant. No lookup by order number alone |
| GET /orders · GET /orders/{no} · GET /orders/{no}/timeline · GET /orders/{no}/invoice | Owner or scoped guest for one order. Parcel status, line snapshots, fees, COD due, courier, tracking events, allowed actions, receipt |
| POST /orders/{no}/cancel · POST /orders/{no}/returns · GET /returns/{id} · GET /refunds/{id} | reason, affected line IDs, quantities and evidence media IDs. Return eligibility, review, pickup and refund progress |
| GET /me/downloads · POST /me/downloads/{id}/links | Verified paid digital entitlement → expiring access to private file, logged issue count |
| GET /me/coins · GET /me/coins/entries · GET /me/membership · GET /me/referrals | Available, held, pending, reversals, earning and redemption history, level, next threshold, benefits, invitation code and masked success counts |
| GET /me/coupons · POST /me/coupons/claim | Eligible vouchers or code claim. Actual use is reserved at checkout |
| GET /me/subscriptions · POST /me/subscriptions | View paid plans or start an optional customer plan via billing flow below |

### Content, media and support

| Method and path | Contract |
|---|---|
| POST /uploads · POST /uploads/{id}/complete · GET /uploads/{id} · DELETE /uploads/{id} | purpose, name, declared type, byte count, checksum, optional storeId → scoped upload URL, expiry and processing status. Only owner can finalize or abandon |
| GET /products/{id}/reviews · GET /reviews/{id} · GET /reviews/{id}/replies | recent, highest or lowest, cursor, independent reply cursor, totals and rating summary |
| POST /orders/{no}/reviews · PATCH, DELETE /reviews/{id} · POST /reviews/{id}/replies | Delivered purchase, productId, rating 1–5, text and optional ready photo. Edits and replies moderated, seller identity verified |
| GET /reels · GET /reels/{id} · POST /reels/{id}/views | Cursor feed with product link, seller, poster, stream, counts and viewer state. View includes eventId, playbackSession and watchedMs |
| PUT, DELETE /reels/{id}/love · GET, POST /reels/{id}/comments | One heart per user. text and optional parentId. Return total visible comments including replies |
| GET /comments/{id}/replies · PUT, DELETE /comments/{id}/love · DELETE /comments/{id} | Nested thread read, heart or remove own comment. Preserve visible child context |
| POST /reports | targetType, targetId, reason and evidence → moderation case |
| GET, POST /support/threads · GET /support/threads/{id} · GET, POST /support/threads/{id}/messages | Guest or member session, subject, optional owned orderNo, clientMessageId, text or safe attachment. Scope guest access to the conversation |
| GET /me/notifications · PUT /me/notifications/{id}/read · GET, PUT /me/notification-preferences | Transactional inbox and channel-specific marketing consent |
| GET /events | Authenticated SSE for owned order, chat, upload, notification and payment updates. Last-Event-ID for replay, fall back to polling. Never pass bearer tokens in URLs |

### Seller dashboard

POST /seller/applications, GET /seller/applications/{id} and PATCH /seller/applications/{id} cover onboarding, corrections and document IDs. GET /seller/stores lists authorized stores. Every route in this table starts with **/seller/stores/{storeId}**. Check active membership, store status, resource ownership and permission on every request, including exports. Never infer ownership from the selected UI store.

| Method and suffix | Capability |
|---|---|
| GET /dashboard · GET /analytics | date range → order queues, net sales, pending settlement, returns, low stock, campaign and reel conversions |
| GET, PATCH /settings · GET, POST /staff · PATCH, DELETE /staff/{id} | Store profile, pickup details, staff invitations and scoped roles. Protect last owner |
| GET, POST /products · GET, PATCH, DELETE /products/{id} | Draft, edit or archive product with category, title, description, cover-first media, variants, regular/sale prices, weight, warranty, return days and fulfillment kind |
| POST /products/{id}/submit · POST /products/{id}/unpublish · GET /products/{id}/history | Approval workflow, moderation reasons and revisions |
| GET /inventory · POST /inventory/adjustments · GET /inventory/movements | skuId, delta, reason and expectedVersion. Reject manual changes for POS-managed SKUs unless authority is transferred |
| GET /orders · GET /orders/{no} · POST /orders/{no}/accept · POST /orders/{no}/reject · POST /orders/{no}/ship | Filter by queue, accept, decline with reason, ship with courier/tracking. Reveal only required shipping data |
| GET /returns · GET /returns/{id} · POST /returns/{id}/respond · POST /returns/{id}/inspect | Accept or dispute, record received quantities, condition and evidence. Finance controls refunds |
| GET, POST /reels · PATCH, DELETE /reels/{id} · POST /reels/{id}/submit · GET /reels/{id}/analytics | Link own live product and ready video, manage publication and read metrics |
| GET /reviews · POST /reviews/{id}/replies | Purchase feedback and attributed store response |
| GET, POST /offers · PATCH /offers/{id} · POST /offers/{id}/submit · GET, POST /coupons · PATCH /coupons/{id} | Store-funded promotions only, SKU eligibility, schedule, quota and budget |
| GET /promotion-prices · GET, POST /boosts · GET, POST /banners · POST /campaigns/{id}/cancel | Duration, product, creative and destination, invoice, approval, schedule and performance |
| GET /earnings · GET /transactions · GET /settlements · GET /settlements/{id} · GET /payouts | Gross, discount funding, commissions, fees, refunds, holds, net, statement and transfer reference |
| GET, PUT /payout-account · POST /payout-account/verify | Masked account, change request with step-up, verification and payout hold |
| GET, POST /subscriptions · GET /invoices · GET /invoices/{id} | Plan usage, entitlements, billing history and renewal purchase |
| GET /connections · DELETE /connections/{id} · GET /connections/{id}/sync · POST /connections/{id}/resync | Authorized QynPOS grants, cursors, conflicts and recovery |

**Shared billing** for a subscription owner or authorized store billing manager. GET /subscriptions/{id}, POST /subscriptions/{id}/change-plan, POST /subscriptions/{id}/renew, POST /subscriptions/{id}/cancel, POST /subscriptions/{id}/resume, GET /invoices/{id}, POST /invoices/{id}/payment-attempts. Creation returns subscriptionId, invoiceId and status. Every bill snapshots owner, plan version or promotion, dates and BDT amount. Treat a customer and a store as distinct billing owners.

### Platform console

Every path below starts with **/admin**. Require staff-only sessions, MFA, explicit permission, reason for decisions and an audit entry. Never enable a global role based on an email domain. Lists filter by status, date range and relevant store/customer IDs. Read detail by GET /{collection}/{id} for each listed collection, with role-specific masking. Mutable configuration uses draft versions and effective dates. DELETE archives where history exists.

| Team | Methods and suffixes | Behavior |
|---|---|---|
| Operations | GET /dashboard · GET /reports/{name} · POST /exports · GET /exports/{id} | GMV, collected sales, active sellers, conversion, cohort retention, refunds, net commission, campaign spend, coin liability, support backlog. Private expiring exports |
| Access | GET, POST /staff · PATCH /staff/{id} · GET, POST /roles · PATCH /roles/{id} · GET /audit-events | Invite, disable and grant scoped roles, track actor, target, changes and request. Prevent self-elevation |
| Vendor operations | GET /vendor-applications · POST /vendor-applications/{id}/decision · GET /vendors · PATCH /vendors/{id} · POST /vendors/{id}/status · POST /vendors/{id}/verify-payout | Request documents, approve, reject, suspend, reinstate, review payout changes and record reason |
| Customer care | GET /customers · POST /customers/{id}/status · GET /customers/{id}/sessions · POST /customers/{id}/revoke-sessions · GET /privacy-requests · POST /privacy-requests/{id}/decision | Scope support lookups, suspend or restore, resolve access and deletion requests |
| Catalog | GET, POST /categories · PATCH, DELETE /categories/{id} · GET /products · POST /products/{id}/decision · GET /inventory-conflicts · POST /inventory-conflicts/{id}/resolve | Department tree, icons, review flags, listing moderation and POS discrepancies |
| Fulfillment | GET /orders · GET /shipments · POST /orders/{no}/cancel · POST /shipments/{id}/correct · GET /returns · POST /returns/{id}/decision | Evidence-backed exception processing, dispute ruling and return disposition |
| Delivery | GET, POST /delivery-zones · PATCH /delivery-zones/{id} · GET, POST /couriers · PATCH /couriers/{id} | District mapping, ETA, per-parcel fee, service availability and COD eligibility |
| Finance | GET /payments · POST /payments/{id}/reconcile · POST /payments/{id}/risk-decision · GET, POST /refunds · POST /refunds/{id}/approve · GET /reconciliation | Match provider records, investigate mismatches, authorize bounded refunds |
| Treasury | GET /ledger · GET, POST /settlements · POST /settlements/{id}/approve · GET, POST /payouts · POST /payouts/{id}/approve · POST /payouts/{id}/reconcile · POST /cod-remittances | Separate proposer and approver, release verified balances, match COD batches and external references |
| Pricing | GET, PUT /commission-rates · GET, PUT /payment-fees · GET, PUT /promotion-prices | Versioned per-category rates, method fees, banner and boost prices |
| Promotions | GET, POST /coupons · PATCH /coupons/{id} · GET, POST /offers · PATCH /offers/{id} · GET /redemptions | Codes, audience, funding, spend floor, maximum discount, stacking, limits, usage and budget |
| Merchandising | GET, POST /banners · PATCH /banners/{id} · GET /boosts · GET, PUT /home-layout · GET /placements | Replace creative and target, select slot, priority, locale, device, schedule, sponsored label and fallback |
| Campaign lifecycle | POST /campaigns/{id}/decision · POST /campaigns/{id}/publish · POST /campaigns/{id}/pause · GET /campaigns/{id}/metrics | Shared campaign ID for coupon, offer, banner or boost. Preview, approve, schedule, pause and inspect attributed orders |
| QynCoins | GET, PUT /coin-rules · GET, PUT /coin-budgets · GET /coin-entries · POST /coin-adjustments · POST /coin-adjustments/{id}/approve · GET /referrals | Effective rules, category/store caps, balances, abuse holds and reasoned corrections |
| QynPlus | GET, PUT /membership-tiers · GET /memberships · POST /memberships/{id}/recalculate · POST /memberships/{id}/overrides | Thresholds, benefits, progress, expiring overrides with justification |
| Paid plans | GET, POST /plans · PATCH /plans/{id} · POST /plans/{id}/publish · GET /subscriptions · POST /subscriptions/{id}/cancel · POST /subscriptions/{id}/extend · GET /invoices | Plan versions, quotas, price, trials, grace, renewals, expiry and audited service credits |
| Trust | GET /reels · GET /comments · GET /reviews · GET /content-reports · POST /moderation/{kind}/{id}/decision | Media queue, publish, hide, remove, restore or escalate. Preserve history and adjust visible counts |
| Publishing | GET, POST /pages · GET, POST /pages/{id}/versions · POST /pages/{id}/preview · POST /pages/{id}/publish · POST /pages/{id}/rollback | Legal and help content, locale, effective date, re-consent requirement and approvals |
| Configuration | GET, PUT /settings/{section} · GET, POST /app-releases · PATCH /app-releases/{id} | Support phone, mail, social/app URLs, QR, branding, feature flags and platform build rules. Allowlisted keys only |
| Support | GET /threads · POST /threads/{id}/assign · GET, POST /threads/{id}/messages · POST /threads/{id}/resolve · POST /threads/{id}/reopen | Agent queue, priority, internal notes isolated from public messages, resolution history |
| Communications | GET, PUT /templates/{key} · POST /broadcasts · POST /broadcasts/{id}/approve · GET /deliveries | Localized receipts, opt-in campaigns, audience preview, throttling and suppression |
| Reliability | GET /jobs · GET /dead-letters · POST /dead-letters/{id}/replay · GET /webhook-events · GET /integrations | Sanitized event status, authorized replay through original deduplication checks, no arbitrary job execution |

### Providers and system boundaries

| Method and path | Rules |
|---|---|
| POST /webhooks/sslcommerz/ipn · POST /payments/sslcommerz/return/{outcome} | Form POST, outcome=success/fail/cancel. No user cookie dependency. Persist event and verify independently. Browser gets 303 to a fixed status screen |
| POST /webhooks/couriers/{provider} | Authenticate per courier, validate freshness, deduplicate external event ID, correlate tracking and parcel, quarantine unsupported transitions |
| GET /oauth/authorize · POST /oauth/consent · POST /oauth/token · POST /oauth/revoke | QynPOS authorization, owner consent and code exchange. Proposed paths pending contract comparison |
| GET /partner/categories · PUT /partner/listings/{externalId} · PUT /partner/inventory/{sku} · PUT /partner/prices/{sku} | Store from scoped grant, external version and eventId on writes |
| GET /partner/orders · GET /partner/orders/{no} · POST /partner/orders/{no}/accept · POST /partner/orders/{no}/ship · GET /partner/returns · GET /partner/changes | Scoped cursor sync, common order commands, signed outbound events and backfill |
| GET /health/live · GET /health/ready · GET /metrics · GET /openapi.json | Absolute infrastructure paths outside /api/v1. Liveness checks process, readiness checks required dependencies. Metrics and internal API docs restricted |

### Worked request and response

POST /api/v1/checkout/quotes with an authenticated bag. A saved address resolves to Dhaka. The two stores sell physical products. A ৳100 platform coupon applies only to the first store. This example is also an integration test fixture.

~~~json
{"cartVersion":7,"addressId":"addr_1","couponCode":"WELCOME100","requestedCoins":60,"method":"sslcommerz"}
~~~

~~~json
{
  "requestId":"req_42",
  "data":{
    "id":"quote_42","expiresAt":"2027-01-15T10:10:00Z","currency":"BDT",
    "parcels":[
      {"storeId":"s1","items":100000,"coupon":10000,"coins":45,"delivery":7000,"due":92500},
      {"storeId":"s2","items":50000,"coupon":0,"coins":15,"delivery":7000,"due":55500}
    ],
    "coinsUsed":60,"coinDiscount":6000,"totalDue":148000
  }
}
~~~

POST /api/v1/checkouts with Idempotency-Key and {"quoteId":"quote_42"} returns {"data":{"id":"co_42","orderNos":["QM-A1","QM-B1"],"status":"awaiting_payment","totalDue":148000},"requestId":"req_43"}. POST /api/v1/checkouts/co_42/payment-attempts returns paymentId and redirectUrl once initialized, or 202 with paymentId and status URL. GET /api/v1/payments/{id} returns status, purpose, retry eligibility and linked checkout or invoice ID. Re-fetch orders after verification.

~~~json
{"type":"urn:qynmart:quote-stale","title":"Your bag changed","status":409,"code":"QUOTE_STALE","detail":"Review updated prices before placing the order.","requestId":"req_44"}
~~~

## Delivery sequence and release gates

| Milestone | Acceptance gate |
|---|---|
| 0. Foundation | Clean install, Compose, migration up, rollback rehearsal, fixtures, CI, OpenAPI validation, trace IDs, health probes, secret scanning and backup restore |
| 1. Identity and stores | Password, Google, MFA, guest merge, device history, owner invitations, admin approval, wrong-store denial and revocation tested |
| 2. Catalog and dashboards | Seller listing → admin approval → public search → customer save and cart. Publish and roll back a dated policy and banner. Empty and disabled states covered |
| 3. Commerce | Split COD order, coupons, concurrent stock test, parcel tracking, returns, review, reconciliation and seller earnings. No overselling or foreign access |
| 4. Payments | SSLCommerz sandbox evidence for success, failure, cancellation, missing/duplicate IPN, validation mismatch and recovery. Exercise refund and payout controls with approved test adapters |
| 5. Loyalty and billing | Delayed awards, referral abuse controls, tier advancement, discount budgets, paid boosts, plan upgrade/cancellation and duplicate renewal events tested |
| 6. Engagement and integration | Moderated reels, chat, notifications, digital delivery, QynPOS contract tests, native compatibility and worker recovery drills |
| 7. Launch | Load test target traffic, failover and restore drills, reconciliation sign-off, staff permissions review, provider onboarding, approved legal text, operational alerts and rollback plan |

Do not open a paid feature until its return, cancellation, failure, reconciliation and support paths work. Read the [second document](docs/ARCHITECTURE.md) for state transitions, worked incidents, design assumptions and source references.

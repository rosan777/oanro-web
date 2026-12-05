# OANRO architecture

This describes the code on `main` at commit `504f875`. Every name below (module, role, table) is taken
from the repository. Anything that depends on hosting settings rather than source code is marked
_configuration-dependent_.

## 1. System context and runtime

```mermaid
flowchart LR
  subgraph People
    V[Visitor]
    C[Customer]
    CL["Client<br/>(customer invited to a project)"]
    S[Staff member]
    O[Owner]
  end

  B["Browser<br/>React pages, local bag,<br/>3D studies in public/"]

  subgraph App["Next.js 16 app on Vercel (Node.js runtime)"]
    P["src/proxy.ts<br/>/bn → Bangla"]
    ST["Store<br/>/, /shop, /[collection],<br/>/products, /checkout, /track"]
    SU["Studio<br/>/services, /software,<br/>/workspace"]
    AC["Account<br/>/account, /wishlist"]
    AD["Admin<br/>/admin/*"]
    API["Route handlers<br/>src/app/api/*"]
    CR["Daily cron<br/>/api/cron/*"]
  end

  DB[("PostgreSQL<br/>DATABASE_URL")]
  SMTP["SMTP mail<br/>SMTP_URL"]
  GO["Google sign-in<br/>optional"]
  AI["Groq / Cloudflare Workers AI<br/>assistant, optional"]
  TS["Cloudflare Turnstile<br/>optional"]
  WX["MET Norway weather<br/>assistant header"]
  MC["Meta Conversions API<br/>optional"]
  TAG["Google Analytics / Meta Pixel<br/>after visitor consent"]

  V & C & CL & S & O --> B
  B --> P --> ST & SU & AC & AD
  B --> API
  ST & SU & AC & AD --> DB
  API --> DB
  API --> SMTP
  API --> GO
  API --> AI
  API --> TS
  API --> WX
  API --> MC
  B -.-> TAG
  CR --> DB
  CR --> SMTP
```

Pages are rendered on the server and read the database directly. The browser calls `src/app/api/*`
for every write. Sign-in, order mail, the assistant providers, Turnstile, Meta Conversions API and
analytics tags switch on only when their environment variables or admin switches are set.
Vercel is the host according to `vercel.json` (cron schedule); the database provider is not named in
source.

Sources: `src/proxy.ts`, `src/app/layout.tsx`, `src/lib/db/index.ts`, `src/lib/mailer.ts`,
`src/lib/auth-factory.ts`, `src/lib/assistant/`, `src/lib/meta-capi.ts`, `vercel.json`, `.env.example`.

## 2. Application layers and languages

```mermaid
flowchart TB
  subgraph Browser["Browser (TSX compiled to JS, plain JS in public/)"]
    CC["Client components<br/>src/components/*.tsx ('use client')"]
    LS["Local state<br/>src/lib/cart.ts, saved-lists.ts"]
    ST3["3D studies (three.js)<br/>public/studies/, public/selected-home/"]
  end

  subgraph Server["Server (TypeScript on Node.js)"]
    PX["Request entry<br/>src/proxy.ts"]
    PG["Pages and layouts (TSX)<br/>src/app/**/page.tsx, layout.tsx"]
    RH["Route handlers (TS)<br/>src/app/api/**/route.ts"]
    GUARD["Access checks<br/>src/lib/admin-guard.ts (pages)<br/>src/lib/admin-api.ts (admin API)<br/>src/lib/account-api.ts, workspace-api.ts"]
    VAL["Validation (hand-written)<br/>src/lib/*-input.ts"]
    BL["Business logic and data access<br/>src/lib/*-store.ts, rbac.ts"]
    ORM["Drizzle ORM query builder<br/>src/lib/db/schema.ts, db/index.ts"]
  end

  subgraph Data["PostgreSQL"]
    T[("54 tables")]
    MIG["SQL migrations<br/>drizzle/0000–0021 *.sql"]
  end

  CC -->|fetch JSON| RH
  CC --> LS
  PX --> PG
  PG --> GUARD
  RH --> GUARD --> VAL --> BL --> ORM -->|parameterized SQL via pg Pool| T
  PG --> BL
  MIG -->|npm run db:migrate| T
```

- **Rendering:** server components in `src/app/` read data through `src/lib/*-store.ts`; storefront
  data is cached in `src/lib/storefront-cache.ts` and cleared by `storefrontChanged()` after admin writes.
- **Requests:** writes go to route handlers. `adminHandler()` checks the permission, reads a bounded JSON
  body and maps `ProductInputError` / `ProductStoreError` to 400/403/404/409.
- **SQL:** queries use the Drizzle query builder; the few hand-written fragments use Drizzle's
  parameterized `sql` template. `scripts/bootstrap-owner.ts` uses `pg` with `$1` placeholders.
  Schema changes are SQL files in `drizzle/`, generated with `npm run db:generate`; two of them
  (`0001`, `0019`) add a trigger function by hand.
- **Tests:** `tests/*.test.ts` run with Node's test runner against an in-memory PGlite database.

## 3. Database

### 3.1 Domain overview

| Domain                        | Tables                                                                                                                                                                                                                     |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Identity and access (12)      | `auth_user`, `auth_session`, `auth_account`, `auth_verification`, `auth_two_factor`, `auth_rate_limit`, `system_owner`, `role`, `role_permission`, `staff_member`, `staff_invite`, `audit_event`                           |
| Catalog and site content (13) | `product_collection`, `product`, `product_variant`, `product_color_image`, `product_view_daily`, `service`, `campaign`, `campaign_product`, `case_study`, `pulse_story`, `site_banner`, `website_section`, `store_setting` |
| Orders and customers (12)     | `shop_order`, `order_item`, `order_event`, `order_discount`, `order_label`, `discount_code`, `customer_profile`, `customer_address`, `customer_note`, `saved_bag`, `wishlist_item`, `newsletter_subscriber`                |
| Inquiries and Workspace (9)   | `lead`, `lead_note`, `client_project`, `client_project_member`, `client_project_milestone`, `client_project_file`, `client_project_approval`, `client_invoice`, `client_invoice_line`                                      |
| Assistant and search (8)      | `assistant_setting`, `assistant_faq`, `assistant_session`, `assistant_log`, `assistant_unanswered`, `assistant_usage`, `assistant_handoff`, `search_event`                                                                 |

All 80 foreign keys in `src/lib/db/schema.ts` exist as constraints in `drizzle/*.sql`. Solid lines in
the diagrams below are those database-enforced keys. Most tables also have `created_by`, `updated_by`,
`actor_id` or similar columns that reference `auth_user`; they are left out of the drawings for clarity.

### 3.2 Identity and access

```mermaid
erDiagram
  auth_user ||--o{ auth_session : "user_id (cascade)"
  auth_user ||--o{ auth_account : "user_id (cascade)"
  auth_user ||--o{ auth_two_factor : "user_id (cascade)"
  auth_user ||--o| system_owner : "user_id (unique)"
  auth_user ||--o| staff_member : "user_id = PK"
  role ||--o{ staff_member : role_id
  role ||--o{ role_permission : "role_id (cascade)"
  role ||--o{ staff_invite : role_id
  auth_user ||--o{ audit_event : actor_id
  auth_user { text id PK }
  system_owner { int slot PK "CHECK slot = 1" }
  staff_member { text user_id PK }
  role { text id PK }
  role_permission { text role_id PK "PK with permission" }
  staff_invite { text id PK }
  audit_event { text id PK "append-only trigger" }
  auth_session { text id PK }
  auth_account { text id PK }
  auth_two_factor { text id PK }
```

`auth_verification` and `auth_rate_limit` have no foreign keys. `audit_event.target_id` points at
whatever was changed and is maintained by application code only. Triggers from migrations `0001` and
`0019` reject updates and truncation of `audit_event`; deletes pass only inside the owner purge in
`src/lib/audit-store.ts`.

### 3.3 Catalog and site content

```mermaid
erDiagram
  product_collection ||--o{ product : collection_id
  product ||--o{ product_variant : "product_id (cascade)"
  product ||--o{ product_color_image : "product_id (cascade)"
  product ||--o{ product_view_daily : "product_id (cascade)"
  campaign ||--o{ campaign_product : "campaign_id (cascade)"
  product ||--o{ campaign_product : product_id
  product_collection { text id PK }
  product { text id PK }
  product_variant { text product_id PK "PK with color, size" }
  product_color_image { text product_id PK "PK with color" }
  product_view_daily { text product_id PK "PK with day" }
  campaign { text id PK }
  campaign_product { text campaign_id PK "junction, PK with product_id" }
```

`service`, `case_study`, `pulse_story`, `site_banner`, `website_section` (PK `code`) and
`store_setting` (PK `key`, JSON values for site content, payment numbers and checkout rules) link only to
`auth_user` through editor columns. Product and service photos are stored in the database as
validated data URLs.

### 3.4 Orders and customers

```mermaid
erDiagram
  auth_user ||--o{ shop_order : user_id
  shop_order ||--|{ order_item : "order_id (cascade)"
  product ||--o{ order_item : product_id
  shop_order ||--o{ order_event : "order_id (cascade)"
  shop_order ||--o| order_discount : "order_id = PK (cascade)"
  shop_order ||--o{ order_label : "order_id (cascade)"
  discount_code ||..o{ order_discount : "code (app only)"
  shop_order { text id PK "unique code; unique method+trx_id" }
  order_item { text order_id PK "PK with product_id, size, color" }
  order_event { text id PK }
  order_discount { text order_id PK }
  order_label { text order_id PK "PK with label" }
  discount_code { text code PK }
```

```mermaid
erDiagram
  auth_user ||--o| customer_profile : "user_id = PK (cascade)"
  auth_user ||--o{ customer_address : "user_id (cascade)"
  auth_user ||--o{ customer_note : "user_id (cascade)"
  auth_user ||--o| saved_bag : "user_id = PK (cascade)"
  auth_user ||--o{ wishlist_item : "user_id (cascade)"
  product ||--o{ wishlist_item : "product_id (cascade)"
  wishlist_item { text user_id PK "junction, PK with product_id" }
```

The dotted line is kept by application code only. `saved_bag.items` holds product slugs as JSON, and
`newsletter_subscriber` (PK `email`) has no link to accounts.

### 3.5 Inquiries and Studio Workspace

```mermaid
erDiagram
  auth_user |o--o{ lead : "user_id (set null)"
  lead ||--o{ lead_note : "lead_id (cascade)"
  lead |o--o{ client_project : "lead_id (set null)"
  client_project ||--o{ client_project_member : "project_id (cascade)"
  auth_user |o--o{ client_project_member : "user_id (cascade)"
  client_project ||--o{ client_project_milestone : "project_id (cascade)"
  client_project ||--o{ client_project_file : "project_id (cascade)"
  client_project ||--o{ client_project_approval : "project_id (cascade)"
  client_project_milestone |o--o{ client_project_approval : milestone_id
  client_project_file |o--o{ client_project_approval : "file_id (set null)"
  client_project ||--o{ client_invoice : "project_id (cascade)"
  client_invoice ||--|{ client_invoice_line : "invoice_id (cascade)"
  lead { text id PK }
  client_project { text id PK }
  client_project_member { text id PK "unique project_id+email" }
  client_invoice { text id PK }
```

`lead.product_slug` and `lead.service_slug` refer to products and services by slug in application code
only. `client_project_file` stores an index row; file bytes need a storage driver
(`OANRO_FILE_STORAGE`, `src/lib/file-storage.ts`), and only a local test driver exists in source.

### 3.6 Assistant and search

```mermaid
erDiagram
  assistant_session ||--o{ assistant_log : "session_id (cascade)"
  assistant_session ||--o{ assistant_unanswered : "session_id (cascade)"
  lead ||--o{ assistant_handoff : "lead_id (cascade)"
  assistant_session { text id PK "no link to auth_user" }
  assistant_handoff { text dedupe_key PK }
```

`assistant_setting` (PK `key`), `assistant_faq`, `assistant_usage` (PK `day, provider, kind`) and
`search_event` stand alone. The daily job `/api/cron/assistant-cleanup` deletes old assistant rows.

Sources: `src/lib/db/schema.ts`, `drizzle/*.sql`, `src/lib/audit-store.ts`, `src/lib/file-storage.ts`.

## 4. Actors and permissions

```mermaid
flowchart TB
  A[Request] --> S{"Better Auth session cookie?<br/>src/lib/auth.ts"}
  S -- no --> VIS["Visitor<br/>public pages, /track, inquiries, assistant"]
  S -- yes --> E{email verified?}
  E -- no --> DENY1["password sign-in refused until<br/>the email link is opened"]
  E -- yes --> G["getAccess() in src/lib/rbac.ts"]
  G --> OW{"row in system_owner?"}
  OW -- yes --> OWN["Owner: every permission<br/>plus owner-only actions"]
  OW -- no --> SM{"active staff_member?"}
  SM -- yes --> ST["Staff: permissions from<br/>role_permission of their role"]
  SM -- no --> CU["Customer: orders, account,<br/>wishlist, own Workspace projects"]
  OWN & ST --> TF{"staff two-step rule on and<br/>not set up? (two-factor-policy.ts)"}
  TF -- yes --> SETUP["sent to /account?security=required"]
  TF -- no --> CHK["requireAdminPage(permission) for pages<br/>authorize() / adminHandler() for API:<br/>same origin + permission, else 404/403"]
```

- The Owner is the single row in `system_owner` (`CHECK slot = 1`), created once with
  `npm run owner:bootstrap`. There is no separate "main admin" role in code: the admin area is open to
  the Owner and to staff whose role grants at least one permission.
- Staff join through `staff_invite`, which is claimed on first sign-in (`claimInvite`).
- Clients are customers with an accepted `client_project_member` row. Staff with `projects.read`,
  `projects.manage` or `projects.invoices` see all projects (`src/lib/workspace-store.ts`).

| Action                                                          | Visitor | Customer | Staff (needs permission)                     | Owner |
| --------------------------------------------------------------- | :-----: | :------: | -------------------------------------------- | :---: |
| Browse store and Studio, track an order, send an inquiry        |   yes   |   yes    | yes                                          |  yes  |
| Place an order (verified email)                                 |    –    |   yes    | yes                                          |  yes  |
| Approve or reject payments, delivery, refunds, cash on delivery |    –    |    –     | `orders.manage`, `cod.manage`                |  yes  |
| Products, collections, campaigns, services, content             |    –    |    –     | `products.*`, `campaigns.manage`, …          |  yes  |
| Invite staff, edit roles                                        |    –    |    –     | `staff.manage` (cannot grant sensitive ones) |  yes  |
| Payment numbers, checkout rules, staff two-step rule            |    –    |    –     | no                                           |  yes  |
| Email customers, delete activity log entries                    |    –    |    –     | no                                           |  yes  |

Built-in role templates: `manager`, `catalog-editor`, `content-editor`, `sales`, `viewer`
(`src/lib/permissions.ts`, 34 permissions). The Owner can create other roles.

Sources: `src/lib/rbac.ts`, `src/lib/admin-guard.ts`, `src/lib/admin-api.ts`, `src/lib/access.ts`,
`src/lib/two-factor-policy.ts`, `src/lib/admin-menu.ts`, `src/app/api/admin/{orders,staff,customers,activity,security}/route.ts`.

## 5. Important request flows

### 5.1 Customer checkout

```mermaid
sequenceDiagram
  autonumber
  actor C as Customer
  participant UI as checkout-form.tsx
  participant R as POST /api/orders
  participant OS as createOrder()<br/>order-store.ts
  participant DB as PostgreSQL
  participant M as SMTP / Meta CAPI

  C->>UI: confirm bag, address, bKash/Nagad or cash on delivery
  UI->>R: JSON (items, expected total, trx id, screenshot)
  R->>R: same origin, session, verified email, parseOrderInput()
  R->>OS: createOrder(customer, input, screenshot)
  OS->>DB: read payment numbers and checkout rules (store_setting)
  rect rgb(235, 245, 240)
  note over OS,DB: one database transaction
  OS->>DB: count pending orders, check trx id not used
  OS->>DB: read published products, collections, variants
  OS->>OS: recompute subtotal, reject PRICE_CHANGED
  OS->>DB: redeem discount_code (if any)
  OS->>DB: UPDATE stock WHERE stock >= qty (per variant or product)
  OS->>DB: INSERT shop_order, order_item, order_discount, order_event, audit_event
  end
  OS-->>R: order id and code
  R->>R: storefrontChanged()
  R-->>UI: 201 order
  R--)M: after response: notifyNewOrder() mail, optional Meta purchase event
```

Out-of-stock, unavailable or reused-transaction cases end the transaction and return 409. The unique
index on `shop_order (method, trx_id)` is the final guard against a reused transaction id.

### 5.2 Staff or Owner approves a payment

```mermaid
sequenceDiagram
  autonumber
  actor S as Staff or Owner
  participant UI as orders-dashboard.tsx
  participant R as PATCH /api/admin/orders
  participant A as adminHandler("orders.manage")
  participant OS as reviewOrder()<br/>order-store.ts
  participant DB as PostgreSQL
  participant M as SMTP

  S->>UI: Approve or Reject (reason)
  UI->>R: JSON { id, decision }
  R->>A: authorize()
  A->>DB: session, claimInvite, getAccess (system_owner, staff_member, role_permission)
  A-->>R: 403 unless same origin, verified, two-step done and orders.manage
  R->>OS: reviewOrder(actor, id, decision)
  rect rgb(235, 245, 240)
  note over OS,DB: one database transaction
  OS->>DB: UPDATE shop_order SET status WHERE status = 'pending'
  OS->>DB: INSERT order_event
  OS->>DB: on reject: return reserved stock
  OS->>DB: INSERT audit_event
  end
  R->>R: storefrontChanged()
  R--)M: after response: notifyCustomer() paid / rejected mail
```

Sources: `src/components/checkout-form.tsx`, `src/app/api/orders/route.ts`, `src/lib/order-store.ts`,
`src/lib/order-notify.ts`, `src/app/api/admin/orders/route.ts`, `src/lib/admin-api.ts`.

## Not verified from source

- The database host and its backup or point-in-time restore settings.
- Which optional integrations are switched on in production (they depend on environment variables).
- A production storage driver for Workspace file uploads (none exists in source).

 <div align="center">

<img src="public/images/screenshots/homepage.png" width="100%" alt="WedPlan — Wedding Planning Platform" />

<br />

# W E D P L A N

### A BETTER WAY TO PLAN FOREVER.

**An elegant wedding marketplace connecting couples with the professionals who make their special day unforgettable.**

<br />

[ LIVE EXPERIENCE ↗ ](https://wedplan-client-gilt.vercel.app) · [ CLIENT SOURCE ](https://github.com/riyad-devx/WedPlan-Client) · [ SERVER SOURCE ](https://github.com/riyad-devx/WedPlan-Server)

<br />

`NEXT.JS 16` &nbsp; `TYPESCRIPT` &nbsp; `EXPRESS.JS` &nbsp; `MONGODB` &nbsp; `BETTER AUTH` &nbsp; `STRIPE`

</div>

---

## THE EXPERIENCE

### More than a marketplace. A complete wedding planning experience.

WedPlan brings customers, wedding professionals, and administrators together through one connected platform.

From discovering trusted services to managing bookings and processing subscriptions, every part of the experience is designed around simplicity, security, and usability.

<table>
<tr>
<td width="33%" align="center">

### 01

**DISCOVER**

Explore curated wedding services, discover vendors, and find the right professionals.

</td>
<td width="33%" align="center">

### 02

**CONNECT**

Send booking requests, manage appointments, and communicate through structured workflows.

</td>
<td width="33%" align="center">

### 03

**MANAGE**

Control services, monitor bookings, and manage subscriptions through dedicated dashboards.

</td>
</tr>
</table>

---

## BUILT AROUND THREE EXPERIENCES

<table>
<tr>
<td width="50%">

### 01 / CUSTOMER

**Find the people behind your perfect day.**

- Discover wedding services.
- Search and filter by category and location.
- Explore detailed vendor profiles.
- Submit and track booking requests.
- Manage personal information.

</td>
<td width="50%">

### 02 / VENDOR

**Turn your expertise into opportunities.**

- Create and manage service listings.
- Control service availability.
- Manage incoming booking requests.
- Accept or reject customer requests.
- Upgrade to Premium membership.

</td>
</tr>
<tr>
<td width="50%">

### 03 / ADMINISTRATOR

**Keep the marketplace organized.**

- Manage registered users.
- Block and unblock accounts.
- Review and approve vendor services.
- Control marketplace listings.
- Monitor platform transactions.

</td>
<td width="50%">

### 04 / PREMIUM

**More flexibility for growing vendors.**

- Monthly recurring subscriptions.
- Secure Stripe Checkout.
- Webhook-verified activation.
- Automatic renewal management.
- Subscription cancellation and expiration handling.

</td>
</tr>
</table>

---

## THE VISUAL LANGUAGE

**A design system inspired by modern wedding editorial aesthetics.**

| Element | Design Direction |
|---|---|
| Primary Palette | Gold & Cream |
| Dark Theme | Rich charcoal and warm gold |
| Typography | Editorial headings and clean body text |
| Interface | Responsive, component-driven layouts |
| Interactions | Motion-powered transitions |
| Components | shadcn/ui with Base UI |

---

## UNDER THE HOOD

### Technology that brings WedPlan together.

<table>
<tr>
<td width="50%">

**FRONTEND**

- Next.js 16
- React 19
- TypeScript 5
- Tailwind CSS 4
- shadcn/ui
- Base UI
- Motion
- Lucide React

</td>
<td width="50%">

**BACKEND & SERVICES**

- Node.js
- Express.js
- MongoDB
- Better Auth
- JWT Authentication
- Stripe Checkout
- Stripe Webhooks
- ImgBB

</td>
</tr>
</table>

---

## SYSTEM ARCHITECTURE

### Two repositories. One connected application.

```text
                  WEDPLAN PLATFORM
                         │
             ┌───────────┴───────────┐
             │                       │
       NEXT.JS CLIENT           USER INTERFACE
             │
       AUTHENTICATION
        Better Auth
             │
          REST API
             │
       EXPRESS SERVER
             │
       JWT VERIFICATION
       ROLE MIDDLEWARE
             │
        MONGODB
             │
      ┌──────┴──────┐
      │             │
  DATA STORAGE   STRIPE
                 CHECKOUT
                 WEBHOOKS
```

**Client Repository**  
[github.com/riyad-devx/WedPlan-Client](https://github.com/riyad-devx/WedPlan-Client)

**Server Repository**  
[github.com/riyad-devx/WedPlan-Server](https://github.com/riyad-devx/WedPlan-Server)

---

## SECURITY & ACCESS CONTROL

Security is implemented at the server level, not just through frontend visibility.

| Security Layer | Implementation |
|---|---|
| Authentication | Better Auth |
| Session Security | HttpOnly Cookies |
| API Authentication | Short-lived JWT |
| Token Signing | EdDSA |
| Authorization | Role-based Middleware |
| Account Protection | Blocked-user verification |
| Payment Verification | Signed Stripe Webhooks |

Each protected dashboard and API operation independently verifies the user's session, role, and access permissions.

---

## SUBSCRIPTION ENGINE

### A complete monthly Premium lifecycle.

```text
      VENDOR SELECTS PREMIUM
                │
                ▼
        STRIPE CHECKOUT
                │
                ▼
       VERIFIED WEBHOOK
                │
                ▼
        PREMIUM ACTIVATED
                │
         ┌──────┴──────┐
         │             │
      RENEWAL       CANCELLATION
         │             │
         ▼             ▼
     EXTENDED      PERIOD ENDS
       ACCESS          │
                       ▼
                  FREE PLAN
```

**Supported events**

- `checkout.session.completed`
- `invoice.paid`
- `invoice.payment_failed`
- `customer.subscription.updated`
- `customer.subscription.deleted`

---

## PROJECT STRUCTURE

```text
wedplan-client/
│
├── app/
│   ├── (auth)/
│   ├── api/
│   ├── dashboard/
│   ├── services/
│   ├── unauthorized/
│   ├── error.tsx
│   ├── global-error.tsx
│   ├── loading.tsx
│   └── not-found.tsx
│
├── components/
├── lib/
├── public/
├── scripts/
│
├── next.config.ts
└── package.json
```

---

## RUN LOCALLY

**01 — Clone**

```bash
git clone https://github.com/riyad-devx/WedPlan-Client.git
cd WedPlan-Client
```

**02 — Install**

```bash
npm install
```

**03 — Configure `.env`**

```env
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=http://localhost:3000
BETTER_AUTH_DB_URL=

NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_APP_URL=http://localhost:3000

STRIPE_SECRET_KEY=
STRIPE_PREMIUM_PRICE_ID=
STRIPE_WEBHOOK_SECRET=

GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

IMGBB_API_KEY=
```

**04 — Start**

```bash
npm run dev
```

Open `http://localhost:3000`.

**Requirements:** Node.js 22+, npm, MongoDB, and the WedPlan Express API server. Stripe and ImgBB credentials are required for their respective integrations.

### Available Commands

| Command | Purpose |
|---|---|
| `npm run dev` | Development |
| `npm run build` | Production build |
| `npm run start` | Production server |
| `npm run lint` | Code quality |
| `npm run typecheck` | Type validation |
| `npm run format` | Code formatting |

---

## LIVE DEPLOYMENT

<div align="center">

### EXPERIENCE WEDPLAN

**From discovery to booking — everything in one place.**

<br />

[ **OPEN LIVE WEBSITE ↗** ](https://wedplan-client-gilt.vercel.app)

<br />

| SERVICE | DESTINATION |
|---|---|
| Frontend | [Vercel](https://wedplan-client-gilt.vercel.app) |
| Backend API | [API Server](https://wedplan-server-weld.vercel.app) |
| Database | MongoDB Atlas |
| Payments | Stripe |

</div>

---

<div align="center">

## THE DEVELOPER BEHIND WEDPLAN

### TAMIM MIA RIYAD

**Full Stack Developer**

Building modern web applications with a focus on clean architecture, secure systems, and meaningful user experiences.

[ GITHUB ↗ ](https://github.com/riyad-devx)

<br />

---

**DESIGNED WITH PURPOSE. BUILT WITH DEDICATION.**

*WedPlan — Thoughtfully built for life's most beautiful moments.*

</div>

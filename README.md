<div align="center">

# 💍 WedPlan

### Plan Your Perfect Wedding, All in One Place

A luxury wedding marketplace where couples discover trusted vendors,
book unforgettable services and manage their big day with elegance.

<br />

<p align="center">
  <img src="public/images/screenshots/homepage.png" alt="WedPlan homepage screenshot" width="100%" />
</p>

<br />

![Next.js](https://img.shields.io/badge/Next.js-16-0a0a0a?logo=next.js&logoColor=white)
![React](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=0a0a0a)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06b6d4?logo=tailwindcss&logoColor=white)
![Better Auth](https://img.shields.io/badge/Better_Auth-b08d57)
![MongoDB](https://img.shields.io/badge/MongoDB-47a248?logo=mongodb&logoColor=white)
![Stripe](https://img.shields.io/badge/Stripe-635bff?logo=stripe&logoColor=white)

<br />

**[🌐 Live Website](https://wedplan-client-gilt.vercel.app)** ·
**[⚙️ API Server](https://wedplan-server-weld.vercel.app)** ·
**[💻 Client Repository](https://github.com/riyad-devx/WedPlan-Client)** ·
**[🗄️ Server Repository](https://github.com/riyad-devx/WedPlan-Server)**

</div>

---

## ✨ Introduction

**WedPlan** is a full-stack wedding planning platform with a warm, editorial
Gold & Cream aesthetic. Couples browse an admin-curated marketplace of wedding
professionals, explore rich service pages and send booking requests. Vendors
manage their listings and appointments from a dedicated dashboard, while
administrators oversee users, services and payments.

The project is split into two repositories:

| Repository | Responsibility |
| --- | --- |
| **WedPlan Client** (this repo) | Next.js App Router UI, Better Auth, Stripe subscription checkout, MongoDB data access |
| **[WedPlan Server](https://github.com/riyad-devx/WedPlan-Server)** | Express API with JWT verification, role middleware, admin management and booking endpoints |

## 🌐 Live Project

| Service | URL |
| --- | --- |
| 💒 **Wedding Website** | https://wedplan-client-gilt.vercel.app |
| ⚙️ **API Server** | https://wedplan-server-weld.vercel.app |
| 💻 **Client Code** | https://github.com/riyad-devx/WedPlan-Client |
| 🗄️ **Server Code** | https://github.com/riyad-devx/WedPlan-Server |

## 🌟 Feature Highlights

| | Feature | What it does |
| --- | --- | --- |
| 💒 | **Curated Marketplace** | Browse approved, active wedding services in a responsive card grid |
| 🔎 | **Search & Discovery** | Search by service, vendor or keyword, filter by category and location, sort by price |
| 🖼️ | **Rich Service Pages** | Image gallery, vendor profile, pricing, location and an integrated booking form |
| 📩 | **Booking Requests** | Customers request a date; duplicate requests for the same service and date are rejected |
| 👰 | **Customer Dashboard** | Overview statistics, my bookings, cancel pending requests, profile settings |
| 🏪 | **Vendor Dashboard** | Manage services (create, edit, delete, availability), accept or reject booking requests |
| 🛡️ | **Admin Console** | Manage users (block/unblock), services (approve, reject, activate, delete) and transactions |
| 👑 | **Premium Subscription** | Monthly Stripe subscription for unlimited services and the Premium vendor badge |
| 🔐 | **Role-aware Security** | Customer, vendor and admin areas protected on the server, plus blocked-user protection |
| 🌙 | **Wedding Theme** | Gold, Cream and Dark palette with light/dark mode and motion-driven details |

## 🧰 Technology Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack) |
| Language | TypeScript 5 |
| UI | React 19, Tailwind CSS 4, shadcn/ui (`base-nova`) on Base UI, Lucide icons |
| Animation | Motion |
| Authentication | Better Auth (MongoDB adapter, JWT plugin, Google OAuth) |
| Database | MongoDB |
| Payments | Stripe Checkout subscriptions + webhooks |
| Media | ImgBB image hosting |
| API | Express server in the [WedPlan Server](https://github.com/riyad-devx/WedPlan-Server) repository |

## 🚀 Getting Started

### Prerequisites

- **Node.js 22+** and npm
- A **MongoDB** database (local or Atlas)
- A running **[WedPlan Server](https://github.com/riyad-devx/WedPlan-Server)** for the admin API features
- Optional: Stripe account (test mode) and an ImgBB API key

### Installation

```bash
git clone https://github.com/riyad-devx/WedPlan-Client.git
cd WedPlan-Client
npm install
```

Create `.env` in the project root (see the table below), then start the app:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Environment Variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `BETTER_AUTH_SECRET` | ✅ | Signs sessions and JWTs |
| `BETTER_AUTH_URL` | ✅ | Public origin of the app (`http://localhost:3000` in development) |
| `BETTER_AUTH_DB_URL` | ✅ | MongoDB connection string |
| `NEXT_PUBLIC_API_URL` | ✅ | Origin of the Express API server |
| `NEXT_PUBLIC_APP_URL` | ➖ | Canonical app URL used for Stripe success/cancel redirects |
| `STRIPE_SECRET_KEY` | ✅ | Stripe secret key (test mode for development) |
| `STRIPE_PREMIUM_PRICE_ID` | ✅ | Monthly recurring Premium price |
| `STRIPE_WEBHOOK_SECRET` | ✅ | Signing secret of the Stripe webhook endpoint |
| `GOOGLE_CLIENT_ID` | ➖ | Enables Google sign-in when set |
| `GOOGLE_CLIENT_SECRET` | ➖ | Google OAuth secret |
| `IMGBB_API_KEY` | ✅ | Image uploads for services and profiles |

> ⚠️ Never commit your `.env` file. It is already ignored by `.gitignore`.

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Lint the project with ESLint |
| `npm run typecheck` | Type-check with TypeScript |
| `npm run format` | Format TypeScript files with Prettier |

## 📁 Project Structure

```text
wedplan-client/
├── app/                      # App Router
│   ├── (auth)/               # Sign in / sign up
│   ├── api/                  # Route handlers (bookings, services, upload, stripe webhook, admin proxies...)
│   ├── dashboard/            # Role-based dashboards (customer, vendor, admin)
│   ├── services/             # Public marketplace and service details
│   ├── unauthorized/         # 403 page
│   ├── error.tsx             # Root error boundary
│   ├── global-error.tsx      # Last-resort error boundary
│   ├── loading.tsx           # Route loading UI
│   └── not-found.tsx         # Custom 404
├── components/               # UI primitives, navbar, footer, home, services, dashboard
├── lib/                      # Auth, MongoDB, Stripe, subscription sync, server helpers and types
├── public/images/wedding/    # Hero and category artwork
├── scripts/                  # Demo data import and image helper scripts
└── next.config.ts            # Security headers and Next.js configuration
```

## 🔐 Authentication & Roles

Authentication is handled by **Better Auth** with the MongoDB adapter
(`lib/auth.ts`):

- Email & password registration with a shared password policy.
- Optional **Google OAuth** when `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` are configured.
- A **JWT plugin** issues short-lived EdDSA tokens (HttpOnly `wedplan.jwt` cookie) that are forwarded to the Express API as Bearer tokens.
- Roles and plans are server-controlled fields (`input: false`) and can never be set by a client.
- Blocked accounts lose dashboard access immediately.

| Area | Customer | Vendor | Admin |
| --- | :---: | :---: | :---: |
| Browse marketplace | ✅ | ✅ | ✅ |
| Create booking requests | ✅ | — | — |
| Cancel own pending booking | ✅ | — | — |
| Manage own services | — | ✅ | — |
| Accept / reject booking requests | — | ✅ | — |
| Premium subscription | — | ✅ | — |
| Admin console (users, services, transactions) | — | — | ✅ |

Every dashboard layout verifies the session, role and blocked status on the
server, and every API route repeats the check independently.

## 💳 Stripe Subscription

Premium is a **monthly Stripe subscription** (hosted Checkout,
`mode: "subscription"`).

| Piece | Implementation |
| --- | --- |
| Checkout | `app/api/checkout_sessions/route.ts` – vendor-only, reuses the Stripe customer, blocks duplicate active subscriptions |
| Activation | Only after a signature-verified webhook re-fetches the subscription from Stripe |
| Renewals | `invoice.paid` extends the period; each invoice is recorded once (unique invoice id) |
| Failed payments | `invoice.payment_failed` marks the subscription past due; access lasts until the paid period ends |
| Cancellation | `customer.subscription.updated` with cancel-at-period-end; Premium stays until the paid period expires |
| Expiration | `customer.subscription.deleted` (plus a lazy check) downgrades the vendor to Free |

**Webhook events handled:** `checkout.session.completed`, `invoice.paid`,
`invoice.payment_failed`, `customer.subscription.updated`,
`customer.subscription.deleted`.

**Local webhook testing:**

```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

## ☁️ Deployment Guide

1. **Database** – create a MongoDB deployment and copy its connection string into `BETTER_AUTH_DB_URL`.
2. **API server** – deploy the [WedPlan Server](https://github.com/riyad-devx/WedPlan-Server) and note its public origin; set `NEXT_PUBLIC_API_URL` to it.
3. **Client** – deploy this Next.js app to any Node-compatible host (for example Vercel) and configure every environment variable from the table above.
4. **Auth URLs** – set `BETTER_AUTH_URL` (and `NEXT_PUBLIC_APP_URL`) to the deployed client origin.
5. **Stripe** – add a webhook endpoint pointing to `<your-client-origin>/api/stripe/webhook` with the events listed above, then set `STRIPE_WEBHOOK_SECRET` to that endpoint's signing secret.
6. **Google OAuth (optional)** – add the deployed origin to the authorized redirect URIs of your Google OAuth client.

---

<div align="center">

**Made with ❤️ for modern love stories.**

*WedPlan — thoughtfully built for the most important day of your life.*

</div>

# 💍 WedPlan
### A Complete Wedding Planning & Vendor Marketplace Platform

**Plan your perfect wedding. Discover trusted professionals. Manage every detail in one place.**

WedPlan is a full-stack wedding planning platform that connects couples with professional wedding vendors through a curated marketplace. It provides dedicated dashboards, secure booking workflows, vendor management, and monthly premium subscriptions — all wrapped in an elegant, modern experience.

<p align="center">
  <img src="public/images/screenshots/homepage.png" alt="WedPlan Homepage" width="100%" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16-000000?logo=next.js&logoColor=white" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white" />
  <img src="https://img.shields.io/badge/Better_Auth-Secure_Authentication-B08D57" />
  <img src="https://img.shields.io/badge/MongoDB-Database-47A248?logo=mongodb&logoColor=white" />
  <img src="https://img.shields.io/badge/Stripe-Payments-635BFF?logo=stripe&logoColor=white" />
</p>

<p align="center">
  <a href="https://wedplan-client-gilt.vercel.app"><strong>🌐 Live Website</strong></a> ·
  <a href="https://wedplan-server-weld.vercel.app"><strong>⚙️ API Server</strong></a> ·
  <a href="https://github.com/riyad-devx/WedPlan-Client"><strong>💻 Client Repository</strong></a> ·
  <a href="https://github.com/riyad-devx/WedPlan-Server"><strong>🗄️ Server Repository</strong></a>
</p>

---

## ✨ Overview

WedPlan is designed to simplify the wedding planning experience by bringing customers, vendors, and administrators together on a single platform.

The platform supports three distinct user roles, each with dedicated functionality and access control.

- **Customers** can discover wedding services, explore vendor profiles, submit booking requests, and track their bookings.
- **Vendors** can publish services, manage availability, respond to booking requests, and upgrade to a Premium subscription.
- **Administrators** can manage users, review vendor services, control marketplace activity, and monitor transactions.

The application follows a **separate client-server architecture**, keeping the frontend and backend in independently maintained repositories.

## 🌟 Key Features

### 💒 Wedding Marketplace
- Browse approved and active wedding services.
- Search by service name, vendor, or keyword.
- Filter services by category and location.
- Sort services by price.
- Explore detailed service pages with image galleries, pricing, and vendor information.

### 👰 Customer Experience
- Personalized customer dashboard.
- Submit wedding service booking requests.
- View booking details and request status.
- Cancel pending booking requests.
- Manage profile information.
- View booking statistics.

### 🏪 Vendor Management
- Dedicated vendor dashboard.
- Create, update, and delete service listings.
- Manage service availability.
- Submit services for administrator approval.
- Accept or reject customer booking requests.
- Monitor service performance and booking activity.
- Upgrade to Premium for unlimited service listings.

### 🛡️ Administrator Console
- Manage and search registered users.
- Block and unblock accounts.
- Review, approve, and reject vendor services.
- Activate, deactivate, and delete service listings.
- Monitor platform transactions.

### 💳 Premium Subscription
- Monthly recurring Stripe subscriptions.
- Secure hosted Stripe Checkout.
- Webhook-based subscription verification.
- Automatic subscription renewal handling.
- Failed payment and past-due status management.
- Cancellation at the end of the current billing period.
- Automatic Premium expiration and Free plan downgrade.

### 🔐 Authentication & Security
- Email and password authentication.
- Optional Google OAuth integration.
- Secure session management with Better Auth.
- JWT-based authentication for the Express API.
- Server-side role-based authorization.
- Protected dashboard routes and API endpoints.
- Blocked-account access protection.
- Server-controlled user roles and subscription plans.

### 🎨 User Interface
- Elegant Gold & Cream wedding-inspired design.
- Light and Dark themes.
- Responsive layouts for desktop, tablet, and mobile.
- Reusable UI components.
- Smooth animations and interactive details.
- Dedicated dashboard layouts for each user role.

## 🧰 Technology Stack

| Category | Technologies |
|---|---|
| Frontend Framework | Next.js 16, React 19 |
| Language | TypeScript 5 |
| Styling | Tailwind CSS 4 |
| UI Components | shadcn/ui, Base UI |
| Icons | Lucide React |
| Animation | Motion |
| Authentication | Better Auth |
| Database | MongoDB |
| Backend | Node.js, Express.js |
| API Security | JWT, Role-Based Middleware |
| Payments | Stripe Checkout, Webhooks |
| Image Hosting | ImgBB |
| Deployment | Vercel |

## 🏗️ Application Architecture

WedPlan uses a separate client-server architecture.

| Repository | Responsibilities |
|---|---|
| **[WedPlan Client](https://github.com/riyad-devx/WedPlan-Client)** | Next.js frontend, Better Auth, dashboard interfaces, Stripe subscription integration, and MongoDB data access. |
| **[WedPlan Server](https://github.com/riyad-devx/WedPlan-Server)** | Express.js REST API, JWT verification, role-based middleware, booking operations, and administrator management. |

**Application Flow**

`Customer / Vendor / Admin → Next.js Client → Express API → MongoDB`

Stripe Checkout and webhooks handle the subscription payment lifecycle.

## 👥 Role & Permission Overview

| Functionality | Customer | Vendor | Admin |
|---|:---:|:---:|:---:|
| Browse Services | ✅ | ✅ | ✅ |
| Submit Bookings | ✅ | — | — |
| Cancel Pending Bookings | ✅ | — | — |
| Manage Own Services | — | ✅ | — |
| Manage Booking Requests | — | ✅ | — |
| Premium Subscription | — | ✅ | — |
| Manage Users | — | — | ✅ |
| Approve / Reject Services | — | — | ✅ |
| Monitor Transactions | — | — | ✅ |

All protected operations are validated on the server rather than relying only on frontend restrictions.

## 💳 Stripe Subscription Lifecycle

WedPlan implements a monthly recurring subscription model for Premium vendors.

| Event | System Behavior |
|---|---|
| Checkout | Creates a Stripe subscription through hosted Checkout. |
| Activation | Activates Premium after signature-verified webhook confirmation. |
| Successful Renewal | Extends the subscription period and records the invoice once. |
| Failed Payment | Marks the subscription as past due. |
| Cancellation | Keeps Premium access until the paid period ends. |
| Expiration | Automatically downgrades the vendor to the Free plan. |

**Supported Stripe Webhook Events**

- `checkout.session.completed`
- `invoice.paid`
- `invoice.payment_failed`
- `customer.subscription.updated`
- `customer.subscription.deleted`

## 🔐 Authentication & Authorization

Better Auth handles authentication, while JWT-based verification secures communication between the client and Express API.

Key security practices include:

- Secure session handling.
- Short-lived EdDSA-signed JWTs.
- HttpOnly authentication cookies.
- Server-controlled roles and subscription plans.
- Independent authorization checks in API endpoints.
- Protected customer, vendor, and administrator dashboards.
- Blocked-user access restrictions.

## 📁 Project Structure

```text
wedplan-client/
│
├── app/
│   ├── (auth)/                 # Authentication pages
│   ├── api/                    # API routes and integrations
│   ├── dashboard/              # Role-based dashboards
│   ├── services/               # Marketplace and service details
│   ├── unauthorized/           # Access denied page
│   ├── error.tsx               # Error boundary
│   ├── global-error.tsx        # Global error handling
│   ├── loading.tsx             # Loading UI
│   └── not-found.tsx           # Custom 404 page
│
├── components/                 # Reusable UI components
├── lib/                        # Auth, database, Stripe and helpers
├── public/                     # Static assets and images
├── scripts/                    # Utility and seed scripts
│
├── next.config.ts
├── package.json
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Node.js 22 or later
- npm
- MongoDB database
- WedPlan Express API server
- Stripe account (for subscription testing)
- ImgBB API key

### 1. Clone the Repository

```bash
git clone https://github.com/riyad-devx/WedPlan-Client.git

cd WedPlan-Client
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the project root.

```env
# Authentication
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=http://localhost:3000

# Database
BETTER_AUTH_DB_URL=

# Backend API
NEXT_PUBLIC_API_URL=http://localhost:5000

# Application URL
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Stripe
STRIPE_SECRET_KEY=
STRIPE_PREMIUM_PRICE_ID=
STRIPE_WEBHOOK_SECRET=

# Google OAuth (Optional)
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

# Image Hosting
IMGBB_API_KEY=
```

**Important:** Never commit your `.env` file or expose secret keys in client-side code.

### 4. Start the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript checks |
| `npm run format` | Format code using Prettier |

## ☁️ Deployment

The application is deployed using Vercel, MongoDB Atlas, and Stripe.

| Component | Deployment |
|---|---|
| Frontend | Vercel |
| Backend API | Vercel |
| Database | MongoDB Atlas |
| Payment Processing | Stripe |

For production deployment:

1. Configure the MongoDB connection string.
2. Deploy the Express API server.
3. Configure the frontend environment variables.
4. Set the production authentication and application URLs.
5. Configure the Stripe webhook endpoint.
6. Add the production domain to Google OAuth settings if Google sign-in is enabled.

**Live Application:**  
https://wedplan-client-gilt.vercel.app

**API Server:**  
https://wedplan-server-weld.vercel.app

---

## 👨‍💻 Developer

**Tamim Mia Riyad**

Full Stack Developer | Computer Science & Technology Student

Interested in building modern, secure, scalable, and user-focused web applications.

<p align="left">
  <a href="https://github.com/riyad-devx">
    <img src="https://img.shields.io/badge/GitHub-Profile-181717?style=for-the-badge&logo=github&logoColor=white" />
  </a>
  <a href="https://github.com/riyad-devx/WedPlan-Client">
    <img src="https://img.shields.io/badge/Client-Repository-000000?style=for-the-badge&logo=github&logoColor=white" />
  </a>
  <a href="https://github.com/riyad-devx/WedPlan-Server">
    <img src="https://img.shields.io/badge/Server-Repository-000000?style=for-the-badge&logo=github&logoColor=white" />
  </a>
</p>

---

<p align="center">
  **Made with ❤️ and dedication.**
  
  *WedPlan — Thoughtfully built for life's most beautiful moments.*
</p>

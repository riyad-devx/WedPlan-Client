# 💍 WedPlan — Wedding Planning Platform

<p align="center">
  <img src="public/images/wedding/hero-couple.jpg" alt="WedPlan Wedding Banner" width="100%" />
</p>

<h1 align="center">WedPlan</h1>

<p align="center">
  <strong>Plan Your Perfect Wedding, All in One Place.</strong>
</p>

<p align="center">
  A modern wedding planning platform that connects couples with professional wedding service providers.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js" alt="Next.js" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/MongoDB-Database-47A248?style=for-the-badge&logo=mongodb" alt="MongoDB" />
  <img src="https://img.shields.io/badge/Stripe-Payments-635BFF?style=for-the-badge&logo=stripe" alt="Stripe" />
</p>

<p align="center">
  <a href="https://github.com/riyad-devx/WedPlan-Client">Client Repository</a>
  •
  <a href="https://github.com/riyad-devx/WedPlan-Server">Server Repository</a>
</p>

---

## 📖 Introduction

**WedPlan** is a full-stack wedding planning platform designed to make wedding preparation easier, smarter, and more organized.

It connects customers with wedding service providers, allowing customers to discover services, submit booking requests, and manage their wedding plans from one place.

Service providers can manage their services, handle booking requests, and upgrade their accounts through a Premium subscription. Administrators manage users, services, and transactions through a dedicated dashboard.

The project follows a separate client-server architecture.

## ✨ Key Features

### 👰 Customer Features

- Browse approved wedding services.
- Search and filter services by category and location.
- View detailed service information.
- Submit wedding service booking requests.
- Track booking request status.
- Cancel pending booking requests.
- Manage personal profile.
- Access a personalized customer dashboard.

### 💼 Vendor Features

- Create and manage vendor profiles.
- Add wedding services.
- Update and delete services.
- Submit services for admin approval.
- Manage service availability.
- Receive and manage customer booking requests.
- Accept or reject pending booking requests.
- Upgrade to a Premium subscription.
- Access a dedicated vendor dashboard.

### 🛡️ Admin Features

- Access a dedicated admin dashboard.
- View and manage users.
- Search and filter users.
- Block and manage user accounts.
- Review vendor services.
- Approve or reject submitted services.
- View transaction information.
- Manage platform activities.

### 💳 Premium Subscription

- Stripe-powered subscription checkout.
- Monthly Premium subscription.
- Subscription status management.
- Webhook-based subscription updates.
- Payment and renewal event handling.
- Subscription cancellation and expiration handling.

### 🔐 Authentication & Security

- Secure authentication with Better Auth.
- Email and password authentication.
- Google authentication.
- JWT-based API authentication.
- Role-based access control.
- Protected customer, vendor, and admin routes.
- Server-side permission verification.
- Protected administrative operations.

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| Next.js 16 | Frontend framework |
| React 19 | User interface |
| TypeScript | Type safety |
| Tailwind CSS 4 | Styling |
| Shadcn UI / Base UI | UI components |
| Better Auth | Authentication |
| MongoDB | Database |
| Express.js | Backend API |
| Stripe | Subscription payments |
| Motion | Animations |
| ImgBB | Image hosting |
| Lucide React | Icons |

---

## 🖥️ Project Architecture

WedPlan uses a separate client-server architecture.

```text
WedPlan/
│
├── WedPlan-Client/
│   ├── app/
│   ├── components/
│   ├── lib/
│   ├── public/
│   ├── scripts/
│   ├── next.config.ts
│   └── package.json
│
└── WedPlan-Server/
    ├── routes/
    ├── middleware/
    ├── config/
    ├── index.js
    └── package.json
```

> The client and server are maintained in separate GitHub repositories.

## 🚀 Getting Started

Follow these instructions to run the client application locally.

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- Git
- A running WedPlan backend server
- MongoDB connection

### 1. Clone the Client Repository

```bash
git clone https://github.com/riyad-devx/WedPlan-Client.git
```

### 2. Navigate to the Project

```bash
cd WedPlan-Client
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env.local` file in the client root directory.

Add the required environment variables:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000

BETTER_AUTH_SECRET=your_better_auth_secret
BETTER_AUTH_URL=http://localhost:3000

GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

NEXT_PUBLIC_IMGBB_API_KEY=your_imgbb_api_key

STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret
STRIPE_PREMIUM_PRICE_ID=your_stripe_price_id
```

**Important:** Replace the example values with your own credentials. Never commit environment files or expose secret keys publicly.

### 5. Run the Development Server

```bash
npm run dev
```

Open your browser:

```text
http://localhost:3000
```

---

## 🔑 User Roles

WedPlan supports three different user roles.

| Feature | Customer | Vendor | Admin |
|---|:---:|:---:|:---:|
| Browse Services | ✅ | ✅ | ✅ |
| Search Services | ✅ | ✅ | ✅ |
| Create Booking | ✅ | ❌ | ❌ |
| Manage Bookings | ✅ | ✅ | ❌ |
| Add Services | ❌ | ✅ | ❌ |
| Manage Own Services | ❌ | ✅ | ❌ |
| Manage Users | ❌ | ❌ | ✅ |
| Approve Services | ❌ | ❌ | ✅ |
| View Transactions | ❌ | ❌ | ✅ |
| Manage Subscription | ❌ | ✅ | ❌ |

---

## 💳 Subscription Workflow

Vendors can subscribe to the Premium plan using Stripe.

The subscription workflow includes:

1. Vendor selects the Premium plan.
2. The application creates a Stripe Checkout session.
3. Vendor completes payment through Stripe.
4. Stripe sends webhook events to the backend.
5. The backend verifies webhook signatures.
6. Subscription status is synchronized with the database.
7. Renewal, cancellation, failed payment, and expiration events are handled.

Webhook testing can be performed locally using the Stripe CLI.

---

## 🔒 Security

Security is an important part of WedPlan.

- Authentication is handled by Better Auth.
- Protected APIs verify user identity.
- Role-based authorization protects restricted operations.
- Administrative actions require admin permissions.
- Sensitive credentials are stored in environment variables.
- Stripe webhook signatures are verified.
- Users can only manage resources they are authorized to access.

---

## 📸 Screenshots

The project includes wedding-themed visual assets in the `public/images/wedding/` directory.

Application screenshots can be added here after capturing the final deployed interface.

---

## 🌐 Repositories

| Repository | Description |
|---|---|
| [WedPlan Client](https://github.com/riyad-devx/WedPlan-Client) | Next.js frontend application |
| [WedPlan Server](https://github.com/riyad-devx/WedPlan-Server) | Express.js backend API |

---

## 👨‍💻 Developer

**Tamim Mia Riyad**

Full Stack Developer

- GitHub: [riyad-devx](https://github.com/riyad-devx)
- LinkedIn: [md-riyad32](https://www.linkedin.com/in/md-riyad32/)

---

<p align="center">
  Made with ❤️ for better wedding planning.
</p>

<p align="center">
  <strong>WedPlan — Your Dream Wedding Starts Here.</strong>
</p>

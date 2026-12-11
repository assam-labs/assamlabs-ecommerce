<img src="https://cdn.assamlabs.com/assam-labs-logo-1784269335569.svg" alt="Assam Labs Ecommerce Logo" width="56" />

# Assam Labs Ecommerce

**A complete, production-ready, open-source e-commerce platform built on Payload CMS and Next.js.**  
Skip the recurring SaaS fees and weeks of boilerplate wiring. Launch a self-hosted store with **Razorpay payments, Shiprocket live shipping, Google OAuth, reviews, a full blog CMS, and a redesigned storefront** — configured purely through environment variables.

![Payload CMS](https://img.shields.io/badge/Payload_CMS-3.x-000000?style=flat-square)
![Next.js](https://img.shields.io/badge/Next.js-App_Router-000000?style=flat-square&logo=next.js&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-316192?style=flat-square&logo=postgresql&logoColor=white)
![Razorpay](https://img.shields.io/badge/Razorpay-Payments-02042B?style=flat-square&logo=razorpay&logoColor=3395FF)
![Shiprocket](https://img.shields.io/badge/Shiprocket-Shipping-7451EB?style=flat-square)
![Cloudflare R2](https://img.shields.io/badge/Cloudflare_R2-Storage-F38020?style=flat-square&logo=cloudflare&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-2ea44f?style=flat-square)

<br />

<!-- Replace with your full-width hero storefront screenshot or demo GIF -->
<img src="./.github/assets/landing-page-demo.gif" alt="Assam Labs Ecommerce Storefront Preview" width="100%" />

## Lead Developer & Credits

<table>
  <tr>
    <td align="center" width="120">
      <a href="https://github.com/nat-ork">
        <img src="https://cdn.assamlabs.com/rohit-singh-profile-20260719-d94bb61b.webp" width="90" alt="Lead Developer" /><br />
      </a>
    </td>
    <td>
      <strong>Rohit Singh</strong> — <em>Lead Developer & Creator</em><br />
      Special thanks to the lead developer behind <strong>Assam Labs Ecommerce</strong> for architecting the storefront, building the integrations, and maintaining the project.<br /><br />
      <a href="https://www.rohitsingh.pro/">Profile</a> · <a href="https://www.assamlabs.com/author/rohit-singh">Assam Labs</a>
    </td>
  </tr>
</table>

| 📚 Official Documentation                                                  | 🚀 Live Demo                                                  | ⚡ Quick Start                                                             | 🐛 Issues & Feedback                                                           |
| :------------------------------------------------------------------------- | :------------------------------------------------------------ | :------------------------------------------------------------------------- | :----------------------------------------------------------------------------- |
| [**Read the Full Docs »**](https://docs.assamlabs.com/assamlabs-ecommerce) | [**View Storefront »**](https://ecommerce-demo.assamlabs.com) | [**Installation Guide »**](https://docs.assamlabs.com/assamlabs-ecommerce) | [**Report a Bug »**](https://github.com/assam-labs/assamlabs-ecommerce/issues) |

> **Official Documentation:** Looking for detailed setup guides, architecture breakdowns, and integration walkthroughs? Read the **[Assam Labs Ecommerce Docs](https://docs.assamlabs.com/assamlabs-ecommerce)** for the complete and most up-to-date reference.

---

## Table of Contents

- [Why Assam Labs Ecommerce?](#why-assam-labs-ecommerce)
- [Product Showcase](#product-showcase)
- [Complete Feature Breakdown](#complete-feature-breakdown)
- [Assam Labs Ecommerce vs. Official Payload Ecommerce](#assam-labs-ecommerce-vs-official-payload-ecommerce)
- [Upstream Bug Fixes](#upstream-bug-fixes)
- [Tech Stack & Pre-Wired Integrations](#tech-stack--pre-wired-integrations)
- [Prerequisites](#prerequisites)
- [Quick Installation](#quick-installation)
- [Growing Beyond India & Contributing](#growing-beyond-india--contributing)
- [License](#license)

---

## Why Assam Labs Ecommerce?

Launching an online store usually forces a bad trade-off: pay compounding monthly subscriptions and plugin fees on hosted SaaS platforms, or spend weeks assembling plugins, fixing template bugs, and designing a storefront from scratch on open-source starters.

**Assam Labs Ecommerce eliminates that gap.** Built on top of `@payloadcms/plugin-ecommerce`, it ships as a cohesive, production-ready storefront and admin backend:

- **Zero Code-Level Configuration:** Razorpay, Shiprocket, Google OAuth, Cloudflare R2, and Resend are already implemented and wired together. Drop your credentials into `.env`, run `pnpm dev`, and start adding products.
- **Purpose-Built for Indian E-Commerce (Adaptable Globally):** Native INR pricing, Razorpay checkout, Shiprocket live courier rates, PIN code delivery checks, volumetric package calculations, and domestic pickup address workflows work out of the box—while remaining 100% open source for developers worldwide to adapt to their local markets.
- **Built for Both Store Owners & Developers:** Store owners can manage products, branding, favicons, shipping rules, pages, blogs, and orders directly from the Payload Admin Panel with no coding required. Developers get clean, full-stack Next.js + Payload source code with zero vendor lock-in.

---

## Product Showcase

### Storefront & Shop Page

A clean, responsive catalog layout with built-in pagination, category navigation, and gallery-powered product cards.

<img src="./.github/assets/shop-page.webp" alt="Assam Labs Ecommerce Storefront and Shop Page" width="100%" />

<br />

### Product Experience & Customer Trust

Structured product pages designed for readability and conversion.

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="./.github/assets/product-page-demo.gif" alt="Product Page with Two-Column Product Details and Info" width="100%" />
      <br /><br />
      <strong>Product Page &amp; Rich Descriptions</strong><br />
      <sub>Variant selection, pricing, and a dedicated two-column Lexical content layout.</sub>
    </td>
    <td width="50%" valign="top">
      <img src="./.github/assets/pin-check-review.gif" alt="Product Page with Reviews, and Shiprocket PIN Code Delivery Check" width="100%" />
      <br /><br />
      <strong>Reviews &amp; PIN Code Delivery Check</strong><br />
      <sub>Live Shiprocket delivery estimates and verified customer ratings on the product page.</sub>
    </td>
  </tr>
</table>

<br />

### Redesigned Cart & Checkout Flow

<table>
  <tr>
    <td width="38%" valign="middle">
      <strong>Built for Smooth Indian Checkouts</strong>
      <p>A structured, distraction-free purchasing flow backed by server-side validation.</p>
      <ul>
        <li><strong>Free Shipping Progress:</strong> Live cart indicator toward your configured threshold.</li>
        <li><strong>Live Courier Rates:</strong> Automatic Shiprocket rate calculation using item weight and volumetric dimensions.</li>
        <li><strong>Razorpay Ready:</strong> Pre-wired INR checkout with clean order receipts.</li>
      </ul>
    </td>
    <td width="62%" valign="middle">
      <img src="./.github/assets/checkout-page.webp" alt="Redesigned Cart with Free Shipping Progress and Razorpay Checkout" width="100%" />
    </td>
  </tr>
</table>

<br />

### Payload CMS Admin Panel

Manage products, categories, blogs, dynamic favicons, shipping rules, pickup addresses, and **API-backed live inventory** from a single dashboard—no code changes needed.

## <img src="./.github/assets/admin-panel-demo.gif" alt="Payload CMS Admin Panel with Site Settings and Live Inventory" width="100%" />

## Complete Feature Breakdown

### 🛍️ Redesigned Storefront & Product Experience

- **Modern Shop Page:** Redesigned product listing with built-in pagination and consistent card layouts powered by product gallery images.
- **High-Conversion Product Page:** Structured buy box with variant selection, pricing, ratings, delivery estimates, and related products.
- **Two-Column Product Descriptions:** Dedicated Lexical-based rich-text description layout separated from the main product details for comfortable reading.
- **Improved Product Search:** Fast, reliable product discovery with fixed plain-text indexing for Lexical product descriptions.
- **Rich Categories:** Organize catalogs with category images and dedicated storefront category showcase blocks.
- **Responsive by Default:** Consistent shopping experience across desktop, tablet, and mobile viewports.

### 🧱 Block-Based Page Builder, Blog & SEO

- **Growing Block Library:** Build and arrange storefront pages directly from Payload CMS using Hero Blocks, Featured Product Blocks, Product Display Blocks, Category Image & Name Blocks, Promotional Banner Blocks (with interactive item pointers), and Search Blocks.
- **Built-in Blog System:** Complete blog backend and frontend supporting rich structured content, SEO metadata, and structured data to drive organic traffic.
- **Navigation & Sitemap Controls:** Manage navigation links manually in the CMS with per-link search-engine indexing controls and automatic sitemap inclusion.

### 🎨 Dynamic Store Branding (No Code Changes)

- **Header & Footer Globals:** Extended header controls and a completely rebuilt **Site Footer** global for managing store logo, site name visibility, tagline visibility, and navigation links.
- **Dynamic Favicon Management:** Upload and update your website favicon directly from Site Settings in the Payload Admin Panel—loaded dynamically on the frontend.

### 💳 Payments & Checkout

- **Razorpay Integration:** Pre-configured payment gateway supporting Indian payment workflows (switch between test and live keys via `.env`).
- **Redesigned Cart & Checkout:** Structured purchasing flow with backend checkout validation and transparent order/shipping charge breakdowns.
- **INR Currency Support:** Currency handling and pricing displays adapted across the storefront and checkout for the Indian market.

### 🚚 Advanced Shipping Engine (Shiprocket + Custom Rules)

- **Live Courier Rates:** Automatically fetch real-time shipping options and charges from **Shiprocket** during checkout.
- **Custom Volumetric & Weight Calculation:** Built-in package calculation algorithm that combines item weight and volumetric dimensions—supporting both general product dimensions and variant-specific dimensions.
- **Product-Page PIN Code Check:** Customers can enter their PIN code directly on the product page to check delivery availability, estimated charges, and delivery timelines before adding to cart.
- **Flexible Shipping Controls:** Configure a **Fixed Shipping Price** or a **Free Shipping Threshold** directly in Site Settings—complete with a live **Free Shipping Progress Indicator** in the storefront cart.
- **Shipping Quote Validity:** Quotes are persisted in the backend with defined validity periods so expired rates are never applied.
- **Pickup Address Management:** Configure a default pickup address in Site Settings and manage pickup addresses in the Admin Panel.
- **Integrated Shipment Tracking:** Once an order is dispatched and its AWB is updated in the admin workflow, live Shiprocket tracking automatically appears in the customer's order section.

### 📦 Orders, Receipts & Transactional Emails

- **Professional Order IDs:** Replaces raw sequential IDs with a clean, production-grade order ID format.
- **Detailed Order Receipts:** Clear charge breakdowns accessible to customers on their orders.
- **Automated Order Confirmation Emails:** Powered by **Resend**, automatically sending customers an email with order details, full receipt breakdown, and your store's uploaded logo.
- **Redesigned Customer Orders Page:** Polished order history interface with pagination, order details, and shipment tracking.

### 🔐 Customer Auth, Reviews & Admin Operations

- **Google OAuth Authentication:** Replaces public email/password registration with Google OAuth authentication, reducing fake accounts and spam registrations.
- **Product Reviews & Ratings:** Customers can submit reviews and star ratings, displayed on product pages and across product cards.
- **Live Inventory Display:** Custom read-only admin field that fetches real-time available stock from the main product document via a dedicated API route—eliminating stale draft-version stock counts.
- **One-Click Inventory Refresh:** Refresh live stock counts directly inside the product editor without reloading the page.

---

## Assam Labs Ecommerce vs. Official Payload Ecommerce

Assam Labs Ecommerce retains the full power of `@payloadcms/plugin-ecommerce` while adding the storefront, integrations, and operational tooling required to run a real store.

| Feature                  | Payload Ecommerce (Official)   | Assam Labs Ecommerce                                                                                                                              |
| :----------------------- | :----------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Storefront UI**        | Basic starter template         | Redesigned Shop (paginated), Product, Cart, Checkout & Orders                                                                                     |
| **Product Descriptions** | Standard content block         | Dedicated two-column Lexical editor layout                                                                                                        |
| **Page Builder Blocks**  | Basic blocks                   | Extensive, growing block library — Hero, Featured Products, Product Displays, Category Images & Names, Banners w/ Item Pointers, Search, and more |
| **Payments**             | Configurable (Stripe template) | Pre-wired **Razorpay** integration (INR)                                                                                                          |
| **Shipping Rates**       | —                              | **Shiprocket** live rates + custom weight/volumetric algorithm                                                                                    |
| **Shipping Controls**    | —                              | PIN code delivery estimates, Fixed Shipping, Free Shipping threshold & cart progress bar, Pickup Addresses, Quote validity                        |
| **Shipment Tracking**    | —                              | Integrated **Shiprocket** AWB tracking in customer orders                                                                                         |
| **Authentication**       | Open email/password            | **Google OAuth** (eliminates spam signups)                                                                                                        |
| **Reviews & Ratings**    | —                              | Built-in customer reviews & star ratings across product displays                                                                                  |
| **Blog & SEO**           | —                              | Full Blog CMS, structured data, sitemap & navigation indexing controls                                                                            |
| **Store Branding**       | Basic header/footer            | Logo, site name/tagline toggles, rebuilt Footer globals, **Dynamic Favicon**                                                                      |
| **Orders & Emails**      | Basic order records            | Upgraded Order IDs, charge receipts & **Resend** confirmation emails w/ logo                                                                      |
| **Admin Inventory**      | Standard inventory field       | **Live Inventory Display** (API-backed) + manual refresh button                                                                                   |

> For the complete side-by-side feature classification matrix, see the **[Feature Comparison Guide](https://docs.assamlabs.com/assamlabs-ecommerce/feature-comparison)**.

---

## Upstream Bug Fixes

Built against `@payloadcms/plugin-ecommerce` `v3.85.1`, Assam Labs Ecommerce fixes and adapts several bugs discovered in the official template:

<details>
<summary><strong>View all 6 resolved issues and adaptations</strong></summary>

| Issue                       | Root Cause in Upstream                                                                  | Resolution in Assam Labs Ecommerce                                           |
| :-------------------------- | :-------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------- |
| **Currency Handling**       | Hardcoded `priceInUSD` references prevented switching currencies via admin alone.       | Adapted references for **INR** across the application.                       |
| **Product Search**          | Passed `product.description` as a Lexical rich-text object instead of plain text.       | Fixed description handling so product search queries work reliably.          |
| **Product SEO Description** | SEO output expected plain text but received a Lexical object.                           | Fixed Lexical-to-plain-text handling for accurate SEO metadata.              |
| **Customer Registration**   | Public API allowed unverified email/password signups, enabling unlimited fake accounts. | Removed open email registration and replaced with **Google OAuth**.          |
| **Product Display Images**  | Product cards pulled from SEO meta images instead of product galleries.                 | Updated storefront displays to source directly from the **Product Gallery**. |
| **Footer Links**            | Default footer failed to register links and did not render on the frontend.             | Replaced with new **Site Footer globals** and a dedicated footer component.  |

</details>

---

## Tech Stack & Pre-Wired Integrations

| Layer              | Technology / Service  | Purpose                                                  |
| :----------------- | :-------------------- | :------------------------------------------------------- |
| **Framework**      | Next.js & Payload CMS | Full-stack storefront and headless CMS admin             |
| **Database**       | PostgreSQL            | Primary data store via Payload's Postgres adapter        |
| **Payments**       | Razorpay              | Payment gateway and transaction processing               |
| **Shipping**       | Shiprocket            | Live courier rates, PIN code estimates, and AWB tracking |
| **Authentication** | Google OAuth          | Secure customer (and optional admin) sign-in             |
| **Media Storage**  | Cloudflare R2         | S3-compatible external media storage                     |

---

## Prerequisites

Ensure the following are installed before starting:

- **Node.js:** `^18.20.2` or `>=20.9.0` (LTS recommended)
- **pnpm:** Package manager (`corepack enable && corepack prepare pnpm@latest --activate`)
- **PostgreSQL:** Running local or hosted PostgreSQL instance
- **Git:** For cloning and version control

---

## Quick Installation

### 1. Clone the repository

```bash
git clone https://github.com/assam-labs/assamlabs-ecommerce.git
cd assamlabs-ecommerce
```

### 2. Install dependencies

```bash
pnpm install
```

### 3. Configure environment variables

Create a `.env` file in the project root (or copy from `.env.example` if present):

```bash
cp .env.example .env
```

> **Required to Boot:** You must set a valid PostgreSQL connection string in `DATABASE_URL` (along with `PAYLOAD_SECRET`). **The app will not start in dev mode without `DATABASE_URL`.**

Generate separate secure secrets for `PAYLOAD_SECRET` and `USER_REGISTRATION_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

<details>
<summary><strong>Click to view all Environment Variables</strong></summary>
<br />
<pre><code>

# --- Application & Payload CMS ---

PAYLOAD_SECRET=

# PostgreSQL database connection string (Required to start the app)

DATABASE_URL=
SITE_NAME="Assamlabs Ecommerce"
PAYLOAD_PUBLIC_SERVER_URL=http://localhost:3000
NEXT_PUBLIC_SERVER_URL=http://localhost:3000
TWITTER_CREATOR=
TWITTER_SITE=
PREVIEW_SECRET=

# --- Razorpay (Payments) ---

NEXT_PUBLIC_RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=

# --- Google OAuth (Authentication) ---

GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
NEXT_PUBLIC_GOOGLE_CLIENT_ID= # Must match GOOGLE_CLIENT_ID

# --- User Registration Security ---

USER_REGISTRATION_SECRET=

# --- Shiprocket (Shipping) ---

SHIPROCKET_EMAIL=
SHIPROCKET_PASSWORD=

# --- Cloudflare R2 (Media Storage) ---

R2_ENDPOINT=
R2_BUCKET=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_PUBLIC_BASE_URL=

# --- Resend (Transactional Emails) ---

RESEND_API_KEY=
RESEND_FROM_EMAIL=
RESEND_FROM_NAME="Assam Labs Ecommerce"</code></pre>

</details>

#### Google OAuth — Authorized Redirect URIs _(Required)_

When generating your OAuth 2.0 Web Client credentials in Google Cloud Console, you **must** add the callback URL under **Authorized redirect URIs**, otherwise customer signup and login will not work:

- **Development:** `http://localhost:3000/api/auth/google/callback`
- **Production:** `https://your-domain.com/api/auth/google/callback` _(add another URI pointing to `/api/auth/google/callback` with `localhost:3000` replaced by your live domain)_

> **Note — Stripe Variables:** Stripe is not currently supported in Assam Labs Ecommerce. If `STRIPE_*` variables appear in your `.env.example`, you can safely leave them empty.

### 4. Start the development server

```bash
pnpm dev
```

- **Storefront:** `http://localhost:3000`
- **Admin Dashboard:** `http://localhost:3000/admin`

### 5. First-Time Store Setup

Once the server is running, complete these four steps inside the Admin Panel to get your storefront live:

1. **Create Your First Admin Account (`/admin`):** Open `http://localhost:3000/admin` to register the initial admin account. Even if you haven't generated Google OAuth credentials yet, the **first user** can still be created directly here. Once this first account exists, standard registration is disabled and customers must sign in using **Google OAuth**.
2. **Configure Site Settings (`Dashboard → Site Settings`):** Create a **Pickup Address** first, then configure your **Site Name**, **Tagline**, **Site Logo**, **Favicon**, **Default Pickup Address** _(required)_, **Shipping Settings** (free-shipping threshold or fixed rate), and **Payment Settings** _(required for Razorpay checkout display)_.
3. **Add a Few Products:** Add a handful of initial products with gallery images, pricing, and stock so your catalog, search, and storefront blocks have live data to display.
4. **Create Your Homepage:** Open **Pages** in the admin dashboard, click **Create New**, and set the page title to **exactly `home`** (lowercase) so it renders at the root URL (`/`).

> **Full Walkthrough:** Need step-by-step instructions for database setup, shipping configuration, and building out your storefront pages? Follow the **[Quick Start Guide](https://docs.assamlabs.com/assamlabs-ecommerce/quick-start)** in the official documentation.

---

## Growing Beyond India & Contributing

While the default configuration is tailored for the Indian market (INR, Razorpay, Shiprocket), Assam Labs Ecommerce is built to grow globally.

We actively welcome **contributions, pull requests, and collaborations** — especially for:

- Additional payment gateways and regional shipping providers
- Multi-currency support improvements
- New page-builder blocks and storefront enhancements
- Bug reports and documentation improvements

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'feat: add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## License

Distributed under the **MIT License**. See [`LICENSE`](./LICENSE) for more information.

---

Built by **[Assam Labs](https://www.assamlabs.com/)** · Powered by **[Payload CMS](https://payloadcms.com)**

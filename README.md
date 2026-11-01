# Payload Ecommerce by Assam Labs

**An enhanced, open-source ecommerce solution built on top of Payload CMS's official Ecommerce template, designed especially for the Indian market.**

[![Beta Release](https://img.shields.io/badge/Release-Beta-orange)](https://github.com/)
[![Open Source](https://img.shields.io/badge/Open%20Source-Free-green)](https://github.com/)
[![Built with Payload CMS](https://img.shields.io/badge/Built%20with-Payload%20CMS-blue)](https://payloadcms.com/)

Payload Ecommerce by Assam Labs extends the official [Payload CMS Ecommerce template](https://github.com/payloadcms/payload/tree/3.x/templates/ecommerce) with production-focused improvements, a redesigned storefront, advanced product experiences, and integrations for the Indian ecommerce ecosystem.

It comes with out-of-the-box **Razorpay payment integration**, **Shiprocket shipping integration**, and **Google authentication**, along with features that make building and managing an ecommerce store easier.

Our goal is simple: make powerful, production-ready ecommerce features accessible to everyone, completely free and open source.

**Developed and maintained by [Assam Labs](https://www.assamlabs.com/).**

---

## Table of Contents

- [Features](#features)
  - [Storefront Building Blocks](#storefront-building-blocks)
  - [Production-Ready Shop Page](#production-ready-shop-page)
  - [Advanced Product Page](#advanced-product-page)
  - [Google Authentication](#google-authentication)
  - [Advanced Cart and Checkout](#advanced-cart-and-checkout)
  - [Order History and Shipment Tracking](#order-history-and-shipment-tracking)
  - [Improved Header and Footer](#improved-header-and-footer)
- [Tech Stack](#tech-stack)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [Third-Party Integrations](#third-party-integrations)
- [Development](#development)
- [Deployment](#deployment)
- [Contributing](#contributing)
- [Roadmap](#roadmap)
- [License](#license)
- [About Assam Labs](#about-assam-labs)

---

## Features

### Storefront Building Blocks

Build modern, clean ecommerce storefronts using production-ready Payload CMS blocks. Create attractive layouts without having to build every section from scratch.

Available blocks include:

- **Featured Product Block** – Highlight selected products with dedicated product presentation layouts.
- **Product List Block** – Display products in clean, structured layouts.
- **Hero Banner with Product Markers** – Add interactive product markers directly to banner images, allowing customers to discover products from the image itself. This is a premium feature on many platforms, but we provide it out of the box.
- **Search Block** – Add product search functionality to your storefront.
- **Multiple Product List Styles** – Choose from different product presentation styles to match your store's design.

### Production-Ready Shop Page

A complete shop experience with everything customers need to discover products.

- Fully functional product search bar.
- Server-side pagination.
- Responsive product cards.
- Improved product listing layouts.
- Better product discovery experience.

The original Payload Ecommerce template included a search feature, but its implementation was broken because Lexical raw rich-text data was being used incorrectly in GraphQL queries, resulting in errors.

We fixed the underlying issue and made product search fully functional, providing a more reliable shop experience.

### Advanced Product Page

A redesigned, feature-rich product page that goes beyond a generic ecommerce layout.

- **Product Variants** – Present product variations with different display options:
  - Color swatches that display actual colors.
  - Icon-based variants.
  - Image-based variants.
  - Improved presentation of custom product variants.

- **PIN Code Serviceability** – Customers can check whether a product can be delivered to their PIN code directly on the product page using Shiprocket.

- **Trust Section** – A dedicated section to communicate important information and build customer confidence.

- **Customer Reviews and Ratings** – An integrated review and rating section to help customers make informed purchasing decisions.

- **Rich Product Descriptions** – A dedicated product storytelling section supporting images, GIFs, headings, rich text, and more.

These improvements give store owners more flexibility to present their products and help customers make confident purchasing decisions.

### Google Authentication

A more reliable customer authentication experience with Google login.

Previously, the default registration flow did not require email verification, meaning users could register without proving ownership of their email address. This created trust and potential abuse concerns.

We have introduced Google authentication to improve account verification and reduce the risks associated with unverified registrations.

- Login with Google.
- Google-verified customer authentication.
- Improved registration experience.
- Reduced exposure to fake accounts and registration abuse.

### Advanced Cart and Checkout

An improved shopping cart and checkout experience with live shipping calculations.

- Advanced cart experience.
- Live shipping-rate calculation through Shiprocket.
- Product weight and dimensions included in shipping calculations.
- Combined package dimension estimation.
- Virtual packing-box algorithm to calculate package dimensions and volumetric weight.

Rather than simply adding the shipping costs of individual products, the system estimates the combined order package dimensions to calculate shipping costs as accurately as possible.

### Order History and Shipment Tracking

A redesigned customer order experience with integrated Shiprocket tracking.

- Premium order history interface.
- Clear order details and pricing.
- Integrated Shiprocket shipment tracking.
- Tracking status and updates directly inside the ecommerce store.

Customers can follow their shipments without leaving the website to visit an external tracking page.

### Improved Header and Footer

A redesigned navigation experience to complete the storefront.

- Modern, responsive header.
- Improved navigation experience.
- Functional footer with working navigation links.
- Fixed footer rendering issues from the original template.

---

## Tech Stack

This project builds on the official Payload CMS Ecommerce template and extends its existing architecture.

**Core:**

- [Payload CMS](https://payloadcms.com/)
- [Next.js](https://nextjs.org/)
- [React](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [PostgreSQL](https://www.postgresql.org/)

**Integrations:**

- [Razorpay](https://razorpay.com/) – Payment processing.
- [Shiprocket](https://www.shiprocket.in/) – Shipping rates, serviceability, and tracking.
- [Google Identity](https://developers.google.com/identity) – Customer authentication.

---

## Installation

### Prerequisites

Before getting started, make sure you have:

- Node.js.
- pnpm package manager.
- PostgreSQL database.
- Razorpay account for payment processing.
- Shiprocket account for shipping integration.
- Google Cloud project with OAuth credentials for Google login.

### Run Locally

Clone the project:

```bash
git clone <YOUR_REPOSITORY_URL>
```

Go to the project directory:

```bash
cd <PROJECT_DIRECTORY>
```

Install dependencies:

```bash
pnpm install
```

Configure the environment variables:

```bash
cp .env.example .env
```

Update the environment variables with your database credentials, Payload secret, and integration credentials.

Generate Payload types:

```bash
pnpm generate:types
```

Start the development server:

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Environment Variables

The project requires environment variables for Payload CMS, the database, authentication, payments, and shipping.

Refer to the `.env.example` file in the repository for the complete and up-to-date list of required variables.

Never commit secret keys or credentials to version control.

---

## Third-Party Integrations

### Razorpay

Razorpay is used for payment processing.

To configure it:

1. Create a Razorpay account.
2. Generate your API credentials from the Razorpay Dashboard.
3. Add the credentials to your environment configuration.
4. Configure and test payments using Razorpay test mode before accepting live payments.

Official documentation: [Razorpay Documentation](https://razorpay.com/docs/)

### Shiprocket

Shiprocket powers shipping-related functionality, including:

- Delivery serviceability checks.
- Live shipping-rate calculation.
- Package dimension and volumetric weight estimation.
- Shipment tracking.

To configure it:

1. Create a Shiprocket account.
2. Generate the required API credentials.
3. Configure your pickup address.
4. Add your credentials to the environment configuration.
5. Test shipping rates and tracking before going live.

Official website: [Shiprocket](https://www.shiprocket.in/)

### Google Authentication

Google login is used for customer authentication.

To configure it:

1. Create a project in Google Cloud Console.
2. Configure the OAuth consent screen.
3. Create OAuth client credentials.
4. Configure the authorized redirect URI.
5. Add the credentials to your environment configuration.

Official documentation: [Google Identity](https://developers.google.com/identity)

---

## Development

To start developing locally, follow the [Installation](#installation) instructions.

When contributing new features or modifying existing functionality, maintain consistency with the existing Payload CMS architecture.

For Payload CMS documentation, visit [Payload Documentation](https://payloadcms.com/docs).

---

## Deployment

Before deploying your ecommerce store, make sure to:

1. Configure all required production environment variables.
2. Configure your production database.
3. Set up Google OAuth credentials with the correct production redirect URLs.
4. Configure Razorpay live credentials.
5. Configure Shiprocket API credentials and pickup address.
6. Test product search, variants, and cart functionality.
7. Verify payment processing and webhook handling.
8. Test shipping-rate calculation and shipment tracking.
9. Build and deploy the application.

Build the project:

```bash
pnpm build
```

Start the production server:

```bash
pnpm start
```

For more information, refer to the official [Payload Deployment Documentation](https://payloadcms.com/docs/production/deployment).

---

## Contributing

Contributions are always welcome!

We believe great open-source projects are built by great communities. Whether you want to fix bugs, improve existing features, add integrations, improve documentation, or suggest new functionality, your contributions are valuable.

### How to Contribute

1. Fork this repository.
2. Create a new branch for your changes.
3. Make your changes.
4. Test your implementation.
5. Submit a pull request with a clear description of your contribution.

Please keep contributions focused and maintain consistency with the existing project architecture.

---

## Roadmap

This project is actively evolving. More improvements, features, and integrations are planned.

You can help shape the roadmap by reporting bugs, suggesting features, and contributing to the project.

---

## License

This project is open source. Please refer to the repository's `LICENSE` file for licensing terms.

---

## About Assam Labs

[Assam Labs](https://assamlabs.com/) is a software and product development company based in Assam, Northeast India.

We believe good technology should be accessible and should solve real problems. This project is part of our effort to contribute useful tools and resources to the open-source community.

We are making these ecommerce improvements available for free because we believe developers should have access to a strong foundation without having to pay for every essential feature.

**Built with care by Assam Labs. Made for the open-source community.**

Website: [https://assamlabs.com/](https://assamlabs.com/)

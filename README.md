# Payload Ecommerce by Assam Labs

> [!WARNING]

> This template is currently in BETA.

This project is built on top of the official [Payload Ecommerce Template](https://github.com/payloadcms/payload/tree/3.x/templates/ecommerce). It extends the original template with production-focused improvements, a redesigned storefront, advanced ecommerce features, and integrations specifically designed for the Indian market.

It includes an enhanced storefront, improved product discovery, advanced product experiences, Google authentication, Razorpay payments, Shiprocket shipping, and much more.

This template is right for you if you are building an ecommerce project or shop with Payload CMS, especially for the Indian market.

Developed and maintained by [Assam Labs](https://assamlabs.com/).

---

## Table of Contents

- [Quick Start](#quick-start)

- [How it works](#how-it-works)

  - [Storefront Building Blocks](#storefront-building-blocks)

  - [Shop Page](#shop-page)

  - [Product Page](#product-page)

  - [Google Authentication](#google-authentication)

  - [Cart and Checkout](#cart-and-checkout)

  - [Razorpay Payments](#razorpay-payments)

  - [Shiprocket Integration](#shiprocket-integration)

  - [Order History and Tracking](#order-history-and-tracking)

  - [Header and Footer](#header-and-footer)

- [Development](#development)

- [Production](#production)

- [Contributing](#contributing)

- [License](#license)

- [About Assam Labs](#about-assam-labs)

---

## Quick Start

To spin up this project locally, follow these steps:

### Clone

Clone the repository to your machine:

```bash

git clone <YOUR_REPOSITORY_URL>

cd <PROJECT_DIRECTORY>

```

### Development

1. First, clone the repository if you have not done so already.

2. Run `cp .env.example .env` to copy the example environment variables.

3. Run `pnpm install` to install dependencies.

4. Run `pnpm dev` to start the development server.

5. Open `http://localhost:3000` to view the app in your browser.

That's it! Follow the on-screen instructions to log in and create your first admin user. Configure the required third-party integrations before testing the complete checkout workflow.

---

## How it works

This project builds on top of the official Payload CMS Ecommerce template and extends its existing architecture with additional ecommerce functionality and storefront improvements.

The original Payload Ecommerce plugin provides the foundation for managing products, variants, carts, orders, and transactions. Assam Labs builds on this foundation to provide a more complete ecommerce experience, with particular attention to the requirements of the Indian market.

### Storefront Building Blocks

The template includes production-ready Payload blocks to help you build modern ecommerce storefronts.

- **Featured Product Block:** Highlight selected products using a dedicated product presentation layout.

- **Product List Block:** Display products in clean, structured layouts.

- **Hero Banner with Product Markers:** Add interactive product markers directly to banner images. Customers can discover featured products from the image itself. Product markers are included out of the box, without requiring an additional paid service or plugin.

- **Search Block:** Add product search functionality to your storefront pages.

- **Multiple Product List Styles:** Choose from different product presentation styles to suit your storefront design.

### Shop Page

The original Payload Ecommerce template included search functionality, but its implementation could fail because Lexical raw rich-text data was used incorrectly in GraphQL queries. We have fixed the search implementation and improved the overall shop experience.

**Features include:**

- Fully functional product search.

- Server-side pagination.

- Responsive product cards.

- Improved product listing layouts.

- Better product discovery experience.

### Product Page

The product page has been redesigned to provide a more complete shopping experience, going beyond a generic ecommerce product layout.

#### Product Variants

Display product options in ways that accurately represent individual variations. Supported presentation styles include:

- Color swatches that display actual colors.

- Icon-based variant options.

- Image-based variant options.

- Improved variant selection interface.

#### Product Serviceability Check

Customers can check whether delivery is available to their PIN code directly from the product page using Shiprocket serviceability information.

#### Trust Section

A dedicated trust section helps communicate important information and build customer confidence.

#### Reviews and Ratings

A customer review and rating section allows customers to share their experiences and helps other shoppers make informed purchasing decisions.

#### Rich Product Description

The product description section supports richer content, allowing store owners to tell a better product story. Supported content includes:

- Images and GIFs.

- Headings and structured content layouts.

- Rich text content.

### Google Authentication

The original template's basic registration flow did not provide the verified registration experience required for a production ecommerce store. We have introduced Google authentication to improve account security and customer verification.

**Features include:**

- Login with Google.

- Google-verified customer authentication.

- Improved customer registration experience.

- Reduced exposure to abuse associated with unverified registrations.

### Cart and Checkout

The cart and checkout experience has been improved to provide a smoother purchasing workflow. Instead of simply adding the shipping costs of individual products, the system calculates the combined order package dimensions to provide a more accurate shipping estimate.

**Features include:**

- Enhanced shopping cart interface.

- Live shipping-rate calculation through Shiprocket.

- Product weight and dimensions considered during shipping calculations.

- Combined package dimension calculation.

- Virtual packing-box algorithm for estimating package dimensions and volumetric weight.

### Razorpay Payments

The project includes out-of-the-box Razorpay payment integration, making it easier to accept payments from customers in India.

To enable payments, configure your Razorpay credentials in the environment variables. For more information, visit the official [Razorpay Documentation](https://razorpay.com/docs/).

### Shiprocket Integration

Shiprocket is integrated into the ecommerce workflow to handle shipping-related functionality. To use these features, configure your Shiprocket API credentials and pickup address.

**The integration supports:**

- PIN code serviceability checks.

- Live shipping-rate calculation.

- Shipping calculations using product weight and dimensions.

- Combined package dimension estimation.

- Shipment tracking.

For more information, visit [Shiprocket](https://www.shiprocket.in/).

### Order History and Tracking

Customers get a dedicated order history experience with an improved interface. Customers can follow their shipments without needing to visit an external tracking website.

**Features include:**

- Redesigned order history.

- Clear order details and pricing.

- Integrated Shiprocket shipment tracking.

- Tracking updates directly inside the ecommerce website.

### Header and Footer

The header and footer have been improved to provide a more complete storefront experience.

- **Header:** Modern, responsive design with an improved navigation experience.

- **Footer:** Functional footer with working navigation links, fixing the rendering issues from the original template.

---

## Development

To spin up the project locally, follow the [Quick Start](#quick-start).

### Environment Variables

Copy `.env.example` to `.env` and configure the required environment variables.

The project requires configuration for:

- Payload CMS and database connection.

- Authentication and Google OAuth.

- Razorpay payment credentials.

- Shiprocket API credentials.

- Application URL and other required services.

> [!IMPORTANT]

> Refer to `.env.example` for the complete list of environment variables. Never commit secret keys or credentials to version control.

### Database

This project uses the database adapter configured in the Payload configuration. When making schema changes, make sure to follow the appropriate database migration workflow for your environment.

For PostgreSQL, refer to the official [Payload Database Migrations documentation](https://payloadcms.com/docs/database/migrations).

---

## Production

Before deploying your ecommerce store, make sure to:

1. Configure all required environment variables.

2. Configure your production database.

3. Set up Google OAuth credentials with the correct production redirect URLs.

4. Configure Razorpay live credentials.

5. Configure Shiprocket API credentials and pickup address.

6. Test product search, variants, and cart functionality.

7. Verify payment and webhook handling.

8. Test shipping-rate calculation and shipment tracking.

9. Build and start the application.

**Build the project:**

```bash

pnpm build

```

**Start the production server:**

```bash

pnpm start

```

For more information, refer to the official [Payload Deployment Documentation](https://payloadcms.com/docs/production/deployment).

---

## Contributing

We welcome contributions from developers who want to improve the open-source ecommerce ecosystem. Whether it's fixing bugs, improving existing features, adding integrations, improving documentation, or suggesting new functionality, your contributions are valuable.

### How to Contribute

1. Fork this repository.

2. Create a new branch for your changes.

3. Make your changes.

4. Test your implementation.

5. Submit a pull request with a clear description of your contribution.

Please keep contributions focused and maintain consistency with the existing project architecture.

---

## License

This project is open source. Please refer to the repository's `LICENSE` file for licensing terms.

---

## About Assam Labs

[Assam Labs](https://assamlabs.com/) is a software and product development company based in Assam, Northeast India.

We believe good technology should be accessible and should solve real problems. This project is part of our effort to contribute useful tools and resources to the open-source community. Many features that are commonly offered as premium additions are included here completely free.

We hope developers find this project useful, build great products with it, and contribute improvements of their own.

**Built with care by Assam Labs. Made for the open-source community.**

Website: [https://assamlabs.com/](https://assamlabs.com/)

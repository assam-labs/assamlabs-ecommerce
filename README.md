# Assam Labs Ecommerce

**An open-source, production-ready ecommerce platform built with Payload CMS and Next.js.**

Assam Labs Ecommerce is a customizable ecommerce solution designed to help businesses launch and manage their online stores without building everything from scratch.

It combines a modern storefront, a powerful CMS, and ready-to-use ecommerce integrations in one application. The project is India-first, with support for Indian payment and shipping services, while remaining open to broader use and future integrations.

**Built by [Assam Labs](https://assamlabs.com)**

---

## Documentation

Visit the [official Assam Labs Ecommerce documentation](https://docs.assamlabs.com/assamlabs-ecommerce) for setup instructions, feature details, and project information.

The documentation currently includes:

- **Overview** — Introduction to the project.
- **Prerequisites** — Requirements before installation.
- **Features** — Explore the available functionality.
- **Feature Comparison** — Understand how the project compares with the original template.
- **Installation** — Install the application and configure environment variables.
- **Quick Start** — Set up your administrator account, first product, pickup address, and homepage.
- **Bug Fixes** — Information about fixes and improvements.

Developer documentation covering architecture, development workflows, and integration development will be expanded as the project evolves.

## Features

### Storefront & Content Management

- Modern, responsive ecommerce storefront.
- Payload CMS-powered administration dashboard.
- Product and category management.
- Flexible pages built using reusable content blocks.
- Product galleries and SEO metadata.
- Homepage and storefront content managed through the CMS.

### Ecommerce Functionality

- Product pricing in Indian Rupees (INR).
- Shopping cart and checkout functionality.
- Customer accounts and order management.
- Product reviews with administrator approval.
- Product weight and dimensions for shipping calculations.
- Shipping rate calculation based on delivery PIN codes.
- Delivery and shipping functionality through integrated services.

### Built-in Integrations

The application comes with integrations already implemented, so you don't need to manually connect each service in the codebase.

| Service       | Purpose                              |
| ------------- | ------------------------------------ |
| Razorpay      | Payment processing                   |
| Shiprocket    | Shipping rates and delivery services |
| Google OAuth  | Customer authentication              |
| Cloudflare R2 | Media and file storage               |
| Resend        | Transactional emails                 |

Configure the required credentials through environment variables to enable the corresponding services.

### Technology Stack

- **Framework:** Next.js
- **CMS:** Payload CMS
- **Database:** PostgreSQL
- **Styling:** Tailwind CSS
- **UI Components:** shadcn/ui
- **File Storage:** Cloudflare R2 through S3-compatible storage
- **Payments:** Razorpay
- **Shipping:** Shiprocket
- **Authentication:** Google OAuth
- **Email:** Resend

---

## Getting Started

Getting started is straightforward. Install the dependencies, configure your environment variables, and run the application.

### Requirements

Before installing, make sure you have:

- Node.js
- pnpm
- PostgreSQL database
- Credentials for the integrations you intend to use

### Installation

Clone the repository:

```bash
git clone https://github.com/ASSAM-LABS/REPOSITORY-NAME.git
cd REPOSITORY-NAME
```

Install dependencies:

```bash
pnpm install
```

Configure your environment variables using the provided `.env.example` file or the Installation documentation.

Start the development server:

```bash
pnpm dev
```

Open the application:

- **Storefront:** http://localhost:3000
- **Admin Dashboard:** http://localhost:3000/admin

For the complete setup instructions, see the **Installation** and **Quick Start** guides in the project documentation.

---

## Documentation

The documentation covers the initial setup and store management workflow.

- **Overview** — Introduction to Assam Labs Ecommerce.
- **Features** — Explore the available functionality.
- **Installation** — Set up the application and configure environment variables.
- **Quick Start** — Create your administrator account, add products, configure your pickup address, and publish your homepage.

More detailed developer documentation covering the architecture, development workflows, and integration development is planned.

---

## Current Limitations

Assam Labs Ecommerce currently includes built-in support for a limited set of service providers:

- **Payments:** Razorpay
- **Shipping:** Shiprocket
- **Authentication:** Google OAuth

Changing an existing provider or introducing a new service may require developer-level code changes and integration work. Integrations are not yet managed through a simple plugin installation system.

These integrations are maintained by Assam Labs, and the repository continues to evolve.

### Where We Want to Go

Our long-term goal is to make the platform more modular and extensible, reducing the need for developer-level configuration.

We envision an ecosystem where adding or replacing a payment provider, shipping service, or other integration could be as simple as installing a plugin and entering the required credentials.

---

## Contributing

Assam Labs Ecommerce is an evolving open-source project, and contributions are welcome.

We would especially appreciate contributions that help make the platform more flexible and easier to extend.

Some areas where contributions would be valuable:

- Additional payment and shipping integrations.
- A more modular, plugin-based integration architecture.
- Improvements to the storefront and CMS experience.
- Performance, accessibility, and security improvements.
- Documentation, bug reports, and feature suggestions.

If you have an idea or would like to contribute, feel free to open an issue or submit a pull request.

---

## Project Status

The application is designed for production use, with its currently implemented features and integrations maintained by Assam Labs.

The broader ecosystem, developer documentation, and extensibility architecture are still evolving.

We welcome feedback and contributions as the project grows.

---

## License

This project is open source. See the [LICENSE](./LICENSE) file for the applicable license and usage terms.

---

## About Assam Labs

[Assam Labs](https://assamlabs.com) is a software and product development company based in Assam, Northeast India.

We build software, explore new technologies, and develop solutions with a focus on making technology more accessible and useful.

**Technology born in Assam, built for the world.**

Website: https://assamlabs.com

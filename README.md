# CatalogX

White-label digital catalog and WhatsApp quotation platform built with **Next.js 16 (App Router)**, **React 19**, **Tailwind CSS v4**, **Zustand**, and **Supabase**.

## Features

- **Dynamic White-Label Storefront**: Custom store name, logo, primary/background hex colors, hero banners, and institutional pages loaded server-side and shared via `StoreProvider`.
- **Product Catalog & Search**: Server-rendered catalog with category filtering, search by name/SKU/category, pagination, promotional `% OFF` badges, product variations (text buttons and color/image swatches with out-of-stock state), and dynamic SEO metadata.
- **Quotation Cart & WhatsApp Checkout**: Persistent Zustand cart (`catalogx-cart-storage`) keyed by product + selected variations, automatic B2B rules (percentage discounts & minimum order validation), Pix payment info, and server-side order recording via `/api/pedidos` with optional webhook dispatch.
- **Protected Admin Panel (`/admin`)**: Server-side authentication guard in `proxy.ts` (`@supabase/ssr` + `getUser()`) plus client session verification, product CRUD with image uploads, bulk CSV import (`,` and `;` delimited with quoted fields), categories, B2B rules, tracking pixels (GA4, GTM, Meta Pixel), WhatsApp settings, QR Code generator, and order dashboard.

## Getting Started

1. Copy `.env.example` to `.env.local` and fill in your Supabase credentials:
   ```bash
   cp .env.example .env.local
   ```
2. Apply the reference database tables and RLS policies in [supabase/schema.sql](./supabase/schema.sql) using the Supabase SQL Editor.
3. Install dependencies and start the dev server:
   ```bash
   npm install
   npm run dev
   ```
4. Open [http://localhost:3000](http://localhost:3000) for the storefront and [http://localhost:3000/login](http://localhost:3000/login) for the admin panel.

## Scripts

- `npm run dev` — Start development server
- `npm run build` — Create production build
- `npm run start` — Start production server
- `npm run lint` — Run ESLint

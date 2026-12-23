# Istore

Online store for sports clothing: Next.js, TypeScript, Tailwind CSS, shadcn/ui, PostgreSQL, Prisma.

## Setup

1. `npm install`
2. Create `.env.local` and `.env` using `.env.example` as the guide
3. `npx prisma migrate dev` creates or updates the tables
4. `npm run admin:create` creates an admin, or resets an admin's password
5. `npm run dev`, then open http://localhost:3001 (admin area: `/admin`)

Prices are stored in kopiykas: 100 = 1 UAH.

## Payments

- Orders are paid on monobank's page. `MONOBANK_TOKEN` in `.env` is a test token, so no real money moves.
- An order becomes paid only after the server asks monobank for the result (`src/lib/payments.ts`).
- An unpaid order holds its stock for an hour. After that it is cancelled the next time someone opens the shop or the orders page.
- On a real site, set `BETTER_AUTH_URL` to its `https://` address. monobank then sends results to `/api/payments/monobank`.
- Refunds are made in the monobank account, not in the admin area.

## Photos

- Product photos are stored in Cloudinary (`CLOUDINARY_URL` in `.env`), in the `istore` folder.
- The browser uploads them straight to Cloudinary with a signature from the server, up to 10 MB each.

## Delivery

- Checkout searches Nova Poshta cities and branches (`src/lib/nova-poshta.ts`). Results are cached for about an hour.
- The chosen address is saved with the order as text. Shoppers can also type it by hand, so checkout works when Nova Poshta does not answer.

## Demo products

`npm run demo:add` fills the dev database with sample products, `npm run demo:remove` deletes them. Your own products are not touched.

## Shopper accounts

Shoppers can sign up at `/account/register`; checkout also works without an account. Admins are only created with `npm run admin:create` and cannot reset their password by email. New shoppers confirm their address by email before the first sign-in. Emails need `RESEND_API_KEY` and `EMAIL_FROM`.

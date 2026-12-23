# Istore

Online store for sports clothing: Next.js, TypeScript, Tailwind CSS, shadcn/ui, PostgreSQL, Prisma.

## Setup

1. `npm install`
2. Create `.env.local` and `.env` using `.env.example` as the guide
3. `npx prisma migrate dev` creates or updates the tables
4. `npm run admin:create` creates an admin, or resets an admin's password
5. `npm run dev`, then open http://localhost:3001 (admin area: `/admin`)

Prices are stored in kopiykas: 100 = 1 UAH.

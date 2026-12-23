# Istore

Online store for sports clothing: Next.js, TypeScript, Tailwind CSS, shadcn/ui, PostgreSQL, Prisma.

## Setup

1. `npm install`
2. Copy `.env.example` to `.env.local` and set both connection strings
3. `npx prisma migrate dev --name init` creates the tables (first time only)
4. `npm run dev`, then open http://localhost:3000

Prices are stored in kopiykas: 100 = 1 UAH.

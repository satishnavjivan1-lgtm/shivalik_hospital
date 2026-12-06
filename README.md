# 🏥 Shivalik Hospital Jamkhambhaliya — Unified Next.js Portal & Hospital ERP

Single-project bilingual (**ગુજરાતી / English**) Full-Stack Next.js 14 application (Frontend + Unified `/api/[[...slug]]` Backend + Prisma ORM + TiDB MySQL + 4-Layer Cache Management).

## Local Development (Single Command)
```bash
npm install
npx prisma generate
npm run dev
```
- **Portal:** `http://localhost:3000`
- **Admin Login:** `http://localhost:3000/admin/login` (`admin@shivalik.com` / `admin123`)

## Vercel Deployment
Import repository `satishnavjivan1-lgtm/shivalik_hospital` with default settings (`Root Directory = ./`, `Framework Preset = Next.js`) and set Environment Variables:
- `DATABASE_URL`
- `JWT_SECRET`
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`

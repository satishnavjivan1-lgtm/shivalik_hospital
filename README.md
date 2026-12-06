# 🏥 Shivalik Hospital Jamkhambhaliya — Family Front & Hospital ERP Portal

Full-stack bilingual (**ગુજરાતી / English**) Hospital Web Portal & Operations ERP built with **Next.js 14 (App Router, Tailwind CSS, TanStack Query)** and **Node.js / Express + Prisma ORM**, featuring a **4-Layer Cache Management System**.

## Key Features
- **Public Portal (14 Pages):** Family Front home, Departments, Doctors directory & duty status, 24x7 Facilities, Day-wise Schedule (Mon–Sun), Live Operations & Medicine Stats, Ayushman Bharat (`PMJAY-MA`) Free Operations guide, Online Patient Case Booking & Queue Token lookup (`/book-case`), Notices, Emergency (`079840 60653`), Contact & Map.
- **4-Layer Cache Architecture:** Backend `node-cache` TTL store + HTTP `ETag`/`Cache-Control`, auto-invalidation on admin CRUD mutations, TanStack Query + `localStorage` helpline/schedule fallback, and Admin live cache inspector/clear control.
- **Admin Hospital ERP (13 Pages):** Online Case & OPD/IPD queue manager, Medical Store / Pharmacy stock & prescription billing, Patient Billing & Payment Recovery (with WhatsApp reminders), Staff Salary/Advance payouts, and Hospital Income & Expense P&L ledger.

## Local Development
### 1. Backend (`http://localhost:5000`)
```bash
cd backend
npm install
npx prisma db push
node prisma/seed.js
npm run dev
```

### 2. Frontend (`http://localhost:3000`)
```bash
cd frontend
npm install
npm run dev
```

- **Default Admin Login:** `admin@shivalik.com` / `admin123`

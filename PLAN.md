# 🏥 Shivalik Hospital, Jamkhambhaliya — Full-Stack Web Portal Plan (Family Front Edition)

> **શિવાલિક હોસ્પિટલ, જામખંભાળિયા (ફેમિલી ફ્રન્ટ પોર્ટલ)**  
> **Architecture:** Next.js (Frontend) + Node.js / Express (Backend) + PostgreSQL / Prisma ORM  
> **Language Support:** Bilingual — ગુજરાતી (`gu`) & English (`en`)

---

## 1. Hospital Profile & Verified Contact Information

* **Hospital Name (EN):** Shivalik Hospital Jamkhambhaliya
* **Hospital Name (GU):** શિવાલિક હોસ્પિટલ, જામખંભાળિયા
* **Portal Concept:** Family Front (દર્દી અને પરિવારજનો માટે સરળ, પારદર્શક અને ઉપયોગી હોસ્પિટલ પોર્ટલ)
* **Address:** Railway Station Road, Opposite Narshi Bhavan, Near Parag Guest House, Yogeshwar Nagar, Khambhalia (Jamkhambhaliya), Gujarat 361305
* **સરનામું (ગુજરાતી):** રેલવે સ્ટેશન રોડ, નરશી ભવનની સામે, પરાગ ગેસ્ટ હાઉસ પાસે, યોગેશ્વર નગર, ખંભાળિયા, ગુજરાત ૩૬૧૩૦૫
* **Primary Phone:** `079840 60653`
* **Lead Surgeon / Director:** Dr. Prakash K. Dharaviya (Parmar) — `MBBS, M.S., FMAS, FIAGES` (General & Laparoscopic Surgeon; Ex-Surgeon: G.G. Hospital Jamnagar & General Hospital Jamkhambhaliya)
* **Lead Doctor (GU):** ડૉ. પ્રકાશ કે. ધારવિયા (પરમાર) — `MBBS, M.S., FMAS, FIAGES` (જનરલ અને લેપ્રોસ્કોપિક સર્જન; ભૂતપૂર્વ સર્જન જી.જી. હોસ્પિટલ - જામનગર અને જનરલ હોસ્પિટલ - જામખંભાળિયા)
* **Government Scheme Support:** Ayushman Bharat (`PMJAY-MA` યોજના) અંતર્ગત મફત સારવાર અને લેઝર/દૂરબીનથી ઓપરેશન ઉપલબ્ધ (હરસ-મસા-ભગંદર, એપેન્ડિક્સ, પિતાશયની પથરી વગેરે)
* **Specialty Center:** ICU & Trauma Center — General, Laparoscopic, Endoscopic & Endourology Surgery
* **Working Hours:** Open 24 Hours (૨૪ કલાક ખુલ્લી — 24/7 Emergency, Surgical & Polytrauma Care)
* **Public Rating Reference:** 4.5 ★ (41 Google Reviews)
* **Justdial Listing Reference:** [Shivalik Hospital Khambhalia on Justdial](https://www.justdial.com/Khambhalia/Shivalik-Hospital-Near-Parag-Guest-House-Opposite-Railway-Station-Station-Road/9999PX288-X288-230717162340-I6D4_BZDET)

### Verified Visual Assets & Available Surgical Treatments (પ્રાપ્ત ફોટો અને સારવાર વિગત)
* **Building Exterior Photo, Doctor Portrait, Ayushman Bharat Banner & ICU Pamphlet:** Will be stored under `frontend/public/images/` (`hospital-building.jpg`, `dr-prakash-dharaviya.png`, `pmjay-free-treatment.png`, `icu-trauma-services.png`).
* **Core Procedures:**
  * **Endoscopy (એન્ડોસ્કોપી):** દૂરબીનથી આંતરડાની તપાસ
  * **Laparoscopy (લેપ્રોસ્કોપી):** દૂરબીનથી આંતરડાના ઓપરેશનો
  * **Endourology (એન્ડોયુરોલોજી):** પથરીના દૂરબીનથી ઓપરેશનો
* **Available Surgeries (ઉપલબ્ધ સારવાર):** જઠર અને આંતરડા, એપેન્ડીક્ષ (Appendix), પિતાશયની પથરી (Gallbladder Stone), હરસ-મસા-ભગંદર (Piles/Fissure/Fistula), આંતરડા ચોંટી જવા / આંતરડામાં કાણું, સારણગાંઠ (Hernia), પથરી, પ્રોસ્ટેટ (Prostate), થાયરોઇડ (Thyroid), ગર્ભાશયની કોથળીના ઓપરેશન, ડાયાબિટીસના લીધે પગના સડાના ઓપરેશન, અને જનરલ મેડિકલ/પોલીટ્રોમા ઈમરજન્સી.

---

## 2. Core Project Goals (મુખ્ય હેતુઓ)

1. **હોસ્પિટલની સુવિધાઓ (Facilities):** દર્દીઓ અને તેમના પરિવારને હોસ્પિટલમાં મળતી તમામ સેવાઓ (24x7 Emergency, Operation Theatre, ICU, Lab, Pharmacy, Waiting Area વગેરે) ની સ્પષ્ટ માહિતી.
2. **ડૉક્ટર્સ (Doctors):** દરેક ડૉક્ટરની ડિગ્રી, અનુભવ, વિભાગ અને હાજરી (`On Duty` / `On Leave`) ની માહિતી.
3. **હોસ્પિટલના વિભાગો (Departments):** જનરલ મેડિસિન, જનરલ સર્જરી, ઓર્થોપેડિક્સ, ગાયનેકોલોજી, પિડિયાટ્રિક્સ, ઈમરજન્સી, પેથોલોજી અને ફાર્મસી વગેરેની વિગત.
4. **સફળતાપૂર્વક થયેલાં ઑપરેશનોની સંખ્યા (Successful Operations Count):** કુલ અને વિભાગ મુજબના સફળ ઑપરેશનોના લાઇવ આંકડા.
5. **કેટલા લોકો દવા લે છે (Medicine Recipients / Pharmacy Stats):** દૈનિક, માસિક અને કુલ દવા લેનાર દર્દીઓની સંખ્યા તથા દવા વિતરણનો સમય.
6. **વાર મુજબનું શેડ્યૂલ (Day-wise Schedule — સોમવાર થી રવિવાર):** કયા વારે કયો વિભાગ, કયા ડૉક્ટર અને કયું ખાસ ક્લિનિક/ઓપરેશન શેડ્યૂલ છે તેની સરળ ટાઇમ-ટેબલ વ્યવસ્થા.
7. **ફેમિલી ફ્રન્ટ (Family Front Support):** સ્ટેશન રોડ પર આવતા દર્દીઓ અને પરિવારજનો માટે સરનામું, 24x7 ફોન હેલ્પલાઇન (`079840 60653`), મુલાકાત સમય (Visiting Hours) અને પૂછપરછ ફોર્મ.
8. **દર્દીઓ માટે ઓનલાઇન કેસ મેનેજમેન્ટ (Online Patient Case & Queue):** દર્દી ઓનલાઇન નવો/ફોલો-અપ કેસ નોંધાવી શકે, ટોકન નંબર (`SHV/...`) મેળવી શકે અને ડૉક્ટરની સલાહ, નિદાન તથા પ્રિસ્ક્રિપ્શન હિસ્ટ્રી ડિજિટલી સાચવી શકાય.
9. **હોસ્પિટલ મેડિકલ સ્ટોર / ફાર્મસી (In-House Medical & Medicine Stock):** મેડિકલ સ્ટોરની તમામ દવાઓનો સ્ટોક, બેચ/એક્સપાયરી એલર્ટ, દર્દીના કેસ નંબર પર દવાનું બિલ અને ઓટો સ્ટોક કપાત.
10. **કસ્ટમર બિલિંગ અને પેમેન્ટ રિકવરી (Patient Billing & Due Recovery):** OPD, ઑપરેશન, રૂમ અને મેડિકલ બિલિંગ (`Paid`, `Partial`, `Pending`), બાકી લેણાંની રિકવરી ટ્રેકિંગ, પાર્ટ-પેમેન્ટ રસીદ અને WhatsApp પેમેન્ટ રિમાઇન્ડર.
11. **સ્ટાફ સેલેરી અને પેમેન્ટ મેનેજમેન્ટ (Staff Payroll & Advance):** ડૉક્ટર્સ, નર્સ, મેડિકલ અને હોસ્પિટલ સ્ટાફની વિગત, હાજરી, ઉપાડ (Advance), માસિક પગારની ગણતરી અને Cash/UPI/Bank પેમેન્ટ રેકોર્ડ.
12. **હોસ્પિટલની આવક અને ખર્ચ ખાતાવહી (Hospital Income, Expense & P&L):** OPD, ઑપરેશન, મેડિકલ સ્ટોર અને PMJAY થી થતી આવક સામે સ્ટાફ પગાર, દવા ખરીદી, વીજળી, મેન્ટેનન્સ જેવા ખર્ચાઓનો દૈનિક/માસિક હિસાબ અને ચોખ્ખો નફો/નુકસાન રિપોર્ટ.

---

## 3. Tech Stack & Architecture

### Frontend (`frontend/`)
* **Framework:** Next.js (App Router, TypeScript)
* **Styling:** Tailwind CSS + Lucide React Icons
* **State & Data Fetching:** TanStack Query (`staleTime`, `gcTime`, background refetch & optimistic cache invalidation) + Native `fetch`
* **Client Cache Persistence:** Lightweight `localStorage` / Memory Snapshot cache for instant Family Front load + preloaded `gu`/`en` i18n dictionary
* **Bilingual i18n:** Custom lightweight Gujarati (`gu`) / English (`en`) Context + translation dictionary (instant 1-click toggle in Navbar)
* **UI Theme:** Trustworthy Medical Palette (Clean White, Emerald/Teal, Soft Blue, Ayushman Trust Amber/Blue accents, High-Contrast Accessible Text for families & senior citizens)

### Backend (`backend/`)
* **Runtime & Framework:** Node.js + Express.js
* **Database & ORM:** PostgreSQL + Prisma ORM (with `docker-compose.yml` for 1-command local Postgres setup)
* **Caching & Performance:** Multi-tier Cache Layer (`node-cache` in-memory TTL cache + HTTP `ETag` / `Cache-Control` headers + prefix-based automatic cache invalidation on Admin CRUD mutations)
* **Validation & Security:** Zod (request validation), JWT + bcrypt (Admin Auth), Helmet, CORS, Express Rate Limit
* **Media Upload:** Multer (local `/uploads` or Cloudinary-ready abstraction for doctor/facility photos with immutable asset headers)

---

## 4. Monorepo Folder Structure

```text
shivalik_hospital/
├── PLAN.md
├── docker-compose.yml               # Local PostgreSQL container
├── README.md                        # Setup & run guide
├── frontend/                        # Next.js App Router (Port 3000)
│   ├── .env.example
│   └── src/
│       ├── app/
│       │   ├── page.tsx             # / (Home - Family Front Overview)
│       │   ├── departments/         # /departments & /departments/[id]
│       │   ├── doctors/             # /doctors & /doctors/[id]
│       │   ├── facilities/          # /facilities
│       │   ├── schedule/            # /schedule (Mon-Sun Schedule)
│       │   ├── statistics/          # /statistics (Operations & Medicine Stats)
│       │   ├── family-front/        # /family-front (Patient & Family Support)
│       │   ├── emergency/           # /emergency (24x7 Helpline & Care)
│       │   ├── ayushman/            # /ayushman (PMJAY-MA Free Operations & Eligibility)
│       │   ├── book-case/           # /book-case (Online Patient Case Registration & Token Status)
│       │   ├── notices/             # /notices (Camps & Announcements)
│       │   ├── contact/             # /contact (Address, Phone, Map)
│       │   └── admin/               # /admin/* (Protected Staff Dashboard, Cases, Medical, Billing, Salary, Accounts, Cache)
│       ├── public/images/           # Hospital photo, Dr. Prakash Dharaviya, PMJAY & ICU banners
│       ├── components/              # Navbar, EmergencyBar, Footer, StatsCounter, ScheduleTable, LanguageToggle
│       ├── lib/                     # API client, QueryClient cache config, i18n helpers, types
│       └── locales/                 # gu.json & en.json
│
└── backend/                         # Node.js + Express API (Port 5000)
    ├── .env.example
    ├── prisma/
    │   ├── schema.prisma            # Database schema
    │   └── seed.js                  # Shivalik Hospital Khambhalia initial bilingual data
    └── src/
        ├── app.js                   # Express app setup
        ├── server.js                # Entry point
        ├── config/                  # Env, DB client & Cache manager (node-cache)
        ├── middleware/              # authMiddleware, cacheMiddleware, errorHandler, validateRequest
        ├── validators/              # Zod schemas
        ├── controllers/             # Business logic + cache invalidation hooks per resource
        └── routes/                  # Public (cached), Cache admin & Admin CRUD routes
```

---

## 5. Complete List of Web Pages (તમામ Web Pages ની યાદી — 27 Pages)

### A. Public Web Pages (દર્દીઓ અને પરિવારજનો માટે — 14 Pages)

| # | Route | Page Name (EN / GU) | Key Content & Features | Primary API(s) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `/` | **Home — Family Front**<br>(મુખ્ય પેજ — ફેમિલી ફ્રન્ટ) | 24x7 Emergency Top Bar (`079840 60653`), Hospital Intro (Station Road, Khambhalia), Live Impact Counters (Successful Operations, Medicine Recipients, OPD Patients), "Today's Schedule" Auto-Widget, Highlighted Facilities, Google Rating Badge (4.5 ★ / 41 Reviews), Quick Action Buttons | `GET /api/stats`, `GET /api/schedule/today`, `GET /api/facilities`, `GET /api/notices` |
| 2 | `/departments` | **Hospital Departments**<br>(હોસ્પિટલના વિભાગો) | Grid of all medical departments (General Medicine, Surgery, Orthopedics, Gynecology, Pediatrics, Emergency, Lab, Pharmacy), floor/wing info, quick doctor count | `GET /api/departments` |
| 3 | `/departments/[id]` | **Department Details**<br>(વિભાગની વિગતવાર માહિતી) | Detailed department overview, available procedures/equipment, assigned doctors list, and that department's weekly schedule | `GET /api/departments/:id` |
| 4 | `/doctors` | **Doctors Directory**<br>(ડૉક્ટર્સની યાદી) | Search by name, filter by department & duty status (`On Duty` / `On Leave`), doctor cards with qualification, experience, and OPD days | `GET /api/doctors` |
| 5 | `/doctors/[id]` | **Doctor Profile**<br>(ડૉક્ટરની પ્રોફાઇલ) | Full doctor profile, bio (GU/EN), qualifications, specialization, consultation days, OPD & OT timings | `GET /api/doctors/:id` |
| 6 | `/facilities` | **Hospital Facilities**<br>(હોસ્પિટલની સુવિધાઓ) | Detailed cards for 24x7 Emergency, Operation Theatre (OT), ICU/Care Units, Pharmacy/Medicine Counter, Pathology Lab, Diagnostics, Waiting Area (Family Front) with `24x7` / timing tags | `GET /api/facilities` |
| 7 | `/schedule` | **Day-wise Weekly Schedule**<br>(વાર મુજબનું શેડ્યૂલ) | Interactive **Monday to Sunday (સોમવાર થી રવિવાર)** tabs/filters, filter by Department & Session Type (`OPD`, `OT / Operation`, `Special Clinic`, `Vaccination`), room number & notes | `GET /api/schedule` |
| 8 | `/statistics` | **Operations & Medicine Stats**<br>(ઑપરેશન અને દવા વિતરણ આંકડા) | Total & department-wise Successful Operations breakdown, Daily/Monthly/Total Medicine Recipients (દવા લેનાર દર્દીઓ), Pharmacy timings, visual summary cards/charts | `GET /api/stats` |
| 9 | `/family-front` | **Family Front & Support**<br>(દર્દી અને પરિવાર સહાય) | Visiting hours, patient attendant guidelines, railway station landmark directions, helpline info, and Family Inquiry / Feedback form | `POST /api/inquiries`, `GET /api/hospital-info` |
| 10 | `/emergency` | **24x7 Emergency & Care**<br>(ઈમરજન્સી અને એમ્બ્યુલન્સ સેવા) | Direct click-to-call `079840 60653`, 24-hour open status, immediate arrival directions (Opp. Narshi Bhavan, Near Parag Guest House, Opp. Railway Station) | `GET /api/hospital-info`, `GET /api/facilities?category=EMERGENCY` |
| 11 | `/notices` | **Notices & Health Camps**<br>(જાહેરાતો અને આરોગ્ય કેમ્પ) | Upcoming medical checkup camps, vaccination drives, holiday/timing updates, hospital circulars | `GET /api/notices` |
| 12 | `/contact` | **Contact & Location Map**<br>(સંપર્ક અને નકશો) | Full address (Station Road, Yogeshwar Nagar, Khambhalia 361305), Phone (`079840 60653`), 24x7 hours, embedded Google Map / Directions link, Justdial/Google reviews reference | `GET /api/hospital-info` |
| 13 | `/ayushman` | **Ayushman Bharat / PMJAY-MA**<br>(આયુષ્માન ભારત મફત સારવાર) | PMJAY-MA free operations (હરસ-મસા-ભગંદર, એપેન્ડિક્સ, પિતાશયની પથરી), required documents & eligibility checklist | `GET /api/facilities`, `GET /api/hospital-info` |
| 14 | `/book-case` | **Online Case Booking & Status**<br>(ઓનલાઇન દર્દી કેસ નોંધણી) | Patient online case registration (New/Follow-up), department/doctor slot booking, instant Case Token (`SHV/...`), and live queue/case status check via mobile number | `POST /api/cases/online`, `GET /api/cases/status` |

---

### B. Admin Panel Web Pages (હોસ્પિટલ સ્ટાફ / મેનેજમેન્ટ માટે — 13 Pages)

| # | Route | Page Name | Admin Actions | Primary API(s) |
| :-: | :--- | :--- | :--- | :--- |
| 15 | `/admin/login` | **Admin Login** (સ્ટાફ લૉગિન) | Email & Password login with JWT session | `POST /api/auth/login` |
| 16 | `/admin` | **Admin Overview Dashboard** | Summary cards (Operations, Today Cases, Pending Recoveries, Low Stock Medicines, Daily Income vs Expense) + Cache Stats & Clear Cache button | `GET /api/admin/overview`, `GET /api/admin/cache/stats`, `POST /api/admin/cache/clear` |
| 17 | `/admin/cases` | **Online Case & OPD/IPD Manager**<br>(દર્દી કેસ મેનેજમેન્ટ) | Approve online cases, walk-in case entry, live token queue, diagnosis notes, prescription items, admission/operation tag | `GET/POST/PUT /api/admin/cases` |
| 18 | `/admin/pharmacy` | **Medical Store & Medicine Stock**<br>(મેડિકલ અને દવા સ્ટોક) | Medicine inventory CRUD, batch & expiry tracking, low-stock alerts, prescription-linked pharmacy billing (auto deduct stock & update recipients count) | `GET/POST/PUT /api/admin/medicines`, `POST /api/admin/pharmacy-sales` |
| 19 | `/admin/billing` | **Patient Billing & Payment Recovery**<br>(પેમેન્ટ અને બાકી ઉઘરાણી) | Create OPD/OT/Room/Medical bills, track `Paid`/`Partial`/`Pending` dues, log part-payments (Cash/UPI/PMJAY), send WhatsApp payment recovery reminder | `GET/POST /api/admin/bills`, `POST /api/admin/bills/:id/recover` |
| 20 | `/admin/staff` | **Staff Salary & Payment Manager**<br>(સ્ટાફ પગાર અને ઉપાડ) | Manage staff profiles (doctors, nurses, medical, support), attendance/overtime, salary advance (ઉપાડ), monthly payout status & printable salary slip | `GET/POST/PUT /api/admin/staff`, `POST /api/admin/salaries/pay` |
| 21 | `/admin/accounts` | **Income & Expense Accounts (P&L)**<br>(આવક-ખર્ચ અને નફા-નુકસાન ખાતું) | Auto-synced income (Case Fees, OT, Pharmacy Sales, Recovery) + Expenses (Salaries, Medicine Purchase, Electricity, Maintenance, Misc), daily cashbook & monthly P&L | `GET/POST /api/admin/accounts/ledger`, `GET /api/admin/accounts/summary` |
| 22 | `/admin/stats` | **Stats Manager** (આંકડા અપડેટ) | Increment (`+1`, `+5`) or directly update Successful Operations, Medicine Recipients (daily/total), and OPD counts | `PUT /api/admin/stats` |
| 23 | `/admin/departments` | **Departments Manager** | Create, edit, and delete departments (with Gujarati & English fields) | `POST/PUT/DELETE /api/admin/departments` |
| 24 | `/admin/doctors` | **Doctors Manager** | Add/edit/remove doctors and toggle `On Duty` / `On Leave` status in 1 click | `POST/PUT/DELETE /api/admin/doctors` |
| 25 | `/admin/facilities` | **Facilities Manager** | Add/edit/delete facilities, timings, and `is24x7` flags | `POST/PUT/DELETE /api/admin/facilities` |
| 26 | `/admin/schedule` | **Schedule Manager** | Manage Monday–Sunday timetable slots by department, doctor, time, and session type | `POST/PUT/DELETE /api/admin/schedule` |
| 27 | `/admin/notices` | **Notices & Inquiries Manager** | Publish/delete hospital notices & health camps, and review/mark resolved Family Front inquiries | `POST/DELETE /api/admin/notices`, `GET/PATCH /api/admin/inquiries` |

---

## 6. Database Schema Overview (Prisma Models)

1. **`HospitalInfo`** — `nameEn`, `nameGu`, `taglineEn`, `taglineGu`, `addressEn`, `addressGu`, `landmarkEn`, `landmarkGu`, `phonePrimary` (`079840 60653`), `isOpen24x7` (`true`), `rating` (`4.5`), `reviewCount` (`41`), `justdialUrl`, `googleMapsUrl`
2. **`HospitalStats`** — `successfulOperations`, `dailyMedicineRecipients`, `monthlyMedicineRecipients`, `totalMedicineRecipients`, `totalOpdPatients`, `updatedAt`
3. **`Department`** — `id`, `slug`, `nameEn`, `nameGu`, `descriptionEn`, `descriptionGu`, `floorLocation`, `isActive`
4. **`Doctor`** — `id`, `nameEn`, `nameGu`, `qualification`, `specializationEn`, `specializationGu`, `experienceYears`, `photoUrl`, `isOnDuty`, `departmentId` (FK)
5. **`Facility`** — `id`, `titleEn`, `titleGu`, `descriptionEn`, `descriptionGu`, `category`, `timingText`, `is24x7`, `iconName`
6. **`Schedule`** — `id`, `dayOfWeek` (`MONDAY`..`SUNDAY`), `startTime`, `endTime`, `sessionType` (`OPD`, `OPERATION`, `SPECIAL_CLINIC`, `VACCINATION`), `roomNumber`, `notesEn`, `notesGu`, `departmentId` (FK), `doctorId` (FK)
7. **`Notice`** — `id`, `titleEn`, `titleGu`, `contentEn`, `contentGu`, `category`, `publishedAt`, `isPinned`
8. **`FamilyInquiry`** — `id`, `patientOrFamilyName`, `phone`, `message`, `status` (`PENDING`, `RESOLVED`), `createdAt`
9. **`AdminUser`** — `id`, `name`, `email`, `passwordHash`, `role`
10. **`Patient`** — `id`, `uhid` (`SHV-P-001`), `name`, `phone`, `age`, `gender`, `address`, `isAyushmanCardHolder`, `ayushmanCardNo`, `createdAt`
11. **`PatientCase`** — `id`, `caseNo` (`SHV/2026/001`), `tokenNumber`, `caseType` (`ONLINE`, `WALK_IN`, `EMERGENCY`, `IPD`), `visitType` (`NEW`, `FOLLOW_UP`), `patientId` (FK), `departmentId` (FK), `doctorId` (FK), `complaints`, `diagnosisNotes`, `prescriptionNotes`, `status` (`REQUESTED`, `IN_QUEUE`, `CONSULTING`, `ADMITTED`, `COMPLETED`, `CANCELLED`), `visitDate`
12. **`Medicine`** — `id`, `name`, `genericName`, `batchNo`, `expiryDate`, `manufacturer`, `stockQty`, `minStockQty`, `purchasePrice`, `salePrice`, `gstPct`, `isActive`
13. **`PharmacySale` & `PharmacySaleItem`** — Linked to optional `PatientCase` (`caseId`), `billNo`, `patientName`, `totalAmount`, `paymentMode`, `soldAt`, auto-decrements `Medicine.stockQty` & increments `HospitalStats.dailyMedicineRecipients`
14. **`PatientBill` & `PatientPayment`** — Linked to `Patient` & `PatientCase`; breaks down `consultationFee`, `operationCharges`, `roomCharges`, `labCharges`, `pharmacyCharges`, `discountAmt`, `totalAmount`, `paidAmount`, `dueAmount`, `status` (`PAID`, `PARTIAL`, `PENDING`), plus recovery installment logs (`amount`, `paymentMode`, `receivedAt`, `notes`)
15. **`StaffMember` & `StaffSalaryPayment`** — `name`, `role` (`DOCTOR`, `NURSE`, `PHARMACIST`, `RECEPTION`, `WARD_BOY`, `CLEANING`, `ACCOUNTANT`), `phone`, `monthlySalary`, `advanceTaken`, `joiningDate`, `bankUpiDetails`, and monthly payroll records (`monthYear`, `daysPresent`, `grossSalary`, `advanceDeducted`, `netPaid`, `paymentMode`, `status`, `paidAt`)
16. **`HospitalLedgerEntry`** — `id`, `entryType` (`INCOME`, `EXPENSE`), `category` (`OPD_FEE`, `OPERATION`, `PHARMACY_SALE`, `PAYMENT_RECOVERY`, `PMJAY_CLAIM`, `STAFF_SALARY`, `MEDICINE_PURCHASE`, `ELECTRICITY`, `MAINTENANCE`, `RENT`, `MISC`), `amount`, `paymentMode`, `referenceId`, `description`, `entryDate`

---

## 7. Cache Management Strategy (ક્રમબદ્ધ Cache Management વ્યવસ્થા)

હોસ્પિટલ પોર્ટલ પર દર્દીઓ અને પરિવારજનોને પેજ **ઝડપી (< 100ms)** ખૂલે અને Admin કોઈ ફેરફાર કરે (જેમ કે Doctor `On Duty` status, ઑપરેશન કાઉન્ટ, કે શેડ્યૂલ) તો તરત લાઇવ ડેટા દેખાય તે માટે **4-Layer Cache Architecture** રહેશે:

### Layer 1: Backend In-Memory Cache (`backend/src/config/cache.js`)
* **Library:** `node-cache` (lightweight zero-dependency TTL in-memory store; Redis-swappable interface `get/set/delByPrefix` રાખવું).
* **Resource-Wise TTL Policy:**
  * `hospital-info`, `facilities`, `departments`: **TTL `15 minutes` (900s)** — Static/semi-static માહિતી.
  * `doctors`, `schedule`, `notices`: **TTL `5 minutes` (300s)** — દૈનિક શેડ્યૂલ અને ડૉક્ટર યાદી.
  * `stats` (Operations & Medicine Recipients) & `today-schedule`: **TTL `60 seconds` (60s)** — હાઇ-ફ્રિક્વન્સી આંકડા.
  * `/api/admin/*`, `/api/auth/*`, `/api/cases/*` (online token tracking), & `POST /api/inquiries`: **Never Cached (`no-store`)** — Patient cases, billing recovery, pharmacy stock, staff salaries & income/expense accounts always read live DB.
* **HTTP Response Caching & ETag:**
  * Public `GET` middleware (`cacheMiddleware(keyPrefix, ttlSeconds)`) response headers માં `X-Cache: HIT | MISS`, `Cache-Control: public, max-age=30, stale-while-revalidate=60` અને `ETag` ઉમેરશે જેથી બ્રાઉઝર/CDN `304 Not Modified` વાપરી શકે.

### Layer 2: Automatic Event-Driven Cache Invalidation (Admin ફેરફાર પર તરત ક્લીન)
Admin Panel માંથી કોઈ પણ `POST` / `PUT` / `PATCH` / `DELETE` થાય ત્યારે controller ઓટોમેટિક સંબંધિત cache keys flush કરશે:
* `PUT /api/admin/stats` → `invalidatePrefix('stats:')`
* `POST/PUT/DELETE /api/admin/doctors` → `invalidatePrefix('doctors:')`, `invalidatePrefix('departments:')`, `invalidatePrefix('schedule:')`
* `POST/PUT/DELETE /api/admin/departments` → `invalidatePrefix('departments:')`, `invalidatePrefix('doctors:')`, `invalidatePrefix('schedule:')`
* `POST/PUT/DELETE /api/admin/facilities` → `invalidatePrefix('facilities:')`
* `POST/PUT/DELETE /api/admin/schedule` → `invalidatePrefix('schedule:')`
* `POST/DELETE /api/admin/notices` → `invalidatePrefix('notices:')`
* **Manual Flush & Cache Stats API:** `GET /api/admin/cache/stats` (hits, misses, active keys) અને `POST /api/admin/cache/clear` ("Clear Portal Cache" બટન માટે).

### Layer 3: Frontend Client Cache (`TanStack Query` + Instant Storage Snapshot)
* **TanStack Query Global Config (`frontend/src/lib/queryClient.ts`):**
  * `staleTime`: `60 * 1000` (1 min for stats/doctors), `5 * 60 * 1000` (5 min for departments/facilities/hospital-info).
  * `gcTime`: `30 * 60 * 1000` (30 minutes memory retention while browsing tabs).
  * `refetchOnWindowFocus: true` for `/statistics` & `/doctors` duty status.
* **Admin Mutation Invalidations:** Admin dashboard માં mutation સફળ થતાં જ `queryClient.invalidateQueries(...)` કોલ થશે.
* **Offline / Slow Network Fallback (`localStorage`):** `hospital-info`, `today-schedule`, અને `emergency` helpline (`079840 60653`) માટે lightweight `localStorage` snapshot (`v1` key + timestamp) સેવ થશે જેથી 2G/ધીમા નેટવર્કમાં પણ Family Front અને Helpline નંબર તરત દેખાય.
* **Zero-Delay Bilingual Switch (`gu` ↔ `en`):** બંને JSON (`gu.json`, `en.json`) બંડલમાં preload રાખવા અને language preference `localStorage` માં cache કરવી જેથી ભાષા બદલતી વખતે API કોલ કે flicker ન થાય.

### Layer 4: Next.js Image, Static Assets & Admin Cache Control UI
* `frontend/public/images/*` અને `/uploads/*` એસેટ્સ પર Next.js `<Image>` optimization + long-lived `Cache-Control: public, max-age=31536000, immutable`.
* **`/admin` Dashboard Cache Card:** સ્ટાફને લાઇવ **Cache Hit/Miss Counter**, **Active Cached Keys**, અને 1-ક્લિક **"Clear Cache & Sync Live"** બટન મળશે.

---

## 8. Development Roadmap (તબક્કાવાર અમલીકરણ)

- **Phase 1 — Project, Assets & Database Setup:** Initialize `frontend/` (Next.js + Tailwind + TanStack Query) and `backend/` (Node.js + Express + Prisma), copy verified hospital images into `frontend/public/images/`, configure PostgreSQL (`docker-compose.yml`), write `schema.prisma`, and create `seed.js` with Shivalik Hospital Jamkhambhaliya's real address, phone (`079840 60653`), Dr. Prakash K. Dharaviya (Parmar), PMJAY-MA details, 24-hour status, departments, doctors, facilities, and Monday–Sunday schedules.
- **Phase 2 — Backend REST APIs, Auth & Cache Layer:** Implement public endpoints wrapped with `cacheMiddleware`, auto-invalidation on admin CRUD mutations, `/api/admin/cache/*` stats/clear routes, Zod validation, JWT admin authentication, and tests/healthcheck.
- **Phase 3 — Public Next.js Pages (14 Routes):** Build shared layout (Emergency Top Bar, Navbar with Gujarati/English toggle, Footer), configure TanStack Query & `localStorage` emergency fallback cache, and implement all 14 public pages cleanly including `/ayushman`, `/book-case` (Online Patient Case & Queue Token), ICU/Trauma surgical list, and responsive mobile-first UI.
- **Phase 4 — Admin Dashboard & Hospital ERP (13 Routes):** Build `/admin/login` and all management pages — including **Online Case Manager**, **Medical/Pharmacy Stock & Billing**, **Patient Billing & Payment Recovery (with WhatsApp reminders)**, **Staff Salary/Advance Payouts**, **Income & Expense P&L Accounts**, stats/schedules, and cache inspector.
- **Phase 5 — Verification & Polish:** Verify `prisma db push` / `seed`, test cache `HIT`/`MISS` + invalidation on admin updates, run `next build` & TypeScript check, and verify responsive Mobile & Desktop views in both Gujarati & English.

---

## 9. Ready-to-Use Master Prompt (વેબસાઇટ બનાવવા માટેનો ફાઇનલ Prompt)

```text
Build a complete, production-ready Full-Stack Hospital Portal ("Family Front Edition") for **Shivalik Hospital, Jamkhambhaliya** using **Next.js (App Router, TypeScript, Tailwind CSS)** for the frontend and **Node.js + Express + Prisma (PostgreSQL)** for the backend.

### Hospital Profile (Seed as Real Default Data)
- **Hospital Name:** Shivalik Hospital Jamkhambhaliya (શિવાલિક હોસ્પિટલ, જામખંભાળિયા)
- **Lead Surgeon / Director:** Dr. Prakash K. Dharaviya (Parmar) — MBBS, M.S., FMAS, FIAGES (General & Laparoscopic Surgeon; Ex-Surgeon G.G. Hospital Jamnagar & General Hospital Jamkhambhaliya)
- **Address:** Railway Station Road, Opposite Narshi Bhavan, Near Parag Guest House, Yogeshwar Nagar, Khambhalia, Gujarat 361305
- **Phone:** 079840 60653
- **Hours:** Open 24 Hours (24/7 Emergency, ICU & Trauma Care)
- **Gov Scheme:** Ayushman Bharat / PMJAY-MA Free Operations & Treatment
- **Rating Highlight:** 4.5 ★ (41 Google Reviews)
- **Justdial Reference:** https://www.justdial.com/Khambhalia/Shivalik-Hospital-Near-Parag-Guest-House-Opposite-Railway-Station-Station-Road/9999PX288-X288-230717162340-I6D4_BZDET

### Core Requirements
1. **Bilingual UI (Gujarati `gu` & English `en`):** Include an instant language switcher in the header (preloaded JSON dictionaries cached in memory/`localStorage`) so patients and families can browse the entire portal in Gujarati or English with zero flicker.
2. **Core Hospital Features:**
   - **Hospital Facilities (સુવિધાઓ):** 24x7 Emergency, ICU & Trauma Center, General, Laparoscopic, Endoscopic & Endourology OT, Patient Care & Consultation Rooms, Medicine / Pharmacy Counter, Pathology Lab, Diagnostics, Waiting Area (Family Front).
   - **Ayushman Bharat / PMJAY-MA Care:** Dedicated highlights and eligibility guide for free laser & laparoscopic surgeries (Piles/Fissure/Fistula, Appendix, Gallbladder Stones, etc.).
   - **Hospital Departments & Procedures (વિભાગો અને ઉપલબ્ધ સારવાર):** General Surgery (Laparoscopy, Endoscopy, Endourology, Hernia, Appendix, Piles, Gallbladder, Thyroid, Prostate, Hysterectomy, Diabetic Foot), General Medicine, Polytrauma & Surgical Emergency, Pathology, Pharmacy.
   - **Doctors Directory (ડૉક્ટર્સ):** Qualifications (`MBBS, M.S., FMAS, FIAGES`), specialty, experience, On-Duty / On-Leave badge, and consultation days.
   - **Live Impact Statistics:** Successful Operations Count (સફળતાપૂર્વક થયેલાં ઑપરેશનોની સંખ્યા) and Medicine Recipients Count (કેટલા લોકો દવા લે છે — daily, monthly, total), plus total OPD patients.
   - **Day-wise Weekly Schedule (કયા વારે કયું શેડ્યૂલ):** Interactive Monday–Sunday schedule filterable by Day, Department, and Session Type (OPD, Operation Day, Special Clinic, Vaccination), plus an automatic "Today's Schedule" widget on the home page.
   - **Family Front Support:** Visiting hours, attendant instructions, railway station landmark directions, click-to-call `079840 60653`, and an inquiry submission form.
   - **Online Patient Case Management (`/book-case` & `/admin/cases`):** Patients can book an online OPD/Follow-up case, get an instant Case No (`SHV/...`) & queue token, and track live queue status; doctors/staff can record consultation notes, prescriptions, and admission/OT status.
   - **Hospital Medical Store / Pharmacy (`/admin/pharmacy`):** Complete medicine catalog with batch, expiry date, stock alerts, prescription-linked pharmacy billing, auto stock deduction, and automatic increment of medicine recipient stats.
   - **Patient Billing & Payment Recovery (`/admin/billing`):** Combined OPD/OT/Room/Pharmacy billing (`Paid`, `Partial`, `Pending`), due recovery list, partial-payment receipt entries (Cash/UPI/PMJAY), and 1-click WhatsApp due reminder links.
   - **Staff Salary & Payment Management (`/admin/staff`):** Staff directory (doctors, nurses, pharmacist, ward staff), attendance/advance (`ઉપાડ`), monthly payroll calculation, payment payout tracking, and printable salary slip.
   - **Hospital Income & Expense Accounting (`/admin/accounts`):** Real-time P&L ledger auto-capturing OPD, Operation, Pharmacy & Recovery income alongside Staff Salary, Medicine Purchase, Electricity & Maintenance expenses with daily cashbook & monthly summary.
3. **Multi-Layer Cache Management System (Required):**
   - **Backend (`node-cache` + HTTP ETag/`Cache-Control`):** Implement `cacheMiddleware` with tiered TTL (`900s` static info/facilities, `300s` doctors/schedule/notices, `60s` stats/today's schedule; `no-store` for live cases, pharmacy stock, billing recovery, staff salary & ledger), `X-Cache: HIT|MISS` headers, automatic prefix-based cache invalidation on every Admin `POST/PUT/PATCH/DELETE`, and `GET /api/admin/cache/stats` + `POST /api/admin/cache/clear`.
   - **Frontend (TanStack Query + Emergency Local Snapshot):** Configure `staleTime`/`gcTime`, auto query invalidation on admin mutations, `localStorage` fallback snapshot for hospital helpline & today's schedule on slow networks, and an Admin Dashboard **"Cache Status & Clear Portal Cache"** widget.

### Required Next.js App Router Pages (27 Pages)
Public Routes:
1. `/` - Home (Family Front Overview, 24x7 Emergency Bar, Live Operations & Medicine Stats, Today's Schedule Widget, Highlighted Facilities, Rating & Reviews Highlight, Latest Notices)
2. `/departments` - All Hospital Departments
3. `/departments/[id]` - Department Detail with assigned doctors and department weekly schedule
4. `/doctors` - Doctors Directory with search + filter by department and On-Duty status
5. `/doctors/[id]` - Doctor Profile with bio, qualifications, and weekly timings
6. `/facilities` - All Hospital Facilities & Services with 24x7 / timing badges
7. `/schedule` - Interactive Day-wise Weekly Schedule (Monday to Sunday)
8. `/statistics` - Successful Operations & Medicine Recipients detailed breakdown + pharmacy timings
9. `/family-front` - Patient & Family Support (visiting hours, guidelines, inquiry form)
10. `/emergency` - 24x7 Emergency & Quick Helpline (`079840 60653`) + Station Road arrival guide
11. `/notices` - Hospital Notices & Health Camps
12. `/contact` - Address, Phone, Hours, Google Maps Directions & Justdial reference
13. `/ayushman` - Ayushman Bharat / PMJAY-MA Free Operations & Treatment Guide
14. `/book-case` - Online Patient Case Booking & Live Queue Token Status Lookup

Admin Routes (JWT Protected):
15. `/admin/login` - Admin Login
16. `/admin` - Admin Dashboard Overview + Cache Stats & Clear Portal Cache Widget
17. `/admin/cases` - Online Patient Case, Queue Token, Diagnosis & Prescription Manager
18. `/admin/pharmacy` - Medical Store Medicine Inventory, Expiry Alerts & Pharmacy Billing
19. `/admin/billing` - Patient Billing, Due Recovery Ledger & WhatsApp Payment Reminders
20. `/admin/staff` - Staff Directory, Attendance, Advances & Monthly Salary Payouts
21. `/admin/accounts` - Hospital Income, Expense & Monthly Net Profit/Loss (P&L) Ledger
22. `/admin/stats` - Update Successful Operations & Medicine Recipients counts
23. `/admin/departments` - CRUD for Departments (Gujarati & English)
24. `/admin/doctors` - CRUD for Doctors + On-Duty quick toggle
25. `/admin/facilities` - CRUD for Facilities
26. `/admin/schedule` - CRUD for Monday–Sunday Schedules
27. `/admin/notices` - CRUD for Notices & View/Resolve Family Inquiries

### Backend & Deliverables
- Organize cleanly into `frontend/` and `backend/` folders with `docker-compose.yml` for PostgreSQL, `.env.example` files, and a clear `README.md`.
- Store verified visual assets in `frontend/public/images/` and optimize via Next.js `<Image>`.
- Use Zod validation, JWT + bcrypt auth, Helmet, CORS, `node-cache` middleware with prefix invalidation, and Prisma ORM with a complete `prisma/seed.js`.
- Verify that backend routes and caching (`HIT`/`MISS` & admin invalidation) work, Prisma schema is valid, and Next.js builds cleanly with zero TypeScript or build errors.
```

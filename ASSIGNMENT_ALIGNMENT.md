# On-Demand Service Application — Assignment Alignment

This document maps the **assignment requirements** to the current project so we stay on track. We build functionality **step by step**; no structural changes, only alignment check.

---

## One Exception (As Agreed)

| Assignment says | Our choice |
|-----------------|------------|
| **User App: Mobile (React Native)** | **User-facing app: Next.js (web)** — same features as “mobile app” but delivered as a responsive website. Admin panel remains Next.js as required. |

All other requirements are followed as specified.

---

## Required Technology Stack — Alignment

| Layer | Required | Current |
|-------|----------|---------|
| **Backend** | Node.js, TypeScript, MySQL, REST APIs, (Express/Sequelize recommended) | ✅ Node.js, TypeScript, Express, MySQL, Sequelize |
| **Admin Panel** | Next.js, TypeScript | ✅ `apps/admin` (Next.js, TypeScript) |
| **User App** | React Native (see exception above) | ✅ Next.js in `apps/web` (TypeScript) |
| **Server state** | React Query | ⏳ To add when we build list/bookings flows |
| **Database** | MySQL, relational schema (Users, Roles, Services, Bookings) | ✅ MySQL + Sequelize; Users + Roles done; Services, Bookings next |

---

## Functional Requirements — Status

### 1. User App (Web in our case)

| Requirement | Status |
|-------------|--------|
| User authentication (sign up / login) | ✅ Done — signup, login, role (User/Provider), email OTP verification |
| View list of available services | ⏳ Next — needs Services API + UI |
| Book a service (date & time) | ⏳ After services — needs Bookings API + UI |
| View booking history and status | ⏳ After bookings |
| Basic profile management | ⏳ After core flows |

### 2. Admin Panel (Web)

| Requirement | Status |
|-------------|--------|
| Admin login | ⏳ Reuse auth API with role=admin |
| Manage users (customers & service providers) | ⏳ After Users API + admin UI |
| Manage services and categories | ⏳ After Services/Categories APIs |
| View and update booking status | ⏳ After Bookings API |
| Simple dashboard (bookings count, users count) | ⏳ After data models exist |

### 3. Backend APIs

| API area | Status |
|----------|--------|
| Authentication | ✅ Register, login, JWT, send OTP, verify email |
| Role-based access (User / Provider / Admin) | ✅ Roles in DB + JWT; middleware ready |
| Users | ⏳ CRUD/list (and admin-only where needed) |
| Services (and categories) | ⏳ Models + CRUD APIs |
| Bookings | ⏳ Model + create/list/update status APIs |
| Error handling and validation | ✅ Central error handler, express-validator, consistent responses |

---

## Database — Current vs Required

| Entity | Required | Current |
|--------|----------|---------|
| Users | ✅ | ✅ `users` (name, email, password, role, emailVerified) |
| Roles | ✅ | ✅ Enum on User: `user` \| `provider` \| `admin` |
| Verification OTP | — | ✅ `verification_otps` (email verification) |
| Services | ✅ | ⏳ To add |
| Categories | Implied (manage services/categories) | ⏳ To add (or embed in services) |
| Bookings | ✅ | ⏳ To add |

---

## Non-Functional Requirements

| Requirement | Status |
|-------------|--------|
| Clean folder structure | ✅ `apps/api`, `apps/web`, `apps/admin`; `src/config`, `controllers`, `models`, `routes`, `middleware`, `services`, `utils`, `types` |
| Readable, maintainable code | ✅ TypeScript, layered API, shared UI components |
| Environment-based configuration | ✅ `.env` / `env.example` for API; `NEXT_PUBLIC_*` for frontends |
| API documentation (README or Postman) | ⏳ To add when APIs are stable |

---

## Deliverables Checklist (For Later)

- [ ] GitHub repo (or zip): backend, admin panel, (mobile →) **web app** code
- [ ] README: overview, tech stack, setup, sample credentials
- [ ] Database schema (SQL file or diagram)

---

## Next Steps (Step by Step)

1. **Services & Categories** — DB models + REST APIs (list, create, update, delete); optional categories.
2. **Bookings** — DB model (user, provider, service, date/time, status) + APIs (create, list, update status).
3. **User app (web)** — Services list, book service, booking history, profile (using React Query where appropriate).
4. **Admin panel** — Login, dashboard (counts), manage users, services/categories, bookings.
5. **Docs & schema** — README, Postman/README API summary, SQL or schema diagram.

---

**Summary:** The project is **aligned with the assignment** except for using **Next.js for the user app instead of React Native**. Backend stack, roles, auth, and structure match. We proceed step by step with Services → Bookings → User web UI → Admin panel → docs/schema.

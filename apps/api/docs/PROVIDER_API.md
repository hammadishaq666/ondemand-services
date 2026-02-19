# Provider API

All provider routes require **JWT** in header: `Authorization: Bearer <token>` and user **role = provider**.

Base path: **`/provider`**

---

## Profile

| Method | Path | Description |
|--------|------|-------------|
| GET | /provider/profile | Get or create provider profile |
| PUT | /provider/profile | Update profile (bio, experienceYears, profileImage) |

---

## Sections (optional grouping)

| Method | Path | Description |
|--------|------|-------------|
| GET | /provider/sections | List my sections |
| POST | /provider/sections | Create section (title, description?) |
| PUT | /provider/sections/:id | Update section |
| DELETE | /provider/sections/:id | Delete section |

---

## Services

| Method | Path | Description |
|--------|------|-------------|
| GET | /provider/services | List my services (with images, category, section) |
| POST | /provider/services | Create service (title, description, price, durationMinutes, categoryId, sectionId?, imageUrls?) |
| PUT | /provider/services/:id | Update service |
| DELETE | /provider/services/:id | Delete service |

**Create/Update service body:**  
`imageUrls` = array of image URL strings.  
`sectionId` = optional; use a section id from GET /provider/sections.

---

## Availability

| Method | Path | Description |
|--------|------|-------------|
| GET | /provider/availability | Get my availability slots |
| PUT | /provider/availability | Set slots. Body: `{ "slots": [ { "dayOfWeek": 0-6, "startTime": "09:00", "endTime": "17:00", "isAvailable": true } ] }` |

---

## Bookings

| Method | Path | Description |
|--------|------|-------------|
| GET | /provider/bookings | My bookings. Query: `?status=Pending|Accepted|Rejected|Completed|Cancelled` |
| PATCH | /provider/bookings/:id/status | Update status. Body: `{ "status": "Accepted" | "Rejected" | "Completed" | "Cancelled" }` |

---

## Public (no auth)

| Method | Path | Description |
|--------|------|-------------|
| GET | /categories | List all categories (for dropdown when creating service) |

---

## Seed categories

Before creating services, seed default categories:

```bash
cd apps/api && node database/seed-categories.js
```

Or insert categories manually; services require a valid `categoryId`.

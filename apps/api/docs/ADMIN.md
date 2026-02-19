# Admin

Admins have full access to view and manage users, services, and bookings. **Admin accounts cannot be created via public signup** (best practice for security).

## Creating the first admin

From the `apps/api` directory, set environment variables and run the seed script:

```bash
# Option 1: Set in .env
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=YourSecurePassword
ADMIN_NAME=Admin

npm run seed:admin
```

```bash
# Option 2: One-off without changing .env
ADMIN_EMAIL=admin@example.com ADMIN_PASSWORD=YourSecurePassword npm run seed:admin
```

- If an admin with that email already exists, the script does nothing.
- Log in at the app’s login page with this email and password. If the same email has other roles, choose **Admin** when prompted.

## Admin API (all require `Authorization: Bearer <admin_jwt>`)

| Method | Path | Description |
|--------|------|-------------|
| GET | /admin/dashboard | Stats: users, providers, services, bookings counts |
| GET | /admin/users | List users (query: role, search, page, limit) |
| GET | /admin/users/:id | Get one user (with provider profile if any) |
| GET | /admin/services | List all services (query: categoryId, isActive, search, page, limit) |
| PATCH | /admin/services/:id | Update service (body: isActive) |
| DELETE | /admin/services/:id | Delete a service |
| GET | /admin/bookings | List all bookings (query: status, page, limit) |

## Frontend

Admin UI lives under `/admin` in the same web app:

- `/admin/dashboard` – overview and quick links
- `/admin/users` – list/filter users and providers
- `/admin/services` – list services, activate/deactivate, delete
- `/admin/bookings` – list all bookings with filters

Only users with `role: 'admin'` can access these routes; others are redirected.

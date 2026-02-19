-- Migration: Allow same email for multiple roles (unique per email+role) and add is_active.
-- Run this once if you have an existing users table with a global unique on email.
-- If you get "Duplicate key name" or "check that column exists", some steps may already be applied; run the rest manually.

-- 1. Drop existing unique index on email (if present). If it fails, run: SHOW INDEX FROM users; and DROP INDEX <Key_name>;
ALTER TABLE users DROP INDEX email;

-- 2. Add composite unique so (email, role) is unique
ALTER TABLE users ADD UNIQUE KEY users_email_role_unique (email, role);

-- 3. Add is_active if not present (fails if column exists)
ALTER TABLE users ADD COLUMN is_active TINYINT(1) NOT NULL DEFAULT 1;

-- 4. Index for lookups by email (fails if idx_users_email exists)
CREATE INDEX idx_users_email ON users (email);

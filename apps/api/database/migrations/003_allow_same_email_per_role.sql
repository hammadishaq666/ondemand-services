-- Allow same email for different roles: unique on (email, role) instead of email only.
-- Run this so one person can have both a User account and a Provider account with the same email.
--
-- Step 1: Drop the existing unique index on email (name may be 'email' or 'users_email_unique' or similar).
-- If it fails, run: SHOW INDEX FROM users; and use the actual Key_name for the unique index on email.
ALTER TABLE users DROP INDEX email;

-- Step 2: Add composite unique so (email, role) is unique (same email allowed for 'user' and 'provider').
ALTER TABLE users ADD UNIQUE KEY users_email_role_unique (email, role);

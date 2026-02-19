-- Add is_active column if your users table was created before this was in the model.
-- Run this if you get "Database error" on login/register.
-- If you get "Duplicate column name 'is_active'", the column already exists and you can ignore this.

ALTER TABLE users ADD COLUMN is_active TINYINT(1) NOT NULL DEFAULT 1;

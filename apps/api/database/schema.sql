-- On-Demand Service Application - Database Schema
-- Run after creating the database. Tables are also created by Sequelize sync.
-- Email is unique per (email, role) so the same email can have both USER and PROVIDER accounts.

-- Users (same email allowed for different roles)
CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('user', 'provider', 'admin') NOT NULL DEFAULT 'user',
  emailVerified TINYINT(1) NOT NULL DEFAULT 0,
  phone VARCHAR(20),
  profile_image VARCHAR(500),
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  createdAt DATETIME NOT NULL,
  updatedAt DATETIME NOT NULL,
  UNIQUE KEY users_email_role_unique (email, role),
  INDEX idx_users_email (email)
) ENGINE=InnoDB;

-- Categories (admin can manage; seed default for providers)
CREATE TABLE IF NOT EXISTS categories (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  createdAt DATETIME NOT NULL,
  updatedAt DATETIME NOT NULL,
  INDEX idx_categories_slug (slug)
) ENGINE=InnoDB;

-- Provider profiles (one per provider user)
CREATE TABLE IF NOT EXISTS provider_profiles (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL UNIQUE,
  bio TEXT,
  experience_years INT UNSIGNED,
  profile_image VARCHAR(500),
  is_verified TINYINT(1) NOT NULL DEFAULT 0,
  rating DECIMAL(3,2) NOT NULL DEFAULT 0,
  total_reviews INT UNSIGNED NOT NULL DEFAULT 0,
  createdAt DATETIME NOT NULL,
  updatedAt DATETIME NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_provider_profiles_user_id (user_id)
) ENGINE=InnoDB;

-- Service sections (optional grouping per provider)
CREATE TABLE IF NOT EXISTS service_sections (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  provider_id INT UNSIGNED NOT NULL,
  title VARCHAR(100) NOT NULL,
  description TEXT,
  createdAt DATETIME NOT NULL,
  updatedAt DATETIME NOT NULL,
  FOREIGN KEY (provider_id) REFERENCES provider_profiles(id) ON DELETE CASCADE,
  INDEX idx_service_sections_provider_id (provider_id)
) ENGINE=InnoDB;

-- Services
CREATE TABLE IF NOT EXISTS services (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  provider_id INT UNSIGNED NOT NULL,
  section_id INT UNSIGNED,
  category_id INT UNSIGNED NOT NULL,
  title VARCHAR(200) NOT NULL,
  description TEXT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  duration_minutes INT UNSIGNED NOT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  createdAt DATETIME NOT NULL,
  updatedAt DATETIME NOT NULL,
  FOREIGN KEY (provider_id) REFERENCES provider_profiles(id) ON DELETE CASCADE,
  FOREIGN KEY (section_id) REFERENCES service_sections(id) ON DELETE SET NULL,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT,
  INDEX idx_services_provider_id (provider_id),
  INDEX idx_services_category_id (category_id),
  INDEX idx_services_section_id (section_id)
) ENGINE=InnoDB;

-- Service images (multiple per service)
CREATE TABLE IF NOT EXISTS service_images (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  service_id INT UNSIGNED NOT NULL,
  image_url VARCHAR(500) NOT NULL,
  createdAt DATETIME NOT NULL,
  updatedAt DATETIME NOT NULL,
  FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE CASCADE,
  INDEX idx_service_images_service_id (service_id)
) ENGINE=InnoDB;

-- Provider availability (per day of week)
CREATE TABLE IF NOT EXISTS provider_availability (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  provider_id INT UNSIGNED NOT NULL,
  day_of_week TINYINT UNSIGNED NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  is_available TINYINT(1) NOT NULL DEFAULT 1,
  createdAt DATETIME NOT NULL,
  updatedAt DATETIME NOT NULL,
  UNIQUE KEY uk_provider_availability_provider_day (provider_id, day_of_week),
  FOREIGN KEY (provider_id) REFERENCES provider_profiles(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Bookings
CREATE TABLE IF NOT EXISTS bookings (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  service_id INT UNSIGNED NOT NULL,
  provider_id INT UNSIGNED NOT NULL,
  booking_date DATE NOT NULL,
  booking_time TIME NOT NULL,
  status ENUM('Pending','Accepted','Rejected','Completed','Cancelled') NOT NULL DEFAULT 'Pending',
  total_price DECIMAL(10,2) NOT NULL,
  notes TEXT,
  payment_status ENUM('Pending','Paid') NOT NULL DEFAULT 'Pending',
  createdAt DATETIME NOT NULL,
  updatedAt DATETIME NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE RESTRICT,
  FOREIGN KEY (provider_id) REFERENCES provider_profiles(id) ON DELETE CASCADE,
  INDEX idx_bookings_provider_date_time (provider_id, booking_date, booking_time),
  INDEX idx_bookings_user_id (user_id),
  INDEX idx_bookings_status (status)
) ENGINE=InnoDB;

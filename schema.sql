-- Vehicle Log System Database Schema
-- MySQL Database Schema for Digital Ocean

-- Create database (if needed)
-- CREATE DATABASE IF NOT EXISTS vehicle_log;
USE fischer_db;



-- Create users table
-- Note: username is used for credentials login, email is used for Google OAuth
-- At least one of username or email must be provided
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(255) UNIQUE,
  email VARCHAR(255) UNIQUE,
  password VARCHAR(255),
  name VARCHAR(255),
  role ENUM('admin', 'user') DEFAULT 'user',
  google_id VARCHAR(255) UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Create vehicles table
CREATE TABLE IF NOT EXISTS vehicles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  make VARCHAR(255) NOT NULL,
  model VARCHAR(255) NOT NULL,
  year INT NOT NULL,
  color VARCHAR(255),
  license_plate VARCHAR(255) UNIQUE,
  mileage INT,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Insert default admin user (password: admin)
-- Note: DO NOT use the INSERT statement below - it has an invalid password hash
-- Instead, use one of these methods:
-- 1. Visit /api/init to auto-create admin user with proper password hash
-- 2. Visit /api/fix-admin to reset admin password to proper hash
-- 
-- If you must insert manually, generate a proper bcrypt hash first:
-- You can use Node.js: require('bcryptjs').hashSync('admin', 10)


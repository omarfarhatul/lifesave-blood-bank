-- Blood Donor Management System Database Schema
-- Database: blood_donor_db

CREATE DATABASE IF NOT EXISTS blood_donor_db;
USE blood_donor_db;

-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin', 'user') DEFAULT 'user',
  blood_group VARCHAR(10) DEFAULT NULL,
  profile_image TEXT DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Donors Table
CREATE TABLE IF NOT EXISTS donors (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  name VARCHAR(100) NOT NULL,
  blood_group ENUM('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-') NOT NULL,
  age INT NOT NULL,
  phone VARCHAR(20) NOT NULL,
  email VARCHAR(100) NOT NULL,
  address TEXT NOT NULL,
  last_donation_date DATE DEFAULT NULL,
  is_available BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 3. Blood Requests Table
CREATE TABLE IF NOT EXISTS blood_requests (
  id INT PRIMARY KEY AUTO_INCREMENT,
  requester_id INT NOT NULL,
  patient_name VARCHAR(100) NOT NULL,
  blood_group ENUM('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-') NOT NULL,
  hospital_name VARCHAR(150) NOT NULL,
  contact_number VARCHAR(20) NOT NULL,
  urgency_level ENUM('low', 'medium', 'high', 'critical') NOT NULL,
  status ENUM('pending', 'fulfilled', 'cancelled') DEFAULT 'pending',
  request_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  notes TEXT,
  FOREIGN KEY (requester_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 4. Donations Table
CREATE TABLE IF NOT EXISTS donations (
  id INT PRIMARY KEY AUTO_INCREMENT,
  donor_id INT NOT NULL,
  request_id INT DEFAULT NULL,
  donation_date DATE NOT NULL,
  blood_group VARCHAR(5) NOT NULL,
  units DECIMAL(4,1) NOT NULL,
  hospital VARCHAR(150) NOT NULL,
  notes TEXT,
  FOREIGN KEY (donor_id) REFERENCES donors(id) ON DELETE CASCADE,
  FOREIGN KEY (request_id) REFERENCES blood_requests(id) ON DELETE SET NULL
);

-- 5. Reviews Table
CREATE TABLE IF NOT EXISTS reviews (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT,
  user_name VARCHAR(100),
  rating INT NOT NULL,
  comment TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Insert Default Admin User
-- Email: admin@bloodbank.com
-- Password: Admin@123 (stored as bcrypt hash of Admin@123, salt rounds: 10)
-- Hash value: $2a$10$UoWbX.NfS5D7ZJ1HshZzFOKS4kEqSIn.jK5pX2zK96gD1z6/m9zIe
INSERT INTO users (name, email, password, role)
VALUES (
  'System Administrator',
  'admin@bloodbank.com',
  '$2a$10$UoWbX.NfS5D7ZJ1HshZzFOKS4kEqSIn.jK5pX2zK96gD1z6/m9zIe',
  'admin'
) ON DUPLICATE KEY UPDATE email=email;

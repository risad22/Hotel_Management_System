-- Comfort for You v2 — MySQL/MariaDB schema & seed
CREATE DATABASE IF NOT EXISTS comfort_for_you;
USE comfort_for_you;

-- Users
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('user','admin') NOT NULL DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Rooms
CREATE TABLE IF NOT EXISTS rooms (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  type ENUM('standard','deluxe','suite') NOT NULL DEFAULT 'standard',
  price DECIMAL(10,2) NOT NULL,
  capacity INT NOT NULL DEFAULT 2,
  amenities JSON NULL,
  image_url TEXT NULL,
  status ENUM('available','maintenance') DEFAULT 'available'
);

-- Bookings
CREATE TABLE IF NOT EXISTS bookings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL,
  phone VARCHAR(40) NOT NULL,
  guests INT NOT NULL,
  checkin DATE NOT NULL,
  checkout DATE NOT NULL,
  room_type ENUM('standard','deluxe','suite') NOT NULL,
  notes TEXT NULL,
  status ENUM('confirmed','cancelled') NOT NULL DEFAULT 'confirmed',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Payments (optional)
CREATE TABLE IF NOT EXISTS payments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  booking_id INT NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  method ENUM('card','bkash','cash') NOT NULL,
  paid_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_booking FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE
);

-- Seed rooms with direct image URLs
INSERT INTO rooms (name, type, price, capacity, amenities, image_url) VALUES
('Ocean Deluxe', 'deluxe', 95, 3, JSON_ARRAY('wifi','ac','breakfast','tv'), 'https://images.unsplash.com/photo-1501117716987-c8e1ecb2101f?q=80&w=1200&auto=format&fit=crop'),
('Skyline Suite', 'suite', 160, 4, JSON_ARRAY('wifi','ac','breakfast','tv'), 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?q=80&w=1200&auto=format&fit=crop'),
('Garden Deluxe', 'deluxe', 110, 3, JSON_ARRAY('wifi','breakfast','tv'), 'https://images.unsplash.com/photo-1616594618953-1ff7c0dbd4a9?q=80&w=1200&auto=format&fit=crop'),
('Cozy Standard', 'standard', 55, 2, JSON_ARRAY('wifi'), 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?q=80&w=1200&auto=format&fit=crop');

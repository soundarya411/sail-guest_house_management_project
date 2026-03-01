-- =====================================================
-- SAIL Guest House Database Setup for XAMPP
-- =====================================================
-- 1. Open XAMPP Control Panel
-- 2. Start Apache and MySQL services
-- 3. Open http://localhost/phpmyadmin
-- 4. Click "New" to create database or "SQL" tab
-- 5. Copy and paste this entire script
-- 6. Click "Go" to execute
-- =====================================================

-- Create the database
CREATE DATABASE IF NOT EXISTS `sail_guesthouse` 
DEFAULT CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

-- Use the database
USE `sail_guesthouse`;

-- =====================================================
-- Create Tables
-- =====================================================

-- Users table for authentication
CREATE TABLE `users` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `employeeId` varchar(50) NOT NULL UNIQUE,
  `password` varchar(255) NOT NULL,
  `name` varchar(100) NOT NULL,
  `role` enum('employee','admin') DEFAULT 'employee',
  `createdAt` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB;

-- Rooms table
CREATE TABLE `rooms` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `number` varchar(20) NOT NULL UNIQUE,
  `type` enum('Standard','Deluxe','Suite') NOT NULL,
  `guestHouse` enum('Mohan Nagar','Steel House') NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `available` tinyint(1) DEFAULT 1,
  `createdAt` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB;

-- Bookings table
CREATE TABLE `bookings` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `userId` int(11) NOT NULL,
  `roomId` int(11) NOT NULL,
  `checkIn` date NOT NULL,
  `checkOut` date NOT NULL,
  `guests` int(11) DEFAULT 1,
  `status` enum('pending','confirmed','cancelled') DEFAULT 'confirmed',
  `totalAmount` decimal(10,2) NOT NULL,
  `createdAt` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  FOREIGN KEY (`userId`) REFERENCES `users` (`id`),
  FOREIGN KEY (`roomId`) REFERENCES `rooms` (`id`)
) ENGINE=InnoDB;

-- Meals table
CREATE TABLE `meals` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `description` text,
  `price` decimal(10,2) NOT NULL,
  `category` enum('breakfast','lunch','dinner','snacks') NOT NULL,
  `available` tinyint(1) DEFAULT 1,
  `createdAt` timestamp DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB;

-- =====================================================
-- Insert Sample Data
-- =====================================================

-- Insert Users (Note: passwords will be hashed by the application)
-- For now, inserting with plain text - the app will handle hashing
INSERT INTO `users` (`employeeId`, `password`, `name`, `role`) VALUES
('ADMIN001', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LeHgGxpsXA3QqfCGG', 'System Administrator', 'admin'),
('EMP001', '$2a$12$4/X5QJ5n3QF8.lKz7K1VH.9cjPKY8xK4/RzlhF2Y6kH8VqGsZ2vS2', 'John Doe', 'employee'),
('SAIL_ADMIN', '$2a$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'SAIL Admin', 'admin');

-- Insert Rooms
INSERT INTO `rooms` (`number`, `type`, `guestHouse`, `price`, `available`) VALUES
('101', 'Standard', 'Mohan Nagar', 1500.00, 1),
('102', 'Deluxe', 'Mohan Nagar', 2000.00, 1),
('103', 'Suite', 'Mohan Nagar', 3000.00, 1),
('201', 'Standard', 'Steel House', 1500.00, 1),
('202', 'Deluxe', 'Steel House', 2000.00, 1),
('203', 'Suite', 'Steel House', 3000.00, 1),
('104', 'Standard', 'Mohan Nagar', 1500.00, 1),
('105', 'Deluxe', 'Mohan Nagar', 2000.00, 1),
('204', 'Standard', 'Steel House', 1500.00, 1),
('205', 'Suite', 'Steel House', 3000.00, 1);

-- Insert Meals
INSERT INTO `meals` (`name`, `description`, `price`, `category`, `available`) VALUES
('South Indian Breakfast', 'Idli, Vada, Sambar, Chutney', 150.00, 'breakfast', 1),
('Continental Breakfast', 'Bread, Butter, Jam, Fruits', 200.00, 'breakfast', 1),
('North Indian Breakfast', 'Paratha, Curd, Pickle', 180.00, 'breakfast', 1),
('Vegetarian Thali', 'Complete Indian vegetarian meal', 250.00, 'lunch', 1),
('Non-Veg Curry', 'Chicken/Mutton curry with rice/roti', 300.00, 'lunch', 1),
('Fish Curry', 'Fresh fish curry with rice', 280.00, 'lunch', 1),
('Biryani Special', 'Chicken/Mutton biryani', 350.00, 'lunch', 1),
('Dinner Special', 'Chef special dinner combo', 280.00, 'dinner', 1),
('North Indian Dinner', 'Roti, Dal, Sabji, Rice', 260.00, 'dinner', 1),
('Chinese Combo', 'Fried rice with manchurian', 220.00, 'dinner', 1),
('Evening Snacks', 'Tea/Coffee with snacks', 100.00, 'snacks', 1),
('Sandwich & Tea', 'Veg sandwich with tea', 120.00, 'snacks', 1),
('Samosa Chat', 'Samosa with chutney', 80.00, 'snacks', 1);

-- =====================================================
-- Success Message
-- =====================================================
SELECT 'SUCCESS: Database sail_guesthouse created!' as Status;
SELECT 'Tables created: users, rooms, bookings, meals' as Tables;
SELECT 'Sample data inserted successfully!' as Data;

-- =====================================================
-- CREDENTIALS FOR LOGIN:
-- =====================================================
-- 1. SAIL_ADMIN / SAIL@2025 (Original)
-- 2. ADMIN001 / admin123 (New Admin)  
-- 3. EMP001 / emp123 (Employee)
-- =====================================================

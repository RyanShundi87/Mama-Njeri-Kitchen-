-- Mama Njeri's Kitchen - Database Schema
-- Run this script in phpMyAdmin or via the MySQL CLI in XAMPP:
-- mysql -u root < database/mama_njeri_kitchen.sql

CREATE DATABASE IF NOT EXISTS `mama_njeri_kitchen`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `mama_njeri_kitchen`;

CREATE TABLE IF NOT EXISTS `reservations` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `full_name` VARCHAR(120) NOT NULL,
  `email` VARCHAR(150) NOT NULL,
  `phone` VARCHAR(30) NOT NULL,
  `reservation_date` DATE NOT NULL,
  `guests` TINYINT UNSIGNED NOT NULL DEFAULT 2,
  `preferred_meal` VARCHAR(100) DEFAULT NULL,
  `special_requests` TEXT DEFAULT NULL,
  `status` ENUM('Pending', 'Confirmed', 'Cancelled') NOT NULL DEFAULT 'Pending',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_reservation_date` (`reservation_date`),
  KEY `idx_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

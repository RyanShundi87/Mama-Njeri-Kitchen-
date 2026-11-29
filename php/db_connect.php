<?php
declare(strict_types=1);

/**
 * Database connection helper for Mama Njeri's Kitchen (XAMPP + MySQL/MariaDB).
 */
function get_db_connection(): mysqli
{
    $host = '127.0.0.1';
    $user = 'root';
    $pass = '';
    $dbName = 'mama_njeri_kitchen';
    $port = 3306;

    mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);

    $conn = new mysqli($host, $user, $pass, '', $port);
    $conn->set_charset('utf8mb4');

    // Ensure the database and reservations table exist if not yet imported manually
    $conn->query(
        "CREATE DATABASE IF NOT EXISTS `{$dbName}`
         CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
    );
    $conn->select_db($dbName);

    $conn->query(
        "CREATE TABLE IF NOT EXISTS `reservations` (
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
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci"
    );

    return $conn;
}

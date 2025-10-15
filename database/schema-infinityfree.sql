-- Field-Tech Pro Suite Database Schema
-- Optimized for InfinityFree MySQL compatibility

-- Users table
CREATE TABLE IF NOT EXISTS `users` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `username` VARCHAR(100) NOT NULL UNIQUE,
    `email` VARCHAR(255) NOT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    KEY `idx_username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Jobs table
CREATE TABLE IF NOT EXISTS `jobs` (
    `id` VARCHAR(36) PRIMARY KEY,
    `user_id` INT NOT NULL,
    `title` VARCHAR(255) NOT NULL,
    `description` TEXT,
    `client_name` VARCHAR(255),
    `location` VARCHAR(255),
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    KEY `idx_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Job files table
CREATE TABLE IF NOT EXISTS `job_files` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `job_id` VARCHAR(36) NOT NULL,
    `filename` VARCHAR(255) NOT NULL,
    `file_data` LONGBLOB NOT NULL,
    `file_type` VARCHAR(100),
    `file_size` INT,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    KEY `idx_job_id` (`job_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Job notes table
CREATE TABLE IF NOT EXISTS `job_notes` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `job_id` VARCHAR(36) NOT NULL,
    `general_notes` TEXT,
    `structured_notes` TEXT,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    KEY `idx_job_id` (`job_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- PDF Templates data
CREATE TABLE IF NOT EXISTS `pdf_templates` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT NOT NULL,
    `pdf_name` VARCHAR(255) NOT NULL,
    `is_selected` TINYINT(1) DEFAULT 0,
    `standard_fields` TEXT,
    `custom_fields` TEXT,
    `data_values` TEXT,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    KEY `idx_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Lock Tracker data
CREATE TABLE IF NOT EXISTS `lock_tracker` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT NOT NULL,
    `customer_name` VARCHAR(255) NOT NULL,
    `data` TEXT NOT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    KEY `idx_user_customer` (`user_id`, `customer_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- SST Job Tracker data
CREATE TABLE IF NOT EXISTS `sst_tracker` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT NOT NULL,
    `customer_name` VARCHAR(255) NOT NULL,
    `data` TEXT NOT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    KEY `idx_user_customer` (`user_id`, `customer_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Invoice Generator data
CREATE TABLE IF NOT EXISTS `invoice_jobs` (
    `id` VARCHAR(36) PRIMARY KEY,
    `user_id` INT NOT NULL,
    `job_name` VARCHAR(255) NOT NULL,
    `invoice_data` TEXT NOT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    KEY `idx_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


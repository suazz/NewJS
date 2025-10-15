-- Add PIN column to users table
-- Run this in phpMyAdmin to add PIN authentication

ALTER TABLE `users` ADD COLUMN `pin` VARCHAR(4) DEFAULT NULL AFTER `email`;


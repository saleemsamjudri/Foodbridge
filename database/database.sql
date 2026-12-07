-- =======================================================
-- FOODBRIDGE DATABASE SCHEMA & SEED DATA
-- Project: FoodBridge (Good Food. Shared Hope. Less Waste.)
-- Relational MySQL Schema with Foreign Keys and Indexes
-- =======================================================

CREATE DATABASE IF NOT EXISTS `foodbridge` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `foodbridge`;

-- Disable foreign key checks for clean teardown during development
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS `donation_status_history`;
DROP TABLE IF EXISTS `reports`;
DROP TABLE IF EXISTS `notifications`;
DROP TABLE IF EXISTS `pickups`;
DROP TABLE IF EXISTS `donation_requests`;
DROP TABLE IF EXISTS `donations`;
DROP TABLE IF EXISTS `organizations`;
DROP TABLE IF EXISTS `users`;
SET FOREIGN_KEY_CHECKS = 1;

-- 1. USERS TABLE
CREATE TABLE `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `full_name` VARCHAR(120) NOT NULL,
  `email` VARCHAR(150) NOT NULL UNIQUE,
  `password_hash` VARCHAR(255) NOT NULL,
  `phone` VARCHAR(30) NOT NULL,
  `role` ENUM('donor', 'ngo', 'admin') NOT NULL,
  `account_status` ENUM('pending_verification', 'verified', 'rejected', 'suspended') NOT NULL DEFAULT 'pending_verification',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_users_role` (`role`),
  INDEX `idx_users_status` (`account_status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. ORGANIZATIONS TABLE
CREATE TABLE `organizations` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `organization_name` VARCHAR(150) NOT NULL,
  `registration_number` VARCHAR(100) NOT NULL,
  `organization_type` VARCHAR(80) NOT NULL,
  `address` TEXT NOT NULL,
  `city` VARCHAR(100) NOT NULL,
  `verification_status` ENUM('pending', 'verified', 'rejected') NOT NULL DEFAULT 'pending',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_org_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  INDEX `idx_org_city` (`city`),
  INDEX `idx_org_verification` (`verification_status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. DONATIONS TABLE
CREATE TABLE `donations` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `donor_id` INT NOT NULL,
  `title` VARCHAR(150) NOT NULL,
  `description` TEXT NOT NULL,
  `category` ENUM('Cooked meals', 'Fruits', 'Vegetables', 'Bakery', 'Packaged food', 'Other') NOT NULL,
  `quantity` DECIMAL(10,2) NOT NULL,
  `unit` ENUM('Kilograms', 'Servings', 'Packets') NOT NULL,
  `preparation_datetime` DATETIME NOT NULL,
  `storage_condition` ENUM('Room temperature', 'Refrigerated', 'Frozen', 'Insulated warm') NOT NULL,
  `collection_deadline` DATETIME NOT NULL,
  `pickup_address` TEXT NOT NULL,
  `city` VARCHAR(100) NOT NULL,
  `image_path` VARCHAR(255) DEFAULT NULL,
  `safety_declaration` TINYINT(1) NOT NULL DEFAULT 0,
  `status` ENUM('available', 'reserved', 'completed', 'cancelled', 'expired') NOT NULL DEFAULT 'available',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_donations_donor` FOREIGN KEY (`donor_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  INDEX `idx_donations_status` (`status`),
  INDEX `idx_donations_category` (`category`),
  INDEX `idx_donations_city` (`city`),
  INDEX `idx_donations_deadline` (`collection_deadline`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. DONATION REQUESTS TABLE
CREATE TABLE `donation_requests` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `donation_id` INT NOT NULL,
  `ngo_id` INT NOT NULL,
  `requested_quantity` DECIMAL(10,2) NOT NULL,
  `message` TEXT DEFAULT NULL,
  `status` ENUM('pending', 'accepted', 'rejected', 'cancelled', 'collected', 'completed') NOT NULL DEFAULT 'pending',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_req_donation` FOREIGN KEY (`donation_id`) REFERENCES `donations` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_req_ngo` FOREIGN KEY (`ngo_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  INDEX `idx_req_status` (`status`),
  INDEX `idx_req_donation_ngo` (`donation_id`, `ngo_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. PICKUPS TABLE
CREATE TABLE `pickups` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `request_id` INT NOT NULL UNIQUE,
  `scheduled_at` DATETIME NOT NULL,
  `collected_at` DATETIME DEFAULT NULL,
  `completed_at` DATETIME DEFAULT NULL,
  `pickup_status` ENUM('scheduled', 'in_transit', 'collected', 'completed', 'cancelled') NOT NULL DEFAULT 'scheduled',
  `notes` TEXT DEFAULT NULL,
  CONSTRAINT `fk_pickups_request` FOREIGN KEY (`request_id`) REFERENCES `donation_requests` (`id`) ON DELETE CASCADE,
  INDEX `idx_pickups_status` (`pickup_status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. NOTIFICATIONS TABLE
CREATE TABLE `notifications` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `title` VARCHAR(150) NOT NULL,
  `message` TEXT NOT NULL,
  `is_read` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_notif_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  INDEX `idx_notif_user_unread` (`user_id`, `is_read`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. REPORTS TABLE
CREATE TABLE `reports` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `reported_by` INT NOT NULL,
  `target_type` ENUM('donation', 'user', 'pickup') NOT NULL,
  `target_id` INT NOT NULL,
  `reason` VARCHAR(150) NOT NULL,
  `description` TEXT NOT NULL,
  `status` ENUM('pending', 'reviewed', 'resolved', 'dismissed') NOT NULL DEFAULT 'pending',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_reports_user` FOREIGN KEY (`reported_by`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  INDEX `idx_reports_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. DONATION STATUS HISTORY TABLE
CREATE TABLE `donation_status_history` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `donation_id` INT NOT NULL,
  `request_id` INT DEFAULT NULL,
  `changed_by` INT NOT NULL,
  `old_status` VARCHAR(50) NOT NULL,
  `new_status` VARCHAR(50) NOT NULL,
  `changed_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_hist_donation` FOREIGN KEY (`donation_id`) REFERENCES `donations` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_hist_user` FOREIGN KEY (`changed_by`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  INDEX `idx_hist_donation` (`donation_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =======================================================
-- REALISTIC DEVELOPMENT SEED DATA
-- Passwords are all hashed with bcrypt for: 'Password@123'
-- ($2a$10$Wyha2B809O.GzkvEHpE4bur66NhI2t0WthBnnp1OWGk3aQX2.05R.)
-- =======================================================

-- Users: Admin, Donors, Verified NGOs, Pending NGOs
INSERT INTO `users` (`id`, `full_name`, `email`, `password_hash`, `phone`, `role`, `account_status`, `created_at`) VALUES
(1, 'System Administrator', 'admin@foodbridge.org', '$2a$10$Wyha2B809O.GzkvEHpE4bur66NhI2t0WthBnnp1OWGk3aQX2.05R.', '+91 80 4567 3663', 'admin', 'verified', '2026-11-01 09:00:00'),
(2, 'The Oberoi Grand Banquet', 'chef.marcus@grandregency.com', '$2a$10$Wyha2B809O.GzkvEHpE4bur66NhI2t0WthBnnp1OWGk3aQX2.05R.', '+91 98450 11223', 'donor', 'verified', '2026-11-02 10:30:00'),
(3, 'Artisan Bakery & Sweets', 'elena@artisanbakery.com', '$2a$10$Wyha2B809O.GzkvEHpE4bur66NhI2t0WthBnnp1OWGk3aQX2.05R.', '+91 98450 33445', 'donor', 'verified', '2026-11-03 11:15:00'),
(4, 'Hope Community Kitchen', 'director@hopekitchen.org', '$2a$10$Wyha2B809O.GzkvEHpE4bur66NhI2t0WthBnnp1OWGk3aQX2.05R.', '+91 98800 55667', 'ngo', 'verified', '2026-11-04 14:00:00'),
(5, 'City Harvest Food Relief', 'sarah@cityharvestrelief.org', '$2a$10$Wyha2B809O.GzkvEHpE4bur66NhI2t0WthBnnp1OWGk3aQX2.05R.', '+91 98200 77889', 'ngo', 'verified', '2026-11-05 16:20:00'),
(6, 'Green Meadow Farms Collective', 'contact@greenmeadowfarms.org', '$2a$10$Wyha2B809O.GzkvEHpE4bur66NhI2t0WthBnnp1OWGk3aQX2.05R.', '+91 98440 99001', 'ngo', 'pending_verification', '2026-11-18 11:00:00');

-- Organizations Profile
INSERT INTO `organizations` (`id`, `user_id`, `organization_name`, `registration_number`, `organization_type`, `address`, `city`, `verification_status`, `created_at`) VALUES
(1, 1, 'FoodBridge National Governance Board', 'FB-HQ-IN', 'Platform Governance', '100 Innovation Hub, MG Road', 'Bengaluru', 'verified', '2026-11-01 09:00:00'),
(2, 2, 'The Oberoi Grand Banquet & Hospitality', 'KA-CORP-882194', 'Hotel & Banquet Catering', '742 Residency Road, Loading Bay 2', 'Bengaluru', 'verified', '2026-11-02 10:30:00'),
(3, 3, 'Artisan Sourdough & Patisserie', 'KA-FSSAI-409112', 'Artisan Bakery', '128 Brigade Road, Service Gate', 'Bengaluru', 'verified', '2026-11-03 11:15:00'),
(4, 4, 'Hope Community Kitchen & Shelter', 'DARPAN-KA-2018-9923', 'Community Kitchen & Shelter', '415 Koramangala 5th Block', 'Bengaluru', 'verified', '2026-11-04 14:00:00'),
(5, 5, 'City Harvest Food Relief Network', 'DARPAN-MH-2020-7740', 'Food Bank & Pantry', '920 Bandra Kurla Complex', 'Mumbai', 'verified', '2026-11-05 16:20:00'),
(6, 6, 'Green Meadow Farms Collective', 'PEND-DARPAN-8840', 'Community Food Pantry', '305 Indiranagar 100ft Road', 'Bengaluru', 'pending', '2026-11-18 11:00:00');

-- Donations (Sample with upcoming future deadlines)
INSERT INTO `donations` (`id`, `donor_id`, `title`, `description`, `category`, `quantity`, `unit`, `preparation_datetime`, `storage_condition`, `collection_deadline`, `pickup_address`, `city`, `image_path`, `safety_declaration`, `status`, `created_at`) VALUES
(1, 2, 'Surplus Gourmet Basmati Biryani & Roasted Vegetables', 'Prepared for an evening corporate luncheon. Cleanly transferred directly to stainless insulated thermal carriers within 45 minutes of cooking. High protein roasted seasonal vegetables with lightly spiced basmati pilaf.', 'Cooked meals', 45.00, 'Servings', '2026-11-26 13:30:00', 'Insulated warm', '2026-11-27 22:00:00', '742 Residency Road, Loading Dock B', 'Bengaluru', '/uploads/sample-cooked-meals.jpg', 1, 'available', '2026-11-26 14:00:00'),
(2, 3, 'Freshly Baked Pav Buns & Whole Wheat Loaves', 'Unsold daily surplus artisan sourdough loaves, seeded rye baguettes, and country boules. Baked this morning in stone hearth ovens. Packed in clean food-safe paper bags.', 'Bakery', 30.00, 'Packets', '2026-11-26 06:00:00', 'Room temperature', '2026-11-28 18:00:00', '128 Brigade Road, Service Door', 'Bengaluru', '/uploads/sample-bakery.jpg', 1, 'available', '2026-11-26 15:30:00'),
(3, 2, 'Assorted Farm Fresh Nagpur Oranges & Crisp Apples', 'Surplus intact fresh produce from seasonal banquet catering crate. Sorted and graded Grade A navel oranges, honeycrisp apples, and ripe lemons.', 'Fruits', 25.00, 'Kilograms', '2026-11-26 08:00:00', 'Refrigerated', '2026-11-29 20:00:00', '742 Residency Road, Kitchen Receiving Dock', 'Bengaluru', '/uploads/sample-fruits.jpg', 1, 'available', '2026-11-26 16:00:00'),
(4, 3, 'Individual Organic Poha & Muesli Breakfast Packs', 'Pre-portioned sealed packages of organic rolled oats, flax seeds, dried cranberries and roasted almonds. Clean, dry storage sealed boxes.', 'Packaged food', 50.00, 'Packets', '2026-11-20 10:00:00', 'Room temperature', '2026-11-30 18:00:00', '128 Brigade Road', 'Bengaluru', '/uploads/sample-packaged.jpg', 1, 'completed', '2026-11-22 10:00:00');

-- Requests (Completed request for donation #4 and sample data)
INSERT INTO `donation_requests` (`id`, `donation_id`, `ngo_id`, `requested_quantity`, `message`, `status`, `created_at`) VALUES
(1, 4, 4, 50.00, 'Hope Kitchen serves 120 warm breakfasts daily to local families and unhoused residents. These shelf-stable oats are urgently needed.', 'completed', '2026-11-16 11:30:00');

-- Pickups
INSERT INTO `pickups` (`id`, `request_id`, `scheduled_at`, `collected_at`, `completed_at`, `pickup_status`, `notes`) VALUES
(1, 1, '2026-11-16 16:00:00', '2026-11-16 16:20:00', '2026-11-16 17:00:00', 'completed', 'Collected on time by Hope Kitchen van driver Dave. Inspection confirmed clean intact sealed packages.');

-- Notifications
INSERT INTO `notifications` (`id`, `user_id`, `title`, `message`, `is_read`, `created_at`) VALUES
(1, 4, 'NGO Verification Approved', 'Welcome to FoodBridge! Your organization has been officially verified by administrators. You can now request surplus food donations.', 1, '2026-11-04 14:10:00'),
(2, 5, 'NGO Verification Approved', 'Welcome to FoodBridge! Your organization has been officially verified by administrators. You can now request surplus food donations.', 1, '2026-11-05 16:25:00'),
(3, 3, 'Donation Request Received', 'Hope Community Kitchen has requested 50 Packets of your listed donation.', 1, '2026-11-16 11:30:00'),
(4, 4, 'Donation Completed', 'Your collection of Individual Organic Oatmeal & Muesli Breakfast Packs has been completed. Thank you for rescuing food!', 1, '2026-11-16 17:00:00'),
(5, 1, 'New NGO Pending Verification', 'Green Meadow Farms Collective has registered and is awaiting admin credential verification.', 0, '2026-11-18 11:00:00');

-- Status History
INSERT INTO `donation_status_history` (`id`, `donation_id`, `request_id`, `changed_by`, `old_status`, `new_status`, `changed_at`) VALUES
(1, 4, 1, 3, 'available', 'reserved', '2026-11-16 12:00:00'),
(2, 4, 1, 4, 'reserved', 'completed', '2026-11-16 17:00:00');

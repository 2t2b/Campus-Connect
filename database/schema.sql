-- phpMyAdmin SQL Dump

-- version 5.2.3

-- https://www.phpmyadmin.net/

--

-- Host: 127.0.0.1

-- Generation Time: Dec 06, 2026 at 01:41 AM

-- Server version: 10.11.19-MariaDB

-- PHP Version: 8.5.13

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";

START TRANSACTION;

SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;

/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;

/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;

/*!40101 SET NAMES utf8mb4 */;

--

-- Database: `CampusConnect`

--

-- --------------------------------------------------------

--

-- Table structure for table `categories`

--

CREATE TABLE `categories` (

  `category_id` int(11) NOT NULL,

  `name` varchar(60) NOT NULL

) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--

-- Dumping data for table `categories`

--

INSERT INTO `categories` (`category_id`, `name`) VALUES

(3, 'Bags and Wallets'),

(6, 'Books and School Supplies'),

(5, 'Clothing'),

(2, 'Electronics'),

(1, 'IDs and Documents'),

(7, 'Jewelry and Accessories'),

(4, 'Keys'),

(8, 'Other');

-- --------------------------------------------------------

--

-- Table structure for table `claims`

--

CREATE TABLE `claims` (

  `claim_id` int(11) NOT NULL,

  `item_id` int(11) NOT NULL,

  `claimant_id` int(11) NOT NULL,

  `identifying_details` text NOT NULL,

  `status` enum('pending','approved','rejected') NOT NULL DEFAULT 'pending',

  `admin_note` varchar(500) DEFAULT NULL,

  `reviewed_by` int(11) DEFAULT NULL,

  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),

  `reviewed_at` datetime DEFAULT NULL

) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--

-- Table structure for table `items`

--

CREATE TABLE `items` (

  `item_id` int(11) NOT NULL,

  `user_id` int(11) NOT NULL,

  `category_id` int(11) NOT NULL,

  `location_id` int(11) DEFAULT NULL,

  `type` enum('lost','found') NOT NULL,

  `title` varchar(150) NOT NULL,

  `description` text NOT NULL,

  `photo_url` varchar(255) DEFAULT NULL,

  `date_occurred` date NOT NULL,

  `status` enum('open','claimed','closed') NOT NULL DEFAULT 'open',

  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),

  `specific_location` varchar(255) DEFAULT NULL

) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--

-- Dumping data for table `items`

--

INSERT INTO `items` (`item_id`, `user_id`, `category_id`, `location_id`, `type`, `title`, `description`, `photo_url`, `date_occurred`, `status`, `created_at`, `specific_location`) VALUES

(3, 1, 4, 4, 'found', 'Set of three keys on a red ring', 'Keys with a small bottle opener keychain.', NULL, '2026-11-29', 'open', '2026-12-02 14:46:29', NULL),

(4, 2, 8, 1, 'lost', 'Blue water bottle with stickers', 'Insulated 750 ml bottle, three stickers on the side.', NULL, '2026-11-28', 'open', '2026-12-02 14:46:29', NULL);

-- --------------------------------------------------------

--

-- Table structure for table `locations`

--

CREATE TABLE `locations` (

  `location_id` int(11) NOT NULL,

  `name` varchar(120) NOT NULL,

  `type` enum('school','office','mall','terminal','park','neighborhood','other') NOT NULL DEFAULT 'other',

  `city` varchar(80) DEFAULT NULL

) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--

-- Dumping data for table `locations`

--

INSERT INTO `locations` (`location_id`, `name`, `type`, `city`) VALUES

(1, 'Main Campus Library', 'school', NULL),

(4, 'Riverside Park', 'park', NULL),

(7, 'Campus Field', 'other', NULL),

(8, 'Canteen', 'other', NULL);

-- --------------------------------------------------------

--

-- Table structure for table `users`

--

CREATE TABLE `users` (

  `user_id` int(11) NOT NULL,

  `full_name` varchar(100) NOT NULL,

  `email` varchar(150) NOT NULL,

  `password_hash` varchar(255) NOT NULL,

  `role` enum('user','admin') NOT NULL DEFAULT 'user',

  `created_at` timestamp NOT NULL DEFAULT current_timestamp()

) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--

-- Dumping data for table `users`

--

INSERT INTO `users` (`user_id`, `full_name`, `email`, `password_hash`, `role`, `created_at`) VALUES

(1, 'ReClaim Admin', '[admin@reclaim.test](mailto:admin@reclaim.test)', '$2a$10$xtx2OYkPpQgAueIgRaEXEOUkf0S5vG.QmwC/UGiJkTZ/LyUyBEWtq', 'admin', '2026-12-02 14:46:29'),

(2, 'Demo User', '[demo@reclaim.test](mailto:demo@reclaim.test)', '$2a$10$zypkt9fNn09nl0YFvUajwe5gVv.qv8mXe9LTrh0Zw6LRz4zuSJhMa', 'user', '2026-12-02 14:46:29'),

(4, 'CampusConnect Admin', '[admin@gmail.com](mailto:admin@gmail.com)', '$2b$10$9SZczTWdamZmqwrzuMqoVuY6McriBUm5NoPbGD3fTKexY2dUwh3s2', 'admin', '2026-12-04 17:22:23'),

(5, 'Demo User', '[demo@gmail.com](mailto:demo@gmail.com)', '$2b$10$uv9gBHXB//XQX6RWDDvpJ.lZ9apwGwFdkhhJSsP18cxrygIJuCo3G', 'user', '2026-12-04 17:25:25');

--

-- Indexes for dumped tables

--

--

-- Indexes for table `categories`

--

ALTER TABLE `categories`

  ADD PRIMARY KEY (`category_id`),

  ADD UNIQUE KEY `name` (`name`);

--

-- Indexes for table `claims`

--

ALTER TABLE `claims`

  ADD PRIMARY KEY (`claim_id`),

  ADD KEY `fk_claims_item` (`item_id`),

  ADD KEY `fk_claims_claimant` (`claimant_id`),

  ADD KEY `fk_claims_reviewer` (`reviewed_by`),

  ADD KEY `idx_claims_status` (`status`);

--

-- Indexes for table `items`

--

ALTER TABLE `items`

  ADD PRIMARY KEY (`item_id`),

  ADD KEY `fk_items_user` (`user_id`),

  ADD KEY `fk_items_category` (`category_id`),

  ADD KEY `fk_items_location` (`location_id`),

  ADD KEY `idx_items_filter` (`type`,`status`,`date_occurred`);

--

-- Indexes for table `locations`

--

ALTER TABLE `locations`

  ADD PRIMARY KEY (`location_id`),

  ADD UNIQUE KEY `name` (`name`);

--

-- Indexes for table `users`

--

ALTER TABLE `users`

  ADD PRIMARY KEY (`user_id`),

  ADD UNIQUE KEY `email` (`email`);

--

-- AUTO_INCREMENT for dumped tables

--

--

-- AUTO_INCREMENT for table `categories`

--

ALTER TABLE `categories`

  MODIFY `category_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--

-- AUTO_INCREMENT for table `claims`

--

ALTER TABLE `claims`

  MODIFY `claim_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--

-- AUTO_INCREMENT for table `items`

--

ALTER TABLE `items`

  MODIFY `item_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--

-- AUTO_INCREMENT for table `locations`

--

ALTER TABLE `locations`

  MODIFY `location_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--

-- AUTO_INCREMENT for table `users`

--

ALTER TABLE `users`

  MODIFY `user_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--

-- Constraints for dumped tables

--

--

-- Constraints for table `claims`

--

ALTER TABLE `claims`

  ADD CONSTRAINT `fk_claims_claimant` FOREIGN KEY (`claimant_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE,

  ADD CONSTRAINT `fk_claims_item` FOREIGN KEY (`item_id`) REFERENCES `items` (`item_id`) ON DELETE CASCADE,

  ADD CONSTRAINT `fk_claims_reviewer` FOREIGN KEY (`reviewed_by`) REFERENCES `users` (`user_id`) ON DELETE SET NULL;

--

-- Constraints for table `items`

--

ALTER TABLE `items`

  ADD CONSTRAINT `fk_items_category` FOREIGN KEY (`category_id`) REFERENCES `categories` (`category_id`),

  ADD CONSTRAINT `fk_items_location` FOREIGN KEY (`location_id`) REFERENCES `locations` (`location_id`),

  ADD CONSTRAINT `fk_items_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE;

COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;

/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;

/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
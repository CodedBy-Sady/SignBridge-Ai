-- =======================================================================
-- SignBridge AI Database Architecture (MySQL 8.0+)
-- "Connecting People Beyond Language"
-- Tables: users, sessions, messages, saved_phrases, sign_analytics
-- =======================================================================

CREATE DATABASE IF NOT EXISTS `signbridge_db`
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `signbridge_db`;

-- -----------------------------------------------------------------------
-- 1. Users Table
-- Supports Email/Password (bcrypt-hashed) & Google OAuth 2.0 social sign-in.
-- Role-based access for deaf users, hearing users, and platform admins.
-- -----------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `users` (
  `id` VARCHAR(36) NOT NULL,
  `first_name` VARCHAR(100) DEFAULT NULL,
  `last_name` VARCHAR(100) DEFAULT NULL,
  `full_name` VARCHAR(255) NOT NULL,
  `username` VARCHAR(60) DEFAULT NULL,
  `email` VARCHAR(255) NOT NULL,
  `password_hash` VARCHAR(255) DEFAULT NULL COMMENT 'Null for Google OAuth-only accounts',
  `google_id` VARCHAR(255) DEFAULT NULL,
  `avatar_url` MEDIUMTEXT DEFAULT NULL,
  `date_of_birth` VARCHAR(20) DEFAULT NULL,
  `gender` VARCHAR(40) DEFAULT NULL,
  `bio` VARCHAR(200) DEFAULT NULL,
  `role` ENUM('deaf_user', 'hearing_user', 'admin') NOT NULL DEFAULT 'deaf_user',
  `communication_type` VARCHAR(40) DEFAULT 'Prefer not to say',
  `preferred_language` VARCHAR(40) DEFAULT 'English',
  `sign_language` VARCHAR(60) DEFAULT 'Bangla Sign Language',
  `preferred_communication` VARCHAR(40) DEFAULT 'Both',
  `accessibility_preference` VARCHAR(40) DEFAULT 'Captions',
  `accessibility_settings` JSON DEFAULT NULL,
  `phone_number` VARCHAR(30) DEFAULT NULL,
  `country` VARCHAR(100) DEFAULT NULL,
  `location` VARCHAR(150) DEFAULT NULL,
  `profile_visibility` ENUM('public', 'connections', 'private') NOT NULL DEFAULT 'public',
  `show_email` TINYINT(1) NOT NULL DEFAULT 0,
  `show_phone` TINYINT(1) NOT NULL DEFAULT 0,
  `show_dob` TINYINT(1) NOT NULL DEFAULT 1,
  `show_online_status` TINYINT(1) NOT NULL DEFAULT 1,
  `is_verified` TINYINT(1) NOT NULL DEFAULT 0,
  `is_online` TINYINT(1) NOT NULL DEFAULT 0,
  `last_seen_at` TIMESTAMP NULL DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_users_email` (`email`),
  UNIQUE KEY `idx_users_username` (`username`),
  UNIQUE KEY `idx_users_google_id` (`google_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------
-- 2. Sessions Table
-- Stores two-way communication sessions between deaf and hearing users.
-- -----------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `sessions` (
  `id` VARCHAR(36) NOT NULL,
  `user_id` VARCHAR(36) NOT NULL,
  `title` VARCHAR(255) NOT NULL DEFAULT 'Two-Way Conversation',
  `status` ENUM('active', 'ended') NOT NULL DEFAULT 'active',
  `metadata` JSON DEFAULT NULL COMMENT 'Session configuration, e.g. TTS voice, gestures detected count',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `ended_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_sessions_user_id` (`user_id`),
  KEY `idx_sessions_user_created` (`user_id`, `created_at`),
  KEY `idx_sessions_status` (`status`),
  CONSTRAINT `fk_sessions_user` FOREIGN KEY (`user_id`)
    REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------
-- 3. Messages Table
-- Stores conversation turns: Sign-to-Speech (AI reconstructed) & Voice-to-Text.
-- -----------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `messages` (
  `id` VARCHAR(36) NOT NULL,
  `session_id` VARCHAR(36) NOT NULL,
  `sender_role` ENUM('deaf_user', 'hearing_user', 'system') NOT NULL,
  `input_type` ENUM('sign_ai', 'voice_stt', 'text') NOT NULL,
  `lang` VARCHAR(16) NOT NULL DEFAULT 'asl' COMMENT 'bdsl, asl, bn, or en',
  `raw_content` TEXT DEFAULT NULL COMMENT 'Extracted sign gloss tokens or raw audio transcript',
  `final_content` TEXT NOT NULL COMMENT 'Natural, grammatically reconstructed sentence or verified text',
  `confidence_score` FLOAT DEFAULT NULL COMMENT 'Confidence score (0.00 to 1.00) from ML classifier or STT engine',
  `timestamp` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_messages_session_id` (`session_id`),
  KEY `idx_messages_lang` (`lang`),
  KEY `idx_messages_timestamp` (`timestamp`),
  CONSTRAINT `fk_messages_session` FOREIGN KEY (`session_id`)
    REFERENCES `sessions` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------
-- 4. Saved Phrases Table
-- Allows users to bookmark frequent Bangla/English sign-to-speech sentences
-- for instant one-tap playback during real-life emergencies or daily tasks.
-- -----------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `saved_phrases` (
  `id` VARCHAR(36) NOT NULL,
  `user_id` VARCHAR(36) NOT NULL,
  `title` VARCHAR(120) NOT NULL,
  `tokens_json` JSON DEFAULT NULL COMMENT 'Array of sign tokens used to generate the phrase',
  `sentence_text` TEXT NOT NULL,
  `lang` VARCHAR(16) NOT NULL DEFAULT 'bdsl' COMMENT 'bdsl or asl',
  `category` VARCHAR(50) NOT NULL DEFAULT 'general',
  `use_count` INT NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_phrases_user_id` (`user_id`),
  KEY `idx_phrases_user_lang` (`user_id`, `lang`),
  CONSTRAINT `fk_phrases_user` FOREIGN KEY (`user_id`)
    REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------
-- 5. Sign Analytics Table
-- Tracks gesture recognition events, confidence scores, and language usage
-- per user and session for live accuracy and communication insights.
-- -----------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `sign_analytics` (
  `id` VARCHAR(36) NOT NULL,
  `user_id` VARCHAR(36) NOT NULL,
  `session_id` VARCHAR(36) DEFAULT NULL,
  `gesture_label` VARCHAR(120) NOT NULL,
  `lang` VARCHAR(16) NOT NULL DEFAULT 'bdsl',
  `confidence` FLOAT NOT NULL DEFAULT 0.95,
  `source` VARCHAR(60) NOT NULL DEFAULT 'hybrid-classifier',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_analytics_user_id` (`user_id`),
  KEY `idx_analytics_session_id` (`session_id`),
  KEY `idx_analytics_user_lang` (`user_id`, `lang`),
  CONSTRAINT `fk_analytics_user` FOREIGN KEY (`user_id`)
    REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_analytics_session` FOREIGN KEY (`session_id`)
    REFERENCES `sessions` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------
-- Seed Initial Demo Data for Instant Verification & Testing
-- Passwords below are hashed with bcrypt (cost=10) for 'Password123!'
-- -----------------------------------------------------------------------
INSERT INTO `users` (`id`, `full_name`, `email`, `password_hash`, `role`)
VALUES
  ('usr-demo-deaf-001', 'Alex Rivera', 'alex.deaf@signbridge.ai', '$2a$10$pIELCaycj9YQd6uBOlKNJOOCMldhddFnDpzzjc5k.7UjYiyZlUZqG', 'deaf_user'),
  ('usr-demo-hearing-002', 'Sarah Chen', 'sarah.hearing@signbridge.ai', '$2a$10$pIELCaycj9YQd6uBOlKNJOOCMldhddFnDpzzjc5k.7UjYiyZlUZqG', 'hearing_user')
ON DUPLICATE KEY UPDATE `email` = `email`;

INSERT INTO `sessions` (`id`, `user_id`, `title`, `status`)
VALUES
  ('sess-demo-welcome-001', 'usr-demo-deaf-001', 'Welcome Demonstration Dialogue', 'active')
ON DUPLICATE KEY UPDATE `title` = `title`;

INSERT INTO `messages` (`id`, `session_id`, `sender_role`, `input_type`, `lang`, `raw_content`, `final_content`, `confidence_score`)
VALUES
  ('msg-demo-001', 'sess-demo-welcome-001', 'system', 'text', 'en', 'Session initialized', 'SignBridge AI session started. Ready for two-way communication.', 1.00),
  ('msg-demo-002', 'sess-demo-welcome-001', 'deaf_user', 'sign_ai', 'asl', 'HELLO MEET NICE', 'Hello! It is very nice to meet you.', 0.94),
  ('msg-demo-003', 'sess-demo-welcome-001', 'hearing_user', 'voice_stt', 'en', 'Hello! Nice to meet you too. How can I help you today?', 'Hello! Nice to meet you too. How can I help you today?', 0.98),
  ('msg-demo-004', 'sess-demo-welcome-001', 'deaf_user', 'sign_ai', 'asl', 'NEED DIRECTIONS TRAIN STATION', 'Could you please give me directions to the nearest train station?', 0.92)
ON DUPLICATE KEY UPDATE `final_content` = `final_content`;

INSERT INTO `saved_phrases` (`id`, `user_id`, `title`, `tokens_json`, `sentence_text`, `lang`, `category`, `use_count`)
VALUES
  ('phr-demo-bdsl-001', 'usr-demo-deaf-001', 'জরুরি ডাক্তার', '["ডাক্তার", "চিকিৎসা", "দুর্বল"]', 'আমার শরীর খুব দুর্বল লাগছে, চিকিৎসার জন্য জরুরি একজন ডাক্তার প্রয়োজন।', 'bdsl', 'medical', 3),
  ('phr-demo-asl-001', 'usr-demo-deaf-001', 'Need Doctor', '["HELLO", "HELP", "DOCTOR"]', 'Hello! Please help me, I urgently need a doctor.', 'asl', 'medical', 2)
ON DUPLICATE KEY UPDATE `sentence_text` = `sentence_text`;

INSERT INTO `sign_analytics` (`id`, `user_id`, `session_id`, `gesture_label`, `lang`, `confidence`, `source`)
VALUES
  ('ana-demo-001', 'usr-demo-deaf-001', 'sess-demo-welcome-001', 'ডাক্তার', 'bdsl', 0.94, 'hybrid-classifier'),
  ('ana-demo-002', 'usr-demo-deaf-001', 'sess-demo-welcome-001', 'চিকিৎসা', 'bdsl', 0.96, 'hybrid-classifier'),
  ('ana-demo-003', 'usr-demo-deaf-001', 'sess-demo-welcome-001', 'HELLO', 'asl', 0.95, 'hybrid-classifier')
ON DUPLICATE KEY UPDATE `confidence` = `confidence`;

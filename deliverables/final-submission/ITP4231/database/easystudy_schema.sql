-- EasyStudy MySQL schema.
-- The current backend stores the full application state in
-- easystudy_state_documents.payload so existing API behaviour remains stable.
-- The relational tables below map the same entities for reporting, analytics,
-- and a later row-by-row storage migration.

CREATE TABLE IF NOT EXISTS easystudy_state_documents (
  document_name VARCHAR(128) NOT NULL PRIMARY KEY,
  payload JSON NOT NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS users (
  user_id VARCHAR(80) NOT NULL PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  role VARCHAR(40) NULL,
  status VARCHAR(40) NOT NULL DEFAULT 'active',
  trust_score INT NOT NULL DEFAULT 100,
  is_student_verified TINYINT(1) NOT NULL DEFAULT 0,
  student_verification_status VARCHAR(40) NULL,
  created_at DATETIME NULL,
  updated_at DATETIME NULL,
  CHECK (trust_score BETWEEN 0 AND 100)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS auth_identities (
  auth_id VARCHAR(80) NOT NULL PRIMARY KEY,
  user_id VARCHAR(80) NOT NULL,
  provider VARCHAR(60) NOT NULL,
  provider_uid VARCHAR(160) NOT NULL,
  last_login_at DATETIME NULL,
  UNIQUE KEY uq_auth_provider_uid (provider, provider_uid),
  CONSTRAINT fk_auth_user FOREIGN KEY (user_id) REFERENCES users(user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS rooms (
  room_id VARCHAR(120) NOT NULL PRIMARY KEY,
  name VARCHAR(180) NOT NULL,
  location VARCHAR(180) NULL,
  district VARCHAR(80) NULL,
  address VARCHAR(255) NULL,
  capacity INT NULL,
  opening_hours JSON NULL,
  latitude DECIMAL(10, 7) NULL,
  longitude DECIMAL(10, 7) NULL,
  cover_image VARCHAR(500) NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS favorite_rooms (
  user_id VARCHAR(80) NOT NULL,
  room_id VARCHAR(120) NOT NULL,
  created_at DATETIME NULL,
  PRIMARY KEY (user_id, room_id),
  CONSTRAINT fk_favorite_user FOREIGN KEY (user_id) REFERENCES users(user_id),
  CONSTRAINT fk_favorite_room FOREIGN KEY (room_id) REFERENCES rooms(room_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS seat_sessions (
  session_id VARCHAR(80) NOT NULL PRIMARY KEY,
  user_id VARCHAR(80) NOT NULL,
  room_id VARCHAR(120) NOT NULL,
  seat_number INT NOT NULL,
  started_at DATETIME NOT NULL,
  ended_at DATETIME NULL,
  status VARCHAR(40) NOT NULL,
  release_id VARCHAR(80) NULL,
  verification JSON NULL,
  KEY idx_seat_session_user_status (user_id, status),
  KEY idx_seat_session_room_status (room_id, status),
  CONSTRAINT fk_seat_user FOREIGN KEY (user_id) REFERENCES users(user_id),
  CONSTRAINT fk_seat_room FOREIGN KEY (room_id) REFERENCES rooms(room_id),
  CHECK (seat_number > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS release_offers (
  release_id VARCHAR(80) NOT NULL PRIMARY KEY,
  session_id VARCHAR(80) NOT NULL,
  owner_user_id VARCHAR(80) NOT NULL,
  room_id VARCHAR(120) NOT NULL,
  seat_number INT NOT NULL,
  expected_release_at DATETIME NOT NULL,
  status VARCHAR(40) NOT NULL,
  claimed_by_user_id VARCHAR(80) NULL,
  claimed_at DATETIME NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NULL,
  KEY idx_release_room_status_time (room_id, status, expected_release_at),
  CONSTRAINT fk_release_session FOREIGN KEY (session_id) REFERENCES seat_sessions(session_id),
  CONSTRAINT fk_release_owner FOREIGN KEY (owner_user_id) REFERENCES users(user_id),
  CONSTRAINT fk_release_claimed_by FOREIGN KEY (claimed_by_user_id) REFERENCES users(user_id),
  CONSTRAINT fk_release_room FOREIGN KEY (room_id) REFERENCES rooms(room_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS handover_records (
  handover_id VARCHAR(80) NOT NULL PRIMARY KEY,
  release_id VARCHAR(80) NOT NULL,
  room_id VARCHAR(120) NOT NULL,
  seat_number INT NOT NULL,
  from_user_id VARCHAR(80) NOT NULL,
  to_user_id VARCHAR(80) NOT NULL,
  status VARCHAR(40) NOT NULL,
  expected_handover_at DATETIME NOT NULL,
  occupant_confirmed_at DATETIME NULL,
  seeker_confirmed_at DATETIME NULL,
  completed_at DATETIME NULL,
  cancelled_at DATETIME NULL,
  KEY idx_handover_status_time (status, expected_handover_at),
  CONSTRAINT fk_handover_release FOREIGN KEY (release_id) REFERENCES release_offers(release_id),
  CONSTRAINT fk_handover_from_user FOREIGN KEY (from_user_id) REFERENCES users(user_id),
  CONSTRAINT fk_handover_to_user FOREIGN KEY (to_user_id) REFERENCES users(user_id),
  CONSTRAINT fk_handover_room FOREIGN KEY (room_id) REFERENCES rooms(room_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS handover_chat_messages (
  message_id VARCHAR(80) NOT NULL PRIMARY KEY,
  release_id VARCHAR(80) NOT NULL,
  sender_user_id VARCHAR(80) NOT NULL,
  body TEXT NOT NULL,
  created_at DATETIME NOT NULL,
  sealed_as_evidence TINYINT(1) NOT NULL DEFAULT 0,
  KEY idx_chat_release_time (release_id, created_at),
  CONSTRAINT fk_chat_release FOREIGN KEY (release_id) REFERENCES release_offers(release_id),
  CONSTRAINT fk_chat_sender FOREIGN KEY (sender_user_id) REFERENCES users(user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS availability_reports (
  report_id VARCHAR(80) NOT NULL PRIMARY KEY,
  user_id VARCHAR(80) NOT NULL,
  room_id VARCHAR(120) NOT NULL,
  occupancy_level VARCHAR(20) NOT NULL,
  note VARCHAR(500) NULL,
  submitted_at DATETIME NOT NULL,
  KEY idx_availability_room_time (room_id, submitted_at),
  CONSTRAINT fk_availability_user FOREIGN KEY (user_id) REFERENCES users(user_id),
  CONSTRAINT fk_availability_room FOREIGN KEY (room_id) REFERENCES rooms(room_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS student_verification_reviews (
  review_id VARCHAR(80) NOT NULL PRIMARY KEY,
  user_id VARCHAR(80) NOT NULL,
  student_name VARCHAR(160) NULL,
  school_name VARCHAR(220) NULL,
  status VARCHAR(40) NOT NULL,
  confidence INT NULL,
  evidence_image LONGTEXT NULL,
  submitted_at DATETIME NOT NULL,
  reviewed_at DATETIME NULL,
  CONSTRAINT fk_student_review_user FOREIGN KEY (user_id) REFERENCES users(user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS user_reports (
  report_id VARCHAR(80) NOT NULL PRIMARY KEY,
  handover_id VARCHAR(80) NOT NULL,
  reporter_user_id VARCHAR(80) NOT NULL,
  reported_user_id VARCHAR(80) NOT NULL,
  reason TEXT NOT NULL,
  evidence_image LONGTEXT NULL,
  ai_verdict VARCHAR(40) NULL,
  ai_confidence INT NULL,
  trust_delta INT NOT NULL DEFAULT 0,
  status VARCHAR(40) NOT NULL,
  created_at DATETIME NOT NULL,
  KEY idx_report_status (status),
  CONSTRAINT fk_report_handover FOREIGN KEY (handover_id) REFERENCES handover_records(handover_id),
  CONSTRAINT fk_report_reporter FOREIGN KEY (reporter_user_id) REFERENCES users(user_id),
  CONSTRAINT fk_report_reported FOREIGN KEY (reported_user_id) REFERENCES users(user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS appeals (
  appeal_id VARCHAR(80) NOT NULL PRIMARY KEY,
  report_id VARCHAR(80) NULL,
  user_id VARCHAR(80) NOT NULL,
  reason TEXT NOT NULL,
  status VARCHAR(40) NOT NULL,
  created_at DATETIME NOT NULL,
  reviewed_at DATETIME NULL,
  CONSTRAINT fk_appeal_report FOREIGN KEY (report_id) REFERENCES user_reports(report_id),
  CONSTRAINT fk_appeal_user FOREIGN KEY (user_id) REFERENCES users(user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS notifications (
  notification_id VARCHAR(80) NOT NULL PRIMARY KEY,
  user_id VARCHAR(80) NOT NULL,
  type VARCHAR(60) NOT NULL,
  title VARCHAR(200) NOT NULL,
  body TEXT NOT NULL,
  read_at DATETIME NULL,
  created_at DATETIME NOT NULL,
  KEY idx_notification_user_time (user_id, created_at),
  CONSTRAINT fk_notification_user FOREIGN KEY (user_id) REFERENCES users(user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS admin_actions (
  action_id VARCHAR(80) NOT NULL PRIMARY KEY,
  admin_user_id VARCHAR(80) NOT NULL,
  target_type VARCHAR(80) NOT NULL,
  target_id VARCHAR(120) NOT NULL,
  decision VARCHAR(80) NOT NULL,
  note TEXT NULL,
  created_at DATETIME NOT NULL,
  CONSTRAINT fk_admin_action_user FOREIGN KEY (admin_user_id) REFERENCES users(user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

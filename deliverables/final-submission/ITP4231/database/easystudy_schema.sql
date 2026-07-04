
-- EasyStudy schema-only export for coursework review.
-- Current final demo persistence is JSON via FastAPI, not a deployed SQL database.

CREATE TABLE users (
  user_id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  role TEXT,
  trust_score INTEGER,
  created_at TEXT
);

CREATE TABLE auth_identity (
  auth_id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES users(user_id),
  provider TEXT,
  provider_uid TEXT,
  last_login_at TEXT
);

CREATE TABLE room (
  room_id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  location TEXT,
  district TEXT,
  address TEXT,
  capacity INTEGER,
  opening_hours TEXT,
  latitude REAL,
  longitude REAL,
  cover_image TEXT
);

CREATE TABLE favorite_room (
  fav_id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES users(user_id),
  room_id TEXT REFERENCES room(room_id),
  created_at TEXT
);

CREATE TABLE seat_session (
  session_id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES users(user_id),
  room_id TEXT REFERENCES room(room_id),
  seat_number TEXT,
  start_time TEXT,
  end_time TEXT,
  status TEXT,
  release_id TEXT
);

CREATE TABLE release (
  release_id TEXT PRIMARY KEY,
  session_id TEXT REFERENCES seat_session(session_id),
  owner_user_id TEXT REFERENCES users(user_id),
  room_id TEXT REFERENCES room(room_id),
  seat_number TEXT,
  expected_release_at TEXT,
  status TEXT,
  released_at TEXT,
  expires_at TEXT,
  queue_count INTEGER
);

CREATE TABLE queue_entry (
  queue_id TEXT PRIMARY KEY,
  release_id TEXT REFERENCES release(release_id),
  user_id TEXT REFERENCES users(user_id),
  position INTEGER,
  status TEXT,
  joined_at TEXT
);

CREATE TABLE handover (
  handover_id TEXT PRIMARY KEY,
  release_id TEXT REFERENCES release(release_id),
  queue_id TEXT REFERENCES queue_entry(queue_id),
  owner_user_id TEXT REFERENCES users(user_id),
  receiver_user_id TEXT REFERENCES users(user_id),
  confirmed_at TEXT,
  result TEXT
);

CREATE TABLE verification_result (
  verification_id TEXT PRIMARY KEY,
  session_id TEXT REFERENCES seat_session(session_id),
  handover_id TEXT REFERENCES handover(handover_id),
  engine TEXT,
  status TEXT,
  confidence REAL,
  reason TEXT,
  created_at TEXT
);

CREATE TABLE student_verification_review (
  review_id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES users(user_id),
  student_name TEXT,
  school_name TEXT,
  status TEXT,
  confidence REAL,
  submitted_at TEXT,
  reviewed_at TEXT
);

CREATE TABLE user_report (
  report_id TEXT PRIMARY KEY,
  handover_id TEXT REFERENCES handover(handover_id),
  reporter_user_id TEXT REFERENCES users(user_id),
  reported_user_id TEXT REFERENCES users(user_id),
  reason TEXT,
  ai_verdict TEXT,
  ai_confidence REAL,
  trust_delta INTEGER,
  status TEXT,
  created_at TEXT
);

CREATE TABLE appeal (
  appeal_id TEXT PRIMARY KEY,
  report_id TEXT REFERENCES user_report(report_id),
  user_id TEXT REFERENCES users(user_id),
  reason TEXT,
  status TEXT,
  created_at TEXT
);

CREATE TABLE admin_action (
  action_id TEXT PRIMARY KEY,
  admin_user_id TEXT REFERENCES users(user_id),
  target_type TEXT,
  target_id TEXT,
  decision TEXT,
  created_at TEXT
);

CREATE TABLE notification (
  notification_id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES users(user_id),
  type TEXT,
  message TEXT,
  read_status TEXT,
  created_at TEXT
);

CREATE TABLE availability_report (
  report_id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES users(user_id),
  room_id TEXT REFERENCES room(room_id),
  occupancy_level TEXT,
  reported_at TEXT,
  note TEXT
);

CREATE TABLE demo_robot_state (
  setting_id TEXT PRIMARY KEY,
  enabled INTEGER,
  seed TEXT,
  last_tick TEXT,
  summary TEXT
);

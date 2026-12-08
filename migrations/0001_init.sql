-- 0001_init.sql : initial schema (LLD section 4). SQLite dialect, compatible with Cloudflare D1.
PRAGMA foreign_keys = ON;

CREATE TABLE appointments (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  booking_code    TEXT NOT NULL UNIQUE,
  slot_start_utc  TEXT NOT NULL,                 -- ISO 8601, e.g. 2026-12-09T10:50:00.000Z
  slot_minutes    INTEGER NOT NULL DEFAULT 20,
  visit_mode      TEXT NOT NULL CHECK (visit_mode IN ('video','audio')),
  patient_type    TEXT NOT NULL CHECK (patient_type IN ('new','followup')),
  status          TEXT NOT NULL DEFAULT 'pending'
                  CHECK (status IN ('pending','confirmed','completed','cancelled','no_show')),
  lang            TEXT NOT NULL CHECK (lang IN ('hi','en')),
  source          TEXT,                          -- utm_source if available
  created_at      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

-- One active booking per slot (prevents double booking at the database level)
CREATE UNIQUE INDEX uq_active_slot
  ON appointments (slot_start_utc)
  WHERE status IN ('pending','confirmed');

CREATE INDEX ix_appt_start ON appointments (slot_start_utc);

CREATE TABLE patient_details (
  appointment_id  INTEGER PRIMARY KEY REFERENCES appointments(id) ON DELETE CASCADE,
  full_name       TEXT NOT NULL,
  phone_e164      TEXT NOT NULL,                 -- +91XXXXXXXXXX
  age             INTEGER NOT NULL CHECK (age BETWEEN 0 AND 120),
  gender          TEXT NOT NULL CHECK (gender IN ('male','female','other')),
  city            TEXT NOT NULL,
  concern         TEXT NOT NULL,
  consent_at      TEXT NOT NULL
);

CREATE TABLE blocked_dates (
  date_ist  TEXT PRIMARY KEY,                    -- YYYY-MM-DD
  reason    TEXT
);

CREATE TABLE blocked_slots (
  slot_start_utc TEXT PRIMARY KEY,
  reason         TEXT
);

CREATE TABLE settings (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE TABLE blog_posts (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  translation_group TEXT NOT NULL,
  lang              TEXT NOT NULL CHECK (lang IN ('hi','en')),
  slug              TEXT NOT NULL,
  title             TEXT NOT NULL,
  excerpt           TEXT NOT NULL,
  body_md           TEXT NOT NULL,
  cover_image       TEXT,
  category          TEXT,
  author            TEXT NOT NULL DEFAULT 'Dr. Ayushi Kanojia',
  reviewed_by       TEXT,
  status            TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published')),
  published_at      TEXT,
  updated_at        TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  UNIQUE (lang, slug)
);

CREATE TABLE reviews (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  name        TEXT NOT NULL,
  city        TEXT,
  rating      INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment     TEXT NOT NULL,
  tag         TEXT,
  consent     INTEGER NOT NULL CHECK (consent = 1),
  status      TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE admin_users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  failed_logins INTEGER NOT NULL DEFAULT 0,
  locked_until  TEXT,
  created_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE sessions (
  token_hash  TEXT PRIMARY KEY,                  -- SHA-256 of the cookie token
  user_id     INTEGER NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
  expires_at  TEXT NOT NULL,
  created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE rate_limits (
  key          TEXT NOT NULL,
  window_start TEXT NOT NULL,
  count        INTEGER NOT NULL,
  PRIMARY KEY (key, window_start)
);

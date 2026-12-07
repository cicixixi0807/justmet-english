-- Justmet · TalkTalk Auth & Xiaohongshu Redemption Schema (Cloudflare D1 / SQLite)

CREATE TABLE IF NOT EXISTS redemption_codes (
  code TEXT PRIMARY KEY,
  plan_days INTEGER NOT NULL DEFAULT 365,
  status TEXT NOT NULL DEFAULT 'unused', -- unused | redeemed | revoked
  redeemed_by_user_id TEXT,
  redeemed_at INTEGER,
  created_at INTEGER NOT NULL,
  note TEXT DEFAULT ''
);

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  account TEXT NOT NULL UNIQUE, -- lowercased phone or email
  nickname TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  password_salt TEXT NOT NULL,
  avatar TEXT NOT NULL,
  expires_at INTEGER NOT NULL, -- epoch ms
  max_devices INTEGER NOT NULL DEFAULT 2,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  device_id TEXT NOT NULL,
  device_label TEXT DEFAULT '',
  created_at INTEGER NOT NULL,
  last_seen_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id, last_seen_at DESC);
CREATE INDEX IF NOT EXISTS idx_codes_status ON redemption_codes(status);

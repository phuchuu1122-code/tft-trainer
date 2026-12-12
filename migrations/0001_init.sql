-- TFT Set 19 Trainer — Cloudflare D1 Schema (tft-trainer-db)

-- 1. Shared Challenger Meta Snapshots (synced from Riot TFT API, shared across all users)
CREATE TABLE IF NOT EXISTS challenger_snapshots (
  server TEXT PRIMARY KEY,
  patch TEXT NOT NULL,
  matches_analyzed INTEGER NOT NULL DEFAULT 0,
  players_scanned INTEGER NOT NULL DEFAULT 0,
  comps_json TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- 2. Shared Team Builder Boards (short shareable codes for multi-user sharing)
CREATE TABLE IF NOT EXISTS shared_boards (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  units_json TEXT NOT NULL,
  golem_emblems_json TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_shared_boards_created_at ON shared_boards(created_at DESC);

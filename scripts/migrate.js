const Database = require("better-sqlite3");
const fs = require("fs");
const path = require("path");

const dataDir = path.join(__dirname, "..", "data");
const dbPath = path.join(dataDir, "app.db");

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new Database(dbPath);

const schema = `
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS scan_configurations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  pattern TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS scan_runs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  source TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  total_records INTEGER NOT NULL DEFAULT 0,
  benign_count INTEGER NOT NULL DEFAULT 0,
  phishing_count INTEGER NOT NULL DEFAULT 0,
  malware_count INTEGER NOT NULL DEFAULT 0,
  defacement_count INTEGER NOT NULL DEFAULT 0,
  started_at TEXT NOT NULL,
  completed_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS scan_results (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  scan_run_id INTEGER NOT NULL,
  url TEXT NOT NULL,
  label TEXT NOT NULL,
  is_malicious INTEGER NOT NULL DEFAULT 0,
  metadata TEXT,
  captured_at TEXT NOT NULL DEFAULT (datetime('now')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (scan_run_id) REFERENCES scan_runs(id) ON DELETE CASCADE,
  UNIQUE(scan_run_id, url)
);

CREATE INDEX IF NOT EXISTS idx_scan_results_label ON scan_results(label);
CREATE INDEX IF NOT EXISTS idx_scan_results_scan_run_id ON scan_results(scan_run_id);
CREATE INDEX IF NOT EXISTS idx_scan_runs_started_at ON scan_runs(started_at);
CREATE INDEX IF NOT EXISTS idx_scan_runs_status ON scan_runs(status);
`;

try {
  db.exec(schema);
  console.log("Migration completed successfully.");
} catch (error) {
  console.error("Migration failed:", error);
  process.exit(1);
} finally {
  db.close();
}

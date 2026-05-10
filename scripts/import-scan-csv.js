const Database = require("better-sqlite3");
const fs = require("fs");
const path = require("path");

const args = process.argv.slice(2).filter((arg) => arg !== '--');
const csvPath = args[0];
const runName = args[1] || "CSV import";
const sourceName = path.basename(csvPath || "unknown source");

if (!csvPath) {
  console.error("Usage: node scripts/import-scan-csv.js <path-to-csv> [run-name]");
  process.exit(1);
}

const dataDir = path.join(__dirname, "..", "data");
const dbPath = path.join(dataDir, "app.db");

if (!fs.existsSync(csvPath)) {
  console.error(`CSV file not found: ${csvPath}`);
  process.exit(1);
}

const db = new Database(dbPath);

function parseCSVLine(line) {
  const result = [];
  let current = "";
  let insideQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];

    if (char === '"') {
      if (insideQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        insideQuotes = !insideQuotes;
      }
    } else if (char === "," && !insideQuotes) {
      result.push(current);
      current = "";
    } else {
      current += char;
    }
  }

  result.push(current);
  return result;
}

try {
  db.exec("PRAGMA foreign_keys = ON;");

  const fileContent = fs.readFileSync(csvPath, "utf8");
  const lines = fileContent.trim().split(/\r?\n/);
  
  if (lines.length < 2) {
    console.error("CSV file must contain a header and at least one row.");
    process.exit(1);
  }

  const headerLine = lines[0];
  const header = parseCSVLine(headerLine);
  const urlIndex = header.indexOf("url");
  const typeIndex = header.indexOf("type");

  if (urlIndex === -1 || typeIndex === -1) {
    console.error("CSV header must include 'url' and 'type' columns.");
    console.error("Header found:", header);
    process.exit(1);
  }

  const now = new Date().toISOString();
  const insertRun = db.prepare(`INSERT INTO scan_runs
    (name, source, status, started_at, created_at, updated_at)
    VALUES (?, ?, 'running', ?, ?, ?)`);
  const result = insertRun.run(runName, sourceName, now, now, now);
  const scanRunId = result.lastInsertRowid;

  const insertResult = db.prepare(`INSERT OR IGNORE INTO scan_results
    (scan_run_id, url, label, is_malicious)
    VALUES (?, ?, ?, ?)`);

  function normalizeUrl(rawUrl) {
    try {
      const trimmed = rawUrl.trim();
      const url = new URL(trimmed.includes('://') ? trimmed : `http://${trimmed}`);
      url.hash = '';
      url.hostname = url.hostname.toLowerCase();
      if ((url.protocol === 'http:' && url.port === '80') || (url.protocol === 'https:' && url.port === '443')) {
        url.port = '';
      }
      return url.href.replace(/\/$/, '');
    } catch {
      return null;
    }
  }

  let counters = {
    total: 0,
    benign: 0,
    phishing: 0,
    malware: 0,
    defacement: 0,
  };

  const insertTransaction = db.transaction((records) => {
    records.forEach((row) => {
      if (!row[urlIndex] || !row[typeIndex]) return;
      
      const rawUrl = row[urlIndex].trim();
      const label = row[typeIndex].trim().toLowerCase();
      if (!rawUrl) return;

      const url = normalizeUrl(rawUrl);
      if (!url) return;

      const isMalicious = label === "benign" ? 0 : 1;
      insertResult.run(scanRunId, url, label, isMalicious);

      counters.total += 1;
      if (label in counters) counters[label] += 1;
    });
  });

  const dataLines = lines.slice(1);
  const records = dataLines.map((line) => parseCSVLine(line));
  insertTransaction(records);

  const completeRun = db.prepare(`UPDATE scan_runs SET
    total_records = ?,
    benign_count = ?,
    phishing_count = ?,
    malware_count = ?,
    defacement_count = ?,
    status = 'completed',
    completed_at = ?,
    updated_at = ?
    WHERE id = ?`);

  completeRun.run(
    counters.total,
    counters.benign,
    counters.phishing,
    counters.malware,
    counters.defacement,
    new Date().toISOString(),
    new Date().toISOString(),
    scanRunId
  );

  console.log(`Imported ${counters.total} rows into scan run ${scanRunId}.`);
  console.log(`Breakdown: benign=${counters.benign}, phishing=${counters.phishing}, malware=${counters.malware}, defacement=${counters.defacement}`);
} catch (error) {
  console.error("Import failed:", error);
  process.exit(1);
} finally {
  db.close();
}

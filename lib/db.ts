import Database from "better-sqlite3";
import path from "path";

const databasePath = path.join(process.cwd(), "data", "app.db");

let db: Database | null = null;

export function getDatabase(): Database {
  if (!db) {
    db = new Database(databasePath, {
      fileMustExist: false,
      verbose: console.log,
    });
  }
  return db;
}

export function closeDatabase() {
  db?.close();
  db = null;
}

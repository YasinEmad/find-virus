# Project Structure and Details

## Overview

This repository is a local URL scanning and classification dashboard built with Next.js and SQLite.
It provides CSV-based data import, URL classification lookup, and a dashboard showing scan statistics.

## Root Files

- `package.json`
  - Defines scripts, dependencies, and devDependencies.
  - Important scripts:
    - `dev`: starts Next.js development server.
    - `build`: builds the app.
    - `start`: runs the production server.
    - `migrate`: initializes SQLite schema with `scripts/migrate.js`.
    - `import:csv`: imports CSV data with `scripts/import-scan-csv.js`.
- `pnpm-lock.yaml`
  - Dependency lockfile for pnpm.
- `pnpm-workspace.yaml`
  - Workspace configuration.
- `tsconfig.json`
  - TypeScript configuration.
- `next.config.ts`
  - Next.js application configuration.
- `postcss.config.mjs`
  - Tailwind/PostCSS config.
- `eslint.config.mjs`
  - ESLint config.
- `README.md`
  - Boilerplate README from Next.js starter.
- `next-env.d.ts`
  - Next.js TypeScript environment declarations.

## Database and Scripts

### `lib/db.ts`
- Opens or creates the SQLite database at `data/app.db`.
- Exports `getDatabase()` for use by API routes.

### `scripts/migrate.js`
- Creates database schema and indexes.
- Tables created:
  - `scan_configurations`
  - `scan_runs`
  - `scan_results`
- Indexes created for performance on `scan_results.label`, `scan_results.scan_run_id`, `scan_runs.started_at`, and `scan_runs.status`.

### `scripts/import-scan-csv.js`
- Imports CSV files into the local SQLite database.
- Requires CSV header columns: `url` and `type`.
- Inserts a `scan_runs` row and many `scan_results` rows.
- Counts records by label type: `benign`, `phishing`, `malware`, `defacement`.
- Updates the scan run to `completed` after import.

## App Folder Structure

### `app/page.tsx`
- Main dashboard page.
- Fetches data from `/api/dashboard/stats`.
- Renders metric cards, chart, and recent scan runs.
- Includes the file upload section and URL checking UI.

### `app/layout.tsx`
- Application layout wrapper used by Next.js.
- Provides HTML structure and likely global styles.

### `app/globals.css`
- Global Tailwind and base styles for the app.

### `app/api/dashboard/stats/route.ts`
- Provides dashboard statistics.
- Queries the database for:
  - total count of `scan_results`
  - counts grouped by `label`
  - counts grouped by `scan_runs.status`
  - latest 5 scan runs

### `app/api/check-url/route.ts`
- Checks a submitted URL against `scan_results`.
- Returns label, malicious status, and a message.
- If URL is not found, returns `label: null`.

### `app/api/import/route.ts`
- Accepts uploaded CSV files from the UI.
- Writes the uploaded file to `public/uploads`.
- Calls `scripts/import-scan-csv.js` to import data into SQLite.
- Returns import success or error details.

## UI Components

### `app/components/FileUpload.tsx`
- Drag-and-drop and file selection UI for uploading CSV files.
- Sends file to `/api/import` using `XMLHttpRequest`.
- Displays upload progress and errors.

### `app/components/StatsCard.tsx`
- Reusable card for displaying dashboard metrics.
- Supports styling variants for default, success, warning, and danger.

### `app/components/LabelChart.tsx`
- Renders a pie chart of URL classification distribution using `recharts`.
- Shows counts and percentages for each label.

### `app/components/RecentRuns.tsx`
- Displays the most recent scan runs in a table.
- Shows scan run name, source, status, record count, duration, and start date.

## Data Model

### `scan_runs`
- Tracks each CSV import or scan session.
- Stores metadata:
  - `name`, `source`, `status`
  - `total_records`
  - label counts: `benign_count`, `phishing_count`, `malware_count`, `defacement_count`
  - `started_at`, `completed_at`

### `scan_results`
- Stores individual scanned URLs.
- Columns include:
  - `scan_run_id`, `url`, `label`, `is_malicious`
  - optional `metadata`
  - timestamps for capture and creation.

### `scan_configurations`
- Present in schema but not currently used by the app UI.
- Intended for named scan config patterns.

## Workflow

1. Run `pnpm migrate` to initialize the SQLite database schema.
2. Import a CSV via the UI or `pnpm import:csv <path> "Scan Name"`.
3. The `import-scan-csv.js` script reads the CSV and inserts data into `scan_runs` and `scan_results`.
4. Dashboard metrics are fetched from `/api/dashboard/stats`.
5. URLs can be checked through `/api/check-url`.

## Notes

- The application uses `better-sqlite3` for synchronous database access.
- The UI is built with Next.js App Router and React.
- CSV files are stored temporarily in `public/uploads` before import.
- The dashboard is dynamic and driven by the content of `data/app.db`.

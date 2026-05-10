import { NextResponse } from "next/server";
import { getDatabase } from "@/lib/db";

export async function GET() {
  const db = getDatabase();

  const total = db
    .prepare("SELECT COUNT(*) AS count FROM scan_results")
    .get().count;

  const byLabel = db
    .prepare("SELECT label, COUNT(*) AS count FROM scan_results GROUP BY label")
    .all();

  const runsByStatus = db
    .prepare("SELECT status, COUNT(*) AS count FROM scan_runs GROUP BY status")
    .all();

  const recentRuns = db
    .prepare(
      `SELECT id, name, source, status, total_records, started_at, completed_at
       FROM scan_runs
       ORDER BY started_at DESC
       LIMIT 5`
    )
    .all();

  return NextResponse.json({
    total_results: total,
    results_by_label: byLabel,
    runs_by_status: runsByStatus,
    recent_runs: recentRuns,
  });
}

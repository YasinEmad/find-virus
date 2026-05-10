interface ScanRun {
  id: number;
  name: string;
  source: string;
  status: string;
  total_records: number;
  started_at: string;
  completed_at: string | null;
}

interface RecentRunsProps {
  runs: ScanRun[];
}

const statusColors: Record<string, string> = {
  completed: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  running: 'bg-sky-500/20 text-sky-300 border-sky-500/30',
  pending: 'bg-slate-500/20 text-slate-300 border-slate-500/30',
  failed: 'bg-red-500/20 text-red-300 border-red-500/30',
};

function formatDate(dateString: string) {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function calculateDuration(startedAt: string, completedAt: string | null) {
  if (!completedAt) return 'In progress...';

  const start = new Date(startedAt);
  const end = new Date(completedAt);
  const durationSeconds = Math.floor((end.getTime() - start.getTime()) / 1000);

  if (durationSeconds < 60) return `${durationSeconds}s`;
  if (durationSeconds < 3600) return `${Math.floor(durationSeconds / 60)}m`;
  return `${(durationSeconds / 3600).toFixed(1)}h`;
}

export default function RecentRuns({ runs }: RecentRunsProps) {
  return (
    <div className="rounded-3xl border border-slate-800 bg-slate-900/50 shadow-xl shadow-slate-950/40 backdrop-blur-sm overflow-hidden">
      <div className="p-6 border-b border-slate-800">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-semibold text-white">Recent Scan Runs</h3>
          <div className="text-sm text-slate-400">
            {runs.length} total runs
          </div>
        </div>
      </div>

      {runs.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-800/50 border-b border-slate-700/50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-300 uppercase tracking-wider">Name</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-300 uppercase tracking-wider">Source</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-300 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-slate-300 uppercase tracking-wider">Records</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-300 uppercase tracking-wider">Duration</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-300 uppercase tracking-wider">Started</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {runs.map((run) => (
                <tr key={run.id} className="hover:bg-slate-800/30 transition-colors duration-150">
                  <td className="px-6 py-4 text-sm font-medium text-white">{run.name}</td>
                  <td className="px-6 py-4 text-sm text-slate-300 truncate max-w-[200px]">{run.source}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${statusColors[run.status] || statusColors.pending}`}>
                      <span className="w-1.5 h-1.5 rounded-full bg-current mr-2 opacity-75"></span>
                      {run.status.charAt(0).toUpperCase() + run.status.slice(1)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-right font-bold text-slate-200">
                    {run.total_records.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-300">
                    {calculateDuration(run.started_at, run.completed_at)}
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-400">
                    {formatDate(run.started_at)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="p-12 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-slate-800 flex items-center justify-center">
            <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <p className="text-slate-400 text-lg font-medium">No scan runs yet</p>
          <p className="text-slate-500 text-sm mt-2">Import CSV data to see scan history</p>
        </div>
      )}
    </div>
  );
}

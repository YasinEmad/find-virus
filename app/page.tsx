'use client';

import { useState, useEffect } from 'react';
import UrlChecker from './components/UrlChecker';
import StatsCard from './components/StatsCard';
import LabelChart from './components/LabelChart';
import RecentRuns from './components/RecentRuns';

interface DashboardData {
  total_results: number;
  results_by_label: Array<{ label: string; count: number }>;
  runs_by_status: Array<{ status: string; count: number }>;
  recent_runs: Array<{
    id: number;
    name: string;
    source: string;
    status: string;
    total_records: number;
    started_at: string;
    completed_at: string | null;
  }>;
}

export default function Home() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = async () => {
    try {
      const response = await fetch('/api/dashboard/stats');
      if (!response.ok) throw new Error('Failed to fetch data');
      const result = await response.json();
      setData(result);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data');
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      {/* Header */}
      <header className="bg-slate-900 border-b border-slate-700 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-sky-400">Local threat intelligence</p>
              <h1 className="mt-3 text-4xl sm:text-5xl font-semibold tracking-tight text-white">
                Malicious URL lookup for your SQLite dataset
              </h1>
              <p className="mt-4 max-w-2xl text-slate-300 text-base sm:text-lg">
                Query URLs against your imported scan data, verify safety instantly, and monitor threat counts in one polished dashboard.
              </p>
            </div>
            <button
              onClick={() => {
                setRefreshing(true);
                fetchData();
              }}
              disabled={isLoading || refreshing}
              className="inline-flex items-center justify-center rounded-full bg-sky-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-sky-500/20 transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {refreshing ? 'Refreshing...' : 'Refresh stats'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-8">
            <UrlChecker />

            <div className="rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-xl shadow-slate-950/40">
              <h2 className="text-2xl font-semibold text-white">How to use</h2>
              <p className="mt-3 text-slate-300 leading-7">
                Paste a URL to check its classification. The app looks up the normalized URL in the local database and shows whether it is known to be benign, phishing, malware, or defacement.
              </p>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl bg-slate-800 p-4 border border-slate-700">
                  <p className="text-sm uppercase text-slate-400">Tip</p>
                  <p className="mt-2 text-slate-200">Only paste URLs, not full CSV rows.</p>
                </div>
                <div className="rounded-2xl bg-slate-800 p-4 border border-slate-700">
                  <p className="text-sm uppercase text-slate-400">Need data?</p>
                  <p className="mt-2 text-slate-200">Import CSV rows with the backend script or API if you want to add more known URLs.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <StatsCard
                title="Total URLs"
                value={data?.total_results ?? 0}
                variant="default"
                icon="📈"
              />
              <StatsCard
                title="Known Phishing"
                value={data?.results_by_label.find(r => r.label === 'phishing')?.count ?? 0}
                subtitle="Social engineering threats"
                variant="warning"
                icon="🎣"
              />
              <StatsCard
                title="Known Malware"
                value={data?.results_by_label.find(r => r.label === 'malware')?.count ?? 0}
                subtitle="Malicious payloads"
                variant="danger"
                icon="🔥"
              />
              <StatsCard
                title="Known Defacement"
                value={data?.results_by_label.find(r => r.label === 'defacement')?.count ?? 0}
                subtitle="Hijacked pages"
                variant="warning"
                icon="🚨"
              />
            </div>

            <LabelChart data={data?.results_by_label ?? []} />
          </div>
        </div>

        {error && (
          <div className="mt-8 rounded-3xl border border-red-700 bg-red-900/20 p-6 text-red-100 shadow-sm">
            <p className="font-medium">Error loading dashboard:</p>
            <p className="mt-2 text-sm text-red-200">{error}</p>
          </div>
        )}

        <div className="mt-12">
          {isLoading ? (
            <div className="text-center py-12">
              <div className="inline-block">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
                <p className="text-white mt-4 font-medium">Loading dashboard...</p>
              </div>
            </div>
          ) : data ? (
            <RecentRuns runs={data.recent_runs} />
          ) : (
            <div className="text-center py-12 rounded-3xl border border-slate-800 bg-slate-900 p-10">
              <p className="text-slate-300 text-lg">No scan/analysis data available yet.</p>
              <p className="mt-3 text-slate-500">Use the backend import process to add CSV data, then refresh the page.</p>
            </div>
          )}
        </div>
      </div>

      <footer className="border-t border-slate-800 bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center text-slate-400">
          <p>© 2026 Malicious URLs Detector • SQLite + Next.js dashboard</p>
        </div>
      </footer>
    </main>
  );
}


'use client';

import { useState } from 'react';

interface CheckResult {
  isMalicious: boolean;
  label: string | null;
  message: string;
  score: number;
  riskLevel: 'safe' | 'low' | 'medium' | 'high' | 'critical';
}

export default function UrlChecker() {
  const [url, setUrl] = useState('');
  const [result, setResult] = useState<CheckResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getRiskLevelConfig = (riskLevel: string) => {
    switch (riskLevel) {
      case 'safe':
        return {
          bg: 'bg-emerald-500/10',
          border: 'border-emerald-500/20',
          iconBg: 'bg-emerald-500/20',
          iconColor: 'text-emerald-400',
          textColor: 'text-emerald-300',
          labelColor: 'text-emerald-400',
          scoreColor: 'text-emerald-400'
        };
      case 'low':
        return {
          bg: 'bg-blue-500/10',
          border: 'border-blue-500/20',
          iconBg: 'bg-blue-500/20',
          iconColor: 'text-blue-400',
          textColor: 'text-blue-300',
          labelColor: 'text-blue-400',
          scoreColor: 'text-blue-400'
        };
      case 'medium':
        return {
          bg: 'bg-yellow-500/10',
          border: 'border-yellow-500/20',
          iconBg: 'bg-yellow-500/20',
          iconColor: 'text-yellow-400',
          textColor: 'text-yellow-300',
          labelColor: 'text-yellow-400',
          scoreColor: 'text-yellow-400'
        };
      case 'high':
        return {
          bg: 'bg-orange-500/10',
          border: 'border-orange-500/20',
          iconBg: 'bg-orange-500/20',
          iconColor: 'text-orange-400',
          textColor: 'text-orange-300',
          labelColor: 'text-orange-400',
          scoreColor: 'text-orange-400'
        };
      case 'critical':
        return {
          bg: 'bg-red-500/10',
          border: 'border-red-500/20',
          iconBg: 'bg-red-500/20',
          iconColor: 'text-red-400',
          textColor: 'text-red-300',
          labelColor: 'text-red-400',
          scoreColor: 'text-red-400'
        };
      default:
        return {
          bg: 'bg-slate-500/10',
          border: 'border-slate-500/20',
          iconBg: 'bg-slate-500/20',
          iconColor: 'text-slate-400',
          textColor: 'text-slate-300',
          labelColor: 'text-slate-400',
          scoreColor: 'text-slate-400'
        };
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const sanitizedUrl = url.includes(',') ? url.split(',')[0].trim() : url.trim();
      const response = await fetch('/api/check-url', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url: sanitizedUrl }),
      });

      if (!response.ok) {
        throw new Error('Failed to check URL');
      }

      const data: CheckResult = await response.json();
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-3xl border border-slate-800 bg-slate-900/50 p-6 shadow-xl shadow-slate-950/40 backdrop-blur-sm">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-sky-500/20 flex items-center justify-center">
          <svg className="w-5 h-5 text-sky-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <div>
          <h2 className="text-2xl font-semibold text-white">URL Threat Check</h2>
          <p className="text-slate-400 text-sm">Query your local threat intelligence database</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="url" className="block text-sm font-medium text-slate-300 mb-3">
            Enter URL to analyze
          </label>
          <div className="relative">
            <input
              type="url"
              id="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com"
              className="w-full px-4 py-3 bg-slate-800/50 border border-slate-700 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-all duration-200"
              required
            />
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
              <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
              </svg>
            </div>
          </div>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-gradient-to-r from-sky-500 to-sky-600 hover:from-sky-400 hover:to-sky-500 disabled:from-slate-600 disabled:to-slate-700 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-60 shadow-lg shadow-sky-500/20 hover:shadow-xl hover:shadow-sky-500/30"
        >
          {loading ? (
            <div className="flex items-center justify-center gap-2">
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              Analyzing...
            </div>
          ) : (
            'Check URL'
          )}
        </button>
      </form>

      {error && (
        <div className="mt-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl">
          <div className="flex items-center gap-3">
            <svg className="w-5 h-5 text-red-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-red-300 font-medium">{error}</p>
          </div>
        </div>
      )}

      {result && (() => {
        const config = getRiskLevelConfig(result.riskLevel);
        return (
          <div className={`mt-6 p-4 border rounded-xl ${config.bg} ${config.border}`}>
            <div className="flex items-start gap-3">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${config.iconBg}`}>
                {result.riskLevel === 'safe' ? (
                  <svg className={`w-4 h-4 ${config.iconColor}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                ) : result.riskLevel === 'critical' ? (
                  <svg className={`w-4 h-4 ${config.iconColor}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                  </svg>
                ) : (
                  <svg className={`w-4 h-4 ${config.iconColor}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                )}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <p className={`font-semibold ${config.textColor}`}>
                    {result.message}
                  </p>
                  <div className="flex items-center gap-2">
                    <span className={`text-2xl font-bold ${config.scoreColor}`}>
                      {result.score}
                    </span>
                    <span className={`text-sm font-medium ${config.labelColor}`}>
                      /100
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    {result.label && (
                      <p className={`text-sm ${config.labelColor}`}>
                        Classification: <span className="font-medium capitalize">{result.label}</span>
                      </p>
                    )}
                  </div>
                  <div className="text-right">
                    <p className={`text-xs font-medium ${config.labelColor} uppercase tracking-wide`}>
                      {result.riskLevel} Risk
                    </p>
                  </div>
                </div>
                {/* Progress bar for score */}
                <div className="mt-3">
                  <div className="w-full bg-slate-700/50 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all duration-500 ${
                        result.riskLevel === 'safe' ? 'bg-emerald-500' :
                        result.riskLevel === 'low' ? 'bg-blue-500' :
                        result.riskLevel === 'medium' ? 'bg-yellow-500' :
                        result.riskLevel === 'high' ? 'bg-orange-500' :
                        'bg-red-500'
                      }`}
                      style={{ width: `${result.score}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
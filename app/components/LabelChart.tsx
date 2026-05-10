'use client';

import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

interface LabelDistribution {
  label: string;
  count: number;
}

interface LabelChartProps {
  data: LabelDistribution[];
}

const COLORS: Record<string, string> = {
  benign: '#10b981',
  phishing: '#f59e0b',
  malware: '#ef4444',
  defacement: '#8b5cf6',
};

export default function LabelChart({ data }: LabelChartProps) {
  const chartData = data
    .filter(item => item.label && item.label.length < 50)
    .map(item => ({
      name: item.label,
      value: item.count,
      fill: COLORS[item.label] || '#64748b',
    }));

  const total = chartData.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="rounded-3xl border border-slate-800 bg-slate-900/50 p-6 shadow-xl shadow-slate-950/40 backdrop-blur-sm">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-semibold text-white">Classification Distribution</h3>
        <div className="text-sm text-slate-400">
          {total.toLocaleString()} total URLs
        </div>
      </div>

      {chartData.length > 0 ? (
        <div className="space-y-6">
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={70}
                outerRadius={110}
                paddingAngle={3}
                dataKey="value"
                stroke="none"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value: number) => value.toLocaleString()}
                contentStyle={{
                  backgroundColor: '#1e293b',
                  border: '1px solid #334155',
                  borderRadius: '12px',
                  color: '#f1f5f9',
                }}
              />
            </PieChart>
          </ResponsiveContainer>

          <div className="grid grid-cols-2 gap-3">
            {chartData.map((item) => (
              <div key={item.name} className="flex items-center justify-between p-4 bg-slate-800/50 rounded-xl border border-slate-700/50 backdrop-blur-sm">
                <div className="flex items-center gap-3">
                  <div
                    className="w-4 h-4 rounded-full shadow-sm"
                    style={{ backgroundColor: item.fill }}
                  />
                  <span className="text-sm font-medium text-slate-200 capitalize">{item.name}</span>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-white">{item.value.toLocaleString()}</p>
                  <p className="text-xs text-slate-400">
                    {((item.value / total) * 100).toFixed(1)}%
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="text-center py-12">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-slate-800 flex items-center justify-center">
            <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <p className="text-slate-400 text-lg font-medium">No data available</p>
          <p className="text-slate-500 text-sm mt-2">Import CSV data to see classification breakdown</p>
        </div>
      )}
    </div>
  );
}

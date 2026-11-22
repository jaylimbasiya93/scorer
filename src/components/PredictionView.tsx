import React, { useState, useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  ReferenceLine
} from 'recharts';
import { Sparkles, Sliders, Calendar, Search, CheckCircle2, TrendingUp } from 'lucide-react';
import { AppSettings, DayPrediction } from '../types';
import { formatFriendlyDate } from '../utils/istDate';

interface PredictionViewProps {
  predictions: DayPrediction[];
  currentDay: number;
  totalDays: number;
  totalPoints: number;
  activePace: number;
  allTimeAvgPace: number;
  last7DaysAvg: number;
  settings: AppSettings;
  onUpdatePacingMode: (mode: AppSettings['pacingMode'], customPace?: number) => void;
}

export const PredictionView: React.FC<PredictionViewProps> = ({
  predictions,
  currentDay,
  totalDays,
  totalPoints,
  activePace,
  allTimeAvgPace,
  last7DaysAvg,
  settings,
  onUpdatePacingMode
}) => {
  const [filterMode, setFilterMode] = useState<'all' | 'logged' | 'projected'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [simSliderValue, setSimSliderValue] = useState(
    settings.customSimPace > 0 ? settings.customSimPace : Math.max(100, activePace || 500)
  );

  const day121Prediction = predictions[predictions.length - 1];
  const projectedGrandTotal = day121Prediction ? day121Prediction.projectedCumulative : 0;

  // Chart data sampled for performance and crisp display
  const chartData = useMemo(() => {
    return predictions.map((p) => ({
      day: `D${p.dayNumber}`,
      dayNum: p.dayNumber,
      dateIST: p.dateIST,
      actual: p.isLogged ? p.actualCumulative : null,
      projected: p.projectedCumulative,
      dailyPts: p.isLogged ? p.actualPoints : p.projectedDailyPoints,
      isLogged: p.isLogged
    }));
  }, [predictions]);

  // Filtered table rows
  const filteredRows = useMemo(() => {
    return predictions.filter((p) => {
      if (filterMode === 'logged' && !p.isLogged) return false;
      if (filterMode === 'projected' && p.isLogged) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const matchDay = `day ${p.dayNumber}`.includes(q) || String(p.dayNumber) === q;
        const matchDate = p.dateIST.includes(q);
        const matchMilestone = p.milestonesHit.some((m) => m.toLowerCase().includes(q));
        return matchDay || matchDate || matchMilestone;
      }
      return true;
    });
  }, [predictions, filterMode, searchQuery]);

  const handleSimSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value, 10);
    setSimSliderValue(val);
    onUpdatePacingMode('custom_sim', val);
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* 121-Day Projection Banner */}
      <div className="glass-panel p-4 sm:p-6 rounded-2xl relative overflow-hidden glow-indigo">
        <div className="absolute top-0 right-0 p-6 opacity-10 pointer-events-none">
          <Sparkles className="w-32 h-32 text-indigo-400" />
        </div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 mb-2">
              <Sparkles className="w-3.5 h-3.5" /> Dynamic 121-Day Trajectory
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white">
              Day 121 Projected Total:{' '}
              <span className="bg-gradient-to-r from-indigo-400 via-cyan-300 to-emerald-400 bg-clip-text text-transparent">
                {projectedGrandTotal.toLocaleString()} pts
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl">
              Based on your active pace of <span className="font-bold text-cyan-300 font-mono">{activePace.toLocaleString()} pts/day</span>. If your daily points change tomorrow, your Day 121 prediction adjusts instantly!
            </p>
          </div>

          <div className="flex sm:flex-col gap-2">
            <div className="bg-slate-900/80 px-3.5 py-2 rounded-xl border border-slate-800 text-center flex-1">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Current Total</span>
              <span className="text-base font-extrabold text-white font-mono">{totalPoints.toLocaleString()}</span>
            </div>
            <div className="bg-slate-900/80 px-3.5 py-2 rounded-xl border border-slate-800 text-center flex-1">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Remaining Days</span>
              <span className="text-base font-extrabold text-cyan-300 font-mono">{Math.max(0, totalDays - currentDay)}</span>
            </div>
          </div>
        </div>

        {/* Pacing Mode Selector & What-If Simulator */}
        <div className="mt-5 pt-4 border-t border-slate-800/80 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
              <Sliders className="w-4 h-4 text-indigo-400" />
              Pacing Calculation Model:
            </span>

            {/* Pacing mode buttons */}
            <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-900/80 border border-slate-800">
              <button
                onClick={() => onUpdatePacingMode('all_time')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                  settings.pacingMode === 'all_time'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                All-Time Avg ({allTimeAvgPace}/d)
              </button>

              <button
                onClick={() => onUpdatePacingMode('last_7_days')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                  settings.pacingMode === 'last_7_days'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Last 7-Day ({last7DaysAvg}/d)
              </button>

              <button
                onClick={() => onUpdatePacingMode('custom_sim', simSliderValue)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                  settings.pacingMode === 'custom_sim'
                    ? 'bg-cyan-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Simulator ({simSliderValue}/d)
              </button>
            </div>
          </div>

          {/* If simulator mode is active, display the interactive slider */}
          {settings.pacingMode === 'custom_sim' && (
            <div className="p-3 rounded-xl bg-cyan-950/30 border border-cyan-800/40 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-cyan-300 font-semibold">
                  Simulate Pace for Remaining Days:
                </span>
                <span className="font-mono font-extrabold text-cyan-200 text-sm">
                  {simSliderValue.toLocaleString()} pts / day
                </span>
              </div>
              <input
                type="range"
                min="50"
                max="2500"
                step="25"
                value={simSliderValue}
                onChange={handleSimSliderChange}
                className="w-full accent-cyan-400 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                <span>50 pts/d</span>
                <span>500 pts/d</span>
                <span>1,000 pts/d</span>
                <span>2,500 pts/d</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Trajectory Chart: Actual vs Projected */}
      <div className="glass-panel p-4 sm:p-6 rounded-2xl space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-cyan-400" />
              121-Day Cumulative Growth Curve
            </h3>
            <p className="text-xs text-slate-400">
              Solid curve = Actual points logged • Dashed curve = Projected future points
            </p>
          </div>
          <span className="text-xs font-mono font-bold text-cyan-300 hidden sm:inline">
            Day 1 to 121
          </span>
        </div>

        <div className="h-64 sm:h-72 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis
                dataKey="day"
                stroke="#64748b"
                tick={{ fontSize: 11 }}
                interval={Math.floor(totalDays / 8)}
              />
              <YAxis
                stroke="#64748b"
                tick={{ fontSize: 11 }}
                tickFormatter={(val) => (val >= 1000 ? `${Math.round(val / 1000)}k` : val)}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderColor: '#334155',
                  borderRadius: '12px',
                  boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.5)',
                  fontSize: '12px'
                }}
                labelFormatter={(label, items) => {
                  const p = items[0]?.payload;
                  return `${label} (${p?.dateIST ? formatFriendlyDate(p.dateIST) : ''})`;
                }}
                formatter={(val: number, name: string) => {
                  return [val.toLocaleString() + ' pts', name === 'actual' ? 'Actual Cumulative' : 'Projected Cumulative'];
                }}
              />
              <ReferenceLine
                x={`D${currentDay}`}
                stroke="#ec4899"
                strokeDasharray="3 3"
                label={{ value: `Today (D${currentDay})`, fill: '#ec4899', fontSize: 10, position: 'top' }}
              />
              <Line
                type="monotone"
                dataKey="actual"
                stroke="#10b981"
                strokeWidth={3}
                dot={false}
                name="actual"
              />
              <Line
                type="monotone"
                dataKey="projected"
                stroke="#6366f1"
                strokeWidth={2}
                strokeDasharray="4 4"
                dot={false}
                name="projected"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* DAY-WISE PREDICTION TABLE (DAY 1 TO 121) */}
      <div className="glass-panel p-4 sm:p-6 rounded-2xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
              <Calendar className="w-4 h-4 text-indigo-400" />
              Day-by-Day Forecast Table (Day 1 - {totalDays})
            </h3>
            <p className="text-xs text-slate-400">
              Showing exact daily score, cumulative progress & milestone checkpoints
            </p>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-900/80 border border-slate-800 self-start sm:self-auto">
            <button
              onClick={() => setFilterMode('all')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                filterMode === 'all' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              All ({totalDays})
            </button>
            <button
              onClick={() => setFilterMode('logged')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                filterMode === 'logged' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Logged ({predictions.filter((p) => p.isLogged).length})
            </button>
            <button
              onClick={() => setFilterMode('projected')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                filterMode === 'projected' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Projected ({predictions.filter((p) => !p.isLogged).length})
            </button>
          </div>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-500" />
          <input
            type="text"
            placeholder="Search by Day #, Date, or Milestone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-900/90 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 outline-none focus:border-indigo-500"
          />
        </div>

        {/* Table Container with Smooth Scrolling */}
        <div className="overflow-x-auto rounded-xl border border-slate-800/80 max-h-[460px] overflow-y-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900/95 sticky top-0 z-20 border-b border-slate-800 text-slate-400 uppercase font-bold text-[10px] tracking-wider">
              <tr>
                <th className="py-2.5 px-3">Day #</th>
                <th className="py-2.5 px-3">Date (IST)</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Daily Pts</th>
                <th className="py-2.5 px-3 text-right">Cumulative</th>
                <th className="py-2.5 px-3">Milestone Checkpoint</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {filteredRows.map((row) => {
                const isToday = row.dayNumber === currentDay;
                return (
                  <tr
                    key={row.dayNumber}
                    className={`hover:bg-slate-800/40 transition-colors ${
                      isToday ? 'bg-indigo-950/40 border-l-2 border-indigo-400' : ''
                    }`}
                  >
                    <td className="py-2.5 px-3 font-bold text-white">
                      Day {row.dayNumber}
                      {isToday && (
                        <span className="ml-1.5 px-1.5 py-0.5 rounded text-[9px] bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 font-sans">
                          TODAY
                        </span>
                      )}
                    </td>

                    <td className="py-2.5 px-3 text-slate-300 font-sans">
                      {formatFriendlyDate(row.dateIST)}
                    </td>

                    <td className="py-2.5 px-3 font-sans">
                      {row.isLogged ? (
                        <span className="inline-flex items-center gap-1 text-emerald-400 font-bold text-[11px]">
                          <CheckCircle2 className="w-3 h-3" /> Logged
                        </span>
                      ) : (
                        <span className="text-cyan-400/80 text-[11px]">
                          Forecast
                        </span>
                      )}
                    </td>

                    <td className="py-2.5 px-3 text-right font-bold text-slate-200">
                      {row.isLogged ? (
                        <span className="text-emerald-400">+{row.actualPoints.toLocaleString()}</span>
                      ) : (
                        <span className="text-cyan-400">~{row.projectedDailyPoints.toLocaleString()}</span>
                      )}
                    </td>

                    <td className="py-2.5 px-3 text-right font-extrabold text-white">
                      {row.isLogged ? (
                        <span>{row.actualCumulative.toLocaleString()}</span>
                      ) : (
                        <span className="text-indigo-300">{row.projectedCumulative.toLocaleString()}</span>
                      )}
                    </td>

                    <td className="py-2.5 px-3 font-sans">
                      {row.milestonesHit.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {row.milestonesHit.map((m, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30"
                            >
                              ⭐ {m}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-slate-600">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

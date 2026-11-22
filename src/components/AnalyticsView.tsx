import React, { useState, useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Cell
} from 'recharts';
import {
  BarChart3,
  Flame,
  Award,
  Zap,
  CheckCircle,
  CalendarDays,
  PieChart as PieIcon
} from 'lucide-react';
import { AppSettings, DayData, PointEntry } from '../types';
import { calculateAchievements } from '../utils/analytics';
import { formatFriendlyDate } from '../utils/istDate';

interface AnalyticsViewProps {
  entries: PointEntry[];
  dayMap: Map<number, DayData>;
  currentDay: number;
  totalDays: number;
  totalPoints: number;
  currentStreak: number;
  longestStreak: number;
  bestDayPoints: number;
  bestDayNumber: number;
  allTimeAvgPace: number;
  last7DaysAvg: number;
  settings: AppSettings;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  entries,
  dayMap,
  currentDay,
  totalDays,
  totalPoints,
  currentStreak,
  longestStreak,
  bestDayPoints,
  bestDayNumber,
  allTimeAvgPace,
  last7DaysAvg,
  settings
}) => {
  const [selectedHeatmapDay, setSelectedHeatmapDay] = useState<number | null>(null);

  // 121 Days array for heatmap
  const daysArray = useMemo(() => {
    const list: DayData[] = [];
    for (let d = 1; d <= totalDays; d++) {
      const data = dayMap.get(d);
      if (data) list.push(data);
    }
    return list;
  }, [dayMap, totalDays]);

  // Logged days chart data (up to currentDay)
  const barChartData = useMemo(() => {
    const list = [];
    const limit = Math.min(currentDay, totalDays);
    for (let d = 1; d <= limit; d++) {
      const data = dayMap.get(d);
      list.push({
        day: `D${d}`,
        dayNum: d,
        dateIST: data?.dateIST || '',
        points: data?.totalPoints || 0
      });
    }
    return list;
  }, [dayMap, currentDay, totalDays]);

  // Category breakdown
  const categoryStats = useMemo(() => {
    const map = new Map<string, number>();
    entries.forEach((e) => {
      map.set(e.category, (map.get(e.category) || 0) + e.points);
    });

    const list = Array.from(map.entries()).map(([name, points]) => ({
      name,
      points,
      percent: totalPoints > 0 ? Math.round((points / totalPoints) * 100) : 0
    }));

    return list.sort((a, b) => b.points - a.points);
  }, [entries, totalPoints]);

  // Day-of-week breakdown
  const weekdayStats = useMemo(() => {
    const sums = [0, 0, 0, 0, 0, 0, 0];
    const counts = [0, 0, 0, 0, 0, 0, 0];

    const limit = Math.min(currentDay, totalDays);
    for (let d = 1; d <= limit; d++) {
      const day = dayMap.get(d);
      if (day && day.dateIST) {
        const [y, m, dayOfMonth] = day.dateIST.split('-').map(Number);
        const date = new Date(Date.UTC(y, m - 1, dayOfMonth, 12, 0, 0));
        const dayOfWeek = date.getUTCDay();
        sums[dayOfWeek] += day.totalPoints;
        counts[dayOfWeek]++;
      }
    }

    return WEEKDAYS.map((name, i) => ({
      name,
      avg: counts[i] > 0 ? Math.round(sums[i] / counts[i]) : 0,
      total: sums[i]
    }));
  }, [dayMap, currentDay, totalDays]);

  const loggedDaysCount = daysArray.filter((d) => d.dayNumber <= currentDay && d.totalPoints > 0).length;
  const consistencyScore = currentDay > 0 ? Math.min(100, Math.round((loggedDaysCount / currentDay) * 100)) : 0;
  const achievements = calculateAchievements(totalPoints, currentStreak, loggedDaysCount);

  // Helper for heatmap colors
  const getHeatmapColor = (pts: number, isFuture: boolean) => {
    if (isFuture) return 'bg-slate-900/40 border-slate-800/40 opacity-40';
    if (pts === 0) return 'bg-slate-900 border-slate-800 text-slate-600';
    if (pts < 250) return 'bg-indigo-950 border-indigo-900/60 text-indigo-300';
    if (pts < 500) return 'bg-indigo-800/70 border-indigo-600/60 text-white';
    if (pts < 800) return 'bg-indigo-600 border-indigo-400 text-white shadow-sm shadow-indigo-500/30';
    return 'bg-emerald-500 border-emerald-300 text-white shadow-sm shadow-emerald-500/40';
  };

  const selectedDayData = selectedHeatmapDay ? dayMap.get(selectedHeatmapDay) : null;

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Top Analytics Metrics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="glass-panel p-3.5 sm:p-4 rounded-2xl border border-slate-800">
          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-semibold mb-1">
            <Flame className="w-4 h-4 text-amber-400" />
            <span>Active Streak</span>
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-white font-mono">
            {currentStreak} <span className="text-xs text-slate-400 font-sans">days</span>
          </div>
          <span className="text-[10px] text-slate-500">Longest: {longestStreak} days</span>
        </div>

        <div className="glass-panel p-3.5 sm:p-4 rounded-2xl border border-slate-800">
          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-semibold mb-1">
            <Zap className="w-4 h-4 text-cyan-400" />
            <span>7-Day Velocity</span>
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-cyan-300 font-mono">
            {last7DaysAvg} <span className="text-xs text-slate-400 font-sans">pts/d</span>
          </div>
          <span className="text-[10px] text-slate-500">All-time: {allTimeAvgPace} pts/d</span>
        </div>

        <div className="glass-panel p-3.5 sm:p-4 rounded-2xl border border-slate-800">
          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-semibold mb-1">
            <Award className="w-4 h-4 text-emerald-400" />
            <span>Personal Best</span>
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-emerald-400 font-mono">
            {bestDayPoints.toLocaleString()} <span className="text-xs text-slate-400 font-sans">pts</span>
          </div>
          <span className="text-[10px] text-slate-500">Achieved on Day {bestDayNumber}</span>
        </div>

        <div className="glass-panel p-3.5 sm:p-4 rounded-2xl border border-slate-800">
          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-semibold mb-1">
            <CheckCircle className="w-4 h-4 text-indigo-400" />
            <span>Consistency</span>
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-indigo-300 font-mono">
            {consistencyScore}%
          </div>
          <span className="text-[10px] text-slate-500">{loggedDaysCount} of {currentDay} active days</span>
        </div>
      </div>

      {/* 121-DAY HEATMAP MATRIX (GRID) */}
      <div className="glass-panel p-4 sm:p-6 rounded-2xl space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-indigo-400" />
              121-Day Challenge Activity Matrix
            </h3>
            <p className="text-xs text-slate-400">
              Visual heatmap of all 121 days. Tap any tile to inspect daily breakdown.
            </p>
          </div>

          {/* Color scale legend */}
          <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
            <span>0 pts</span>
            <div className="w-3 h-3 rounded bg-slate-900 border border-slate-800" />
            <div className="w-3 h-3 rounded bg-indigo-950 border border-indigo-900/60" />
            <div className="w-3 h-3 rounded bg-indigo-800/70 border border-indigo-600/60" />
            <div className="w-3 h-3 rounded bg-indigo-600" />
            <div className="w-3 h-3 rounded bg-emerald-500" />
            <span>800+ pts</span>
          </div>
        </div>

        {/* 121-day grid: 11 rows by 11 cols = 121 cells! */}
        <div className="grid grid-cols-11 gap-1.5 sm:gap-2 p-2 sm:p-3 bg-slate-900/70 rounded-xl border border-slate-800/80">
          {daysArray.map((day) => {
            const isFuture = day.dayNumber > currentDay;
            const isToday = day.dayNumber === currentDay;
            const isSelected = selectedHeatmapDay === day.dayNumber;

            return (
              <button
                key={day.dayNumber}
                onClick={() => setSelectedHeatmapDay(day.dayNumber)}
                className={`aspect-square rounded-lg text-[9px] sm:text-[10px] font-mono font-bold flex flex-col items-center justify-center transition-all border ${getHeatmapColor(
                  day.totalPoints,
                  isFuture
                )} ${
                  isToday ? 'ring-2 ring-cyan-400 ring-offset-1 ring-offset-slate-950 animate-pulse' : ''
                } ${isSelected ? 'ring-2 ring-white scale-105 z-10' : 'hover:scale-105'}`}
                title={`Day ${day.dayNumber}: ${day.totalPoints} pts`}
              >
                <span>{day.dayNumber}</span>
              </button>
            );
          })}
        </div>

        {/* Inspected Day Details Callout */}
        {selectedDayData && (
          <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-700/80 flex items-center justify-between animate-fade-in text-xs">
            <div>
              <span className="font-extrabold text-white">
                Day {selectedDayData.dayNumber} ({formatFriendlyDate(selectedDayData.dateIST)})
              </span>
              <p className="text-slate-400 mt-0.5">
                {selectedDayData.entries.length} entries logged
              </p>
            </div>
            <div className="text-right">
              <span className="text-sm font-extrabold font-mono text-cyan-300">
                {selectedDayData.totalPoints.toLocaleString()} pts
              </span>
            </div>
          </div>
        )}
      </div>

      {/* DAILY BAR CHART */}
      <div className="glass-panel p-4 sm:p-6 rounded-2xl space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-cyan-400" />
            Daily Points Logged (Day 1 - {Math.min(currentDay, totalDays)})
          </h3>
          <span className="text-xs text-slate-400 font-mono">
            Target: {settings.dailyTargetDefault} pts/day
          </span>
        </div>

        <div className="h-60 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barChartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="day" stroke="#64748b" tick={{ fontSize: 11 }} />
              <YAxis stroke="#64748b" tick={{ fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderColor: '#334155',
                  borderRadius: '12px',
                  fontSize: '12px'
                }}
                formatter={(val: number) => [`${val.toLocaleString()} pts`, 'Daily Points']}
                labelFormatter={(label, items) => {
                  const p = items[0]?.payload;
                  return `${label} (${p?.dateIST ? formatFriendlyDate(p.dateIST) : ''})`;
                }}
              />
              <Bar dataKey="points" radius={[4, 4, 0, 0]}>
                {barChartData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={entry.points >= settings.dailyTargetDefault ? '#10b981' : '#6366f1'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* CATEGORY & WEEKDAY DISTRIBUTION */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Category Breakdown */}
        <div className="glass-panel p-4 sm:p-5 rounded-2xl space-y-3">
          <h3 className="text-xs sm:text-sm font-bold text-white flex items-center gap-2">
            <PieIcon className="w-4 h-4 text-indigo-400" />
            Points by Category
          </h3>

          {categoryStats.length === 0 ? (
            <p className="text-xs text-slate-500 py-4 text-center">No categorized data yet.</p>
          ) : (
            <div className="space-y-2.5">
              {categoryStats.map((cat) => (
                <div key={cat.name} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-300">{cat.name}</span>
                    <span className="font-mono text-indigo-300">
                      {cat.points.toLocaleString()} pts ({cat.percent}%)
                    </span>
                  </div>
                  <div className="w-full bg-slate-800/80 h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-indigo-500 h-full rounded-full"
                      style={{ width: `${cat.percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Day-of-Week Performance */}
        <div className="glass-panel p-4 sm:p-5 rounded-2xl space-y-3">
          <h3 className="text-xs sm:text-sm font-bold text-white flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-cyan-400" />
            Day-of-Week Average Pace
          </h3>

          <div className="space-y-2.5">
            {weekdayStats.map((item) => (
              <div key={item.name} className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-400 w-10">{item.name}</span>
                <div className="flex-1 mx-3 bg-slate-800/80 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-cyan-500 h-full rounded-full"
                    style={{
                      width: `${Math.min(
                        100,
                        settings.dailyTargetDefault > 0 ? (item.avg / settings.dailyTargetDefault) * 100 : 0
                      )}%`
                    }}
                  />
                </div>
                <span className="font-mono font-bold text-slate-200 w-20 text-right">
                  {item.avg.toLocaleString()} pts
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ACHIEVEMENTS & BADGES */}
      <div className="glass-panel p-4 sm:p-6 rounded-2xl space-y-3">
        <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
          <Award className="w-4 h-4 text-amber-400" />
          Milestone Achievements ({achievements.filter((a) => a.unlocked).length} / {achievements.length} Unlocked)
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {achievements.map((ach) => (
            <div
              key={ach.id}
              className={`p-3 rounded-xl border transition-all ${
                ach.unlocked
                  ? 'bg-indigo-950/40 border-indigo-500/40 shadow-sm shadow-indigo-500/10'
                  : 'bg-slate-900/40 border-slate-800/40 opacity-40 grayscale'
              }`}
            >
              <div className="text-2xl mb-1">{ach.icon}</div>
              <h4 className="text-xs font-bold text-white truncate">{ach.title}</h4>
              <p className="text-[10px] text-slate-400 mt-0.5 leading-snug">{ach.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

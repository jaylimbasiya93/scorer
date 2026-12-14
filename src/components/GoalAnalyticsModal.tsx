import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine
} from 'recharts';
import {
  X,
  TrendingUp,
  BarChart3,
  Award,
  Calendar,
  PieChart as PieIcon,
  Target
} from 'lucide-react';
import { DayData, GoalPacingAnalytics } from '../types';
import { buildGoalCategoryBreakdown, buildGoalDailySeries } from '../utils/analytics';
import { formatFriendlyDate, getDateForDayNumber } from '../utils/istDate';

interface GoalAnalyticsModalProps {
  analytics: GoalPacingAnalytics | null;
  dayMap: Map<number, DayData>;
  currentDay: number;
  startDateIST: string;
  onClose: () => void;
}

export const GoalAnalyticsModal: React.FC<GoalAnalyticsModalProps> = ({
  analytics,
  dayMap,
  currentDay,
  startDateIST,
  onClose
}) => {
  const series = useMemo(() => {
    if (!analytics) return [];
    return buildGoalDailySeries(
      analytics.goal,
      dayMap,
      currentDay,
      startDateIST,
      analytics.currentDailyPace
    );
  }, [analytics, dayMap, currentDay, startDateIST]);

  const categories = useMemo(() => {
    if (!analytics) return [];
    return buildGoalCategoryBreakdown(analytics.goal, dayMap);
  }, [analytics, dayMap]);

  if (!analytics) return null;

  const { goal, totalPointsEarned, pointsRemaining, percentComplete, daysTotal, currentDailyPace, requiredDailyPace, status } = analytics;
  const goalStartDate = getDateForDayNumber(startDateIST, goal.startDay);
  const goalEndDate = getDateForDayNumber(startDateIST, goal.endDay);
  const baselineDailyPace = Math.round(goal.targetPoints / daysTotal);
  const isAchieved = status === 'achieved';

  const bestGoalDay = series.reduce(
    (best, d) => (d.dailyPoints > best.dailyPoints ? d : best),
    series[0] || { dayNumber: goal.startDay, dailyPoints: 0, shortDate: '' }
  );

  const activeDaysInGoal = series.filter((d) => d.dailyPoints > 0).length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl glass-panel rounded-2xl border border-slate-700/80 shadow-2xl max-h-[92vh] overflow-y-auto p-4 sm:p-6 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-3.5">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <Target className="w-5 h-5 text-emerald-400" />
              <h3 className="text-base sm:text-lg font-extrabold text-white">{goal.title}</h3>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${
                  isAchieved
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                    : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                }`}
              >
                {percentComplete}% Complete
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1 flex items-center gap-1.5 flex-wrap">
              <Calendar className="w-3.5 h-3.5 text-cyan-400" />
              <span>
                Days {goal.startDay} – {goal.endDay} ({daysTotal} Days)
              </span>
              <span className="text-slate-600">•</span>
              <span className="text-slate-300 font-medium">
                {formatFriendlyDate(goalStartDate)} – {formatFriendlyDate(goalEndDate)}
              </span>
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label="Close goal analytics"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Earned / Target</span>
            <span className="text-sm font-extrabold text-white font-mono">
              {totalPointsEarned.toLocaleString()}
            </span>
            <span className="text-[10px] text-slate-500 block">of {goal.targetPoints.toLocaleString()} pts</span>
          </div>

          <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Current vs Baseline</span>
            <span className="text-sm font-extrabold text-cyan-300 font-mono">
              {currentDailyPace.toLocaleString()} / d
            </span>
            <span className="text-[10px] text-slate-500 block">
              Plan: {baselineDailyPace.toLocaleString()} pts/d
            </span>
          </div>

          <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Best Day in Goal</span>
            <span className="text-sm font-extrabold text-emerald-400 font-mono">
              {bestGoalDay.dailyPoints.toLocaleString()} pts
            </span>
            <span className="text-[10px] text-slate-500 block">
              Day {bestGoalDay.dayNumber} ({bestGoalDay.shortDate})
            </span>
          </div>

          <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">
              {isAchieved ? 'Surplus' : 'Remaining'}
            </span>
            <span
              className={`text-sm font-extrabold font-mono ${
                isAchieved ? 'text-emerald-400' : 'text-amber-300'
              }`}
            >
              {isAchieved
                ? `+${(totalPointsEarned - goal.targetPoints).toLocaleString()}`
                : pointsRemaining.toLocaleString()}
            </span>
            <span className="text-[10px] text-slate-500 block">
              {activeDaysInGoal} active day{activeDaysInGoal === 1 ? '' : 's'} logged
            </span>
          </div>
        </div>

        {/* Chart 1: Cumulative Trajectory vs Ideal Target */}
        <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-xs sm:text-sm font-bold text-white flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              Cumulative Progress vs Ideal Target Curve
            </h4>
            <div className="flex items-center gap-3 text-[10px] text-slate-400">
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block" /> Actual
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-0.5 bg-indigo-400 inline-block" /> Ideal Path
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-0.5 bg-cyan-400 inline-block" /> Projected
              </span>
            </div>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={series} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="goalModalActualFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis
                  dataKey="label"
                  stroke="#64748b"
                  tick={{ fontSize: 10 }}
                  interval="preserveStartEnd"
                  minTickGap={18}
                />
                <YAxis stroke="#64748b" tick={{ fontSize: 10 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '12px',
                    fontSize: '12px'
                  }}
                  labelFormatter={(_, items) => {
                    const p = items?.[0]?.payload;
                    return p ? `Day ${p.dayNumber} • ${p.friendlyDate}` : '';
                  }}
                  formatter={(val: number, name: string) => [
                    `${Number(val).toLocaleString()} pts`,
                    name === 'actualCumulative'
                      ? 'Actual Total'
                      : name === 'idealCumulative'
                      ? 'Ideal Target'
                      : 'Projected'
                  ]}
                />
                <ReferenceLine
                  y={goal.targetPoints}
                  stroke="#34d399"
                  strokeDasharray="4 4"
                  label={{
                    value: `Target: ${goal.targetPoints.toLocaleString()}`,
                    position: 'insideTopLeft',
                    fill: '#6ee7b7',
                    fontSize: 10
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="idealCumulative"
                  stroke="#818cf8"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="projectedCumulative"
                  stroke="#22d3ee"
                  strokeWidth={2}
                  strokeDasharray="3 3"
                  dot={false}
                  connectNulls
                />
                <Area
                  type="monotone"
                  dataKey="actualCumulative"
                  stroke="#10b981"
                  strokeWidth={2.5}
                  fill="url(#goalModalActualFill)"
                  dot={series.length <= 20 ? { r: 3, fill: '#10b981' } : false}
                  connectNulls={false}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Daily Points Breakdown */}
        <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-xs sm:text-sm font-bold text-white flex items-center gap-1.5">
              <BarChart3 className="w-4 h-4 text-amber-400" />
              Daily Score Breakdown (Goal Window)
            </h4>
            <span className="text-[11px] text-slate-400 font-mono">
              Target Pace: {(isAchieved ? baselineDailyPace : requiredDailyPace || baselineDailyPace).toLocaleString()} pts/d
            </span>
          </div>

          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={series} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis
                  dataKey="label"
                  stroke="#64748b"
                  tick={{ fontSize: 10 }}
                  interval="preserveStartEnd"
                  minTickGap={18}
                />
                <YAxis stroke="#64748b" tick={{ fontSize: 10 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '12px',
                    fontSize: '12px'
                  }}
                  labelFormatter={(_, items) => {
                    const p = items?.[0]?.payload;
                    return p ? `Day ${p.dayNumber} • ${p.friendlyDate}` : '';
                  }}
                  formatter={(val: number) => [`${Number(val).toLocaleString()} pts`, 'Daily Points']}
                />
                <ReferenceLine
                  y={baselineDailyPace}
                  stroke="#f59e0b"
                  strokeDasharray="4 4"
                />
                <Bar dataKey="dailyPoints" radius={[4, 4, 0, 0]}>
                  {series.map((entry, idx) => {
                    let fill = '#334155';
                    if (entry.dailyPoints >= baselineDailyPace) {
                      fill = '#10b981';
                    } else if (entry.dailyPoints > 0) {
                      fill = '#facc15';
                    } else if (entry.isPastOrToday) {
                      fill = '#475569';
                    }
                    return <Cell key={`goal-bar-${idx}`} fill={fill} />;
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Breakdown & Day Table */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-2.5">
            <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
              <PieIcon className="w-4 h-4 text-indigo-400" />
              Category Contribution
            </h4>
            {categories.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">
                No points logged inside this goal period yet.
              </p>
            ) : (
              <div className="space-y-2">
                {categories.map((cat) => (
                  <div key={cat.name} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-200 font-semibold">
                        {cat.name} ({cat.count})
                      </span>
                      <span className="font-mono text-emerald-300 font-bold">
                        {cat.points.toLocaleString()} pts ({cat.percent}%)
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-amber-400 to-emerald-400 rounded-full"
                        style={{ width: `${cat.percent}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-2">
            <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
              <Award className="w-4 h-4 text-emerald-400" />
              Day-by-Day Log ({series.length} Days)
            </h4>
            <div className="max-h-44 overflow-y-auto pr-1 space-y-1">
              {series.map((d) => (
                <div
                  key={d.dayNumber}
                  className={`flex items-center justify-between text-[11px] px-2.5 py-1.5 rounded-lg border ${
                    d.isToday
                      ? 'bg-cyan-950/40 border-cyan-500/40'
                      : 'bg-slate-950/50 border-slate-800/70'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-slate-200">Day {d.dayNumber}</span>
                    <span className="text-slate-400">{d.shortDate}</span>
                    {d.isToday && (
                      <span className="px-1.5 py-0.2 rounded bg-cyan-500/20 text-cyan-300 text-[9px] font-bold">
                        TODAY
                      </span>
                    )}
                  </div>
                  <span
                    className={`font-mono font-bold ${
                      d.dailyPoints >= baselineDailyPace
                        ? 'text-emerald-400'
                        : d.dailyPoints > 0
                        ? 'text-yellow-300'
                        : 'text-slate-500'
                    }`}
                  >
                    {d.dailyPoints.toLocaleString()} pts
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

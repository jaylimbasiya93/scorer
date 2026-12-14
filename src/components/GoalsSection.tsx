import React, { useMemo, useState } from 'react';
import {
  Target,
  Plus,
  Flame,
  TrendingUp,
  Award,
  AlertTriangle,
  Calendar,
  Trash2,
  CheckCircle2,
  BarChart3,
  Maximize2,
  ChevronDown,
  ChevronUp,
  Clock
} from 'lucide-react';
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
  Tooltip,
  ReferenceLine,
  CartesianGrid
} from 'recharts';
import { DayData, GoalPacingAnalytics } from '../types';
import { buildGoalDailySeries } from '../utils/analytics';
import { formatFriendlyDate, formatShortDate, getDateForDayNumber } from '../utils/istDate';
import { GoalAnalyticsModal } from './GoalAnalyticsModal';

interface GoalsSectionProps {
  goalAnalyticsList: GoalPacingAnalytics[];
  dayMap: Map<number, DayData>;
  currentDay: number;
  startDateIST: string;
  onOpenCreateModal: () => void;
  onDeleteGoal: (goalId: string) => void;
}

interface CardTheme {
  background: string;
  borderColor: string;
  boxShadow: string;
  progressGradient: string;
  accentTextClass: string;
  phaseLabel: string;
}

/**
 * Computes entire-card theme colors:
 * - Achieved (100%+): Rich Emerald Green
 * - Not Started (0 pts & future): Slate/Indigo Upcoming
 * - Active (0% -> 99%): Smooth Yellow -> Lime -> Green progression based on goal points / target points
 */
function getGoalCardTheme(
  totalPointsEarned: number,
  targetPoints: number,
  status: GoalPacingAnalytics['status']
): CardTheme {
  const ratio = targetPoints > 0 ? Math.min(1, Math.max(0, totalPointsEarned / targetPoints)) : 0;

  if (status === 'achieved' || ratio >= 1) {
    return {
      background:
        'linear-gradient(145deg, rgba(6, 95, 70, 0.94) 0%, rgba(16, 185, 129, 0.45) 55%, rgba(4, 120, 87, 0.92) 100%)',
      borderColor: 'rgba(52, 211, 153, 0.72)',
      boxShadow: '0 10px 30px -8px rgba(16, 185, 129, 0.42)',
      progressGradient: 'linear-gradient(90deg, #34d399 0%, #10b981 100%)',
      accentTextClass: 'text-emerald-200',
      phaseLabel: 'Achieved'
    };
  }

  if (status === 'not_started' && ratio === 0) {
    return {
      background:
        'linear-gradient(145deg, rgba(30, 41, 59, 0.88) 0%, rgba(15, 23, 42, 0.94) 100%)',
      borderColor: 'rgba(99, 102, 241, 0.35)',
      boxShadow: '0 8px 24px -8px rgba(15, 23, 42, 0.6)',
      progressGradient: 'linear-gradient(90deg, #818cf8 0%, #38bdf8 100%)',
      accentTextClass: 'text-indigo-200',
      phaseLabel: 'Upcoming'
    };
  }

  // Active goal: starts at warm Yellow (46deg) and shifts smoothly toward Green (142deg) as ratio -> 1
  const hue = Math.round(46 + Math.pow(ratio, 1.05) * 96);
  const satTop = Math.round(86 - ratio * 6);
  const lightTop = Math.round(27 - ratio * 3);
  const lightBottom = Math.round(15 - ratio * 1);

  let phaseLabel = 'Starting';
  if (ratio >= 0.85) phaseLabel = 'Nearly There';
  else if (ratio >= 0.6) phaseLabel = 'Closing In';
  else if (ratio >= 0.25) phaseLabel = 'Building Pace';

  return {
    background: `linear-gradient(145deg, hsla(${hue}, ${satTop}%, ${lightTop}%, 0.92) 0%, hsla(${
      hue + 4
    }, ${satTop - 8}%, ${lightBottom}%, 0.95) 100%)`,
    borderColor: `hsla(${hue}, 92%, 55%, 0.55)`,
    boxShadow: `0 8px 26px -8px hsla(${hue}, 88%, 45%, 0.3)`,
    progressGradient: `linear-gradient(90deg, hsl(${hue}, 94%, 54%) 0%, hsl(${Math.min(
      148,
      hue + 22
    )}, 86%, 50%) 100%)`,
    accentTextClass: ratio >= 0.75 ? 'text-emerald-200' : 'text-yellow-200',
    phaseLabel
  };
}

interface GoalCardChartProps {
  analytics: GoalPacingAnalytics;
  dayMap: Map<number, DayData>;
  currentDay: number;
  startDateIST: string;
  onOpenFullAnalytics: () => void;
}

const GoalCardChart: React.FC<GoalCardChartProps> = ({
  analytics,
  dayMap,
  currentDay,
  startDateIST,
  onOpenFullAnalytics
}) => {
  const [chartType, setChartType] = useState<'cumulative' | 'daily'>('cumulative');
  const [isExpanded, setIsExpanded] = useState(true);

  const series = useMemo(
    () =>
      buildGoalDailySeries(
        analytics.goal,
        dayMap,
        currentDay,
        startDateIST,
        analytics.currentDailyPace
      ),
    [analytics.goal, analytics.currentDailyPace, dayMap, currentDay, startDateIST]
  );

  const baselineDailyPace = Math.round(analytics.goal.targetPoints / analytics.daysTotal);
  const isAchieved = analytics.status === 'achieved';
  const gradId = `goalGrad-${analytics.goal.id.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  return (
    <div className="mt-3 rounded-xl bg-slate-950/50 border border-white/10 p-2.5 sm:p-3">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <button
          type="button"
          onClick={() => setIsExpanded((prev) => !prev)}
          className="flex items-center gap-1.5 text-[11px] font-bold text-slate-200 hover:text-white transition-colors"
        >
          <BarChart3 className="w-3.5 h-3.5 text-cyan-300" />
          <span>Goal Analytics</span>
          {isExpanded ? (
            <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          )}
        </button>

        <div className="flex items-center gap-1.5">
          {isExpanded && (
            <div className="flex items-center bg-slate-900/90 rounded-lg p-0.5 border border-white/10">
              <button
                type="button"
                onClick={() => setChartType('cumulative')}
                className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition-colors ${
                  chartType === 'cumulative'
                    ? 'bg-white/15 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Curve
              </button>
              <button
                type="button"
                onClick={() => setChartType('daily')}
                className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition-colors ${
                  chartType === 'daily'
                    ? 'bg-white/15 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Daily
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onOpenFullAnalytics}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-bold text-white border border-white/10 transition-colors"
            title="Open detailed graphical analytics"
          >
            <Maximize2 className="w-3 h-3" />
            <span>Details</span>
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className="h-36 w-full mt-2.5">
          <ResponsiveContainer width="100%" height="100%">
            {chartType === 'cumulative' ? (
              <ComposedChart data={series} margin={{ top: 6, right: 6, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="5%"
                      stopColor={isAchieved ? '#34d399' : '#facc15'}
                      stopOpacity={0.38}
                    />
                    <stop
                      offset="95%"
                      stopColor={isAchieved ? '#34d399' : '#facc15'}
                      stopOpacity={0.02}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                <XAxis
                  dataKey="label"
                  stroke="#94a3b8"
                  tick={{ fontSize: 10 }}
                  interval="preserveStartEnd"
                  minTickGap={16}
                />
                <YAxis stroke="#94a3b8" tick={{ fontSize: 10 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '10px',
                    fontSize: '11px'
                  }}
                  labelFormatter={(_, items) => {
                    const p = items?.[0]?.payload;
                    return p ? `Day ${p.dayNumber} • ${p.friendlyDate}` : '';
                  }}
                  formatter={(val: number, name: string) => [
                    `${Number(val).toLocaleString()} pts`,
                    name === 'actualCumulative'
                      ? 'Actual'
                      : name === 'idealCumulative'
                      ? 'Ideal Target'
                      : 'Projected'
                  ]}
                />
                <ReferenceLine
                  y={analytics.goal.targetPoints}
                  stroke="rgba(52, 211, 153, 0.55)"
                  strokeDasharray="3 3"
                />
                <Line
                  type="monotone"
                  dataKey="idealCumulative"
                  stroke="#94a3b8"
                  strokeWidth={1.5}
                  strokeDasharray="4 4"
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="projectedCumulative"
                  stroke="#38bdf8"
                  strokeWidth={1.75}
                  strokeDasharray="3 3"
                  dot={false}
                  connectNulls
                />
                <Area
                  type="monotone"
                  dataKey="actualCumulative"
                  stroke={isAchieved ? '#34d399' : '#fde047'}
                  strokeWidth={2.2}
                  fill={`url(#${gradId})`}
                  dot={series.length <= 15 ? { r: 2.5 } : false}
                  connectNulls={false}
                />
              </ComposedChart>
            ) : (
              <BarChart data={series} margin={{ top: 6, right: 6, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                <XAxis
                  dataKey="label"
                  stroke="#94a3b8"
                  tick={{ fontSize: 10 }}
                  interval="preserveStartEnd"
                  minTickGap={16}
                />
                <YAxis stroke="#94a3b8" tick={{ fontSize: 10 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '10px',
                    fontSize: '11px'
                  }}
                  labelFormatter={(_, items) => {
                    const p = items?.[0]?.payload;
                    return p ? `Day ${p.dayNumber} • ${p.friendlyDate}` : '';
                  }}
                  formatter={(val: number) => [`${Number(val).toLocaleString()} pts`, 'Daily Score']}
                />
                <ReferenceLine y={baselineDailyPace} stroke="#f59e0b" strokeDasharray="3 3" />
                <Bar dataKey="dailyPoints" radius={[3, 3, 0, 0]}>
                  {series.map((entry, idx) => {
                    let fill = '#334155';
                    if (entry.dailyPoints >= baselineDailyPace) fill = '#10b981';
                    else if (entry.dailyPoints > 0) fill = '#facc15';
                    else if (entry.isPastOrToday) fill = '#475569';
                    return <Cell key={`mini-bar-${idx}`} fill={fill} />;
                  })}
                </Bar>
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export const GoalsSection: React.FC<GoalsSectionProps> = ({
  goalAnalyticsList,
  dayMap,
  currentDay,
  startDateIST,
  onOpenCreateModal,
  onDeleteGoal
}) => {
  const [goalPendingDelete, setGoalPendingDelete] = useState<GoalPacingAnalytics | null>(null);
  const [selectedGoalForAnalytics, setSelectedGoalForAnalytics] =
    useState<GoalPacingAnalytics | null>(null);

  const handleConfirmDelete = () => {
    if (!goalPendingDelete) return;
    onDeleteGoal(goalPendingDelete.goal.id);
    setGoalPendingDelete(null);
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header with Create Action */}
      <div className="glass-panel p-4 sm:p-5 rounded-2xl flex items-center justify-between gap-3">
        <div>
          <h2 className="text-base sm:text-lg font-extrabold text-white flex items-center gap-2">
            <Target className="w-5 h-5 text-indigo-400" />
            Sprint Goals & Pace Engine
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time pace tracking, color-coded progress & goal-specific graphical analytics
          </p>
        </div>

        <button
          onClick={onOpenCreateModal}
          className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 text-white text-xs font-bold shadow-md shadow-indigo-600/30 flex items-center gap-1.5 active:scale-95 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">New Goal</span>
          <span className="sm:hidden">Goal</span>
        </button>
      </div>

      {/* Goal Cards Grid */}
      {goalAnalyticsList.length === 0 ? (
        <div className="glass-panel p-8 rounded-2xl text-center space-y-3">
          <div className="w-12 h-12 mx-auto rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-400">
            <Target className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-white">No active goals configured</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Create your first milestone sprint, like 10 Days &rarr; 5,000 Points, to unlock automatic pace calculations!
          </p>
          <button
            onClick={onOpenCreateModal}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold"
          >
            Create 10-Day 5K Sprint Goal
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {goalAnalyticsList.map((item) => {
            const {
              goal,
              totalPointsEarned,
              pointsRemaining,
              percentComplete,
              daysRemaining,
              currentDailyPace,
              requiredDailyPace,
              projectedEndPoints,
              status,
              paceDifference,
              statusMessage
            } = item;

            const isAchieved = status === 'achieved';
            const isAhead = status === 'ahead';
            const isCritical = status === 'critical';
            const isBehind = status === 'behind';
            const isNotStarted = status === 'not_started';

            const goalStartDate = getDateForDayNumber(startDateIST, goal.startDay);
            const goalEndDate = getDateForDayNumber(startDateIST, goal.endDay);
            const theme = getGoalCardTheme(totalPointsEarned, goal.targetPoints, status);

            return (
              <div
                key={goal.id}
                className="p-4 sm:p-5 rounded-2xl relative overflow-hidden border backdrop-blur-xl transition-all duration-500"
                style={{
                  background: theme.background,
                  borderColor: theme.borderColor,
                  boxShadow: theme.boxShadow
                }}
              >
                {/* Top: Title, Day Range & Dates */}
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full flex-shrink-0 ring-2 ring-white/20"
                        style={{ backgroundColor: isAchieved ? '#34d399' : goal.color || '#facc15' }}
                      />
                      <h3 className="text-sm sm:text-base font-bold text-white truncate">
                        {goal.title}
                      </h3>
                    </div>

                    <div className="mt-1 space-y-0.5">
                      <p className="text-xs text-slate-200/90 font-medium">
                        Days {goal.startDay} – {goal.endDay} ({item.daysTotal} Day{item.daysTotal > 1 ? 's' : ''})
                      </p>
                      <p className="text-[11px] text-slate-200/75 flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-white/70 flex-shrink-0" />
                        <span>
                          {formatShortDate(goalStartDate)} – {formatShortDate(goalEndDate)}
                        </span>
                      </p>
                    </div>
                  </div>

                  {/* Status Badge */}
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    {isAchieved ? (
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-emerald-400/25 text-emerald-100 border border-emerald-300/50 flex items-center gap-1">
                        <Award className="w-3.5 h-3.5" /> ACHIEVED
                      </span>
                    ) : isNotStarted ? (
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-indigo-500/25 text-indigo-200 border border-indigo-400/40 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" /> UPCOMING
                      </span>
                    ) : isAhead ? (
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-black/30 text-emerald-200 border border-emerald-300/40 flex items-center gap-1">
                        <Flame className="w-3.5 h-3.5 text-emerald-300" /> AHEAD
                      </span>
                    ) : isCritical ? (
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-rose-500/30 text-rose-100 border border-rose-400/50 flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5 text-rose-200" /> CRITICAL
                      </span>
                    ) : isBehind ? (
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-black/30 text-amber-200 border border-amber-300/40 flex items-center gap-1">
                        BEHIND PACE
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-black/30 text-yellow-100 border border-yellow-300/40 flex items-center gap-1">
                        ON TRACK
                      </span>
                    )}
                  </div>
                </div>

                {/* Progress bar */}
                <div className="mt-4">
                  <div className="flex justify-between items-center text-xs font-semibold mb-1">
                    <span className="text-white/95 font-mono">
                      {totalPointsEarned.toLocaleString()} / {goal.targetPoints.toLocaleString()} pts
                    </span>
                    <span className={`font-bold ${theme.accentTextClass}`}>
                      {percentComplete}% • {theme.phaseLabel}
                    </span>
                  </div>
                  <div className="w-full bg-black/35 h-2.5 rounded-full overflow-hidden border border-white/10">
                    <div
                      className="h-full transition-all duration-500 rounded-full"
                      style={{
                        width: `${percentComplete}%`,
                        background: theme.progressGradient
                      }}
                    />
                  </div>
                </div>

                {/* PACE & ANALYTICS METRICS GRID */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-4 pt-3 border-t border-white/15 text-center">
                  <div className="bg-slate-950/45 p-2 rounded-xl border border-white/10">
                    <span className="text-[10px] uppercase font-bold text-slate-300/80 block">
                      Current Pace
                    </span>
                    <span className="text-sm font-extrabold text-white font-mono">
                      {currentDailyPace.toLocaleString()}
                    </span>
                    <span className="text-[10px] text-slate-300/70 block">pts / day</span>
                  </div>

                  <div className="bg-slate-950/45 p-2 rounded-xl border border-white/10">
                    <span className="text-[10px] uppercase font-bold text-slate-300/80 block">
                      Required Pace
                    </span>
                    <span
                      className={`text-sm font-extrabold font-mono ${
                        isAchieved
                          ? 'text-emerald-300'
                          : paceDifference >= 0
                          ? 'text-cyan-300'
                          : 'text-amber-300'
                      }`}
                    >
                      {isAchieved ? '0' : requiredDailyPace.toLocaleString()}
                    </span>
                    <span className="text-[10px] text-slate-300/70 block">pts / day needed</span>
                  </div>

                  <div className="bg-slate-950/45 p-2 rounded-xl border border-white/10">
                    <span className="text-[10px] uppercase font-bold text-slate-300/80 block">
                      Days Left
                    </span>
                    <span className="text-sm font-extrabold text-white font-mono">
                      {daysRemaining}
                    </span>
                    <span className="text-[10px] text-slate-300/70 block">
                      of {item.daysTotal} days
                    </span>
                  </div>

                  <div className="bg-slate-950/45 p-2 rounded-xl border border-white/10">
                    <span className="text-[10px] uppercase font-bold text-slate-300/80 block">
                      Projected
                    </span>
                    <span
                      className={`text-sm font-extrabold font-mono ${
                        projectedEndPoints >= goal.targetPoints ? 'text-emerald-300' : 'text-rose-300'
                      }`}
                    >
                      {projectedEndPoints.toLocaleString()}
                    </span>
                    <span className="text-[10px] text-slate-300/70 block">pts at this pace</span>
                  </div>
                </div>

                {/* Goal-Specific Graphical Analytics */}
                <GoalCardChart
                  analytics={item}
                  dayMap={dayMap}
                  currentDay={currentDay}
                  startDateIST={startDateIST}
                  onOpenFullAnalytics={() => setSelectedGoalForAnalytics(item)}
                />

                {/* AI / Coach Status Callout */}
                <div className="mt-3 p-2.5 rounded-xl text-xs flex items-center gap-2 bg-slate-950/45 text-white/90 border border-white/10">
                  <TrendingUp className="w-4 h-4 flex-shrink-0 text-white/80" />
                  <p className="font-medium text-[11px] leading-tight">{statusMessage}</p>
                </div>

                {/* Goal footer actions */}
                <div className="mt-3 flex items-center justify-between gap-2 text-[11px] text-white/75 pt-2.5 border-t border-white/15">
                  <span>
                    {isAchieved
                      ? `Completed: ${totalPointsEarned.toLocaleString()} pts earned`
                      : `Remaining: ${pointsRemaining.toLocaleString()} pts across ${daysRemaining} days`}
                  </span>

                  {isAchieved ? (
                    <span className="inline-flex items-center gap-1 text-emerald-100 font-bold">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
                      Achieved &amp; Locked
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setGoalPendingDelete(item)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-black/25 hover:bg-rose-500/25 text-slate-200 hover:text-rose-200 border border-white/10 hover:border-rose-400/40 transition-colors font-semibold"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete Goal
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Delete Goal Confirmation Modal */}
      {goalPendingDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in"
          onClick={() => setGoalPendingDelete(null)}
        >
          <div
            className="w-full max-w-md glass-panel p-5 rounded-2xl border border-rose-500/40 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-rose-500/20 text-rose-400 border border-rose-500/30 flex-shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-white">Delete Goal?</h3>
                <p className="text-xs text-slate-300 mt-1">
                  Are you sure you want to delete{' '}
                  <span className="font-bold text-white">&ldquo;{goalPendingDelete.goal.title}&rdquo;</span>?
                  Your logged daily points will remain untouched, but this goal target will be removed.
                </p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-400">Window:</span>
                <span className="text-slate-200 font-medium">
                  Days {goalPendingDelete.goal.startDay} – {goalPendingDelete.goal.endDay} (
                  {formatFriendlyDate(
                    getDateForDayNumber(startDateIST, goalPendingDelete.goal.startDay)
                  )}{' '}
                  –{' '}
                  {formatFriendlyDate(
                    getDateForDayNumber(startDateIST, goalPendingDelete.goal.endDay)
                  )}
                  )
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Progress:</span>
                <span className="font-mono text-amber-300 font-bold">
                  {goalPendingDelete.totalPointsEarned.toLocaleString()} /{' '}
                  {goalPendingDelete.goal.targetPoints.toLocaleString()} pts (
                  {goalPendingDelete.percentComplete}%)
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setGoalPendingDelete(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-600/25 transition-colors flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Yes, Delete Goal
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Detailed Goal Graphical Analytics Modal */}
      <GoalAnalyticsModal
        analytics={selectedGoalForAnalytics}
        dayMap={dayMap}
        currentDay={currentDay}
        startDateIST={startDateIST}
        onClose={() => setSelectedGoalForAnalytics(null)}
      />
    </div>
  );
};

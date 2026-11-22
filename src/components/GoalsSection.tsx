import React from 'react';
import { Target, Plus, Flame, TrendingUp, Award, AlertTriangle } from 'lucide-react';
import { GoalPacingAnalytics } from '../types';

interface GoalsSectionProps {
  goalAnalyticsList: GoalPacingAnalytics[];
  onOpenCreateModal: () => void;
  onDeleteGoal: (goalId: string) => void;
}

export const GoalsSection: React.FC<GoalsSectionProps> = ({
  goalAnalyticsList,
  onOpenCreateModal,
  onDeleteGoal
}) => {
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
            Real-time pace tracking, remaining day requirements & finish predictions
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
            const { goal, totalPointsEarned, pointsRemaining, percentComplete, daysRemaining, currentDailyPace, requiredDailyPace, projectedEndPoints, status, paceDifference, statusMessage } = item;

            const isAchieved = status === 'achieved';
            const isAhead = status === 'ahead';
            const isCritical = status === 'critical';
            const isBehind = status === 'behind';

            return (
              <div
                key={goal.id}
                className={`glass-panel p-4 sm:p-5 rounded-2xl relative overflow-hidden border transition-all ${
                  isAchieved
                    ? 'border-emerald-500/50 glow-emerald'
                    : isCritical
                    ? 'border-rose-500/40'
                    : isAhead
                    ? 'border-cyan-500/40 glow-indigo'
                    : 'border-slate-800 hover:border-slate-700'
                }`}
              >
                {/* Top: Title & Day Range */}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: goal.color || '#6366f1' }} />
                      <h3 className="text-sm sm:text-base font-bold text-white truncate">
                        {goal.title}
                      </h3>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Days {goal.startDay} - {goal.endDay} ({item.daysTotal} Days Total)
                    </p>
                  </div>

                  {/* Status Badge */}
                  <div className="flex items-center gap-1.5">
                    {isAchieved ? (
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
                        <Award className="w-3.5 h-3.5" /> ACHIEVED
                      </span>
                    ) : isAhead ? (
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 flex items-center gap-1">
                        <Flame className="w-3.5 h-3.5 text-cyan-400" /> AHEAD
                      </span>
                    ) : isCritical ? (
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-rose-500/20 text-rose-300 border border-rose-500/40 flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5 text-rose-400" /> CRITICAL
                      </span>
                    ) : isBehind ? (
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center gap-1">
                        BEHIND PACE
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 flex items-center gap-1">
                        ON TRACK
                      </span>
                    )}
                  </div>
                </div>

                {/* Progress bar */}
                <div className="mt-4">
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span className="text-slate-300 font-mono">
                      {totalPointsEarned.toLocaleString()} / {goal.targetPoints.toLocaleString()} pts
                    </span>
                    <span className="text-indigo-300 font-bold">{percentComplete}%</span>
                  </div>
                  <div className="w-full bg-slate-800/80 h-2.5 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-500 ${
                        isAchieved
                          ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                          : 'bg-gradient-to-r from-indigo-500 via-cyan-400 to-emerald-400'
                      }`}
                      style={{ width: `${percentComplete}%` }}
                    />
                  </div>
                </div>

                {/* PACE & ANALYTICS METRICS GRID */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-4 pt-3 border-t border-slate-800/80 text-center">
                  {/* Metric 1: Current Pace */}
                  <div className="bg-slate-900/60 p-2 rounded-xl border border-slate-800/60">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">
                      Current Pace
                    </span>
                    <span className="text-sm font-extrabold text-white font-mono">
                      {currentDailyPace.toLocaleString()}
                    </span>
                    <span className="text-[10px] text-slate-500 block">pts / day</span>
                  </div>

                  {/* Metric 2: Required Pace */}
                  <div className="bg-slate-900/60 p-2 rounded-xl border border-slate-800/60">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">
                      Required Pace
                    </span>
                    <span
                      className={`text-sm font-extrabold font-mono ${
                        isAchieved
                          ? 'text-emerald-400'
                          : paceDifference >= 0
                          ? 'text-cyan-400'
                          : 'text-amber-400'
                      }`}
                    >
                      {isAchieved ? '0' : requiredDailyPace.toLocaleString()}
                    </span>
                    <span className="text-[10px] text-slate-500 block">pts / day needed</span>
                  </div>

                  {/* Metric 3: Days Left */}
                  <div className="bg-slate-900/60 p-2 rounded-xl border border-slate-800/60">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">
                      Days Left
                    </span>
                    <span className="text-sm font-extrabold text-white font-mono">
                      {daysRemaining}
                    </span>
                    <span className="text-[10px] text-slate-500 block">of {item.daysTotal} days</span>
                  </div>

                  {/* Metric 4: Projected Total */}
                  <div className="bg-slate-900/60 p-2 rounded-xl border border-slate-800/60">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">
                      Projected
                    </span>
                    <span
                      className={`text-sm font-extrabold font-mono ${
                        projectedEndPoints >= goal.targetPoints ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {projectedEndPoints.toLocaleString()}
                    </span>
                    <span className="text-[10px] text-slate-500 block">pts at this pace</span>
                  </div>
                </div>

                {/* AI / Coach Status Callout */}
                <div
                  className={`mt-3 p-2.5 rounded-xl text-xs flex items-center gap-2 ${
                    isAchieved
                      ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/30'
                      : isAhead
                      ? 'bg-cyan-500/10 text-cyan-300 border border-cyan-500/30'
                      : isCritical
                      ? 'bg-rose-500/10 text-rose-300 border border-rose-500/30'
                      : 'bg-indigo-500/10 text-indigo-300 border border-indigo-500/30'
                  }`}
                >
                  <TrendingUp className="w-4 h-4 flex-shrink-0" />
                  <p className="font-medium text-[11px] leading-tight">{statusMessage}</p>
                </div>

                {/* Goal footer actions */}
                <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-800/40">
                  <span>
                    Remaining: {pointsRemaining.toLocaleString()} pts across {daysRemaining} days
                  </span>
                  <button
                    onClick={() => onDeleteGoal(goal.id)}
                    className="text-slate-500 hover:text-rose-400 transition-colors"
                  >
                    Delete Goal
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

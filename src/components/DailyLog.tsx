import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { Plus, Trash2, CheckCircle2, ChevronLeft, ChevronRight, Zap, Target, Edit3 } from 'lucide-react';
import { PointEntry } from '../types';
import { getDateForDayNumber, formatFriendlyDate } from '../utils/istDate';

interface DailyLogProps {
  currentChallengeDay: number;
  totalDays: number;
  startDateIST: string;
  entries: PointEntry[];
  dailyTargetDefault: number;
  onAddEntry: (entry: Omit<PointEntry, 'id' | 'timestamp'>) => void;
  onDeleteEntry: (id: string) => void;
}

const QUICK_AMOUNTS = [50, 100, 250, 500, 1000];
const CATEGORIES = [
  { name: 'Milestone', icon: '🎯', desc: 'Core Milestone Progress', color: 'from-indigo-600 to-cyan-500' },
  { name: 'Bonus', icon: '⭐', desc: 'Extra Bonus Score', color: 'from-amber-500 to-rose-500' }
];

export const DailyLog: React.FC<DailyLogProps> = ({
  currentChallengeDay,
  totalDays,
  startDateIST,
  entries,
  dailyTargetDefault,
  onAddEntry,
  onDeleteEntry
}) => {
  // Selected day to view/add points (defaults to current challenge day, can navigate)
  const [selectedDay, setSelectedDay] = useState(currentChallengeDay);
  const [customPoints, setCustomPoints] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Milestone');
  const [note, setNote] = useState('');
  const [successAnimation, setSuccessAnimation] = useState(false);

  // Filter entries for the selected day
  const dayEntries = entries.filter((e) => e.dayNumber === selectedDay);
  const dayTotalPoints = dayEntries.reduce((sum, e) => sum + e.points, 0);
  const selectedDateIST = getDateForDayNumber(startDateIST, selectedDay);
  const isToday = selectedDay === currentChallengeDay;

  const triggerCelebration = () => {
    confetti({
      particleCount: 40,
      spread: 60,
      origin: { y: 0.7 },
      colors: ['#6366f1', '#10b981', '#f59e0b', '#ec4899']
    });
    setSuccessAnimation(true);
    setTimeout(() => setSuccessAnimation(false), 1200);
  };

  const handleQuickAdd = (pts: number) => {
    onAddEntry({
      dayNumber: selectedDay,
      dateIST: selectedDateIST,
      points: pts,
      category: selectedCategory,
      note: note.trim() || undefined
    });
    setNote('');
    triggerCelebration();
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const pts = parseInt(customPoints, 10);
    if (!pts || isNaN(pts) || pts <= 0) return;

    onAddEntry({
      dayNumber: selectedDay,
      dateIST: selectedDateIST,
      points: pts,
      category: selectedCategory,
      note: note.trim() || undefined
    });

    setCustomPoints('');
    setNote('');
    triggerCelebration();
  };

  const dayTargetPct = Math.min(200, Math.round((dayTotalPoints / dailyTargetDefault) * 100));

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Day Selector Header & Backfill Navigator */}
      <div className="glass-panel p-3.5 sm:p-5 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center justify-between w-full sm:w-auto gap-2">
          <button
            onClick={() => setSelectedDay((prev) => Math.max(1, prev - 1))}
            disabled={selectedDay <= 1}
            className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 disabled:opacity-30 disabled:cursor-not-allowed border border-slate-700/60 text-slate-200 transition-all active:scale-95"
            title="Previous Day"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="text-center px-2">
            <div className="flex items-center justify-center gap-2">
              <span className="text-base sm:text-lg font-extrabold text-white">
                Day {selectedDay} of {totalDays}
              </span>
              {isToday ? (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                  TODAY
                </span>
              ) : selectedDay < currentChallengeDay ? (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-700/60 text-slate-300 border border-slate-600/50">
                  Past / Backfill
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-indigo-500/20 text-indigo-300 border border-indigo-500/40">
                  Upcoming
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-0.5 font-medium">
              {formatFriendlyDate(selectedDateIST)} • IST Day
            </p>
          </div>

          <button
            onClick={() => setSelectedDay((prev) => Math.min(totalDays, prev + 1))}
            disabled={selectedDay >= totalDays}
            className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 disabled:opacity-30 disabled:cursor-not-allowed border border-slate-700/60 text-slate-200 transition-all active:scale-95"
            title="Next Day"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Quick jump to Today button */}
        {!isToday && (
          <button
            onClick={() => setSelectedDay(currentChallengeDay)}
            className="w-full sm:w-auto px-3.5 py-1.5 text-xs font-semibold rounded-xl bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-300 border border-indigo-500/40 transition-colors"
          >
            Jump to Today (Day {currentChallengeDay})
          </button>
        )}
      </div>

      {/* Day Progress & Score Summary Card */}
      <div className="glass-panel p-4 sm:p-6 rounded-2xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              Day {selectedDay} Score Total
            </span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                {dayTotalPoints.toLocaleString()}
              </span>
              <span className="text-sm font-semibold text-slate-400">
                / {dailyTargetDefault.toLocaleString()} pts target
              </span>
            </div>
          </div>

          {/* Target meter */}
          <div className="sm:text-right">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-slate-800/90 border border-slate-700/60">
              <Target className="w-3.5 h-3.5 text-indigo-400" />
              <span className={dayTotalPoints >= dailyTargetDefault ? 'text-emerald-400' : 'text-slate-300'}>
                {dayTargetPct}% Target Reached
              </span>
            </div>
            {dayTotalPoints >= dailyTargetDefault && (
              <p className="text-[11px] text-emerald-400 font-medium mt-1 flex items-center sm:justify-end gap-1">
                <CheckCircle2 className="w-3 h-3" /> Daily target crushed!
              </p>
            )}
          </div>
        </div>

        {/* Visual Target Bar */}
        <div className="w-full bg-slate-800/70 h-2 rounded-full mt-4 overflow-hidden">
          <div
            className={`h-full transition-all duration-500 ${
              dayTotalPoints >= dailyTargetDefault
                ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                : 'bg-gradient-to-r from-indigo-500 to-cyan-400'
            }`}
            style={{ width: `${Math.min(100, dayTargetPct)}%` }}
          />
        </div>
      </div>

      {/* QUICK ADD SECTION - FIRST PRIORITY MOBILE FRIENDLY */}
      <div className="glass-panel p-4 sm:p-6 rounded-2xl space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-indigo-400 animate-ping" />
            Quick Add Daily Points
          </h2>
          <span className="text-xs text-slate-400">1-Tap Log</span>
        </div>

        {/* Quick Amount Buttons */}
        <div className="grid grid-cols-5 gap-2 sm:gap-3">
          {QUICK_AMOUNTS.map((amt) => (
            <button
              key={amt}
              onClick={() => handleQuickAdd(amt)}
              className="py-3 px-1 rounded-xl bg-gradient-to-b from-slate-800/90 to-slate-900/90 hover:from-indigo-600/30 hover:to-indigo-900/40 border border-slate-700/70 hover:border-indigo-500/60 text-slate-100 font-extrabold text-sm sm:text-base shadow-sm hover:shadow-indigo-500/20 active:scale-95 transition-all flex flex-col items-center justify-center group"
            >
              <span className="text-[10px] text-indigo-400 font-normal group-hover:text-indigo-300">+pts</span>
              <span>{amt}</span>
            </button>
          ))}
        </div>

        {/* Category Selector Chips (Milestone & Bonus) */}
        <div>
          <label className="block text-xs font-semibold text-slate-400 mb-2">
            Point Category (Default: Milestone):
          </label>
          <div className="grid grid-cols-2 gap-2.5">
            {CATEGORIES.map((cat) => {
              const isSelected = selectedCategory === cat.name;
              return (
                <button
                  key={cat.name}
                  type="button"
                  onClick={() => setSelectedCategory(cat.name)}
                  className={`p-3 rounded-xl text-xs font-semibold flex items-center justify-between border transition-all text-left ${
                    isSelected
                      ? 'bg-gradient-to-r from-indigo-900/40 to-slate-900 border-indigo-500 text-white shadow-md shadow-indigo-500/20'
                      : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-xl">{cat.icon}</span>
                    <div>
                      <p className="font-bold text-white text-xs">{cat.name}</p>
                      <p className="text-[10px] text-slate-400">{cat.desc}</p>
                    </div>
                  </div>
                  {isSelected && (
                    <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse flex-shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Custom Point Input & Form */}
        <form onSubmit={handleCustomSubmit} className="pt-2 border-t border-slate-800/60 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3">
            <div className="sm:col-span-1">
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Custom Points
              </label>
              <input
                type="number"
                min="1"
                step="1"
                placeholder="e.g. 350"
                value={customPoints}
                onChange={(e) => setCustomPoints(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-900/90 border border-slate-700/80 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl text-white font-mono text-sm placeholder-slate-500 outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Note / Activity (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. Completed module 4 & 5 review"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-900/90 border border-slate-700/80 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl text-white text-sm placeholder-slate-500 outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={!customPoints || parseInt(customPoints, 10) <= 0}
            className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold text-sm shadow-lg shadow-indigo-600/25 active:scale-98 transition-all flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Add Custom Points to Day {selectedDay}
          </button>
        </form>

        {successAnimation && (
          <div className="p-2 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold text-center animate-fade-in flex items-center justify-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" />
            Points successfully recorded!
          </div>
        )}
      </div>

      {/* TODAY'S / SELECTED DAY LOGGED ENTRIES LIST */}
      <div className="glass-panel p-4 sm:p-6 rounded-2xl space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
            <Edit3 className="w-4 h-4 text-indigo-400" />
            Entries for Day {selectedDay} ({dayEntries.length})
          </h3>
          <span className="text-xs font-mono text-indigo-300 font-bold">
            Total: {dayTotalPoints.toLocaleString()} pts
          </span>
        </div>

        {dayEntries.length === 0 ? (
          <div className="text-center py-8 px-4 rounded-xl border border-dashed border-slate-800 text-slate-500 text-xs">
            <p className="text-slate-400 font-medium">No points logged for Day {selectedDay} yet.</p>
            <p className="mt-1">Tap one of the quick +50, +100, +500 buttons above to record your score!</p>
          </div>
        ) : (
          <div className="space-y-2">
            {dayEntries.map((entry) => (
              <div
                key={entry.id}
                className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 hover:border-slate-700/80 transition-all"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-xs font-bold text-indigo-300 flex-shrink-0">
                    +{entry.points}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-200 truncate">
                      {entry.category}
                    </p>
                    {entry.note ? (
                      <p className="text-[11px] text-slate-400 truncate">{entry.note}</p>
                    ) : (
                      <p className="text-[11px] text-slate-500">
                        {new Date(entry.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    )}
                  </div>
                </div>

                <button
                  onClick={() => onDeleteEntry(entry.id)}
                  className="p-1.5 text-slate-500 hover:text-rose-400 rounded-lg hover:bg-rose-500/10 transition-colors ml-2"
                  title="Delete entry"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

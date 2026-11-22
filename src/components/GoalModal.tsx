import React, { useState, useEffect } from 'react';
import { X, Target, Sparkles, Calendar, Clock } from 'lucide-react';
import { Goal } from '../types';
import { calculateChallengeDay, getDateForDayNumber, formatFriendlyDate } from '../utils/istDate';

interface GoalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (goal: Omit<Goal, 'id' | 'createdAt'>) => void;
  currentDay: number;
  totalDays: number;
  startDateIST: string;
}

const PRESET_GOALS = [
  { title: '10-Day 5K Milestone Goal', target: 5000, days: 10, color: '#6366f1', category: 'Milestone' },
  { title: '14-Day 10K Sprint', target: 10000, days: 14, color: '#06b6d4', category: 'Milestone' },
  { title: '30-Day 20K Milestone', target: 20000, days: 30, color: '#10b981', category: 'Milestone' },
  { title: 'Bonus 7-Day Sprint', target: 4000, days: 7, color: '#f59e0b', category: 'Bonus' },
  { title: '121-Day Final Goal', target: 75000, days: 121, color: '#ec4899', category: 'Milestone' }
];

export const GoalModal: React.FC<GoalModalProps> = ({
  isOpen,
  onClose,
  onSave,
  currentDay,
  totalDays,
  startDateIST
}) => {
  const [title, setTitle] = useState('10-Day 5K Milestone Goal');
  const [targetPoints, setTargetPoints] = useState('5000');
  const [category, setCategory] = useState<'Milestone' | 'Bonus'>('Milestone');
  
  // Date-based selection state
  const initialStartDate = getDateForDayNumber(startDateIST, Math.max(1, currentDay));
  const initialEndDate = getDateForDayNumber(startDateIST, Math.min(totalDays, currentDay + 9));
  
  const [startDateInput, setStartDateInput] = useState(initialStartDate);
  const [endDateInput, setEndDateInput] = useState(initialEndDate);
  
  const [startDay, setStartDay] = useState(Math.max(1, currentDay));
  const [endDay, setEndDay] = useState(Math.min(totalDays, currentDay + 9));
  const [color, setColor] = useState('#6366f1');

  // Sync dates when modal opens
  useEffect(() => {
    if (isOpen) {
      const sDay = Math.max(1, currentDay);
      const eDay = Math.min(totalDays, currentDay + 9);
      setStartDay(sDay);
      setEndDay(eDay);
      setStartDateInput(getDateForDayNumber(startDateIST, sDay));
      setEndDateInput(getDateForDayNumber(startDateIST, eDay));
    }
  }, [isOpen, currentDay, totalDays, startDateIST]);

  if (!isOpen) return null;

  // When user selects a Start Date from datepicker
  const handleStartDateChange = (newDateStr: string) => {
    setStartDateInput(newDateStr);
    const day = calculateChallengeDay(startDateIST, newDateStr);
    const clampedDay = Math.max(1, Math.min(totalDays, day));
    setStartDay(clampedDay);
    if (clampedDay > endDay) {
      setEndDay(clampedDay);
      setEndDateInput(newDateStr);
    }
  };

  // When user selects an End Date from datepicker
  const handleEndDateChange = (newDateStr: string) => {
    setEndDateInput(newDateStr);
    const day = calculateChallengeDay(startDateIST, newDateStr);
    const clampedDay = Math.max(startDay, Math.min(totalDays, day));
    setEndDay(clampedDay);
  };

  // When user edits Day number directly
  const handleStartDayChange = (val: number) => {
    const clamped = Math.max(1, Math.min(totalDays, val));
    setStartDay(clamped);
    setStartDateInput(getDateForDayNumber(startDateIST, clamped));
    if (clamped > endDay) {
      setEndDay(clamped);
      setEndDateInput(getDateForDayNumber(startDateIST, clamped));
    }
  };

  const handleEndDayChange = (val: number) => {
    const clamped = Math.max(startDay, Math.min(totalDays, val));
    setEndDay(clamped);
    setEndDateInput(getDateForDayNumber(startDateIST, clamped));
  };

  const handleApplyPreset = (preset: typeof PRESET_GOALS[0]) => {
    setTitle(preset.title);
    setTargetPoints(String(preset.target));
    setCategory(preset.category as 'Milestone' | 'Bonus');
    setColor(preset.color);

    const s = currentDay;
    const e = Math.min(totalDays, currentDay + preset.days - 1);
    setStartDay(s);
    setEndDay(e);
    setStartDateInput(getDateForDayNumber(startDateIST, s));
    setEndDateInput(getDateForDayNumber(startDateIST, e));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const target = parseInt(targetPoints, 10);

    if (!title.trim() || isNaN(target) || target <= 0) return;
    if (startDay > endDay) return;

    onSave({
      title: title.trim(),
      targetPoints: target,
      startDay,
      endDay,
      category,
      color
    });

    onClose();
  };

  const daysDuration = Math.max(1, endDay - startDay + 1);
  const targetNum = parseInt(targetPoints, 10) || 0;
  const avgPacePerDay = targetNum > 0 ? Math.round(targetNum / daysDuration) : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-lg glass-panel p-5 sm:p-6 rounded-2xl border border-slate-700/80 shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Target className="w-5 h-5 text-indigo-400" />
            <h3 className="text-base font-bold text-white">Create Milestone Goal</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 1-Tap Presets */}
        <div>
          <label className="block text-xs font-semibold text-slate-400 mb-1.5 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            Quick Presets (Example: 10 Days 5K):
          </label>
          <div className="flex flex-wrap gap-1.5">
            {PRESET_GOALS.map((p) => (
              <button
                key={p.title}
                type="button"
                onClick={() => handleApplyPreset(p)}
                className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-slate-800/80 hover:bg-indigo-600/30 border border-slate-700/60 hover:border-indigo-500/50 text-slate-200 transition-all"
              >
                {p.days}d &bull; {p.target >= 1000 ? `${p.target / 1000}k` : p.target} ({p.category})
              </button>
            ))}
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5 pt-1">
          {/* Title & Category */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Goal Title
              </label>
              <input
                type="text"
                required
                placeholder="e.g. 10-Day Sprint (5K Target)"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white text-xs outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as 'Milestone' | 'Bonus')}
                className="w-full px-3 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white text-xs outline-none focus:border-indigo-500"
              >
                <option value="Milestone">🎯 Milestone</option>
                <option value="Bonus">⭐ Bonus</option>
              </select>
            </div>
          </div>

          {/* Target Points */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Target Points
            </label>
            <input
              type="number"
              required
              min="1"
              placeholder="e.g. 5000"
              value={targetPoints}
              onChange={(e) => setTargetPoints(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white font-mono text-xs outline-none focus:border-indigo-500"
            />
          </div>

          {/* DATE SELECTION OPTION (Requested by user) */}
          <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-cyan-400" />
                Select By Date (IST):
              </span>
              <span className="text-[11px] text-cyan-300 font-mono font-bold">
                Auto-Calculates Challenge Days
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-slate-400 mb-1">
                  Start Date (IST)
                </label>
                <input
                  type="date"
                  value={startDateInput}
                  onChange={(e) => handleStartDateChange(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white text-xs outline-none focus:border-cyan-500"
                />
                <span className="text-[10px] text-slate-500 mt-0.5 block">
                  Maps to: <strong className="text-slate-300">Day {startDay}</strong>
                </span>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-400 mb-1">
                  End / Target Date (IST)
                </label>
                <input
                  type="date"
                  value={endDateInput}
                  min={startDateInput}
                  onChange={(e) => handleEndDateChange(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white text-xs outline-none focus:border-cyan-500"
                />
                <span className="text-[10px] text-slate-500 mt-0.5 block">
                  Maps to: <strong className="text-slate-300">Day {endDay}</strong>
                </span>
              </div>
            </div>

            {/* Direct Day Number Overrides (in sync) */}
            <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
              <span className="flex items-center gap-1 text-[11px]">
                <Clock className="w-3.5 h-3.5 text-indigo-400" />
                Or adjust Day numbers:
              </span>
              <div className="flex items-center gap-2">
                <span className="text-[11px]">Day</span>
                <input
                  type="number"
                  min="1"
                  max={totalDays}
                  value={startDay}
                  onChange={(e) => handleStartDayChange(parseInt(e.target.value, 10) || 1)}
                  className="w-14 px-2 py-1 bg-slate-950 border border-slate-700 rounded-lg text-white font-mono text-center text-xs"
                />
                <span>to</span>
                <input
                  type="number"
                  min={startDay}
                  max={totalDays}
                  value={endDay}
                  onChange={(e) => handleEndDayChange(parseInt(e.target.value, 10) || 1)}
                  className="w-14 px-2 py-1 bg-slate-950 border border-slate-700 rounded-lg text-white font-mono text-center text-xs"
                />
              </div>
            </div>
          </div>

          {/* COMPUTED SUMMARY & REQUIRED PACE CALLOUT */}
          <div className="p-3.5 rounded-xl bg-gradient-to-r from-indigo-950/60 to-slate-900 border border-indigo-700/40 text-xs space-y-1.5">
            <div className="flex justify-between items-center text-indigo-200">
              <span className="font-semibold">
                🗓️ Duration: {daysDuration} Day{daysDuration > 1 ? 's' : ''} (Day {startDay} &rarr; Day {endDay})
              </span>
              <span className="text-[11px] text-slate-400">
                {formatFriendlyDate(startDateInput)} - {formatFriendlyDate(endDateInput)}
              </span>
            </div>

            <div className="flex justify-between items-center pt-1 border-t border-indigo-900/40">
              <span className="text-slate-300">Required Pace:</span>
              <span className="font-mono font-extrabold text-cyan-300 text-sm">
                {avgPacePerDay.toLocaleString()} pts / day
              </span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-400 hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 text-white text-xs font-bold shadow-lg shadow-indigo-600/30"
            >
              Create Milestone Goal
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

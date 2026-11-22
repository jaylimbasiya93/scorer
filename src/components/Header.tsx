import React, { useState, useEffect } from 'react';
import { Clock, ShieldCheck, Flame, Calendar, Sparkles, Settings2 } from 'lucide-react';
import { getCurrentISTTimeString, getTimeUntilNextISTMidnight, formatFriendlyDate } from '../utils/istDate';

interface HeaderProps {
  currentDay: number;
  totalDays: number;
  currentDateIST: string;
  streak: number;
  totalPoints: number;
  onOpenSettings: () => void;
  onLoadDemo: () => void;
  hasEntries: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  currentDay,
  totalDays,
  currentDateIST,
  streak,
  totalPoints,
  onOpenSettings,
  onLoadDemo,
  hasEntries
}) => {
  const [istTime, setIstTime] = useState(getCurrentISTTimeString());
  const [countdown, setCountdown] = useState(getTimeUntilNextISTMidnight());

  useEffect(() => {
    const timer = setInterval(() => {
      setIstTime(getCurrentISTTimeString());
      setCountdown(getTimeUntilNextISTMidnight());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const progressPercent = Math.min(100, Math.round((currentDay / totalDays) * 100));

  return (
    <header className="sticky top-0 z-40 w-full glass-panel border-b border-slate-800/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 sm:py-3">
        {/* Top line: Brand & Actions */}
        <div className="flex items-center justify-between gap-2">
          {/* Logo & Day Badge */}
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-cyan-400 p-0.5 shadow-lg shadow-indigo-500/25 flex-shrink-0 flex items-center justify-center">
              <span className="text-xl sm:text-2xl">🎯</span>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h1 className="text-sm sm:text-base font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-indigo-200 bg-clip-text text-transparent truncate">
                  121-Day Scorer
                </h1>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  Day {currentDay}/{totalDays}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 truncate flex items-center gap-1">
                <Calendar className="w-3 h-3 text-indigo-400" />
                <span>{formatFriendlyDate(currentDateIST)}</span>
                <span className="text-slate-600">•</span>
                <span className="font-mono text-indigo-300 font-medium">{istTime} IST</span>
              </p>
            </div>
          </div>

          {/* Quick Metrics & Actions */}
          <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
            {/* Streak Counter */}
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/25 text-amber-300 text-xs font-bold">
              <Flame className="w-4 h-4 text-amber-400 fill-amber-400/30 animate-pulse" />
              <span>{streak}d</span>
            </div>

            {/* Total Points Pill */}
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-500/15 border border-indigo-500/30 text-indigo-200 text-xs font-bold">
              <span>💎</span>
              <span>{totalPoints.toLocaleString()} pts</span>
            </div>

            {/* Quick Demo button if empty */}
            {!hasEntries && (
              <button
                onClick={onLoadDemo}
                className="hidden md:inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/30 transition-colors"
                title="Populate 10 days of sample data to preview"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Demo 10-Day Data
              </button>
            )}

            {/* Settings Trigger */}
            <button
              onClick={onOpenSettings}
              className="p-2 rounded-lg bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/60 text-slate-300 hover:text-white transition-colors"
              aria-label="Settings"
            >
              <Settings2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* IST Midnight Countdown Ribbon */}
        <div className="mt-2 pt-2 border-t border-slate-800/50 flex flex-wrap items-center justify-between gap-1 text-[11px]">
          <div className="flex items-center gap-1.5 text-cyan-300 font-medium">
            <Clock className="w-3.5 h-3.5 text-cyan-400 animate-spin" style={{ animationDuration: '8s' }} />
            <span>IST 12:00 AM Day Change in:</span>
            <span className="font-mono font-bold text-cyan-200 bg-cyan-950/80 px-2 py-0.5 rounded border border-cyan-800/60">
              {countdown.formatted}
            </span>
          </div>

          <div className="flex items-center gap-2 text-slate-400">
            <span className="flex items-center gap-1 text-emerald-400 font-medium">
              <ShieldCheck className="w-3 h-3 text-emerald-400" />
              <span>Multi-Month Saved</span>
            </span>
            <span className="text-slate-600">|</span>
            <span>{progressPercent}% Complete</span>
          </div>
        </div>

        {/* Progress bar line */}
        <div className="w-full bg-slate-800/80 h-1 rounded-full mt-2 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-indigo-500 via-cyan-400 to-emerald-400 transition-all duration-500"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>
    </header>
  );
};

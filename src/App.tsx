import React, { useState, useEffect, useMemo } from 'react';
import {
  Zap,
  Target,
  TrendingUp,
  BarChart3,
  HardDrive
} from 'lucide-react';
import { Header } from './components/Header';
import { DailyLog } from './components/DailyLog';
import { GoalsSection } from './components/GoalsSection';
import { PredictionView } from './components/PredictionView';
import { AnalyticsView } from './components/AnalyticsView';
import { DataManagement } from './components/DataManagement';
import { GoalModal } from './components/GoalModal';
import { AppSettings, Goal, PointEntry } from './types';
import {
  loadEntries,
  loadGoals,
  loadSettings,
  saveEntries,
  saveGoals,
  saveSettings,
  generateDemoData
} from './utils/storage';
import {
  calculateChallengeDay,
  getTodayISTString
} from './utils/istDate';
import {
  buildDayDataMap,
  computeGoalAnalytics,
  computeOverallStats,
  generate121DayPredictions
} from './utils/analytics';

export const App: React.FC = () => {
  const [settings, setSettings] = useState<AppSettings>(loadSettings);
  const [entries, setEntries] = useState<PointEntry[]>(loadEntries);
  const [goals, setGoals] = useState<Goal[]>(loadGoals);
  const [activeTab, setActiveTab] = useState<'log' | 'goals' | 'prediction' | 'analytics' | 'storage'>('log');
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);

  // Sync state to storage
  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveEntries(entries);
  }, [entries]);

  useEffect(() => {
    saveGoals(goals);
  }, [goals]);

  // Current IST date and challenge day (Day 1..121)
  const todayIST = getTodayISTString();
  const currentChallengeDay = useMemo(() => {
    return Math.max(1, Math.min(settings.totalDays, calculateChallengeDay(settings.startDateIST, todayIST)));
  }, [settings.startDateIST, settings.totalDays, todayIST]);

  // Day data mapping
  const dayMap = useMemo(() => {
    return buildDayDataMap(entries, settings.totalDays, settings.startDateIST);
  }, [entries, settings.totalDays, settings.startDateIST]);

  // Overall stats
  const overallStats = useMemo(() => {
    return computeOverallStats(entries, currentChallengeDay, settings.totalDays, settings.startDateIST, settings);
  }, [entries, currentChallengeDay, settings.totalDays, settings.startDateIST, settings]);

  // Goal analytics list
  const goalAnalyticsList = useMemo(() => {
    return goals.map((g) => computeGoalAnalytics(g, dayMap, currentChallengeDay));
  }, [goals, dayMap, currentChallengeDay]);

  // 121-Day prediction records
  const predictions = useMemo(() => {
    return generate121DayPredictions(
      entries,
      currentChallengeDay,
      settings.totalDays,
      settings.startDateIST,
      overallStats.activePace,
      goals
    );
  }, [entries, currentChallengeDay, settings.totalDays, settings.startDateIST, overallStats.activePace, goals]);

  // Point entry handlers
  const handleAddEntry = (entryData: Omit<PointEntry, 'id' | 'timestamp'>) => {
    const newEntry: PointEntry = {
      ...entryData,
      id: `entry-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
      timestamp: Date.now()
    };
    setEntries((prev) => [newEntry, ...prev]);
  };

  const handleDeleteEntry = (id: string) => {
    setEntries((prev) => prev.filter((e) => e.id !== id));
  };

  // Goal handlers
  const handleSaveGoal = (goalData: Omit<Goal, 'id' | 'createdAt'>) => {
    const newGoal: Goal = {
      ...goalData,
      id: `goal-${Date.now()}`,
      createdAt: Date.now()
    };
    setGoals((prev) => [...prev, newGoal]);
  };

  const handleDeleteGoal = (id: string) => {
    const goalAnalytics = goalAnalyticsList.find((item) => item.goal.id === id);
    if (goalAnalytics?.status === 'achieved') return;
    setGoals((prev) => prev.filter((g) => g.id !== id));
  };

  // Pacing model toggle
  const handleUpdatePacingMode = (mode: AppSettings['pacingMode'], customPace?: number) => {
    setSettings((prev) => ({
      ...prev,
      pacingMode: mode,
      customSimPace: customPace !== undefined ? customPace : prev.customSimPace
    }));
  };

  // Load sample demo data
  const handleLoadDemo = () => {
    const demo = generateDemoData(settings.startDateIST);
    setEntries(demo.entries);
    setGoals(demo.goals);
  };

  // Clear data
  const handleClearData = () => {
    setEntries([]);
    setGoals([
      {
        id: 'default-goal-1',
        title: '10-Day Sprint (5K Target)',
        targetPoints: 5000,
        startDay: 1,
        endDay: 10,
        createdAt: Date.now(),
        color: '#6366f1',
        category: 'Milestone'
      }
    ]);
  };

  // Restore imported data
  const handleRestoreData = (newEntries: PointEntry[], newGoals: Goal[], newSettings: AppSettings) => {
    setEntries(newEntries);
    setGoals(newGoals);
    setSettings(newSettings);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans pb-24 sm:pb-12">
      {/* Sticky IST Header */}
      <Header
        currentDay={currentChallengeDay}
        totalDays={settings.totalDays}
        currentDateIST={todayIST}
        streak={overallStats.currentStreak}
        totalPoints={overallStats.totalPoints}
        onOpenSettings={() => setActiveTab('storage')}
        onLoadDemo={handleLoadDemo}
        hasEntries={entries.length > 0}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-4 sm:py-6">
        {/* Desktop / Tablet Tab Pills */}
        <div className="hidden sm:flex items-center justify-between glass-panel p-1.5 rounded-2xl mb-6">
          <div className="flex items-center gap-1">
            <button
              onClick={() => setActiveTab('log')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'log'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Zap className="w-4 h-4" />
              <span>Daily Log</span>
            </button>

            <button
              onClick={() => setActiveTab('goals')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'goals'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Target className="w-4 h-4" />
              <span>Goals & Pace</span>
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-indigo-900/60 text-indigo-200">
                {goals.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('prediction')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'prediction'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <TrendingUp className="w-4 h-4" />
              <span>121-Day Forecast</span>
            </button>

            <button
              onClick={() => setActiveTab('analytics')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'analytics'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              <span>Analytics & Matrix</span>
            </button>

            <button
              onClick={() => setActiveTab('storage')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'storage'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <HardDrive className="w-4 h-4" />
              <span>Data & Backup</span>
            </button>
          </div>

          <div className="text-right text-xs text-slate-400 pr-3 font-mono">
            Active Pace: <span className="font-bold text-cyan-300">{overallStats.activePace} pts/d</span>
          </div>
        </div>

        {/* Tab Views */}
        {activeTab === 'log' && (
          <DailyLog
            currentChallengeDay={currentChallengeDay}
            totalDays={settings.totalDays}
            startDateIST={settings.startDateIST}
            entries={entries}
            dailyTargetDefault={settings.dailyTargetDefault}
            onAddEntry={handleAddEntry}
            onDeleteEntry={handleDeleteEntry}
          />
        )}

        {activeTab === 'goals' && (
          <GoalsSection
            goalAnalyticsList={goalAnalyticsList}
            dayMap={dayMap}
            currentDay={currentChallengeDay}
            startDateIST={settings.startDateIST}
            onOpenCreateModal={() => setIsGoalModalOpen(true)}
            onDeleteGoal={handleDeleteGoal}
          />
        )}

        {activeTab === 'prediction' && (
          <PredictionView
            predictions={predictions}
            currentDay={currentChallengeDay}
            totalDays={settings.totalDays}
            totalPoints={overallStats.totalPoints}
            activePace={overallStats.activePace}
            allTimeAvgPace={overallStats.allTimeAvgPace}
            last7DaysAvg={overallStats.last7DaysAvg}
            settings={settings}
            onUpdatePacingMode={handleUpdatePacingMode}
          />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsView
            entries={entries}
            dayMap={dayMap}
            currentDay={currentChallengeDay}
            totalDays={settings.totalDays}
            totalPoints={overallStats.totalPoints}
            currentStreak={overallStats.currentStreak}
            longestStreak={overallStats.longestStreak}
            bestDayPoints={overallStats.bestDayPoints}
            bestDayNumber={overallStats.bestDayNumber}
            allTimeAvgPace={overallStats.allTimeAvgPace}
            last7DaysAvg={overallStats.last7DaysAvg}
            settings={settings}
          />
        )}

        {activeTab === 'storage' && (
          <DataManagement
            settings={settings}
            entries={entries}
            goals={goals}
            onUpdateSettings={setSettings}
            onRestoreData={handleRestoreData}
            onClearData={handleClearData}
            onLoadDemo={handleLoadDemo}
          />
        )}
      </main>

      {/* MOBILE BOTTOM NAVIGATION BAR (First priority mobile friendly touch navigation) */}
      <nav className="sm:hidden fixed bottom-0 inset-x-0 z-50 glass-panel border-t border-slate-800/90 pb-safe backdrop-blur-2xl">
        <div className="grid grid-cols-5 h-16 items-center px-1">
          <button
            onClick={() => setActiveTab('log')}
            className={`flex flex-col items-center justify-center h-full transition-colors ${
              activeTab === 'log' ? 'text-indigo-400 font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Zap className={`w-5 h-5 ${activeTab === 'log' ? 'stroke-[2.5]' : 'stroke-[1.5]'}`} />
            <span className="text-[10px] mt-1">Daily</span>
          </button>

          <button
            onClick={() => setActiveTab('goals')}
            className={`flex flex-col items-center justify-center h-full transition-colors relative ${
              activeTab === 'goals' ? 'text-indigo-400 font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Target className={`w-5 h-5 ${activeTab === 'goals' ? 'stroke-[2.5]' : 'stroke-[1.5]'}`} />
            <span className="text-[10px] mt-1">Goals</span>
            {goals.length > 0 && (
              <span className="absolute top-2 right-4 w-1.5 h-1.5 rounded-full bg-indigo-500" />
            )}
          </button>

          <button
            onClick={() => setActiveTab('prediction')}
            className={`flex flex-col items-center justify-center h-full transition-colors ${
              activeTab === 'prediction' ? 'text-indigo-400 font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <TrendingUp className={`w-5 h-5 ${activeTab === 'prediction' ? 'stroke-[2.5]' : 'stroke-[1.5]'}`} />
            <span className="text-[10px] mt-1">121 Forecast</span>
          </button>

          <button
            onClick={() => setActiveTab('analytics')}
            className={`flex flex-col items-center justify-center h-full transition-colors ${
              activeTab === 'analytics' ? 'text-indigo-400 font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <BarChart3 className={`w-5 h-5 ${activeTab === 'analytics' ? 'stroke-[2.5]' : 'stroke-[1.5]'}`} />
            <span className="text-[10px] mt-1">Matrix</span>
          </button>

          <button
            onClick={() => setActiveTab('storage')}
            className={`flex flex-col items-center justify-center h-full transition-colors ${
              activeTab === 'storage' ? 'text-indigo-400 font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <HardDrive className={`w-5 h-5 ${activeTab === 'storage' ? 'stroke-[2.5]' : 'stroke-[1.5]'}`} />
            <span className="text-[10px] mt-1">Backup</span>
          </button>
        </div>
      </nav>

      {/* Goal Modal */}
      <GoalModal
        isOpen={isGoalModalOpen}
        onClose={() => setIsGoalModalOpen(false)}
        onSave={handleSaveGoal}
        currentDay={currentChallengeDay}
        totalDays={settings.totalDays}
        startDateIST={settings.startDateIST}
      />
    </div>
  );
};

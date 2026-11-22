import React, { useState, useEffect } from 'react';
import {
  Download,
  Upload,
  ShieldCheck,
  Calendar,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  HardDrive,
  CheckCircle2
} from 'lucide-react';
import { AppSettings, Goal, PointEntry } from '../types';
import { exportBackup, importBackup, requestPersistentStorage } from '../utils/storage';

interface DataManagementProps {
  settings: AppSettings;
  entries: PointEntry[];
  goals: Goal[];
  onUpdateSettings: (settings: AppSettings) => void;
  onRestoreData: (entries: PointEntry[], goals: Goal[], settings: AppSettings) => void;
  onClearData: () => void;
  onLoadDemo: () => void;
}

export const DataManagement: React.FC<DataManagementProps> = ({
  settings,
  entries,
  goals,
  onUpdateSettings,
  onRestoreData,
  onClearData,
  onLoadDemo
}) => {
  const [isPersisted, setIsPersisted] = useState<boolean | null>(null);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const [startDateInput, setStartDateInput] = useState(settings.startDateIST);
  const [dailyTargetInput, setDailyTargetInput] = useState(String(settings.dailyTargetDefault));

  useEffect(() => {
    requestPersistentStorage().then((persisted) => {
      setIsPersisted(persisted);
    });
  }, []);

  const handleExport = () => {
    exportBackup(settings, entries, goals);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        const backup = importBackup(content);
        onRestoreData(backup.entries, backup.goals, backup.settings);
        setImportStatus('Backup restored successfully! All entries & goals loaded.');
        setTimeout(() => setImportStatus(null), 4000);
      } catch (err: unknown) {
        const errorMsg = err instanceof Error ? err.message : 'Invalid backup file';
        setImportStatus(`Import Error: ${errorMsg}`);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const target = parseInt(dailyTargetInput, 10) || 500;
    onUpdateSettings({
      ...settings,
      startDateIST: startDateInput,
      dailyTargetDefault: target
    });
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* 3-Month+ Durability & Storage Health Banner */}
      <div className="glass-panel p-4 sm:p-6 rounded-2xl relative overflow-hidden border border-emerald-500/30 glow-emerald">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-3 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-extrabold text-white flex items-center gap-2">
                Long-Term 121-Day Persistence Active
              </h2>
              <p className="text-xs text-slate-300 mt-1 max-w-xl">
                Your scores and analytics are stored with dual-layer persistence (IndexedDB + LocalStorage) configured for longevity beyond 3+ months. You can also export offline JSON backups anytime.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-950/80 text-emerald-300 border border-emerald-800 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              {isPersisted ? 'Storage Persisted' : 'Auto-Sync Active'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-4 pt-3 border-t border-slate-800/80 text-xs">
          <div className="bg-slate-900/60 p-2.5 rounded-xl border border-slate-800">
            <span className="text-slate-400 block text-[10px] uppercase font-bold">Total Entries Logged</span>
            <span className="font-mono text-white font-extrabold text-sm">{entries.length} records</span>
          </div>
          <div className="bg-slate-900/60 p-2.5 rounded-xl border border-slate-800">
            <span className="text-slate-400 block text-[10px] uppercase font-bold">Configured Goals</span>
            <span className="font-mono text-white font-extrabold text-sm">{goals.length} goals</span>
          </div>
          <div className="bg-slate-900/60 p-2.5 rounded-xl border border-slate-800 col-span-2 sm:col-span-1">
            <span className="text-slate-400 block text-[10px] uppercase font-bold">Target Timezone</span>
            <span className="font-mono text-cyan-300 font-extrabold text-sm">IST 12:00 AM Midnight</span>
          </div>
        </div>
      </div>

      {/* EXPORT & IMPORT BACKUP */}
      <div className="glass-panel p-4 sm:p-6 rounded-2xl space-y-4">
        <div>
          <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
            <HardDrive className="w-4 h-4 text-indigo-400" />
            Offline Backup & Instant Restore
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Download a portable JSON snapshot or restore your data on any phone, tablet, or PC.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Export Button */}
          <button
            onClick={handleExport}
            className="p-4 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 hover:border-indigo-500/60 transition-all flex items-center gap-3 group text-left"
          >
            <div className="p-2.5 rounded-lg bg-indigo-600/20 text-indigo-400 group-hover:scale-105 transition-transform">
              <Download className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-bold text-white block">Download JSON Backup</span>
              <span className="text-[11px] text-slate-400">Save complete 121-day dataset offline</span>
            </div>
          </button>

          {/* Import Button */}
          <label className="p-4 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 hover:border-cyan-500/60 transition-all flex items-center gap-3 group cursor-pointer text-left">
            <div className="p-2.5 rounded-lg bg-cyan-600/20 text-cyan-400 group-hover:scale-105 transition-transform">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-bold text-white block">Restore from JSON File</span>
              <span className="text-[11px] text-slate-400">Pick previously exported backup</span>
            </div>
            <input
              type="file"
              accept=".json"
              onChange={handleImportFile}
              className="hidden"
            />
          </label>
        </div>

        {importStatus && (
          <div className="p-3 rounded-xl bg-slate-800 text-xs text-white border border-slate-700 animate-fade-in">
            {importStatus}
          </div>
        )}
      </div>

      {/* CHALLENGE SETTINGS & START DATE */}
      <div className="glass-panel p-4 sm:p-6 rounded-2xl space-y-4">
        <div>
          <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
            <Calendar className="w-4 h-4 text-cyan-400" />
            Challenge Timeline Settings
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Configure challenge Day 1 start date and default daily target points.
          </p>
        </div>

        <form onSubmit={handleSaveSettings} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Challenge Start Date (IST)
              </label>
              <input
                type="date"
                value={startDateInput}
                onChange={(e) => setStartDateInput(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white text-xs outline-none focus:border-indigo-500"
              />
              <span className="text-[10px] text-slate-500 mt-1 block">
                Day 1 corresponds to this calendar day in IST.
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Default Daily Target Points
              </label>
              <input
                type="number"
                min="50"
                step="50"
                value={dailyTargetInput}
                onChange={(e) => setDailyTargetInput(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white font-mono text-xs outline-none focus:border-indigo-500"
              />
              <span className="text-[10px] text-slate-500 mt-1 block">
                Used for daily target gauges and sprint calculations.
              </span>
            </div>
          </div>

          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md transition-colors"
          >
            Save Timeline Settings
          </button>
        </form>
      </div>

      {/* DEMO DATA & DANGER ZONE */}
      <div className="glass-panel p-4 sm:p-6 rounded-2xl space-y-4">
        <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-400" />
          Test Data & Reset Options
        </h3>

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={onLoadDemo}
            className="px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 hover:border-emerald-500/50 text-emerald-300 text-xs font-bold flex items-center gap-2 transition-all"
          >
            <Sparkles className="w-4 h-4 text-emerald-400" />
            Load 10-Day Demo Sample Data
          </button>

          {!showClearConfirm ? (
            <button
              onClick={() => setShowClearConfirm(true)}
              className="px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-rose-500/50 text-rose-400 text-xs font-bold flex items-center gap-2 transition-all"
            >
              <RotateCcw className="w-4 h-4 text-rose-400" />
              Reset All 121-Day Data
            </button>
          ) : (
            <div className="flex items-center gap-2 p-2 bg-rose-950/40 border border-rose-800/60 rounded-xl">
              <span className="text-xs text-rose-300 font-bold flex items-center gap-1">
                <AlertTriangle className="w-4 h-4" /> Are you sure?
              </span>
              <button
                onClick={() => {
                  onClearData();
                  setShowClearConfirm(false);
                }}
                className="px-3 py-1 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-lg"
              >
                Yes, Reset
              </button>
              <button
                onClick={() => setShowClearConfirm(false)}
                className="px-2.5 py-1 text-slate-400 hover:text-white text-xs"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

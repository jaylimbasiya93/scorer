export interface PointEntry {
  id: string;
  dayNumber: number; // 1 to 121
  dateIST: string; // YYYY-MM-DD in IST
  points: number;
  category: string;
  note?: string;
  timestamp: number; // Unix ms
}

export interface DayData {
  dayNumber: number; // 1 to 121
  dateIST: string; // YYYY-MM-DD
  totalPoints: number;
  entries: PointEntry[];
  note?: string;
}

export interface Goal {
  id: string;
  title: string;
  targetPoints: number;
  startDay: number;
  endDay: number;
  createdAt: number;
  category?: string;
  color?: string;
}

export interface GoalPacingAnalytics {
  goal: Goal;
  totalPointsEarned: number;
  pointsRemaining: number;
  percentComplete: number;
  daysTotal: number;
  daysElapsed: number;
  daysRemaining: number;
  currentDailyPace: number; // average points / elapsed day in goal period
  requiredDailyPace: number; // average points needed per remaining day
  projectedEndPoints: number; // what total points will be if pace continues
  status: 'on_track' | 'ahead' | 'behind' | 'achieved' | 'critical' | 'not_started';
  paceDifference: number; // currentDailyPace - requiredDailyPace
  statusMessage: string;
}

export interface GoalDayChartPoint {
  dayNumber: number;
  label: string;
  dateIST: string;
  friendlyDate: string;
  shortDate: string;
  dailyPoints: number;
  actualCumulative: number | null;
  idealCumulative: number;
  projectedCumulative: number | null;
  targetDailyPace: number;
  isPastOrToday: boolean;
  isToday: boolean;
}

export interface GoalCategorySlice {
  name: string;
  points: number;
  percent: number;
  count: number;
}

export interface DayPrediction {
  dayNumber: number;
  dateIST: string;
  isLogged: boolean;
  actualPoints: number;
  actualCumulative: number;
  projectedDailyPoints: number;
  projectedCumulative: number;
  milestonesHit: string[];
}

export interface AppSettings {
  startDateIST: string; // "YYYY-MM-DD"
  totalDays: number; // 121
  dailyTargetDefault: number;
  soundEnabled: boolean;
  theme: 'dark' | 'light';
  pacingMode: 'all_time' | 'last_7_days' | 'custom_sim';
  customSimPace: number;
}

export interface BackupData {
  version: number;
  exportedAt: string;
  settings: AppSettings;
  entries: PointEntry[];
  goals: Goal[];
}

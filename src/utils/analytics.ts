import {
  AppSettings,
  DayData,
  DayPrediction,
  Goal,
  GoalCategorySlice,
  GoalDayChartPoint,
  GoalPacingAnalytics,
  PointEntry
} from '../types';
import { formatFriendlyDate, formatShortDate, getDateForDayNumber } from './istDate';

/**
 * Groups raw point entries into day records (Day 1 to totalDays)
 */
export function buildDayDataMap(
  entries: PointEntry[],
  totalDays: number = 121,
  startDateIST: string
): Map<number, DayData> {
  const map = new Map<number, DayData>();

  for (let d = 1; d <= totalDays; d++) {
    map.set(d, {
      dayNumber: d,
      dateIST: getDateForDayNumber(startDateIST, d),
      totalPoints: 0,
      entries: []
    });
  }

  entries.forEach((entry) => {
    if (entry.dayNumber >= 1 && entry.dayNumber <= totalDays) {
      const day = map.get(entry.dayNumber);
      if (day) {
        day.totalPoints += entry.points;
        day.entries.push(entry);
      }
    }
  });

  return map;
}

/**
 * Computes overall progress statistics
 */
export function computeOverallStats(
  entries: PointEntry[],
  currentDay: number,
  totalDays: number = 121,
  startDateIST: string,
  settings: AppSettings
) {
  const dayMap = buildDayDataMap(entries, totalDays, startDateIST);
  
  let totalPoints = 0;
  let loggedDaysCount = 0;
  let bestDayPoints = 0;
  let bestDayNumber = 1;
  let currentStreak = 0;
  let longestStreak = 0;
  let tempStreak = 0;

  // Track points up to current day
  const effectiveDay = Math.min(Math.max(1, currentDay), totalDays);

  for (let d = 1; d <= effectiveDay; d++) {
    const day = dayMap.get(d);
    const pts = day ? day.totalPoints : 0;
    totalPoints += pts;

    if (pts > 0) {
      loggedDaysCount++;
      tempStreak++;
      if (tempStreak > longestStreak) longestStreak = tempStreak;
      if (pts > bestDayPoints) {
        bestDayPoints = pts;
        bestDayNumber = d;
      }
    } else {
      tempStreak = 0;
    }
  }

  // Active streak counting backward from current day
  for (let d = effectiveDay; d >= 1; d--) {
    const day = dayMap.get(d);
    if (day && day.totalPoints > 0) {
      currentStreak++;
    } else {
      // If today has 0 points so far, allow streak to count from yesterday
      if (d === effectiveDay) continue;
      break;
    }
  }

  // Calculate 7-day rolling average pace
  let last7Points = 0;
  let last7Count = 0;
  const start7 = Math.max(1, effectiveDay - 6);
  for (let d = start7; d <= effectiveDay; d++) {
    const day = dayMap.get(d);
    if (day) {
      last7Points += day.totalPoints;
      last7Count++;
    }
  }
  const last7DaysAvg = last7Count > 0 ? Math.round(last7Points / last7Count) : 0;

  // All-time average pace per day
  const allTimeAvgPace = effectiveDay > 0 ? Math.round(totalPoints / effectiveDay) : 0;

  // Active pace used for projection based on user setting
  let activePace = allTimeAvgPace;
  if (settings.pacingMode === 'last_7_days' && last7DaysAvg > 0) {
    activePace = last7DaysAvg;
  } else if (settings.pacingMode === 'custom_sim' && settings.customSimPace > 0) {
    activePace = settings.customSimPace;
  }

  // Day 121 projection
  const remainingDays = Math.max(0, totalDays - effectiveDay);
  const projectedDay121Total = totalPoints + remainingDays * activePace;

  return {
    totalPoints,
    effectiveDay,
    loggedDaysCount,
    bestDayPoints,
    bestDayNumber,
    currentStreak,
    longestStreak,
    allTimeAvgPace,
    last7DaysAvg,
    activePace,
    remainingDays,
    projectedDay121Total
  };
}

/**
 * Computes Goal Pacing Analytics
 * Example: 10 day 5,000 points
 */
export function computeGoalAnalytics(
  goal: Goal,
  dayMap: Map<number, DayData>,
  currentDay: number
): GoalPacingAnalytics {
  const { startDay, endDay, targetPoints } = goal;
  const daysTotal = Math.max(1, endDay - startDay + 1);

  // Points earned inside this goal window
  let totalPointsEarned = 0;
  for (let d = startDay; d <= endDay; d++) {
    const day = dayMap.get(d);
    if (day) {
      totalPointsEarned += day.totalPoints;
    }
  }

  const pointsRemaining = Math.max(0, targetPoints - totalPointsEarned);
  const rawPercent = targetPoints > 0 ? Math.round((totalPointsEarned / targetPoints) * 100) : 0;
  const percentComplete =
    totalPointsEarned >= targetPoints ? 100 : Math.min(99, Math.max(0, rawPercent));

  // Days elapsed in this goal's timeframe
  let daysElapsed = 0;
  if (currentDay < startDay) {
    daysElapsed = 0;
  } else if (currentDay >= endDay) {
    daysElapsed = daysTotal;
  } else {
    daysElapsed = currentDay - startDay + 1;
  }

  const daysRemaining = Math.max(0, endDay - Math.max(startDay - 1, currentDay));

  // Current pace: points earned so far / days elapsed
  const currentDailyPace = daysElapsed > 0 ? Math.round(totalPointsEarned / daysElapsed) : 0;

  // Required pace: points remaining / remaining days
  const requiredDailyPace = daysRemaining > 0 ? Math.ceil(pointsRemaining / daysRemaining) : 0;

  // Projected end total
  const projectedEndPoints = totalPointsEarned + daysRemaining * currentDailyPace;

  const paceDifference = currentDailyPace - requiredDailyPace;

  // Status & smart message
  let status: GoalPacingAnalytics['status'] = 'on_track';
  let statusMessage = '';

  if (totalPointsEarned >= targetPoints) {
    status = 'achieved';
    statusMessage = `🎉 Goal Achieved! Surpassed target by ${(totalPointsEarned - targetPoints).toLocaleString()} pts!`;
  } else if (currentDay < startDay) {
    status = 'not_started';
    statusMessage = `Starts on Day ${startDay}. Target pace: ${Math.round(targetPoints / daysTotal)} pts/day.`;
  } else if (daysRemaining === 0 && totalPointsEarned < targetPoints) {
    status = 'critical';
    statusMessage = `Time ended. Missed by ${pointsRemaining.toLocaleString()} pts.`;
  } else if (currentDailyPace >= requiredDailyPace) {
    status = 'ahead';
    statusMessage = `🚀 Outstanding pace! You are averaging ${currentDailyPace.toLocaleString()} pts/day (${paceDifference >= 0 ? '+' : ''}${paceDifference} above needed). Projected: ${projectedEndPoints.toLocaleString()} pts.`;
  } else if (currentDailyPace >= requiredDailyPace * 0.85) {
    status = 'on_track';
    statusMessage = `⚡ On track! Averaging ${currentDailyPace.toLocaleString()} pts/day. Need ${requiredDailyPace.toLocaleString()} pts/day to hit ${targetPoints.toLocaleString()} pts.`;
  } else if (daysRemaining <= 3 || requiredDailyPace > currentDailyPace * 1.6) {
    status = 'critical';
    statusMessage = `⚠️ Crunch time! Need ${requiredDailyPace.toLocaleString()} pts/day for ${daysRemaining} day${daysRemaining > 1 ? 's' : ''} (Currently ${currentDailyPace} pts/day).`;
  } else {
    status = 'behind';
    statusMessage = `📈 Step up needed! Currently ${currentDailyPace} pts/day. Boost to ${requiredDailyPace.toLocaleString()} pts/day to finish strong.`;
  }

  return {
    goal,
    totalPointsEarned,
    pointsRemaining,
    percentComplete,
    daysTotal,
    daysElapsed,
    daysRemaining,
    currentDailyPace,
    requiredDailyPace,
    projectedEndPoints,
    status,
    paceDifference,
    statusMessage
  };
}

/**
 * Builds day-by-day graphical series for a specific goal window (startDay..endDay)
 */
export function buildGoalDailySeries(
  goal: Goal,
  dayMap: Map<number, DayData>,
  currentDay: number,
  startDateIST: string,
  currentDailyPace: number
): GoalDayChartPoint[] {
  const daysTotal = Math.max(1, goal.endDay - goal.startDay + 1);
  const targetDailyPace = Math.round(goal.targetPoints / daysTotal);

  let maxLoggedDayInGoal = goal.startDay - 1;
  for (let d = goal.startDay; d <= goal.endDay; d++) {
    const day = dayMap.get(d);
    if (day && day.totalPoints > 0) {
      maxLoggedDayInGoal = d;
    }
  }

  const effectiveCutoff = Math.min(goal.endDay, Math.max(currentDay, maxLoggedDayInGoal));
  const series: GoalDayChartPoint[] = [];

  let runningActual = 0;
  let runningProjected = 0;

  for (let d = goal.startDay; d <= goal.endDay; d++) {
    const dayData = dayMap.get(d);
    const dailyPoints = dayData ? dayData.totalPoints : 0;
    const dateIST = dayData?.dateIST || getDateForDayNumber(startDateIST, d);
    const idealCumulative = Math.round(((d - goal.startDay + 1) / daysTotal) * goal.targetPoints);
    const isPastOrToday = d <= effectiveCutoff;

    let actualCumulative: number | null = null;
    let projectedCumulative: number | null = null;

    if (isPastOrToday) {
      runningActual += dailyPoints;
      actualCumulative = runningActual;
      runningProjected = runningActual;
      if (d === effectiveCutoff && d < goal.endDay && currentDailyPace > 0) {
        projectedCumulative = runningActual;
      }
    } else if (currentDailyPace > 0) {
      runningProjected += currentDailyPace;
      projectedCumulative = Math.round(runningProjected);
    }

    series.push({
      dayNumber: d,
      label: `D${d}`,
      dateIST,
      friendlyDate: formatFriendlyDate(dateIST),
      shortDate: formatShortDate(dateIST),
      dailyPoints,
      actualCumulative,
      idealCumulative,
      projectedCumulative,
      targetDailyPace,
      isPastOrToday,
      isToday: d === currentDay
    });
  }

  return series;
}

/**
 * Computes category breakdown for entries inside a goal's day range
 */
export function buildGoalCategoryBreakdown(
  goal: Goal,
  dayMap: Map<number, DayData>
): GoalCategorySlice[] {
  const map = new Map<string, { points: number; count: number }>();
  let total = 0;

  for (let d = goal.startDay; d <= goal.endDay; d++) {
    const day = dayMap.get(d);
    if (!day) continue;
    day.entries.forEach((entry) => {
      total += entry.points;
      const existing = map.get(entry.category) || { points: 0, count: 0 };
      map.set(entry.category, {
        points: existing.points + entry.points,
        count: existing.count + 1
      });
    });
  }

  return Array.from(map.entries())
    .map(([name, info]) => ({
      name,
      points: info.points,
      count: info.count,
      percent: total > 0 ? Math.round((info.points / total) * 100) : 0
    }))
    .sort((a, b) => b.points - a.points);
}

/**
 * 121-Day Dynamic Day-wise Prediction Engine
 * Computes actual values for logged days, and projects remaining days dynamically!
 */
export function generate121DayPredictions(
  entries: PointEntry[],
  currentDay: number,
  totalDays: number = 121,
  startDateIST: string,
  activePace: number,
  goals: Goal[] = []
): DayPrediction[] {
  const dayMap = buildDayDataMap(entries, totalDays, startDateIST);
  const predictions: DayPrediction[] = [];

  let runningActualCumulative = 0;
  let runningProjectedCumulative = 0;

  const effectiveDay = Math.min(Math.max(1, currentDay), totalDays);

  for (let d = 1; d <= totalDays; d++) {
    const day = dayMap.get(d);
    const dateIST = getDateForDayNumber(startDateIST, d);
    const actualPoints = day ? day.totalPoints : 0;
    const isLogged = d <= effectiveDay;

    let projectedDaily = 0;

    if (isLogged) {
      runningActualCumulative += actualPoints;
      runningProjectedCumulative = runningActualCumulative;
      projectedDaily = actualPoints;
    } else {
      projectedDaily = activePace;
      runningProjectedCumulative += projectedDaily;
    }

    // Check milestone hits on this day
    const milestonesHit: string[] = [];
    goals.forEach((g) => {
      if (g.endDay === d) {
        milestonesHit.push(`Goal End: ${g.title}`);
      }
      if (runningProjectedCumulative >= g.targetPoints && runningProjectedCumulative - projectedDaily < g.targetPoints) {
        milestonesHit.push(`Hits ${g.targetPoints.toLocaleString()} pts`);
      }
    });

    predictions.push({
      dayNumber: d,
      dateIST,
      isLogged,
      actualPoints: isLogged ? actualPoints : 0,
      actualCumulative: isLogged ? runningActualCumulative : 0,
      projectedDailyPoints: Math.round(projectedDaily),
      projectedCumulative: Math.round(runningProjectedCumulative),
      milestonesHit
    });
  }

  return predictions;
}

/**
 * Calculate milestones and achievement badges
 */
export function calculateAchievements(totalPoints: number, streak: number, loggedDays: number) {
  return [
    {
      id: 'first_blood',
      title: 'First Score',
      desc: 'Logged points for the first time',
      unlocked: totalPoints > 0,
      icon: '🎯'
    },
    {
      id: 'streak_3',
      title: '3-Day Momentum',
      desc: 'Scored 3 consecutive days',
      unlocked: streak >= 3,
      icon: '🔥'
    },
    {
      id: 'streak_7',
      title: 'Weekly Warrior',
      desc: '7-Day unbroken streak',
      unlocked: streak >= 7,
      icon: '⚡'
    },
    {
      id: 'pts_5k',
      title: '5K Master',
      desc: 'Accumulated 5,000 points',
      unlocked: totalPoints >= 5000,
      icon: '💎'
    },
    {
      id: 'pts_10k',
      title: '10K Titan',
      desc: 'Accumulated 10,000 points',
      unlocked: totalPoints >= 10000,
      icon: '🏆'
    },
    {
      id: 'days_30',
      title: 'Monthly Habit',
      desc: 'Logged 30 active days',
      unlocked: loggedDays >= 30,
      icon: '🛡️'
    },
    {
      id: 'days_60',
      title: 'Halfway Mark',
      desc: 'Passed Day 60 milestone',
      unlocked: loggedDays >= 60,
      icon: '🌟'
    },
    {
      id: 'days_100',
      title: 'Century Club',
      desc: 'Passed Day 100 milestone',
      unlocked: loggedDays >= 100,
      icon: '👑'
    },
    {
      id: 'days_121',
      title: '121-Day Champion',
      desc: 'Completed the full 121-day challenge',
      unlocked: loggedDays >= 121,
      icon: '🚀'
    }
  ];
}

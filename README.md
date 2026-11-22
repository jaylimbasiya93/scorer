# 🎯 121-Day Scorer & Pace Predictor

A mobile-friendly, reactive 121-day scoring and tracking application designed around **IST 12:00 AM (Midnight) Day boundaries** with real-time pace analytics, milestone goal tracking, dynamic day-wise trajectory predictions, and long-term multi-month offline persistence.

---

## ⚡ Key Features

- **IST Midnight Day Change Engine**:
  - Live clock and countdown ribbon ticking down to 12:00:00 AM IST.
  - Automatically indexes Day 1 through Day 121 relative to Indian Standard Time (UTC+05:30).

- **Quick 1-Tap Daily Points Logging**:
  - Rapid addition buttons: `+50`, `+100`, `+250`, `+500`, `+1000`.
  - Exactly 2 categories: **Milestone** (Default) and **Bonus**.
  - Custom points input, optional activity notes, and celebratory confetti animations.
  - Interactive Day Navigator to inspect or backfill any past day.

- **Sprint Goal & Pace Engine (e.g. 10-Day 5K Target)**:
  - Calendar date selector: Pick start and target end dates (IST) to automatically calculate challenge days and total duration.
  - Live analytics: Current pace, days remaining, points remaining, and **required average daily pace** to complete the goal.
  - Finish projections with dynamic status alerts (*Ahead*, *On Track*, *Critical*, *Achieved*).

- **121-Day Dynamic Trajectory & Forecast Engine**:
  - Day 1 to 121 day-by-day forecast table and cumulative growth curve.
  - Day-by-day dynamic adjustments: Whenever points change on any day, all future days (up to Day 121) recalculate instantly.
  - Interactive What-If Pacing Simulator slider.

- **Advanced Analytics & Matrix**:
  - 121-Day activity heatmap matrix (11x11 grid).
  - Daily points bar charts with target line.
  - Weekday performance distribution (Sunday through Saturday).
  - Milestone unlockable achievement badges.

- **Multi-Month Data Persistence (>3 Months)**:
  - Dual-layer storage: Synchronous `localStorage` + durable `IndexedDB` auto-sync.
  - Persistent storage requested via `navigator.storage.persist()`.
  - 1-Click offline JSON backup export and instant restore.

---

## 🛠️ Tech Stack

- **React 18** + **TypeScript**
- **Vite 6**
- **Tailwind CSS**
- **Recharts**
- **Lucide Icons**
- **Canvas Confetti**

---

## 🚀 Getting Started

```bash
# Install dependencies
npm install

# Start local development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

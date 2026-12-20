import { todayStr } from "./utils.js";

function saveLocal(key, value) {
  if (DataStore.cloudEnabled) return;
  try { localStorage.setItem(key, value); } catch {}
}
export const DataStore = {
  cloudEnabled: false,
  get(key, fallback) {
    try {
      const v = localStorage.getItem(key);
      return v === null ? fallback : v;
    } catch {
      return fallback;
    }
  },
  set(key, val) {
    try {
      saveLocal(key, String(val));
    } catch {}
    this.syncToCloud();
  },
  getJSON(key, fallback) {
    try {
      const v = localStorage.getItem(key);
      return v ? JSON.parse(v) : fallback;
    } catch {
      return fallback;
    }
  },
  setJSON(key, obj) {
    try {
      saveLocal(key, JSON.stringify(obj));
    } catch {}
    this.syncToCloud();
  },
  syncToCloud() {}
};

export function mergeCloudProgress(localState, cloudData) {
  const merged = { ...localState };

  if (Number.isSafeInteger(cloudData.xp)) {
    merged.xp = Math.max(merged.xp, cloudData.xp);
    saveLocal("eduhub_xp", String(merged.xp));
  }

  if (cloudData.streakData && typeof cloudData.streakData.count === "number") {
    if (
      (cloudData.streakData.lastDate || "") > (merged.streakData.lastDate || "") ||
      (cloudData.streakData.lastDate === merged.streakData.lastDate &&
        cloudData.streakData.count > merged.streakData.count)
    ) {
      merged.streakData = cloudData.streakData;
      saveLocal("eduhub_streak", JSON.stringify(merged.streakData));
    }
  }

  if (cloudData.dailyXP && cloudData.dailyXP.date === todayStr()) {
    merged.dailyXP.amount = Math.max(merged.dailyXP.amount, cloudData.dailyXP.amount || 0);
    saveLocal("eduhub_daily_xp", JSON.stringify(merged.dailyXP));
  }

  if (Array.isArray(cloudData.historyLog) && cloudData.historyLog.length) {
    const seen = new Set();
    merged.historyLog = [...merged.historyLog, ...cloudData.historyLog].filter(h => h && typeof h.label === "string")
      .filter((h) => {
        const key = `${h.label}_${h.time}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .slice(0, 15);
    saveLocal("eduhub_history", JSON.stringify(merged.historyLog));
  }

  if (cloudData.completedSims && typeof cloudData.completedSims === "object") {
    merged.completedSims = { ...cloudData.completedSims, ...merged.completedSims };
    saveLocal("eduhub_completed_sims", JSON.stringify(merged.completedSims));
  }

  if (Array.isArray(cloudData.wrongAnswers)) {
    const map = new Map();
    [...cloudData.wrongAnswers, ...merged.wrongAnswers].forEach((w) => {
      if (w && w.q) map.set(w.q, w);
    });
    merged.wrongAnswers = Array.from(map.values());
    saveLocal("eduhub_wrong_answers", JSON.stringify(merged.wrongAnswers));
  }

  if (cloudData.cardMastery && typeof cloudData.cardMastery === "object") {
    merged.cardMastery = { ...cloudData.cardMastery, ...merged.cardMastery };
    saveLocal("eduhub_flashcard_mastery", JSON.stringify(merged.cardMastery));
  }

  if (
    cloudData.dailyPlan &&
    cloudData.dailyPlan.date === todayStr() &&
    Array.isArray(cloudData.dailyPlan.tasks)
  ) {
    merged.dailyPlan.tasks = merged.dailyPlan.tasks.map((t) => {
      const cloudTask = cloudData.dailyPlan.tasks.find((ct) => ct && ct.id === t.id);
      return { ...t, done: t.done || (cloudTask ? !!cloudTask.done : false) };
    });
    saveLocal("eduhub_daily_plan", JSON.stringify(merged.dailyPlan));
  }

  return merged;
}

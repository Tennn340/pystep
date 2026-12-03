import { CATEGORIES } from './data/categories.js';

const STORAGE_KEY = 'pystep_user_state_v1';

export function createInitialMastery(defaultScore = 0) {
  const m = {};
  for (const cat of CATEGORIES) {
    m[cat.id] = defaultScore;
  }
  return m;
}

export function getDefaultState() {
  return {
    onboarded: false,
    recommendedMode: null, // 'beginner' | 'adaptive'
    placementCompleted: false,
    placementSummary: null, // { correctCount, totalCount, skippedCode, timestamp }
    mastery: createInitialMastery(0),
    completedLessons: [],
    solvedProblems: [],
    xp: 0,
    streak: 0,
    currentAdaptiveProblemId: null,
    lastAdaptiveReason: null
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw);
    return {
      ...getDefaultState(),
      ...parsed,
      mastery: {
        ...createInitialMastery(0),
        ...(parsed.mastery || {})
      }
    };
  } catch {
    return getDefaultState();
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.warn('Failed to save state:', err);
  }
}

export function resetState() {
  const fresh = getDefaultState();
  saveState(fresh);
  return fresh;
}

export function getLevelInfo(xp) {
  const level = Math.floor(xp / 100) + 1;
  const currentLevelXp = xp % 100;
  return { level, currentLevelXp, nextLevelXp: 100 };
}

export function applyMasteryDelta(state, categoryId, delta) {
  const current = state.mastery[categoryId] ?? 0;
  state.mastery[categoryId] = Math.max(0, Math.min(100, Math.round(current + delta)));
}

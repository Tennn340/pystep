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
    placementSummary: null,
    initialMastery: null, // Baseline captured on first diagnosis or 0-start
    initialSummary: null,
    postPlanDiagnosisCompleted: false,
    lastDiagnosisMode: 'initial', // 'initial' | 'post-plan' | 'retake'
    mastery: createInitialMastery(0),
    completedLessons: [],
    solvedProblems: [], // Unique template IDs solved at least once
    totalDojoClears: 0, // Total dynamic problem clears (endless)
    xp: 0,
    streak: 0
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
      },
      totalDojoClears:
        typeof parsed.totalDojoClears === 'number'
          ? parsed.totalDojoClears
          : (parsed.solvedProblems || []).length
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

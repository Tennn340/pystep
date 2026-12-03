import { CATEGORIES, CATEGORY_MAP } from './data/categories.js';
import { ADAPTIVE_PROBLEMS } from './data/problems.js';

/**
 * Evaluate placement test answers and compute initial per-category mastery
 */
export function evaluatePlacementTest(mcqAnswers, codingPassed, codingSkipped) {
  // mcqAnswers: { [questionId]: { category, correct } }
  const bucket = {};
  for (const cat of CATEGORIES) {
    bucket[cat.id] = { correct: 0, total: 0 };
  }

  let correctCount = 0;
  let totalCount = 0;

  for (const ans of Object.values(mcqAnswers)) {
    totalCount += 1;
    bucket[ans.category].total += 1;
    if (ans.correct) {
      correctCount += 1;
      bucket[ans.category].correct += 1;
    }
  }

  // Coding challenge contributes to algorithms (and slightly to functions)
  if (!codingSkipped) {
    totalCount += 1;
    bucket.algorithms.total += 1;
    if (codingPassed) {
      correctCount += 1;
      bucket.algorithms.correct += 1;
    }
  }

  const mastery = {};
  for (const cat of CATEGORIES) {
    const b = bucket[cat.id];
    if (b.total === 0) {
      mastery[cat.id] = 15;
    } else {
      const ratio = b.correct / b.total;
      // Scale to 15..75 so even correct MCQ leaves room to grow via coding
      mastery[cat.id] = Math.round(15 + ratio * 60);
    }
  }

  if (codingPassed) {
    mastery.functions = Math.min(85, mastery.functions + 10);
  }

  const overallRatio = totalCount > 0 ? correctCount / totalCount : 0;
  const recommendedMode = overallRatio < 0.35 ? 'beginner' : 'adaptive';

  return {
    mastery,
    recommendedMode,
    summary: {
      correctCount,
      totalCount,
      overallPercent: Math.round(overallRatio * 100),
      codingPassed,
      codingSkipped
    }
  };
}

/**
 * Get categories sorted from weakest to strongest
 */
export function getSortedCategoriesByMastery(mastery) {
  return [...CATEGORIES].sort((a, b) => (mastery[a.id] ?? 0) - (mastery[b.id] ?? 0));
}

/**
 * Select the next adaptive problem based on user mastery and solved history.
 * - ~70% chance: pick from the weakest categories that still have unsolved problems
 * - ~30% chance: pick a stretch/variety problem from another category
 * - Matches difficulty to the category's current mastery score
 */
export function selectNextAdaptiveProblem(state, excludeProblemId = null) {
  const solvedSet = new Set(state.solvedProblems || []);
  const sortedCats = getSortedCategoriesByMastery(state.mastery);

  let pool = ADAPTIVE_PROBLEMS.filter(
    (p) => !solvedSet.has(p.id) && p.id !== excludeProblemId
  );

  // If user solved everything, allow replay of lowest-mastery problems!
  const isReplay = pool.length === 0;
  if (isReplay) {
    pool = ADAPTIVE_PROBLEMS.filter((p) => p.id !== excludeProblemId);
  }

  // Group available problems by category
  const availableByCat = {};
  for (const p of pool) {
    if (!availableByCat[p.category]) availableByCat[p.category] = [];
    availableByCat[p.category].push(p);
  }

  const weakCandidates = sortedCats
    .filter((c) => availableByCat[c.id]?.length > 0)
    .slice(0, 2);

  const otherCandidates = sortedCats
    .filter((c) => availableByCat[c.id]?.length > 0)
    .slice(2);

  const pickStretch =
    otherCandidates.length > 0 && Math.random() < 0.3;

  const chosenCat = pickStretch
    ? otherCandidates[Math.floor(Math.random() * otherCandidates.length)]
    : (weakCandidates[0] || sortedCats.find((c) => availableByCat[c.id]?.length > 0));

  const catProblems = availableByCat[chosenCat.id];
  const catMastery = state.mastery[chosenCat.id] ?? 0;

  // Prefer difficulty aligned with current mastery
  const desiredDifficulty =
    catMastery < 40 ? 'easy' : catMastery < 75 ? 'medium' : 'hard';

  const exactDiff = catProblems.filter((p) => p.difficulty === desiredDifficulty);
  const chosenProblem =
    exactDiff.length > 0
      ? exactDiff[0]
      : catProblems[0];

  const catInfo = CATEGORY_MAP[chosenProblem.category];
  const reason = isReplay
    ? {
        type: 'stretch',
        text: `復習課題：『${catInfo.name}』（現在 ${catMastery}%）を再演習中`
      }
    : pickStretch
    ? {
        type: 'stretch',
        text: `ステップアップ：『${catInfo.name}』（現在 ${catMastery}%）の応用課題`
      }
    : {
        type: 'weakness',
        text: `弱点強化ターゲット：苦手分野『${catInfo.name}』（現在 ${catMastery}%）を重点出題中`
      };

  return {
    problem: chosenProblem,
    reason
  };
}

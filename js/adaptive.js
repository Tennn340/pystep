import { CATEGORIES, CATEGORY_MAP } from './data/categories.js?v=2';
import { PROBLEM_TEMPLATES } from './data/problems.js?v=2';

/**
 * Evaluate placement / graduation test answers and compute per-category mastery
 */
export function evaluatePlacementTest(mcqAnswers, codingPassed, codingSkipped) {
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
      mastery[cat.id] = Math.round(15 + ratio * 65);
    }
  }

  if (codingPassed) {
    mastery.functions = Math.min(90, mastery.functions + 10);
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

export function getSortedCategoriesByMastery(mastery) {
  return [...CATEGORIES].sort((a, b) => (mastery[a.id] ?? 0) - (mastery[b.id] ?? 0));
}

/**
 * Dynamically generate a fresh adaptive problem every single time.
 * - ~70% chance: pick from the 2 weakest categories
 * - ~30% chance: pick a stretch/variety problem from another category
 * - Avoids immediately repeating the same template ID and always generates fresh parameters.
 */
export function selectNextAdaptiveProblem(state, excludeTemplateId = null) {
  const solvedSet = new Set(state.solvedProblems || []);
  const sortedCats = getSortedCategoriesByMastery(state.mastery);

  const byCat = {};
  for (const tpl of PROBLEM_TEMPLATES) {
    if (!byCat[tpl.category]) byCat[tpl.category] = [];
    byCat[tpl.category].push(tpl);
  }

  const pickStretch = Math.random() < 0.3;
  const candidateCats = pickStretch ? sortedCats.slice(2) : sortedCats.slice(0, 2);
  const chosenCat =
    candidateCats[Math.floor(Math.random() * candidateCats.length)] || sortedCats[0];

  const catTemplates = byCat[chosenCat.id];
  const catMastery = state.mastery[chosenCat.id] ?? 0;

  // Prefer templates not just shown, and prefer unsolved ones first
  let candidates = catTemplates.filter((t) => t.id !== excludeTemplateId);
  if (candidates.length === 0) candidates = catTemplates;

  const unsolved = candidates.filter((t) => !solvedSet.has(t.id));
  const pool = unsolved.length > 0 ? unsolved : candidates;

  const desiredDiff =
    catMastery < 40 ? 'easy' : catMastery < 75 ? 'medium' : 'hard';
  const diffMatches = pool.filter((t) => t.difficulty === desiredDiff);
  const chosenTemplate =
    diffMatches.length > 0
      ? diffMatches[Math.floor(Math.random() * diffMatches.length)]
      : pool[Math.floor(Math.random() * pool.length)];

  const problem = chosenTemplate.generate();
  const catInfo = CATEGORY_MAP[problem.category];

  const reason = pickStretch
    ? {
        type: 'stretch',
        text: `ステップアップ：『${catInfo.name}』（現在 ${catMastery}%）の動的生成課題（${problem.variantTag}）`
      }
    : {
        type: 'weakness',
        text: `弱点強化ターゲット：苦手分野『${catInfo.name}』（現在 ${catMastery}%）の動的生成課題（${problem.variantTag}）`
      };

  return {
    problem,
    reason
  };
}

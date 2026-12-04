import { CATEGORIES, CATEGORY_MAP, getMasteryStateClass } from './data/categories.js?v=2';
import { generatePlacementQuestions } from './data/placementTest.js?v=2';
import { BEGINNER_LESSONS } from './data/lessons.js?v=2';
import { PROBLEM_TEMPLATES } from './data/problems.js?v=2';
import {
  loadState,
  saveState,
  resetState,
  getLevelInfo,
  applyMasteryDelta,
  createInitialMastery
} from './store.js?v=2';
import {
  evaluatePlacementTest,
  getSortedCategoriesByMastery,
  selectNextAdaptiveProblem
} from './adaptive.js?v=2';
import { ensurePyodide, onPyodideStatusChange } from './pyodideRunner.js?v=2';
import { renderRadarChartSVG } from './components/radarChart.js?v=2';
import { mountCodeEditor, escapeHtml } from './components/codeEditor.js?v=2';
import { icon } from './components/icons.js?v=2';

const appEl = document.getElementById('app');
const toastContainer = document.getElementById('toast-container');

let state = loadState();
let currentView = state.onboarded
  ? state.recommendedMode === 'adaptive'
    ? 'dojo'
    : 'roadmap'
  : 'welcome';

let activeLessonId = null;
let pyodideStatus = 'idle';
let testSession = null; // { mode: 'initial'|'post-plan'|'retake', questions, index, mcqAnswers, codingPassed, codingSkipped }
let dojoCurrent = null; // { problem, reason, cleared }

function getProblemCode(templateId) {
  const idx = PROBLEM_TEMPLATES.findIndex((p) => p.id === templateId);
  return `P-${String(idx + 1).padStart(2, '0')}`;
}

function getLessonCode(step) {
  return `L-${String(step).padStart(2, '0')}`;
}

function isBeginnerPlanComplete() {
  return state.completedLessons.length >= BEGINNER_LESSONS.length;
}

function showToast(message) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = message;
  toastContainer.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 0.2s ease';
    setTimeout(() => el.remove(), 220);
  }, 2400);
}

function navigate(view, opts = {}) {
  currentView = view;
  if (opts.lessonId) activeLessonId = opts.lessonId;
  if (view === 'dojo') {
    ensureDojoProblem(opts.forceNew || false);
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
  render();
}

function ensureDojoProblem(forceNew = false) {
  if (!forceNew && dojoCurrent && dojoCurrent.problem && !dojoCurrent.cleared) return;

  const prevTemplateId = dojoCurrent?.problem?.id || null;
  const picked = selectNextAdaptiveProblem(state, prevTemplateId);
  dojoCurrent = {
    problem: picked.problem,
    reason: picked.reason,
    cleared: false
  };
}

function startPlacementTest(mode = 'initial') {
  testSession = {
    mode,
    questions: generatePlacementQuestions(),
    index: 0,
    mcqAnswers: {},
    codingPassed: false,
    codingSkipped: false
  };
  navigate('placement');
}

function startFromZero() {
  const zeroBaseline = createInitialMastery(5);
  state.onboarded = true;
  state.recommendedMode = 'beginner';
  state.placementCompleted = false;
  state.mastery = { ...zeroBaseline };
  if (!state.initialMastery) {
    state.initialMastery = { ...zeroBaseline };
    state.initialSummary = {
      correctCount: 0,
      totalCount: 6,
      overallPercent: 0,
      startedFromZero: true
    };
  }
  saveState(state);
  showToast('ゼロから学ぶ12ステップの基礎プランを作成しました');
  navigate('roadmap');
}

function finishPlacementTest(codingPassed, codingSkipped) {
  const result = evaluatePlacementTest(
    testSession.mcqAnswers,
    codingPassed,
    codingSkipped
  );
  const mode = testSession.mode || 'initial';

  // Preserve the very first baseline for Before vs. After comparison
  if (!state.initialMastery) {
    state.initialMastery = { ...result.mastery };
    state.initialSummary = { ...result.summary };
  }

  state.onboarded = true;
  state.placementCompleted = true;
  state.lastDiagnosisMode = mode;
  state.mastery = result.mastery;
  state.placementSummary = result.summary;

  if (mode === 'post-plan') {
    state.postPlanDiagnosisCompleted = true;
    state.recommendedMode = 'adaptive';
  } else {
    state.recommendedMode = result.recommendedMode;
  }

  saveState(state);
  dojoCurrent = null;
  navigate('result');
}

function renderNavbar() {
  const { level } = getLevelInfo(state.xp);
  const pyLabel =
    pyodideStatus === 'ready'
      ? 'Pyodide READY'
      : pyodideStatus === 'loading'
      ? 'Pyodide 起動中'
      : pyodideStatus === 'error'
      ? 'Pyodide OFFLINE'
      : 'Pyodide 待機';

  return `
    <header class="navbar">
      <div class="navbar-inner">
        <button class="brand" data-nav="welcome">
          <span class="brand-mark">PY</span>
          <span class="brand-name">PyStep</span>
        </button>

        <nav class="nav-links" aria-label="メインナビゲーション">
          <button class="nav-btn ${currentView === 'welcome' ? 'active' : ''}" data-nav="welcome">
            ${icon('home', 'icon-sm')}<span>ホーム</span>
          </button>
          <button class="nav-btn ${currentView === 'roadmap' || currentView === 'lesson' ? 'active' : ''}" data-nav="roadmap">
            ${icon('map', 'icon-sm')}<span>基礎プラン</span>
          </button>
          <button class="nav-btn ${currentView === 'dojo' ? 'active' : ''}" data-nav="dojo">
            ${icon('target', 'icon-sm')}<span>弱点強化プラン</span>
          </button>
          <button class="nav-btn ${currentView === 'dashboard' || currentView === 'result' ? 'active' : ''}" data-nav="dashboard">
            ${icon('chart', 'icon-sm')}<span>スキル分析</span>
          </button>
        </nav>

        <div class="nav-stats">
          <span class="meta-chip mono ${pyodideStatus === 'ready' ? 'ready' : ''}" id="pyodide-status-pill">
            <span class="status-dot"></span>
            <span>${pyLabel}</span>
          </span>
          <span class="meta-chip mono tabular" id="nav-xp-pill" title="現在のレベルと経験値">
            ${icon('award', 'icon-sm')}
            <span>Lv.${level} · ${state.xp} XP</span>
          </span>
          <span class="meta-chip mono tabular" id="nav-streak-pill" title="連続クリア数">
            ${icon('flame', 'icon-sm')}
            <span>${state.streak}</span>
          </span>
        </div>
      </div>
    </header>
  `;
}

function renderWelcomeView() {
  const resumeStrip = state.onboarded
    ? `
      <div class="resume-strip">
        <div>
          <div style="font-weight:700; font-size:0.9rem; color:var(--ink);">前回の学習記録を復元しました</div>
          <div class="mono tabular" style="font-size:0.82rem; color:var(--ink-muted);">
            基礎レッスン ${state.completedLessons.length}/${BEGINNER_LESSONS.length} 完了 · 弱点強化クリア累計 ${state.totalDojoClears} 問 · ${state.xp} XP
          </div>
        </div>
        <div style="display:flex; gap:0.5rem;">
          <button class="btn btn-primary btn-sm" data-nav="${state.recommendedMode === 'adaptive' ? 'dojo' : 'roadmap'}">
            <span>学習を再開する</span>${icon('arrowRight', 'icon-sm')}
          </button>
          <button class="btn btn-secondary btn-sm" data-nav="dashboard">スキル分析</button>
        </div>
      </div>
    `
    : '';

  return `
    <main class="container">
      ${resumeStrip}
      <section class="welcome-grid">
        <div class="welcome-lead">
          <div>
            <h1>実力診断から始まる<br />Python 適応型学習ワークベンチ</h1>
            <p class="prose" style="margin:0;">
              インストールもアカウント登録も不要。まず約2分のレベル診断で6分野の習熟度を測定し、未経験の方には0から学ぶ12ステップの基礎プラン（完走後に卒業診断つき）を、経験者には毎回問題が変わる弱点強化プランを提供します。
            </p>
          </div>
          <div class="welcome-actions">
            <button class="btn btn-primary btn-lg" data-action="start-test" id="primary-start-cta">
              <span>レベル診断テストを始める</span>${icon('arrowRight', 'icon-sm')}
            </button>
            <button class="btn btn-secondary btn-lg" data-action="start-zero">
              <span>まったくの初めて（0から始める）</span>
            </button>
          </div>
        </div>

        <div class="welcome-specs">
          <div class="spec-row">
            <div class="spec-code tabular">STEP 01</div>
            <div>
              <h2>レベル診断テスト（全7問・毎回動的生成）</h2>
              <p>6つの基本領域から選択6問＋スキップ可能な実技1問を出題。基礎プラン完走後にも再診断で成長を比較できます。</p>
            </div>
          </div>
          <div class="spec-row">
            <div class="spec-code tabular">ROUTE A</div>
            <div>
              <h2>0から学ぶ基礎プラン（L-01 〜 L-12）</h2>
              <p>未経験者向け。短い解説とブラウザ実行で12ステップを完走後、卒業レベル診断で伸びを確認します。</p>
            </div>
          </div>
          <div class="spec-row">
            <div class="spec-code tabular">ROUTE B</div>
            <div>
              <h2>弱点強化プラン（毎回新規生成）</h2>
              <p>24種の問題テンプレートから数値・条件・テストケースを毎回ランダム生成。苦手分野を無限に鍛えられます。</p>
            </div>
          </div>
        </div>
      </section>

      <section class="welcome-footer-strip" aria-label="学習環境の特徴">
        <div class="footer-cell">
          <div class="footer-cell-title">${icon('terminal', 'icon-sm')}<span>ブラウザ完結 Python 3.11</span></div>
          <p>Pyodide（WebAssembly）により、環境構築なしで本物のPythonコードを実行・自動採点します。</p>
        </div>
        <div class="footer-cell">
          <div class="footer-cell-title">${icon('chart', 'icon-sm')}<span>初回 vs 完走後の成長を可視化</span></div>
          <p>基礎プラン完走後の卒業診断では、初回との習熟度比較をレーダー重ね合わせと増減値で確認できます。</p>
        </div>
        <div class="footer-cell">
          <div class="footer-cell-title">${icon('check', 'icon-sm')}<span>ローカル自動保存・ログイン不要</span></div>
          <p>進捗・XP・連続クリア数はブラウザのLocalStorageに保存され、いつでも続きから再開できます。</p>
        </div>
      </section>
    </main>
  `;
}

function renderPlacementView() {
  if (!testSession) {
    startPlacementTest('initial');
    return '';
  }

  const questions = testSession.questions;
  const total = questions.length;
  const q = questions[testSession.index];
  const cat = CATEGORY_MAP[q.category];
  const qCode = `Q-${String(testSession.index + 1).padStart(2, '0')}`;
  const progressPct = Math.round(((testSession.index + 1) / total) * 100);
  const testTitle =
    testSession.mode === 'post-plan'
      ? '基礎プラン完走・卒業レベル診断'
      : testSession.mode === 'retake'
      ? 'レベル診断テスト（再診断）'
      : 'レベル診断テスト';

  if (q.type === 'mcq') {
    const selectedIdx = testSession.mcqAnswers[q.id]?.selectedIndex;
    const letters = ['A', 'B', 'C', 'D'];
    return `
      <main class="container">
        <div class="test-wrap">
          <div class="sheet" style="overflow:hidden;">
            <div class="sheet-header">
              <span class="sheet-title mono tabular">${testTitle} · ${qCode} / 0${total}</span>
              <span class="code-tag accent">${icon(cat.iconKey, 'icon-sm')} ${cat.code} ${cat.name}</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill" style="width:${progressPct}%"></div>
            </div>
            <div class="sheet-pad">
              <h1 style="font-size:1.25rem;">${escapeHtml(q.prompt)}</h1>
              ${q.code ? `<pre class="code-block mono">${escapeHtml(q.code)}</pre>` : ''}

              <div class="options-list">
                ${q.options
                  .map(
                    (opt, idx) => `
                  <button class="option-btn ${selectedIdx === idx ? 'selected' : ''}" data-action="select-mcq" data-idx="${idx}">
                    <span class="option-letter">${letters[idx]}</span>
                    <span>${escapeHtml(opt)}</span>
                  </button>
                `
                  )
                  .join('')}
                <button class="option-btn ${selectedIdx === -1 ? 'selected' : ''}" data-action="select-mcq" data-idx="-1" style="color:var(--ink-muted);">
                  <span class="option-letter">?</span>
                  <span>まだ習っていない・わからない</span>
                </button>
              </div>

              <div style="display:flex; justify-content:space-between; align-items:center; margin-top:1.5rem;">
                <button class="btn btn-ghost" data-action="prev-q" ${testSession.index === 0 ? 'disabled' : ''}>
                  ${icon('arrowLeft', 'icon-sm')}<span>戻る</span>
                </button>
                <button class="btn btn-primary" data-action="next-q" ${selectedIdx === undefined ? 'disabled' : ''}>
                  <span>次の問題へ</span>${icon('arrowRight', 'icon-sm')}
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    `;
  }

  return `
    <main class="container">
      <div class="test-wrap">
        <div class="sheet" style="overflow:hidden;">
          <div class="sheet-header">
            <span class="sheet-title mono tabular">${testTitle} · ${qCode} / 0${total}（実技・スキップ可）</span>
            <span class="code-tag accent">${icon(cat.iconKey, 'icon-sm')} ${cat.code} ${cat.name}</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${progressPct}%"></div>
          </div>
          <div class="sheet-pad">
            <h1 style="font-size:1.2rem;">${escapeHtml(q.prompt)}</h1>
            <div id="placement-code-editor" style="margin-top:1rem;"></div>
            <div style="display:flex; justify-content:space-between; align-items:center; margin-top:1.25rem; flex-wrap:wrap; gap:0.75rem;">
              <button class="btn btn-ghost" data-action="prev-q">
                ${icon('arrowLeft', 'icon-sm')}<span>戻る</span>
              </button>
              <div style="display:flex; gap:0.65rem; flex-wrap:wrap;">
                <button class="btn btn-secondary" data-action="skip-coding">スキップして結果を見る</button>
                <button class="btn btn-pass" data-action="finish-coding" id="finish-coding-btn" ${testSession.codingPassed ? '' : 'style="display:none;"'}>
                  ${icon('check', 'icon-sm')}<span>合格 — 診断結果を見る</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  `;
}

function renderMasteryLegend() {
  return `
    <div class="mastery-legend">
      <span class="legend-item"><span class="legend-swatch mastery-bar-fill state-mastered"></span>習得 (70%+)</span>
      <span class="legend-item"><span class="legend-swatch mastery-bar-fill state-progress"></span>学習中 (30-69%)</span>
      <span class="legend-item"><span class="legend-swatch mastery-bar-fill state-weak"></span>要強化 (&lt;30%)</span>
    </div>
  `;
}

function renderMasteryBreakdown(mastery, baselineMastery = null) {
  const sorted = getSortedCategoriesByMastery(mastery);
  const weakIds = new Set(sorted.slice(0, 2).map((c) => c.id));

  return CATEGORIES.map((cat) => {
    const score = mastery[cat.id] ?? 0;
    const baseScore = baselineMastery ? baselineMastery[cat.id] ?? 0 : null;
    const delta = baseScore !== null ? score - baseScore : null;
    const isWeak = weakIds.has(cat.id) && score < 70;
    const isStrong = score >= 70;
    const stateCls = getMasteryStateClass(score);
    return `
      <div class="mastery-row">
        <div class="mastery-row-head">
          <span style="display:inline-flex; align-items:center; gap:0.45rem;">
            <span class="mono tabular" style="color:var(--ink-muted); font-size:0.8rem;">${cat.code}</span>
            ${icon(cat.iconKey, 'icon-sm')}
            <span>${cat.name}</span>
          </span>
          <div style="display:flex; align-items:center; gap:0.45rem; flex-wrap:wrap; justify-content:flex-end;">
            ${
              delta !== null
                ? `<span class="mono tabular" style="font-size:0.76rem; color:var(--ink-muted);">初回 ${baseScore}% →</span>
                   <span class="code-tag ${delta > 0 ? 'pass' : ''} mono tabular">${delta >= 0 ? `+${delta}%` : `${delta}%`}</span>`
                : ''
            }
            ${isWeak ? `<span class="code-tag fail">要強化</span>` : ''}
            ${isStrong ? `<span class="code-tag pass">習得</span>` : ''}
            <span class="mono tabular" style="font-weight:700; min-width:38px; text-align:right;">${score}%</span>
          </div>
        </div>
        <div class="mastery-bar">
          <div class="mastery-bar-fill ${stateCls}" style="width:${score}%;"></div>
        </div>
      </div>
    `;
  }).join('');
}

function renderResultView() {
  const summary = state.placementSummary || {
    correctCount: 0,
    totalCount: 6,
    overallPercent: 0
  };
  const isPostPlan = state.lastDiagnosisMode === 'post-plan';
  const showComparison =
    (isPostPlan || state.lastDiagnosisMode === 'retake') && Boolean(state.initialMastery);
  const baseline = showComparison ? state.initialMastery : null;
  const initPct = state.initialSummary?.overallPercent ?? 0;
  const overallDelta = summary.overallPercent - initPct;

  const isBeginner = !isPostPlan && state.recommendedMode === 'beginner';
  const weakCats = getSortedCategoriesByMastery(state.mastery).slice(0, 2);

  return `
    <main class="container">
      <section class="sheet sheet-pad" style="margin-bottom:1.25rem; display:flex; justify-content:space-between; align-items:center; gap:1.5rem; flex-wrap:wrap;">
        <div style="max-width:680px;">
          <h1>
            ${
              isPostPlan
                ? '基礎プラン完走・卒業レベル診断の成長レポート'
                : isBeginner
                ? 'おすすめルート：0から学ぶ「基礎プラン（12ステップ）」'
                : 'おすすめルート：「弱点強化プラン（毎回新規生成）」'
            }
          </h1>
          <div style="display:flex; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.75rem;">
            <span class="code-tag accent mono tabular">今回の正答率 ${summary.overallPercent}%（${summary.correctCount} / ${summary.totalCount} 問）</span>
            ${
              showComparison
                ? `<span class="code-tag ${overallDelta >= 0 ? 'pass' : 'warn'} mono tabular">初回 ${initPct}% → 今回 ${summary.overallPercent}%（${overallDelta >= 0 ? `+${overallDelta}%` : `${overallDelta}%`}）</span>`
                : ''
            }
            <span class="code-tag fail">次の重点対象：${weakCats.map((c) => c.name).join('・')}</span>
          </div>
          <p class="prose" style="margin:0;">
            ${
              isPostPlan
                ? `全12ステップの基礎プランお疲れさまでした！初回からの伸びを確認したうえで、残った弱点「${weakCats.map((c) => c.name).join('・')}」を中心に毎回問題が変わる弱点強化プランへ進みましょう。`
                : isBeginner
                ? 'Pythonの基礎構文から順番に動かしながら学べる12ステップのカリキュラムを用意しました。完了後は卒業レベル診断で成長を測り、弱点強化プランへ進めます。'
                : `基礎力は身についています。伸びしろの大きい「${weakCats.map((c) => c.name).join('・')}」を中心に、毎回新しく問題が生成される弱点強化プランから始めましょう。`
            }
          </p>
        </div>
        <div style="display:flex; flex-direction:column; gap:0.55rem; min-width:240px;">
          ${
            isBeginner
              ? `
                <button class="btn btn-primary btn-lg" data-nav="roadmap"><span>基礎プランを始める</span>${icon('arrowRight', 'icon-sm')}</button>
                <button class="btn btn-secondary" data-nav="dojo">弱点強化プランを見る</button>
              `
              : `
                <button class="btn btn-primary btn-lg" data-nav="dojo"><span>弱点強化プランを始める</span>${icon('arrowRight', 'icon-sm')}</button>
                <button class="btn btn-secondary" data-nav="roadmap">基礎プランを見る</button>
              `
          }
        </div>
      </section>

      <div class="result-grid">
        <section class="sheet">
          <div class="sheet-header">
            <span class="sheet-title">6分野スキルバランス${showComparison ? '（初回 vs 今回）' : ''}</span>
          </div>
          <div class="sheet-pad radar-wrap">
            ${renderRadarChartSVG(state.mastery, 290, baseline)}
            ${
              showComparison
                ? `
              <div class="mastery-legend" style="margin-top:0.5rem;">
                <span class="legend-item"><span style="width:16px; border-top:2px dashed #78716c; display:inline-block;"></span>初回（Before）</span>
                <span class="legend-item"><span style="width:16px; border-top:2px solid #0052cc; display:inline-block;"></span>今回（After）</span>
              </div>
            `
                : ''
            }
          </div>
        </section>

        <section class="sheet">
          <div class="sheet-header">
            <span class="sheet-title">分野別習熟度${showComparison ? '（成長比較）' : ''}</span>
            ${renderMasteryLegend()}
          </div>
          <div class="mastery-table">
            ${renderMasteryBreakdown(state.mastery, baseline)}
          </div>
        </section>
      </div>
    </main>
  `;
}

function renderRoadmapView() {
  const completedSet = new Set(state.completedLessons);
  const completedCount = completedSet.size;
  const totalCount = BEGINNER_LESSONS.length;
  const pct = Math.round((completedCount / totalCount) * 100);
  const allDone = completedCount >= totalCount;
  const nextLesson =
    BEGINNER_LESSONS.find((l) => !completedSet.has(l.id)) || BEGINNER_LESSONS[BEGINNER_LESSONS.length - 1];

  const groupsHtml = CATEGORIES.map((cat) => {
    const catLessons = BEGINNER_LESSONS.filter((l) => l.category === cat.id);
    const catDone = catLessons.filter((l) => completedSet.has(l.id)).length;
    return `
      <section class="roadmap-group">
        <div class="roadmap-group-head">
          <div style="display:flex; align-items:center; gap:0.5rem;">
            <span class="mono tabular" style="color:var(--accent); font-weight:700; font-size:0.84rem;">${cat.code}</span>
            ${icon(cat.iconKey, 'icon-sm')}
            <strong style="font-size:0.95rem;">${cat.name}</strong>
            <span style="font-size:0.82rem; color:var(--ink-muted);">— ${cat.description}</span>
          </div>
          <span class="mono tabular" style="font-size:0.8rem; font-weight:600; color:var(--ink-muted);">${catDone} / ${catLessons.length} 完了</span>
        </div>
        <div>
          ${catLessons
            .map((lesson) => {
              const isDone = completedSet.has(lesson.id);
              const isCurrent = !isDone && lesson.id === nextLesson.id;
              return `
                <button class="lesson-row ${isDone ? 'completed' : ''} ${isCurrent ? 'current' : ''}" data-action="open-lesson" data-lesson-id="${lesson.id}">
                  <span class="lesson-row-id tabular">${getLessonCode(lesson.step)}</span>
                  <div>
                    <div class="lesson-row-title">${escapeHtml(lesson.title)}</div>
                    <div class="lesson-row-desc">${escapeHtml(lesson.summary)}</div>
                  </div>
                  <div class="lesson-row-meta">
                    <span class="mono tabular" style="font-size:0.8rem; color:var(--ink-muted);">+${lesson.xp} XP</span>
                    ${
                      isDone
                        ? `<span class="code-tag pass">${icon('check', 'icon-sm')}完了</span>`
                        : isCurrent
                        ? `<span class="code-tag accent">次の課題</span>`
                        : `<span class="code-tag">未着手</span>`
                    }
                  </div>
                </button>
              `;
            })
            .join('')}
        </div>
      </section>
    `;
  }).join('');

  return `
    <main class="container">
      <section class="roadmap-summary">
        <div>
          <h1>ゼロから学ぶPython 基礎プラン（全12ステップ）</h1>
          <p class="prose" style="margin:0;">短い解説とハンズオン演習を1セットずつ進め、全12ステップ完了後に「卒業レベル診断テスト」で成長を確認します。</p>
        </div>
        <div style="min-width:270px;">
          <div style="display:flex; justify-content:space-between; font-size:0.84rem; font-weight:700; margin-bottom:0.4rem;">
            <span>完了進捗</span>
            <span class="mono tabular">${completedCount} / ${totalCount} (${pct}%)</span>
          </div>
          <div class="progress-track" style="margin-bottom:0.85rem;">
            <div class="progress-fill" style="width:${pct}%"></div>
          </div>
          ${
            allDone
              ? `<button class="btn btn-pass btn-sm" data-action="start-post-plan-test" style="width:100%;">
                  <span>全12ステップ完了 — 卒業レベル診断を受ける</span>${icon('arrowRight', 'icon-sm')}
                </button>`
              : `<button class="btn btn-primary btn-sm" data-action="open-lesson" data-lesson-id="${nextLesson.id}" style="width:100%;">${getLessonCode(nextLesson.step)} を続ける ${icon('arrowRight', 'icon-sm')}</button>`
          }
        </div>
      </section>

      ${groupsHtml}

      <section class="sheet sheet-pad" style="margin-top:1.25rem; display:flex; justify-content:space-between; align-items:center; gap:1rem; flex-wrap:wrap;">
        <div>
          <strong style="font-size:0.98rem;">FINAL STEP：卒業レベル診断テスト（全7問）</strong>
          <p style="margin:0.2rem 0 0; font-size:0.86rem; color:var(--ink-muted);">
            ${
              allDone
                ? '全12ステップを完走しました！最初の診断と同じ形式（毎回ランダム生成）で実力を測り、初回からの成長を比較しましょう。'
                : `L-01〜L-12をすべて終えると解放されます（現在 ${completedCount}/${totalCount} 完了）。`
            }
          </p>
        </div>
        <button class="btn ${allDone ? 'btn-pass' : 'btn-secondary'}" data-action="start-post-plan-test" ${allDone ? '' : 'disabled'}>
          <span>${state.postPlanDiagnosisCompleted ? '卒業レベル診断をもう一度受ける' : '卒業レベル診断を受ける'}</span>${icon('arrowRight', 'icon-sm')}
        </button>
      </section>
    </main>
  `;
}

function renderLessonView() {
  const lesson =
    BEGINNER_LESSONS.find((l) => l.id === activeLessonId) || BEGINNER_LESSONS[0];
  const cat = CATEGORY_MAP[lesson.category];
  const isDone = state.completedLessons.includes(lesson.id);
  const nextLesson = BEGINNER_LESSONS.find((l) => l.step === lesson.step + 1);
  const allDone = isBeginnerPlanComplete();

  return `
    <main class="container-wide">
      <div class="workspace-topbar">
        <button class="btn btn-secondary btn-sm" data-nav="roadmap">
          ${icon('arrowLeft', 'icon-sm')}<span>基礎プランに戻る</span>
        </button>
        <div style="display:flex; align-items:center; gap:0.5rem;">
          <span class="code-tag accent mono tabular">${getLessonCode(lesson.step)} / L-12</span>
          <span class="code-tag">${icon(cat.iconKey, 'icon-sm')} ${cat.name}</span>
        </div>
      </div>

      <div class="workspace-grid">
        <section class="spec-pane">
          <h1>${escapeHtml(lesson.title)}</h1>
          <div class="spec-meta-row">
            <span class="code-tag mono tabular">${getLessonCode(lesson.step)}</span>
            <span class="code-tag mono tabular">+${lesson.xp} XP</span>
            ${isDone ? `<span class="code-tag pass">${icon('check', 'icon-sm')}クリア済み</span>` : ''}
          </div>

          <p class="prose" style="margin:0 0 1rem;">${lesson.explanation}</p>

          <div style="font-size:0.8rem; font-weight:700; color:var(--ink-muted);">書き方の例</div>
          <pre class="code-block mono">${escapeHtml(lesson.exampleCode)}</pre>

          <div class="task-box">
            <div class="task-box-label">${icon('code', 'icon-sm')}<span>演習課題</span></div>
            <div style="font-size:0.94rem; font-weight:600; color:var(--ink);">${escapeHtml(lesson.task)}</div>
          </div>

          <div>
            <button type="button" class="btn btn-ghost btn-sm" data-action="toggle-hint">
              ${icon('lightbulb', 'icon-sm')}<span>ヒントを見る</span>
            </button>
            <div id="hint-content" style="display:none;">
              ${lesson.hints.map((h, i) => `<div class="hint-box"><strong>ヒント ${i + 1}:</strong> ${escapeHtml(h)}</div>`).join('')}
            </div>
          </div>
        </section>

        <div>
          <div id="lesson-editor-mount"></div>
          <div id="lesson-clear-slot">
            ${
              isDone
                ? `
              <div class="clear-banner">
                <div>
                  <h3>${getLessonCode(lesson.step)} はクリア済みです</h3>
                  <p>${allDone ? '全12ステップ完走！卒業レベル診断で成長を確かめましょう。' : '次のステップへ進んで基礎を固めましょう。'}</p>
                </div>
                ${
                  allDone
                    ? `<button class="btn btn-pass" data-action="start-post-plan-test"><span>卒業レベル診断テストを受ける</span>${icon('arrowRight', 'icon-sm')}</button>`
                    : nextLesson
                    ? `<button class="btn btn-pass" data-action="open-lesson" data-lesson-id="${nextLesson.id}"><span>次へ（${getLessonCode(nextLesson.step)}）</span>${icon('arrowRight', 'icon-sm')}</button>`
                    : `<button class="btn btn-secondary" data-nav="roadmap">残りのステップを確認する</button>`
                }
              </div>
            `
                : ''
            }
          </div>
        </div>
      </div>
    </main>
  `;
}

function renderSkillStrip(focusCategoryId) {
  return `
    <div class="skill-strip" aria-label="6分野の習熟度">
      ${CATEGORIES.map((cat) => {
        const score = state.mastery[cat.id] ?? 0;
        const isFocus = cat.id === focusCategoryId;
        const stateCls = getMasteryStateClass(score);
        return `
          <div class="skill-cell ${isFocus ? 'active-focus' : ''}">
            <div class="skill-cell-head">
              <span>${cat.code} ${cat.shortName}</span>
              <span class="mono tabular" style="color:var(--ink); font-weight:700;">${score}%</span>
            </div>
            <div class="mastery-bar" style="height:6px;">
              <div class="mastery-bar-fill ${stateCls}" style="width:${score}%;"></div>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

function renderDojoView() {
  ensureDojoProblem(false);
  const { problem, reason, cleared } = dojoCurrent;
  const cat = CATEGORY_MAP[problem.category];
  const pCode = getProblemCode(problem.id);
  const diffLabel =
    problem.difficulty === 'easy'
      ? { text: '初級', cls: 'pass' }
      : problem.difficulty === 'medium'
      ? { text: '中級', cls: 'warn' }
      : { text: 'チャレンジ', cls: 'fail' };

  return `
    <main class="container-wide">
      <div class="workspace-topbar">
        <div class="focus-bar ${reason.type === 'stretch' ? 'stretch' : ''}">
          ${icon('target', 'icon-sm')}
          <span>${escapeHtml(reason.text)}</span>
        </div>
        <div style="display:flex; gap:0.65rem; align-items:center;">
          <span id="dojo-solved-count" class="mono tabular" style="font-size:0.84rem; font-weight:600; color:var(--ink-muted);">
            累計クリア ${state.totalDojoClears} 問（${state.solvedProblems.length}/${PROBLEM_TEMPLATES.length} 種）
          </span>
          <button class="btn btn-secondary btn-sm" data-action="next-dojo-problem">
            ${icon('refresh', 'icon-sm')}<span>新しい問題へ切替</span>
          </button>
        </div>
      </div>

      <div id="dojo-mastery-strip">
        ${renderSkillStrip(problem.category)}
      </div>

      <div class="workspace-grid">
        <section class="spec-pane">
          <h1>${escapeHtml(problem.title)}</h1>
          <div class="spec-meta-row">
            <span class="code-tag accent mono tabular">${pCode}</span>
            <span class="code-tag mono tabular">${escapeHtml(problem.variantTag)}</span>
            <span class="code-tag">${icon(cat.iconKey, 'icon-sm')} ${cat.name}</span>
            <span class="code-tag ${diffLabel.cls}">${diffLabel.text}</span>
            <span class="mono tabular" style="margin-left:auto; font-size:0.8rem; font-weight:600; color:var(--ink-muted);">+${problem.xp} XP · 習熟度 +${problem.masteryGain}%</span>
          </div>

          <p class="prose" style="white-space:pre-line; margin:0 0 1rem;">${escapeHtml(problem.prompt)}</p>

          <div class="io-box">
            <div style="font-size:0.76rem; font-weight:700; color:var(--ink-muted); margin-bottom:0.35rem;">入出力仕様の例</div>
            <pre class="mono" style="margin:0; white-space:pre-wrap; color:var(--ink);">${escapeHtml(problem.examples)}</pre>
          </div>

          <div style="margin-top:1rem;">
            <button type="button" class="btn btn-ghost btn-sm" data-action="toggle-hint">
              ${icon('lightbulb', 'icon-sm')}<span>ヒントを見る</span>
            </button>
            <div id="hint-content" style="display:none;">
              ${problem.hints.map((h, i) => `<div class="hint-box"><strong>ヒント ${i + 1}:</strong> ${escapeHtml(h)}</div>`).join('')}
            </div>
          </div>
        </section>

        <div>
          <div id="dojo-editor-mount"></div>
          <div id="dojo-clear-slot">
            ${
              cleared
                ? `
              <div class="clear-banner">
                <div>
                  <h3>${pCode}（${escapeHtml(problem.variantTag)}）クリア</h3>
                  <p>最新の習熟度バランスから次の新しい問題を動的生成します。</p>
                </div>
                <button class="btn btn-pass" data-action="next-dojo-problem">
                  <span>次の新しい問題へ進む</span>${icon('arrowRight', 'icon-sm')}
                </button>
              </div>
            `
                : ''
            }
          </div>
        </div>
      </div>
    </main>
  `;
}

function renderDashboardView() {
  const { level, currentLevelXp, nextLevelXp } = getLevelInfo(state.xp);
  const weakCats = getSortedCategoriesByMastery(state.mastery).slice(0, 2);
  const hasBaseline = Boolean(state.initialMastery) && (state.postPlanDiagnosisCompleted || state.totalDojoClears > 0 || state.completedLessons.length > 0);

  return `
    <main class="container">
      <div style="display:flex; justify-content:space-between; align-items:flex-end; flex-wrap:wrap; gap:1rem; margin-bottom:1.25rem;">
        <div>
          <h1>スキル分析・学習状況</h1>
          <p style="margin:0; color:var(--ink-muted); font-size:0.92rem;">
            現在の重点強化対象：<strong>${weakCats.map((c) => `${c.code} ${c.name}`).join(' ／ ')}</strong>
          </p>
        </div>
        <div style="display:flex; gap:0.55rem; flex-wrap:wrap;">
          <button class="btn btn-primary btn-sm" data-nav="dojo">${icon('target', 'icon-sm')}<span>弱点強化プランへ</span></button>
          <button class="btn btn-secondary btn-sm" data-action="retake-test">${icon('refresh', 'icon-sm')}<span>レベル診断を受け直す</span></button>
        </div>
      </div>

      <div class="kpi-strip">
        <div class="kpi-cell">
          <div class="kpi-label">現在のレベル</div>
          <div class="kpi-value mono tabular">Lv.${level}</div>
          <div class="progress-track" style="margin:0.4rem 0;">
            <div class="progress-fill" style="width:${(currentLevelXp / nextLevelXp) * 100}%"></div>
          </div>
          <div class="kpi-sub mono tabular">累計 ${state.xp} XP（次レベルまで ${nextLevelXp - currentLevelXp} XP）</div>
        </div>
        <div class="kpi-cell">
          <div class="kpi-label">基礎プラン完了</div>
          <div class="kpi-value mono tabular">${state.completedLessons.length} / ${BEGINNER_LESSONS.length}</div>
          <div class="kpi-sub">${state.postPlanDiagnosisCompleted ? '卒業レベル診断 完了済み' : isBeginnerPlanComplete() ? '卒業レベル診断が受けられます' : 'L-01 〜 L-12 基礎カリキュラム'}</div>
        </div>
        <div class="kpi-cell">
          <div class="kpi-label">弱点強化プラン 累計クリア</div>
          <div class="kpi-value mono tabular">${state.totalDojoClears} 問</div>
          <div class="kpi-sub mono tabular">攻略済みテンプレート ${state.solvedProblems.length}/${PROBLEM_TEMPLATES.length} · 連続 ${state.streak}</div>
        </div>
      </div>

      <div class="result-grid">
        <section class="sheet">
          <div class="sheet-header">
            <span class="sheet-title">6分野スキルレーダー${hasBaseline ? '（初回 vs 現在）' : ''}</span>
          </div>
          <div class="sheet-pad radar-wrap">
            ${renderRadarChartSVG(state.mastery, 290, hasBaseline ? state.initialMastery : null)}
            ${
              hasBaseline
                ? `
              <div class="mastery-legend" style="margin-top:0.5rem;">
                <span class="legend-item"><span style="width:16px; border-top:2px dashed #78716c; display:inline-block;"></span>初回（Before）</span>
                <span class="legend-item"><span style="width:16px; border-top:2px solid #0052cc; display:inline-block;"></span>現在（After）</span>
              </div>
            `
                : ''
            }
          </div>
        </section>

        <section class="sheet">
          <div class="sheet-header">
            <span class="sheet-title">分野別習熟度</span>
            ${renderMasteryLegend()}
          </div>
          <div class="mastery-table">
            ${renderMasteryBreakdown(state.mastery, hasBaseline ? state.initialMastery : null)}
          </div>
        </section>
      </div>

      <div class="danger-zone">
        <div style="font-size:0.84rem; color:var(--ink-muted);">
          学習データはブラウザのLocalStorageにのみ保存されています。初期状態からやり直す場合のみリセットしてください。
        </div>
        <button class="btn btn-danger-outline btn-sm" data-action="reset-all">学習データをすべてリセット</button>
      </div>
    </main>
  `;
}

function render() {
  let bodyHtml = '';
  if (currentView === 'welcome') bodyHtml = renderWelcomeView();
  else if (currentView === 'placement') bodyHtml = renderPlacementView();
  else if (currentView === 'result') bodyHtml = renderResultView();
  else if (currentView === 'roadmap') bodyHtml = renderRoadmapView();
  else if (currentView === 'lesson') bodyHtml = renderLessonView();
  else if (currentView === 'dojo') bodyHtml = renderDojoView();
  else if (currentView === 'dashboard') bodyHtml = renderDashboardView();

  appEl.innerHTML = `${renderNavbar()}${bodyHtml}`;
  bindEvents();
  mountDynamicEditors();
}

function mountDynamicEditors() {
  const placementEditorEl = document.getElementById('placement-code-editor');
  if (placementEditorEl && testSession) {
    const q = testSession.questions[testSession.index];
    mountCodeEditor(placementEditorEl, {
      starterCode: q.starterCode,
      testCases: q.testCases,
      runButtonLabel: '実行して判定する',
      onPass: () => {
        testSession.codingPassed = true;
        const btn = document.getElementById('finish-coding-btn');
        if (btn) btn.style.display = 'inline-flex';
        showToast('実技問題に合格しました。診断結果を確認できます。');
      }
    });
  }

  const lessonEditorEl = document.getElementById('lesson-editor-mount');
  if (lessonEditorEl) {
    const lesson =
      BEGINNER_LESSONS.find((l) => l.id === activeLessonId) || BEGINNER_LESSONS[0];
    const nextLesson = BEGINNER_LESSONS.find((l) => l.step === lesson.step + 1);
    mountCodeEditor(lessonEditorEl, {
      starterCode: lesson.starterCode,
      solution: lesson.solution,
      testCases: lesson.testCases,
      runButtonLabel: '実行して採点する',
      onPass: () => {
        const alreadyDone = state.completedLessons.includes(lesson.id);
        if (!alreadyDone) {
          state.completedLessons.push(lesson.id);
          state.xp += lesson.xp;
          state.streak += 1;
          applyMasteryDelta(state, lesson.category, lesson.masteryGain);
          saveState(state);
          showToast(`${getLessonCode(lesson.step)} クリア (+${lesson.xp} XP)`);
        }

        const allDoneNow = isBeginnerPlanComplete();
        const slot = document.getElementById('lesson-clear-slot');
        if (slot) {
          slot.innerHTML = `
            <div class="clear-banner">
              <div>
                <h3>${allDoneNow ? '基礎プラン全12ステップ完走！' : `${getLessonCode(lesson.step)} クリア`}</h3>
                <p>${
                  allDoneNow
                    ? 'おめでとうございます！最初に受けたテストと同様の「卒業レベル診断テスト」で成長を確かめましょう。'
                    : alreadyDone
                    ? '復習完了です。'
                    : `+${lesson.xp} XP 獲得 — 「${CATEGORY_MAP[lesson.category].name}」の習熟度が上昇しました。`
                }</p>
              </div>
              ${
                allDoneNow
                  ? `<button class="btn btn-pass" data-action="start-post-plan-test"><span>卒業レベル診断テストを受ける</span>${icon('arrowRight', 'icon-sm')}</button>`
                  : nextLesson
                  ? `<button class="btn btn-pass" data-action="open-lesson" data-lesson-id="${nextLesson.id}"><span>次へ（${getLessonCode(nextLesson.step)}）</span>${icon('arrowRight', 'icon-sm')}</button>`
                  : `<button class="btn btn-secondary" data-nav="roadmap">基礎プラン一覧へ戻る</button>`
              }
            </div>
          `;
          bindEvents();
        }
        updateNavbarStats();
      }
    });
  }

  const dojoEditorEl = document.getElementById('dojo-editor-mount');
  if (dojoEditorEl && dojoCurrent) {
    const { problem } = dojoCurrent;
    const cat = CATEGORY_MAP[problem.category];
    const pCode = getProblemCode(problem.id);
    mountCodeEditor(dojoEditorEl, {
      starterCode: problem.starterCode,
      solution: problem.solution,
      testCases: problem.testCases,
      runButtonLabel: '提出して採点する',
      onPass: () => {
        const firstTemplateClear = !state.solvedProblems.includes(problem.id);
        if (firstTemplateClear) {
          state.solvedProblems.push(problem.id);
        }
        state.totalDojoClears += 1;
        const xpGain = problem.xp;
        const masteryGain = firstTemplateClear ? problem.masteryGain : Math.max(8, Math.round(problem.masteryGain * 0.6));
        state.xp += xpGain;
        state.streak += 1;
        applyMasteryDelta(state, problem.category, masteryGain);
        saveState(state);

        dojoCurrent.cleared = true;
        showToast(`${pCode}（${problem.variantTag}）クリア (+${xpGain} XP)`);

        const strip = document.getElementById('dojo-mastery-strip');
        if (strip) strip.innerHTML = renderSkillStrip(problem.category);
        const solvedCountEl = document.getElementById('dojo-solved-count');
        if (solvedCountEl) {
          solvedCountEl.textContent = `累計クリア ${state.totalDojoClears} 問（${state.solvedProblems.length}/${PROBLEM_TEMPLATES.length} 種）`;
        }
        updateNavbarStats();

        const slot = document.getElementById('dojo-clear-slot');
        if (slot) {
          slot.innerHTML = `
            <div class="clear-banner">
              <div>
                <h3>${pCode} クリア — 『${cat.name}』が ${state.mastery[problem.category]}% に上昇</h3>
                <p>+${xpGain} XP 獲得（連続クリア ${state.streak}）— 次のボタンで新しい問題を動的生成します。</p>
              </div>
              <button class="btn btn-pass" data-action="next-dojo-problem">
                <span>次の新しい問題へ進む</span>${icon('arrowRight', 'icon-sm')}
              </button>
            </div>
          `;
          bindEvents();
        }
      }
    });
  }
}

function updateNavbarStats() {
  const { level } = getLevelInfo(state.xp);
  const xpEl = document.getElementById('nav-xp-pill');
  const streakEl = document.getElementById('nav-streak-pill');
  if (xpEl) xpEl.innerHTML = `${icon('award', 'icon-sm')}<span>Lv.${level} · ${state.xp} XP</span>`;
  if (streakEl) streakEl.innerHTML = `${icon('flame', 'icon-sm')}<span>${state.streak}</span>`;
}

function bindEvents() {
  appEl.querySelectorAll('[data-nav]').forEach((el) => {
    el.onclick = () => navigate(el.dataset.nav);
  });

  appEl.querySelectorAll('[data-action="start-test"]').forEach((el) => {
    el.onclick = () => startPlacementTest('initial');
  });

  appEl.querySelectorAll('[data-action="retake-test"]').forEach((el) => {
    el.onclick = () => startPlacementTest('retake');
  });

  appEl.querySelectorAll('[data-action="start-post-plan-test"]').forEach((el) => {
    el.onclick = () => startPlacementTest('post-plan');
  });

  appEl.querySelectorAll('[data-action="start-zero"]').forEach((el) => {
    el.onclick = () => startFromZero();
  });

  appEl.querySelectorAll('[data-action="select-mcq"]').forEach((el) => {
    el.onclick = () => {
      const q = testSession.questions[testSession.index];
      const idx = Number(el.dataset.idx);
      testSession.mcqAnswers[q.id] = {
        category: q.category,
        selectedIndex: idx,
        correct: idx === q.correctIndex
      };
      render();
    };
  });

  appEl.querySelectorAll('[data-action="prev-q"]').forEach((el) => {
    el.onclick = () => {
      if (testSession.index > 0) {
        testSession.index -= 1;
        window.scrollTo({ top: 0, behavior: 'smooth' });
        render();
      }
    };
  });

  appEl.querySelectorAll('[data-action="next-q"]').forEach((el) => {
    el.onclick = () => {
      if (testSession.index < testSession.questions.length - 1) {
        testSession.index += 1;
        window.scrollTo({ top: 0, behavior: 'smooth' });
        render();
      }
    };
  });

  appEl.querySelectorAll('[data-action="skip-coding"]').forEach((el) => {
    el.onclick = () => finishPlacementTest(false, true);
  });

  appEl.querySelectorAll('[data-action="finish-coding"]').forEach((el) => {
    el.onclick = () => finishPlacementTest(true, false);
  });

  appEl.querySelectorAll('[data-action="open-lesson"]').forEach((el) => {
    el.onclick = () => navigate('lesson', { lessonId: el.dataset.lessonId });
  });

  appEl.querySelectorAll('[data-action="toggle-hint"]').forEach((el) => {
    el.onclick = () => {
      const box = document.getElementById('hint-content');
      if (!box) return;
      const open = box.style.display !== 'none';
      box.style.display = open ? 'none' : 'block';
      el.innerHTML = `${icon('lightbulb', 'icon-sm')}<span>${open ? 'ヒントを見る' : 'ヒントを隠す'}</span>`;
    };
  });

  appEl.querySelectorAll('[data-action="next-dojo-problem"]').forEach((el) => {
    el.onclick = () => {
      ensureDojoProblem(true);
      render();
      showToast('新しい問題を動的生成しました');
    };
  });

  appEl.querySelectorAll('[data-action="reset-all"]').forEach((el) => {
    el.onclick = () => {
      if (confirm('これまでの学習履歴・XP・習熟度をすべてリセットしますか？')) {
        state = resetState();
        dojoCurrent = null;
        showToast('学習データをリセットしました');
        navigate('welcome');
      }
    };
  });
}

onPyodideStatusChange((status) => {
  pyodideStatus = status;
  const pill = document.getElementById('pyodide-status-pill');
  if (!pill) return;
  pill.className = `meta-chip mono ${status === 'ready' ? 'ready' : ''}`;
  const label =
    status === 'ready'
      ? 'Pyodide READY'
      : status === 'loading'
      ? 'Pyodide 起動中'
      : status === 'error'
      ? 'Pyodide OFFLINE'
      : 'Pyodide 待機';
  pill.innerHTML = `<span class="status-dot"></span><span>${label}</span>`;
});

render();
setTimeout(() => {
  ensurePyodide().catch(() => {});
}, 800);

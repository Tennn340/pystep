import { CATEGORIES, CATEGORY_MAP, getMasteryStateClass } from './data/categories.js';
import { PLACEMENT_QUESTIONS } from './data/placementTest.js';
import { BEGINNER_LESSONS } from './data/lessons.js';
import { ADAPTIVE_PROBLEMS } from './data/problems.js';
import {
  loadState,
  saveState,
  resetState,
  getLevelInfo,
  applyMasteryDelta,
  createInitialMastery
} from './store.js';
import {
  evaluatePlacementTest,
  getSortedCategoriesByMastery,
  selectNextAdaptiveProblem
} from './adaptive.js';
import { ensurePyodide, onPyodideStatusChange } from './pyodideRunner.js';
import { renderRadarChartSVG } from './components/radarChart.js';
import { mountCodeEditor, escapeHtml } from './components/codeEditor.js';
import { icon } from './components/icons.js';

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
let testSession = null;
let dojoCurrent = null;

function getProblemCode(problemId) {
  const idx = ADAPTIVE_PROBLEMS.findIndex((p) => p.id === problemId);
  return `P-${String(idx + 1).padStart(2, '0')}`;
}

function getLessonCode(step) {
  return `L-${String(step).padStart(2, '0')}`;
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
  if (!forceNew && dojoCurrent && dojoCurrent.problem) return;

  if (!forceNew && state.currentAdaptiveProblemId) {
    const existing = ADAPTIVE_PROBLEMS.find((p) => p.id === state.currentAdaptiveProblemId);
    if (existing && !state.solvedProblems.includes(existing.id)) {
      dojoCurrent = {
        problem: existing,
        reason: state.lastAdaptiveReason || {
          type: 'weakness',
          text: `弱点強化ターゲット：『${CATEGORY_MAP[existing.category].name}』を重点出題中`
        },
        cleared: false
      };
      return;
    }
  }

  const prevId = dojoCurrent?.problem?.id || null;
  const picked = selectNextAdaptiveProblem(state, prevId);
  dojoCurrent = {
    problem: picked.problem,
    reason: picked.reason,
    cleared: false
  };
  state.currentAdaptiveProblemId = picked.problem.id;
  state.lastAdaptiveReason = picked.reason;
  saveState(state);
}

function startPlacementTest() {
  testSession = {
    index: 0,
    mcqAnswers: {},
    codingPassed: false,
    codingSkipped: false
  };
  navigate('placement');
}

function startFromZero() {
  state.onboarded = true;
  state.recommendedMode = 'beginner';
  state.placementCompleted = false;
  state.mastery = createInitialMastery(5);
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
  state.onboarded = true;
  state.placementCompleted = true;
  state.mastery = result.mastery;
  state.recommendedMode = result.recommendedMode;
  state.placementSummary = result.summary;
  state.currentAdaptiveProblemId = null;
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
            ${icon('target', 'icon-sm')}<span>弱点強化道場</span>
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
            基礎レッスン ${state.completedLessons.length}/${BEGINNER_LESSONS.length} 完了 · 道場クリア ${state.solvedProblems.length}/${ADAPTIVE_PROBLEMS.length} 問 · ${state.xp} XP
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
              インストールもアカウント登録も不要。まず約2分のレベル診断で6分野の習熟度を測定し、未経験の方には0から学ぶ12ステップの基礎プランを、経験者には弱点分野を重点出題するプログラミング道場を提供します。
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
              <h2>レベル診断テスト（全7問・約2分）</h2>
              <p>6つの基本領域から選択6問＋スキップ可能な実技1問を出題。今の得意・苦手を6軸スコアで可視化します。</p>
            </div>
          </div>
          <div class="spec-row">
            <div class="spec-code tabular">ROUTE A</div>
            <div>
              <h2>0から学ぶ基礎プラン（L-01 〜 L-12）</h2>
              <p>未経験者向け。短い解説を読みながらブラウザ上でPythonを書き、自動テストをクリアして1ステップずつ進みます。</p>
            </div>
          </div>
          <div class="spec-row">
            <div class="spec-code tabular">ROUTE B</div>
            <div>
              <h2>弱点強化アダプティブ道場（P-01 〜 P-18）</h2>
              <p>経験者向け。習熟度が低い分野を優先的に出題し、1問クリアするたびに最新の弱点に合わせた次の課題が現れます。</p>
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
          <div class="footer-cell-title">${icon('chart', 'icon-sm')}<span>6分野の習熟度を常時更新</span></div>
          <p>基本・条件分岐・繰り返し・リスト/辞書・関数・アルゴリズムの伸びをレーダーと数値で確認できます。</p>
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
    startPlacementTest();
    return '';
  }

  const total = PLACEMENT_QUESTIONS.length;
  const q = PLACEMENT_QUESTIONS[testSession.index];
  const cat = CATEGORY_MAP[q.category];
  const qCode = `Q-${String(testSession.index + 1).padStart(2, '0')}`;
  const progressPct = Math.round(((testSession.index + 1) / total) * 100);

  if (q.type === 'mcq') {
    const selectedIdx = testSession.mcqAnswers[q.id]?.selectedIndex;
    const letters = ['A', 'B', 'C', 'D'];
    return `
      <main class="container">
        <div class="test-wrap">
          <div class="sheet" style="overflow:hidden;">
            <div class="sheet-header">
              <span class="sheet-title mono tabular">レベル診断テスト · ${qCode} / 0${total}</span>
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
            <span class="sheet-title mono tabular">レベル診断テスト · ${qCode} / 0${total}（実技・スキップ可）</span>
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

function renderMasteryBreakdown(mastery) {
  const sorted = getSortedCategoriesByMastery(mastery);
  const weakIds = new Set(sorted.slice(0, 2).map((c) => c.id));

  return CATEGORIES.map((cat) => {
    const score = mastery[cat.id] ?? 0;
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
          <div style="display:flex; align-items:center; gap:0.5rem;">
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
  const isBeginner = state.recommendedMode === 'beginner';
  const weakCats = getSortedCategoriesByMastery(state.mastery).slice(0, 2);

  return `
    <main class="container">
      <section class="sheet sheet-pad" style="margin-bottom:1.25rem; display:flex; justify-content:space-between; align-items:center; gap:1.5rem; flex-wrap:wrap;">
        <div style="max-width:680px;">
          <h1>
            ${
              isBeginner
                ? 'おすすめルート：0から学ぶ「基礎プラン（12ステップ）」'
                : 'おすすめルート：「弱点強化アダプティブ道場」'
            }
          </h1>
          <div style="display:flex; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.75rem;">
            <span class="code-tag accent mono tabular">正答率 ${summary.overallPercent}%（${summary.correctCount} / ${summary.totalCount} 問）</span>
            <span class="code-tag fail">重点対象：${weakCats.map((c) => c.name).join('・')}</span>
          </div>
          <p class="prose" style="margin:0;">
            ${
              isBeginner
                ? 'Pythonの基礎構文から順番に動かしながら学べる12ステップのカリキュラムを用意しました。完了後はそのまま弱点強化道場へ進めます。'
                : `基礎力は身についています。伸びしろの大きい「${weakCats.map((c) => c.name).join('・')}」を中心に、1問クリアするたびに次の課題が自動選定される道場から始めましょう。`
            }
          </p>
        </div>
        <div style="display:flex; flex-direction:column; gap:0.55rem; min-width:240px;">
          ${
            isBeginner
              ? `
                <button class="btn btn-primary btn-lg" data-nav="roadmap"><span>基礎プランを始める</span>${icon('arrowRight', 'icon-sm')}</button>
                <button class="btn btn-secondary" data-nav="dojo">弱点強化道場を見る</button>
              `
              : `
                <button class="btn btn-primary btn-lg" data-nav="dojo"><span>弱点強化道場を始める</span>${icon('arrowRight', 'icon-sm')}</button>
                <button class="btn btn-secondary" data-nav="roadmap">基礎プランで復習する</button>
              `
          }
        </div>
      </section>

      <div class="result-grid">
        <section class="sheet">
          <div class="sheet-header">
            <span class="sheet-title">6分野スキルバランス</span>
          </div>
          <div class="sheet-pad radar-wrap">
            ${renderRadarChartSVG(state.mastery, 290)}
          </div>
        </section>

        <section class="sheet">
          <div class="sheet-header">
            <span class="sheet-title">分野別習熟度</span>
            ${renderMasteryLegend()}
          </div>
          <div class="mastery-table">
            ${renderMasteryBreakdown(state.mastery)}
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
          <p class="prose" style="margin:0;">短い解説とハンズオン演習を1セットずつ進め、基本構文から関数の設計までを順番に身につけます。</p>
        </div>
        <div style="min-width:260px;">
          <div style="display:flex; justify-content:space-between; font-size:0.84rem; font-weight:700; margin-bottom:0.4rem;">
            <span>完了進捗</span>
            <span class="mono tabular">${completedCount} / ${totalCount} (${pct}%)</span>
          </div>
          <div class="progress-track" style="margin-bottom:0.85rem;">
            <div class="progress-fill" style="width:${pct}%"></div>
          </div>
          ${
            completedCount === totalCount
              ? `<button class="btn btn-pass btn-sm" data-nav="dojo" style="width:100%;">基礎プラン完了 — 弱点強化道場へ ${icon('arrowRight', 'icon-sm')}</button>`
              : `<button class="btn btn-primary btn-sm" data-action="open-lesson" data-lesson-id="${nextLesson.id}" style="width:100%;">${getLessonCode(nextLesson.step)} を続ける ${icon('arrowRight', 'icon-sm')}</button>`
          }
        </div>
      </section>

      ${groupsHtml}
    </main>
  `;
}

function renderLessonView() {
  const lesson =
    BEGINNER_LESSONS.find((l) => l.id === activeLessonId) || BEGINNER_LESSONS[0];
  const cat = CATEGORY_MAP[lesson.category];
  const isDone = state.completedLessons.includes(lesson.id);
  const nextLesson = BEGINNER_LESSONS.find((l) => l.step === lesson.step + 1);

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
                  <p>次のステップへ進んで基礎を固めましょう。</p>
                </div>
                ${
                  nextLesson
                    ? `<button class="btn btn-pass" data-action="open-lesson" data-lesson-id="${nextLesson.id}"><span>次へ（${getLessonCode(nextLesson.step)}）</span>${icon('arrowRight', 'icon-sm')}</button>`
                    : `<button class="btn btn-primary" data-nav="dojo"><span>弱点強化道場へ進む</span>${icon('arrowRight', 'icon-sm')}</button>`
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
            クリア済み ${state.solvedProblems.length} / ${ADAPTIVE_PROBLEMS.length} 問
          </span>
          <button class="btn btn-secondary btn-sm" data-action="next-dojo-problem">
            ${icon('refresh', 'icon-sm')}<span>別の問題に切替</span>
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
                  <h3>${pCode} クリア — ${cat.name} の習熟度が更新されました</h3>
                  <p>最新の習熟度バランスから次の問題を自動選定します。</p>
                </div>
                <button class="btn btn-pass" data-action="next-dojo-problem">
                  <span>次の問題へ進む</span>${icon('arrowRight', 'icon-sm')}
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
          <button class="btn btn-primary btn-sm" data-nav="dojo">${icon('target', 'icon-sm')}<span>弱点強化道場へ</span></button>
          <button class="btn btn-secondary btn-sm" data-action="start-test">${icon('refresh', 'icon-sm')}<span>診断テストを受け直す</span></button>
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
          <div class="kpi-sub">L-01 〜 L-12 基礎カリキュラム</div>
        </div>
        <div class="kpi-cell">
          <div class="kpi-label">弱点強化道場クリア</div>
          <div class="kpi-value mono tabular">${state.solvedProblems.length} / ${ADAPTIVE_PROBLEMS.length}</div>
          <div class="kpi-sub mono tabular">連続クリア数：${state.streak}</div>
        </div>
      </div>

      <div class="result-grid">
        <section class="sheet">
          <div class="sheet-header">
            <span class="sheet-title">6分野スキルレーダー</span>
          </div>
          <div class="sheet-pad radar-wrap">
            ${renderRadarChartSVG(state.mastery, 290)}
          </div>
        </section>

        <section class="sheet">
          <div class="sheet-header">
            <span class="sheet-title">分野別習熟度</span>
            ${renderMasteryLegend()}
          </div>
          <div class="mastery-table">
            ${renderMasteryBreakdown(state.mastery)}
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
    const q = PLACEMENT_QUESTIONS[testSession.index];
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

        const slot = document.getElementById('lesson-clear-slot');
        if (slot) {
          slot.innerHTML = `
            <div class="clear-banner">
              <div>
                <h3>${getLessonCode(lesson.step)} クリア</h3>
                <p>${alreadyDone ? '復習完了です。' : `+${lesson.xp} XP 獲得 — 「${CATEGORY_MAP[lesson.category].name}」の習熟度が上昇しました。`}</p>
              </div>
              ${
                nextLesson
                  ? `<button class="btn btn-pass" data-action="open-lesson" data-lesson-id="${nextLesson.id}"><span>次へ（${getLessonCode(nextLesson.step)}）</span>${icon('arrowRight', 'icon-sm')}</button>`
                  : `<button class="btn btn-primary" data-nav="dojo"><span>基礎プラン完了 — 弱点強化道場へ</span>${icon('arrowRight', 'icon-sm')}</button>`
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
        const firstTime = !state.solvedProblems.includes(problem.id);
        if (firstTime) {
          state.solvedProblems.push(problem.id);
        }
        const xpGain = firstTime ? problem.xp : Math.round(problem.xp * 0.4);
        const masteryGain = firstTime ? problem.masteryGain : 8;
        state.xp += xpGain;
        state.streak += 1;
        applyMasteryDelta(state, problem.category, masteryGain);
        state.currentAdaptiveProblemId = null;
        saveState(state);

        dojoCurrent.cleared = true;
        showToast(`${pCode} クリア (+${xpGain} XP / ${cat.shortName} +${masteryGain}%)`);

        const strip = document.getElementById('dojo-mastery-strip');
        if (strip) strip.innerHTML = renderSkillStrip(problem.category);
        const solvedCountEl = document.getElementById('dojo-solved-count');
        if (solvedCountEl) {
          solvedCountEl.textContent = `クリア済み ${state.solvedProblems.length} / ${ADAPTIVE_PROBLEMS.length} 問`;
        }
        updateNavbarStats();

        const slot = document.getElementById('dojo-clear-slot');
        if (slot) {
          slot.innerHTML = `
            <div class="clear-banner">
              <div>
                <h3>${pCode} クリア — 『${cat.name}』が ${state.mastery[problem.category]}% に上昇</h3>
                <p>+${xpGain} XP 獲得（連続クリア ${state.streak}）— 最新の習熟度から次の問題を出題できます。</p>
              </div>
              <button class="btn btn-pass" data-action="next-dojo-problem">
                <span>次の問題へ進む</span>${icon('arrowRight', 'icon-sm')}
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
    el.onclick = () => startPlacementTest();
  });

  appEl.querySelectorAll('[data-action="start-zero"]').forEach((el) => {
    el.onclick = () => startFromZero();
  });

  appEl.querySelectorAll('[data-action="select-mcq"]').forEach((el) => {
    el.onclick = () => {
      const q = PLACEMENT_QUESTIONS[testSession.index];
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
      if (testSession.index < PLACEMENT_QUESTIONS.length - 1) {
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
      showToast('最新の習熟度に合わせて新しい問題を出題しました');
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

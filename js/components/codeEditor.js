import { runPythonWithTests, getPyodideStatus } from '../pyodideRunner.js';
import { icon } from './icons.js';

export function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Mounts an interactive Python code editor + Pyodide runner into containerEl.
 */
export function mountCodeEditor(containerEl, {
  starterCode = '',
  solution = '',
  testCases = [],
  runButtonLabel = '実行して採点する',
  onPass = () => {}
}) {
  let isRunning = false;
  let passedOnce = false;

  containerEl.innerHTML = `
    <div class="editor-panel">
      <div class="editor-header">
        <div style="display:flex; align-items:center; gap:0.5rem;">
          ${icon('terminal', 'icon-sm')}
          <span class="mono" style="font-weight:600;">main.py</span>
          <span class="mono" style="color:#9ca3af; font-size:0.75rem;">Python 3.11 (Pyodide)</span>
        </div>
        <div style="display:flex; gap:0.4rem;">
          <button type="button" class="editor-header-btn" data-action="reset">リセット</button>
          ${solution ? `<button type="button" class="editor-header-btn" data-action="solution">模範解答を挿入</button>` : ''}
        </div>
      </div>
      <div class="editor-body">
        <div class="editor-gutter mono tabular" data-role="gutter">1</div>
        <textarea class="editor-textarea mono" data-role="textarea" aria-label="Pythonコードエディタ" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off"></textarea>
      </div>
      <div class="editor-actions">
        <span class="editor-shortcut mono">Ctrl+Enter: 実行 / Tab: スペース4つ</span>
        <button type="button" class="btn btn-primary btn-sm" data-action="run">
          ${icon('play', 'icon-sm')}
          <span>${escapeHtml(runButtonLabel)}</span>
        </button>
      </div>
    </div>

    <div class="console-panel" data-role="console">
      <div class="console-head">
        <span>実行結果・自動テスト判定</span>
        <span data-role="status-text" class="mono tabular" style="font-weight:500; color:var(--ink-muted);">待機中</span>
      </div>
      <div class="console-body">
        <div class="console-output mono" data-role="stdout">（実行すると標準出力がここに表示されます）</div>
        <div data-role="error-wrap"></div>
        <div data-role="tests"></div>
      </div>
    </div>
  `;

  const textarea = containerEl.querySelector('[data-role="textarea"]');
  const gutter = containerEl.querySelector('[data-role="gutter"]');
  const runBtn = containerEl.querySelector('[data-action="run"]');
  const resetBtn = containerEl.querySelector('[data-action="reset"]');
  const solutionBtn = containerEl.querySelector('[data-action="solution"]');
  const stdoutEl = containerEl.querySelector('[data-role="stdout"]');
  const errorWrap = containerEl.querySelector('[data-role="error-wrap"]');
  const testsEl = containerEl.querySelector('[data-role="tests"]');
  const statusText = containerEl.querySelector('[data-role="status-text"]');

  textarea.value = starterCode;

  const updateGutter = () => {
    const lines = textarea.value.split('\n').length;
    gutter.textContent = Array.from({ length: Math.max(lines, 8) }, (_, i) => i + 1).join('\n');
  };
  updateGutter();

  textarea.addEventListener('input', updateGutter);
  textarea.addEventListener('scroll', () => {
    gutter.scrollTop = textarea.scrollTop;
  });

  textarea.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      textarea.value =
        textarea.value.substring(0, start) + '    ' + textarea.value.substring(end);
      textarea.selectionStart = textarea.selectionEnd = start + 4;
      updateGutter();
    } else if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      handleRun();
    }
  });

  resetBtn.addEventListener('click', () => {
    textarea.value = starterCode;
    updateGutter();
    stdoutEl.textContent = '（初期コードへリセットしました）';
    errorWrap.innerHTML = '';
    testsEl.innerHTML = '';
    statusText.textContent = '待機中';
  });

  if (solutionBtn) {
    solutionBtn.addEventListener('click', () => {
      textarea.value = solution;
      updateGutter();
      statusText.textContent = '模範解答をセットしました';
    });
  }

  async function handleRun() {
    if (isRunning) return;
    isRunning = true;
    runBtn.disabled = true;
    const pyStatus = getPyodideStatus();
    runBtn.innerHTML = `<span>${pyStatus === 'ready' ? '実行中...' : 'Python起動中...'}</span>`;
    statusText.textContent =
      pyStatus === 'ready'
        ? 'テスト実行中...'
        : '初回のみPyodideを読み込んでいます...';
    errorWrap.innerHTML = '';
    testsEl.innerHTML = '';

    try {
      const res = await runPythonWithTests(textarea.value, testCases);
      stdoutEl.textContent = res.stdout ? res.stdout : '（標準出力なし）';

      if (res.error) {
        errorWrap.innerHTML = `
          <div class="console-error mono">${escapeHtml(res.error.trim())}</div>
          ${res.friendlyError ? `<div class="friendly-error">${escapeHtml(res.friendlyError.replace(/^💡\s*/, ''))}</div>` : ''}
        `;
        statusText.textContent = 'ERROR';
      } else {
        const passedCount = res.results.filter((r) => r.passed).length;
        statusText.textContent = `${passedCount}/${res.results.length} PASSED`;

        testsEl.innerHTML = `
          <table class="test-table">
            <thead>
              <tr>
                <th style="width:76px;">判定</th>
                <th>テスト項目</th>
                <th>詳細</th>
              </tr>
            </thead>
            <tbody>
              ${res.results
                .map(
                  (r) => `
                <tr>
                  <td>
                    <span class="verdict-pill ${r.passed ? 'pass' : 'fail'}">
                      ${icon(r.passed ? 'check' : 'x', 'icon-sm')}
                      ${r.passed ? 'PASS' : 'FAIL'}
                    </span>
                  </td>
                  <td style="font-weight:600; color:var(--ink);">${escapeHtml(r.label)}</td>
                  <td class="mono" style="font-size:0.8rem; color:${r.passed ? 'var(--ink-muted)' : 'var(--fail)'};">
                    ${r.passed ? '一致' : `期待: ${escapeHtml(r.expected)} / 実際: ${escapeHtml(r.actual)}`}
                  </td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>
        `;

        if (res.allPassed && !passedOnce) {
          passedOnce = true;
          onPass(res);
        }
      }
    } catch (err) {
      errorWrap.innerHTML = `<div class="console-error">${escapeHtml(err.message || String(err))}</div>`;
      statusText.textContent = 'FAILED';
    } finally {
      isRunning = false;
      runBtn.disabled = false;
      runBtn.innerHTML = `${icon('play', 'icon-sm')}<span>${escapeHtml(runButtonLabel)}</span>`;
    }
  }

  runBtn.addEventListener('click', handleRun);

  return {
    getCode: () => textarea.value
  };
}

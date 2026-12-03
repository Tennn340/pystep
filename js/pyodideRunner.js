let pyodideInstance = null;
let pyodidePromise = null;
let statusListeners = [];
let currentStatus = 'idle'; // 'idle' | 'loading' | 'ready' | 'error'

export function getPyodideStatus() {
  return currentStatus;
}

export function onPyodideStatusChange(fn) {
  statusListeners.push(fn);
  fn(currentStatus);
  return () => {
    statusListeners = statusListeners.filter((l) => l !== fn);
  };
}

function setStatus(next) {
  currentStatus = next;
  statusListeners.forEach((fn) => fn(next));
}

export async function ensurePyodide() {
  if (pyodideInstance) return pyodideInstance;
  if (pyodidePromise) return pyodidePromise;

  setStatus('loading');
  pyodidePromise = (async () => {
    try {
      // Wait for global loadPyodide script if deferred
      let attempts = 0;
      while (typeof window.loadPyodide !== 'function' && attempts < 80) {
        await new Promise((r) => setTimeout(r, 100));
        attempts++;
      }
      if (typeof window.loadPyodide !== 'function') {
        throw new Error('Pyodideスクリプトの読み込みに失敗しました。インターネット接続を確認してください。');
      }
      pyodideInstance = await window.loadPyodide({
        indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/'
      });
      setStatus('ready');
      return pyodideInstance;
    } catch (err) {
      setStatus('error');
      pyodidePromise = null;
      throw err;
    }
  })();

  return pyodidePromise;
}

export function translatePythonError(errorText) {
  if (!errorText) return null;
  if (errorText.includes('SyntaxError')) {
    return '💡 文法エラー（SyntaxError）：コロン「:」やカッコ「()」、クォート「""」の閉じ忘れがないか確認してみましょう。';
  }
  if (errorText.includes('IndentationError')) {
    return '💡 インデントエラー（IndentationError）：if文やfor文、defの中の字下げ（スペース4つ）が揃っているか確認しましょう。';
  }
  if (errorText.includes('NameError')) {
    return '💡 名前エラー（NameError）：変数名や関数名のスペルミス、または定義する前に使っていないか確認しましょう。';
  }
  if (errorText.includes('TypeError')) {
    return '💡 型エラー（TypeError）：文字列と数値をそのまま足したり、関数の引数の数が違っていないか確認しましょう。';
  }
  if (errorText.includes('IndexError')) {
    return '💡 インデックスエラー（IndexError）：リストの範囲外の番号にアクセスしています。長さ（len）を確認しましょう。';
  }
  if (errorText.includes('KeyError')) {
    return '💡 キーエラー（KeyError）：辞書に存在しないキーを参照しています。キー名や .get() の利用を確認しましょう。';
  }
  if (errorText.includes('ZeroDivisionError')) {
    return '💡 ゼロ除算エラー（ZeroDivisionError）：0で割り算をしています。割る数が0にならないか確認しましょう。';
  }
  return null;
}

/**
 * Run user Python code and optionally evaluate testCases.
 * testCase formats:
 *  - { type: 'stdout', expected: 'Hello', label: '...' }
 *  - { type: 'stdout_contains', expected: '...', label: '...' }
 *  - { type: 'function', fnName: 'add', args: [2, 3], expected: 5, label: '...' }
 *  - { type: 'variable', varName: 'x', expected: 10, label: '...' }
 */
export async function runPythonWithTests(userCode, testCases = []) {
  const pyodide = await ensurePyodide();

  const payload = JSON.stringify({
    code: userCode,
    tests: testCases
  });

  pyodide.globals.set('_pystep_payload', payload);

  const harness = `
import sys, io, json, traceback

_data = json.loads(_pystep_payload)
_code = _data["code"]
_tests = _data["tests"]

_stdout_buf = io.StringIO()
_stderr_buf = io.StringIO()
_old_stdout, _old_stderr = sys.stdout, sys.stderr
sys.stdout, sys.stderr = _stdout_buf, _stderr_buf

_ns = {}
_runtime_error = None
_results = []

try:
    exec(_code, _ns)
except Exception:
    _runtime_error = traceback.format_exc()
finally:
    sys.stdout, sys.stderr = _old_stdout, _old_stderr

_captured_stdout = _stdout_buf.getvalue()
_captured_stderr = _stderr_buf.getvalue()

if _runtime_error is None:
    for _tc in _tests:
        _t = _tc.get("type")
        _label = _tc.get("label", "テスト")
        try:
            if _t == "stdout":
                _actual = _captured_stdout.strip()
                _expected = str(_tc["expected"]).strip()
                _ok = (_actual == _expected)
                _results.append({
                    "label": _label,
                    "passed": _ok,
                    "expected": _expected,
                    "actual": _actual
                })
            elif _t == "stdout_contains":
                _actual = _captured_stdout.strip()
                _expected = str(_tc["expected"]).strip()
                _ok = (_expected in _actual)
                _results.append({
                    "label": _label,
                    "passed": _ok,
                    "expected": f"「{_expected}」を含む出力",
                    "actual": _actual
                })
            elif _t == "variable":
                _vname = _tc["varName"]
                if _vname not in _ns:
                    _results.append({
                        "label": _label,
                        "passed": False,
                        "expected": repr(_tc["expected"]),
                        "actual": f"変数 {_vname} が定義されていません"
                    })
                else:
                    _actual = _ns[_vname]
                    _ok = (_actual == _tc["expected"])
                    _results.append({
                        "label": _label,
                        "passed": _ok,
                        "expected": repr(_tc["expected"]),
                        "actual": repr(_actual)
                    })
            elif _t == "function":
                _fn_name = _tc["fnName"]
                if _fn_name not in _ns or not callable(_ns[_fn_name]):
                    _results.append({
                        "label": _label,
                        "passed": False,
                        "expected": repr(_tc["expected"]),
                        "actual": f"関数 {_fn_name} が定義されていません"
                    })
                else:
                    _fn_buf = io.StringIO()
                    sys.stdout = _fn_buf
                    try:
                        _ret = _ns[_fn_name](*_tc.get("args", []))
                    finally:
                        sys.stdout = _old_stdout
                    _ok = (_ret == _tc["expected"])
                    _results.append({
                        "label": _label,
                        "passed": _ok,
                        "expected": repr(_tc["expected"]),
                        "actual": repr(_ret)
                    })
        except Exception as _e:
            _results.append({
                "label": _label,
                "passed": False,
                "expected": repr(_tc.get("expected")),
                "actual": f"実行エラー: {type(_e).__name__}: {_e}"
            })

json.dumps({
    "stdout": _captured_stdout,
    "stderr": _captured_stderr,
    "error": _runtime_error,
    "results": _results
}, ensure_ascii=False)
`;

  const rawResult = await pyodide.runPythonAsync(harness);
  const parsed = JSON.parse(rawResult);
  const allPassed =
    !parsed.error &&
    parsed.results.length > 0 &&
    parsed.results.every((r) => r.passed);

  return {
    ...parsed,
    allPassed,
    friendlyError: translatePythonError(parsed.error || parsed.stderr)
  };
}

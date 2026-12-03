export const BEGINNER_LESSONS = [
  // 1. 基本・変数・演算
  {
    id: 'lesson-1',
    step: 1,
    category: 'basics',
    title: '画面に文字を表示しよう（print）',
    summary: 'Pythonの最初の命令 print() を使って文字を出力します。',
    explanation: `Pythonで画面に文字を表示するには <code class="inline-code">print()</code> を使います。文字（文字列）は <code class="inline-code">" "</code> または <code class="inline-code">' '</code> で囲みます。`,
    exampleCode: `print("こんにちは、Python！")\nprint(100)`,
    task: '画面に「Hello, Python!」と表示するコードを書いて実行してみましょう。',
    starterCode: `# 下の行に print("Hello, Python!") と書いてみましょう\n`,
    hints: [
      'print() のカッコの中に "Hello, Python!" を入れます。',
      '大文字・小文字やカンマ、ビックリマークもそのまま書いてみてください。'
    ],
    solution: `print("Hello, Python!")`,
    xp: 20,
    masteryGain: 25,
    testCases: [
      {
        type: 'stdout',
        expected: 'Hello, Python!',
        label: '「Hello, Python!」が出力される'
      }
    ]
  },
  {
    id: 'lesson-2',
    step: 2,
    category: 'basics',
    title: '変数と計算を使おう',
    summary: 'データに名前をつける「変数」と四則演算を学びます。',
    explanation: `変数を使うと、数値や文字に名前をつけて保存できます。<code class="inline-code">+</code>（足し算）、<code class="inline-code">-</code>（引き算）、<code class="inline-code">*</code>（掛け算）、<code class="inline-code">/</code>（割り算）で計算できます。`,
    exampleCode: `price = 120\ncount = 3\ntotal = price * count\nprint(total)  # 360`,
    task: '変数 price に 150、count に 4 を代入し、合計金額を計算して変数 total に入れ、print(total) で出力してください。',
    starterCode: `price = 150\ncount = 4\n# ここで total を計算して print しましょう\n`,
    hints: [
      '掛け算は *（アスタリスク）を使います。total = price * count',
      '最後に print(total) を書いて出力します。'
    ],
    solution: `price = 150\ncount = 4\ntotal = price * count\nprint(total)`,
    xp: 25,
    masteryGain: 25,
    testCases: [
      { type: 'variable', varName: 'total', expected: 600, label: '変数 total が 600 になっている' },
      { type: 'stdout', expected: '600', label: '「600」が出力される' }
    ]
  },

  // 2. 条件分岐
  {
    id: 'lesson-3',
    step: 3,
    category: 'conditionals',
    title: 'if文で条件によって処理を変えよう',
    summary: '条件に合うときだけ実行する if / else の基本です。',
    explanation: `<code class="inline-code">if 条件:</code> のあとにスペース4つで字下げ（インデント）して書くと、条件が成り立つときだけ実行されます。成り立たないときは <code class="inline-code">else:</code> のブロックが動きます。`,
    exampleCode: `age = 20\nif age >= 18:\n    print("大人")\nelse:\n    print("未成年")`,
    task: '変数 score が 80 以上なら "合格"、そうでなければ "不合格" と出力するコードを書いてください（score = 85 のままでOKです）。',
    starterCode: `score = 85\n# if / else を使って "合格" または "不合格" を出力しましょう\n`,
    hints: [
      '「80以上」は score >= 80 と書きます。',
      'if score >= 80: の次の行はスペース4つ空けて print("合格") と書きます。'
    ],
    solution: `score = 85\nif score >= 80:\n    print("合格")\nelse:\n    print("不合格")`,
    xp: 25,
    masteryGain: 25,
    testCases: [
      { type: 'stdout', expected: '合格', label: 'score=85 のとき「合格」が出力される' }
    ]
  },
  {
    id: 'lesson-4',
    step: 4,
    category: 'conditionals',
    title: 'elifで3つ以上の条件を分けよう',
    summary: '複数の条件を順番にチェックする elif をマスターします。',
    explanation: `条件が3つ以上あるときは <code class="inline-code">elif</code>（else ifの略）を使います。上から順番に判定され、最初に成り立ったブロックだけが実行されます。`,
    exampleCode: `temp = 25\nif temp >= 30:\n    print("暑い")\nelif temp >= 20:\n    print("快適")\nelse:\n    print("寒い")`,
    task: '整数 num が 0より大きければ "正"、0なら "ゼロ"、0より小さければ "負" と出力してください（num = 0 の状態でテストします）。',
    starterCode: `num = 0\n# if / elif / else を書いてみましょう\n`,
    hints: [
      '等しいかどうかの比較は = ではなく == を使います（num == 0）。',
      'if num > 0: / elif num == 0: / else: の3つに分けてみましょう。'
    ],
    solution: `num = 0\nif num > 0:\n    print("正")\nelif num == 0:\n    print("ゼロ")\nelse:\n    print("負")`,
    xp: 30,
    masteryGain: 25,
    testCases: [
      { type: 'stdout', expected: 'ゼロ', label: 'num=0 のとき「ゼロ」が出力される' }
    ]
  },

  // 3. 繰り返し
  {
    id: 'lesson-5',
    step: 5,
    category: 'loops',
    title: 'for文とrangeで繰り返そう',
    summary: '決まった回数だけ処理を繰り返す for 文の基本です。',
    explanation: `<code class="inline-code">for i in range(1, 6):</code> と書くと、変数 <code class="inline-code">i</code> に 1, 2, 3, 4, 5 が順番に入り、ブロックの中が繰り返されます（終わりの数 6 は含まれません）。`,
    exampleCode: `for i in range(1, 4):\n    print(i)\n# 出力:\n# 1\n# 2\n# 3`,
    task: 'for文と range を使って、1から5までの合計を変数 total に計算し、最後に print(total) で出力してください。',
    starterCode: `total = 0\n# 1から5までを total に足しましょう\n\nprint(total)`,
    hints: [
      '1から5まで繰り返すには range(1, 6) を使います。',
      'ループの中で total += i（または total = total + i）と書きます。'
    ],
    solution: `total = 0\nfor i in range(1, 6):\n    total += i\nprint(total)`,
    xp: 30,
    masteryGain: 25,
    testCases: [
      { type: 'variable', varName: 'total', expected: 15, label: '変数 total が 15 になっている' },
      { type: 'stdout', expected: '15', label: '「15」が出力される' }
    ]
  },
  {
    id: 'lesson-6',
    step: 6,
    category: 'loops',
    title: 'for文とif文を組み合わせよう',
    summary: '繰り返しの中で特定の条件のものだけを処理します。',
    explanation: `ループの中に <code class="inline-code">if</code> 文を入れると、「偶数だけを足す」といった実践的な処理が簡単に書けます。偶数判定は「2で割った余りが0」つまり <code class="inline-code">i % 2 == 0</code> です。`,
    exampleCode: `for i in range(1, 6):\n    if i % 2 == 0:\n        print(i)  # 2 と 4 が出力される`,
    task: '1から10までの整数のうち「偶数だけ」を合計して変数 even_sum に入れ、print(even_sum) で出力してください。',
    starterCode: `even_sum = 0\nfor i in range(1, 11):\n    # i が偶数のときだけ even_sum に足しましょう\n    pass\n\nprint(even_sum)`,
    hints: [
      'pass を消して if i % 2 == 0: を書きます。',
      'if の中をさらにスペース4つ下げて even_sum += i と書きます。'
    ],
    solution: `even_sum = 0\nfor i in range(1, 11):\n    if i % 2 == 0:\n        even_sum += i\nprint(even_sum)`,
    xp: 35,
    masteryGain: 25,
    testCases: [
      { type: 'variable', varName: 'even_sum', expected: 30, label: 'even_sum が 30 (2+4+6+8+10) になっている' },
      { type: 'stdout', expected: '30', label: '「30」が出力される' }
    ]
  },

  // 4. データ構造
  {
    id: 'lesson-7',
    step: 7,
    category: 'collections',
    title: 'リスト（list）で複数データをまとめよう',
    summary: 'データの並びを扱うリストの作成・追加・取り出しを学びます。',
    explanation: `リストは <code class="inline-code">[10, 20, 30]</code> のように角カッコで作ります。<code class="inline-code">.append(値)</code> で末尾に追加でき、<code class="inline-code">len(リスト)</code> で要素数を調べられます。`,
    exampleCode: `colors = ["red", "blue"]\ncolors.append("green")\nprint(colors[0])     # red\nprint(len(colors))   # 3`,
    task: 'リスト items = ["pen", "book"] の末尾に "bag" を追加し、リストの長さ（要素数）を print で出力してください。',
    starterCode: `items = ["pen", "book"]\n# "bag" を追加して、長さを出力しましょう\n`,
    hints: [
      'items.append("bag") で末尾に追加できます。',
      '長さは print(len(items)) で出力できます。'
    ],
    solution: `items = ["pen", "book"]\nitems.append("bag")\nprint(len(items))`,
    xp: 30,
    masteryGain: 25,
    testCases: [
      { type: 'variable', varName: 'items', expected: ['pen', 'book', 'bag'], label: 'items に "bag" が追加されている' },
      { type: 'stdout', expected: '3', label: '長さ「3」が出力される' }
    ]
  },
  {
    id: 'lesson-8',
    step: 8,
    category: 'collections',
    title: '辞書（dict）でキーと値を管理しよう',
    summary: '名前（キー）と値のペアでデータを管理する辞書を学びます。',
    explanation: `辞書は <code class="inline-code">{"apple": 100, "banana": 150}</code> のようにキーと値をセットで保存します。<code class="inline-code">辞書[キー]</code> で値を取り出したり、新しく追加できます。`,
    exampleCode: `user = {"name": "Ken", "age": 22}\nuser["city"] = "Tokyo"\nprint(user["name"])  # Ken`,
    task: '辞書 prices = {"apple": 120, "orange": 80} に "grape": 200 を追加し、apple と grape の合計金額を print で出力してください。',
    starterCode: `prices = {"apple": 120, "orange": 80}\n# "grape" に 200 を追加し、apple と grape の合計を出力しましょう\n`,
    hints: [
      'prices["grape"] = 200 で辞書に追加できます。',
      'print(prices["apple"] + prices["grape"]) で合計を出力できます。'
    ],
    solution: `prices = {"apple": 120, "orange": 80}\nprices["grape"] = 200\nprint(prices["apple"] + prices["grape"])`,
    xp: 35,
    masteryGain: 25,
    testCases: [
      { type: 'stdout', expected: '320', label: '合計「320」が出力される' }
    ]
  },

  // 5. 関数
  {
    id: 'lesson-9',
    step: 9,
    category: 'functions',
    title: '関数を定義して使ってみよう（def）',
    summary: '処理に名前をつけて再利用できる「関数」の基本を学びます。',
    explanation: `<code class="inline-code">def 関数名(引数):</code> で関数を作り、<code class="inline-code">return 結果</code> で値を返します。一度作れば何度でも呼び出せます！`,
    exampleCode: `def square(x):\n    return x * x\n\nprint(square(5))  # 25`,
    task: '2つの数 a, b を受け取り、その合計を返す関数 add(a, b) を作成してください。',
    starterCode: `def add(a, b):\n    # a と b の合計を return で返しましょう\n    pass\n`,
    hints: [
      'pass を消して return a + b と書きます。',
      'print ではなく return を使うのがポイントです！'
    ],
    solution: `def add(a, b):\n    return a + b`,
    xp: 35,
    masteryGain: 25,
    testCases: [
      { type: 'function', fnName: 'add', args: [3, 5], expected: 8, label: 'add(3, 5) が 8 を返す' },
      { type: 'function', fnName: 'add', args: [-2, 10], expected: 8, label: 'add(-2, 10) が 8 を返す' }
    ]
  },
  {
    id: 'lesson-10',
    step: 10,
    category: 'functions',
    title: '関数の中で条件分岐を使おう',
    summary: '引数に応じて返す値を変える実践的な関数を作ります。',
    explanation: `関数の中に <code class="inline-code">if / else</code> を書くと、入力に応じた判定ロジックをきれいに部品化できます。`,
    exampleCode: `def is_adult(age):\n    if age >= 18:\n        return True\n    return False`,
    task: '整数 n を受け取り、偶数なら "even"、奇数なら "odd" を返す関数 check_parity(n) を作ってください。',
    starterCode: `def check_parity(n):\n    # 偶数なら "even"、奇数なら "odd" を返しましょう\n    pass\n`,
    hints: [
      'n % 2 == 0 なら偶数です。',
      'if n % 2 == 0: return "even" else: return "odd"'
    ],
    solution: `def check_parity(n):\n    if n % 2 == 0:\n        return "even"\n    else:\n        return "odd"`,
    xp: 40,
    masteryGain: 25,
    testCases: [
      { type: 'function', fnName: 'check_parity', args: [4], expected: 'even', label: 'check_parity(4) == "even"' },
      { type: 'function', fnName: 'check_parity', args: [7], expected: 'odd', label: 'check_parity(7) == "odd"' },
      { type: 'function', fnName: 'check_parity', args: [0], expected: 'even', label: 'check_parity(0) == "even"' }
    ]
  },

  // 6. 実践・アルゴリズム
  {
    id: 'lesson-11',
    step: 11,
    category: 'algorithms',
    title: 'リストの中から条件に合うものを数えよう',
    summary: 'ループ＋条件分岐＋リストを組み合わせた集計パターンです。',
    explanation: `実務でもよく使う「カウントパターン」です。最初に <code class="inline-code">count = 0</code> を用意し、ループで条件に合う要素に出会うたびに <code class="inline-code">count += 1</code> します。`,
    exampleCode: `def count_positive(nums):\n    count = 0\n    for n in nums:\n        if n > 0:\n            count += 1\n    return count`,
    task: '点数のリスト scores を受け取り、60点以上の人数を返す関数 count_pass(scores) を作ってください。',
    starterCode: `def count_pass(scores):\n    count = 0\n    # 60点以上の数を数えて返しましょう\n    return count\n`,
    hints: [
      'for s in scores: で1つずつ点数を取り出します。',
      'if s >= 60: のときに count += 1 を実行します。'
    ],
    solution: `def count_pass(scores):\n    count = 0\n    for s in scores:\n        if s >= 60:\n            count += 1\n    return count`,
    xp: 45,
    masteryGain: 25,
    testCases: [
      { type: 'function', fnName: 'count_pass', args: [[50, 60, 85, 40, 90]], expected: 3, label: '[50, 60, 85, 40, 90] → 3人' },
      { type: 'function', fnName: 'count_pass', args: [[10, 20]], expected: 0, label: '[10, 20] → 0人' }
    ]
  },
  {
    id: 'lesson-12',
    step: 12,
    category: 'algorithms',
    title: '【卒業課題】合計と平均をまとめて計算しよう',
    summary: 'ここまで学んだ知識を総動員するミニ総合課題です！',
    explanation: `最後に、リスト・関数・条件分岐を組み合わせた総合課題にチャレンジしましょう！空のリストが渡されたときの安全チェック（<code class="inline-code">if len(nums) == 0:</code>）も意識するとプロっぽいコードになります。`,
    exampleCode: `nums = [10, 20, 30]\nprint(sum(nums) / len(nums))  # 20.0`,
    task: '数値のリスト nums を受け取り、平均値（小数含む）を返す関数 calc_average(nums) を作ってください。もしリストが空なら 0 を返してください。',
    starterCode: `def calc_average(nums):\n    # 空リストなら 0、そうでなければ平均値を返しましょう\n    pass\n`,
    hints: [
      '最初に if len(nums) == 0: return 0 を書くと安全です。',
      '合計は sum(nums)、個数は len(nums) で求められます。'
    ],
    solution: `def calc_average(nums):\n    if len(nums) == 0:\n        return 0\n    return sum(nums) / len(nums)`,
    xp: 60,
    masteryGain: 30,
    testCases: [
      { type: 'function', fnName: 'calc_average', args: [[10, 20, 30]], expected: 20, label: 'calc_average([10, 20, 30]) == 20.0' },
      { type: 'function', fnName: 'calc_average', args: [[5, 10]], expected: 7.5, label: 'calc_average([5, 10]) == 7.5' },
      { type: 'function', fnName: 'calc_average', args: [[]], expected: 0, label: '空リスト [] → 0' }
    ]
  }
];

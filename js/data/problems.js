export const ADAPTIVE_PROBLEMS = [
  // ================= BASICS =================
  {
    id: 'prob-basics-1',
    category: 'basics',
    difficulty: 'easy',
    title: '税込価格の計算',
    prompt: '税抜価格 price（整数）を受け取り、消費税10%を加えた税込価格（整数、小数点以下切り捨て）を返す関数 calc_tax_price(price) を実装してください。',
    examples: 'calc_tax_price(1000) -> 1100\ncalc_tax_price(155) -> 170',
    starterCode: `def calc_tax_price(price):\n    # ヒント: int() や // を使うと整数になります\n    pass\n`,
    hints: [
      'price * 110 // 100 とすると浮動小数点誤差なく切り捨て計算ができます。',
      'int(price * 1.1) でも大抵は動きますが、整数演算 price * 110 // 100 がより安全です。'
    ],
    solution: `def calc_tax_price(price):\n    return price * 110 // 100`,
    xp: 35,
    masteryGain: 20,
    testCases: [
      { type: 'function', fnName: 'calc_tax_price', args: [1000], expected: 1100, label: '1000円 → 1100円' },
      { type: 'function', fnName: 'calc_tax_price', args: [155], expected: 170, label: '155円 → 170円' },
      { type: 'function', fnName: 'calc_tax_price', args: [0], expected: 0, label: '0円 → 0円' }
    ]
  },
  {
    id: 'prob-basics-2',
    category: 'basics',
    difficulty: 'medium',
    title: '秒数を「分と秒」に変換',
    prompt: '秒数 total_seconds（0以上の整数）を受け取り、"M分S秒" の形式の文字列を返す関数 format_time(total_seconds) を実装してください。',
    examples: 'format_time(125) -> "2分5秒"\nformat_time(60) -> "1分0秒"',
    starterCode: `def format_time(total_seconds):\n    # //（商）と %（余り）を使ってみましょう\n    pass\n`,
    hints: [
      '分は total_seconds // 60、秒は total_seconds % 60 で求められます。',
      'f"{minutes}分{seconds}秒" のように f文字列 を使うとスッキリ書けます。'
    ],
    solution: `def format_time(total_seconds):\n    m = total_seconds // 60\n    s = total_seconds % 60\n    return f"{m}分{s}秒"`,
    xp: 45,
    masteryGain: 22,
    testCases: [
      { type: 'function', fnName: 'format_time', args: [125], expected: '2分5秒', label: '125秒 → "2分5秒"' },
      { type: 'function', fnName: 'format_time', args: [60], expected: '1分0秒', label: '60秒 → "1分0秒"' },
      { type: 'function', fnName: 'format_time', args: [45], expected: '0分45秒', label: '45秒 → "0分45秒"' }
    ]
  },
  {
    id: 'prob-basics-3',
    category: 'basics',
    difficulty: 'hard',
    title: 'メールアドレスのマスク処理',
    prompt: 'メールアドレス email を受け取り、@より前の先頭2文字だけ残して残りを "*" に置き換える関数 mask_email(email) を作ってください（@より前は2文字以上あるものとします）。',
    examples: 'mask_email("tanaka@example.com") -> "ta****@example.com"\nmask_email("ab@test.jp") -> "ab@test.jp"',
    starterCode: `def mask_email(email):\n    # split("@") とスライスを活用しましょう\n    pass\n`,
    hints: [
      'local, domain = email.split("@") で @ の前後を分けられます。',
      'local[:2] + "*" * (len(local) - 2) + "@" + domain で組み立てられます。'
    ],
    solution: `def mask_email(email):\n    local, domain = email.split("@")\n    masked = local[:2] + "*" * (len(local) - 2)\n    return f"{masked}@{domain}"`,
    xp: 60,
    masteryGain: 25,
    testCases: [
      { type: 'function', fnName: 'mask_email', args: ['tanaka@example.com'], expected: 'ta****@example.com', label: 'tanaka@example.com' },
      { type: 'function', fnName: 'mask_email', args: ['ab@test.jp'], expected: 'ab@test.jp', label: '2文字のみ ab@test.jp' },
      { type: 'function', fnName: 'mask_email', args: ['python@dev.io'], expected: 'py****@dev.io', label: 'python@dev.io' }
    ]
  },

  // ================= CONDITIONALS =================
  {
    id: 'prob-cond-1',
    category: 'conditionals',
    difficulty: 'easy',
    title: '映画館のチケット料金',
    prompt: '年齢 age を受け取り、料金を返す関数 ticket_price(age) を実装してください。\n・12歳以下：800円\n・13歳〜64歳：1800円\n・65歳以上：1200円',
    examples: 'ticket_price(10) -> 800\nticket_price(30) -> 1800\nticket_price(70) -> 1200',
    starterCode: `def ticket_price(age):\n    pass\n`,
    hints: [
      'if age <= 12: / elif age >= 65: / else: のように分岐させましょう。'
    ],
    solution: `def ticket_price(age):\n    if age <= 12:\n        return 800\n    elif age >= 65:\n        return 1200\n    else:\n        return 1800`,
    xp: 35,
    masteryGain: 20,
    testCases: [
      { type: 'function', fnName: 'ticket_price', args: [12], expected: 800, label: '12歳 → 800' },
      { type: 'function', fnName: 'ticket_price', args: [13], expected: 1800, label: '13歳 → 1800' },
      { type: 'function', fnName: 'ticket_price', args: [65], expected: 1200, label: '65歳 → 1200' }
    ]
  },
  {
    id: 'prob-cond-2',
    category: 'conditionals',
    difficulty: 'medium',
    title: 'うるう年（閏年）の判定',
    prompt: '西暦 year を受け取り、うるう年なら True、そうでなければ False を返す関数 is_leap_year(year) を実装してください。\nルール：4で割り切れる年はうるう年。ただし100で割り切れる年は平年。ただし400で割り切れる年はうるう年。',
    examples: 'is_leap_year(2024) -> True\nis_leap_year(1900) -> False\nis_leap_year(2000) -> True',
    starterCode: `def is_leap_year(year):\n    pass\n`,
    hints: [
      '例外の大きい条件（400で割り切れる → 100で割り切れる → 4で割り切れる）の順に書くと簡単です。',
      'if year % 400 == 0: return True / elif year % 100 == 0: return False / ...'
    ],
    solution: `def is_leap_year(year):\n    if year % 400 == 0:\n        return True\n    if year % 100 == 0:\n        return False\n    return year % 4 == 0`,
    xp: 45,
    masteryGain: 22,
    testCases: [
      { type: 'function', fnName: 'is_leap_year', args: [2024], expected: true, label: '2024年 → True' },
      { type: 'function', fnName: 'is_leap_year', args: [1900], expected: false, label: '1900年 → False' },
      { type: 'function', fnName: 'is_leap_year', args: [2000], expected: true, label: '2000年 → True' },
      { type: 'function', fnName: 'is_leap_year', args: [2023], expected: false, label: '2023年 → False' }
    ]
  },
  {
    id: 'prob-cond-3',
    category: 'conditionals',
    difficulty: 'hard',
    title: '三角形の成立と種類判定',
    prompt: '3辺の長さ a, b, c を受け取り、三角形が作れないなら "invalid"、正三角形なら "equilateral"、二等辺三角形なら "isosceles"、それ以外の三角形なら "scalene" を返す関数 triangle_type(a, b, c) を実装してください。',
    examples: 'triangle_type(3, 3, 3) -> "equilateral"\ntriangle_type(1, 2, 10) -> "invalid"',
    starterCode: `def triangle_type(a, b, c):\n    pass\n`,
    hints: [
      '三角形の成立条件は「すべての辺が正」かつ「2辺の和が残りの1辺より大きい」ことです。',
      'sorted([a, b, c]) で小さい順に並べると、x + y <= z で不成立チェックが一発で書けます！'
    ],
    solution: `def triangle_type(a, b, c):\n    x, y, z = sorted([a, b, c])\n    if x <= 0 or x + y <= z:\n        return "invalid"\n    if x == y == z:\n        return "equilateral"\n    if x == y or y == z:\n        return "isosceles"\n    return "scalene"`,
    xp: 60,
    masteryGain: 25,
    testCases: [
      { type: 'function', fnName: 'triangle_type', args: [3, 3, 3], expected: 'equilateral', label: '(3,3,3) → equilateral' },
      { type: 'function', fnName: 'triangle_type', args: [3, 4, 3], expected: 'isosceles', label: '(3,4,3) → isosceles' },
      { type: 'function', fnName: 'triangle_type', args: [3, 4, 5], expected: 'scalene', label: '(3,4,5) → scalene' },
      { type: 'function', fnName: 'triangle_type', args: [1, 2, 3], expected: 'invalid', label: '(1,2,3) → invalid' }
    ]
  },

  // ================= LOOPS =================
  {
    id: 'prob-loops-1',
    category: 'loops',
    difficulty: 'easy',
    title: '3の倍数の合計',
    prompt: '正の整数 n を受け取り、1から n までの整数のうち「3の倍数」の合計を返す関数 sum_multiples_of_3(n) を実装してください。',
    examples: 'sum_multiples_of_3(10) -> 18  (3 + 6 + 9)\nsum_multiples_of_3(2) -> 0',
    starterCode: `def sum_multiples_of_3(n):\n    pass\n`,
    hints: [
      'for i in range(1, n + 1): で 1〜n を回します。',
      'if i % 3 == 0: で3の倍数かどうか判定できます。'
    ],
    solution: `def sum_multiples_of_3(n):\n    total = 0\n    for i in range(1, n + 1):\n        if i % 3 == 0:\n            total += i\n    return total`,
    xp: 35,
    masteryGain: 20,
    testCases: [
      { type: 'function', fnName: 'sum_multiples_of_3', args: [10], expected: 18, label: 'n=10 → 18' },
      { type: 'function', fnName: 'sum_multiples_of_3', args: [9], expected: 18, label: 'n=9 → 18' },
      { type: 'function', fnName: 'sum_multiples_of_3', args: [2], expected: 0, label: 'n=2 → 0' }
    ]
  },
  {
    id: 'prob-loops-2',
    category: 'loops',
    difficulty: 'medium',
    title: '定番 FizzBuzz リスト生成',
    prompt: '正の整数 n を受け取り、1から n までのリストを返す関数 fizzbuzz(n) を実装してください。3の倍数は "Fizz"、5の倍数は "Buzz"、両方の倍数は "FizzBuzz"、それ以外は数値のまま入れます。',
    examples: 'fizzbuzz(5) -> [1, 2, "Fizz", 4, "Buzz"]',
    starterCode: `def fizzbuzz(n):\n    result = []\n    # 1から n まで判定して result に追加しましょう\n    return result\n`,
    hints: [
      '15の倍数（3と5の両方の倍数）を最初にチェックするのがポイントです！'
    ],
    solution: `def fizzbuzz(n):\n    result = []\n    for i in range(1, n + 1):\n        if i % 15 == 0:\n            result.append("FizzBuzz")\n        elif i % 3 == 0:\n            result.append("Fizz")\n        elif i % 5 == 0:\n            result.append("Buzz")\n        else:\n            result.append(i)\n    return result`,
    xp: 45,
    masteryGain: 22,
    testCases: [
      { type: 'function', fnName: 'fizzbuzz', args: [5], expected: [1, 2, 'Fizz', 4, 'Buzz'], label: 'fizzbuzz(5)' },
      { type: 'function', fnName: 'fizzbuzz', args: [15], expected: [1, 2, 'Fizz', 4, 'Buzz', 'Fizz', 7, 8, 'Fizz', 'Buzz', 11, 'Fizz', 13, 14, 'FizzBuzz'], label: 'fizzbuzz(15) に FizzBuzz が含まれる' }
    ]
  },
  {
    id: 'prob-loops-3',
    category: 'loops',
    difficulty: 'hard',
    title: 'コラッツ予想のステップ数',
    prompt: '正の整数 n が「偶数なら2で割る、奇数なら3倍して1を足す」という操作を n == 1 になるまで繰り返します。1になるまでの操作回数を返す関数 collatz_steps(n) を while 文で書いてください。',
    examples: 'collatz_steps(6) -> 8  (6→3→10→5→16→8→4→2→1)\ncollatz_steps(1) -> 0',
    starterCode: `def collatz_steps(n):\n    steps = 0\n    # while n != 1: で回してみましょう\n    return steps\n`,
    hints: [
      'while n != 1: の中で、偶数なら n //= 2、奇数なら n = n * 3 + 1 と更新します。',
      '1回操作するごとに steps += 1 を忘れずに！'
    ],
    solution: `def collatz_steps(n):\n    steps = 0\n    while n != 1:\n        if n % 2 == 0:\n            n //= 2\n        else:\n            n = n * 3 + 1\n        steps += 1\n    return steps`,
    xp: 60,
    masteryGain: 25,
    testCases: [
      { type: 'function', fnName: 'collatz_steps', args: [6], expected: 8, label: 'n=6 → 8回' },
      { type: 'function', fnName: 'collatz_steps', args: [1], expected: 0, label: 'n=1 → 0回' },
      { type: 'function', fnName: 'collatz_steps', args: [7], expected: 16, label: 'n=7 → 16回' }
    ]
  },

  // ================= COLLECTIONS =================
  {
    id: 'prob-coll-1',
    category: 'collections',
    difficulty: 'easy',
    title: 'リストから重複を取り除く（順序維持）',
    prompt: 'リスト items を受け取り、元の順番を保ったまま重複を取り除いた新しいリストを返す関数 unique_items(items) を実装してください。',
    examples: 'unique_items([3, 1, 3, 2, 1]) -> [3, 1, 2]',
    starterCode: `def unique_items(items):\n    result = []\n    # まだ result に入っていない要素だけ追加しましょう\n    return result\n`,
    hints: [
      'for x in items: で回して if x not in result: result.append(x) と書くと順番を保てます！'
    ],
    solution: `def unique_items(items):\n    result = []\n    for x in items:\n        if x not in result:\n            result.append(x)\n    return result`,
    xp: 35,
    masteryGain: 20,
    testCases: [
      { type: 'function', fnName: 'unique_items', args: [[3, 1, 3, 2, 1]], expected: [3, 1, 2], label: '[3, 1, 3, 2, 1] → [3, 1, 2]' },
      { type: 'function', fnName: 'unique_items', args: [['a', 'b', 'a']], expected: ['a', 'b'], label: '文字列リストでも動作' }
    ]
  },
  {
    id: 'prob-coll-2',
    category: 'collections',
    difficulty: 'medium',
    title: '単語の出現回数を辞書で集計',
    prompt: '単語のリスト words を受け取り、各単語が何回登場したかを辞書で返す関数 count_words(words) を実装してください。',
    examples: 'count_words(["apple", "banana", "apple"]) -> {"apple": 2, "banana": 1}',
    starterCode: `def count_words(words):\n    counts = {}\n    # 辞書 counts に出現回数を記録しましょう\n    return counts\n`,
    hints: [
      'counts[w] = counts.get(w, 0) + 1 を使うと、キーが未登録でも1行でカウントできます！'
    ],
    solution: `def count_words(words):\n    counts = {}\n    for w in words:\n        counts[w] = counts.get(w, 0) + 1\n    return counts`,
    xp: 45,
    masteryGain: 22,
    testCases: [
      { type: 'function', fnName: 'count_words', args: [['apple', 'banana', 'apple']], expected: { apple: 2, banana: 1 }, label: 'apple:2, banana:1' },
      { type: 'function', fnName: 'count_words', args: [[]], expected: {}, label: '空リスト → {}' }
    ]
  },
  {
    id: 'prob-coll-3',
    category: 'collections',
    difficulty: 'hard',
    title: '辞書のキーと値を反転してグループ化',
    prompt: '「生徒名: クラス名」の辞書 students を受け取り、「クラス名: [生徒名のリスト]」の形にまとめ直す関数 group_by_class(students) を実装してください。',
    examples: 'group_by_class({"Aki": "1A", "Ken": "1B", "Yui": "1A"}) -> {"1A": ["Aki", "Yui"], "1B": ["Ken"]}',
    starterCode: `def group_by_class(students):\n    grouped = {}\n    # items() でキーと値を取り出してグループ化しましょう\n    return grouped\n`,
    hints: [
      'for name, cls in students.items(): でペアを取り出せます。',
      'if cls not in grouped: grouped[cls] = [] をしてから grouped[cls].append(name) します。'
    ],
    solution: `def group_by_class(students):\n    grouped = {}\n    for name, cls in students.items():\n        if cls not in grouped:\n            grouped[cls] = []\n        grouped[cls].append(name)\n    return grouped`,
    xp: 60,
    masteryGain: 25,
    testCases: [
      {
        type: 'function',
        fnName: 'group_by_class',
        args: [{ Aki: '1A', Ken: '1B', Yui: '1A' }],
        expected: { '1A': ['Aki', 'Yui'], '1B': ['Ken'] },
        label: 'クラスごとに生徒リストへグループ化'
      },
      {
        type: 'function',
        fnName: 'group_by_class',
        args: [{}],
        expected: {},
        label: '空辞書 → {}'
      }
    ]
  },

  // ================= FUNCTIONS =================
  {
    id: 'prob-func-1',
    category: 'functions',
    difficulty: 'easy',
    title: 'デフォルト引数を使った挨拶関数',
    prompt: '名前 name と挨拶 greeting（デフォルト値 "こんにちは"）を受け取り、"{greeting}、{name}さん！" を返す関数 greet(name, greeting="こんにちは") を実装してください。',
    examples: 'greet("太郎") -> "こんにちは、太郎さん！"\ngreet("花子", "おはよう") -> "おはよう、花子さん！"',
    starterCode: `def greet(name, greeting="こんにちは"):\n    pass\n`,
    hints: [
      'return f"{greeting}、{name}さん！" で書けます。'
    ],
    solution: `def greet(name, greeting="こんにちは"):\n    return f"{greeting}、{name}さん！"`,
    xp: 35,
    masteryGain: 20,
    testCases: [
      { type: 'function', fnName: 'greet', args: ['太郎'], expected: 'こんにちは、太郎さん！', label: 'デフォルト引数が使われる' },
      { type: 'function', fnName: 'greet', args: ['花子', 'おはよう'], expected: 'おはよう、花子さん！', label: '第2引数を指定したとき' }
    ]
  },
  {
    id: 'prob-func-2',
    category: 'functions',
    difficulty: 'medium',
    title: '可変長引数（*args）で平均を求める',
    prompt: '任意の個数の数値を受け取り、その平均値を返す関数 average_all(*nums) を実装してください。引数が1つも渡されなかった場合は 0 を返します。',
    examples: 'average_all(10, 20, 30) -> 20.0\naverage_all() -> 0',
    starterCode: `def average_all(*nums):\n    # nums はタプルとして受け取れます\n    pass\n`,
    hints: [
      'if not nums: return 0 で引数なしのケースを処理できます。',
      'sum(nums) / len(nums) を返しましょう。'
    ],
    solution: `def average_all(*nums):\n    if not nums:\n        return 0\n    return sum(nums) / len(nums)`,
    xp: 45,
    masteryGain: 22,
    testCases: [
      { type: 'function', fnName: 'average_all', args: [10, 20, 30], expected: 20, label: 'average_all(10, 20, 30) == 20.0' },
      { type: 'function', fnName: 'average_all', args: [4, 5], expected: 4.5, label: 'average_all(4, 5) == 4.5' },
      { type: 'function', fnName: 'average_all', args: [], expected: 0, label: '引数なし → 0' }
    ]
  },
  {
    id: 'prob-func-3',
    category: 'functions',
    difficulty: 'hard',
    title: '再帰関数で階乗（n!）を計算',
    prompt: '0以上の整数 n を受け取り、n の階乗（n!）を返す関数 factorial(n) を実装してください。0! は 1 です。',
    examples: 'factorial(5) -> 120  (5*4*3*2*1)\nfactorial(0) -> 1',
    starterCode: `def factorial(n):\n    # ベースケース: n <= 1 なら 1\n    pass\n`,
    hints: [
      'if n <= 1: return 1',
      'それ以外は return n * factorial(n - 1) と自分自身を呼び出せます！'
    ],
    solution: `def factorial(n):\n    if n <= 1:\n        return 1\n    return n * factorial(n - 1)`,
    xp: 60,
    masteryGain: 25,
    testCases: [
      { type: 'function', fnName: 'factorial', args: [5], expected: 120, label: '5! == 120' },
      { type: 'function', fnName: 'factorial', args: [0], expected: 1, label: '0! == 1' },
      { type: 'function', fnName: 'factorial', args: [1], expected: 1, label: '1! == 1' }
    ]
  },

  // ================= ALGORITHMS =================
  {
    id: 'prob-algo-1',
    category: 'algorithms',
    difficulty: 'easy',
    title: '回文（パリンドローム）判定',
    prompt: '文字列 text を受け取り、大文字・小文字を区別せずに前から読んでも後ろから読んでも同じなら True、そうでなければ False を返す関数 is_palindrome(text) を実装してください。',
    examples: 'is_palindrome("Level") -> True\nis_palindrome("Python") -> False',
    starterCode: `def is_palindrome(text):\n    pass\n`,
    hints: [
      's = text.lower() で小文字に統一できます。',
      '文字列の逆順は s[::-1] で作れます！'
    ],
    solution: `def is_palindrome(text):\n    s = text.lower()\n    return s == s[::-1]`,
    xp: 35,
    masteryGain: 20,
    testCases: [
      { type: 'function', fnName: 'is_palindrome', args: ['Level'], expected: true, label: '"Level" → True' },
      { type: 'function', fnName: 'is_palindrome', args: ['しんぶんし'], expected: true, label: '"しんぶんし" → True' },
      { type: 'function', fnName: 'is_palindrome', args: ['Python'], expected: false, label: '"Python" → False' }
    ]
  },
  {
    id: 'prob-algo-2',
    category: 'algorithms',
    difficulty: 'medium',
    title: '2番目に大きい数を見つける',
    prompt: '整数のリスト nums を受け取り、「重複を除いた中で2番目に大きい値」を返す関数 second_largest(nums) を実装してください。ユニークな値が2種類未満の場合は None を返してください。',
    examples: 'second_largest([5, 1, 5, 3, 2]) -> 3\nsecond_largest([7, 7]) -> None',
    starterCode: `def second_largest(nums):\n    pass\n`,
    hints: [
      'unique = sorted(set(nums), reverse=True) で重複を除いて大きい順に並べられます。',
      'len(unique) < 2 なら None、そうでなければ unique[1] を返します。'
    ],
    solution: `def second_largest(nums):\n    unique = sorted(set(nums), reverse=True)\n    if len(unique) < 2:\n        return None\n    return unique[1]`,
    xp: 50,
    masteryGain: 22,
    testCases: [
      { type: 'function', fnName: 'second_largest', args: [[5, 1, 5, 3, 2]], expected: 3, label: '[5, 1, 5, 3, 2] → 3' },
      { type: 'function', fnName: 'second_largest', args: [[7, 7]], expected: null, label: '[7, 7] → None' },
      { type: 'function', fnName: 'second_largest', args: [[-10, -2, -5]], expected: -5, label: '負の数 [-10, -2, -5] → -5' }
    ]
  },
  {
    id: 'prob-algo-3',
    category: 'algorithms',
    difficulty: 'hard',
    title: 'Two Sum（合計がtargetになるペア探索）',
    prompt: '整数のリスト nums と目標値 target を受け取り、足して target になる2つの要素のインデックスを昇順リスト [i, j] で返す関数 two_sum(nums, target) を実装してください（必ず1組の答えがあるものとします）。',
    examples: 'two_sum([2, 7, 11, 15], 9) -> [0, 1]\ntwo_sum([3, 2, 4], 6) -> [1, 2]',
    starterCode: `def two_sum(nums, target):\n    # 辞書を使うと高速に解けます（二重ループでもOK）\n    pass\n`,
    hints: [
      'seen = {} に「値: インデックス」を記録しながらループすると O(n) で解けます。',
      'need = target - num が seen にあれば [seen[need], i] を返します！'
    ],
    solution: `def two_sum(nums, target):\n    seen = {}\n    for i, num in enumerate(nums):\n        need = target - num\n        if need in seen:\n            return [seen[need], i]\n        seen[num] = i`,
    xp: 70,
    masteryGain: 28,
    testCases: [
      { type: 'function', fnName: 'two_sum', args: [[2, 7, 11, 15], 9], expected: [0, 1], label: '[2,7,11,15], 9 → [0, 1]' },
      { type: 'function', fnName: 'two_sum', args: [[3, 2, 4], 6], expected: [1, 2], label: '[3,2,4], 6 → [1, 2]' },
      { type: 'function', fnName: 'two_sum', args: [[3, 3], 6], expected: [0, 1], label: '[3,3], 6 → [0, 1]' }
    ]
  }
];

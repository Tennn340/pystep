// Procedural problem generator: produces fresh parameters, examples, solutions, and test cases every time.

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function makeVariantTag() {
  return `VAR-${String(randInt(100, 999))}`;
}

export const PROBLEM_TEMPLATES = [
  // ================= BASICS (4 templates) =================
  {
    id: 'prob-basics-1',
    category: 'basics',
    difficulty: 'easy',
    generate() {
      const isDiscount = Math.random() < 0.5;
      if (isDiscount) {
        const rate = pick([10, 15, 20, 25, 30]);
        const mult = 100 - rate;
        const p1 = pick([1000, 1200, 2000, 2500]);
        const p2 = pick([350, 480, 650, 890]);
        const calc = (p) => Math.floor((p * mult) / 100);
        return {
          id: this.id,
          variantTag: makeVariantTag(),
          category: this.category,
          difficulty: this.difficulty,
          title: `${rate}%オフの割引価格計算`,
          prompt: `定価 price（整数）を受け取り、${rate}%引きの価格（整数・小数点以下切り捨て）を返す関数 calc_discount(price) を実装してください。`,
          examples: `calc_discount(${p1}) -> ${calc(p1)}\ncalc_discount(${p2}) -> ${calc(p2)}`,
          starterCode: `def calc_discount(price):\n    # ${rate}%オフ後の整数価格を返しましょう\n    pass\n`,
          hints: [
            `定価の ${mult}% を求めればOKです。`,
            `浮動小数点の誤差を避けるため price * ${mult} // 100 を使うと安全です。`
          ],
          solution: `def calc_discount(price):\n    return price * ${mult} // 100`,
          xp: 35,
          masteryGain: 18,
          testCases: [
            { type: 'function', fnName: 'calc_discount', args: [p1], expected: calc(p1), label: `${p1}円 → ${calc(p1)}円` },
            { type: 'function', fnName: 'calc_discount', args: [p2], expected: calc(p2), label: `${p2}円 → ${calc(p2)}円` },
            { type: 'function', fnName: 'calc_discount', args: [0], expected: 0, label: '0円 → 0円' }
          ]
        };
      }
      const tax = pick([8, 10, 12]);
      const mult = 100 + tax;
      const p1 = pick([500, 1000, 1500, 2000]);
      const p2 = pick([155, 275, 333, 425]);
      const calc = (p) => Math.floor((p * mult) / 100);
      return {
        id: this.id,
        variantTag: makeVariantTag(),
        category: this.category,
        difficulty: this.difficulty,
        title: `税率${tax}%の税込価格計算`,
        prompt: `税抜価格 price（整数）を受け取り、消費税${tax}%を加えた税込価格（整数・小数点以下切り捨て）を返す関数 calc_tax_price(price) を実装してください。`,
        examples: `calc_tax_price(${p1}) -> ${calc(p1)}\ncalc_tax_price(${p2}) -> ${calc(p2)}`,
        starterCode: `def calc_tax_price(price):\n    # 整数演算 // を使うと誤差なく切り捨てできます\n    pass\n`,
        hints: [
          `price * ${mult} // 100 とすると浮動小数点誤差なく切り捨て計算ができます。`
        ],
        solution: `def calc_tax_price(price):\n    return price * ${mult} // 100`,
        xp: 35,
        masteryGain: 18,
        testCases: [
          { type: 'function', fnName: 'calc_tax_price', args: [p1], expected: calc(p1), label: `${p1}円 → ${calc(p1)}円` },
          { type: 'function', fnName: 'calc_tax_price', args: [p2], expected: calc(p2), label: `${p2}円 → ${calc(p2)}円` },
          { type: 'function', fnName: 'calc_tax_price', args: [0], expected: 0, label: '0円 → 0円' }
        ]
      };
    }
  },
  {
    id: 'prob-basics-2',
    category: 'basics',
    difficulty: 'medium',
    generate() {
      const mode = pick(['sec_to_min', 'min_to_hour', 'g_to_kg']);
      if (mode === 'sec_to_min') {
        const s1 = randInt(75, 295);
        const s2 = pick([60, 120, 180]);
        const s3 = randInt(5, 55);
        const fmt = (s) => `${Math.floor(s / 60)}分${s % 60}秒`;
        return {
          id: this.id,
          variantTag: makeVariantTag(),
          category: this.category,
          difficulty: this.difficulty,
          title: '秒数を「分と秒」に変換',
          prompt: '秒数 total_seconds（0以上の整数）を受け取り、"M分S秒" の形式の文字列を返す関数 format_time(total_seconds) を実装してください。',
          examples: `format_time(${s1}) -> "${fmt(s1)}"\nformat_time(${s2}) -> "${fmt(s2)}"`,
          starterCode: `def format_time(total_seconds):\n    # //（商）と %（余り）を使いましょう\n    pass\n`,
          hints: [
            '分は total_seconds // 60、秒は total_seconds % 60 で求められます。',
            'f"{m}分{s}秒" のように f文字列 で組み立てます。'
          ],
          solution: `def format_time(total_seconds):\n    m = total_seconds // 60\n    s = total_seconds % 60\n    return f"{m}分{s}秒"`,
          xp: 45,
          masteryGain: 20,
          testCases: [
            { type: 'function', fnName: 'format_time', args: [s1], expected: fmt(s1), label: `${s1}秒 → "${fmt(s1)}"` },
            { type: 'function', fnName: 'format_time', args: [s2], expected: fmt(s2), label: `${s2}秒 → "${fmt(s2)}"` },
            { type: 'function', fnName: 'format_time', args: [s3], expected: fmt(s3), label: `${s3}秒 → "${fmt(s3)}"` }
          ]
        };
      }
      if (mode === 'min_to_hour') {
        const m1 = randInt(75, 295);
        const m2 = pick([60, 120, 180]);
        const m3 = randInt(10, 50);
        const fmt = (m) => `${Math.floor(m / 60)}時間${m % 60}分`;
        return {
          id: this.id,
          variantTag: makeVariantTag(),
          category: this.category,
          difficulty: this.difficulty,
          title: '分数を「時間と分」に変換',
          prompt: '分数 total_minutes（0以上の整数）を受け取り、"H時間M分" の形式の文字列を返す関数 format_duration(total_minutes) を実装してください。',
          examples: `format_duration(${m1}) -> "${fmt(m1)}"\nformat_duration(${m2}) -> "${fmt(m2)}"`,
          starterCode: `def format_duration(total_minutes):\n    # 60で割った商と余りを使いましょう\n    pass\n`,
          hints: [
            '時間は total_minutes // 60、分は total_minutes % 60 で求められます。',
            'return f"{h}時間{m}分"'
          ],
          solution: `def format_duration(total_minutes):\n    h = total_minutes // 60\n    m = total_minutes % 60\n    return f"{h}時間{m}分"`,
          xp: 45,
          masteryGain: 20,
          testCases: [
            { type: 'function', fnName: 'format_duration', args: [m1], expected: fmt(m1), label: `${m1}分 → "${fmt(m1)}"` },
            { type: 'function', fnName: 'format_duration', args: [m2], expected: fmt(m2), label: `${m2}分 → "${fmt(m2)}"` },
            { type: 'function', fnName: 'format_duration', args: [m3], expected: fmt(m3), label: `${m3}分 → "${fmt(m3)}"` }
          ]
        };
      }
      const g1 = randInt(1150, 4850);
      const g2 = pick([1000, 2000, 3000]);
      const g3 = randInt(100, 950);
      const fmt = (g) => `${Math.floor(g / 1000)}kg${g % 1000}g`;
      return {
        id: this.id,
        variantTag: makeVariantTag(),
        category: this.category,
        difficulty: this.difficulty,
        title: 'グラムを「kgとg」に変換',
        prompt: '重さ grams（0以上の整数）を受け取り、"XkgYg" の形式の文字列を返す関数 format_weight(grams) を実装してください。',
        examples: `format_weight(${g1}) -> "${fmt(g1)}"\nformat_weight(${g2}) -> "${fmt(g2)}"`,
        starterCode: `def format_weight(grams):\n    # 1000で割った商と余りを使いましょう\n    pass\n`,
        hints: [
          'kgは grams // 1000、残りのgは grams % 1000 で求められます。'
        ],
        solution: `def format_weight(grams):\n    return f"{grams // 1000}kg{grams % 1000}g"`,
        xp: 45,
        masteryGain: 20,
        testCases: [
          { type: 'function', fnName: 'format_weight', args: [g1], expected: fmt(g1), label: `${g1}g → "${fmt(g1)}"` },
          { type: 'function', fnName: 'format_weight', args: [g2], expected: fmt(g2), label: `${g2}g → "${fmt(g2)}"` },
          { type: 'function', fnName: 'format_weight', args: [g3], expected: fmt(g3), label: `${g3}g → "${fmt(g3)}"` }
        ]
      };
    }
  },
  {
    id: 'prob-basics-3',
    category: 'basics',
    difficulty: 'hard',
    generate() {
      const keep = pick([2, 3]);
      const samples = pick([
        ['tanaka@example.com', 'ab@test.jp', 'pythondev@mail.io'],
        ['suzuki@sample.jp', 'xyz@dev.org', 'kodomo123@edu.jp'],
        ['yamada@cloud.net', 'hi@ok.jp', 'algorithm@py.dev']
      ]);
      const mask = (email) => {
        const [local, domain] = email.split('@');
        const vis = local.slice(0, keep);
        const stars = '*'.repeat(Math.max(0, local.length - keep));
        return `${vis}${stars}@${domain}`;
      };
      return {
        id: this.id,
        variantTag: makeVariantTag(),
        category: this.category,
        difficulty: this.difficulty,
        title: `メールアドレスの先頭${keep}文字マスク`,
        prompt: `メールアドレス email を受け取り、@より前の先頭${keep}文字だけ残して残りを "*" に置き換える関数 mask_email(email) を作ってください（@より前が${keep}文字以下ならそのまま残します）。`,
        examples: `mask_email("${samples[0]}") -> "${mask(samples[0])}"\nmask_email("${samples[1]}") -> "${mask(samples[1])}"`,
        starterCode: `def mask_email(email):\n    # split("@") とスライスを活用しましょう\n    pass\n`,
        hints: [
          'local, domain = email.split("@") で @ の前後を分けられます。',
          `local[:${keep}] + "*" * max(0, len(local) - ${keep}) + "@" + domain で組み立てられます。`
        ],
        solution: `def mask_email(email):\n    local, domain = email.split("@")\n    masked = local[:${keep}] + "*" * max(0, len(local) - ${keep})\n    return f"{masked}@{domain}"`,
        xp: 60,
        masteryGain: 24,
        testCases: samples.map((s) => ({
          type: 'function',
          fnName: 'mask_email',
          args: [s],
          expected: mask(s),
          label: `${s} → ${mask(s)}`
        }))
      };
    }
  },
  {
    id: 'prob-basics-4',
    category: 'basics',
    difficulty: 'easy',
    generate() {
      const base = pick([500, 600, 800]);
      const perKg = pick([100, 150, 200]);
      const w1 = randInt(1, 5);
      const w2 = randInt(6, 12);
      const calc = (w) => base + w * perKg;
      return {
        id: this.id,
        variantTag: makeVariantTag(),
        category: this.category,
        difficulty: this.difficulty,
        title: '基本料金＋重量加算の送料計算',
        prompt: `基本料金 ${base}円 に、荷物の重さ weight_kg（整数）1kgあたり ${perKg}円 が加算される送料を計算する関数 shipping_fee(weight_kg) を実装してください。`,
        examples: `shipping_fee(${w1}) -> ${calc(w1)}\nshipping_fee(${w2}) -> ${calc(w2)}`,
        starterCode: `def shipping_fee(weight_kg):\n    pass\n`,
        hints: [`return ${base} + weight_kg * ${perKg}`],
        solution: `def shipping_fee(weight_kg):\n    return ${base} + weight_kg * ${perKg}`,
        xp: 30,
        masteryGain: 16,
        testCases: [
          { type: 'function', fnName: 'shipping_fee', args: [w1], expected: calc(w1), label: `${w1}kg → ${calc(w1)}円` },
          { type: 'function', fnName: 'shipping_fee', args: [w2], expected: calc(w2), label: `${w2}kg → ${calc(w2)}円` },
          { type: 'function', fnName: 'shipping_fee', args: [0], expected: base, label: `0kg → ${base}円` }
        ]
      };
    }
  },

  // ================= CONDITIONALS (4 templates) =================
  {
    id: 'prob-cond-1',
    category: 'conditionals',
    difficulty: 'easy',
    generate() {
      const childAge = pick([12, 15]);
      const seniorAge = pick([60, 65]);
      const pChild = pick([600, 800, 1000]);
      const pAdult = pick([1600, 1800, 2000]);
      const pSenior = pick([1100, 1200, 1300]);
      return {
        id: this.id,
        variantTag: makeVariantTag(),
        category: this.category,
        difficulty: this.difficulty,
        title: '年齢別チケット料金の判定',
        prompt: `年齢 age を受け取り、料金を返す関数 ticket_price(age) を実装してください。\n・${childAge}歳以下：${pChild}円\n・${childAge + 1}歳〜${seniorAge - 1}歳：${pAdult}円\n・${seniorAge}歳以上：${pSenior}円`,
        examples: `ticket_price(${childAge - 2}) -> ${pChild}\nticket_price(30) -> ${pAdult}\nticket_price(${seniorAge + 5}) -> ${pSenior}`,
        starterCode: `def ticket_price(age):\n    pass\n`,
        hints: [`if age <= ${childAge}: / elif age >= ${seniorAge}: / else: の3つに分けます。`],
        solution: `def ticket_price(age):\n    if age <= ${childAge}:\n        return ${pChild}\n    elif age >= ${seniorAge}:\n        return ${pSenior}\n    else:\n        return ${pAdult}`,
        xp: 35,
        masteryGain: 18,
        testCases: [
          { type: 'function', fnName: 'ticket_price', args: [childAge], expected: pChild, label: `境界 ${childAge}歳 → ${pChild}円` },
          { type: 'function', fnName: 'ticket_price', args: [childAge + 1], expected: pAdult, label: `境界 ${childAge + 1}歳 → ${pAdult}円` },
          { type: 'function', fnName: 'ticket_price', args: [seniorAge], expected: pSenior, label: `境界 ${seniorAge}歳 → ${pSenior}円` }
        ]
      };
    }
  },
  {
    id: 'prob-cond-2',
    category: 'conditionals',
    difficulty: 'medium',
    generate() {
      const cutA = pick([85, 90]);
      const cutB = pick([70, 75]);
      const cutC = pick([55, 60]);
      return {
        id: this.id,
        variantTag: makeVariantTag(),
        category: this.category,
        difficulty: this.difficulty,
        title: 'スコアから成績ランク（A〜D）を判定',
        prompt: `点数 score を受け取り、成績ランクを返す関数 judge_grade(score) を実装してください。\n・${cutA}点以上："A"\n・${cutB}点以上："B"\n・${cutC}点以上："C"\n・それ未満："D"`,
        examples: `judge_grade(${cutA}) -> "A"\njudge_grade(${cutB + 3}) -> "B"\njudge_grade(${cutC - 5}) -> "D"`,
        starterCode: `def judge_grade(score):\n    pass\n`,
        hints: ['高い点数の条件から順に if / elif / elif / else で判定しましょう。'],
        solution: `def judge_grade(score):\n    if score >= ${cutA}:\n        return "A"\n    elif score >= ${cutB}:\n        return "B"\n    elif score >= ${cutC}:\n        return "C"\n    return "D"`,
        xp: 45,
        masteryGain: 20,
        testCases: [
          { type: 'function', fnName: 'judge_grade', args: [cutA], expected: 'A', label: `${cutA}点 → "A"` },
          { type: 'function', fnName: 'judge_grade', args: [cutB], expected: 'B', label: `${cutB}点 → "B"` },
          { type: 'function', fnName: 'judge_grade', args: [cutC], expected: 'C', label: `${cutC}点 → "C"` },
          { type: 'function', fnName: 'judge_grade', args: [cutC - 1], expected: 'D', label: `${cutC - 1}点 → "D"` }
        ]
      };
    }
  },
  {
    id: 'prob-cond-3',
    category: 'conditionals',
    difficulty: 'medium',
    generate() {
      const leapYear = pick([2024, 2028, 2032]);
      const nonLeapCentury = pick([1900, 2100]);
      const leap400 = pick([2000, 2400]);
      const normalYear = pick([2023, 2025, 2027]);
      return {
        id: this.id,
        variantTag: makeVariantTag(),
        category: this.category,
        difficulty: this.difficulty,
        title: 'うるう年（閏年）の判定',
        prompt: '西暦 year を受け取り、うるう年なら True、そうでなければ False を返す関数 is_leap_year(year) を実装してください。\nルール：4で割り切れる年はうるう年。ただし100で割り切れる年は平年。ただし400で割り切れる年はうるう年。',
        examples: `is_leap_year(${leapYear}) -> True\nis_leap_year(${nonLeapCentury}) -> False\nis_leap_year(${leap400}) -> True`,
        starterCode: `def is_leap_year(year):\n    pass\n`,
        hints: ['400で割り切れる → 100で割り切れる → 4で割り切れる、の順に書くと簡潔です。'],
        solution: `def is_leap_year(year):\n    if year % 400 == 0:\n        return True\n    if year % 100 == 0:\n        return False\n    return year % 4 == 0`,
        xp: 45,
        masteryGain: 20,
        testCases: [
          { type: 'function', fnName: 'is_leap_year', args: [leapYear], expected: true, label: `${leapYear}年 → True` },
          { type: 'function', fnName: 'is_leap_year', args: [nonLeapCentury], expected: false, label: `${nonLeapCentury}年 → False` },
          { type: 'function', fnName: 'is_leap_year', args: [leap400], expected: true, label: `${leap400}年 → True` },
          { type: 'function', fnName: 'is_leap_year', args: [normalYear], expected: false, label: `${normalYear}年 → False` }
        ]
      };
    }
  },
  {
    id: 'prob-cond-4',
    category: 'conditionals',
    difficulty: 'hard',
    generate() {
      const eq = randInt(3, 9);
      const isoBase = randInt(4, 8);
      const isoSide = isoBase + 1;
      return {
        id: this.id,
        variantTag: makeVariantTag(),
        category: this.category,
        difficulty: this.difficulty,
        title: '三角形の成立と種類判定',
        prompt: '3辺の長さ a, b, c を受け取り、三角形が作れないなら "invalid"、正三角形なら "equilateral"、二等辺三角形なら "isosceles"、それ以外の三角形なら "scalene" を返す関数 triangle_type(a, b, c) を実装してください。',
        examples: `triangle_type(${eq}, ${eq}, ${eq}) -> "equilateral"\ntriangle_type(1, 2, 10) -> "invalid"`,
        starterCode: `def triangle_type(a, b, c):\n    pass\n`,
        hints: [
          'sorted([a, b, c]) で小さい順に並べると、x <= 0 or x + y <= z で不成立チェックが一発で書けます。'
        ],
        solution: `def triangle_type(a, b, c):\n    x, y, z = sorted([a, b, c])\n    if x <= 0 or x + y <= z:\n        return "invalid"\n    if x == y == z:\n        return "equilateral"\n    if x == y or y == z:\n        return "isosceles"\n    return "scalene"`,
        xp: 60,
        masteryGain: 24,
        testCases: [
          { type: 'function', fnName: 'triangle_type', args: [eq, eq, eq], expected: 'equilateral', label: `(${eq},${eq},${eq}) → equilateral` },
          { type: 'function', fnName: 'triangle_type', args: [isoSide, isoBase, isoSide], expected: 'isosceles', label: `(${isoSide},${isoBase},${isoSide}) → isosceles` },
          { type: 'function', fnName: 'triangle_type', args: [5, 12, 13], expected: 'scalene', label: '(5,12,13) → scalene' },
          { type: 'function', fnName: 'triangle_type', args: [2, 3, 5], expected: 'invalid', label: '(2,3,5) → invalid' }
        ]
      };
    }
  },

  // ================= LOOPS (4 templates) =================
  {
    id: 'prob-loops-1',
    category: 'loops',
    difficulty: 'easy',
    generate() {
      const k = pick([3, 4, 5, 6, 7]);
      const n1 = k * randInt(3, 5) + 1;
      const n2 = k * randInt(6, 8);
      const sumMult = (n) => {
        let s = 0;
        for (let i = 1; i <= n; i++) if (i % k === 0) s += i;
        return s;
      };
      return {
        id: this.id,
        variantTag: makeVariantTag(),
        category: this.category,
        difficulty: this.difficulty,
        title: `${k}の倍数の合計`,
        prompt: `正の整数 n を受け取り、1から n までの整数のうち「${k}の倍数」の合計を返す関数 sum_multiples(n) を実装してください。`,
        examples: `sum_multiples(${n1}) -> ${sumMult(n1)}\nsum_multiples(${k - 1}) -> 0`,
        starterCode: `def sum_multiples(n):\n    # 1から n まで ${k}の倍数を足しましょう\n    pass\n`,
        hints: [`for i in range(1, n + 1): の中で if i % ${k} == 0: を使います。`],
        solution: `def sum_multiples(n):\n    total = 0\n    for i in range(1, n + 1):\n        if i % ${k} == 0:\n            total += i\n    return total`,
        xp: 35,
        masteryGain: 18,
        testCases: [
          { type: 'function', fnName: 'sum_multiples', args: [n1], expected: sumMult(n1), label: `n=${n1} → ${sumMult(n1)}` },
          { type: 'function', fnName: 'sum_multiples', args: [n2], expected: sumMult(n2), label: `n=${n2} → ${sumMult(n2)}` },
          { type: 'function', fnName: 'sum_multiples', args: [k - 1], expected: 0, label: `n=${k - 1} → 0` }
        ]
      };
    }
  },
  {
    id: 'prob-loops-2',
    category: 'loops',
    difficulty: 'medium',
    generate() {
      const pair = pick([
        { a: 3, b: 5, wa: 'Fizz', wb: 'Buzz' },
        { a: 2, b: 5, wa: 'Ping', wb: 'Pong' },
        { a: 3, b: 4, wa: 'Foo', wb: 'Bar' }
      ]);
      const ab = pair.a * pair.b;
      const gen = (n) => {
        const res = [];
        for (let i = 1; i <= n; i++) {
          if (i % ab === 0) res.push(pair.wa + pair.wb);
          else if (i % pair.a === 0) res.push(pair.wa);
          else if (i % pair.b === 0) res.push(pair.wb);
          else res.push(i);
        }
        return res;
      };
      return {
        id: this.id,
        variantTag: makeVariantTag(),
        category: this.category,
        difficulty: this.difficulty,
        title: `カスタム ${pair.wa}${pair.wb} リスト生成`,
        prompt: `正の整数 n を受け取り、1から n までのリストを返す関数 build_sequence(n) を実装してください。${pair.a}の倍数は "${pair.wa}"、${pair.b}の倍数は "${pair.wb}"、両方の倍数（${ab}の倍数）は "${pair.wa}${pair.wb}"、それ以外は数値のまま入れます。`,
        examples: `build_sequence(${Math.min(6, ab)}) -> ${JSON.stringify(gen(Math.min(6, ab)))}`,
        starterCode: `def build_sequence(n):\n    result = []\n    return result\n`,
        hints: [`最初に ${ab} の倍数を判定するのがポイントです。`],
        solution: `def build_sequence(n):\n    result = []\n    for i in range(1, n + 1):\n        if i % ${ab} == 0:\n            result.append("${pair.wa}${pair.wb}")\n        elif i % ${pair.a} == 0:\n            result.append("${pair.wa}")\n        elif i % ${pair.b} == 0:\n            result.append("${pair.wb}")\n        else:\n            result.append(i)\n    return result`,
        xp: 45,
        masteryGain: 20,
        testCases: [
          { type: 'function', fnName: 'build_sequence', args: [6], expected: gen(6), label: `n=6 の結果が一致` },
          { type: 'function', fnName: 'build_sequence', args: [ab], expected: gen(ab), label: `n=${ab} に "${pair.wa}${pair.wb}" が含まれる` }
        ]
      };
    }
  },
  {
    id: 'prob-loops-3',
    category: 'loops',
    difficulty: 'medium',
    generate() {
      const a = pick([2, 3, 4]);
      const b = pick([5, 6, 7]);
      const n1 = randInt(15, 25);
      const n2 = randInt(30, 45);
      const countIt = (n) => {
        let c = 0;
        for (let i = 1; i <= n; i++) if (i % a === 0 && i % b !== 0) c++;
        return c;
      };
      return {
        id: this.id,
        variantTag: makeVariantTag(),
        category: this.category,
        difficulty: this.difficulty,
        title: `条件付きカウント（${a}の倍数かつ${b}の倍数でない）`,
        prompt: `正の整数 n を受け取り、1から n までのうち「${a}で割り切れ、かつ${b}では割り切れない」整数の個数を返す関数 count_filtered(n) を実装してください。`,
        examples: `count_filtered(${n1}) -> ${countIt(n1)}\ncount_filtered(${n2}) -> ${countIt(n2)}`,
        starterCode: `def count_filtered(n):\n    count = 0\n    return count\n`,
        hints: [`if i % ${a} == 0 and i % ${b} != 0: のときに count += 1 とします。`],
        solution: `def count_filtered(n):\n    count = 0\n    for i in range(1, n + 1):\n        if i % ${a} == 0 and i % ${b} != 0:\n            count += 1\n    return count`,
        xp: 45,
        masteryGain: 20,
        testCases: [
          { type: 'function', fnName: 'count_filtered', args: [n1], expected: countIt(n1), label: `n=${n1} → ${countIt(n1)}個` },
          { type: 'function', fnName: 'count_filtered', args: [n2], expected: countIt(n2), label: `n=${n2} → ${countIt(n2)}個` },
          { type: 'function', fnName: 'count_filtered', args: [1], expected: 0, label: 'n=1 → 0個' }
        ]
      };
    }
  },
  {
    id: 'prob-loops-4',
    category: 'loops',
    difficulty: 'hard',
    generate() {
      const start1 = pick([6, 7, 9, 11, 12]);
      const start2 = pick([13, 14, 15, 19]);
      const collatz = (n) => {
        let steps = 0;
        let x = n;
        while (x !== 1) {
          x = x % 2 === 0 ? Math.floor(x / 2) : x * 3 + 1;
          steps++;
        }
        return steps;
      };
      return {
        id: this.id,
        variantTag: makeVariantTag(),
        category: this.category,
        difficulty: this.difficulty,
        title: 'コラッツ予想のステップ数（while文）',
        prompt: '正の整数 n に対し「偶数なら2で割る、奇数なら3倍して1を足す」操作を n == 1 になるまで繰り返します。1になるまでの操作回数を返す関数 collatz_steps(n) を実装してください。',
        examples: `collatz_steps(${start1}) -> ${collatz(start1)}\ncollatz_steps(1) -> 0`,
        starterCode: `def collatz_steps(n):\n    steps = 0\n    # while n != 1: で繰り返しましょう\n    return steps\n`,
        hints: ['偶数なら n //= 2、奇数なら n = n * 3 + 1 として steps += 1 します。'],
        solution: `def collatz_steps(n):\n    steps = 0\n    while n != 1:\n        if n % 2 == 0:\n            n //= 2\n        else:\n            n = n * 3 + 1\n        steps += 1\n    return steps`,
        xp: 60,
        masteryGain: 24,
        testCases: [
          { type: 'function', fnName: 'collatz_steps', args: [start1], expected: collatz(start1), label: `n=${start1} → ${collatz(start1)}回` },
          { type: 'function', fnName: 'collatz_steps', args: [start2], expected: collatz(start2), label: `n=${start2} → ${collatz(start2)}回` },
          { type: 'function', fnName: 'collatz_steps', args: [1], expected: 0, label: 'n=1 → 0回' }
        ]
      };
    }
  },

  // ================= COLLECTIONS (4 templates) =================
  {
    id: 'prob-coll-1',
    category: 'collections',
    difficulty: 'easy',
    generate() {
      const a = randInt(1, 4);
      const b = randInt(5, 7);
      const c = randInt(8, 9);
      const arr1 = [b, a, b, c, a];
      const arr2 = pick([['py', 'js', 'py', 'go'], ['red', 'blue', 'red', 'green']]);
      const uniq = (xs) => xs.filter((v, i) => xs.indexOf(v) === i);
      return {
        id: this.id,
        variantTag: makeVariantTag(),
        category: this.category,
        difficulty: this.difficulty,
        title: 'リストの重複除去（順序維持）',
        prompt: 'リスト items を受け取り、元の出現順を保ったまま重複を取り除いた新しいリストを返す関数 unique_items(items) を実装してください。',
        examples: `unique_items(${JSON.stringify(arr1)}) -> ${JSON.stringify(uniq(arr1))}`,
        starterCode: `def unique_items(items):\n    result = []\n    return result\n`,
        hints: ['if x not in result: result.append(x) で順番を保ったまま追加できます。'],
        solution: `def unique_items(items):\n    result = []\n    for x in items:\n        if x not in result:\n            result.append(x)\n    return result`,
        xp: 35,
        masteryGain: 18,
        testCases: [
          { type: 'function', fnName: 'unique_items', args: [arr1], expected: uniq(arr1), label: `数値リストの重複除去` },
          { type: 'function', fnName: 'unique_items', args: [arr2], expected: uniq(arr2), label: `文字列リストの重複除去` }
        ]
      };
    }
  },
  {
    id: 'prob-coll-2',
    category: 'collections',
    difficulty: 'medium',
    generate() {
      const words = pick([
        ['apple', 'banana', 'apple', 'orange', 'apple'],
        ['cat', 'dog', 'cat', 'bird', 'dog'],
        ['py', 'go', 'rust', 'py', 'py']
      ]);
      const expected = {};
      for (const w of words) expected[w] = (expected[w] || 0) + 1;
      return {
        id: this.id,
        variantTag: makeVariantTag(),
        category: this.category,
        difficulty: this.difficulty,
        title: '要素の出現回数を辞書で集計',
        prompt: '文字列のリスト words を受け取り、各要素が何回登場したかを辞書で返す関数 count_words(words) を実装してください。',
        examples: `count_words(${JSON.stringify(words.slice(0, 3))}) -> ${JSON.stringify(words.slice(0, 3).reduce((acc, w) => { acc[w] = (acc[w] || 0) + 1; return acc; }, {}))}`,
        starterCode: `def count_words(words):\n    counts = {}\n    return counts\n`,
        hints: ['counts[w] = counts.get(w, 0) + 1 とすると未登録キーでもエラーになりません。'],
        solution: `def count_words(words):\n    counts = {}\n    for w in words:\n        counts[w] = counts.get(w, 0) + 1\n    return counts`,
        xp: 45,
        masteryGain: 20,
        testCases: [
          { type: 'function', fnName: 'count_words', args: [words], expected, label: 'リストの出現回数を正しく集計' },
          { type: 'function', fnName: 'count_words', args: [[]], expected: {}, label: '空リスト → {}' }
        ]
      };
    }
  },
  {
    id: 'prob-coll-3',
    category: 'collections',
    difficulty: 'medium',
    generate() {
      const th = pick([60, 70, 80]);
      const data1 = { Aki: th + 12, Ken: th - 15, Yui: th, Ren: th - 2 };
      const exp1 = Object.entries(data1).filter(([, v]) => v >= th).map(([k]) => k).sort();
      const data2 = { Sota: th - 10, Hana: th - 5 };
      return {
        id: this.id,
        variantTag: makeVariantTag(),
        category: this.category,
        difficulty: this.difficulty,
        title: `辞書から${th}点以上のキーを抽出してソート`,
        prompt: `「名前: 点数」の辞書 scores を受け取り、点数が ${th} 以上である人の名前をアルファベット昇順のリストで返す関数 passed_names(scores) を実装してください。`,
        examples: `passed_names(${JSON.stringify(data1)}) -> ${JSON.stringify(exp1)}`,
        starterCode: `def passed_names(scores):\n    # items() と sorted() を活用しましょう\n    pass\n`,
        hints: [`return sorted([name for name, s in scores.items() if s >= ${th}])`],
        solution: `def passed_names(scores):\n    return sorted([name for name, s in scores.items() if s >= ${th}])`,
        xp: 50,
        masteryGain: 22,
        testCases: [
          { type: 'function', fnName: 'passed_names', args: [data1], expected: exp1, label: `${th}点以上を昇順抽出` },
          { type: 'function', fnName: 'passed_names', args: [data2], expected: [], label: '該当なし → []' }
        ]
      };
    }
  },
  {
    id: 'prob-coll-4',
    category: 'collections',
    difficulty: 'hard',
    generate() {
      const sample = pick([
        { Aki: '1A', Ken: '1B', Yui: '1A', Sota: '1B' },
        { Mei: 'East', Haru: 'West', Ren: 'East' },
        { Taro: 'Red', Jiro: 'Blue', Hana: 'Blue' }
      ]);
      const grouped = {};
      for (const [k, v] of Object.entries(sample)) {
        if (!grouped[v]) grouped[v] = [];
        grouped[v].push(k);
      }
      return {
        id: this.id,
        variantTag: makeVariantTag(),
        category: this.category,
        difficulty: this.difficulty,
        title: '辞書のキーと値を反転してグループ化',
        prompt: '「メンバー名: グループ名」の辞書 members を受け取り、「グループ名: [メンバー名のリスト]」の形にまとめ直す関数 group_by_team(members) を実装してください。',
        examples: `group_by_team(${JSON.stringify(sample)}) -> ${JSON.stringify(grouped)}`,
        starterCode: `def group_by_team(members):\n    grouped = {}\n    return grouped\n`,
        hints: ['for name, team in members.items(): で取り出し、キーがなければ空リストを作って append します。'],
        solution: `def group_by_team(members):\n    grouped = {}\n    for name, team in members.items():\n        if team not in grouped:\n            grouped[team] = []\n        grouped[team].append(name)\n    return grouped`,
        xp: 60,
        masteryGain: 24,
        testCases: [
          { type: 'function', fnName: 'group_by_team', args: [sample], expected: grouped, label: 'グループごとにリスト化' },
          { type: 'function', fnName: 'group_by_team', args: [{}], expected: {}, label: '空辞書 → {}' }
        ]
      };
    }
  },

  // ================= FUNCTIONS (4 templates) =================
  {
    id: 'prob-func-1',
    category: 'functions',
    difficulty: 'easy',
    generate() {
      const defGreet = pick(['こんにちは', 'ようこそ', 'お疲れさま']);
      const altGreet = pick(['おはよう', 'こんばんは', 'ハロー']);
      const n1 = pick(['太郎', 'さくら', 'ユイ']);
      const n2 = pick(['花子', '健太', 'レン']);
      return {
        id: this.id,
        variantTag: makeVariantTag(),
        category: this.category,
        difficulty: this.difficulty,
        title: 'デフォルト引数を使った挨拶関数',
        prompt: `名前 name と挨拶 greeting（デフォルト値 "${defGreet}"）を受け取り、"{greeting}、{name}さん！" を返す関数 greet(name, greeting="${defGreet}") を実装してください。`,
        examples: `greet("${n1}") -> "${defGreet}、${n1}さん！"\ngreet("${n2}", "${altGreet}") -> "${altGreet}、${n2}さん！"`,
        starterCode: `def greet(name, greeting="${defGreet}"):\n    pass\n`,
        hints: ['return f"{greeting}、{name}さん！" で書けます。'],
        solution: `def greet(name, greeting="${defGreet}"):\n    return f"{greeting}、{name}さん！"`,
        xp: 35,
        masteryGain: 18,
        testCases: [
          { type: 'function', fnName: 'greet', args: [n1], expected: `${defGreet}、${n1}さん！`, label: 'デフォルト引数が使われる' },
          { type: 'function', fnName: 'greet', args: [n2, altGreet], expected: `${altGreet}、${n2}さん！`, label: '第2引数を指定したとき' }
        ]
      };
    }
  },
  {
    id: 'prob-func-2',
    category: 'functions',
    difficulty: 'medium',
    generate() {
      const low = pick([0, 10]);
      const high = pick([100, 50]);
      const inside = Math.floor((low + high) / 2);
      return {
        id: this.id,
        variantTag: makeVariantTag(),
        category: this.category,
        difficulty: this.difficulty,
        title: `範囲制限関数 clamp（デフォルト ${low}〜${high}）`,
        prompt: `数値 x を最小値 low（デフォルト ${low}）〜最大値 high（デフォルト ${high}）の範囲に収めて返す関数 clamp(x, low=${low}, high=${high}) を実装してください。`,
        examples: `clamp(${low - 5}) -> ${low}\nclamp(${inside}) -> ${inside}\nclamp(${high + 20}) -> ${high}`,
        starterCode: `def clamp(x, low=${low}, high=${high}):\n    pass\n`,
        hints: ['min(max(x, low), high) と書くと1行で範囲内に収められます！'],
        solution: `def clamp(x, low=${low}, high=${high}):\n    return min(max(x, low), high)`,
        xp: 45,
        masteryGain: 20,
        testCases: [
          { type: 'function', fnName: 'clamp', args: [low - 5], expected: low, label: `下限未満 → ${low}` },
          { type: 'function', fnName: 'clamp', args: [inside], expected: inside, label: `範囲内 → ${inside}` },
          { type: 'function', fnName: 'clamp', args: [high + 20], expected: high, label: `上限超過 → ${high}` },
          { type: 'function', fnName: 'clamp', args: [15, 0, 10], expected: 10, label: '引数で範囲を上書き' }
        ]
      };
    }
  },
  {
    id: 'prob-func-3',
    category: 'functions',
    difficulty: 'medium',
    generate() {
      const a = randInt(2, 10) * 2;
      const b = randInt(5, 15) * 2;
      const c = randInt(8, 20) * 2;
      const avg = (a + b + c) / 3;
      return {
        id: this.id,
        variantTag: makeVariantTag(),
        category: this.category,
        difficulty: this.difficulty,
        title: '可変長引数（*nums）で平均を求める',
        prompt: '任意の個数の数値を受け取り、その平均値を返す関数 average_all(*nums) を実装してください。引数が1つも渡されなかった場合は 0 を返します。',
        examples: `average_all(${a}, ${b}, ${c}) -> ${avg}\naverage_all() -> 0`,
        starterCode: `def average_all(*nums):\n    pass\n`,
        hints: ['if not nums: return 0 で引数なしのケースを処理できます。'],
        solution: `def average_all(*nums):\n    if not nums:\n        return 0\n    return sum(nums) / len(nums)`,
        xp: 45,
        masteryGain: 20,
        testCases: [
          { type: 'function', fnName: 'average_all', args: [a, b, c], expected: avg, label: `average_all(${a}, ${b}, ${c}) == ${avg}` },
          { type: 'function', fnName: 'average_all', args: [3, 6], expected: 4.5, label: 'average_all(3, 6) == 4.5' },
          { type: 'function', fnName: 'average_all', args: [], expected: 0, label: '引数なし → 0' }
        ]
      };
    }
  },
  {
    id: 'prob-func-4',
    category: 'functions',
    difficulty: 'hard',
    generate() {
      const n1 = pick([4, 5, 6]);
      const n2 = pick([7, 8]);
      const fact = (n) => (n <= 1 ? 1 : n * fact(n - 1));
      return {
        id: this.id,
        variantTag: makeVariantTag(),
        category: this.category,
        difficulty: this.difficulty,
        title: '再帰関数で階乗（n!）を計算',
        prompt: '0以上の整数 n を受け取り、n の階乗（n!）を返す関数 factorial(n) を実装してください。0! は 1 です。',
        examples: `factorial(${n1}) -> ${fact(n1)}\nfactorial(0) -> 1`,
        starterCode: `def factorial(n):\n    # ベースケース: n <= 1 なら 1\n    pass\n`,
        hints: ['if n <= 1: return 1 / return n * factorial(n - 1)'],
        solution: `def factorial(n):\n    if n <= 1:\n        return 1\n    return n * factorial(n - 1)`,
        xp: 60,
        masteryGain: 24,
        testCases: [
          { type: 'function', fnName: 'factorial', args: [n1], expected: fact(n1), label: `${n1}! == ${fact(n1)}` },
          { type: 'function', fnName: 'factorial', args: [n2], expected: fact(n2), label: `${n2}! == ${fact(n2)}` },
          { type: 'function', fnName: 'factorial', args: [0], expected: 1, label: '0! == 1' }
        ]
      };
    }
  },

  // ================= ALGORITHMS (4 templates) =================
  {
    id: 'prob-algo-1',
    category: 'algorithms',
    difficulty: 'easy',
    generate() {
      const pal1 = pick(['Level', 'Radar', 'Civic', 'Madam']);
      const pal2 = pick(['しんぶんし', 'たけやぶやけた', 'トマト']);
      const nonPal = pick(['Python', 'Coding', 'Script']);
      return {
        id: this.id,
        variantTag: makeVariantTag(),
        category: this.category,
        difficulty: this.difficulty,
        title: '回文（パリンドローム）判定',
        prompt: '文字列 text を受け取り、大文字・小文字を区別せずに前から読んでも後ろから読んでも同じなら True、そうでなければ False を返す関数 is_palindrome(text) を実装してください。',
        examples: `is_palindrome("${pal1}") -> True\nis_palindrome("${nonPal}") -> False`,
        starterCode: `def is_palindrome(text):\n    pass\n`,
        hints: ['s = text.lower() とし、s == s[::-1] で逆順と比較できます。'],
        solution: `def is_palindrome(text):\n    s = text.lower()\n    return s == s[::-1]`,
        xp: 35,
        masteryGain: 18,
        testCases: [
          { type: 'function', fnName: 'is_palindrome', args: [pal1], expected: true, label: `"${pal1}" → True` },
          { type: 'function', fnName: 'is_palindrome', args: [pal2], expected: true, label: `"${pal2}" → True` },
          { type: 'function', fnName: 'is_palindrome', args: [nonPal], expected: false, label: `"${nonPal}" → False` }
        ]
      };
    }
  },
  {
    id: 'prob-algo-2',
    category: 'algorithms',
    difficulty: 'medium',
    generate() {
      const top = randInt(12, 20);
      const sec = randInt(6, 11);
      const low = randInt(1, 5);
      const arr = [sec, low, top, top, low];
      return {
        id: this.id,
        variantTag: makeVariantTag(),
        category: this.category,
        difficulty: this.difficulty,
        title: '重複を除いた2番目に大きい数',
        prompt: '整数のリスト nums を受け取り、「重複を除いた中で2番目に大きい値」を返す関数 second_largest(nums) を実装してください。ユニークな値が2種類未満の場合は None を返してください。',
        examples: `second_largest(${JSON.stringify(arr)}) -> ${sec}\nsecond_largest([7, 7]) -> None`,
        starterCode: `def second_largest(nums):\n    pass\n`,
        hints: ['unique = sorted(set(nums), reverse=True) を使うと重複排除＋降順ソートが1行でできます。'],
        solution: `def second_largest(nums):\n    unique = sorted(set(nums), reverse=True)\n    if len(unique) < 2:\n        return None\n    return unique[1]`,
        xp: 50,
        masteryGain: 22,
        testCases: [
          { type: 'function', fnName: 'second_largest', args: [arr], expected: sec, label: `${JSON.stringify(arr)} → ${sec}` },
          { type: 'function', fnName: 'second_largest', args: [[7, 7]], expected: null, label: '[7, 7] → None' },
          { type: 'function', fnName: 'second_largest', args: [[-10, -2, -5]], expected: -5, label: '負の数 [-10, -2, -5] → -5' }
        ]
      };
    }
  },
  {
    id: 'prob-algo-3',
    category: 'algorithms',
    difficulty: 'medium',
    generate() {
      const pairs = pick([
        { a: 'listen', b: 'silent', c: 'hello', d: 'world' },
        { a: 'earth', b: 'heart', c: 'python', d: 'typhoon' },
        { a: 'Dormitory', b: 'Dirtyroom', c: 'apple', d: 'pale' }
      ]);
      return {
        id: this.id,
        variantTag: makeVariantTag(),
        category: this.category,
        difficulty: this.difficulty,
        title: 'アナグラム判定',
        prompt: '2つの英単語 s1, s2 を受け取り、大文字・小文字を区別せず文字を並べ替えて一致すれば True、そうでなければ False を返す関数 is_anagram(s1, s2) を実装してください。',
        examples: `is_anagram("${pairs.a}", "${pairs.b}") -> True\nis_anagram("${pairs.c}", "${pairs.d}") -> False`,
        starterCode: `def is_anagram(s1, s2):\n    pass\n`,
        hints: ['sorted(s1.lower()) == sorted(s2.lower()) で簡単に比較できます！'],
        solution: `def is_anagram(s1, s2):\n    return sorted(s1.lower()) == sorted(s2.lower())`,
        xp: 50,
        masteryGain: 22,
        testCases: [
          { type: 'function', fnName: 'is_anagram', args: [pairs.a, pairs.b], expected: true, label: `"${pairs.a}" / "${pairs.b}" → True` },
          { type: 'function', fnName: 'is_anagram', args: [pairs.c, pairs.d], expected: false, label: `"${pairs.c}" / "${pairs.d}" → False` }
        ]
      };
    }
  },
  {
    id: 'prob-algo-4',
    category: 'algorithms',
    difficulty: 'hard',
    generate() {
      const a = randInt(2, 6);
      const b = randInt(7, 13);
      const target = a + b;
      const arr1 = [a, 20, b, 30];
      const c = randInt(3, 8);
      const d = randInt(9, 15);
      const arr2 = [1, c, d, 25];
      return {
        id: this.id,
        variantTag: makeVariantTag(),
        category: this.category,
        difficulty: this.difficulty,
        title: 'Two Sum（合計がtargetになるペア探索）',
        prompt: '整数のリスト nums と目標値 target を受け取り、足して target になる2つの要素のインデックスを昇順リスト [i, j] で返す関数 two_sum(nums, target) を実装してください（必ず1組の答えがあるものとします）。',
        examples: `two_sum(${JSON.stringify(arr1)}, ${target}) -> [0, 2]`,
        starterCode: `def two_sum(nums, target):\n    # 辞書 seen = {} を使うと高速に解けます\n    pass\n`,
        hints: ['need = target - num が seen にあれば [seen[need], i] を返します。'],
        solution: `def two_sum(nums, target):\n    seen = {}\n    for i, num in enumerate(nums):\n        need = target - num\n        if need in seen:\n            return [seen[need], i]\n        seen[num] = i`,
        xp: 70,
        masteryGain: 26,
        testCases: [
          { type: 'function', fnName: 'two_sum', args: [arr1, target], expected: [0, 2], label: `${JSON.stringify(arr1)}, ${target} → [0, 2]` },
          { type: 'function', fnName: 'two_sum', args: [arr2, c + d], expected: [1, 2], label: `${JSON.stringify(arr2)}, ${c + d} → [1, 2]` },
          { type: 'function', fnName: 'two_sum', args: [[4, 4], 8], expected: [0, 1], label: '同じ値のペア [4, 4], 8 → [0, 1]' }
        ]
      };
    }
  }
];

export const ADAPTIVE_PROBLEMS = PROBLEM_TEMPLATES;

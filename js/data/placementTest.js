// Dynamic placement & post-plan graduation diagnosis test generator.
// Every run generates fresh numeric/code variants so learners cannot just memorize fixed answers.

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function buildMcqOptions(correctVal, distractors) {
  const unique = [String(correctVal)];
  for (const d of distractors) {
    const s = String(d);
    if (!unique.includes(s)) unique.push(s);
    if (unique.length === 4) break;
  }
  while (unique.length < 4) {
    unique.push('エラーになる');
  }
  // Fisher-Yates shuffle
  const shuffled = [...unique];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return {
    options: shuffled,
    correctIndex: shuffled.indexOf(String(correctVal))
  };
}

export function generatePlacementQuestions() {
  // Q1: basics — operator precedence
  const a = randInt(4, 9);
  const b = randInt(2, 5);
  const c = pick([2, 3]);
  const ans1 = a + b * c;
  const q1Opts = buildMcqOptions(ans1, [(a + b) * c, `${a}${b}${c}`, a * b + c]);

  // Q2: conditionals — if / elif / else
  const cutHigh = pick([85, 90]);
  const cutMid = pick([65, 70]);
  const score = pick([cutMid + 5, cutHigh + 3, cutMid - 10]);
  const ans2 = score >= cutHigh ? 'A' : score >= cutMid ? 'B' : 'C';
  const q2Opts = buildMcqOptions(ans2, ['A', 'B', 'C', 'B と C の両方']);

  // Q3: loops — range sum
  const end = pick([5, 6, 7]);
  let ans3 = 0;
  for (let i = 1; i < end; i++) ans3 += i;
  const q3Opts = buildMcqOptions(ans3, [ans3 + end, end, end - 1]);

  // Q4: collections — list append & negative indexing
  const added = pick(['orange', 'grape', 'melon', 'peach']);
  const q4Opts = buildMcqOptions(added, ['apple', 'cherry', 'エラーになる']);

  // Q5: functions — default argument
  const x = randInt(3, 6);
  const mult = pick([2, 3]);
  const defAdd = pick([1, 2, 5]);
  const ans5 = x * mult + defAdd;
  const q5Opts = buildMcqOptions(ans5, [x * mult, ans5 + 1, 'エラーになる']);

  // Q6: algorithms — list comprehension count
  const nums = [
    randInt(1, 3) * 2 + 1,
    randInt(2, 5) * 2,
    randInt(1, 4) * 2,
    randInt(4, 7) * 2 + 1,
    randInt(3, 6) * 2
  ];
  const evens = nums.filter((n) => n % 2 === 0);
  const evenSum = evens.reduce((s, v) => s + v, 0);
  const ans6 = `偶数の個数（${evens.length}）`;
  const q6Opts = buildMcqOptions(ans6, [
    `偶数の合計（${evenSum}）`,
    `奇数の個数（${nums.length - evens.length}）`,
    `最大値（${Math.max(...nums)}）`
  ]);

  // Q7: live coding challenge (rotated randomly)
  const codingVariants = [
    {
      prompt: '【実技ミニ問題（スキップ可）】整数のリスト nums を受け取り、その中の最大値を返す関数 find_max(nums) を書いてみましょう。わからなければ「スキップして結果を見る」を押してOKです。',
      starterCode: `def find_max(nums):\n    # ここにコードを書いてください\n    pass\n`,
      testCases: [
        { type: 'function', fnName: 'find_max', args: [[3, 9, 2]], expected: 9, label: 'find_max([3, 9, 2]) == 9' },
        { type: 'function', fnName: 'find_max', args: [[-5, -1, -10]], expected: -1, label: 'find_max([-5, -1, -10]) == -1' }
      ]
    },
    {
      prompt: '【実技ミニ問題（スキップ可）】整数のリスト nums を受け取り、その中の最小値を返す関数 find_min(nums) を書いてみましょう。わからなければ「スキップして結果を見る」を押してOKです。',
      starterCode: `def find_min(nums):\n    # ここにコードを書いてください\n    pass\n`,
      testCases: [
        { type: 'function', fnName: 'find_min', args: [[8, 3, 12]], expected: 3, label: 'find_min([8, 3, 12]) == 3' },
        { type: 'function', fnName: 'find_min', args: [[-2, -9, 4]], expected: -9, label: 'find_min([-2, -9, 4]) == -9' }
      ]
    },
    {
      prompt: '【実技ミニ問題（スキップ可）】整数のリスト nums を受け取り、偶数だけを合計して返す関数 sum_even(nums) を書いてみましょう。わからなければ「スキップして結果を見る」を押してOKです。',
      starterCode: `def sum_even(nums):\n    # ここにコードを書いてください\n    pass\n`,
      testCases: [
        { type: 'function', fnName: 'sum_even', args: [[1, 4, 7, 6]], expected: 10, label: 'sum_even([1, 4, 7, 6]) == 10' },
        { type: 'function', fnName: 'sum_even', args: [[3, 5, 9]], expected: 0, label: 'sum_even([3, 5, 9]) == 0' }
      ]
    }
  ];
  const codingQ = pick(codingVariants);

  return [
    {
      id: 'pt-1',
      category: 'basics',
      type: 'mcq',
      prompt: '次のPythonコードを実行すると、画面に何が表示されますか？',
      code: `a = ${a}\nb = ${b}\nprint(a + b * ${c})`,
      ...q1Opts
    },
    {
      id: 'pt-2',
      category: 'conditionals',
      type: 'mcq',
      prompt: '次のコードの出力結果として正しいものを選んでください。',
      code: `score = ${score}\nif score >= ${cutHigh}:\n    print("A")\nelif score >= ${cutMid}:\n    print("B")\nelse:\n    print("C")`,
      ...q2Opts
    },
    {
      id: 'pt-3',
      category: 'loops',
      type: 'mcq',
      prompt: '次のコードを実行したとき、total の最終的な値はいくつになりますか？',
      code: `total = 0\nfor i in range(1, ${end}):\n    total += i\nprint(total)`,
      ...q3Opts
    },
    {
      id: 'pt-4',
      category: 'collections',
      type: 'mcq',
      prompt: '次のコードの出力結果を選んでください。',
      code: `fruits = ["apple", "banana", "cherry"]\nfruits.append("${added}")\nprint(fruits[-1])`,
      ...q4Opts
    },
    {
      id: 'pt-5',
      category: 'functions',
      type: 'mcq',
      prompt: '次のコードを実行すると何が表示されますか？',
      code: `def calc(x, add=${defAdd}):\n    return x * ${mult} + add\n\nprint(calc(${x}))`,
      ...q5Opts
    },
    {
      id: 'pt-6',
      category: 'algorithms',
      type: 'mcq',
      prompt: '次のコードは何を計算して出力していますか？',
      code: `nums = ${JSON.stringify(nums)}\nans = [n for n in nums if n % 2 == 0]\nprint(len(ans))`,
      ...q6Opts
    },
    {
      id: 'pt-7',
      category: 'algorithms',
      type: 'code',
      ...codingQ
    }
  ];
}

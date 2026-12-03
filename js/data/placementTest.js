export const PLACEMENT_QUESTIONS = [
  {
    id: 'pt-1',
    category: 'basics',
    type: 'mcq',
    prompt: '次のPythonコードを実行すると、画面に何が表示されますか？',
    code: `a = 7\nb = 3\nprint(a + b * 2)`,
    options: ['20', '13', '732', 'エラーになる'],
    correctIndex: 1,
    explanation: '掛け算が足し算より先に計算されるため、7 + (3 * 2) = 13 になります。'
  },
  {
    id: 'pt-2',
    category: 'conditionals',
    type: 'mcq',
    prompt: '次のコードの出力結果として正しいものを選んでください。',
    code: `score = 75\nif score >= 90:\n    print("A")\nelif score >= 70:\n    print("B")\nelse:\n    print("C")`,
    options: ['A', 'B', 'C', 'B と C の両方が表示される'],
    correctIndex: 1,
    explanation: 'scoreは75なので最初のifはFalse、次のelif (75 >= 70) がTrueとなり "B" が表示されます。'
  },
  {
    id: 'pt-3',
    category: 'loops',
    type: 'mcq',
    prompt: '次のコードを実行したとき、total の最終的な値はいくつになりますか？',
    code: `total = 0\nfor i in range(1, 5):\n    total += i\nprint(total)`,
    options: ['10', '15', '5', '4'],
    correctIndex: 0,
    explanation: 'range(1, 5) は 1, 2, 3, 4 を生成するため、1 + 2 + 3 + 4 = 10 になります。'
  },
  {
    id: 'pt-4',
    category: 'collections',
    type: 'mcq',
    prompt: '次のコードの出力結果を選んでください。',
    code: `fruits = ["apple", "banana", "cherry"]\nfruits.append("orange")\nprint(fruits[-1])`,
    options: ['apple', 'cherry', 'orange', 'エラーになる'],
    correctIndex: 2,
    explanation: 'appendで末尾に "orange" が追加され、インデックス -1 は末尾の要素を取り出します。'
  },
  {
    id: 'pt-5',
    category: 'functions',
    type: 'mcq',
    prompt: '次のコードを実行すると何が表示されますか？',
    code: `def double_plus(x, add=1):\n    return x * 2 + add\n\nprint(double_plus(4))`,
    options: ['8', '9', '10', 'エラーになる'],
    correctIndex: 1,
    explanation: 'デフォルト引数 add=1 が使われるため、4 * 2 + 1 = 9 が返されます。'
  },
  {
    id: 'pt-6',
    category: 'algorithms',
    type: 'mcq',
    prompt: '次のコードは何を計算して出力していますか？',
    code: `nums = [3, 8, 2, 10, 5]\nans = [n for n in nums if n % 2 == 0]\nprint(len(ans))`,
    options: ['偶数の合計（18）', '偶数の個数（3）', '奇数の個数（2）', '最大値（10）'],
    correctIndex: 1,
    explanation: 'リスト内包表記で偶数 [8, 2, 10] を抽出し、len() でその個数 3 を出力しています。'
  },
  {
    id: 'pt-7',
    category: 'algorithms',
    type: 'code',
    prompt: '【実技ミニ問題（スキップ可）】整数のリスト nums を受け取り、その中の最大値を返す関数 find_max(nums) を書いてみましょう。わからなければ下の「スキップして結果を見る」を押してOKです！',
    starterCode: `def find_max(nums):\n    # ここにコードを書いてください\n    pass\n`,
    testCases: [
      {
        label: 'find_max([3, 9, 2]) == 9',
        type: 'function',
        fnName: 'find_max',
        args: [[3, 9, 2]],
        expected: 9
      },
      {
        label: 'find_max([-5, -1, -10]) == -1',
        type: 'function',
        fnName: 'find_max',
        args: [[-5, -1, -10]],
        expected: -1
      }
    ]
  }
];

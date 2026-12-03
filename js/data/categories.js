export const CATEGORIES = [
  {
    id: 'basics',
    code: '01',
    name: '基本・変数・演算',
    shortName: '基本・変数',
    iconKey: 'code',
    color: '#0052cc',
    description: 'print出力、変数、数値計算、文字列操作などPythonの基礎'
  },
  {
    id: 'conditionals',
    code: '02',
    name: '条件分岐',
    shortName: '条件分岐',
    iconKey: 'branch',
    color: '#0369a1',
    description: 'if / elif / else と比較・論理演算子による制御フロー'
  },
  {
    id: 'loops',
    code: '03',
    name: '繰り返し',
    shortName: '繰り返し',
    iconKey: 'repeat',
    color: '#0f766e',
    description: 'for文・while文・rangeによる反復処理と集計'
  },
  {
    id: 'collections',
    code: '04',
    name: 'データ構造',
    shortName: 'リスト・辞書',
    iconKey: 'database',
    color: '#b45309',
    description: 'リストや辞書を用いた複数データの保持と変換'
  },
  {
    id: 'functions',
    code: '05',
    name: '関数',
    shortName: '関数',
    iconKey: 'layers',
    color: '#4338ca',
    description: 'defによる処理の部品化、引数、戻り値、再帰'
  },
  {
    id: 'algorithms',
    code: '06',
    name: '実践・アルゴリズム',
    shortName: 'アルゴリズム',
    iconKey: 'cpu',
    color: '#be123c',
    description: '文字列判定・探索・集計など複数知識の統合課題'
  }
];

export const CATEGORY_MAP = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c])
);

export function getMasteryStateClass(score) {
  if (score >= 70) return 'state-mastered';
  if (score >= 30) return 'state-progress';
  return 'state-weak';
}

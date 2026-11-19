// test-cases.json の structured_output.cases を、テスト仕様書の Excel に書き出す。
//
// 使い方（リポジトリのルートで）:
//   node scripts/test-spec/to-xlsx.mjs [入力JSON] [出力xlsx]
// 省略時は test-cases.json → docs/test/テスト仕様書_購入手続き.xlsx
//
// 入力は `claude -p --output-format json` の結果（structured_output.cases）のほか、
// { "cases": [...] } だけの JSON も受け付ける。各ケースの形は docs/test/test-case.schema.json。
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import ExcelJS from 'exceljs';

const inputPath = process.argv[2] ?? 'test-cases.json';
const outputPath = process.argv[3] ?? path.join('docs', 'test', 'テスト仕様書_購入手続き.xlsx');

const COLUMNS = [
  { header: 'ID', key: 'id', width: 14 },
  { header: '観点ID', key: 'viewpointId', width: 9 },
  { header: '画面', key: 'screen', width: 22 },
  { header: 'テスト項目', key: 'title', width: 40 },
  { header: '前提', key: 'precondition', width: 36 },
  { header: '手順', key: 'steps', width: 60 },
  { header: '期待結果', key: 'expected', width: 50 },
  { header: '優先度', key: 'priority', width: 8 },
  // 以下はテスト実施時に人が記入する
  { header: '結果', key: 'result', width: 8 },
  { header: '確認者', key: 'checker', width: 10 },
  { header: '確認日', key: 'checkedOn', width: 12 },
];

const REQUIRED = ['id', 'viewpointId', 'screen', 'title', 'steps', 'expected', 'priority'];
const PRIORITIES = ['高', '中', '低'];

function loadCases(json) {
  const cases = json?.structured_output?.cases ?? json?.cases;
  if (!Array.isArray(cases)) {
    throw new Error(`${inputPath} に structured_output.cases（または cases）の配列がありません。`);
  }
  cases.forEach((c, i) => {
    const missing = REQUIRED.filter((k) => c[k] === undefined || c[k] === null || c[k] === '');
    if (missing.length > 0) {
      throw new Error(`cases[${i}]（${c.id ?? 'IDなし'}）に必須項目がありません: ${missing.join(', ')}`);
    }
    if (!Array.isArray(c.steps)) {
      throw new Error(`cases[${i}]（${c.id}）の steps が配列ではありません。`);
    }
    if (!PRIORITIES.includes(c.priority)) {
      throw new Error(`cases[${i}]（${c.id}）の priority が「高・中・低」のどれでもありません: ${c.priority}`);
    }
  });
  const ids = cases.map((c) => c.id);
  const dup = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (dup.length > 0) {
    throw new Error(`ID が重複しています: ${[...new Set(dup)].join(', ')}`);
  }
  return cases;
}

// PowerShell の `>` で保存した JSON は先頭に BOM が付くので取り除く
const text = await readFile(inputPath, 'utf8');
const json = JSON.parse(text.charCodeAt(0) === 0xfeff ? text.slice(1) : text);
const cases = loadCases(json);

const workbook = new ExcelJS.Workbook();
const sheet = workbook.addWorksheet('テスト仕様書', {
  views: [{ state: 'frozen', ySplit: 1 }],
});
sheet.columns = COLUMNS;

for (const c of cases) {
  sheet.addRow({
    id: c.id,
    viewpointId: c.viewpointId,
    screen: c.screen,
    title: c.title,
    precondition: c.precondition ?? '',
    steps: c.steps.map((s, i) => `${i + 1}. ${s}`).join('\n'),
    expected: c.expected,
    priority: c.priority,
    result: '',
    checker: '',
    checkedOn: '',
  });
}

const border = {
  top: { style: 'thin' },
  left: { style: 'thin' },
  bottom: { style: 'thin' },
  right: { style: 'thin' },
};

sheet.eachRow((row, rowNumber) => {
  row.eachCell({ includeEmpty: true }, (cell) => {
    cell.border = border;
    cell.alignment = { vertical: 'top', wrapText: true };
  });
  if (rowNumber === 1) {
    row.font = { bold: true };
    row.eachCell((cell) => {
      cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD9E1F2' } };
    });
  }
});

// 確認日は日付として入力できるようにする
sheet.getColumn('checkedOn').numFmt = 'yyyy/mm/dd';
sheet.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: COLUMNS.length } };

await workbook.xlsx.writeFile(outputPath);
process.stdout.write(`${cases.length} 件を ${outputPath} に書き出しました。\n`);

import { describe, expect, it } from 'vitest';
import { PRODUCTS, type ProductCode } from '../../../../../test-support/products';
import { buildOrderSummary } from './orderSummary';
import type { CartItem } from './types';

const item = (code: ProductCode, quantity = 1, giftWrap = false): CartItem => ({
  sku: code,
  name: PRODUCTS[code].name,
  unitPrice: PRODUCTS[code].price,
  quantity,
  giftWrap,
});

describe('buildOrderSummary', () => {
  it('BT-350 1点：合計3,300円、うち消費税300円', () => {
    const summary = buildOrderSummary([item('BT-350')]);
    expect(summary.total).toBeYen(3300);
    expect(summary.taxTotal).toBeYen(300);
  });

  it('保存容器S・M・L：合計3,410円、うち消費税310円', () => {
    const summary = buildOrderSummary([item('FC-S'), item('FC-M'), item('FC-L')]);
    expect(summary.total).toBeYen(3410);
    expect(summary.taxTotal).toBeYen(310);
  });

  it('包装を選ぶと包装料の明細が商品の後ろに1行増える', () => {
    const summary = buildOrderSummary([item('BT-350', 1, true)]);
    expect(summary.lines.map((line) => line.lineType)).toEqual(['product', 'gift_wrap']);
    expect(summary.lines[1]).toMatchObject({ name: 'ギフト包装', amount: 350, parentSku: 'BT-350' });
  });

  it('包装した商品が2個なら包装料は700円', () => {
    const summary = buildOrderSummary([item('LT-01', 2, true)]);
    expect(summary.total).toBeYen(3300 + 700);
  });

  it('付与予定ポイント：BT-350 1点で33ポイント', () => {
    expect(buildOrderSummary([item('BT-350')]).pointsToEarn).toBe(33);
  });

  it('カートが空：合計0円、消費税0円', () => {
    const summary = buildOrderSummary([]);
    expect(summary.total).toBeYen(0);
    expect(summary.taxTotal).toBeYen(0);
  });

  it('商品10種類を1点ずつ、すべて包装：合計30,010円、うち消費税2,728円', () => {
    const codes = Object.keys(PRODUCTS) as ProductCode[];
    expect(codes).toHaveLength(10);
    const summary = buildOrderSummary(codes.map((code) => item(code, 1, true)));
    expect(summary.total).toBeYen(30010);
    expect(summary.taxTotal).toBeYen(2728);
  });
});

// 金額計算テストケース（消費税）：docs/test/金額計算テストケース.xlsx の No.1～8。
// 正しい消費税＝税率ごとの税込合計 × 10 ÷ 110 を1回だけ切り捨て（KEC-17、PR #142）
// 1行＝表の1行（No.順）。total は「税込合計」、tax は「消費税（正）」の列の値をそのまま書く。
const taxCases: { id: string; caseName: string; items: CartItem[]; total: number; tax: number }[] = [
  { id: 'TC-TAX-001', caseName: 'BT-350 1点', items: [item('BT-350')], total: 3300, tax: 300 },
  { id: 'TC-TAX-002', caseName: '包装1点', items: [item('BT-350', 1, true)], total: 3650, tax: 331 },
  { id: 'TC-TAX-003', caseName: '包装2点', items: [item('BT-350', 1, true), item('BT-500', 1, true)], total: 7850, tax: 713 },
  { id: 'TC-TAX-004', caseName: '保存容器S・M・Lをそれぞれ包装', items: [item('FC-S', 1, true), item('FC-M', 1, true), item('FC-L', 1, true)], total: 4460, tax: 405 },
  { id: 'TC-TAX-005', caseName: 'リネンふきん2点＋包装2点（1行）', items: [item('LT-01', 2, true)], total: 4000, tax: 363 },
  { id: 'TC-TAX-006', caseName: '木のマグカップ＋包装', items: [item('MG-01', 1, true)], total: 2990, tax: 271 },
  { id: 'TC-TAX-007', caseName: 'すっきりボトル3点（包装なし）', items: [item('SB-480', 3)], total: 8910, tax: 810 },
  { id: 'TC-TAX-008', caseName: 'バスタオル＋マグ＋包装2点', items: [item('LT-02', 1, true), item('MG-01', 1, true)], total: 8840, tax: 803 },
];

const yen = (value: number) => value.toLocaleString('ja-JP');

describe('buildOrderSummary（金額計算テストケース：消費税）', () => {
  // '$title' だと名前が引用符で囲まれて途中で切られるため、'%s' でそのまま出す。
  it.each(
    taxCases.map((c) => [`[${c.id}] ${c.caseName}：税込${yen(c.total)}円の消費税は${yen(c.tax)}円`, c] as const),
  )('%s', (_title, { items, total, tax }) => {
    const summary = buildOrderSummary(items);
    expect(summary.total).toBeYen(total);
    expect(summary.taxTotal).toBeYen(tax);
  });

  // 表の No.9 は判定「未確定」で期待値がまだない。buildOrderSummary もクーポンを受け取れない。
  // 表に期待値が入り、buildOrderSummary がクーポンを扱えるようになったら taxCases に移す。
  it.todo('[TC-TAX-009] クーポン500円引き＋包装あり：値引き後の税込合計で消費税を計算する');
});

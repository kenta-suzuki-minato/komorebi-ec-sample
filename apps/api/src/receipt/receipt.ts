import { calcOrderTotals, formatYen, TAX_RATES, type TaxBreakdown } from '@komorebi/domain';
import { toPricedLines } from '../orderLines';
import type { OrderRecord } from '../types';

// 領収書（適格簡易請求書）。税率ごとの対象額と消費税額を載せる（KEC-10）。

export interface ReceiptRow {
  label: string;
  amount: string;
}

export interface ReceiptData {
  title: string;
  addressee: string;
  orderNo: string;
  rows: ReceiptRow[];
  totalLabel: string;
  taxRows: { label: string; taxable: string; tax: string }[];
}

/** 明細がない場合も、標準税率の行（0円）を1行載せる */
const EMPTY_STANDARD_ROW: TaxBreakdown = { rate: TAX_RATES.standard, taxableAmount: 0, tax: 0 };

/** 0.1 → "10%対象"（税率の表示用。金額の丸めではない） */
function rateLabel(rate: number): string {
  return `${Math.round(rate * 100)}%対象`;
}

/** 合計と税率ごとの対象額・消費税額は calcOrderTotals の結果をそのまま載せる（KEC-17） */
export function buildReceipt(order: OrderRecord, addressee: string): ReceiptData {
  const rows = order.lines.map((line) => ({
    label: `${line.name} × ${line.qty}`,
    amount: formatYen(Number(line.amountInclTax)),
  }));

  const totals = calcOrderTotals(toPricedLines(order.lines));
  const breakdown = totals.breakdown.length > 0 ? totals.breakdown : [EMPTY_STANDARD_ROW];

  return {
    title: '領収書',
    addressee: `${addressee} 様`,
    orderNo: order.orderNo,
    rows,
    totalLabel: formatYen(totals.total),
    taxRows: breakdown.map((row) => ({
      label: rateLabel(row.rate),
      taxable: formatYen(row.taxableAmount),
      tax: formatYen(row.tax),
    })),
  };
}

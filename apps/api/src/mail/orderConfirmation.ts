import { calcOrderTotals, formatYen, TAX_RATES } from '@komorebi/domain';
import Mustache from 'mustache';
import { toPricedLines } from '../orderLines';
import type { OrderRecord } from '../types';
import { ORDER_CONFIRMATION_TEMPLATE } from './orderConfirmationTemplate';

/** 注文確認メールの本文（KEC-16）。合計・消費税・税率別の内訳はすべて calcOrderTotals の結果を使う（KEC-17） */
export function renderOrderConfirmationMail(order: OrderRecord): string {
  const totals = calcOrderTotals(toPricedLines(order.lines));
  const standard = totals.breakdown.find((row) => row.rate === TAX_RATES.standard);

  return Mustache.render(ORDER_CONFIRMATION_TEMPLATE, {
    customerName: order.customerName,
    orderNo: order.orderNo,
    lines: order.lines.map((line) => ({
      name: line.name,
      qty: line.qty,
      amount: formatYen(Number(line.amountInclTax)),
    })),
    total: formatYen(totals.total),
    taxTotal: formatYen(totals.taxTotal),
    standardAmount: formatYen(standard?.taxableAmount ?? 0),
    standardTax: formatYen(standard?.tax ?? 0),
    noshi: order.noshi ?? false,
  });
}

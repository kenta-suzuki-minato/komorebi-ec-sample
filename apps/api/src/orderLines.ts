import { TAX_RATES, type PricedLine } from '@komorebi/domain';
import type { OrderLineRecord } from './types';

/** DBの明細を金額計算用の明細に変換する。税率はDBの税率コードで domain の TAX_RATES を引く（KEC-17） */
export function toPricedLines(lines: readonly OrderLineRecord[]): PricedLine[] {
  return lines.map((line) => ({
    lineType: line.lineType,
    amount: Number(line.amountInclTax),
    taxRate: TAX_RATES[line.taxRateCode],
  }));
}

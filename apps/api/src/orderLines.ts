import { TAX_RATES, type PricedLine } from '@komorebi/domain';
import type { OrderLineRecord } from './types';

/** DBの税率コード → 税率。値は domain の TAX_RATES を使う（KEC-17） */
const TAX_RATE_BY_CODE = { standard: TAX_RATES.standard } as const;

/** DBの明細を金額計算用の明細に変換する */
export function toPricedLines(lines: readonly OrderLineRecord[]): PricedLine[] {
  return lines.map((line) => ({
    lineType: line.lineType,
    amount: Number(line.amountInclTax),
    taxRate: TAX_RATE_BY_CODE[line.taxRateCode],
  }));
}

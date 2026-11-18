import { calcPointExpiryDate } from '@komorebi/domain';
import { describe, expect, it } from 'vitest';
import { formatPointExpiryLabel } from './pointExpiryLabel';

describe('formatPointExpiryLabel', () => {
  it('2027-11-18 →「2027年11月18日まで」', () => {
    expect(formatPointExpiryLabel('2027-11-18')).toBe('2027年11月18日まで');
  });

  it('月・日の先頭の0は付けない：2028-01-05 →「2028年1月5日まで」', () => {
    expect(formatPointExpiryLabel('2028-01-05')).toBe('2028年1月5日まで');
  });

  it('日本時間 2026-11-18 0:30 の注文 →「2027年11月18日まで」（要件定義書_ポイント 2章の例）', () => {
    const expiresOn = calcPointExpiryDate(new Date('2026-11-18T00:30:00+09:00'));
    expect(formatPointExpiryLabel(expiresOn)).toBe('2027年11月18日まで');
  });

  it.each(['', '2027/11/18', '2027-11-18T00:00:00Z', '27-11-18'])('形式が違う値（%s）はエラー', (value) => {
    expect(() => formatPointExpiryLabel(value)).toThrow();
  });
});

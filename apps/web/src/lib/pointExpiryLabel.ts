// ポイント履歴に出す失効予定日の文言（スプリント3レビューでのご要望）。
// 画面のどこに出すかはスプリント6で決める。ここでは文字列を作るだけ。

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * 失効予定日 "YYYY-MM-DD"（calcPointExpiryDate の戻り値。日本時間の日付）から
 * 「2027年11月18日まで」の形の文字列を作る。
 * Date を経由しないので、ブラウザのタイムゾーンで日付がずれない。
 */
export function formatPointExpiryLabel(expiresOn: string): string {
  const match = DATE_PATTERN.exec(expiresOn);
  if (!match) {
    throw new Error(`失効予定日の形式が正しくありません（YYYY-MM-DD）：${expiresOn}`);
  }
  const [, year, month, day] = match;
  return `${Number(year)}年${Number(month)}月${Number(day)}日まで`;
}

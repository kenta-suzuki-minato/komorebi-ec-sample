// お届け先の入力チェック（郵便番号・電話番号）。

// NFKC で変わらない文字のうち、ハイフンとして扱うもの。
// ー（長音記号。NFKC 後の半角 ｰ もこれになる）、‐（ハイフン記号）、−（マイナス記号）。
// 全角ハイフン（－）は NFKC で "-" になるので、ここには含めない。
const HYPHEN_LIKE = /[ー‐−]/g;

/** 全角・半角を NFKC でそろえ、ハイフンに似た記号を "-" にする */
function unifyWidthAndHyphens(input: string): string {
  return input.normalize('NFKC').replace(HYPHEN_LIKE, '-').trim();
}

/** "123-4567" または "1234567" を "123-4567" にそろえる。先頭の〒は取り除く。形式が違えば null */
export function normalizePostalCode(input: string): string | null {
  const text = unifyWidthAndHyphens(input).replace(/^〒\s*/, '');
  const match = /^(\d{3})-?(\d{4})$/.exec(text);
  return match ? `${match[1]}-${match[2]}` : null;
}

/** 電話番号をハイフンなしの数字だけにそろえる。空白とかっこは取り除く。10桁または11桁でなければ null */
export function normalizePhoneNumber(input: string): string | null {
  const digits = unifyWidthAndHyphens(input).replace(/[-\s()]/g, '');
  return /^0\d{9,10}$/.test(digits) ? digits : null;
}

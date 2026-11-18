// 会員ポイント（要件定義書 3.4、技術設計書 3.4）。
import type { PricedLine } from './tax';

/** 100円（税込）につき1ポイント */
export const POINT_UNIT_YEN = 100;

/** 出荷時に付与するポイント数 */
export function calcEarnedPoints(lines: readonly PricedLine[]): number {
  return lines
    .filter((line) => line.lineType !== 'shipping')
    .reduce((points, line) => points + Math.floor(line.amount / POINT_UNIT_YEN), 0);
}

/**
 * 購入時に充当できるポイント数。
 * 1ポイント＝1円。残高と、充当前の支払金額の小さいほうまで。
 */
export function calcUsablePoints(balance: number, requested: number, payableAmount: number): number {
  if (requested <= 0 || balance <= 0) return 0;
  return Math.min(requested, balance, payableAmount);
}

/** 日本時間（UTC+9。夏時間なし）と UTC の差 */
const JST_OFFSET_MS = 9 * 60 * 60 * 1000;

/**
 * ポイントの有効期限：最後に購入した日から1年間。"YYYY-MM-DD"（日本時間の日付）で返す。
 * 「購入した日」は注文確定日時（orders.ordered_at）の日本時間の日付（要件定義書_ポイント 2章）。
 * 実行環境のタイムゾーンに左右されないよう、UTC+9 にずらしてから UTC のメソッドで日付を取り出す。
 */
export function calcPointExpiryDate(lastPurchasedAt: Date): string {
  const expiry = new Date(lastPurchasedAt.getTime() + JST_OFFSET_MS);
  // 2月29日に購入した場合の扱いは未決（お客様に確認中）。ここでは決めずに setUTCFullYear の結果に任せている。
  expiry.setUTCFullYear(expiry.getUTCFullYear() + 1);
  return expiry.toISOString().slice(0, 10);
}

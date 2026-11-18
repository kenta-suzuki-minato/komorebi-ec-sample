-- のしの表書きに「御祝」を追加（#147）。0003 は適用済みの環境があるため書き換えない。
ALTER TABLE orders DROP CONSTRAINT orders_noshi_omotegaki_check;
ALTER TABLE orders ADD CONSTRAINT orders_noshi_omotegaki_check
  CHECK (noshi_omotegaki IN ('無地', '御歳暮', '御年賀', '内祝', '御祝'));

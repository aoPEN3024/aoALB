import test from "node:test";
import assert from "node:assert/strict";
import { filterCaptionHistory, reusableCaptionFields } from "../ui/js/caption-history.js";
import { MemoryRepository } from "../ui/js/memory-repository.js";

test("文言履歴は本文・工種・測点・台帳名で検索できる", () => {
  const history = {
    current: [{ koushu: "塗装工", sokuten: "P1", body: "上塗り状況", ledgerTitle: "出来形" }],
    other: [{ koushu: "足場工", sokuten: "A1", body: "設置完了", ledgerTitle: "施工状況" }],
  };
  assert.equal(filterCaptionHistory(history, "上塗り").current.length, 1);
  assert.equal(filterCaptionHistory(history, "施工状況").other.length, 1);
  assert.equal(filterCaptionHistory(history, "存在しない").current.length, 0);
});

test("まとめて反映では履歴の空欄で現在値を消さない", () => {
  assert.deepEqual(reusableCaptionFields({ koushu: "塗装工", sokuten: "", body: "施工状況" }), { koushu: "塗装工", body: "施工状況" });
});

test("同じ工事内の現在の台帳と他の台帳を分けて集計する", async () => {
  const repo = new MemoryRepository(3);
  await repo.createProject("", { name: "架空工事" });
  const current = await repo.createLedger("現在の台帳");
  const other = await repo.createLedger("他の台帳");
  const photos = await repo.listPhotos();
  await repo.applyLedgerOps(current.uuid, [
    { op: "SetCaption", photo: photos[0].uuid, fields: { body: "施工状況" } },
    { op: "SetCaption", photo: photos[1].uuid, fields: { body: "施工状況" } },
  ]);
  await repo.applyLedgerOps(other.uuid, [{ op: "SetCaption", photo: photos[2].uuid, fields: { sokuten: "P3", body: "完了" } }]);
  const history = await repo.captionHistory(current.uuid);
  assert.equal(history.current.length, 1);
  assert.equal(history.current[0].useCount, 2);
  assert.equal(history.other[0].ledgerTitle, "他の台帳");
});

const KEYS = ["koushu", "sokuten", "body"];

export function filterCaptionHistory(history, query = "", limit = 20) {
  const needle = String(query).trim().toLocaleLowerCase("ja");
  const filter = items => (items || []).filter(item => !needle || [item.koushu, item.sokuten, item.body, item.ledgerTitle]
    .some(value => String(value || "").toLocaleLowerCase("ja").includes(needle))).slice(0, limit);
  return { current: filter(history?.current), other: filter(history?.other) };
}

// 空欄は現在値を消さない。候補に値がある項目だけをまとめてコピーする。
export function reusableCaptionFields(item) {
  return Object.fromEntries(KEYS.filter(key => String(item?.[key] || "").trim()).map(key => [key, item[key]]));
}

// 保存完了後に履歴だけを再取得する。連続保存で古い応答が後から返っても上書きしない。
export async function refreshCaptionHistory(repo, ledger, uuid, repaint, isCurrent = () => true) {
  const request = (ledger.captionHistoryRequest || 0) + 1;
  ledger.captionHistoryRequest = request;
  const history = await repo.captionHistory(uuid);
  if (ledger.captionHistoryRequest !== request || !isCurrent()) return false;
  ledger.captionHistory = history;
  repaint();
  return true;
}

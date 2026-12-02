import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { MemoryRepository } from "../ui/js/memory-repository.js";

test("台帳作成で3枚つづりと4枚つづりを選べる", async () => {
  const repo = new MemoryRepository();
  await repo.openProject();
  const three = await repo.createLedger("3枚", 3);
  const four = await repo.createLedger("4枚", 4);
  assert.equal(three.template, "construction-3");
  assert.equal(three.pages[0].slots.length, 3);
  assert.equal(four.template, "construction-4");
  assert.equal(four.pages[0].slots.length, 4);
  await assert.rejects(() => repo.createLedger("5枚", 5), /3枚または4枚/);
});

test("作成画面・Windows呼出し・4段表示がつながっている", () => {
  const app = fs.readFileSync(new URL("../ui/js/app.js", import.meta.url), "utf8");
  const tauri = fs.readFileSync(new URL("../ui/js/tauri-repository.js", import.meta.url), "utf8");
  const css = fs.readFileSync(new URL("../ui/styles.css", import.meta.url), "utf8");
  assert.match(app, /1頁3枚/);
  assert.match(app, /1頁4枚/);
  assert.match(app, /repo\.createLedger\([^;]+Number\(slotsPerPage\.value\)\)/s);
  assert.match(tauri, /ledger_create.+slotsPerPage/s);
  assert.match(css, /\.page\.slots-4 \.slot/);
});

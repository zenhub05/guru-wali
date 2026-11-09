import { test } from "node:test";
import assert from "node:assert";
import { statusColor } from "./status-badge.ts";

test("status maps to distinct semantic colors", () => {
  assert.equal(statusColor("Baik"), "green");
  assert.equal(statusColor("Perlu Perhatian"), "amber");
  assert.equal(statusColor("Butuh Bantuan"), "red");
  assert.equal(statusColor(null), "slate");
});

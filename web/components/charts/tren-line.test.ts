import { test } from "node:test";
import assert from "node:assert";
import { fillMonths } from "./tren-line.ts";

test("fills missing months with zero", () => {
  const out = fillMonths([{ bulan: "2026-10", jumlah: 3 }], 3);
  assert.deepEqual(
    out.map((m) => m.bulan),
    ["2026-08", "2026-09", "2026-10"]
  );
  assert.deepEqual(
    out.map((m) => m.jumlah),
    [0, 0, 3]
  );
});


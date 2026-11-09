import { test } from "node:test";
import assert from "node:assert";
import { groupByKategori } from "./bank-form.ts";

test("groups into four ordered categories", () => {
  const out = groupByKategori([
    { kategori: "Pembentukan Karakter", urutan: 1 },
    { kategori: "Pendampingan Akademik", urutan: 1 },
  ]);
  assert.deepEqual(Object.keys(out), ["Pendampingan Akademik", "Pembentukan Karakter"]);
});


// web/lib/api.test.ts  (node --test, tanpa framework)
import { test } from "node:test";
import assert from "node:assert";
import { buildUrl } from "./api.ts";

test("buildUrl skips undefined params", () => {
  assert.equal(
    buildUrl("/api/siswa", { kelas: "XI", q: undefined }),
    "http://localhost:8000/api/siswa?kelas=XI"
  );
});


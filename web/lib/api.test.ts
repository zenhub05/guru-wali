// web/lib/api.test.ts  (node --test, tanpa framework)
import { test } from "node:test";
import assert from "node:assert";
import { buildUrl, formatApiErrorDetail } from "./api.ts";

test("buildUrl skips undefined params", () => {
  assert.equal(
    buildUrl("/api/siswa", { kelas: "XI", q: undefined }),
    "http://localhost:8000/api/siswa?kelas=XI"
  );
});

test("buildUrl supports same-origin relative path for Vercel rewrite mode", () => {
  const prev = process.env.NEXT_PUBLIC_API_URL;
  try {
    process.env.NEXT_PUBLIC_API_URL = "";
    assert.equal(buildUrl("/api/siswa", { kelas: "XI" }), "/api/siswa?kelas=XI");
    assert.equal(buildUrl("/api/auth/me"), "/api/auth/me");
  } finally {
    if (prev === undefined) delete process.env.NEXT_PUBLIC_API_URL;
    else process.env.NEXT_PUBLIC_API_URL = prev;
  }
});

test("formats FastAPI 422 validation array into readable string", () => {
  const msg = formatApiErrorDetail(
    {
      detail: [
        { msg: "Value error, tahun_ajaran salah", loc: ["body", "tahun_ajaran"] },
        { msg: "tindak_lanjut wajib diisi", loc: ["body", "tindak_lanjut"] },
      ],
    },
    "Fallback"
  );
  assert.equal(typeof msg, "string");
  assert.equal(msg, "Value error, tahun_ajaran salah; tindak_lanjut wajib diisi");
});

test("preserves string detail and falls back on empty payload", () => {
  assert.equal(formatApiErrorDetail({ detail: "Password salah" }, "Fallback"), "Password salah");
  assert.equal(formatApiErrorDetail({}, "Fallback"), "Fallback");
});


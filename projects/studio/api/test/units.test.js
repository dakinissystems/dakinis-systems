import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { applyUnifiedDiff } from "../src/lib/patch.js";
import { createDemuxer } from "../src/services/docker.js";
import { parseStatus } from "../src/services/git.js";
import { createLspReader } from "../src/services/lsp.js";

test("aplica los diffs que genera git", () => {
  const dir = mkdtempSync(join(tmpdir(), "studio-diff-"));
  const diff = (a, b) => {
    writeFileSync(join(dir, "a"), a);
    writeFileSync(join(dir, "b"), b);
    return spawnSync("git", ["-c", "core.autocrlf=false", "diff", "--no-index", "--no-color", "a", "b"], { cwd: dir, encoding: "utf8" }).stdout;
  };
  let seed = 7;
  const rnd = (n) => (seed = (seed * 48271) % 2147483647) % n;
  const text = () => Array.from({ length: rnd(14) }, () => "abc-+ \\"[rnd(7)]).join("\n") + (rnd(2) ? "\n" : "");
  const cases = [["", "x\n"], ["", "x"], ["x\n", ""], ["x", ""], ["x", "x\n"], ["x\n", "x"], ["a\nb", "a\n"], ["a\r\nb\r\n", "a\r\nc\r\n"]];
  while (cases.length < 60) cases.push([text(), text()]);
  for (const [a, b] of cases) {
    if (a !== b) assert.equal(applyUnifiedDiff(a, diff(a, b)), b, JSON.stringify([a, b]));
  }
  rmSync(dir, { recursive: true });
  assert.throws(() => applyUnifiedDiff("a\n", "sin fragmentos"));
  assert.throws(() => applyUnifiedDiff("a\n", "@@ -9 +9 @@\n-a\n+b\n"));
  assert.throws(() => applyUnifiedDiff("a\n", "@@ -1 +1,3 @@\n a\n+b\n"));
});

test("reensambla flujos partidos en cualquier byte", () => {
  const frame = (type, s) => {
    const h = Buffer.alloc(8);
    h[0] = type;
    h.writeUInt32BE(Buffer.byteLength(s), 4);
    return Buffer.concat([h, Buffer.from(s)]);
  };
  const lsp = (s) => `Content-Length: ${Buffer.byteLength(s)}\r\n\r\n${s}`;
  const wire = Buffer.concat([frame(1, lsp('{"a":"ñ"}')), frame(2, "aviso"), frame(1, lsp('{"b":2}'))]);
  const messages = [];
  let err = "";
  const read = createLspReader((m) => messages.push(JSON.parse(m)), assert.fail);
  const demux = createDemuxer((n, c) => (n === "stdout" ? read(c) : (err += c)));
  for (const byte of wire) demux(Buffer.from([byte]));
  assert.deepEqual([messages, err], [[{ a: "ñ" }, { b: 2 }], "aviso"]);
});

test("interpreta git status porcelain v2", () => {
  const raw = [
    "# branch.oid abc", "# branch.head main", "# branch.upstream origin/main", "# branch.ab +2 -1",
    "1 .M N... 100644 100644 100644 h1 h2 con espacio.txt",
    "2 R. N... 100644 100644 100644 h1 h2 R100 nuevo.txt", "viejo.txt",
    "u UU N... 1 2 3 4 h1 h2 h3 choque.txt", "? sin seguir.txt", "",
  ].join("\0");
  const s = parseStatus(raw);
  assert.deepEqual([s.branch, s.ahead, s.behind], ["main", 2, 1]);
  assert.deepEqual(s.files.map((f) => f.path), ["con espacio.txt", "nuevo.txt", "choque.txt", "sin seguir.txt"]);
  assert.equal(s.files[1].from, "viejo.txt");
  assert.equal(s.files[2].conflicted, true);
});

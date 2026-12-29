import { HttpError } from "./http.js";

/**
 * Aplica un diff unificado de un solo archivo. El contexto debe coincidir exactamente.
 * @param {string} source @param {string} patch
 */
export function applyUnifiedDiff(source, patch) {
  const fail = (why) => new HttpError(422, "patch_failed", why);
  const src = source.split("\n");
  const lines = patch.split("\n");
  if (lines.at(-1) === "") lines.pop();
  const out = [];
  let pos = 0;
  let hunks = 0;
  let i = 0;

  while (i < lines.length) {
    const m = /^@@ -(\d+)(?:,(\d+))? \+\d+(?:,(\d+))? @@/.exec(lines[i]);
    if (!m) {
      if (hunks) throw fail(`línea inesperada en el diff: ${i + 1}`);
      i++; // cabeceras ---/+++/diff
      continue;
    }
    hunks++;
    i++;
    let oldLeft = m[2] === undefined ? 1 : Number(m[2]);
    let newLeft = m[3] === undefined ? 1 : Number(m[3]);
    const start = oldLeft === 0 ? Number(m[1]) : Number(m[1]) - 1;
    if (start < pos || start > src.length) throw fail(`fragmento ${hunks} fuera de rango`);
    while (pos < start) out.push(src[pos++]);

    let last = "";
    while (oldLeft > 0 || newLeft > 0 || lines[i]?.startsWith("\\")) {
      const line = lines[i++];
      if (line === undefined) throw fail(`fragmento ${hunks} incompleto`);
      const tag = line[0] ?? " ";
      const text = line.slice(1);
      if (tag === "\\") {
        // "\ No newline at end of file": en `src` el salto final es un último elemento vacío.
        if (last === "-" && src[pos] === undefined) out.noNewlineBefore = true;
        if (last !== "-") out.endsHere = true;
        continue;
      }
      if (tag === " " || tag === "-") {
        if (src[pos] !== text) throw fail(`el fragmento ${hunks} no coincide en la línea ${pos + 1}`);
        pos++;
        oldLeft--;
      }
      if (tag === " " || tag === "+") {
        out.push(text);
        newLeft--;
      }
      if (!" +-".includes(tag) || oldLeft < 0 || newLeft < 0) throw fail(`fragmento ${hunks} mal formado`);
      last = tag;
    }
  }
  if (!hunks) throw fail("el diff no contiene fragmentos");
  const rest = src.slice(pos);
  if (out.endsHere) {
    if (rest.length > 1 || rest[0]) throw fail("marca de fin de archivo fuera de lugar");
    return out.join("\n");
  }
  if (out.noNewlineBefore && !rest.length) rest.push("");
  // Archivo nuevo: "" se representa como [""], que ya aporta el salto final.
  return [...out, ...rest].join("\n");
}

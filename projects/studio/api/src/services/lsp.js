import { randomUUID } from "node:crypto";
import { HttpError } from "../lib/http.js";
import { createDemuxer } from "./docker.js";

const MAX_MESSAGE = 16 * 1024 * 1024;

/** Lee mensajes `Content-Length: n\r\n\r\n<json>`. */
export function createLspReader(onMessage, onError) {
  let buf = Buffer.alloc(0);
  let failed = false;
  return (chunk) => {
    if (failed) return;
    buf = buf.length ? Buffer.concat([buf, chunk]) : chunk;
    for (;;) {
      const end = buf.indexOf("\r\n\r\n");
      if (end < 0) return;
      const length = Number(/content-length: *(\d+)/i.exec(buf.toString("latin1", 0, end))?.[1]);
      if (!(length <= MAX_MESSAGE)) {
        failed = true;
        onError(new Error("cabecera LSP no válida"));
        return;
      }
      if (buf.length < end + 4 + length) return;
      onMessage(buf.toString("utf8", end + 4, end + 4 + length));
      buf = buf.subarray(end + 4 + length);
    }
  };
}

/** Servidores de lenguaje dentro del contenedor del workspace; viven lo que la conexión. */
export function createLspGateway({ runtime, servers }) {
  return {
    async open(session, languageId, { onMessage, onExit }) {
      const server = servers.find((s) => s.languageId === languageId && s.command);
      if (!server) throw new HttpError(404, "lsp_unavailable", `Sin servidor LSP para ${languageId}`);
      const proc = await runtime.spawn(session, { id: `lsp-${randomUUID()}`, tty: false, cmd: server.command });
      let stderr = "";
      const read = createLspReader(onMessage, () => proc.kill());
      proc.socket.on(
        "data",
        createDemuxer((name, chunk) => {
          if (name === "stdout") read(chunk);
          else stderr = (stderr + chunk.toString("utf8")).slice(-2000);
        }),
      );
      proc.socket.on("error", () => {});
      proc.socket.on("end", () => proc.socket.end());
      proc.socket.on("close", () => onExit(stderr.trim()));
      return {
        send(message) {
          if (typeof message !== "string") throw new HttpError(400, "bad_request", "message requerido");
          proc.socket.write(`Content-Length: ${Buffer.byteLength(message)}\r\n\r\n${message}`);
        },
        close: () => proc.kill(),
      };
    },
  };
}

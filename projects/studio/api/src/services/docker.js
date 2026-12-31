import http from "node:http";

const API = "/v1.41";

/** Separa stdout/stderr del formato multiplexado que Docker usa sin TTY. */
export function createDemuxer(onChunk) {
  let buf = Buffer.alloc(0);
  return (data) => {
    buf = buf.length ? Buffer.concat([buf, data]) : data;
    while (buf.length >= 8) {
      const size = buf.readUInt32BE(4);
      if (buf.length < 8 + size) return;
      onChunk(buf[0] === 2 ? "stderr" : "stdout", buf.subarray(8, 8 + size));
      buf = buf.subarray(8 + size);
    }
  };
}

/** Cliente mínimo del Docker Engine API (socket unix o named pipe). */
export function createDocker(socketPath) {
  function request(method, path, body, { ok = [200, 201, 204, 304], timeout = 30_000 } = {}) {
    return new Promise((resolve, reject) => {
      const payload = body === undefined ? undefined : JSON.stringify(body);
      const req = http.request(
        {
          socketPath, method, path: API + path, timeout,
          headers: payload ? { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(payload) } : {},
        },
        (res) => {
          let raw = "";
          res.setEncoding("utf8");
          res.on("data", (d) => (raw += d));
          res.on("error", reject);
          res.on("end", () => {
            let data = raw;
            try {
              data = JSON.parse(raw);
            } catch {
              /* respuesta vacía o de texto */
            }
            if (ok.includes(res.statusCode)) return resolve(data);
            const err = new Error(data?.message || `docker ${res.statusCode}`);
            err.dockerStatus = res.statusCode;
            reject(err);
          });
        },
      );
      req.on("timeout", () => req.destroy(new Error("docker timeout")));
      req.on("error", reject);
      req.end(payload);
    });
  }

  /** Arranca un exec y devuelve su stream bidireccional. */
  async function execStream(container, { cmd, tty = false, env = [], cwd = "/workspace" }) {
    const { Id } = await request("POST", `/containers/${container}/exec`, {
      AttachStdin: true, AttachStdout: true, AttachStderr: true,
      Tty: tty, Cmd: cmd, Env: env, WorkingDir: cwd,
    });
    const socket = await new Promise((resolve, reject) => {
      const payload = JSON.stringify({ Detach: false, Tty: tty });
      const req = http.request({
        socketPath, method: "POST", path: `${API}/exec/${Id}/start`,
        headers: {
          "Content-Type": "application/json", "Content-Length": Buffer.byteLength(payload),
          Connection: "Upgrade", Upgrade: "tcp",
        },
      });
      req.on("upgrade", (_res, sock, head) => {
        if (head.length) sock.unshift(head);
        resolve(sock);
      });
      req.on("response", (res) => {
        res.resume();
        reject(new Error(`docker exec ${res.statusCode}`));
      });
      req.on("error", reject);
      req.end(payload);
    });
    return { execId: Id, socket };
  }

  return {
    request,
    execStream,
    resizeExec: (execId, cols, rows) => request("POST", `/exec/${execId}/resize?h=${rows}&w=${cols}`),

    /** Ejecuta un comando hasta el final. */
    async exec(container, { cmd, env, timeoutMs = 60_000, maxBytes = 1024 * 1024 }) {
      // `timeout` dentro del contenedor mata el proceso aunque el API corte antes.
      const limit = ["timeout", "-k", "5", String(Math.ceil(timeoutMs / 1000))];
      const { execId, socket } = await execStream(container, { cmd: [...limit, ...cmd], env });
      const chunks = { stdout: [], stderr: [] };
      let size = 0;
      await new Promise((resolve, reject) => {
        const timer = setTimeout(() => socket.destroy(new Error("tiempo agotado")), timeoutMs + 10_000);
        const demux = createDemuxer((name, chunk) => {
          size += chunk.length;
          if (size <= maxBytes) chunks[name].push(chunk);
        });
        socket.on("data", demux);
        socket.on("error", reject);
        socket.on("end", () => socket.end());
        socket.on("close", () => {
          clearTimeout(timer);
          resolve();
        });
      });
      const { ExitCode } = await request("GET", `/exec/${execId}/json`);
      return {
        code: ExitCode,
        stdout: Buffer.concat(chunks.stdout).toString("utf8"),
        stderr: Buffer.concat(chunks.stderr).toString("utf8"),
        truncated: size > maxBytes,
      };
    },
  };
}

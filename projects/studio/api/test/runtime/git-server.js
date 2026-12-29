import { spawn, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import https from "node:https";
import { tmpdir } from "node:os";
import { join } from "node:path";

/** Remoto Git HTTPS local con autenticación básica (git http-backend) para no tocar servicios reales. */
export async function startGitServer({ token }) {
  const dir = mkdtempSync(join(tmpdir(), "studio-git-"));
  const git = (...args) => {
    const r = spawnSync("git", args, { cwd: dir, encoding: "utf8" });
    if (r.status !== 0) throw new Error(r.stderr);
    return r.stdout.trim();
  };
  git("init", "-q", "--bare", "-b", "main", "repo.git");
  git("-C", "repo.git", "config", "http.receivepack", "true");
  git("clone", "-q", "repo.git", "seed");
  git("-C", "seed", "-c", "user.name=t", "-c", "user.email=t@t", "commit", "-q", "--allow-empty", "-m", "inicial");
  git("-C", "seed", "push", "-q", "origin", "HEAD:main");
  // openssl del contenedor: el del host puede faltar o tener una configuración rota.
  const ssl = spawnSync("docker", ["run", "--rm", "--network", "none", "dakinis/runtime-node:22", "sh", "-c",
    "openssl req -x509 -newkey rsa:2048 -nodes -days 2 -keyout /tmp/k -out /tmp/c -subj /CN=host.docker.internal " +
    "-addext subjectAltName=DNS:host.docker.internal 2>/dev/null && cat /tmp/k /tmp/c"], { encoding: "utf8" });
  if (ssl.status !== 0) throw new Error(ssl.stderr);
  const [key, cert] = ssl.stdout.split(/(?=-----BEGIN CERTIFICATE)/);
  writeFileSync(join(dir, "cert.pem"), cert);

  const expected = `Basic ${Buffer.from(`x-access-token:${token}`).toString("base64")}`;
  const seen = { authorized: 0, denied: 0 };
  const server = https.createServer(
    { key, cert },
    (req, res) => {
      if (req.headers.authorization !== expected) {
        seen.denied++;
        res.writeHead(401, { "WWW-Authenticate": 'Basic realm="test"' }).end();
        return;
      }
      seen.authorized++;
      const url = new URL(req.url, "https://x");
      const cgi = spawn("git", ["http-backend"], {
        env: {
          ...process.env, GIT_PROJECT_ROOT: dir, GIT_HTTP_EXPORT_ALL: "1", REMOTE_USER: "t",
          REQUEST_METHOD: req.method, PATH_INFO: url.pathname, QUERY_STRING: url.search.slice(1),
          CONTENT_TYPE: req.headers["content-type"] ?? "", CONTENT_LENGTH: req.headers["content-length"] ?? "",
          HTTP_CONTENT_ENCODING: req.headers["content-encoding"] ?? "", GIT_PROTOCOL: req.headers["git-protocol"] ?? "",
        },
      });
      req.pipe(cgi.stdin);
      cgi.stdin.on("error", () => {});
      const chunks = [];
      cgi.stdout.on("data", (c) => chunks.push(c));
      cgi.on("close", () => {
        const out = Buffer.concat(chunks);
        const end = out.indexOf("\r\n\r\n");
        let status = 200;
        for (const line of out.toString("latin1", 0, end).split("\r\n")) {
          const [k, ...v] = line.split(": ");
          if (k === "Status") status = Number.parseInt(v[0], 10);
          else res.setHeader(k, v.join(": "));
        }
        res.writeHead(status).end(out.subarray(end + 4));
      });
    },
  );
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  return {
    git, seen, ca: join(dir, "cert.pem"),
    url: `https://host.docker.internal:${server.address().port}/repo.git`,
    close() {
      server.close();
      server.closeAllConnections();
      rmSync(dir, { recursive: true, force: true, maxRetries: 5 });
    },
  };
}

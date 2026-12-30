"""Run from any directory with Python 3 and Docker. No host ports or database credentials."""
from contextlib import contextmanager
from email.parser import Parser
from pathlib import Path
import json
import re
import shutil
import subprocess
import tempfile
import time

ROOT = Path(__file__).resolve().parents[1]
GATEWAY = ROOT / "infrastructure/gateway"


def docker(*args, data=None):
    return subprocess.run(["docker", *args], input=data, stdout=subprocess.PIPE,
                          check=True, timeout=90).stdout.decode().strip()


@contextmanager
def isolated(*args):
    cid = docker("run", "-d", "--network=none", *args)
    try:
        for _ in range(120):
            if docker("inspect", "-f", "{{.State.Status}}", cid) != "running":
                raise RuntimeError(docker("logs", cid))
            if docker("exec", cid, "sh", "-c", "cat /proc/1/comm") in ("postgres", "nginx"):
                break
            time.sleep(.25)
        else:
            raise TimeoutError("Container startup")
        yield cid
    finally:
        docker("rm", "-fv", cid)


def database():
    with isolated("-e", "POSTGRES_HOST_AUTH_METHOD=trust", "pgvector/pgvector:pg17") as cid:
        for name in ("025_knowledge_schema.sql", "026_knowledge_rls_policies.sql"):
            docker("cp", str(ROOT / "docs/supabase/migrations" / name), cid + ":/tmp/" + name)
        for _ in range(30):
            if docker("exec", cid, "sh", "-c", "pg_isready -U postgres || true").endswith("accepting connections"):
                break
            time.sleep(.3)
        else:
            raise TimeoutError("PostgreSQL readiness")
        psql = ("exec", "-i", cid, "psql", "-X", "-U", "postgres", "-v", "ON_ERROR_STOP=1")
        docker(*psql, data=(ROOT / "scripts/test-knowledge-rls.sql").read_bytes())
        # Exercise the same post-restore checks as the scheduled backup drill.
        docker(*psql, data=b"""SET client_min_messages = warning;
CREATE ROLE anon;
CREATE ROLE authenticated;
CREATE EXTENSION vector;
CREATE TABLE public.restore_fixture (id integer PRIMARY KEY);
\\i /tmp/025_knowledge_schema.sql
\\i /tmp/026_knowledge_rls_policies.sql
""")
        docker("exec", cid, "createdb", "-U", "postgres", "recovered")
        docker("exec", cid, "pg_dump", "-U", "postgres", "--no-owner", "--no-acl",
               "-f", "/tmp/fixture.sql", "postgres")
        docker(*psql, "-d", "recovered", "-f", "/tmp/fixture.sql")
        docker(*psql, "-d", "recovered",
               data=(ROOT / "scripts/verify-postgres-restore.sql").read_bytes())
    print("Knowledge RLS and restore passed", flush=True)


DOCS_CSP = "default-src 'self'; script-src 'self'; img-src 'self' data:; style-src 'self' 'sha256-/jDKvbQ8cdux+c5epDIqkjHbXDaIY8RucT1PmAe8FG4=' 'sha256-23Tj0yWigieh8h7R4z9quC/L2zGzJk/iUrIrhoPEtsM=' 'sha256-RL3ie0nH+Lzz2YNqQN83mnU0J1ot4QL7b99vMdIX99w='; style-src-attr 'unsafe-hashes' 'sha256-ezdv1bOGcoOD7FKudKN0Y2Mb763O6qVtM8LT2mtanIU='; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; report-uri /_csp-report"

HEADERS = {
    "Content-Security-Policy-Report-Only": (
        "default-src 'self'; object-src 'none'; base-uri 'self'; "
        "frame-ancestors 'none'; report-uri /_csp-report"
    ),
    "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "geolocation=(), microphone=(), camera=()",
    "Cross-Origin-Resource-Policy": "cross-origin",
}


def http_request(cid, data):
    # Keep nc input open briefly after the request so Nginx can finish
    # loopback proxy requests before BusyBox signals a client disconnect.
    return docker("exec", "-i", cid, "sh", "-c",
                  "(cat; sleep 0.25) | nc -w 5 127.0.0.1 80", data=data)


def telemetry(cid):
    marker = "sensitive-canary"

    def post(body, expected, mime="application/csp-report"):
        request = (f"POST /_csp-report HTTP/1.1\r\nHost: localhost\r\n"
                   f"Content-Type: {mime}\r\nContent-Length: {len(body)}\r\n"
                   f"Connection: close\r\n\r\n").encode() + body
        raw = http_request(cid, request)
        if raw.split()[1:2] != [str(expected)]:
            raise RuntimeError(f"CSP collector expected {expected}: {raw[:40]}")

    samples = [
        ("akoenet/docs/", "style-src-attr", "inline", "docs", "inline"),
        ("akoenet/docs/", "img-src", "data:image/png," + marker, "docs", "data"),
        ("health", "connect-src", "https://api.dakinissystems.com/" + marker, "gateway", "self"),
        ("health", marker, f"https://{marker}.invalid/", "gateway", "external"),
    ]
    labels = []
    for path, directive, blocked, route, origin in samples:
        report = {"document-uri": f"https://api.dakinissystems.com/{path}?token={marker}",
                  "effective-directive": directive, "blocked-uri": blocked,
                  "script-sample": marker, "referrer": marker}
        post(json.dumps({"csp-report": report}).encode(), 204)
        label = "other" if directive == marker else directive
        labels.append(f"status=204 route={route} directive={label} origin={origin}")
    post(b"invalid", 400)
    post(b"{}", 400)
    post(b"{}", 415, "text/plain")
    post(b"x" * 32769, 413)
    logs = subprocess.check_output(["docker", "logs", cid], stderr=subprocess.STDOUT)
    for label in labels:
        if label.encode() not in logs:
            raise RuntimeError("Missing sanitized labels: " + label)
    if marker.encode() in logs:
        raise RuntimeError("Sensitive report data in logs")
    print("CSP telemetry passed")


def docs_nonce():
    """Exercise the real proxy filter against a loopback-only HTML fixture."""
    policy = "default-src 'self';script-src 'self';script-src-attr 'none';object-src 'none'"
    with tempfile.TemporaryDirectory() as tmp:
        routes = shutil.copytree(GATEWAY / "routes", Path(tmp) / "routes")
        conf = routes / "default.conf"
        source = conf.read_text(encoding="utf8")
        upstream = "https://api.akoenet.dakinissystems.com/docs/;"
        if source.count(upstream) != 1:
            raise RuntimeError("Missing Swagger HTML proxy")
        conf.write_text(source.replace(upstream, "http://127.0.0.1:8080/docs/;"), encoding="utf8")
        (routes / "fixture.conf").write_text("""
server {
    listen 127.0.0.1:8080;
    location = /docs/ {
        default_type text/html;
        add_header Content-Security-Policy "POLICY";
        add_header ETag '"fixture"';
        if ($http_if_none_match) { return 304; }
        return 200 '<html></html>';
    }
}
""".replace("POLICY", policy), encoding="utf8")
        with nginx(routes) as cid:
            nonces = set()
            agents = [
                ("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/27.2 Safari/605.1.15", True),
                ("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/27.2 Safari/605.1.15", True),
                ("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/159.0 Safari/537.36", False),
                ("Mozilla/5.0 (iPhone; CPU iPhone OS 27_2) AppleWebKit/605.1.15 Version/27.2 Mobile/15E148 Safari/604.1", False),
                ("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/26.1 Safari/605.1.15", False),
            ]
            for agent, safari in agents:
                req = (b"GET /akoenet/docs/?test=1 HTTP/1.1\r\nHost: localhost\r\n"
                       b'If-None-Match: "fixture"\r\nConnection: close\r\n\r\n')
                req = req.replace(b"Host:", b"User-Agent: " + agent.encode("ascii") + b"\r\nHost:")
                raw = http_request(cid, req)
                status, _, rest = raw.partition("\r\n")
                headers = Parser().parsestr(rest, headersonly=True)
                if status.split()[1:2] != ["200"] or headers.get("Cache-Control") != "private, no-store" or "ETag" in headers:
                    raise RuntimeError("Swagger HTML must not reuse cached nonces")
                enforced = headers.get("Content-Security-Policy", "")
                match = re.search(r" 'nonce-([A-Za-z0-9+/]{22}==)'", enforced)
                if not match or match[1] in nonces:
                    raise RuntimeError("Expected a fresh 128-bit nonce")
                nonces.add(match[1])
                report = DOCS_CSP
                if safari:
                    report = re.sub(r"style-src-attr [^;]+;", "style-src-attr 'unsafe-inline';", report)
                for name, baseline in [("Content-Security-Policy", policy),
                                       ("Content-Security-Policy-Report-Only", report)]:
                    expected = baseline.replace("script-src 'self'", "script-src 'self'" + match[0])
                    if headers.get_all(name) != [expected]:
                        raise RuntimeError("Unexpected policy: " + name)
    print("Swagger nonce, cache and Safari report-only checks passed")


@contextmanager
def nginx(routes_dir):
    routes = (routes_dir / "default.conf").read_text(encoding="utf8")
    hosts = set(re.findall(r"proxy_pass https?://([a-zA-Z0-9.-]+)", routes)) - {"127.0.0.1"}
    args = ["--add-host=" + h + ":127.0.0.1" for h in sorted(hosts)]
    with isolated(*args, "-v", str(GATEWAY / "nginx.conf") + ":/etc/nginx/nginx.conf:ro",
                  "-v", str(routes_dir) + ":/etc/nginx/routes:ro",
                  "nginx:1.27-alpine") as cid:
        for _ in range(20):
            if docker("exec", cid, "sh", "-c", "wget -qO- http://127.0.0.1/health || true"):
                break
            time.sleep(.2)
        else:
            raise TimeoutError("Gateway readiness")
        yield cid


def gateway():
    cases = [("GET", "/akoenet/docs/", 502), ("GET", "/akoenet/docs-other", 502), ("GET", "/_csp-report", 405),
             ("GET", "/health", 200), ("GET", "/akoenet/docs", 302),
             ("GET", "/auth/header-test", 502)]
    for route in ("auth", "core", "streamautomator", "finance/api", "fitness",
                  "ai", "billing", "notifications", "search", "knowledge"):
        cases.append(("OPTIONS", "/" + route + "/header-test", 204))
    with nginx(GATEWAY / "routes") as cid:
        for method, path, expected in cases:
            request = f"{method} {path} HTTP/1.1\r\nHost: localhost\r\nConnection: close\r\n\r\n"
            raw = http_request(cid, request.encode())
            status, _, rest = raw.partition("\r\n")
            if status.split()[1:2] != [str(expected)]:
                raise RuntimeError(f"{method} {path}: expected {expected}, got {status}")
            headers = Parser().parsestr(rest, headersonly=True)
            if "Content-Security-Policy" in headers:
                raise RuntimeError(f"Unexpected enforced CSP on {path}")
            if expected == 302 and headers.get("Location") != "/akoenet/docs/":
                raise RuntimeError("Docs redirect should preserve the external scheme")
            for name, value in HEADERS.items():
                if path in ("/akoenet/docs", "/akoenet/docs/") and name == "Content-Security-Policy-Report-Only":
                    value = DOCS_CSP
                if headers.get_all(name) != [value]:
                    raise RuntimeError(f"{method} {path}: {name} got {headers.get_all(name)}")
        telemetry(cid)
    print(f"Gateway passed: {len(cases)} responses")


if __name__ == "__main__":
    docs_nonce()
    database()
    gateway()

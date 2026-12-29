"""Run from any directory with Python 3 and Docker. No host ports or database credentials."""
from contextlib import contextmanager
from email.parser import Parser
from pathlib import Path
import json
import re
import subprocess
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


def telemetry(cid):
    marker = "sensitive-canary"

    def post(body, expected, mime="application/csp-report"):
        request = (f"POST /_csp-report HTTP/1.1\r\nHost: localhost\r\n"
                   f"Content-Type: {mime}\r\nContent-Length: {len(body)}\r\n"
                   f"Connection: close\r\n\r\n").encode() + body
        raw = docker("exec", "-i", cid, "nc", "-w", "5", "127.0.0.1", "80", data=request)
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


def gateway():
    routes = (GATEWAY / "routes/default.conf").read_text(encoding="utf8")
    hosts = set(re.findall(r"proxy_pass https?://([a-zA-Z0-9.-]+)", routes))
    args = ["--add-host=" + h + ":127.0.0.1" for h in sorted(hosts)]
    cases = [("GET", "/akoenet/docs/", 502), ("GET", "/akoenet/docs-other", 502), ("GET", "/_csp-report", 405),
             ("GET", "/health", 200), ("GET", "/akoenet/docs", 302),
             ("GET", "/auth/header-test", 502)]
    for route in ("auth", "core", "streamautomator", "finance/api", "fitness",
                  "ai", "billing", "notifications", "search", "knowledge"):
        cases.append(("OPTIONS", "/" + route + "/header-test", 204))
    with isolated(*args, "-v", str(GATEWAY / "nginx.conf") + ":/etc/nginx/nginx.conf:ro",
                  "-v", str(GATEWAY / "routes") + ":/etc/nginx/routes:ro",
                  "nginx:1.27-alpine") as cid:
        for _ in range(20):
            if docker("exec", cid, "sh", "-c", "wget -qO- http://127.0.0.1/health || true"):
                break
            time.sleep(.2)
        else:
            raise TimeoutError("Gateway readiness")
        for method, path, expected in cases:
            request = f"{method} {path} HTTP/1.1\r\nHost: localhost\r\nConnection: close\r\n\r\n"
            raw = docker("exec", "-i", cid, "nc", "-w", "5", "127.0.0.1", "80",
                         data=request.encode())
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
    database()
    gateway()

"""Run from any directory with Python 3 and Docker. No host ports or database credentials."""
from contextlib import contextmanager
from email.parser import Parser
from pathlib import Path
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


def gateway():
    routes = (GATEWAY / "routes/default.conf").read_text(encoding="utf8")
    hosts = set(re.findall(r"proxy_pass https?://([a-zA-Z0-9.-]+)", routes))
    args = ["--add-host=" + h + ":127.0.0.1" for h in sorted(hosts)]
    cases = [("POST", "/_csp-report", 204), ("GET", "/_csp-report", 405),
             ("GET", "/health", 200), ("GET", "/akoenet/docs", 302),
             ("GET", "/auth/header-test", 502)]
    for route in ("auth", "core", "streamautomator", "finance/api", "fitness",
                  "ai", "billing", "notifications", "search", "knowledge"):
        cases.append(("OPTIONS", "/" + route + "/header-test", 204))
    with isolated(*args, "-v", str(GATEWAY / "nginx.conf") + ":/etc/nginx/nginx.conf:ro",
                  "-v", str(GATEWAY / "routes") + ":/etc/nginx/routes:ro",
                  "nginx:1.27-alpine") as cid:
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
            for name, value in HEADERS.items():
                if headers.get_all(name) != [value]:
                    raise RuntimeError(f"{method} {path}: {name} got {headers.get_all(name)}")
    print(f"Gateway passed: {len(cases)} responses")


if __name__ == "__main__":
    database()
    gateway()

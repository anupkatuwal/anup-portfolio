"""Backend tests for the FastAPI app (api/index.py).

Run from the api/ directory:  pytest -q
Uses a local SQLite DB and dummy secrets so nothing external is touched.
RESEND_API_KEY is intentionally left unset so no real email is sent.
"""
import os
import re
import subprocess
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

# Configure env BEFORE importing the app — it builds the DB engine at import time.
os.environ.setdefault("DATABASE_URL", "sqlite:///./test_portfolio.db")
os.environ.setdefault("SECRET_KEY", "test-secret-key-at-least-32-bytes-long-0123456789")
os.environ.setdefault("ADMIN_USERNAME", "admin")

import bcrypt  # noqa: E402

os.environ.setdefault(
    "ADMIN_PASSWORD_HASH",
    bcrypt.hashpw(b"testpass", bcrypt.gensalt()).decode(),
)

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

import index  # noqa: E402

index.create_tables()  # the app itself no longer does this at import

# Every request carries an Origin matching TestClient's own host, the way a
# browser on the real site would — the cross-origin write guard rejects writes
# without one. Tests that exercise the guard override the header per-request.
SELF_ORIGIN = "http://testserver"
client = TestClient(index.app, headers={"Origin": SELF_ORIGIN})


@pytest.fixture(autouse=True)
def _isolate():
    """Disable rate limiting and start each test with empty tables."""
    index.RATE_LIMIT_ENABLED = False
    db = index.new_session()
    try:
        db.query(index.ContactMessage).delete()
        db.query(index.RateLimitHit).delete()
        db.query(index.SiteContent).delete()
        db.query(index.AdminCredential).delete()  # back to env-var password
        db.commit()
    finally:
        db.close()
    yield


def _login(password="testpass"):
    r = client.post("/api/auth/login", data={"username": "admin", "password": password})
    return r.json().get("access_token") if r.status_code == 200 else None


def _payload(**over):
    p = {
        "name": "Jane Doe",
        "email": "jane@example.com",
        "subject": "Hello",
        "message": "This is a sufficiently long message.",
        "company": "",
    }
    p.update(over)
    return p


def _count():
    db = index.new_session()
    try:
        return db.query(index.ContactMessage).count()
    finally:
        db.close()


# ── health ──────────────────────────────────────────────────────────────────

def test_health_ok():
    r = client.get("/api/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"


def test_content_is_edge_cached():
    # The public content endpoint must be CDN-cached so visitors don't each
    # pay a serverless cold start (perf regression guard).
    r = client.get("/api/content")
    assert r.status_code == 200
    assert "s-maxage" in r.headers.get("cache-control", "")


# ── contact form ────────────────────────────────────────────────────────────

def test_contact_happy_path_saves_message():
    r = client.post("/api/contact", json=_payload())
    assert r.status_code == 200
    assert r.json() == {"ok": True}
    assert _count() == 1


def test_contact_honeypot_discards_silently():
    r = client.post("/api/contact", json=_payload(company="bot-filled"))
    assert r.status_code == 200          # bot gets a fake success...
    assert r.json() == {"ok": True}
    assert _count() == 0                 # ...but nothing is saved


def test_contact_rejects_short_message():
    r = client.post("/api/contact", json=_payload(message="short"))
    assert r.status_code == 422


def test_contact_rejects_invalid_email():
    r = client.post("/api/contact", json=_payload(email="not-an-email"))
    assert r.status_code == 422


# ── auth ────────────────────────────────────────────────────────────────────

def test_login_wrong_password_401():
    r = client.post("/api/auth/login", data={"username": "admin", "password": "nope"})
    assert r.status_code == 401


def test_login_success_returns_token_and_unlocks_admin():
    r = client.post("/api/auth/login", data={"username": "admin", "password": "testpass"})
    assert r.status_code == 200
    token = r.json()["access_token"]
    assert token

    r2 = client.get("/api/admin/messages", headers={"Authorization": f"Bearer {token}"})
    assert r2.status_code == 200
    assert isinstance(r2.json(), list)


def test_admin_requires_token():
    assert client.get("/api/admin/messages").status_code == 401


# ── change password ───────────────────────────────────────────────────────────

def test_change_password_requires_auth():
    r = client.post("/api/admin/password",
                    json={"current_password": "testpass", "new_password": "brandnew123"})
    assert r.status_code == 401


def test_change_password_wrong_current_is_401():
    token = _login()
    r = client.post("/api/admin/password",
                    headers={"Authorization": f"Bearer {token}"},
                    json={"current_password": "WRONG", "new_password": "brandnew123"})
    assert r.status_code == 401


def test_change_password_rejects_short_new():
    token = _login()
    r = client.post("/api/admin/password",
                    headers={"Authorization": f"Bearer {token}"},
                    json={"current_password": "testpass", "new_password": "short"})
    assert r.status_code == 422  # Pydantic min_length


def test_change_password_rejects_same_password():
    token = _login()
    r = client.post("/api/admin/password",
                    headers={"Authorization": f"Bearer {token}"},
                    json={"current_password": "testpass", "new_password": "testpass"})
    assert r.status_code == 400


def test_change_password_happy_path_switches_credential():
    token = _login()
    r = client.post("/api/admin/password",
                    headers={"Authorization": f"Bearer {token}"},
                    json={"current_password": "testpass", "new_password": "brandnew123"})
    assert r.status_code == 200

    # New password now works; the old env-var password no longer does.
    assert _login("brandnew123") is not None
    assert _login("testpass") is None

    # The token issued before the change is now dead too.
    r = client.get("/api/admin/messages", headers={"Authorization": f"Bearer {token}"})
    assert r.status_code == 401


def test_token_without_password_version_is_rejected():
    import jwt as pyjwt
    from datetime import datetime, timedelta, timezone
    now = datetime.now(timezone.utc)
    forged = pyjwt.encode(
        {"sub": "admin", "iss": index.JWT_ISSUER, "aud": index.JWT_AUDIENCE,
         "iat": now, "exp": now + timedelta(hours=1)},
        index.SECRET_KEY, algorithm="HS256",
    )
    r = client.get("/api/admin/messages", headers={"Authorization": f"Bearer {forged}"})
    assert r.status_code == 401


def test_contact_rejects_newlines_in_subject_and_name():
    r = client.post("/api/contact", json=_payload(subject="Hi\r\nBcc: victim@example.com"))
    assert r.status_code == 422
    r = client.post("/api/contact", json=_payload(name="Jane\nDoe"))
    assert r.status_code == 422
    r = client.post("/api/contact", json=_payload(subject="   "))
    assert r.status_code == 422


def test_openapi_schema_is_not_published():
    assert client.get("/openapi.json").status_code == 404
    assert client.get("/api/openapi.json").status_code == 404


def test_admin_rejects_garbage_token():
    r = client.get("/api/admin/messages", headers={"Authorization": "Bearer not.a.real.token"})
    assert r.status_code == 401


# ── security: email HTML-injection escaping ─────────────────────────────────

def test_notify_escapes_html(monkeypatch):
    """The contact-form notification must escape user input (no HTML injection)."""
    captured = {}
    monkeypatch.setattr(index, "RESEND_API_KEY", "test-key")
    import resend
    monkeypatch.setattr(
        resend.Emails, "send",
        lambda payload: captured.update(payload) or {"id": "x"},
    )
    msg = index.ContactMessage(
        name="<b>x</b>", email="e@e.com", subject="<script>",
        message="<img src=x onerror=alert(1)>",
    )
    index._notify(msg)
    # No raw tags survive — they're escaped to inert text, so nothing executes.
    assert "<script>" not in captured["html"]
    assert "&lt;script&gt;" in captured["html"]
    assert "<img" not in captured["html"]
    assert "&lt;img" in captured["html"]


def test_notify_routes_to_inbox_with_visitor_reply_to(monkeypatch):
    """Notifications go to the configured inbox, with the visitor as Reply-To
    so hitting reply in the mail client answers them directly."""
    captured = {}
    monkeypatch.setattr(index, "RESEND_API_KEY", "test-key")
    import resend
    monkeypatch.setattr(
        resend.Emails, "send",
        lambda payload: captured.update(payload) or {"id": "x"},
    )
    msg = index.ContactMessage(
        name="Jane", email="jane@example.com", subject="Hello",
        message="A perfectly ordinary message.",
    )
    index._notify(msg)
    assert captured["to"] == index.NOTIFY_TO
    assert captured["reply_to"] == "jane@example.com"
    assert captured["from"] == index.NOTIFY_FROM


# ── rate limiting ───────────────────────────────────────────────────────────

def test_contact_rate_limited_after_five():
    index.RATE_LIMIT_ENABLED = True
    try:
        codes = [client.post("/api/contact", json=_payload()).status_code for _ in range(6)]
    finally:
        index.RATE_LIMIT_ENABLED = False
    assert codes[:5] == [200, 200, 200, 200, 200]
    assert codes[5] == 429


def test_login_rate_limited_after_five():
    # The DB-backed limiter is the durable backstop for brute-force login
    # attempts (the edge WAF rule covers short bursts); the 6th try is capped
    # before the password is even checked.
    index.RATE_LIMIT_ENABLED = True
    try:
        codes = [
            client.post(
                "/api/auth/login", data={"username": "admin", "password": "nope"}
            ).status_code
            for _ in range(6)
        ]
    finally:
        index.RATE_LIMIT_ENABLED = False
    assert codes[:5] == [401, 401, 401, 401, 401]
    assert codes[5] == 429


# ── cross-origin write guard (CSRF) ─────────────────────────────────────────

def test_contact_rejects_foreign_origin():
    # A form on another site POSTing here is the classic CSRF shape; CORS does
    # not stop the request from arriving, so the Origin check has to.
    r = client.post(
        "/api/contact", json=_payload(), headers={"Origin": "https://evil.example"}
    )
    assert r.status_code == 403
    assert _count() == 0


def test_contact_rejects_missing_origin_and_referer():
    r = client.post("/api/contact", json=_payload(), headers={"Origin": ""})
    assert r.status_code == 403
    assert _count() == 0


def test_contact_accepts_referer_when_origin_absent():
    r = client.post(
        "/api/contact",
        json=_payload(),
        headers={"Origin": "", "Referer": f"{SELF_ORIGIN}/#contact"},
    )
    assert r.status_code == 200
    assert _count() == 1


def test_contact_accepts_configured_extra_origin():
    r = client.post(
        "/api/contact",
        json=_payload(),
        headers={"Origin": "https://anup-katuwal.com.np"},
    )
    assert r.status_code == 200


def test_opaque_origin_is_rejected():
    # Sandboxed iframes and some redirects send the literal string "null".
    r = client.post("/api/contact", json=_payload(), headers={"Origin": "null"})
    assert r.status_code == 403


def test_login_rejects_foreign_origin():
    r = client.post(
        "/api/auth/login",
        data={"username": "admin", "password": "testpass"},
        headers={"Origin": "https://evil.example"},
    )
    assert r.status_code == 403


def test_admin_write_rejects_foreign_origin():
    token = _login()
    r = client.put(
        "/api/content",
        json={"hello": "world"},
        headers={"Authorization": f"Bearer {token}", "Origin": "https://evil.example"},
    )
    assert r.status_code == 403


def test_reads_are_not_origin_checked():
    # GETs change nothing, and the public site has to stay readable everywhere.
    assert client.get("/api/content", headers={"Origin": "https://evil.example"}).status_code == 200


# ── token claims ────────────────────────────────────────────────────────────

def test_token_carries_issuer_and_audience():
    import jwt

    claims = jwt.decode(
        _login(),
        index.SECRET_KEY,
        algorithms=[index.JWT_ALGORITHM],
        audience=index.JWT_AUDIENCE,
        issuer=index.JWT_ISSUER,
    )
    assert claims["sub"] == "admin"
    assert claims["iss"] == index.JWT_ISSUER
    assert claims["aud"] == index.JWT_AUDIENCE
    assert "exp" in claims and "iat" in claims


def test_token_without_audience_is_rejected():
    # Same signing key, different (or missing) aud/iss — e.g. a token minted by
    # some other service that happens to share the secret.
    import datetime as _dt
    import jwt

    forged = jwt.encode(
        {
            "sub": "admin",
            "exp": _dt.datetime.now(_dt.timezone.utc) + _dt.timedelta(hours=1),
        },
        index.SECRET_KEY,
        algorithm=index.JWT_ALGORITHM,
    )
    r = client.get("/api/admin/messages", headers={"Authorization": f"Bearer {forged}"})
    assert r.status_code == 401


def test_admin_responses_are_not_cacheable():
    token = _login()
    r = client.get("/api/admin/messages", headers={"Authorization": f"Bearer {token}"})
    assert r.headers["cache-control"] == "no-store"


# ── content: allowlists, reset, deploy hook ─────────────────────────────────

def _auth():
    return {"Authorization": f"Bearer {_login()}"}


def _put(payload):
    return client.put("/api/content", json=payload, headers=_auth())


def test_content_sections_match_the_frontend():
    source = (Path(__file__).parent.parent / "src/data/content.js").read_text(encoding="utf-8")
    block = re.search(r"export const DEFAULT_CONTENT = \{(.*?)\};", source, re.S).group(1)
    assert set(re.findall(r"[A-Z_]+", block)) == set(index.CONTENT_SECTIONS)


def test_content_saves_known_sections_and_rejects_the_rest():
    assert _put({"SITE": {"lead": "Hi"}}).json() == {"ok": True, "deploy": "off"}
    assert client.get("/api/content").json() == {"SITE": {"lead": "Hi"}}
    assert _put({"INTERESTS": {}}).status_code == 400
    assert _put({"SITE": []}).status_code == 400
    assert _put({"SITE": {"a": {"__proto__": {"x": 1}}}}).status_code == 400
    assert client.get("/api/content").json() == {"SITE": {"lead": "Hi"}}


def test_sections_stored_by_older_versions_are_not_served():
    with index.new_session() as db:
        db.add(index.SiteContent(key="default", data={"INTERESTS": {"a": 1}, "ABOUT": {"lead": "x"}}))
        db.commit()
    assert client.get("/api/content").json() == {"ABOUT": {"lead": "x"}}


@pytest.mark.parametrize("field", ["github", "linkedin", "cvUrl", "verifyUrl", "paper", "screenshot"])
@pytest.mark.parametrize("url", [
    "javascript:alert(1)", " JavaScript:alert(1)", "data:text/html,x", "//evil.example",
    "/\\evil.example", "/\t/evil.example", "java\nscript:alert(1)", "https:///evil", "evil.example", ["/x"],
])
def test_unsafe_urls_are_rejected(field, url):
    assert _put({"PROJECTS": [{"id": "a", "nested": {field: url}}]}).status_code == 400


@pytest.mark.parametrize("url", ["", None, "/resume.pdf", "https://a.example/x?y=1#z", "http://a.example", "mailto:a@b.co"])
def test_safe_urls_are_accepted(url):
    assert _put({"SITE": {"cvUrl": url}}).status_code == 200


def test_reset_deletes_saved_content_and_needs_auth():
    _put({"SITE": {"lead": "Hi"}})
    assert client.delete("/api/content").status_code == 401
    assert client.delete("/api/content", headers=_auth()).status_code == 200
    assert client.get("/api/content").json() == {}


def test_deploy_hook_runs_after_a_save_and_never_blocks_it(monkeypatch, caplog):
    calls = []

    def post(url, timeout):
        calls.append(url)
        request = index.httpx.Request("POST", url)
        if len(calls) > 1:
            raise index.httpx.ConnectError(f"no route to {url}", request=request)
        return index.httpx.Response(201, request=request)

    monkeypatch.setattr(index.httpx, "post", post)
    monkeypatch.setattr(index, "DEPLOY_HOOK_URL", index._DEPLOY_HOOK_PREFIX + "prj_x/secret")
    assert _put({}).json()["deploy"] == "started"
    assert _put({}).json() == {"ok": True, "deploy": "failed"}
    assert "secret" not in caplog.text
    monkeypatch.setattr(index, "DEPLOY_HOOK_URL", "https://evil.example/hook")
    assert _put({}).json()["deploy"] == "failed"
    assert len(calls) == 2


# ── auth: secret length, password-change limit, token rotation ──────────────

def test_short_secret_key_disables_admin_auth(monkeypatch):
    token = _login()
    monkeypatch.setattr(index, "SECRET_KEY", "x" * 31)
    r = client.post("/api/auth/login", data={"username": "admin", "password": "testpass"})
    assert r.status_code == 503
    r = client.get("/api/admin/messages", headers={"Authorization": f"Bearer {token}"})
    assert r.status_code == 401
    # Including a token genuinely signed with the short key.
    short = index.issue_token(index.ADMIN_PASSWORD_HASH)
    r = client.get("/api/admin/messages", headers={"Authorization": f"Bearer {short}"})
    assert r.status_code == 401


def test_password_change_returns_a_working_token():
    old = _auth()
    r = client.post("/api/admin/password", headers=old,
                    json={"current_password": "testpass", "new_password": "brandnew123"})
    new = {"Authorization": f"Bearer {r.json()['access_token']}"}
    assert client.get("/api/admin/messages", headers=old).status_code == 401
    assert client.get("/api/admin/messages", headers=new).status_code == 200


def test_password_change_is_rate_limited():
    headers = _auth()
    body = {"current_password": "WRONG", "new_password": "brandnew123"}
    index.RATE_LIMIT_ENABLED = True
    try:
        codes = [client.post("/api/admin/password", headers=headers, json=body).status_code for _ in range(6)]
    finally:
        index.RATE_LIMIT_ENABLED = False
    assert codes == [401] * 5 + [429]


@pytest.mark.parametrize("ch", ["\u0085", "\u2028", "\u2029", "\x0b", "\x0c"])
def test_contact_rejects_unicode_line_breaks(ch):
    assert client.post("/api/contact", json=_payload(subject=f"Hi{ch}there")).status_code == 422


def test_contact_accepts_nepali_names():
    assert client.post("/api/contact", json=_payload(name="अनुप कटुवाल")).status_code == 200


def test_inbox_is_capped_at_the_newest_500():
    now = datetime.now(timezone.utc)
    with index.new_session() as db:
        db.add_all([
            index.ContactMessage(name="n", email="e@e.co", subject=str(i), message="m",
                                 created_at=now - timedelta(minutes=i))
            for i in range(index.MAX_INBOX_ROWS + 1)
        ])
        db.commit()
    rows = client.get("/api/admin/messages", headers=_auth()).json()
    assert len(rows) == 500
    assert rows[0]["subject"] == "0"


# ── rate-limit privacy and cleanup ──────────────────────────────────────────

def test_rate_limit_stores_a_keyed_hash_not_the_ip():
    index.RATE_LIMIT_ENABLED = True
    try:
        client.post("/api/contact", json=_payload(), headers={"x-real-ip": "203.0.113.7"})
    finally:
        index.RATE_LIMIT_ENABLED = False
    with index.new_session() as db:
        (bucket,), = db.query(index.RateLimitHit.bucket).all()
    assert re.fullmatch(r"contact:[0-9a-f]{64}", bucket)
    assert bucket != "contact:" + index.hashlib.sha256(b"203.0.113.7").hexdigest()


def test_rate_limit_purges_other_visitors_expired_hits_only():
    now = datetime.now(timezone.utc)
    with index.new_session() as db:
        db.add_all([
            index.RateLimitHit(bucket="contact:gone", created_at=now - timedelta(minutes=61)),
            index.RateLimitHit(bucket="contact:recent", created_at=now - timedelta(minutes=30)),
        ])
        db.commit()
        index.RATE_LIMIT_ENABLED = True
        try:
            # A login has a 15-minute window; the 30-minute-old hit must survive.
            _login("wrong")
        finally:
            index.RATE_LIMIT_ENABLED = False
        buckets = {b for (b,) in db.query(index.RateLimitHit.bucket)}
    assert "contact:gone" not in buckets
    assert "contact:recent" in buckets


# ── startup: environment gates and the lazy database ────────────────────────

def _import_fresh(code, **env):
    out = subprocess.run(
        [sys.executable, "-c", f"import index; {code}"],
        env={**os.environ, **env}, capture_output=True, text=True, check=True,
    )
    return out.stdout.strip()


def test_dev_origins_are_not_trusted_on_vercel():
    code = "print('http://localhost:5173' in index.EXTRA_ALLOWED_ORIGINS)"
    assert _import_fresh(code, VERCEL="1") == "False"
    assert _import_fresh(code, VERCEL="") == "True"


def test_forwarded_host_is_only_trusted_on_vercel(monkeypatch):
    headers = {"Origin": "https://preview.example", "x-forwarded-host": "preview.example",
               "x-forwarded-proto": "https"}
    assert client.post("/api/contact", json=_payload(), headers=headers).status_code == 403
    monkeypatch.setattr(index, "ON_VERCEL", True)
    assert client.post("/api/contact", json=_payload(), headers=headers).status_code == 200


def test_import_does_not_touch_the_database(tmp_path):
    url = f"sqlite:///{tmp_path}/fresh.db"
    code = "from sqlalchemy import inspect; print(inspect(index.get_engine()).get_table_names())"
    assert _import_fresh(code, DATABASE_URL=url) == "[]"
    assert "contact_messages" in _import_fresh(f"index.create_tables(); {code}", DATABASE_URL=url)


def test_missing_database_is_a_503_not_a_crash(monkeypatch):
    monkeypatch.setattr(index, "_engine", None)
    monkeypatch.setenv("DATABASE_URL", "")
    assert client.get("/api/health").json()["status"] == "degraded"
    assert client.get("/api/content").status_code == 503


def test_notification_timeout_is_short_and_does_not_lose_the_message(monkeypatch):
    import requests
    seen = {}

    def slow(**kwargs):
        seen["timeout"] = kwargs["timeout"]
        raise requests.Timeout("too slow")

    monkeypatch.setattr(index, "RESEND_API_KEY", "test-key")
    monkeypatch.setattr(requests, "request", slow)
    r = client.post("/api/contact", json=_payload())
    assert r.status_code == 200
    assert seen["timeout"] == index.NOTIFY_TIMEOUT_SECONDS
    assert _count() == 1

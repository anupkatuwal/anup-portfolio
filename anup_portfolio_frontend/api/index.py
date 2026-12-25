# api/index.py — FastAPI backend, run directly by Vercel's Python runtime.
# Stores contact-form messages in Neon Postgres; admin endpoints are JWT-gated.
# Projects/skills/etc. are NOT here — they live in src/data/content.js.

import hashlib
import hmac
import html
import json as _json
import logging
import os
import re
import secrets
import threading
import unicodedata
from datetime import datetime, timedelta, timezone

import bcrypt
import httpx
import jwt
import resend
from fastapi import Body, Depends, FastAPI, HTTPException, Request, Response, status
from fastapi.responses import JSONResponse
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from pydantic import BaseModel, EmailStr, Field, field_validator
from sqlalchemy import (
    JSON, Boolean, DateTime, Integer, String, Text,
    create_engine, delete, event, func, select, text,
)
from sqlalchemy.engine import Engine
from sqlalchemy.exc import OperationalError
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, Session, sessionmaker
from sqlalchemy.pool import NullPool

logger = logging.getLogger("portfolio-api")

# ── Config ────────────────────────────────────────────────────────────────────

SECRET_KEY = os.environ.get("SECRET_KEY", "")
ADMIN_USERNAME = os.environ.get("ADMIN_USERNAME", "")
ADMIN_PASSWORD_HASH = os.environ.get("ADMIN_PASSWORD_HASH", "")
JWT_ALGORITHM = "HS256"
# HS256 needs a key at least as long as its 256-bit hash. A shorter one can be
# guessed offline from a single token, so admin auth is refused outright.
MIN_SECRET_KEY_BYTES = 32


def secret_key_ok() -> bool:
    return len(SECRET_KEY.encode()) >= MIN_SECRET_KEY_BYTES


if not secret_key_ok():
    logger.error(
        "auth.weak_secret: SECRET_KEY is missing or shorter than %d bytes; "
        "admin login is disabled until it is replaced", MIN_SECRET_KEY_BYTES,
    )
JWT_TTL_HOURS = 12
# Bind every admin token to this app: a token minted for anything else (or with
# no iss/aud at all) is rejected, even if it was signed with the same key.
JWT_ISSUER = "anup-katuwal.com.np"
JWT_AUDIENCE = "portfolio-admin"

RESEND_API_KEY = os.environ.get("RESEND_API_KEY", "")
# Resend's shared onboarding sender only delivers to the Resend account's own
# email, so the defaults below work as a pair. To route notifications to the
# custom-domain inbox (anupkatuwal@anup-katuwal.com.np), verify the domain in
# Resend first, then override BOTH vars in Vercel — a domain sender is required
# before Resend will deliver to any other recipient.
# `or` (not a get() default) so the blank placeholders in .env.example don't
# override the working defaults with an empty address.
# Comma-separated, e.g. "contact@anup-katuwal.com.np,katuwalanup@gmail.com"
NOTIFY_TO = [
    addr.strip()
    for addr in (os.environ.get("CONTACT_NOTIFY_TO") or "katuwalanup@gmail.com").split(",")
    if addr.strip()
]
NOTIFY_FROM = (
    os.environ.get("CONTACT_NOTIFY_FROM") or "Portfolio Contact <onboarding@resend.dev>"
)

# Set by the platform on every Vercel deployment, never in local dev.
ON_VERCEL = bool(os.environ.get("VERCEL"))
DEV_ORIGINS = ["http://localhost:5173", "http://127.0.0.1:5173"]  # Vite dev server

# Extra origins allowed to make writes, beyond whichever hostname this
# deployment is actually being served on (see _self_origin). Comma-separated.
EXTRA_ALLOWED_ORIGINS = {
    o.strip().rstrip("/").lower()
    for o in os.environ.get("ALLOWED_ORIGINS", "").split(",")
    if o.strip()
} | {
    "https://anup-katuwal.com.np",
    "https://www.anup-katuwal.com.np",
}
if not ON_VERCEL:
    EXTRA_ALLOWED_ORIGINS |= set(DEV_ORIGINS)

# Optional: a Vercel Deploy Hook. Saving content in /admin then also starts a
# rebuild, so the prerendered HTML catches up (see BUILD_WITH_SAVED_CONTENT in
# the README). The URL is a credential: never log it.
DEPLOY_HOOK_URL = os.environ.get("DEPLOY_HOOK_URL", "").strip()
_DEPLOY_HOOK_PREFIX = "https://api.vercel.com/v1/integrations/deploy/"

# ── Database ──────────────────────────────────────────────────────────────────

def _database_url() -> str:
    url = os.environ.get("DATABASE_URL", "")
    if url.startswith("postgresql://"):
        url = "postgresql+psycopg://" + url[len("postgresql://"):]
    return url


DB_CONNECT_TIMEOUT_SECONDS = 5
DB_STATEMENT_TIMEOUT_MS = 8000

_engine: Engine | None = None
_engine_lock = threading.Lock()


class DatabaseNotConfigured(Exception):
    pass


def get_engine() -> Engine:
    """The database engine, built on first use, so importing this module needs
    no database and a bad DATABASE_URL can't take the whole function down."""
    global _engine
    with _engine_lock:
        if _engine is None:
            url = _database_url()
            if not url:
                raise DatabaseNotConfigured("DATABASE_URL is not set")
            is_postgres = url.startswith("postgresql")
            # Serverless: no connection pooling across invocations — Neon's
            # pgbouncer (-pooler endpoint) does the pooling server-side.
            engine = create_engine(
                url,
                poolclass=NullPool,
                connect_args={"connect_timeout": DB_CONNECT_TIMEOUT_SECONDS} if is_postgres else {},
            )
            if is_postgres:
                # Per transaction, not as a connection option: pgbouncer in
                # transaction mode rejects statement_timeout at connect time.
                @event.listens_for(engine, "begin")
                def _limit_statement_time(conn):
                    conn.exec_driver_sql(f"SET LOCAL statement_timeout = {DB_STATEMENT_TIMEOUT_MS}")

            _engine = engine
        return _engine


_session_factory = sessionmaker(autoflush=False, expire_on_commit=False)


def new_session() -> Session:
    return _session_factory(bind=get_engine())


class Base(DeclarativeBase):
    pass


class ContactMessage(Base):
    __tablename__ = "contact_messages"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    email: Mapped[str] = mapped_column(String(320), nullable=False)
    subject: Mapped[str] = mapped_column(String(200), nullable=False)
    message: Mapped[str] = mapped_column(Text, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc)
    )
    is_read: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)


class SiteContent(Base):
    # Single-row document store: the entire editable site content (projects,
    # skills, resume, etc.) lives as one JSON blob, keyed by CONTENT_KEY. The
    # frontend falls back to its bundled defaults whenever this is absent, so
    # the public site can never go blank if the DB is empty or unreachable.
    __tablename__ = "site_content"

    key: Mapped[str] = mapped_column(String(50), primary_key=True)
    data: Mapped[dict] = mapped_column(JSON, nullable=False, default=dict)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )


class RateLimitHit(Base):
    # One row per rate-limited attempt (login / contact), counted within a
    # sliding time window. Durable across serverless cold starts and shared
    # across concurrent lambdas — unlike in-memory counters, which reset on
    # every cold start and so don't actually limit anything on Vercel. Rows
    # that fall outside every window are dead weight; they're purged, for all
    # buckets, on each allowed request (see enforce_rate_limit). The bucket
    # holds a keyed hash of the visitor's IP address, never the address.
    __tablename__ = "rate_limit_hits"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    bucket: Mapped[str] = mapped_column(String(160), nullable=False, index=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
        index=True,
    )


class AdminCredential(Base):
    # The admin password hash, once it has been changed in-app. Until then this
    # table is empty and login falls back to the ADMIN_PASSWORD_HASH env var
    # (see active_password_hash). Single row, id=1. The env var stays as the
    # recovery path: clear this row in the DB and the env hash takes over again.
    __tablename__ = "admin_credential"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )


def create_tables() -> None:
    """Create any missing tables. Run once per new database, and again after
    adding a model: `python api/index.py`. Deliberately not done at import,
    where every serverless cold start would pay for the extra round-trips."""
    Base.metadata.create_all(get_engine())


def get_db():
    db = new_session()
    try:
        yield db
    finally:
        db.close()


# ── App / rate limiting ───────────────────────────────────────────────────────

def client_ip(request: Request) -> str:
    # Prefer x-real-ip: on Vercel the platform sets it to the true client IP
    # and overwrites any caller-supplied value, so it can't be spoofed to
    # rotate the rate-limit key. x-forwarded-for's leftmost entry IS caller-
    # controllable, so only use it as a fallback (e.g. behind other proxies);
    # request.client.host covers local dev where neither header is set.
    real_ip = request.headers.get("x-real-ip")
    if real_ip:
        return real_ip.strip()
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


# Without a SECRET_KEY a random per-process key still keeps addresses private;
# the limits then only hold within one running instance.
_IP_HASH_KEY = SECRET_KEY.encode() or secrets.token_bytes(32)


def hashed_ip(request: Request) -> str:
    """HMAC-SHA256 of the client IP. Keyed, because a plain hash of an IPv4
    address can be reversed by trying all four billion of them."""
    return hmac.new(_IP_HASH_KEY, b"rate-limit:" + client_ip(request).encode(), hashlib.sha256).hexdigest()


# Toggled off in tests so unrelated cases can post repeatedly. Never flip this
# in production — the DB limiter is the only durable rate limit the app has.
RATE_LIMIT_ENABLED = True

# The longest window any endpoint uses. Hits older than this count for nobody.
RATE_LIMIT_MAX_WINDOW_SECONDS = 3600


def enforce_rate_limit(
    db: Session, request: Request, scope: str, limit: int, window_seconds: int
) -> None:
    """Reject the request with 429 if this client (per IP, per scope) has
    already made `limit` attempts within the trailing `window_seconds`.

    Counting is time-based (created_at >= cutoff), so the window slides even if
    old rows linger; we still purge every bucket's expired rows on each allowed
    request, so one-time visitors don't leave rows behind for good. On rejection we don't record the attempt —
    otherwise a sustained flood would keep its own window from ever draining.
    """
    if not RATE_LIMIT_ENABLED:
        return
    bucket = f"{scope}:{hashed_ip(request)}"
    now = datetime.now(timezone.utc)
    cutoff = now - timedelta(seconds=window_seconds)
    # Purge by the longest window, not this call's: a login attempt (15 min)
    # must not wipe contact hits that still count towards their 60 min.
    purge_window = max(window_seconds, RATE_LIMIT_MAX_WINDOW_SECONDS)
    db.execute(
        delete(RateLimitHit).where(
            RateLimitHit.created_at < now - timedelta(seconds=purge_window)
        )
    )
    recent = db.execute(
        select(func.count())
        .select_from(RateLimitHit)
        .where(RateLimitHit.bucket == bucket, RateLimitHit.created_at >= cutoff)
    ).scalar_one()
    if recent >= limit:
        # Roll back the purge (get_db closes the session) and reject.
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Too many requests. Please slow down and try again later.",
        )
    db.add(RateLimitHit(bucket=bucket, created_at=now))
    db.commit()


app = FastAPI(title="anup-portfolio API", docs_url=None, redoc_url=None, openapi_url=None)


@app.exception_handler(OperationalError)
@app.exception_handler(DatabaseNotConfigured)
def database_unavailable(request: Request, exc: Exception):
    """Unreachable, timed out or not configured: a clear 503, details in logs."""
    logger.error("db.unavailable: %s %s: %s", request.method, request.url.path, type(exc).__name__)
    return JSONResponse(
        status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        content={"detail": "The database is unavailable. Please try again shortly."},
    )


# Same-origin in production; CORS only for the Vite dev server.
if not ON_VERCEL:
    from fastapi.middleware.cors import CORSMiddleware

    app.add_middleware(
        CORSMiddleware,
        allow_origins=DEV_ORIGINS,
        allow_methods=["*"],
        allow_headers=["*"],
    )

# ── Cross-origin write guard (CSRF) ───────────────────────────────────────────

WRITE_METHODS = {"POST", "PUT", "PATCH", "DELETE"}

# Toggled off only in tests that exercise the guard itself.
ORIGIN_CHECK_ENABLED = True


def _origin_of(url: str) -> str:
    """The scheme://host[:port] prefix of a URL, lowercased; "" if it has none."""
    match = re.match(r"^(https?://[^/?#]+)", url.strip(), re.IGNORECASE)
    return match.group(1).rstrip("/").lower() if match else ""


def _self_origin(request: Request) -> str:
    """The origin this deployment is being served on for THIS request.

    Derived from the platform's forwarded headers rather than hard-coded, so
    the custom domain, the .vercel.app alias and preview URLs all work without
    a list to maintain. Not attacker-controllable in the way it matters here:
    Vercel only routes a request to this project when its Host is one of the
    project's own domains, and Origin is set by the browser, not the page.
    Anywhere else nothing sanitizes x-forwarded-*, so they are ignored.
    """
    host = request.headers.get("host", "")
    proto = request.url.scheme
    if ON_VERCEL:
        host = request.headers.get("x-forwarded-host") or host
        proto = request.headers.get("x-forwarded-proto") or proto
    host = host.split(",")[0].strip()
    return f"{proto.split(',')[0].strip()}://{host}".lower() if host else ""


@app.middleware("http")
async def guard_cross_origin_writes(request: Request, call_next):
    """Reject state-changing requests that don't come from this site.

    A plain HTML form on another site can POST here and CORS won't stop it —
    CORS gates *reading* the response, not sending the request. Browsers do
    send Origin on those posts, so checking it server-side is what actually
    closes the hole. Requests carrying neither Origin nor Referer are rejected
    too: nothing legitimate writes here without one (the CI smoke test sends an
    explicit Origin header).
    """
    if (
        ORIGIN_CHECK_ENABLED
        and request.method in WRITE_METHODS
        and request.url.path.startswith("/api/")
    ):
        origin = request.headers.get("origin", "").strip()
        if origin.lower() == "null":
            origin = ""  # sandboxed iframe / opaque origin — never one of ours
        candidate = _origin_of(origin) or _origin_of(request.headers.get("referer", ""))
        allowed = EXTRA_ALLOWED_ORIGINS | {o for o in (_self_origin(request),) if o}
        if candidate not in allowed:
            logger.warning(
                "csrf.blocked: %s %s from origin=%r referer=%r",
                request.method, request.url.path, origin,
                request.headers.get("referer", ""),
            )
            return JSONResponse(
                status_code=status.HTTP_403_FORBIDDEN,
                content={"detail": "Cross-origin request rejected."},
            )

    response = await call_next(request)
    # Never let a shared cache or the browser retain admin/auth payloads.
    if request.url.path.startswith(("/api/admin", "/api/auth")):
        response.headers["Cache-Control"] = "no-store"
    return response

# ── Auth ──────────────────────────────────────────────────────────────────────

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login")


def verify_password(password: str, password_hash: str) -> bool:
    # bcrypt only reads the first 72 bytes; 5.x raises instead of truncating.
    # Reject long inputs here so the except below can only mean a bad hash.
    if len(password.encode()) > 72:
        return False
    try:
        return bcrypt.checkpw(password.encode(), password_hash.encode())
    except ValueError:
        logger.error(
            "auth.misconfigured: password hash is not a valid bcrypt hash; "
            "all logins will fail until it is fixed"
        )
        return False


def active_password_hash(db: Session) -> str:
    """The current admin password hash: the in-app one if it's been changed,
    otherwise the ADMIN_PASSWORD_HASH env var (bootstrap / recovery)."""
    row = db.get(AdminCredential, 1)
    return row.password_hash if row else ADMIN_PASSWORD_HASH


def password_version(password_hash: str) -> str:
    """A short fingerprint of the current password hash, stored in each token.
    Changing the password changes it, which logs out every older token —
    including one that was stolen."""
    return hashlib.sha256(password_hash.encode()).hexdigest()[:16]


def issue_token(password_hash: str) -> str:
    now = datetime.now(timezone.utc)
    return jwt.encode(
        {
            "sub": ADMIN_USERNAME,
            "iss": JWT_ISSUER,
            "aud": JWT_AUDIENCE,
            "iat": now,
            "exp": now + timedelta(hours=JWT_TTL_HOURS),
            "pwv": password_version(password_hash),
        },
        SECRET_KEY,
        algorithm=JWT_ALGORITHM,
    )


def require_admin(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)) -> str:
    credentials_error = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid or expired token",
        headers={"WWW-Authenticate": "Bearer"},
    )
    if not secret_key_ok():
        raise credentials_error
    try:
        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[JWT_ALGORITHM],
            audience=JWT_AUDIENCE,
            issuer=JWT_ISSUER,
            options={"require": ["exp", "sub", "iss", "aud", "pwv"]},
        )
    except jwt.PyJWTError:
        raise credentials_error
    username = payload.get("sub")
    if not username or username != ADMIN_USERNAME:
        raise credentials_error
    if payload.get("pwv") != password_version(active_password_hash(db)):
        raise credentials_error  # issued before the last password change
    return username


# ── Schemas ───────────────────────────────────────────────────────────────────

class ContactIn(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    email: EmailStr
    subject: str = Field(min_length=1, max_length=200)
    message: str = Field(min_length=10, max_length=5000)
    company: str = ""  # honeypot — humans never see this field

    @field_validator("name", "subject")
    @classmethod
    def _single_line(cls, value: str) -> str:
        # These end up in the notification email's subject line; a newline or
        # other control character there is never legitimate and is the classic
        # way to smuggle extra headers into an email. Cc covers the ASCII and
        # C1 controls (incl. U+0085 NEL); Zl and Zp are U+2028 and U+2029.
        if any(unicodedata.category(ch) in ("Cc", "Zl", "Zp") for ch in value):
            raise ValueError("must be a single line of plain text")
        if not value.strip():
            raise ValueError("must not be blank")
        return value


class MessageOut(BaseModel):
    id: int
    name: str
    email: str
    subject: str
    message: str
    created_at: datetime
    is_read: bool

    model_config = {"from_attributes": True}


class PasswordChangeIn(BaseModel):
    current_password: str = Field(min_length=1)
    new_password: str = Field(min_length=8, max_length=72)


# ── Email notification ────────────────────────────────────────────────────────

# The visitor waits for this call, so don't inherit the SDK's 30s default. The
# message is already saved: on a timeout only the email is lost, and it's logged.
NOTIFY_TIMEOUT_SECONDS = 5
resend.default_http_client = resend.RequestsClient(timeout=NOTIFY_TIMEOUT_SECONDS)


def _notify(msg: ContactMessage) -> None:
    if not RESEND_API_KEY:
        logger.warning(
            "notify.skipped: RESEND_API_KEY not set (message id=%s saved, no email sent)",
            msg.id,
        )
        return
    try:
        resend.api_key = RESEND_API_KEY
        # Escape all user-supplied fields — the contact form is public, so a
        # submitter could otherwise inject arbitrary HTML into this email.
        safe_name = html.escape(msg.name)
        safe_email = html.escape(msg.email)
        safe_subject = html.escape(msg.subject)
        body = html.escape(msg.message).replace("\n", "<br>")
        resend.Emails.send({
            "from": NOTIFY_FROM,
            "to": NOTIFY_TO,
            "reply_to": msg.email,
            "subject": f"[Portfolio] {msg.name} — {msg.subject}",
            "html": (
                f"<p><strong>From:</strong> {safe_name} &lt;{safe_email}&gt;</p>"
                f"<p><strong>Subject:</strong> {safe_subject}</p>"
                f"<hr/><p>{body}</p>"
                f"<hr/><p style='color:#888;font-size:12px'>"
                f"Sent via anup-katuwal.com.np contact form</p>"
            ),
        })
    except Exception as exc:
        # Don't fail the request (the message is already saved), but make the
        # failure loud in logs so a broken notification pipeline is noticeable.
        logger.error("notify.failed: message id=%s did not send: %s", msg.id, exc)


# ── Endpoints ─────────────────────────────────────────────────────────────────

# ── Site content (CMS) ────────────────────────────────────────────────────────

CONTENT_KEY = "default"
MAX_CONTENT_BYTES = 512_000  # generous cap; the whole site doc is a few KB

# The sections /admin can store: the keys of DEFAULT_CONTENT in
# src/data/content.js, with their JSON types (test_index.py checks they match).
# Anything else is refused on save and never served, including sections that
# older versions of the site stored.
CONTENT_SECTIONS: dict[str, type] = {
    "SITE": dict,
    "ABOUT": dict,
    "ABOUT_SPEC": list,
    "STACK": list,
    "EXPERIENCES": list,
    "COURSES": list,
    "PROJECTS": list,
    "PROJECT_NOTES": list,
    "RESEARCH": dict,
}

# Keys that end up in an href or src on the public site. Anything stored there
# must be a safe scheme so a saved doc can't smuggle a javascript:/data: URL
# into a link (defense in depth — only the authenticated admin can write, but
# we never want a stored value to become an XSS vector). Keys ending in "url"
# (verifyUrl, cvUrl…) count too, so a new one is covered without listing it.
_URL_FIELDS = {"github", "live", "link", "linkedin", "paper", "screenshot", "src"}
# "//host" and "/\\host" are other sites, not relative paths.
_SAFE_URL = re.compile(r"(https?://[^/\\]|mailto:|/(?![/\\]))", re.IGNORECASE)
# Browsers drop tabs and newlines inside URLs, so "/\t/evil.example" is "//evil.example".
_URL_FORBIDDEN = re.compile(r"[\s\x00-\x1f\x7f]")
# Never legitimate in content; assigning them in JavaScript can alter objects.
_FORBIDDEN_KEYS = {"__proto__", "constructor", "prototype"}


def _is_url_field(key: str) -> bool:
    return key in _URL_FIELDS or key.lower().endswith("url")


def _check_url(key: str, value) -> None:
    if value is None:
        return
    url = value.strip() if isinstance(value, str) else None
    if url == "":
        return
    if url is None or _URL_FORBIDDEN.search(url) or not _SAFE_URL.match(url):
        raise HTTPException(
            status_code=400,
            detail=f"Unsafe URL in field '{key}'. Use http(s)://, mailto:, or a /relative path.",
        )


def _validate_content(node, depth=0):
    if depth > 12:
        raise HTTPException(status_code=400, detail="Content nested too deeply")
    if isinstance(node, dict):
        for key, value in node.items():
            if key in _FORBIDDEN_KEYS:
                raise HTTPException(status_code=400, detail=f"Field name '{key}' is not allowed")
            if _is_url_field(key):
                _check_url(key, value)
            _validate_content(value, depth + 1)
    elif isinstance(node, list):
        for item in node:
            _validate_content(item, depth + 1)


def _validate_sections(payload: dict) -> None:
    for key, value in payload.items():
        expected = CONTENT_SECTIONS.get(key)
        if expected is None:
            raise HTTPException(
                status_code=400,
                detail=f"Unknown section '{key[:50]}'. Reload the admin page and try again.",
            )
        if not isinstance(value, expected):
            raise HTTPException(status_code=400, detail=f"Section '{key}' has the wrong shape")


def _trigger_deploy() -> str:
    """Start a rebuild if a deploy hook is set: "off", "started" or "failed".
    The content is already saved, so a failure is reported, never raised."""
    if not DEPLOY_HOOK_URL:
        return "off"
    if not DEPLOY_HOOK_URL.startswith(_DEPLOY_HOOK_PREFIX):
        logger.error("deploy_hook.misconfigured: DEPLOY_HOOK_URL is not a Vercel deploy hook")
        return "failed"
    try:
        httpx.post(DEPLOY_HOOK_URL, timeout=5).raise_for_status()
        return "started"
    except httpx.HTTPError as exc:
        # The exception text contains the URL, which is a credential.
        logger.error("deploy_hook.failed: %s", type(exc).__name__)
        return "failed"


@app.get("/api/content")
def get_content(response: Response, db: Session = Depends(get_db)):
    """Public: the stored site content, or {} so the frontend uses its defaults."""
    # Edge-cache at Vercel's CDN so visitors don't each trigger a serverless
    # cold start (~11s). 5-min shared cache, then serve stale while it
    # revalidates in the background. CMS edits go live within ~5 minutes.
    response.headers["Cache-Control"] = "public, s-maxage=300, stale-while-revalidate=86400"
    row = db.get(SiteContent, CONTENT_KEY)
    data = row.data if row else {}
    return {key: value for key, value in data.items() if key in CONTENT_SECTIONS}


@app.put("/api/content")
def put_content(
    payload: dict = Body(...),
    db: Session = Depends(get_db),
    _admin: str = Depends(require_admin),
):
    """Admin: replace the saved content. The editor sends only what differs
    from the defaults in content.js; everything left out uses the default."""
    if len(_json.dumps(payload)) > MAX_CONTENT_BYTES:
        raise HTTPException(status_code=413, detail="Content too large")
    _validate_sections(payload)
    _validate_content(payload)

    row = db.get(SiteContent, CONTENT_KEY)
    if row:
        row.data = payload
    else:
        db.add(SiteContent(key=CONTENT_KEY, data=payload))
    db.commit()
    return {"ok": True, "deploy": _trigger_deploy()}


@app.delete("/api/content")
def reset_content(db: Session = Depends(get_db), _admin: str = Depends(require_admin)):
    """Admin: drop all saved content, so the site shows content.js again."""
    db.execute(delete(SiteContent).where(SiteContent.key == CONTENT_KEY))
    db.commit()
    return {"ok": True, "deploy": _trigger_deploy()}


@app.get("/api/health")
def health():
    try:
        with get_engine().connect() as conn:
            conn.execute(text("SELECT 1"))
        return {"status": "ok", "database": "connected"}
    except Exception:
        return {"status": "degraded", "database": "unreachable"}


@app.post("/api/contact")
def submit_contact(request: Request, payload: ContactIn, db: Session = Depends(get_db)):
    enforce_rate_limit(db, request, "contact", limit=5, window_seconds=3600)
    if payload.company.strip():
        return {"ok": True}  # bot filled the honeypot — pretend success, save nothing

    msg = ContactMessage(
        name=payload.name.strip(),
        email=payload.email,
        subject=payload.subject.strip(),
        message=payload.message.strip(),
    )
    db.add(msg)
    db.commit()
    _notify(msg)
    return {"ok": True}


@app.post("/api/auth/login")
def login(
    request: Request,
    form: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db),
):
    enforce_rate_limit(db, request, "login", limit=5, window_seconds=900)
    pw_hash = active_password_hash(db)
    if not (secret_key_ok() and ADMIN_USERNAME and pw_hash):
        raise HTTPException(status_code=503, detail="Auth is not configured")

    username_ok = form.username == ADMIN_USERNAME
    # Always run the hash check so response timing doesn't leak whether the
    # username was right.
    password_ok = verify_password(form.password, pw_hash)
    if not (username_ok and password_ok):
        raise HTTPException(status_code=401, detail="Incorrect username or password")

    return {"access_token": issue_token(pw_hash), "token_type": "bearer"}


@app.post("/api/admin/password")
def change_password(
    request: Request,
    payload: PasswordChangeIn,
    db: Session = Depends(get_db),
    _admin: str = Depends(require_admin),
):
    # A stolen token must not allow unlimited guesses at the current password.
    enforce_rate_limit(db, request, "password", limit=5, window_seconds=900)
    # Verify the current password against the active hash (DB or env fallback)
    # before accepting a new one.
    if not verify_password(payload.current_password, active_password_hash(db)):
        raise HTTPException(status_code=401, detail="Current password is incorrect")
    if payload.new_password == payload.current_password:
        raise HTTPException(status_code=400, detail="New password must differ from the current one")
    if len(payload.new_password.encode()) > 72:
        # bcrypt only hashes the first 72 bytes; reject rather than silently
        # truncate (multibyte chars can exceed 72 bytes under the 72-char cap).
        raise HTTPException(status_code=400, detail="Password must be at most 72 bytes")

    new_hash = bcrypt.hashpw(payload.new_password.encode(), bcrypt.gensalt()).decode()
    row = db.get(AdminCredential, 1)
    if row:
        row.password_hash = new_hash
    else:
        db.add(AdminCredential(id=1, password_hash=new_hash))
    db.commit()
    # Every older token just died (see password_version), including the one used
    # for this request. Hand back a new one so this session stays signed in.
    return {"ok": True, "access_token": issue_token(new_hash), "token_type": "bearer"}


MAX_INBOX_ROWS = 500


@app.get("/api/admin/messages", response_model=list[MessageOut])
def list_messages(db: Session = Depends(get_db), _admin: str = Depends(require_admin)):
    rows = db.execute(
        select(ContactMessage).order_by(ContactMessage.created_at.desc()).limit(MAX_INBOX_ROWS)
    ).scalars().all()
    return rows


@app.patch("/api/admin/messages/{message_id}/read", response_model=MessageOut)
def mark_read(message_id: int, db: Session = Depends(get_db), _admin: str = Depends(require_admin)):
    msg = db.get(ContactMessage, message_id)
    if not msg:
        raise HTTPException(status_code=404, detail="Message not found")
    msg.is_read = True
    db.commit()
    return msg


@app.delete("/api/admin/messages/{message_id}")
def delete_message(message_id: int, db: Session = Depends(get_db), _admin: str = Depends(require_admin)):
    msg = db.get(ContactMessage, message_id)
    if not msg:
        raise HTTPException(status_code=404, detail="Message not found")
    db.delete(msg)
    db.commit()
    return {"ok": True}


if __name__ == "__main__":
    create_tables()
    print("Tables are ready.")

# HerSafeLink — Deployment Guide

HerSafeLink services are decoupled for independent scaling, low-cost cloud hosting, and automated Android APK distribution.

---

## 1. Live Production Architecture Topology

- **Web Portal**: Vercel (`https://hersafelink.vercel.app`) — Next.js 14 App Router (`NEXT_PUBLIC_API_URL` pointing to the FastAPI backend).
- **Backend API**: Render (`https://safelink-api-zuiu.onrender.com`) — FastAPI + Async SQLAlchemy (`app.main:app`).
- **Database**: Supabase PostgreSQL (`postgresql+asyncpg://...` async driver & `postgresql://...` sync driver).
- **Cache / Ephemeral Store**: Upstash Redis or in-memory OTP fallback when local/dev.
- **Object Storage**: Local storage in dev or S3/Cloudflare R2 (`STORAGE_PROVIDER=s3`) with private pre-signed URLs.
- **Android APK Release Pipeline**: GitHub Actions (`.github/workflows/build-apk.yml`) compiling release-signed APKs via `scripts/build_mobile_apks.py` directly into `apps/web/public/downloads/`.

---

## 2. Backend Environment Variables (Render / Production)

| Variable | Description | Example / Note |
| :--- | :--- | :--- |
| `ENVIRONMENT` | Deployment environment | `production` |
| `DEBUG` | Disable verbose stack traces | `False` |
| `SECRET_KEY` | Cryptographic JWT signing key | 64-char hex string |
| `FRONTEND_URL` | Deployed Next.js URL | `https://hersafelink.vercel.app` |
| `API_BASE_URL` | Public FastAPI URL | `https://safelink-api-zuiu.onrender.com` |
| `EMERGENCY_TRACKING_BASE_URL` | Base URL for `/t/{token}` links | `https://hersafelink.vercel.app/t` |
| `DATABASE_URL` | Async PostgreSQL connection | `postgresql+asyncpg://...` |
| `DATABASE_URL_SYNC` | Sync PostgreSQL URL for table sync/Alembic | `postgresql://...` |
| `EMAIL_WEBHOOK_URL` | **Recommended on Render Free Tier**: HTTPS Port 443 bridge (e.g. Google Apps Script Web App) | `https://script.google.com/macros/s/.../exec` |
| `BREVO_API_KEY` / `BREVO_SENDER_EMAIL` | Optional Brevo HTTPS email API (Port 443) | 300 free emails/day |
| `RESEND_API_KEY` / `EMAIL_FROM` | Optional Resend API (requires verified domain for external recipients) | `re_...` |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASSWORD` | Standard SMTP fallback (note: Render Free Tier blocks ports `25`, `465`, `587`) | `smtp.gmail.com` |
| `FAST2SMS_API_KEY` / `TWILIO_*` | SMS & WhatsApp gateways | Optional |
| `FCM_SERVICE_ACCOUNT_JSON` / `FCM_SERVER_KEY` | Firebase Cloud Messaging push notifications | Optional |

> **Render Free Tier Email Note**: Outbound SMTP ports (`25`, `465`, `587`) are blocked on Render Free Tier. Configuring `EMAIL_WEBHOOK_URL` (Google Apps Script Web App accepting JSON `{"to", "subject", "html"}` over HTTPS Port 443) or `BREVO_API_KEY` guarantees reliable delivery for both **Email OTP verification** and **SOS contact alert emails**.

---

## 3. Database & Schema Initialization

On API startup (`apps/api/app/main.py`), SQLAlchemy creates missing tables via `Base.metadata.create_all`. For schema alterations on existing databases, run Alembic migrations (`alembic upgrade head`) with `DATABASE_URL_SYNC`.

---

## 4. Mobile Applications Build & Signing

### Automated CI Build (Recommended)
Pushing changes to `apps/mobile_women/**`, `apps/mobile_volunteer/**`, `packages/shared_dart/**`, or `scripts/build_mobile_apks.py` automatically triggers `.github/workflows/build-apk.yml`, which:
1. Installs Flutter `3.22.x` & Java 17 and runs `scripts/build_mobile_apks.py`.
2. Applies `scripts/generate_app_icons.py` adaptive launcher icons & Android release keystore signing (`apps/web/public/downloads/hersafelink-women.apk` and `hersafelink-volunteer.apk`).
3. Uploads build logs & APKs as GitHub Actions artifacts and commits updated APKs to `apps/web/public/downloads/`.

### Local Release Build
```bash
python scripts/build_mobile_apks.py
```

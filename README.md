<div align="center">

<img src="apps/web/public/logos/brand-emblem.png" alt="HerSafeLink Emblem" width="110" />

# HerSafeLink

### **Be Safe. Get Help. Together.**

[![CI Pipeline](https://github.com/KARTIK-92/HerSafeLink/actions/workflows/ci.yml/badge.svg)](https://github.com/KARTIK-92/HerSafeLink/actions/workflows/ci.yml)
[![Build Android APKs](https://github.com/KARTIK-92/HerSafeLink/actions/workflows/build-apk.yml/badge.svg)](https://github.com/KARTIK-92/HerSafeLink/actions/workflows/build-apk.yml)
[![License: Apache 2.0](https://img.shields.io/badge/License-Apache_2.0-2B084D.svg)](https://opensource.org/licenses/Apache-2.0)
[![Flutter](https://img.shields.io/badge/Mobile-Flutter_%26_Dart-02569B?logo=flutter&logoColor=white)](https://flutter.dev)
[![Next.js](https://img.shields.io/badge/Web-Next.js_14-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![FastAPI](https://img.shields.io/badge/API-FastAPI-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)

A full-stack women's safety and rapid emergency response ecosystem combining **dual Flutter Android apps**, a **Next.js web platform**, and a **FastAPI cloud engine**—built to bridge the critical minutes between an SOS trigger and official help arrival.

[Live Web Portal](https://hersafelink.vercel.app) • [Download Android APKs](https://hersafelink.vercel.app/download) • [API Health](https://safelink-api-zuiu.onrender.com/api/v1/health)

</div>

---

## Mobile Applications

<table>
  <tr>
    <td align="center" width="50%">
      <img src="apps/web/public/logos/women-app-icon.png" alt="HerSafeLink Women App" width="76" /><br />
      <h3>HerSafeLink</h3>
      <sub><b>Women App (For Women &amp; Girls)</b></sub><br /><br />
      <p align="left">
        • Instant tap or 1.5s hold SOS trigger with live GPS<br />
        • Concurrent email alerts to saved contacts with name, situation &amp; live map link<br />
        • Manage up to 3 emergency contacts (add, edit email, missing-email alerts &amp; live delivery status)<br />
        • One-tap <b>Copy Live Tracking Link</b>, <b>WhatsApp Family</b> &amp; <b>SMS Family</b> sharing<br />
        • Zero 24/7 tracking in standby + direct <b>112</b> emergency dialer
      </p>
      <a href="apps/web/public/downloads/hersafelink-women.apk"><code>hersafelink-women.apk</code></a>
    </td>
    <td align="center" width="50%">
      <img src="apps/web/public/logos/volunteer-app-icon.png" alt="HerSafeLink Volunteer App" width="76" /><br />
      <h3>HerSafeLink Volunteer</h3>
      <sub><b>Volunteer App (For Helpers)</b></sub><br /><br />
      <p align="left">
        • Always-ready proximity radar within a <b>1 km</b> radius<br />
        • Persistent Android notification bar distress alerts<br />
        • Lock-screen privacy: zero victim PII shown before dispatch acceptance<br />
        • Integrated OpenStreetMap &amp; Google Maps turn-by-turn navigation
      </p>
      <a href="apps/web/public/downloads/hersafelink-volunteer.apk"><code>hersafelink-volunteer.apk</code></a>
    </td>
  </tr>
</table>

---

## System Architecture & Workflow

```text
+------------------------------------------+
|     HerSafeLink Women App (Flutter)      |
|  Tap/Hold SOS -> High-Precision GPS Fix  |
+--------------------+---------------------+
                     |  POST /api/v1/sos/start
                     v
+--------------------+---------------------+
|      HerSafeLink FastAPI Core Engine     |
|  • Role-isolated JWT & Argon2id auth     |
|  • 256-bit ephemeral /t/{token} link     |
|  • 1 km Haversine proximity scan         |
+---------+--------------------+-----------+
          |                    |
          v                    v
+--------------------+  +---------------------------------------+
|  Family Contacts   |  |   Verified Volunteers (<= 1 km Radar) |
|  (Max 3 Saved)     |  |  • Android notification bar alert     |
| • Concurrent Email |  |  • Zero PII shown until Accepted      |
|   via HTTPS Webhook|  |  • Max 3 responders per incident      |
| • Live /t/{token}  |  |  • Live OSM & Google Maps routing     |
| • WhatsApp/SMS/Copy|  |  • No SEND_SMS Play Protect flags     |
+--------------------+  +---------------------------------------+
```

---

## Tech Stack & Cloud Infrastructure

| Layer | Technology | Hosting / Role |
| :--- | :--- | :--- |
| **Mobile Apps** | Flutter, Dart, `geolocator`, `flutter_map`, `flutter_local_notifications` | Android Release APKs via GitHub Actions |
| **Web Portal** | Next.js 14 (App Router), React, TypeScript, Tailwind CSS | Vercel (`15` static + dynamic routes) |
| **Backend API** | FastAPI (Python 3.11/3.12), SQLAlchemy 2.0 Async, WebSockets | Render Web Service |
| **Database & Cache** | PostgreSQL (Supabase) + Redis (Upstash) | User registry, contacts, incidents, OTPs |
| **Notifications** | Brevo / Google Apps Script HTTPS Webhook / Resend / SMTP, Twilio / Fast2SMS, Meta & Twilio WhatsApp, FCM | Dual OTP verification & concurrent SOS alerts (mobile OTP logs to Render logs when SMS is unconfigured) |
| **Security & Privacy** | Argon2id password hashing, JWT rotation, SHA-256 hashed `/t/{token}` links | India DPDP Act 2023 aligned |

---

## Project Structure

```text
HerSafeLink/
├── apps/
│   ├── web/                     # Next.js 14 web portal, registration wizard, dashboards, /download & /t/[token]
│   ├── api/                     # FastAPI backend, async SQLAlchemy models, EmergencyEngine & pytest suite
│   ├── mobile_women/            # Flutter app: HerSafeLink (Women & Girls)
│   └── mobile_volunteer/        # Flutter app: HerSafeLink Volunteer (Helpers)
│
├── packages/
│   └── shared_dart/             # Shared Dart models, colors, API constants & brand widget
│
├── scripts/
│   ├── build_mobile_apks.py     # Automated Android scaffolding, release signing & APK packaging
│   ├── generate_app_icons.py    # Android adaptive & mipmap launcher icon installer
│   └── android_icons/           # Pre-rendered launcher PNG assets
│
├── docs/                        # ARCHITECTURE, DATABASE, API, SECURITY, PRIVACY, DEPLOYMENT, INTEGRATIONS
├── infrastructure/              # Docker Postgres & deployment manifests
└── .github/workflows/           # ci.yml, build-apk.yml, deploy.yml
```

---

## Quickstart (Local Development)

### 1. Backend API (FastAPI)

```bash
cd apps/api
python -m venv .venv
# Windows: .venv\Scripts\activate  |  macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### 2. Web Portal (Next.js 14)

```bash
cd apps/web
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the web portal and [http://localhost:8000/docs](http://localhost:8000/docs) for the interactive Swagger API docs.

### 3. Mobile Apps (Flutter)

```bash
cd packages/shared_dart && flutter pub get
cd ../../apps/mobile_women && flutter pub get && flutter run
cd ../mobile_volunteer && flutter pub get && flutter run
```

---

## Automated Testing & CI/CD

### Backend Tests (Pytest — 18 Passing Tests)

```bash
cd apps/api
pytest tests -v
```

Covers authentication & age gating (`test_auth.py`), emergency contacts limits (`test_contacts.py`), atomic SOS lifecycle, token revocation & concurrent SOS webhook email dispatch under SMS failure (`test_emergency.py`), volunteer radar (`test_volunteer_dashboard.py`), session rotation & password reset (`test_sessions_and_reset.py`), verification (`test_verification.py`), security checks (`test_security.py`), and DPDP compliance export/erasure (`test_compliance_and_abuse.py`).

### Web Production Build

```bash
cd apps/web
npm run build
```

### Automated Release Pipelines
- **`ci.yml` (`HerSafeLink CI Pipeline`)**: Runs `pytest`, Next.js build, and `flutter analyze` / `flutter test` on every push.
- **`build-apk.yml` (`Build HerSafeLink Android Release APKs`)**: Compiles release-signed `hersafelink-women.apk` and `hersafelink-volunteer.apk` into `apps/web/public/downloads/`.

---

## Security, Privacy & Compliance

- **Zero 24/7 Location Surveillance**: GPS streaming runs **strictly** during an active SOS emergency and stops immediately upon cancellation.
- **Zero Lock-Screen PII**: Nearby volunteers see approximate distance only until they accept the dispatch request.
- **Immediate Token Revocation**: Cancelling an SOS revokes `/t/{token}` access links permanently.
- **DPDP Act 2023 Rights**: Built-in account data export (`GET /api/v1/users/me/export`) and cryptographic deletion (`DELETE /api/v1/users/me`).

---

## Documentation

Full technical guides are available in [`docs/`](docs/):
- [System Architecture](docs/ARCHITECTURE.md)
- [Database Schema](docs/DATABASE.md)
- [REST API Reference](docs/API.md)
- [Security & Cryptography](docs/SECURITY.md)
- [Privacy & DPDP Compliance](docs/PRIVACY.md)
- [Cloud Deployment Guide](docs/DEPLOYMENT.md)
- [External Integrations](docs/INTEGRATIONS.md)

---

<div align="center">
  <sub>Licensed under Apache 2.0 • Built for community safety and rapid human assistance.</sub>
</div>

# HerSafeLink — External Provider Integrations Guide

HerSafeLink uses an abstract `Provider Pattern` (`BaseNotificationProvider`, `VerificationProvider`, `StorageProvider`) allowing clean switching between local testing fallbacks and production external gateways.

---

## 1. Notification & Email Providers (`apps/api/app/services/notification_provider.py`)

### A. Email Delivery (OTP Verification + Automatic SOS Contact Alerts)
`ProductionNotificationProvider.send_email(to_email, subject, html_content)` cascades across HTTPS-compatible providers in priority order:
1. **Brevo HTTPS API (`BREVO_API_KEY`, `BREVO_SENDER_EMAIL`)** — Port 443 REST API (`https://api.brevo.com/v3/smtp/email`).
2. **HTTPS Email Webhook (`EMAIL_WEBHOOK_URL`)** — Port 443 JSON POST (`{"to", "subject", "html"}`, `follow_redirects=True`, 15s timeout), ideal for a **Google Apps Script Web App** running `MailApp.sendEmail` on Render Free Tier where outbound SMTP ports are blocked.
3. **Resend HTTPS API (`RESEND_API_KEY`, `EMAIL_FROM`)** — Port 443 REST API (`https://api.resend.com/emails`; sending to third-party recipients requires a verified custom domain).
4. **Standard SMTP (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`)** — Offloaded via `asyncio.to_thread` so blocked sockets never stall the FastAPI event loop.
5. **Audit Log Fallback** — Marks `"delivered"` only when `TESTING=True`; otherwise returns `"failed"` or `"unconfigured"` cleanly with diagnostics.

### B. SMS Gateway (`send_sms`)
1. **Twilio Programmable Messaging (`TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_PHONE_NUMBER`)**
2. **Fast2SMS BulkV2 (`FAST2SMS_API_KEY`)** — Uses Fast2SMS `"otp"` route for verification codes and `"q"` quick route for general alerts.
3. **Fallback**: If SMS & WhatsApp gateways are unconfigured during mobile OTP dispatch (`/api/v1/auth/otp/send`), the generated OTP is logged safely to server logs (`[MOBILE OTP - RENDER LOG]`) so test workflows are never blocked.

### C. WhatsApp Delivery (`send_whatsapp` & Client Share)
1. **Meta WhatsApp Cloud API (`WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, template variables)**
2. **Twilio WhatsApp (`TWILIO_WHATSAPP_FROM`)**
3. **Custom Webhook Bridge (`WHATSAPP_WEBHOOK_URL`, `WHATSAPP_WEBHOOK_TOKEN`)**
4. **Android Client Quick Actions**: The Women app also includes one-tap **WhatsApp Family**, **SMS Family**, and **Share Live Tracking Link** buttons launching native intents without requesting dangerous `SEND_SMS` permissions (keeping Google Play Protect clean).

### D. Push Notifications (`send_push_notification`)
- Supports **Firebase Cloud Messaging (FCM)** (`FCM_SERVICE_ACCOUNT_JSON` or `FCM_SERVER_KEY`) and pairs with `flutter_local_notifications` persistent notification-bar alerts in the Volunteer app.

---

## 2. Verification Providers (`apps/api/app/services/verification_provider.py`)

- **DigiLocker / Authorized KYC (`VERIFICATION_PROVIDER=digilocker`)**: Hashes verification outputs with SHA-256 without storing raw national ID numbers in plaintext.
- **Liveness Verification (`LIVENESS_PROVIDER=biometric`)**: Session-tracked challenge/verify endpoints in `apps/api/app/api/v1/endpoints/verification.py`.

---

## 3. Storage Providers (`apps/api/app/services/storage_provider.py`)

- **Local Provider (`STORAGE_PROVIDER=local`)**: Stores files under `./local_storage/kyc`.
- **S3 / MinIO / Cloudflare R2 (`STORAGE_PROVIDER=s3` or `minio`)**: Private bucket access via pre-signed URLs so uploaded identity photos are never exposed publicly.

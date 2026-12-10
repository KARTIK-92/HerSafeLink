# HerSafeLink — REST & Real-time API Reference

All requests must use `application/json` unless uploading multipart files. Authenticated routes require an `Authorization: Bearer <access_token>` header.

Base prefix: `/api/v1` (live production host: `https://safelink-api-zuiu.onrender.com`).

---

## 1. System Health

### `GET /api/v1/health`
Returns service status, active verification modes, and configured email channel flags (`brevo_https`, `email_webhook`, `resend`, `smtp`).

---

## 2. Authentication & Session Endpoints

### `POST /api/v1/auth/register`
Register a new user account (`woman` or `volunteer`), enforcing minimum age (`18+`) and Argon2id password hashing.
- **Request Body**:
  ```json
  {
    "phone": "+919876543210",
    "email": "priya.sharma@example.com",
    "password": "StrongPassword123#",
    "role": "woman",
    "full_legal_name": "Priya Sharma",
    "gender": "female",
    "date_of_birth": "1998-05-14",
    "address_line1": "Flat 402, Lotus Heights",
    "address_line2": "MG Road",
    "city": "Bengaluru",
    "state": "Karnataka",
    "pin_code": "560001",
    "accepted_terms": true
  }
  ```
- **Response**: `201 Created` (`user_id`, `status: "pending"`, `phone_verification_required`, `email_verification_required`, `message`)

### `POST /api/v1/auth/otp/send`
Send a 6-digit OTP to mobile (`channel: "phone"`) or email (`channel: "email"`).
- Email OTP dispatches via **Brevo HTTPS**, **`EMAIL_WEBHOOK_URL`** (e.g. Google Apps Script), **Resend**, or **SMTP**, returning `503` in non-test environments if all email channels fail.
- Mobile OTP dispatches via **Twilio** or **Fast2SMS**, falls back to **WhatsApp**, and logs `[MOBILE OTP - RENDER LOG]` to server logs (`delivery_channel: "sms_log"`) when SMS/WhatsApp providers are unconfigured.
- **Request Body**:
  ```json
  {
    "destination": "priya.sharma@example.com",
    "channel": "email",
    "purpose": "registration_verification"
  }
  ```
- **Response**: `200 OK`
  ```json
  {
    "status": "success",
    "message": "A 6-digit verification code has been dispatched via Email.",
    "expires_in_seconds": 300,
    "resend_cooldown_seconds": 60,
    "delivery_channel": "email",
    "demo_otp": null
  }
  ```

### `POST /api/v1/auth/otp/verify`
Verify submitted 6-digit OTP (`destination`, `otp_code`, `purpose`).

### `POST /api/v1/auth/login`
Authenticate via Phone or Email + Password (or `otp_code`).
- **Response**: `200 OK`
  ```json
  {
    "access_token": "eyJhbGciOi...",
    "refresh_token": "d7a8b8c1...",
    "token_type": "bearer",
    "expires_in": 86400,
    "user": {
      "id": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
      "phone": "+919876543210",
      "email": "priya.sharma@example.com",
      "role": "woman",
      "status": "verified"
    }
  }
  ```

### Session & Password Recovery
- `POST /api/v1/auth/refresh` — Rotate refresh token (with theft/reuse detection).
- `POST /api/v1/auth/logout` / `POST /api/v1/auth/logout-all` — Revoke current or all sessions.
- `GET /api/v1/auth/sessions` / `DELETE /api/v1/auth/sessions/{session_id}` — List or revoke device sessions.
- `POST /api/v1/auth/password/reset-request` / `POST /api/v1/auth/password/reset-confirm` — OTP-based password reset.

---

## 3. Emergency Contacts (Max 3 per Account)

- `GET /api/v1/contacts` — List saved trusted contacts (`name`, `relationship`, `phone`, `email`, `preferred_channels`, `priority_order`).
- `POST /api/v1/contacts` — Add emergency contact (max 3 enforced on server; optional `email` enables automatic SOS email alerts).
- `PATCH /api/v1/contacts/{contact_id}` — Update contact details, email address, or preferred channels.
- `DELETE /api/v1/contacts/{contact_id}` — Remove emergency contact.

---

## 4. Emergency SOS Endpoints

### `POST /api/v1/sos/start`
Atomically initiate an emergency incident (`woman` role only), generate a 256-bit tracking link, concurrently dispatch Email/SMS/WhatsApp alerts across saved emergency contacts, and scan nearby verified volunteers.
- **Request Body**:
  ```json
  {
    "latitude": 12.9716,
    "longitude": 77.5946,
    "accuracy_meters": 12.5,
    "address_hint": "Near Cubbon Park Metro Station, Bengaluru"
  }
  ```
- **Response**: `201 Created`
  ```json
  {
    "incident_id": "c71e2e12-d278-4ea8-b711-d142d72f1025",
    "status": "active",
    "started_at": "2026-12-06T17:15:00Z",
    "tracking_token": "a8f3b20c1e8d4a7b...",
    "tracking_url": "https://hersafelink.vercel.app/t/a8f3b20c1e8d4a7b...",
    "contacts_notified_count": 2,
    "volunteers_notified_count": 4,
    "expires_at": "2026-12-06T23:15:00Z",
    "woman_name": "Priya Sharma",
    "situation_text": "Near Cubbon Park Metro Station, Bengaluru",
    "emergency_contacts": [
      {
        "name": "Kavita Sharma",
        "phone": "+919888800099",
        "email": "kavita@example.com",
        "relationship": "Mother",
        "sms_status": "failed",
        "whatsapp_status": "unconfigured",
        "email_status": "delivered",
        "email_error": null
      }
    ]
  }
  ```

### Additional SOS Lifecycle Routes
- `GET /api/v1/sos/active` — Retrieve currently active incident for the signed-in woman.
- `POST /api/v1/sos/location` — Stream continuous GPS breadcrumbs (`incident_id`, `latitude`, `longitude`, `accuracy_meters`, optional `battery_level`).
- `POST /api/v1/sos/cancel` — End active incident and immediately revoke live tracking tokens.
- `GET /api/v1/sos/{incident_id}/status` — Live incident telemetry & active responder count.
- `GET /api/v1/sos/{incident_id}/responders` — Responder acceptance & arrival progress.

---

## 5. Public Ephemeral Live Tracking

### `GET /api/v1/tracking/{token}`
Accessible by trusted emergency contacts opening shared email/WhatsApp/SMS tracking links (also rendered cleanly at `/t/{token}` on the Web Portal & API).
- **Headers**: `X-Robots-Tag: noindex, nofollow, noarchive` and `Cache-Control: no-store, no-cache, must-revalidate`.
- **Response (Active)**:
  ```json
  {
    "active": true,
    "incident_id": "c71e2e12-d278-4ea8-b711-d142d72f1025",
    "woman_name_initial": "Priya S.",
    "last_latitude": 12.9721,
    "last_longitude": 77.5951,
    "accuracy_meters": 7.5,
    "updated_at": "2026-12-06T17:18:22Z",
    "message": "Emergency SOS active. Emergency contacts notified and volunteer responders coordinating.",
    "active_responders_count": 1
  }
  ```
- **Response (Cancelled or Expired)**:
  ```json
  {
    "active": false,
    "message": "This emergency tracking link has ended or expired. The user has cancelled the alert or reached safety."
  }
  ```

---

## 6. Volunteer, Verification, Account & Moderation Endpoints

- **Volunteer (`volunteer` role)**:
  - `GET /api/v1/volunteer/me`
  - `POST /api/v1/volunteer/availability` (`{"is_available": true}`)
  - `POST /api/v1/volunteer/location` (`latitude`, `longitude`, `accuracy_meters`)
  - `GET /api/v1/volunteer/incidents` (zero victim PII before acceptance)
  - `POST /api/v1/volunteer/incidents/{incident_id}/accept`
  - `POST /api/v1/volunteer/incidents/{incident_id}/decline`
  - `PATCH /api/v1/volunteer/incidents/{incident_id}/status` (`accepted`, `on_the_way`, `reached_location`, `assistance_completed`, `unable_to_assist`)
  - `GET /api/v1/volunteer/incidents/{incident_id}/details` (restricted to assigned volunteer)
- **Verification**:
  - `POST /api/v1/verification/initiate` / `POST /api/v1/verification/submit`
  - `POST /api/v1/verification/liveness/challenge` / `POST /api/v1/verification/liveness/verify`
- **User Account & DPDP Compliance**:
  - `GET /api/v1/users/me` / `PATCH /api/v1/users/me` / `POST /api/v1/users/me/photo`
  - `POST /api/v1/users/me/change-phone` / `POST /api/v1/users/me/change-email`
  - `GET /api/v1/users/me/export` (portable JSON data export)
  - `DELETE /api/v1/users/me` (DPDP permanent PII shredding & account anonymization)
- **Abuse Reporting**:
  - `POST /api/v1/reports` / `GET /api/v1/reports` / `PATCH /api/v1/reports/{report_id}` (admin moderation)

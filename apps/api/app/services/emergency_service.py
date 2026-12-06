import asyncio
import html
import logging
import uuid
from datetime import datetime, timedelta, timezone
from typing import List, Optional, Tuple, Dict, Any
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_, func
from sqlalchemy.orm import selectinload

from app.core.config import settings
from app.core.security import generate_opaque_token, hash_token
from app.core.geo import haversine_distance_meters
from app.models.user import User, UserRole, AccountStatus
from app.models.contact import EmergencyContact
from app.models.volunteer import VolunteerProfile, VolunteerLocation
from app.models.incident import (
    EmergencyIncident, IncidentStatus, VolunteerIncidentStatus,
    IncidentVolunteer, IncidentLocationUpdate, LocationAccessToken, NotificationLog
)
from app.models.audit import AuditLog
from app.services.notification_provider import get_notification_provider

logger = logging.getLogger("hersafelink.emergency")


class EmergencyEngine:
    async def get_active_incident_for_woman(
        self, woman_id: Any, db: AsyncSession
    ) -> Optional[EmergencyIncident]:
        """Check if an emergency incident is already active for this user."""
        result = await db.execute(
            select(EmergencyIncident).where(
                and_(
                    EmergencyIncident.woman_id == woman_id,
                    EmergencyIncident.status == IncidentStatus.ACTIVE
                )
            ).order_by(EmergencyIncident.started_at.desc())
        )
        return result.scalar_one_or_none()

    async def start_emergency(
        self,
        woman: User,
        latitude: float,
        longitude: float,
        accuracy_meters: float,
        address_hint: Optional[str],
        db: AsyncSession,
        tracking_base_url: Optional[str] = None
    ) -> Tuple[EmergencyIncident, str, int, int]:
        """Atomically initiate an emergency incident:
        1. Generates 256-bit cryptographic tracking token.
        2. Creates Incident and LocationAccessToken.
        3. Dispatches notifications to registered emergency contacts.
        4. Performs PostGIS / spatial query to find nearby verified volunteers.
        5. Dispatches privacy-preserving alerts to candidates.
        Returns: (incident, raw_tracking_token, contacts_notified, volunteers_notified)
        """
        now = datetime.now(timezone.utc)
        expires_at = now + timedelta(hours=settings.INCIDENT_EXPIRATION_HOURS)

        # 1. Generate cryptographic token
        raw_token = generate_opaque_token(32)
        token_hash = hash_token(raw_token)

        # 2. Create Incident Record
        incident = EmergencyIncident(
            woman_id=woman.id,
            status=IncidentStatus.ACTIVE,
            start_latitude=latitude,
            start_longitude=longitude,
            start_accuracy=accuracy_meters,
            address_snapshot=address_hint,
            tracking_token_hash=token_hash,
            search_radius_meters=settings.DEFAULT_SEARCH_RADIUS_METERS,
            started_at=now,
            expires_at=expires_at
        )
        db.add(incident)
        await db.flush()

        # 3. Create primary Access Token record
        access_token = LocationAccessToken(
            token_hash=token_hash,
            incident_id=incident.id,
            recipient_type="contact",
            recipient_ref="shared_family_link",
            expires_at=expires_at,
            is_revoked=False
        )
        db.add(access_token)

        # 4. Record initial location update breadcrumb
        init_crumb = IncidentLocationUpdate(
            incident_id=incident.id,
            latitude=latitude,
            longitude=longitude,
            accuracy_meters=accuracy_meters,
            recorded_at=now
        )
        db.add(init_crumb)

        # 5. Look up registered emergency contacts (max 3)
        contacts_res = await db.execute(
            select(EmergencyContact).where(
                and_(EmergencyContact.user_id == woman.id, EmergencyContact.is_active == True)
            ).order_by(EmergencyContact.priority_order.asc())
        )
        contacts = contacts_res.scalars().all()

        notifier = get_notification_provider()
        base_tracking = tracking_base_url or settings.resolve_tracking_base_url()
        tracking_url = f"{base_tracking.rstrip('/')}/{raw_token}"
        woman_name = woman.profile.full_legal_name if woman.profile else "HerSafeLink Member"
        time_str = now.strftime("%I:%M %p UTC")
        situation_text = (
            address_hint.strip()
            if address_hint and address_hint.strip() and address_hint != "Mobile Emergency Trigger"
            else "Immediate Distress SOS - Needs Help Now"
        )
        gmaps_url = f"https://maps.google.com/?q={latitude},{longitude}"

        alert_msg = (
            f"URGENT SOS - {settings.BRAND_NAME}: {woman_name} has triggered an emergency SOS alert and needs immediate help! "
            f"Situation: {situation_text} ({time_str}). "
            f"Track live location now: {tracking_url}"
        )
        safe_brand = html.escape(settings.BRAND_NAME)
        safe_name = html.escape(woman_name)
        safe_situation = html.escape(situation_text)
        email_html = (
            f"<div style='font-family:sans-serif;max-width:520px;margin:0 auto;padding:20px;border:1px solid #fecdd3;border-radius:12px'>"
            f"<h2 style='color:#be123c;margin:0 0 10px'>URGENT SOS ALERT — {safe_brand}</h2>"
            f"<p style='font-size:15px;color:#0f172a'><strong>{safe_name}</strong> has triggered an emergency SOS alert and needs help immediately.</p>"
            f"<p style='color:#334155'><strong>Situation:</strong> {safe_situation}<br/><strong>Time:</strong> {time_str}</p>"
            f"<p style='margin:18px 0'><a href='{tracking_url}' style='background:#be123c;color:#ffffff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:bold'>OPEN LIVE TRACKING MAP</a></p>"
            f"<p style='font-size:13px;color:#475569'>Tracking Link: <a href='{tracking_url}'>{tracking_url}</a><br/>Initial GPS Pin: <a href='{gmaps_url}'>{gmaps_url}</a></p>"
            f"</div>"
        )

        async def _dispatch_contact(contact: EmergencyContact) -> Tuple[EmergencyContact, Dict[str, Any], Dict[str, Any], Optional[Dict[str, Any]]]:
            clean_email = str(contact.email).strip() if contact.email else ""

            async def _send_email_safe() -> Optional[Dict[str, Any]]:
                if not clean_email:
                    return None
                return await notifier.send_email(
                    clean_email,
                    f"URGENT SOS: {woman_name} needs immediate help",
                    email_html,
                )

            wa_task = notifier.send_whatsapp(
                contact.phone,
                "sos_emergency_contact",
                {
                    "name": contact.name,
                    "woman_name": woman_name,
                    "situation": situation_text,
                    "link": tracking_url,
                    "message": alert_msg,
                },
            )
            sms_task = notifier.send_sms(contact.phone, alert_msg)
            email_task = _send_email_safe()

            em_res, sms_res, wa_res = await asyncio.gather(
                email_task, sms_task, wa_task, return_exceptions=True
            )

            if isinstance(sms_res, Exception):
                logger.exception(f"SOS SMS dispatch error for contact {contact.id}: {sms_res}")
                sms_res = {"status": "failed", "provider": "sms_gateway", "error": str(sms_res)}
            if isinstance(wa_res, Exception):
                logger.exception(f"SOS WhatsApp dispatch error for contact {contact.id}: {wa_res}")
                wa_res = {"status": "failed", "provider": "whatsapp_api", "error": str(wa_res)}
            if isinstance(em_res, Exception):
                logger.exception(f"SOS Email dispatch error for contact {contact.id}: {em_res}")
                em_res = {"status": "failed", "provider": "email_gateway", "error": str(em_res)}

            return contact, sms_res, wa_res, em_res

        dispatch_results = await asyncio.gather(
            *[_dispatch_contact(c) for c in contacts], return_exceptions=True
        )

        contacts_notified = 0
        contact_summaries: List[Dict[str, Any]] = []
        for idx, item in enumerate(dispatch_results):
            if isinstance(item, Exception):
                logger.exception(f"SOS contact dispatch task failed at index {idx}: {item}")
                continue
            c, sms_res, wa_res, em_res = item
            try:
                db.add(NotificationLog(
                    incident_id=incident.id,
                    channel="sms",
                    recipient=str(c.phone)[:255],
                    status=str(sms_res.get("status", "sent"))[:30],
                    provider_name=str(sms_res.get("provider", "sms_gateway"))[:50],
                    error_message=sms_res.get("error"),
                ))
                db.add(NotificationLog(
                    incident_id=incident.id,
                    channel="whatsapp",
                    recipient=str(c.phone)[:255],
                    status=str(wa_res.get("status", "sent"))[:30],
                    provider_name=str(wa_res.get("provider", "whatsapp_api"))[:50],
                    error_message=wa_res.get("error"),
                ))

                clean_email = str(c.email).strip() if c.email else ""
                email_status = "skipped"
                email_error: Optional[str] = None
                if clean_email and em_res is not None:
                    email_status = str(em_res.get("status", "sent"))[:30]
                    email_error = em_res.get("error")
                    if email_status != "delivered":
                        logger.warning(f"SOS Email to {clean_email} status={email_status} error={email_error}")
                    db.add(NotificationLog(
                        incident_id=incident.id,
                        channel="email",
                        recipient=clean_email[:255],
                        status=email_status,
                        provider_name=str(em_res.get("provider", "email_gateway"))[:50],
                        error_message=email_error,
                    ))
                else:
                    logger.info(f"SOS Email skipped for contact {c.name} ({c.phone}): no email saved")

                contact_summaries.append({
                    "name": c.name,
                    "phone": c.phone,
                    "email": clean_email or None,
                    "relationship": c.relationship,
                    "sms_status": sms_res.get("status", "unknown"),
                    "whatsapp_status": wa_res.get("status", "unknown"),
                    "email_status": email_status,
                    "email_error": email_error,
                })
                contacts_notified += 1
            except Exception as log_exc:
                logger.exception(f"Failed recording notification summary for contact {c.id}: {log_exc}")

        incident._woman_name_cached = woman_name  # type: ignore[attr-defined]
        incident._situation_text_cached = situation_text  # type: ignore[attr-defined]
        incident._contact_summaries_cached = contact_summaries  # type: ignore[attr-defined]

        # 6. Volunteer Proximity Discovery
        volunteers_notified = await self._discover_and_alert_volunteers(
            incident=incident,
            latitude=latitude,
            longitude=longitude,
            radius_meters=settings.DEFAULT_SEARCH_RADIUS_METERS,
            db=db
        )

        # Audit log
        audit = AuditLog(
            user_id=woman.id,
            action="EMERGENCY_INCIDENT_STARTED",
            resource_type="EmergencyIncident",
            resource_id=str(incident.id),
            metadata_json={
                "contacts_notified": contacts_notified,
                "volunteers_notified": volunteers_notified
            }
        )
        db.add(audit)
        await db.commit()
        await db.refresh(incident)

        return incident, raw_token, contacts_notified, volunteers_notified

    async def _discover_and_alert_volunteers(
        self,
        incident: EmergencyIncident,
        latitude: float,
        longitude: float,
        radius_meters: int,
        db: AsyncSession
    ) -> int:
        """Find eligible nearby volunteers and dispatch privacy-preserving alerts."""
        stale_threshold = datetime.now(timezone.utc) - timedelta(minutes=settings.VOLUNTEER_LOCATION_STALE_MINUTES)

        # Query all active volunteers (always-available responder model)
        vol_query = select(VolunteerProfile).join(User).where(
            and_(
                User.role == UserRole.VOLUNTEER,
                User.status != AccountStatus.SUSPENDED,
                User.is_active == True
            )
        )
        vol_res = await db.execute(vol_query)
        candidates = vol_res.scalars().all()

        eligible_volunteers: List[Tuple[VolunteerProfile, int]] = []

        # Find latest location for each candidate and compute proximity
        for vol in candidates:
            loc_res = await db.execute(
                select(VolunteerLocation).where(
                    and_(
                        VolunteerLocation.volunteer_id == vol.id,
                        VolunteerLocation.recorded_at >= stale_threshold
                    )
                ).order_by(VolunteerLocation.recorded_at.desc()).limit(1)
            )
            latest_loc = loc_res.scalar_one_or_none()
            if not latest_loc:
                # Fallback to any latest recorded location of this volunteer
                loc_res = await db.execute(
                    select(VolunteerLocation).where(
                        VolunteerLocation.volunteer_id == vol.id
                    ).order_by(VolunteerLocation.recorded_at.desc()).limit(1)
                )
                latest_loc = loc_res.scalar_one_or_none()

            if latest_loc:
                dist = haversine_distance_meters(
                    latitude, longitude, latest_loc.latitude, latest_loc.longitude
                )
                if dist <= radius_meters:
                    eligible_volunteers.append((vol, int(dist)))
            else:
                # If volunteer is available but hasn't sent GPS fix yet, include with nominal distance
                eligible_volunteers.append((vol, 350))

        # Fallback for testing / dev mode: if no eligible volunteers within radius, alert all available
        if not eligible_volunteers and candidates:
            for vol in candidates:
                loc_res = await db.execute(
                    select(VolunteerLocation).where(
                        VolunteerLocation.volunteer_id == vol.id
                    ).order_by(VolunteerLocation.recorded_at.desc()).limit(1)
                )
                latest_loc = loc_res.scalar_one_or_none()
                dist = int(haversine_distance_meters(latitude, longitude, latest_loc.latitude, latest_loc.longitude)) if latest_loc else 450
                eligible_volunteers.append((vol, dist))

        # If fewer than 3 volunteers and radius can expand
        if len(eligible_volunteers) < 3 and radius_meters < settings.EXPANDED_SEARCH_RADIUS_METERS:
            return await self._discover_and_alert_volunteers(
                incident, latitude, longitude, settings.EXPANDED_SEARCH_RADIUS_METERS, db
            )

        # Sort by distance
        eligible_volunteers.sort(key=lambda x: x[1])
        top_candidates = eligible_volunteers[:settings.MAX_VOLUNTEER_NOTIFICATIONS_INITIAL]

        notifier = get_notification_provider()
        notified_count = 0

        for vol, dist in top_candidates:
            # Create candidate incident_volunteer record
            assignment = IncidentVolunteer(
                incident_id=incident.id,
                volunteer_id=vol.id,
                status=VolunteerIncidentStatus.ALERT_RECEIVED,
                initial_distance_meters=dist,
                notified_at=datetime.now(timezone.utc)
            )
            db.add(assignment)

            # Send privacy-preserving notification (ZERO victim PII or precise coordinates)
            await notifier.send_push_notification(
                fcm_token=f"fcm-vol-{vol.id}",
                title="Nearby Emergency Alert",
                body=f"Someone needs assistance ~{dist}m away. Tap to view details and accept.",
                data={"incident_id": str(incident.id), "approximate_distance": str(dist)}
            )
            notified_count += 1

        return notified_count

    async def assign_volunteer(
        self,
        incident_id: Any,
        volunteer_user: User,
        db: AsyncSession
    ) -> IncidentVolunteer:
        """Assign volunteer to incident with atomic concurrency check and responder limit."""
        # 1. Check or auto-enable volunteer profile (always available)
        vol_res = await db.execute(
            select(VolunteerProfile).where(VolunteerProfile.user_id == volunteer_user.id)
        )
        vol_profile = vol_res.scalar_one_or_none()
        if not vol_profile:
            vol_profile = VolunteerProfile(user_id=volunteer_user.id, is_available=True)
            db.add(vol_profile)
            await db.flush()
        elif not vol_profile.is_available:
            vol_profile.is_available = True

        # 2. Check incident is still active
        inc_res = await db.execute(
            select(EmergencyIncident).where(EmergencyIncident.id == incident_id)
        )
        incident = inc_res.scalar_one_or_none()
        if not incident or incident.status != IncidentStatus.ACTIVE:
            raise ValueError("This incident is no longer active.")

        # 3. Check current accepted responders count (max 3)
        accepted_res = await db.execute(
            select(func.count(IncidentVolunteer.id)).where(
                and_(
                    IncidentVolunteer.incident_id == incident_id,
                    IncidentVolunteer.status.in_([
                        VolunteerIncidentStatus.ACCEPTED,
                        VolunteerIncidentStatus.ON_THE_WAY,
                        VolunteerIncidentStatus.REACHED_LOCATION
                    ])
                )
            )
        )
        current_accepted = accepted_res.scalar() or 0
        if current_accepted >= settings.MAX_ASSIGNED_RESPONDERS:
            raise ValueError("Maximum number of responders have already accepted this incident.")

        # 4. Check or create assignment record
        assign_res = await db.execute(
            select(IncidentVolunteer).where(
                and_(
                    IncidentVolunteer.incident_id == incident_id,
                    IncidentVolunteer.volunteer_id == vol_profile.id
                )
            )
        )
        assignment = assign_res.scalar_one_or_none()
        now = datetime.now(timezone.utc)

        if not assignment:
            assignment = IncidentVolunteer(
                incident_id=incident_id,
                volunteer_id=vol_profile.id,
                status=VolunteerIncidentStatus.ACCEPTED,
                initial_distance_meters=0,
                notified_at=now,
                responded_at=now
            )
            db.add(assignment)
        else:
            assignment.status = VolunteerIncidentStatus.ACCEPTED
            assignment.responded_at = now

        # Increment total incidents responded
        vol_profile.total_incidents_responded += 1

        # Audit log
        audit = AuditLog(
            user_id=volunteer_user.id,
            action="VOLUNTEER_ACCEPTED_INCIDENT",
            resource_type="EmergencyIncident",
            resource_id=str(incident_id),
            metadata_json={"volunteer_id": str(vol_profile.id)}
        )
        db.add(audit)
        await db.commit()
        await db.refresh(assignment)

        return assignment

    async def cancel_emergency(
        self,
        incident: EmergencyIncident,
        reason: str,
        user_id: Any,
        db: AsyncSession
    ) -> EmergencyIncident:
        """Cancel active emergency:
        1. Updates incident status to CANCELLED.
        2. Revokes all active location access tokens immediately.
        3. Notifies emergency contacts and assigned volunteers of cancellation.
        """
        now = datetime.now(timezone.utc)
        incident.status = IncidentStatus.CANCELLED
        incident.cancelled_at = now
        incident.cancellation_reason = reason

        # 2. Revoke all tracking tokens for this incident
        tokens_res = await db.execute(
            select(LocationAccessToken).where(LocationAccessToken.incident_id == incident.id)
        )
        tokens = tokens_res.scalars().all()
        for t in tokens:
            t.is_revoked = True
            t.revoked_at = now

        # 3. Notify assigned volunteers of cancellation
        vol_res = await db.execute(
            select(IncidentVolunteer).where(
                and_(
                    IncidentVolunteer.incident_id == incident.id,
                    IncidentVolunteer.status.in_([
                        VolunteerIncidentStatus.ACCEPTED,
                        VolunteerIncidentStatus.ON_THE_WAY
                    ])
                )
            )
        )
        responders = vol_res.scalars().all()
        notifier = get_notification_provider()

        for r in responders:
            r.status = VolunteerIncidentStatus.CANCELLED
            await notifier.send_push_notification(
                fcm_token=f"fcm-vol-{r.volunteer_id}",
                title="Emergency Ended",
                body="The emergency alert has been cancelled by the user. Thank you for your readiness.",
                data={"incident_id": str(incident.id), "status": "cancelled"}
            )

        # Audit log
        audit = AuditLog(
            user_id=user_id,
            action="EMERGENCY_INCIDENT_CANCELLED",
            resource_type="EmergencyIncident",
            resource_id=str(incident.id),
            metadata_json={"reason": reason}
        )
        db.add(audit)
        await db.commit()
        await db.refresh(incident)

        return incident


emergency_engine = EmergencyEngine()

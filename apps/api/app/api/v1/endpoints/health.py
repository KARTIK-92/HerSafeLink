from fastapi import APIRouter
from app.core.config import settings

router = APIRouter(tags=["Health"])


@router.get("/health")
async def health_check():
    """System health check endpoint."""
    return {
        "status": "healthy",
        "service": settings.APP_NAME,
        "brand": settings.BRAND_NAME,
        "environment": settings.ENVIRONMENT,
        "debug": settings.DEBUG,
        "minimum_registration_age": settings.MINIMUM_REGISTRATION_AGE,
        "verification_provider": settings.VERIFICATION_PROVIDER,
        "liveness_provider": settings.LIVENESS_PROVIDER,
        "email_channels": {
            "brevo_https": bool(settings.BREVO_API_KEY),
            "email_webhook": bool(settings.EMAIL_WEBHOOK_URL),
            "resend": bool(settings.RESEND_API_KEY),
            "smtp": bool(settings.SMTP_HOST and settings.SMTP_USER and settings.SMTP_PASSWORD),
        },
        "version": "1.0.0"
    }

import os
import logging
import aiosmtplib
from email.message import EmailMessage
from dotenv import load_dotenv

load_dotenv()

logger = logging.getLogger(__name__)

SMTP_HOST = os.getenv("SMTP_HOST")
SMTP_PORT = int(os.getenv("SMTP_PORT", 587))
SMTP_USER = os.getenv("SMTP_USER")
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD")


async def envoyer_email_smtp(destinataire: str, sujet: str, corps: str) -> bool:
    """Envoie un vrai email via Gmail SMTP. Renvoie True si succès, False sinon."""
    message = EmailMessage()
    message["From"] = SMTP_USER
    message["To"] = destinataire
    message["Subject"] = sujet or "(sans sujet)"
    message.set_content(corps)

    try:
        await aiosmtplib.send(
            message,
            hostname=SMTP_HOST,
            port=SMTP_PORT,
            username=SMTP_USER,
            password=SMTP_PASSWORD,
            start_tls=True,
        )
        logger.info(f"✅ Email envoyé avec succès à {destinataire}")
        return True
    except Exception as e:
        logger.error(f"❌ Erreur envoi SMTP: {e}")
        return False
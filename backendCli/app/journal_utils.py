from sqlalchemy.ext.asyncio import AsyncSession
from app.models import Journal
import logging

logger = logging.getLogger(__name__)


async def enregistrer_action(db: AsyncSession, action: str):
    try:
        journal = Journal(action=action)
        db.add(journal)
        await db.flush()
    except Exception as e:
        logger.error(f"❌ Erreur enregistrement journal: {e}")
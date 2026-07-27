from sqlalchemy.ext.asyncio import AsyncSession
from app.models import Journal


async def enregistrer_action(db: AsyncSession, action: str):
    """Enregistre une action dans les journaux, sans faire échouer la requête si ça plante."""
    try:
        journal = Journal(action=action)
        db.add(journal)
        await db.flush()
    except Exception:
        pass
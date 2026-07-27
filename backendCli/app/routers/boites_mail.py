from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.database import get_db
from app.models import BoiteMail, Utilisateur
from app.schemas import BoiteMailOut
from app.auth import get_utilisateur_courant

router = APIRouter(prefix="/boites-mail", tags=["Boîte mail"])


@router.get("/ma-boite", response_model=BoiteMailOut)
async def get_ma_boite_mail(
    db: AsyncSession = Depends(get_db),
    current_user: Utilisateur = Depends(get_utilisateur_courant),
):
    resultat = await db.execute(
        select(BoiteMail).where(BoiteMail.utilisateur_id == current_user.id)
    )
    boite = resultat.scalar_one_or_none()

    if not boite:
        raise HTTPException(status_code=404, detail="Boîte mail non trouvée")

    return boite
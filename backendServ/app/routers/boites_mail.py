from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List
from app.journal_utils import enregistrer_action
from app.database import get_db
from app.models import BoiteMail, Utilisateur
from app.schemas import BoiteMailOut, BoiteMailUpdate
from app.auth import get_utilisateur_courant

router = APIRouter(prefix="/boites-mail", tags=["Boîtes mail"])


@router.get("/ma-boite", response_model=BoiteMailOut)
async def get_ma_boite_mail(
    db: AsyncSession = Depends(get_db),
    current_user: Utilisateur = Depends(get_utilisateur_courant),
):
    """Récupère la boîte mail de l'utilisateur connecté"""
    resultat = await db.execute(
        select(BoiteMail, Utilisateur)
        .join(Utilisateur, BoiteMail.utilisateur_id == Utilisateur.id)
        .where(BoiteMail.utilisateur_id == current_user.id)
    )
    ligne = resultat.first()
    
    if not ligne:
        raise HTTPException(status_code=404, detail="Boîte mail non trouvée")

    boite, utilisateur = ligne
    return BoiteMailOut(
        id=boite.id,
        utilisateur_id=boite.utilisateur_id,
        nom_utilisateur=utilisateur.nom,
        email_utilisateur=utilisateur.email,
        quota_octets=boite.quota_octets,
        utilise_octets=boite.utilise_octets,
        date_creation=boite.date_creation,
    )


@router.get("", response_model=List[BoiteMailOut])
async def liste_boites_mail(
    db: AsyncSession = Depends(get_db),
    current_user: Utilisateur = Depends(get_utilisateur_courant),
):
    resultats = await db.execute(
        select(BoiteMail, Utilisateur)
        .join(Utilisateur, BoiteMail.utilisateur_id == Utilisateur.id)
        .order_by(BoiteMail.id)
    )
    lignes = resultats.all()

    return [
        BoiteMailOut(
            id=boite.id,
            utilisateur_id=boite.utilisateur_id,
            nom_utilisateur=utilisateur.nom,
            email_utilisateur=utilisateur.email,
            quota_octets=boite.quota_octets,
            utilise_octets=boite.utilise_octets,
            date_creation=boite.date_creation,
        )
        for boite, utilisateur in lignes
    ]


@router.get("/{boite_id}", response_model=BoiteMailOut)
async def get_boite_mail(
    boite_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: Utilisateur = Depends(get_utilisateur_courant),
):
    resultat = await db.execute(
        select(BoiteMail, Utilisateur)
        .join(Utilisateur, BoiteMail.utilisateur_id == Utilisateur.id)
        .where(BoiteMail.id == boite_id)
    )
    ligne = resultat.first()
    if not ligne:
        raise HTTPException(status_code=404, detail="Boîte mail introuvable")

    boite, utilisateur = ligne
    return BoiteMailOut(
        id=boite.id,
        utilisateur_id=boite.utilisateur_id,
        nom_utilisateur=utilisateur.nom,
        email_utilisateur=utilisateur.email,
        quota_octets=boite.quota_octets,
        utilise_octets=boite.utilise_octets,
        date_creation=boite.date_creation,
    )


@router.put("/{boite_id}", response_model=BoiteMailOut)
async def modifier_quota(
    boite_id: int,
    payload: BoiteMailUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: Utilisateur = Depends(get_utilisateur_courant),
):
    boite = await db.get(BoiteMail, boite_id)
    if not boite:
        raise HTTPException(status_code=404, detail="Boîte mail introuvable")

    if payload.quota_octets is not None:
        boite.quota_octets = payload.quota_octets
        await enregistrer_action(db, f"Quota modifié pour la boîte #{boite_id} : {payload.quota_octets} octets")

    await db.commit()
    await db.refresh(boite)

    utilisateur = await db.get(Utilisateur, boite.utilisateur_id)

    return BoiteMailOut(
        id=boite.id,
        utilisateur_id=boite.utilisateur_id,
        nom_utilisateur=utilisateur.nom,
        email_utilisateur=utilisateur.email,
        quota_octets=boite.quota_octets,
        utilise_octets=boite.utilise_octets,
        date_creation=boite.date_creation,
    )


@router.delete("/{boite_id}", status_code=204)
async def supprimer_boite_mail(
    boite_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: Utilisateur = Depends(get_utilisateur_courant),
):
    boite = await db.get(BoiteMail, boite_id)
    if not boite:
        raise HTTPException(status_code=404, detail="Boîte mail introuvable")

    await db.delete(boite)
    await db.commit()
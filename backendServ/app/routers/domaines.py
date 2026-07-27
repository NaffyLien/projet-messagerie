from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List
from app.journal_utils import enregistrer_action
from app.database import get_db
from app.models import Domaine, Utilisateur
from app.schemas import DomaineOut, DomaineCreate, DomaineUpdate
from app.auth import get_utilisateur_courant

router = APIRouter(prefix="/domaines", tags=["Domaines"])


@router.get("", response_model=List[DomaineOut])
async def liste_domaines(
    db: AsyncSession = Depends(get_db),
    current_user: Utilisateur = Depends(get_utilisateur_courant),
):
    resultats = await db.execute(select(Domaine).order_by(Domaine.nom))
    return resultats.scalars().all()


@router.post("", response_model=DomaineOut, status_code=201)
async def creer_domaine(
    payload: DomaineCreate,
    db: AsyncSession = Depends(get_db),
    current_user: Utilisateur = Depends(get_utilisateur_courant),
):
    nom_normalise = payload.nom.strip().lower()

    existant = await db.execute(select(Domaine).where(Domaine.nom == nom_normalise))
    if existant.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Ce domaine existe déjà")

    domaine = Domaine(nom=nom_normalise, actif=True)
    db.add(domaine)
    await enregistrer_action(db, f"Domaine ajouté : {nom_normalise}")
    await db.commit()
    await db.refresh(domaine)
    return domaine


@router.put("/{domaine_id}", response_model=DomaineOut)
async def modifier_domaine(
    domaine_id: int,
    payload: DomaineUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: Utilisateur = Depends(get_utilisateur_courant),
):
    domaine = await db.get(Domaine, domaine_id)
    if not domaine:
        raise HTTPException(status_code=404, detail="Domaine introuvable")

    if payload.actif is not None:
        domaine.actif = payload.actif

    await db.commit()
    await db.refresh(domaine)
    return domaine


@router.delete("/{domaine_id}", status_code=204)
async def supprimer_domaine(
    domaine_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: Utilisateur = Depends(get_utilisateur_courant),
):
    domaine = await db.get(Domaine, domaine_id)
    if not domaine:
        raise HTTPException(status_code=404, detail="Domaine introuvable")

    await enregistrer_action(db, f"Domaine supprimé : {domaine.nom}")
    await db.delete(domaine)
    await db.commit()

@router.get("/actifs/liste", response_model=List[str])
async def liste_domaines_actifs(db: AsyncSession = Depends(get_db)):
    resultats = await db.execute(select(Domaine.nom).where(Domaine.actif == True))
    return [nom for nom in resultats.scalars().all()]
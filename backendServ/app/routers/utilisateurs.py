from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, delete
from passlib.context import CryptContext
from typing import List
import logging

from app.database import get_db
from app.models import Utilisateur, BoiteMail, Email
from app.schemas import UtilisateurCreate, UtilisateurUpdate, UtilisateurOut
from app.auth import get_utilisateur_courant

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/utilisateurs", tags=["Utilisateurs"])
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


@router.get("", response_model=List[UtilisateurOut])
async def liste_utilisateurs(
    db: AsyncSession = Depends(get_db),
    current_user: Utilisateur = Depends(get_utilisateur_courant),
):
    """Récupère la liste de tous les utilisateurs"""
    try:
        logger.info("📊 Récupération de la liste des utilisateurs...")
        resultats = await db.execute(select(Utilisateur).order_by(Utilisateur.id))
        utilisateurs = resultats.scalars().all()
        logger.info(f"✅ {len(utilisateurs)} utilisateurs récupérés")
        return utilisateurs
    except Exception as e:
        logger.error(f"❌ Erreur: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/{utilisateur_id}", response_model=UtilisateurOut)
async def get_utilisateur(
    utilisateur_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: Utilisateur = Depends(get_utilisateur_courant),
):
    utilisateur = await db.get(Utilisateur, utilisateur_id)
    if not utilisateur:
        raise HTTPException(status_code=404, detail="Utilisateur introuvable")
    return utilisateur


@router.post("", response_model=UtilisateurOut, status_code=201)
async def creer_utilisateur(
    payload: UtilisateurCreate,
    db: AsyncSession = Depends(get_db),
    current_user: Utilisateur = Depends(get_utilisateur_courant),
):
    try:
        # Vérifier si l'email existe déjà
        existant = await db.execute(
            select(Utilisateur).where(Utilisateur.email == payload.email)
        )
        if existant.scalar_one_or_none():
            raise HTTPException(status_code=400, detail="Cet email est déjà utilisé")

        nouvel_utilisateur = Utilisateur(
            nom=payload.nom,
            email=payload.email,
            mot_de_passe_hash=pwd_context.hash(payload.mot_de_passe),
            est_actif=True,
        )
        db.add(nouvel_utilisateur)
        await db.flush()

        boite = BoiteMail(
            utilisateur_id=nouvel_utilisateur.id,
            quota_octets=1_000_000_000,
            utilise_octets=0,
        )
        db.add(boite)

        await db.commit()
        await db.refresh(nouvel_utilisateur)
        
        logger.info(f"✅ Utilisateur créé: {nouvel_utilisateur.nom}")
        return nouvel_utilisateur
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"❌ Erreur: {str(e)}")
        await db.rollback()
        raise HTTPException(status_code=500, detail=str(e))


@router.put("/{utilisateur_id}", response_model=UtilisateurOut)
async def modifier_utilisateur(
    utilisateur_id: int,
    payload: UtilisateurUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: Utilisateur = Depends(get_utilisateur_courant),
):
    try:
        utilisateur = await db.get(Utilisateur, utilisateur_id)
        if not utilisateur:
            raise HTTPException(status_code=404, detail="Utilisateur introuvable")

        if payload.nom is not None:
            utilisateur.nom = payload.nom
        if payload.email is not None:
            existant = await db.execute(
                select(Utilisateur).where(
                    Utilisateur.email == payload.email,
                    Utilisateur.id != utilisateur_id
                )
            )
            if existant.scalar_one_or_none():
                raise HTTPException(status_code=400, detail="Cet email est déjà utilisé")
            utilisateur.email = payload.email
        if payload.est_actif is not None:
            utilisateur.est_actif = payload.est_actif

        await db.commit()
        await db.refresh(utilisateur)
        
        logger.info(f"✅ Utilisateur modifié: {utilisateur.nom}")
        return utilisateur
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"❌ Erreur: {str(e)}")
        await db.rollback()
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/{utilisateur_id}", status_code=204)
async def supprimer_utilisateur(
    utilisateur_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: Utilisateur = Depends(get_utilisateur_courant),
):
    try:
        logger.info(f"🗑️ Suppression de l'utilisateur ID: {utilisateur_id}")
        
        utilisateur = await db.get(Utilisateur, utilisateur_id)
        if not utilisateur:
            raise HTTPException(status_code=404, detail="Utilisateur introuvable")
        
        # Récupérer la boîte mail
        result = await db.execute(
            select(BoiteMail).where(BoiteMail.utilisateur_id == utilisateur_id)
        )
        boite = result.scalar_one_or_none()
        
        if boite:
            # Supprimer les emails
            await db.execute(
                delete(Email).where(Email.boite_mail_id == boite.id)
            )
            await db.delete(boite)
        
        await db.delete(utilisateur)
        await db.commit()
        
        logger.info(f"✅ Utilisateur {utilisateur_id} supprimé")
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"❌ Erreur: {str(e)}")
        await db.rollback()
        raise HTTPException(status_code=500, detail=str(e))
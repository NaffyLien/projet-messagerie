from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.schemas import LoginRequest, Token, UtilisateurOut, UtilisateurCreate, ProfilUpdate
from app.journal_utils import enregistrer_action
from app.database import get_db
from app.models import Utilisateur, BoiteMail
from app.auth import verifier_mot_de_passe, creer_access_token, get_utilisateur_courant, hash_mot_de_passe

router = APIRouter(prefix="/auth", tags=["Sécurité"])


@router.get("/admin-existe")
async def admin_existe(db: AsyncSession = Depends(get_db)):
    resultat = await db.execute(select(Utilisateur).where(Utilisateur.est_admin == True))
    existe = resultat.scalar_one_or_none() is not None
    return {"existe": existe}


@router.post("/inscription-admin", response_model=UtilisateurOut, status_code=201)
async def inscription_admin(payload: UtilisateurCreate, db: AsyncSession = Depends(get_db)):
    resultat = await db.execute(select(Utilisateur).where(Utilisateur.est_admin == True))
    if resultat.scalar_one_or_none() is not None:
        raise HTTPException(status_code=403, detail="Un compte admin existe déjà")

    existant = await db.execute(select(Utilisateur).where(Utilisateur.email == payload.email))
    if existant.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Cet email est déjà utilisé")

    nouvel_admin = Utilisateur(
        nom=payload.nom,
        email=payload.email,
        mot_de_passe_hash=hash_mot_de_passe(payload.mot_de_passe),
        est_actif=True,
        est_admin=True,
    )
    db.add(nouvel_admin)
    await db.flush()

    boite = BoiteMail(
        utilisateur_id=nouvel_admin.id,
        quota_octets=1_000_000_000,
        utilise_octets=0,
    )
    db.add(boite)

    await db.commit()
    await db.refresh(nouvel_admin)
    return nouvel_admin


@router.post("/login", response_model=Token)
async def login(payload: LoginRequest, db: AsyncSession = Depends(get_db)):
    resultat = await db.execute(select(Utilisateur).where(Utilisateur.email == payload.email))
    utilisateur = resultat.scalar_one_or_none()

    if not utilisateur or not verifier_mot_de_passe(payload.mot_de_passe, utilisateur.mot_de_passe_hash):
        raise HTTPException(status_code=401, detail="Email ou mot de passe incorrect")

    if not utilisateur.est_actif:
        raise HTTPException(status_code=403, detail="Compte désactivé")

    if not utilisateur.est_admin:
        raise HTTPException(status_code=403, detail="Accès réservé aux administrateurs")

    access_token = creer_access_token(data={"sub": str(utilisateur.id)})

    await enregistrer_action(db, f"Connexion admin : {utilisateur.email}")
    await db.commit()

    return Token(
        access_token=access_token,
        token_type="bearer",
        utilisateur=utilisateur,
    )


@router.get("/moi", response_model=UtilisateurOut)
async def get_profil_courant(utilisateur_courant: Utilisateur = Depends(get_utilisateur_courant)):
    return utilisateur_courant

@router.put("/moi", response_model=UtilisateurOut)
async def modifier_mon_profil(
    payload: ProfilUpdate,
    db: AsyncSession = Depends(get_db),
    utilisateur_courant: Utilisateur = Depends(get_utilisateur_courant),
):
    if payload.email is not None and payload.email != utilisateur_courant.email:
        existant = await db.execute(select(Utilisateur).where(Utilisateur.email == payload.email))
        if existant.scalar_one_or_none():
            raise HTTPException(status_code=400, detail="Cet email est déjà utilisé")
        utilisateur_courant.email = payload.email

    if payload.nom is not None:
        utilisateur_courant.nom = payload.nom

    if payload.mot_de_passe is not None:
        utilisateur_courant.mot_de_passe_hash = hash_mot_de_passe(payload.mot_de_passe)

    await db.commit()
    await db.refresh(utilisateur_courant)
    return utilisateur_courant


@router.delete("/moi", status_code=204)
async def supprimer_mon_compte(
    db: AsyncSession = Depends(get_db),
    utilisateur_courant: Utilisateur = Depends(get_utilisateur_courant),
):
    await db.delete(utilisateur_courant)
    await db.commit()
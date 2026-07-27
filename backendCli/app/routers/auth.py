from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.journal_utils import enregistrer_action
from app.database import get_db
from app.models import Utilisateur, BoiteMail, Domaine
from app.schemas import LoginRequest, Token, UtilisateurOut, UtilisateurCreate
from app.auth import verifier_mot_de_passe, creer_access_token, get_utilisateur_courant, hash_mot_de_passe

router = APIRouter(prefix="/auth", tags=["Authentification"])


@router.post("/login", response_model=Token)
async def login(payload: LoginRequest, db: AsyncSession = Depends(get_db)):
    resultat = await db.execute(select(Utilisateur).where(Utilisateur.email == payload.email))
    utilisateur = resultat.scalar_one_or_none()

    if not utilisateur or not verifier_mot_de_passe(payload.mot_de_passe, utilisateur.mot_de_passe_hash):
        raise HTTPException(status_code=401, detail="Email ou mot de passe incorrect")

    if not utilisateur.est_actif:
        raise HTTPException(status_code=403, detail="Compte désactivé")

    access_token = creer_access_token(data={"sub": str(utilisateur.id)})
    return Token(access_token=access_token, token_type="bearer", utilisateur=utilisateur)


@router.post("/inscription", response_model=UtilisateurOut, status_code=201)
async def inscription(payload: UtilisateurCreate, db: AsyncSession = Depends(get_db)):
    resultat_domaines = await db.execute(select(Domaine).where(Domaine.actif == True))
    domaines_actifs = [d.nom for d in resultat_domaines.scalars().all()]

    if domaines_actifs:
        domaine_email = payload.email.split("@")[-1].lower()
        if domaine_email not in domaines_actifs:
            raise HTTPException(
                status_code=400,
                detail=f"Seuls les emails des domaines autorisés peuvent s'inscrire ({', '.join(domaines_actifs)})",
            )

    existant = await db.execute(select(Utilisateur).where(Utilisateur.email == payload.email))
    if existant.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Cet email est déjà utilisé")

    nouvel_utilisateur = Utilisateur(
        nom=payload.nom,
        email=payload.email,
        mot_de_passe_hash=hash_mot_de_passe(payload.mot_de_passe),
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

    await enregistrer_action(db, f"Nouvelle inscription : {nouvel_utilisateur.email}")
    await db.commit()
    await db.refresh(nouvel_utilisateur)
    return nouvel_utilisateur

    
@router.post("/login", response_model=Token)
async def login(payload: LoginRequest, db: AsyncSession = Depends(get_db)):
    resultat = await db.execute(select(Utilisateur).where(Utilisateur.email == payload.email))
    utilisateur = resultat.scalar_one_or_none()

    if not utilisateur or not verifier_mot_de_passe(payload.mot_de_passe, utilisateur.mot_de_passe_hash):
        raise HTTPException(status_code=401, detail="Email ou mot de passe incorrect")

    if not utilisateur.est_actif:
        raise HTTPException(status_code=403, detail="Compte désactivé")

    access_token = creer_access_token(data={"sub": str(utilisateur.id)})

    await enregistrer_action(db, f"Connexion utilisateur : {utilisateur.email}")
    await db.commit()

    return Token(access_token=access_token, token_type="bearer", utilisateur=utilisateur)

@router.get("/moi", response_model=UtilisateurOut)
async def get_profil_courant(utilisateur_courant: Utilisateur = Depends(get_utilisateur_courant)):
    return utilisateur_courant
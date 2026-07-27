from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, or_
from typing import List, Optional
from datetime import datetime, timezone
from app.smtp_utils import envoyer_email_smtp
from app.journal_utils import enregistrer_action
from app.database import get_db
from app.models import Email, BoiteMail, Utilisateur
from app.schemas import EmailOut, EmailCreate, BrouillonCreate, BrouillonUpdate
from app.auth import get_utilisateur_courant

router = APIRouter(prefix="/emails", tags=["E-mails"])


async def get_boite_mail_utilisateur(db: AsyncSession, utilisateur_id: int) -> BoiteMail:
    resultat = await db.execute(
        select(BoiteMail).where(BoiteMail.utilisateur_id == utilisateur_id)
    )
    boite = resultat.scalar_one_or_none()
    if not boite:
        raise HTTPException(status_code=404, detail="Boîte mail introuvable")
    return boite


@router.get("", response_model=List[EmailOut])
async def liste_emails(
    db: AsyncSession = Depends(get_db),
    current_user: Utilisateur = Depends(get_utilisateur_courant),
    type_email: Optional[str] = Query(None, description="'recu' ou 'envoye'"),
    recherche: Optional[str] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, le=200),
):
    boite = await get_boite_mail_utilisateur(db, current_user.id)

    requete = select(Email).where(Email.boite_mail_id == boite.id)

    if type_email:
        requete = requete.where(Email.type_email == type_email)

    if recherche:
        motif = f"%{recherche}%"
        requete = requete.where(
            or_(
                Email.sujet.like(motif),
                Email.expediteur.like(motif),
                Email.destinataire.like(motif),
            )
        )

    requete = requete.order_by(Email.date_envoi.desc()).offset(skip).limit(limit)

    resultats = await db.execute(requete)
    return resultats.scalars().all()


@router.get("/{email_id}", response_model=EmailOut)
async def get_email(
    email_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: Utilisateur = Depends(get_utilisateur_courant),
):
    boite = await get_boite_mail_utilisateur(db, current_user.id)

    email = await db.get(Email, email_id)
    if not email or email.boite_mail_id != boite.id:
        raise HTTPException(status_code=404, detail="Email introuvable")

    return email


@router.get("/{email_id}/conversation", response_model=List[EmailOut])
async def get_conversation(
    email_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: Utilisateur = Depends(get_utilisateur_courant),
):
    boite = await get_boite_mail_utilisateur(db, current_user.id)

    email_actuel = await db.get(Email, email_id)
    if not email_actuel or email_actuel.boite_mail_id != boite.id:
        raise HTTPException(status_code=404, detail="Email introuvable")

    racine = email_actuel
    while racine.email_parent_id is not None:
        parent = await db.get(Email, racine.email_parent_id)
        if not parent:
            break
        racine = parent

    resultat = await db.execute(
        select(Email)
        .where(Email.boite_mail_id == boite.id)
        .where(
            or_(
                Email.id == racine.id,
                Email.email_parent_id == racine.id,
            )
        )
        .order_by(Email.date_envoi.asc())
    )
    return resultat.scalars().all()


@router.post("", response_model=EmailOut, status_code=201)
async def envoyer_email(
    payload: EmailCreate,
    db: AsyncSession = Depends(get_db),
    current_user: Utilisateur = Depends(get_utilisateur_courant),
):
    boite_expediteur = await get_boite_mail_utilisateur(db, current_user.id)
    taille = len(payload.corps.encode("utf-8"))

    email_envoye = Email(
        boite_mail_id=boite_expediteur.id,
        expediteur=current_user.email,
        destinataire=payload.destinataire,
        sujet=payload.sujet,
        corps=payload.corps,
        taille_octets=taille,
        type_email="envoye",
        email_parent_id=payload.email_parent_id,
    )
    db.add(email_envoye)

    resultat = await db.execute(
        select(Utilisateur).where(Utilisateur.email == payload.destinataire)
    )
    destinataire_utilisateur = resultat.scalar_one_or_none()

    if destinataire_utilisateur:
        boite_destinataire = await get_boite_mail_utilisateur(db, destinataire_utilisateur.id)
        email_recu = Email(
            boite_mail_id=boite_destinataire.id,
            expediteur=current_user.email,
            destinataire=payload.destinataire,
            sujet=payload.sujet,
            corps=payload.corps,
            taille_octets=taille,
            type_email="recu",
            email_parent_id=payload.email_parent_id,
        )
        db.add(email_recu)
        boite_destinataire.utilise_octets += taille

    boite_expediteur.utilise_octets += taille

    await enregistrer_action(db, f"Email envoyé de {current_user.email} à {payload.destinataire}")
    await db.commit()
    await db.refresh(email_envoye)

    await envoyer_email_smtp(payload.destinataire, payload.sujet, payload.corps)

    return email_envoye


@router.delete("/{email_id}", status_code=204)
async def supprimer_email(
    email_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: Utilisateur = Depends(get_utilisateur_courant),
):
    boite = await get_boite_mail_utilisateur(db, current_user.id)

    email = await db.get(Email, email_id)
    if not email or email.boite_mail_id != boite.id:
        raise HTTPException(status_code=404, detail="Email introuvable")

    if email.type_email == "corbeille":
        await enregistrer_action(db, f"Email supprimé définitivement par {current_user.email}")
        await db.delete(email)
    else:
        email.type_email_origine = email.type_email
        email.type_email = "corbeille"
        await enregistrer_action(db, f"Email déplacé vers la corbeille par {current_user.email}")

    await db.commit()


@router.post("/{email_id}/restaurer", response_model=EmailOut)
async def restaurer_email(
    email_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: Utilisateur = Depends(get_utilisateur_courant),
):
    boite = await get_boite_mail_utilisateur(db, current_user.id)

    email = await db.get(Email, email_id)
    if not email or email.boite_mail_id != boite.id or email.type_email != "corbeille":
        raise HTTPException(status_code=404, detail="Email introuvable dans la corbeille")

    email.type_email = email.type_email_origine or "recu"
    email.type_email_origine = None

    await db.commit()
    await db.refresh(email)
    return email


@router.post("/brouillons", response_model=EmailOut, status_code=201)
async def creer_brouillon(
    payload: BrouillonCreate,
    db: AsyncSession = Depends(get_db),
    current_user: Utilisateur = Depends(get_utilisateur_courant),
):
    boite = await get_boite_mail_utilisateur(db, current_user.id)
    corps = payload.corps or ""
    taille = len(corps.encode("utf-8"))

    brouillon = Email(
        boite_mail_id=boite.id,
        expediteur=current_user.email,
        destinataire=payload.destinataire or "",
        sujet=payload.sujet,
        corps=corps,
        taille_octets=taille,
        type_email="brouillon",
    )
    db.add(brouillon)
    boite.utilise_octets += taille

    await db.commit()
    await db.refresh(brouillon)
    return brouillon


@router.put("/brouillons/{email_id}", response_model=EmailOut)
async def modifier_brouillon(
    email_id: int,
    payload: BrouillonUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: Utilisateur = Depends(get_utilisateur_courant),
):
    boite = await get_boite_mail_utilisateur(db, current_user.id)

    brouillon = await db.get(Email, email_id)
    if not brouillon or brouillon.boite_mail_id != boite.id or brouillon.type_email != "brouillon":
        raise HTTPException(status_code=404, detail="Brouillon introuvable")

    if payload.destinataire is not None:
        brouillon.destinataire = payload.destinataire
    if payload.sujet is not None:
        brouillon.sujet = payload.sujet
    if payload.corps is not None:
        brouillon.corps = payload.corps
        brouillon.taille_octets = len(payload.corps.encode("utf-8"))

    await db.commit()
    await db.refresh(brouillon)
    return brouillon


@router.post("/brouillons/{email_id}/envoyer", response_model=EmailOut)
async def envoyer_brouillon(
    email_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: Utilisateur = Depends(get_utilisateur_courant),
):
    boite_expediteur = await get_boite_mail_utilisateur(db, current_user.id)

    brouillon = await db.get(Email, email_id)
    if not brouillon or brouillon.boite_mail_id != boite_expediteur.id or brouillon.type_email != "brouillon":
        raise HTTPException(status_code=404, detail="Brouillon introuvable")

    if not brouillon.destinataire:
        raise HTTPException(status_code=400, detail="Le destinataire est requis pour envoyer cet email")

    brouillon.type_email = "envoye"

    resultat = await db.execute(
        select(Utilisateur).where(Utilisateur.email == brouillon.destinataire)
    )
    destinataire_utilisateur = resultat.scalar_one_or_none()

    if destinataire_utilisateur:
        boite_destinataire = await get_boite_mail_utilisateur(db, destinataire_utilisateur.id)
        email_recu = Email(
            boite_mail_id=boite_destinataire.id,
            expediteur=current_user.email,
            destinataire=brouillon.destinataire,
            sujet=brouillon.sujet,
            corps=brouillon.corps,
            taille_octets=brouillon.taille_octets,
            type_email="recu",
            email_parent_id=brouillon.email_parent_id,
        )
        db.add(email_recu)
        boite_destinataire.utilise_octets += brouillon.taille_octets

    await enregistrer_action(db, f"Email envoyé de {current_user.email} à {brouillon.destinataire}")
    await db.commit()
    await db.refresh(brouillon)

    await envoyer_email_smtp(brouillon.destinataire, brouillon.sujet, brouillon.corps)

    return brouillon
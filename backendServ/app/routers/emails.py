from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, or_
from typing import List, Optional

from app.database import get_db
from app.models import Email, BoiteMail, Utilisateur
from app.schemas import EmailOut
from app.auth import get_utilisateur_courant

router = APIRouter(prefix="/emails", tags=["E-mails"])


@router.get("", response_model=List[EmailOut])
async def liste_emails(
    db: AsyncSession = Depends(get_db),
    current_user: Utilisateur = Depends(get_utilisateur_courant),
    type_email: Optional[str] = Query(None, description="Filtrer par 'recu' ou 'envoye'"),
    recherche: Optional[str] = Query(None, description="Recherche dans sujet/expéditeur/destinataire"),
    boite_mail_id: Optional[int] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, le=200),
):
    requete = (
        select(Email, Utilisateur.email.label("email_proprietaire"))
        .join(BoiteMail, Email.boite_mail_id == BoiteMail.id)
        .join(Utilisateur, BoiteMail.utilisateur_id == Utilisateur.id)
    )

    if type_email:
        requete = requete.where(Email.type_email == type_email)

    if boite_mail_id:
        requete = requete.where(Email.boite_mail_id == boite_mail_id)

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
    lignes = resultats.all()

    return [
        EmailOut(
            id=email.id,
            boite_mail_id=email.boite_mail_id,
            email_proprietaire=email_proprietaire,
            expediteur=email.expediteur,
            destinataire=email.destinataire,
            sujet=email.sujet,
            taille_octets=email.taille_octets,
            type_email=email.type_email,
            date_envoi=email.date_envoi,
        )
        for email, email_proprietaire in lignes
    ]


@router.get("/{email_id}", response_model=EmailOut)
async def get_email(
    email_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: Utilisateur = Depends(get_utilisateur_courant),
):
    resultat = await db.execute(
        select(Email, Utilisateur.email.label("email_proprietaire"))
        .join(BoiteMail, Email.boite_mail_id == BoiteMail.id)
        .join(Utilisateur, BoiteMail.utilisateur_id == Utilisateur.id)
        .where(Email.id == email_id)
    )
    ligne = resultat.first()
    if not ligne:
        raise HTTPException(status_code=404, detail="Email introuvable")

    email, email_proprietaire = ligne
    return EmailOut(
        id=email.id,
        boite_mail_id=email.boite_mail_id,
        email_proprietaire=email_proprietaire,
        expediteur=email.expediteur,
        destinataire=email.destinataire,
        sujet=email.sujet,
        taille_octets=email.taille_octets,
        type_email=email.type_email,
        date_envoi=email.date_envoi,
    )


@router.delete("/{email_id}", status_code=204)
async def supprimer_email(
    email_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: Utilisateur = Depends(get_utilisateur_courant),
):
    email = await db.get(Email, email_id)
    if not email:
        raise HTTPException(status_code=404, detail="Email introuvable")

    await db.delete(email)
    await db.commit()
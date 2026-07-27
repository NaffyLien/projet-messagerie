from datetime import datetime, timedelta
from typing import List, Optional
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import func, select
from app.database import get_db
from app.models import Utilisateur, BoiteMail, Email, Journal
from app.schemas import DashboardStats, StockageInfo, EmailParJour, JournalItem, DashboardResponse

router = APIRouter(prefix="/dashboard", tags=["Tableau de bord"])


@router.get("/stats", response_model=DashboardStats)
async def get_stats(db: AsyncSession = Depends(get_db)):
    total_utilisateurs = await db.scalar(select(func.count(Utilisateur.id)))
    total_boites_mail = await db.scalar(select(func.count(BoiteMail.id)))
    total_emails_stockes = await db.scalar(
        select(func.count(Email.id)).where(Email.type_email == "recu")
    )
    total_emails_envoyes = await db.scalar(
        select(func.count(Email.id)).where(Email.type_email == "envoye")
    )

    return DashboardStats(
        total_utilisateurs=total_utilisateurs or 0,
        total_boites_mail=total_boites_mail or 0,
        total_emails_stockes=total_emails_stockes or 0,
        total_emails_envoyes=total_emails_envoyes or 0,
    )


@router.get("/stockage", response_model=StockageInfo)
async def get_stockage(db: AsyncSession = Depends(get_db)):
    utilise_total = await db.scalar(select(func.sum(BoiteMail.utilise_octets)))
    quota_total = await db.scalar(select(func.sum(BoiteMail.quota_octets)))

    return StockageInfo(
        utilise_octets=utilise_total or 0,
        quota_total_octets=quota_total or 0,
    )


@router.get("/emails-30-jours", response_model=List[EmailParJour])
async def get_emails_30_jours(db: AsyncSession = Depends(get_db)):
    date_debut = datetime.now() - timedelta(days=29)

    resultats = await db.execute(
        select(
            func.date(Email.date_envoi).label("jour"),
            Email.type_email,
            func.count(Email.id).label("total")
        )
        .where(Email.date_envoi >= date_debut)
        .group_by(func.date(Email.date_envoi), Email.type_email)
        .order_by(func.date(Email.date_envoi))
    )
    lignes = resultats.all()

    donnees_par_jour = {}
    for jour in range(30):
        date_jour = (date_debut + timedelta(days=jour)).strftime("%Y-%m-%d")
        donnees_par_jour[date_jour] = {"recus": 0, "envoyes": 0}

    for ligne in lignes:
        date_str = ligne.jour.strftime("%Y-%m-%d") if hasattr(ligne.jour, "strftime") else str(ligne.jour)
        if date_str in donnees_par_jour:
            if ligne.type_email == "recu":
                donnees_par_jour[date_str]["recus"] = ligne.total
            else:
                donnees_par_jour[date_str]["envoyes"] = ligne.total

    return [
        EmailParJour(date=date, recus=valeurs["recus"], envoyes=valeurs["envoyes"])
        for date, valeurs in donnees_par_jour.items()
    ]


@router.get("/journaux", response_model=List[JournalItem])
async def get_derniers_journaux(db: AsyncSession = Depends(get_db)):
    resultats = await db.execute(
        select(Journal)
        .order_by(Journal.date_action.desc())
        .limit(10)
    )
    journaux = resultats.scalars().all()

    return [
        JournalItem(date=j.date_action, action=j.action)
        for j in journaux
    ]


@router.get("/complet", response_model=DashboardResponse)
async def get_dashboard_complet(db: AsyncSession = Depends(get_db)):
    stats = await get_stats(db)
    stockage = await get_stockage(db)
    emails_30_jours = await get_emails_30_jours(db)
    derniers_journaux = await get_derniers_journaux(db)

    return DashboardResponse(
        stats=stats,
        stockage=stockage,
        emails_30_jours=emails_30_jours,
        derniers_journaux=derniers_journaux,
    )

@router.get("/journaux-complet", response_model=List[JournalItem])
async def get_journaux_complet(
    db: AsyncSession = Depends(get_db),
    skip: int = 0,
    limit: int = 50,
    recherche: Optional[str] = None,
):
    requete = select(Journal)

    if recherche:
        requete = requete.where(Journal.action.like(f"%{recherche}%"))

    requete = requete.order_by(Journal.date_action.desc()).offset(skip).limit(limit)

    resultats = await db.execute(requete)
    journaux = resultats.scalars().all()

    return [
        JournalItem(date=j.date_action, action=j.action)
        for j in journaux
    ]
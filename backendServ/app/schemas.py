from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional, List


# Dashboard
class DashboardStats(BaseModel):
    total_utilisateurs: int
    total_boites_mail: int
    total_emails_stockes: int
    total_emails_envoyes: int


class StockageInfo(BaseModel):
    utilise_octets: int
    quota_total_octets: int


class EmailParJour(BaseModel):
    date: str
    recus: int
    envoyes: int


class JournalItem(BaseModel):
    date: datetime
    action: str

    class Config:
        from_attributes = True


class DashboardResponse(BaseModel):
    stats: DashboardStats
    stockage: StockageInfo
    emails_30_jours: List[EmailParJour]
    derniers_journaux: List[JournalItem]


# Utilisateurs
class UtilisateurBase(BaseModel):
    nom: str
    email: EmailStr


class UtilisateurCreate(UtilisateurBase):
    mot_de_passe: str


class UtilisateurUpdate(BaseModel):
    nom: Optional[str] = None
    email: Optional[EmailStr] = None
    est_actif: Optional[bool] = None


class UtilisateurOut(UtilisateurBase):
    id: int
    est_actif: bool
    est_admin: bool
    date_creation: datetime

    class Config:
        from_attributes = True


# Boîtes mail
class BoiteMailOut(BaseModel):
    id: int
    utilisateur_id: int
    nom_utilisateur: str
    email_utilisateur: str
    quota_octets: int
    utilise_octets: int
    date_creation: datetime

    class Config:
        from_attributes = True


class BoiteMailUpdate(BaseModel):
    quota_octets: Optional[int] = None


# Emails
class EmailOut(BaseModel):
    id: int
    boite_mail_id: int
    email_proprietaire: str
    expediteur: str
    destinataire: str
    sujet: Optional[str] = None
    taille_octets: int
    type_email: str
    date_envoi: datetime
    email_parent_id: Optional[int] = None
    type_email_origine: Optional[str] = None

    class Config:
        from_attributes = True


# Authentification
class LoginRequest(BaseModel):
    email: EmailStr
    mot_de_passe: str


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    utilisateur: Optional[UtilisateurOut] = None


class ProfilUpdate(BaseModel):
    nom: Optional[str] = None
    email: Optional[EmailStr] = None
    mot_de_passe: Optional[str] = None


class DomaineOut(BaseModel):
    id: int
    nom: str
    actif: bool
    date_creation: datetime

    class Config:
        from_attributes = True


class DomaineCreate(BaseModel):
    nom: str


class DomaineUpdate(BaseModel):
    actif: Optional[bool] = None
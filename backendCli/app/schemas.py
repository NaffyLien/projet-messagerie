from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional, List


class UtilisateurOut(BaseModel):
    id: int
    nom: str
    email: EmailStr
    est_actif: bool
    date_creation: datetime

    class Config:
        from_attributes = True


class UtilisateurCreate(BaseModel):
    nom: str
    email: EmailStr
    mot_de_passe: str


class LoginRequest(BaseModel):
    email: EmailStr
    mot_de_passe: str


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    utilisateur: Optional[UtilisateurOut] = None


class BoiteMailOut(BaseModel):
    id: int
    utilisateur_id: int
    quota_octets: int
    utilise_octets: int
    date_creation: datetime

    class Config:
        from_attributes = True


class EmailOut(BaseModel):
    id: int
    boite_mail_id: int
    expediteur: str
    destinataire: str
    sujet: Optional[str] = None
    corps: Optional[str] = None
    taille_octets: int
    type_email: str
    date_envoi: datetime
    email_parent_id: Optional[int] = None
    type_email_origine: Optional[str] = None

    class Config:
        from_attributes = True


class EmailCreate(BaseModel):
    destinataire: EmailStr
    sujet: Optional[str] = None
    corps: str
    email_parent_id: Optional[int] = None


class BrouillonCreate(BaseModel):
    destinataire: Optional[EmailStr] = None
    sujet: Optional[str] = None
    corps: Optional[str] = None


class BrouillonUpdate(BaseModel):
    destinataire: Optional[EmailStr] = None
    sujet: Optional[str] = None
    corps: Optional[str] = None
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, BigInteger, Boolean
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base


class Utilisateur(Base):
    __tablename__ = "utilisateurs"

    id = Column(Integer, primary_key=True, index=True)
    nom = Column(String(100), nullable=False)
    email = Column(String(150), unique=True, nullable=False, index=True)
    mot_de_passe_hash = Column(String(255), nullable=False)
    est_actif = Column(Boolean, default=True)
    est_admin = Column(Boolean, default=False)
    date_creation = Column(DateTime(timezone=True), server_default=func.now())

    boite_mail = relationship("BoiteMail", back_populates="proprietaire", uselist=False)


class BoiteMail(Base):
    __tablename__ = "boites_mail"

    id = Column(Integer, primary_key=True, index=True)
    utilisateur_id = Column(Integer, ForeignKey("utilisateurs.id"), nullable=False)
    quota_octets = Column(BigInteger, default=1_000_000_000)
    utilise_octets = Column(BigInteger, default=0)
    date_creation = Column(DateTime(timezone=True), server_default=func.now())

    proprietaire = relationship("Utilisateur", back_populates="boite_mail")
    emails = relationship("Email", back_populates="boite_mail")


class Journal(Base):
    __tablename__ = "journaux"

    id = Column(Integer, primary_key=True, index=True)
    action = Column(String(255), nullable=False)
    date_action = Column(DateTime(timezone=True), server_default=func.now())


class Email(Base):
    __tablename__ = "emails"

    id = Column(Integer, primary_key=True, index=True)
    boite_mail_id = Column(Integer, ForeignKey("boites_mail.id"), nullable=False)
    expediteur = Column(String(150), nullable=False)
    destinataire = Column(String(150), nullable=False)
    sujet = Column(String(255))
    corps = Column(String(5000))
    taille_octets = Column(Integer, default=0)
    type_email = Column(String(20), default="recu")
    date_envoi = Column(DateTime(timezone=True), server_default=func.now())
    email_parent_id = Column(Integer, ForeignKey("emails.id"), nullable=True)
    type_email_origine = Column(String(20), nullable=True)

    boite_mail = relationship("BoiteMail", back_populates="emails")

class Domaine(Base):
    __tablename__ = "domaines"

    id = Column(Integer, primary_key=True, index=True)
    nom = Column(String(255), unique=True, nullable=False)
    actif = Column(Boolean, default=True)
    date_creation = Column(DateTime(timezone=True), server_default=func.now())
import asyncio
import random
from datetime import datetime, timedelta
from app.database import SessionLocal, engine, Base
from app.models import Utilisateur, BoiteMail, Email, Journal

NB_UTILISATEURS = 20
NB_EMAILS_PAR_BOITE = 15


async def seed():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with SessionLocal() as db:
        print("Création des utilisateurs et boîtes mail...")

        utilisateurs = []
        for i in range(1, NB_UTILISATEURS + 1):
            user = Utilisateur(
                nom=f"Utilisateur {i}",
                email=f"user{i}@entreprise.com",
                mot_de_passe_hash="fake_hash_pour_test",
                est_actif=True,
            )
            db.add(user)
            utilisateurs.append(user)

        await db.flush()

        boites = []
        for user in utilisateurs:
            boite = BoiteMail(
                utilisateur_id=user.id,
                quota_octets=1_000_000_000,
                utilise_octets=random.randint(50_000_000, 900_000_000),
            )
            db.add(boite)
            boites.append(boite)

        await db.flush()

        print("Création des emails...")

        for boite in boites:
            for j in range(NB_EMAILS_PAR_BOITE):
                jours_avant = random.randint(0, 29)
                date_envoi = datetime.now() - timedelta(days=jours_avant)
                type_email = random.choice(["recu", "envoye"])

                email = Email(
                    boite_mail_id=boite.id,
                    expediteur="jean@entreprise.com" if type_email == "recu" else "moi@entreprise.com",
                    destinataire="moi@entreprise.com" if type_email == "recu" else "marie@entreprise.com",
                    sujet=f"Sujet de test {j}",
                    corps="Contenu de test.",
                    taille_octets=random.randint(1000, 50000),
                    type_email=type_email,
                    date_envoi=date_envoi,
                )
                db.add(email)

                print("Création des journaux...")

        exemples_actions = [
            "Connexion utilisateur : jean@entreprise.com",
            "Email envoyé à marie@entreprise.com",
            "Email de client@exemple.com",
            "Sauvegarde des e-mails effectuée",
            "Connexion utilisateur : marie@entreprise.com",
            "Compte mis à jour",
        ]

        for i in range(10):
            heures_avant = random.randint(0, 72)
            journal = Journal(
                action=random.choice(exemples_actions),
                date_action=datetime.now() - timedelta(hours=heures_avant),
            )
            db.add(journal)

        await db.commit()
        print(f"Terminé : {NB_UTILISATEURS} utilisateurs, {NB_UTILISATEURS} boîtes mail, "
              f"{NB_UTILISATEURS * NB_EMAILS_PAR_BOITE} emails créés.")


if __name__ == "__main__":
    asyncio.run(seed())
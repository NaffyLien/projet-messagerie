import asyncio
import random
from datetime import datetime, timedelta
from app.database import SessionLocal
from app.models import Journal


async def seed_journaux():
    async with SessionLocal() as db:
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
        print("10 journaux créés.")


if __name__ == "__main__":
    asyncio.run(seed_journaux())
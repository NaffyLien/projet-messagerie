from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import logging

from app.database import engine, Base
from app import models
from app.routers import dashboard, utilisateurs, boites_mail, emails, auth, domaines

# Configuration du logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("🚀 Démarrage de l'application...")
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
        logger.info("✅ Base de données initialisée")
    yield
    logger.info("👋 Arrêt de l'application")

app = FastAPI(
    title="API Serveur Messagerie",
    version="1.0.0",
    lifespan=lifespan
)

# Configuration CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5174",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"],
)

# Inclusion des routeurs
app.include_router(auth.router)
app.include_router(dashboard.router)
app.include_router(utilisateurs.router)
app.include_router(boites_mail.router)
app.include_router(emails.router)
app.include_router(domaines.router)

@app.get("/")
async def read_root():
    return {"message": "API Serveur Messagerie en ligne", "status": "ok"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}
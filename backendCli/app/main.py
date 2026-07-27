from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import auth, boites_mail, emails
import logging
logging.basicConfig(level=logging.INFO)

app = FastAPI(title="API Client Messagerie (Webmail)")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5174"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(boites_mail.router)
app.include_router(emails.router)


@app.get("/")
def read_root():
    return {"message": "API backendCli en ligne"}
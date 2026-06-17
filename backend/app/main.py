"""FastAPI entrypoint for the KI-PV-Assistent backend.

Routes are wired to services as they come online. The knowledge base is loaded and validated
once at startup so that a malformed rule fails fast rather than at request time.
"""
from __future__ import annotations

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.knowledge.loader import load_rules

STATE: dict = {}


@asynccontextmanager
async def lifespan(app: FastAPI):
    STATE["rules"] = load_rules()
    yield
    STATE.clear()


app = FastAPI(title="KI-PV-Assistent", version="0.1.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health() -> dict:
    return {
        "status": "ok",
        "rules_loaded": len(STATE.get("rules", [])),
        "llm_enabled": settings.llm_enabled,
        "text_model": settings.text_model,
        "vision_model": settings.vision_model,
    }

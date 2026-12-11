"""
Application configuration for SkillGap AI Flask backend.
"""

import os
import secrets
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
INSTANCE_DIR = BASE_DIR / "instance"
INSTANCE_DIR.mkdir(parents=True, exist_ok=True)

DATABASE_PATH = INSTANCE_DIR / "skillgap.db"
SECRET_KEY_FILE = INSTANCE_DIR / ".secret_key"


def load_secret_key():
    """
    Load the signing secret from FLASK_SECRET_KEY env var, or generate and
    persist a random local key in instance/.secret_key (never hardcoded).
    """
    env_key = os.environ.get("FLASK_SECRET_KEY")
    if env_key:
        return env_key

    if SECRET_KEY_FILE.exists():
        return SECRET_KEY_FILE.read_text(encoding="utf-8").strip()

    generated = secrets.token_hex(32)
    SECRET_KEY_FILE.write_text(generated, encoding="utf-8")
    return generated


class Config:
    SECRET_KEY = load_secret_key()
    DATABASE = str(DATABASE_PATH)
    MAX_CONTENT_LENGTH = 5 * 1024 * 1024  # 5 MB max PDF upload
    TOKEN_MAX_AGE_SECONDS = 60 * 60 * 24 * 7  # 7 days

"""
SQLite database connection helper and schema initialization.
"""

import sqlite3
from flask import current_app, g


def get_db():
    """Open a per-request SQLite connection with dictionary-like row access."""
    if "db" not in g:
        g.db = sqlite3.connect(current_app.config["DATABASE"])
        g.db.row_factory = sqlite3.Row
        g.db.execute("PRAGMA foreign_keys = ON;")
    return g.db


def close_db(_exception=None):
    """Close the database connection at the end of a request."""
    db = g.pop("db", None)
    if db is not None:
        db.close()


def init_db():
    """Create all SQLite tables if they do not already exist."""
    db = get_db()
    db.executescript(
        """
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            full_name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            education_level TEXT NOT NULL,
            college_name TEXT NOT NULL,
            major TEXT NOT NULL DEFAULT 'Computer Science & Engineering',
            graduation_year TEXT NOT NULL DEFAULT '2026',
            location TEXT NOT NULL DEFAULT 'India',
            target_role TEXT NOT NULL DEFAULT 'Data Analyst',
            bio TEXT NOT NULL DEFAULT '',
            career_interests TEXT NOT NULL DEFAULT '[]',
            weekly_goal_hours INTEGER NOT NULL DEFAULT 8,
            experience_level TEXT NOT NULL DEFAULT 'Final-Year Student',
            weekly_digest INTEGER NOT NULL DEFAULT 1,
            roadmap_reminders INTEGER NOT NULL DEFAULT 1,
            assessment_alerts INTEGER NOT NULL DEFAULT 0,
            created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS user_skills (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            skill_name TEXT NOT NULL,
            level TEXT NOT NULL,
            score INTEGER NOT NULL,
            source TEXT NOT NULL DEFAULT 'profile',
            UNIQUE(user_id, skill_name),
            FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS projects (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            title TEXT NOT NULL,
            role TEXT NOT NULL DEFAULT 'Project',
            period TEXT NOT NULL DEFAULT '',
            summary TEXT NOT NULL DEFAULT '',
            tools TEXT NOT NULL DEFAULT '[]',
            FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS resume_analyses (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            filename TEXT NOT NULL,
            page_count INTEGER NOT NULL,
            word_count INTEGER NOT NULL,
            extracted_skills TEXT NOT NULL DEFAULT '[]',
            missing_skills TEXT NOT NULL DEFAULT '[]',
            target_role TEXT NOT NULL,
            match_score INTEGER NOT NULL,
            summary TEXT NOT NULL,
            created_at TEXT NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS assessment_attempts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            assessment_id TEXT NOT NULL,
            title TEXT NOT NULL,
            skill_name TEXT NOT NULL,
            score INTEGER NOT NULL,
            total_questions INTEGER NOT NULL,
            correct_answers INTEGER NOT NULL,
            created_at TEXT NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS roadmap_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            week TEXT NOT NULL,
            theme TEXT NOT NULL,
            priority_skill TEXT NOT NULL,
            title TEXT NOT NULL,
            resource TEXT NOT NULL,
            duration TEXT NOT NULL,
            completed INTEGER NOT NULL DEFAULT 0,
            FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS activity_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            title TEXT NOT NULL,
            category TEXT NOT NULL,
            created_at TEXT NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
        );
        """
    )

    # Safe additive migrations for existing SQLite databases
    _ensure_column(db, "resume_analyses", "analysis_details", "TEXT NOT NULL DEFAULT '{}'")
    _ensure_column(db, "roadmap_items", "topics", "TEXT NOT NULL DEFAULT ''")
    _ensure_column(db, "roadmap_items", "exercise", "TEXT NOT NULL DEFAULT ''")
    _ensure_column(db, "roadmap_items", "mini_project", "TEXT NOT NULL DEFAULT ''")
    db.commit()


def _ensure_column(db, table_name, column_name, column_definition):
    """Safely add a column to an existing table if it is missing."""
    cols = db.execute(f"PRAGMA table_info({table_name})").fetchall()
    existing_names = {row["name"] for row in cols}
    if column_name not in existing_names:
        db.execute(f"ALTER TABLE {table_name} ADD COLUMN {column_name} {column_definition}")

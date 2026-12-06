"""SQLite database connection utilities."""

import sqlite3
from contextlib import contextmanager
from config import Config


def get_db_connection():
    """Return a SQLite connection with dictionary-style row access."""
    conn = sqlite3.connect(Config.DATABASE_PATH, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    return conn


@contextmanager
def db_session():
    """Context manager that commits on success and rolls back on error."""
    conn = get_db_connection()
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()

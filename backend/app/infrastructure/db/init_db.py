import sqlite3
from pathlib import Path

from app.core.config import get_settings


def ensure_database_initialized(db_path: Path, schema_path: Path) -> None:
    """Create and seed SQLite3 database from schema.sql if missing."""
    if db_path.exists():
        return

    db_path.parent.mkdir(parents=True, exist_ok=True)
    if not schema_path.exists():
        raise FileNotFoundError(f"Schema SQL tidak ditemukan di: {schema_path}")

    schema_sql = schema_path.read_text(encoding="utf-8")
    conn = sqlite3.connect(str(db_path))
    try:
        conn.executescript(schema_sql)
        conn.commit()
    finally:
        conn.close()


if __name__ == "__main__":
    settings = get_settings()
    ensure_database_initialized(
        settings.resolved_database_path, settings.resolved_schema_path
    )
    print(f"SQLite3 database ready at: {settings.resolved_database_path}")

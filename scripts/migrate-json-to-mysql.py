#!/usr/bin/env python3
"""Import an EasyStudy JSON state file into the MySQL state document table."""
from __future__ import annotations

import argparse
import json
import os
import re
import sys
import urllib.parse
from pathlib import Path
from typing import Any


ROOT = Path(__file__).resolve().parents[1]
DEFAULT_JSON = ROOT / "backend" / "data" / "easystudy_state.json"


def safe_identifier(value: str, fallback: str) -> str:
    candidate = (value or fallback).strip()
    if not re.fullmatch(r"[A-Za-z0-9_]+", candidate):
        raise ValueError(f"Invalid MySQL identifier: {candidate!r}")
    return candidate


def config_from_url(url: str) -> dict[str, Any]:
    parsed = urllib.parse.urlparse(url)
    if parsed.scheme not in {"mysql", "mysql+pymysql"}:
        raise ValueError("DATABASE_URL must use mysql:// or mysql+pymysql://")
    return {
        "host": parsed.hostname or "127.0.0.1",
        "port": parsed.port or 3306,
        "user": urllib.parse.unquote(parsed.username or "easystudy"),
        "password": urllib.parse.unquote(parsed.password or ""),
        "database": (parsed.path or "/easystudy").lstrip("/") or "easystudy",
    }


def default_database_url() -> str:
    return (
        os.getenv("DATABASE_URL")
        or os.getenv("MYSQL_DATABASE_URL")
        or "mysql+pymysql://easystudy:easystudy_password@127.0.0.1:3306/easystudy"
    )


def connect(config: dict[str, Any]) -> Any:
    try:
        import pymysql
    except ImportError as err:
        raise SystemExit("PyMySQL is required. Run: python -m pip install -r backend/requirements.txt") from err
    return pymysql.connect(
        host=config["host"],
        port=int(config["port"]),
        user=config["user"],
        password=config["password"],
        database=config["database"],
        charset="utf8mb4",
        autocommit=True,
        connect_timeout=10,
    )


def import_state(json_path: Path, database_url: str, table: str, document: str) -> None:
    payload = json.loads(json_path.read_text(encoding="utf-8"))
    table_name = safe_identifier(table, "easystudy_state_documents")
    document_name = document or "state"
    sql = f"""
    CREATE TABLE IF NOT EXISTS `{table_name}` (
      document_name VARCHAR(128) NOT NULL PRIMARY KEY,
      payload JSON NOT NULL,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    """
    with connect(config_from_url(database_url)) as connection:
        with connection.cursor() as cursor:
            cursor.execute(sql)
            cursor.execute(
                f"""
                INSERT INTO `{table_name}` (document_name, payload)
                VALUES (%s, %s)
                ON DUPLICATE KEY UPDATE
                  payload = VALUES(payload),
                  updated_at = CURRENT_TIMESTAMP
                """,
                (document_name, json.dumps(payload, ensure_ascii=False, separators=(",", ":"))),
            )


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--json", type=Path, default=DEFAULT_JSON, help="Path to easystudy_state.json")
    parser.add_argument("--database-url", default=default_database_url(), help="MySQL connection URL")
    parser.add_argument("--table", default=os.getenv("MYSQL_STATE_TABLE", "easystudy_state_documents"))
    parser.add_argument("--document", default=os.getenv("MYSQL_STATE_DOCUMENT", "state"))
    args = parser.parse_args()

    if not args.json.exists():
        print(f"JSON state file not found: {args.json}", file=sys.stderr)
        return 1
    import_state(args.json, args.database_url, args.table, args.document)
    print(f"Imported {args.json} into MySQL table {args.table!r} document {args.document!r}.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

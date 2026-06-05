#!/usr/bin/env python3
from __future__ import annotations

import tempfile
import sys
from pathlib import Path
from typing import Callable

from fastapi.testclient import TestClient

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from backend import main
from backend.tests import test_demo_flow


BackendFlowTest = Callable[[TestClient], None]


TESTS: list[tuple[str, BackendFlowTest]] = [
    ("manual_full_seat_handover_flow", test_demo_flow.test_manual_full_seat_handover_flow),
    ("admin_demo_seed_contract", test_demo_flow.test_admin_demo_seed_contract),
    ("admin_demo_seed_credentials_can_login", test_demo_flow.test_admin_demo_seed_credentials_can_login),
    ("admin_demo_complete_creates_screenshot_ready_profile", test_demo_flow.test_admin_demo_complete_creates_screenshot_ready_profile),
]


def reset_store(data_file: Path) -> None:
    main.DATA_FILE = data_file
    main.store.backend = "local_json"
    main.store._doc = None
    main.tokens.clear()
    main.users.clear()
    main.password_hashes.clear()
    main.seat_sessions.clear()
    main.release_offers.clear()
    main.availability_reports.clear()
    main.notifications.clear()
    main.handover_records.clear()
    main.user_reports.clear()
    main.appeals.clear()


def run_test(name: str, test: BackendFlowTest) -> None:
    print(f"RUN {name}", flush=True)
    with tempfile.TemporaryDirectory(prefix="easystudy-backend-flow-") as temp_dir:
        reset_store(Path(temp_dir) / "easystudy_state.json")
        with TestClient(main.app) as client:
            response = client.post("/api/admin/reset")
            assert response.status_code == 200, response.text
            assert response.json()["storage"] == "local_json"
            test(client)
    print(f"PASS {name}", flush=True)


def main_entry() -> int:
    for name, test in TESTS:
        run_test(name, test)
    print(f"{len(TESTS)} backend flow tests passed.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main_entry())

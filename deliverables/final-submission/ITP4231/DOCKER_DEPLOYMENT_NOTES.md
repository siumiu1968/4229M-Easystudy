
# Docker Deployment Notes

Docker in this project packages the EasyStudy application together with the
runtime environment it needs. Instead of asking another computer to install the
same Python, Node, Expo, nginx, dependency, port, and environment setup by hand,
the Docker setup provides a repeatable backend and web runtime for testing and
demonstration.

Full local stack with Docker Compose:

```bash
docker compose up --build
```

This starts:

- FastAPI backend API on `http://localhost:8016`
- React Native Web static build served by nginx on `http://localhost:8080`
- persistent local JSON demo state through the `easystudy-api-data` Docker volume

Build backend container:

```bash
docker build -t easystudy-backend ./backend
```

Run backend container:

```bash
docker run --rm -p 8016:8016 easystudy-backend
```

Health check:

```bash
curl http://127.0.0.1:8016/api/health
```

Security note:

- `backend/.env`, Firebase configs, local virtual environments, and cache folders are excluded from the Docker build context.
- API keys, Firebase settings, and other secrets should be supplied through
  `backend/.env.docker` or deployment secret files, not copied into Docker
  images.
- The Docker Compose stack stores local JSON demo data in a Docker volume, so
  container restarts do not necessarily remove demo state.

Verifier note:

- `scripts/verify-backend-flow.py` is part of the code package because the
  source zip runs demo verification before packaging.
- The runner now supports backend tests that use pytest `monkeypatch`, matching
  the current one-to-one handover and release expiry test suite.
- The code package scanner allows `demo.com` because `1@demo.com` and
  `2@demo.com` are fixed demonstration accounts used by the presentation flow,
  not real personal emails or secrets.

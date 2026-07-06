
# Docker Build Status

Dockerfile status:

- `backend/Dockerfile` is included for the ITP4231 containerization requirement.
- `docker-compose.yml` starts `mysql`, `api`, and `web` services for local smoke checks.
- `mobile/Dockerfile.web` exports React Native Web and serves it with nginx.
- `.dockerignore` and `backend/.dockerignore` exclude local env files, virtual environments, pytest cache, dependencies, and generated outputs.

Local build status on the Codex Mac:

- Docker CLI and Docker Desktop were available.
- `docker compose up --build mysql api` completed successfully in the MySQL smoke check.
- The MySQL healthcheck passed, the API container started, and `GET /api/health` returned `status: ok` with `storage: mysql`.

Evidence files:

- `evidence/docker-build.txt`
- `evidence/docker-run-health.txt`
- `evidence/docker-health.json`
- `evidence/docker-build-and-health.png`

This package claims Docker Compose readiness, MySQL-backed API health proof, and local container smoke evidence, not cloud deployment.


# Docker Build Status

Dockerfile status:

- `backend/Dockerfile` is included for the ITP4231 containerization requirement.
- `docker-compose.yml` starts both `api` and `web` services for local smoke checks.
- `mobile/Dockerfile.web` exports React Native Web and serves it with nginx.
- `.dockerignore` and `backend/.dockerignore` exclude local env files, virtual environments, pytest cache, dependencies, and generated outputs.

Local build status on the Codex Mac:

- Docker CLI and Docker Desktop were available.
- `docker build -t easystudy-backend:final ./backend` completed successfully.
- A container was started from the image and `GET /api/health` returned `status: ok`.

Evidence files:

- `evidence/docker-build.txt`
- `evidence/docker-run-health.txt`
- `evidence/docker-health.json`
- `evidence/docker-build-and-health.png`

This package claims Dockerfile readiness and local container health proof, not cloud deployment.

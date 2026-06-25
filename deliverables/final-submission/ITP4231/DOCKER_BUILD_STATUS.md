
# Docker Build Status

Dockerfile status:

- `backend/Dockerfile` is included for the ITP4231 containerization requirement.
- `backend/.dockerignore` excludes local env files, virtual environments, pytest cache, and temporary data.

Local build status on the Codex Mac:

- Docker CLI is installed.
- The Docker daemon was not running during the package check, so `docker build -t easystudy-backend:final ./backend` could not connect to the Docker API socket.
- Start Docker Desktop, then rerun the build command before upload if a screenshot of a successful container build is required.

This package therefore claims Dockerfile readiness, not a live deployed container.

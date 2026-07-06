
# Docker Deployment Notes

Docker is used to package the EasyStudy runtime environment, not only the
application code. Without Docker, another machine must install matching Python,
pip packages, Node/Expo tooling, nginx/static hosting, ports, environment
variables, and data folders manually. With Docker Compose, the local demo stack
can be reproduced with one command.

Build backend container:

```bash
docker build -t easystudy-backend ./backend
```

Run backend container:

```bash
docker run --rm -p 8016:8016 easystudy-backend
```

Run local API + web stack:

```bash
docker compose up --build
```

Open:

- Web: `http://localhost:8080`
- API health: `http://localhost:8016/api/health`

Health check:

```bash
curl http://127.0.0.1:8016/api/health
```

Security note:

- `backend/.env`, Firebase configs, local virtual environments, and cache folders are excluded from the Docker build context.
- `docker-compose.yml` mounts API state into the `easystudy-api-data` Docker volume.
- Real Firebase, SMTP, Turnstile, and DashScope secrets are provided through `backend/.env.docker` or secret files; they are not copied into the Docker images.
- The standalone backend image starts an empty local JSON data folder unless a deployment mounts data separately.

Verifier and package note:

- `scripts/verify-backend-flow.py` is included because the source package runs backend flow verification before creating the zip.
- The verifier supports pytest `monkeypatch` tests used by the current one-to-one handover and release-expiry suite.
- The code package scanner allows `demo.com` only for fixed presentation accounts such as `1@demo.com` and `2@demo.com`; these are demo identities, not real personal emails or secrets.

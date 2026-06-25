
# Docker Deployment Notes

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
- The Docker image starts an empty local JSON data folder unless a deployment mounts data separately.

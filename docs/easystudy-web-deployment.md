# EasyStudy Web Deployment

This deploys the Expo web build at `https://aulama.org/easystudy` and
proxies API calls to the FastAPI backend through
`https://aulama.org/easystudy-api/api`.

## Build Web Assets

From the repository root:

```bash
bash scripts/build-easystudy-web.sh
```

Defaults:

```bash
EASYSTUDY_WEB_BASE_PATH=/easystudy
EASYSTUDY_WEB_OUTPUT_DIR=mobile/dist
EXPO_PUBLIC_API_URL=https://aulama.org/easystudy-api/api
```

The build script runs `expo export -p web` and rewrites Expo's root-relative
asset paths so the bundle can run under `/easystudy/` instead of the domain
root.

## Nginx Routes

Add these routes to the `aulama.org` server block:

```nginx
location = /easystudy {
    return 301 /easystudy/;
}

location ^~ /easystudy/ {
    alias /var/www/apple-blog/easystudy/;
    try_files $uri $uri/ /easystudy/index.html;
}

location ^~ /easystudy-api/ {
    client_max_body_size 8m;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_read_timeout 65s;
    proxy_pass http://127.0.0.1:8016/;
}
```

The trailing slash in `proxy_pass http://127.0.0.1:8016/;` is intentional: it
strips `/easystudy-api/` before forwarding, so the backend receives `/api/...`.

After editing:

```bash
sudo nginx -t
sudo systemctl reload nginx
```

## Static File Upload

```bash
sudo install -d -m 755 /var/www/apple-blog/easystudy
sudo rsync -av --delete mobile/dist/ /var/www/apple-blog/easystudy/
```

## Backend Service

Install the backend under a root-owned service path:

```bash
sudo install -d -m 755 /opt/easystudy/backend
sudo rsync -av --delete backend/ /opt/easystudy/backend/
cd /opt/easystudy/backend
sudo python3 -m venv .venv
sudo /opt/easystudy/backend/.venv/bin/pip install -r requirements.txt
```

Store secrets outside git:

```bash
sudo install -d -m 700 /etc/easystudy
sudo install -m 600 /dev/null /etc/easystudy/backend.env
sudo install -m 600 /dev/null /etc/easystudy/dashscope_api_key
sudoedit /etc/easystudy/backend.env
sudoedit /etc/easystudy/dashscope_api_key
```

Example `/etc/easystudy/backend.env`:

```bash
DASHSCOPE_API_KEY_FILE=/etc/easystudy/dashscope_api_key
DASHSCOPE_REQUIRE_AI=1
DASHSCOPE_BASE_URL=https://dashscope-intl.aliyuncs.com/compatible-mode/v1
DASHSCOPE_VISION_MODEL=qwen3-vl-plus
FIREBASE_WEB_API_KEY=replace-with-firebase-web-api-key
```

Use a regular Model Studio pay-as-you-go key, not a Coding Plan `sk-sp-...`
key, for the EasyStudy backend. Alibaba Cloud documents `sk-sp-...` keys as
Coding Plan keys for interactive coding tools, with separate `coding.dashscope`
base URLs and usage restrictions. If a supplied AI key returns `401
Unauthorized`, remove `DASHSCOPE_API_KEY_FILE` and set `DASHSCOPE_REQUIRE_AI=0`
so the app continues to use the on-device/local verifier until a valid backend
API key is available.

Example systemd service:

```ini
[Unit]
Description=EasyStudy FastAPI backend
After=network-online.target

[Service]
Type=simple
WorkingDirectory=/opt/easystudy/backend
EnvironmentFile=/etc/easystudy/backend.env
ExecStart=/opt/easystudy/backend/.venv/bin/uvicorn main:app --host 127.0.0.1 --port 8016
Restart=always
RestartSec=3

[Install]
WantedBy=multi-user.target
```

Enable it:

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now easystudy-backend
curl http://127.0.0.1:8016/api/health
```

## Firebase Web Checklist

In Firebase Console:

1. Authentication -> Sign-in method: enable Email/Password and Google.
2. Authentication -> Settings -> Authorized domains: add `aulama.org` and `www.aulama.org`.
3. Project settings -> General -> Web app: confirm the web API key matches
   `mobile/src/firebase/config.ts` and the backend `FIREBASE_WEB_API_KEY`.

If Google login fails on the web with `auth/unauthorized-domain`, the authorized
domain setting is the first thing to fix.

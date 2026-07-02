# AI Image Verification

EasyStudy can verify seat photos and student-card photos through Alibaba Cloud
Model Studio / DashScope Qwen-VL from the FastAPI backend.

## Runtime Flow

1. The mobile app asks the user to select a seat photo or student-card photo.
2. The app sends a compressed base64 image payload to the backend verification
   endpoint.
3. The backend sends the image to the OpenAI-compatible Model Studio vision
   endpoint only when `DASHSCOPE_API_KEY` is configured.
4. The backend stores only the verification verdict in the seat session or
   student profile flow. It does not store the uploaded source image.
5. If no API key is configured, local coursework demos continue using the
   existing deterministic fallback unless `DASHSCOPE_REQUIRE_AI=1`.

## AI Verifier Contract

The backend sends a system prompt plus a task-specific prompt.

- Seat verification accepts only clear real-world study-room/library seating
  photos and rejects screenshots, screen photos, selfies, unrelated objects,
  generated images, unsafe images, and unclear photos.
- Student-card verification accepts only a clear real physical student card or
  student ID. It explicitly forbids OCR, transcription, or returning names,
  student numbers, school names, QR codes, barcodes, or any other personal data.
- Ambiguous cases must return `needs_retake`; the app should never treat
  uncertain AI output as verified.
- The model must return only JSON with `status`, `confidence`, and `reason`.

## Environment Variables

Never commit real API keys. Configure them through a private environment file,
systemd credential, Docker secret, or deployment secret manager.

```bash
DASHSCOPE_API_KEY=replace-with-secret
# Or use DASHSCOPE_API_KEY_FILE=/etc/easystudy/dashscope_api_key
DASHSCOPE_BASE_URL=https://dashscope-intl.aliyuncs.com/compatible-mode/v1
DASHSCOPE_VISION_MODEL=qwen3-vl-plus
DASHSCOPE_REQUIRE_AI=1
EASYSTUDY_AI_IMAGE_MAX_BYTES=4194304
```

For Alibaba Cloud regions with workspace-specific endpoints, replace
`DASHSCOPE_BASE_URL` with the workspace endpoint from Model Studio, for example
`https://{WorkspaceId}.ap-southeast-1.maas.aliyuncs.com/compatible-mode/v1`.

Do not use a Coding Plan key that starts with `sk-sp-` for the production app
backend. Alibaba Cloud documents Coding Plan keys as plan-specific keys for
interactive coding tools, with dedicated `coding-intl.dashscope.aliyuncs.com`
base URLs and usage restrictions. For EasyStudy backend verification, use a
regular Model Studio pay-as-you-go API key or a workspace API key with the
matching regional OpenAI-compatible endpoint.

## VPS Secret Handling

Prefer a systemd/Docker secret file and point the backend at it:

```bash
sudo install -d -m 700 -o root -g root /etc/easystudy
sudo install -m 600 -o root -g root /dev/null /etc/easystudy/dashscope_api_key
sudoedit /etc/easystudy/dashscope_api_key
```

Then set:

```bash
DASHSCOPE_API_KEY_FILE=/etc/easystudy/dashscope_api_key
```

If the deployment cannot use secret files, use a root-owned or
service-user-owned env file with restricted permissions:

```bash
sudo install -m 600 -o root -g root /dev/null /etc/easystudy-backend.env
sudoedit /etc/easystudy-backend.env
```

For a systemd service, reference the file with:

```ini
EnvironmentFile=/etc/easystudy-backend.env
```

This keeps the secret out of the repository and out of process launch commands.
It is not a substitute for provider-side key rotation or a managed secret store.
If a key has appeared in chat, screenshots, shell history, or git history,
rotate it in Model Studio before production use.

## Official API References

- Alibaba Cloud Model Studio OpenAI Vision compatibility:
  `https://help.aliyun.com/zh/model-studio/qwen-vl-compatible-with-openai`
- OpenAI-compatible Qwen chat endpoint:
  `https://help.aliyun.com/zh/model-studio/compatibility-of-openai-with-dashscope`

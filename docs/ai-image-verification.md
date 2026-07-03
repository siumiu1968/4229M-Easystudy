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
5. Seat-photo demos can still use the deterministic fallback unless
   `DASHSCOPE_REQUIRE_AI=1`.
6. Student-card verification is fail-closed: it never uses the deterministic
   text-hint fallback. In production it requires backend DashScope AI. Client
   local verifier verdicts are accepted only when
   `EASYSTUDY_ALLOW_LOCAL_STUDENT_CARD_VERIFICATION=1` is explicitly enabled
   for controlled local demos.

## AI Verifier Contract

The backend sends a system prompt plus a task-specific prompt.

- Seat verification accepts only clear real-world study-room/library seating
  photos and rejects screenshots, screen photos, selfies, unrelated objects,
  generated images, unsafe images, and unclear photos.
- Student-card verification accepts a clear student card/student ID image. For
  this coursework demo, a clean scan/template/mock card can pass if it clearly
  represents a student card and the required evidence categories are present.
  A verified card must visibly include the required evidence
  categories: an institution name/logo area, a student portrait/photo area, a
  student number/ID/card-number/barcode/QR-code field area, and physical card
  boundaries or an official card layout.
- Student-card verification returns only the minimum identity fields needed by
  the app: `student_name` and `school_name`. It explicitly forbids returning
  student numbers, card numbers, QR/barcode contents, addresses, dates of birth,
  phone numbers, or other card data.
- A student-card AI `verified` response is accepted only when the backend can
  read both the student name and school name, and the school name matches Hong
  Kong school records. The backend first uses a curated tertiary/VTC alias list
  and then checks the Education Bureau / DATA.GOV.HK school location CSV:
  `http://www.edb.gov.hk/attachment/en/student-parents/sch-info/sch-search/sch-location-info/SCH_LOC_EDB.csv`.
  If the school cannot be matched or the official feed is unavailable, the
  upload is downgraded to `pending` for manual admin review instead of being
  auto-approved.
- Student-card AI `verified` responses below
  `EASYSTUDY_STUDENT_CARD_AI_MIN_CONFIDENCE` are downgraded to `pending` so
  an admin can review them manually.
- If backend AI is temporarily unavailable or not configured, student-card
  uploads with an image become `pending` instead of being auto-approved. They
  appear in the admin dashboard for manual review.
- Obvious non-card images remain `needs_retake` and are not verified. When an
  image was submitted, the user is still moved into `pending` manual review so
  the admin can make the final decision and the app can show the one-working-day
  review flow.
- Ambiguous cases must return `needs_retake`; the app should never treat
  uncertain AI output as verified.
- The model must return only JSON. Seat verification uses `status`,
  `confidence`, and `reason`; student-card verification uses `status`,
  `confidence`, `reason`, `student_name`, and `school_name`.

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
EASYSTUDY_STUDENT_CARD_AI_MIN_CONFIDENCE=70
EASYSTUDY_STUDENT_CARD_LOCAL_MIN_CONFIDENCE=90
EASYSTUDY_ALLOW_LOCAL_STUDENT_CARD_VERIFICATION=0
EASYSTUDY_HK_SCHOOL_CACHE_SECONDS=21600
EASYSTUDY_HK_SCHOOL_LOOKUP_TIMEOUT_SECONDS=4
```

For Alibaba Cloud regions with workspace-specific endpoints, replace
`DASHSCOPE_BASE_URL` with the workspace endpoint from Model Studio, for example
`https://{WorkspaceId}.ap-southeast-1.maas.aliyuncs.com/compatible-mode/v1`.

Do not use a Coding Plan key that starts with `sk-sp-` for the production app
backend. Alibaba Cloud documents Coding Plan keys as plan-specific keys for
interactive coding tools, with dedicated `coding.dashscope.aliyuncs.com`
base URLs and usage restrictions. For EasyStudy backend verification, use a
regular Model Studio pay-as-you-go API key or a workspace API key with the
matching regional OpenAI-compatible endpoint.

If a `sk-sp-` key is temporarily tested in a controlled developer environment,
the backend requires all three settings to be explicit:

```bash
DASHSCOPE_ALLOW_CODING_PLAN=1
DASHSCOPE_BASE_URL=https://coding.dashscope.aliyuncs.com/v1
DASHSCOPE_VISION_MODEL=qwen3.7-plus
```

This mode is not for production EasyStudy traffic. Coding Plan supports exact
model names only; `qwen3-vl-plus` is not on its Coding Plan vision allowlist.

## 401 Troubleshooting

If Alibaba Cloud returns `invalid_api_key`, `invalid access token or token
expired`, or `Incorrect API key provided`, do not silently fall back and call
the result AI verification. Treat the request as not verified and send the
student-card upload to manual review.

Check the following in order:

1. The secret file or environment variable contains the current complete key,
   not a masked key copied from the console.
2. The key type matches the endpoint. Model Studio workspace/pay-as-you-go keys
   use the workspace compatible-mode endpoint; Coding Plan `sk-sp-` keys use
   `https://coding.dashscope.aliyuncs.com/v1`.
3. The model name is supported by that plan. For Coding Plan vision tests, use
   `qwen3.7-plus`, `qwen3.6-plus`, `qwen3.5-plus`, or `kimi-k2.5`.
4. If the same key returns 401 even with the matching Coding Plan endpoint and
   a supported model, reset or regenerate the key in Alibaba Cloud Model Studio.

On 2026-07-03, the VPS key file was tested without printing the secret. The
same `sk-sp-` key returned 401 against an incorrect `coding-intl` endpoint, but
succeeded against the documented Coding Plan endpoint
`https://coding.dashscope.aliyuncs.com/v1` with `qwen3.7-plus`. A 32x32 blank
PNG vision probe also succeeded and returned a `needs_retake` verdict. This
confirms the key can perform Coding Plan image input when configured correctly,
but the Alibaba Cloud usage policy still does not allow using it for EasyStudy's
production app backend.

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
- DATA.GOV.HK Education Bureau School Location and Information dataset:
  `https://data.gov.hk/en-data/dataset/hk-edb-schinfo-school-location-and-information`
- Education Bureau local higher education institutions:
  `https://www.edb.gov.hk/en/edu-system/postsecondary/local-higher-edu/institutions/index.html`
- Vocational Training Council member institutions:
  `https://www.vtc.edu.hk/en/home/member-institutions.html`

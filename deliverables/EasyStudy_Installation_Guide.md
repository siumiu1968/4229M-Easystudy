# EasyStudy Installation Guide
This guide is for setting up the local demo environment used for Final submission evidence.
## 1. Prerequisites
- macOS with Git, Node.js/npm, Python 3, Android Studio, and an Android emulator.
- Expo Go may be used for quick UI smoke checks; native Android build is required for formal Firebase Google proof.
- Optional native path: Android SDK, Java, Firebase project, SHA-1/SHA-256 configured, and google-services.json for com.easystudy.app.
## 2. Backend Setup
Step 1. Open the repository root.
Step 2. Create or reuse backend/.venv.
Step 3. Install backend requirements from backend/requirements.txt.
Step 4. Run the API with uvicorn backend.main:app --host 127.0.0.1 --port 8016.
Step 5. Confirm GET /api/health returns status ok and service EasyStudy API.
## 3. Backend Docker Setup
Step 1. Build the backend container with docker build -t easystudy-backend ./backend.
Step 2. Run it with docker run --rm -p 8016:8016 easystudy-backend.
Step 3. Confirm http://127.0.0.1:8016/api/health returns status ok.
Step 4. Keep backend/.env and Firebase secrets outside the image; the Dockerfile does not copy local env files.
## 4. Docker Compose Full Local Stack
Step 1. If Firebase, Turnstile, SMTP, or DashScope is needed, copy backend/.env.docker.example to backend/.env.docker and fill only local values.
Step 2. Run docker compose up --build from the repository root.
Step 3. Open http://localhost:8080 for the EasyStudy React Native Web app.
Step 4. Check http://localhost:8016/api/health for the FastAPI backend.
Step 5. Docker Compose starts three services: mysql for persistent storage, api for FastAPI, and web for React Native Web served by nginx.
Step 6. The easystudy-mysql-data Docker volume stores MySQL data so app records survive container restarts.
Step 7. To import an existing JSON state file into MySQL, run python3 scripts/migrate-json-to-mysql.py after MySQL is available.
Step 8. .env.local, .env.docker, Firebase files, DashScope keys, node_modules, build folders, and deliverables are excluded from Docker build contexts.
## 5. Mobile Setup
Step 1. Run npm install in mobile/ if dependencies are missing.
Step 2. For a quick emulator UI smoke check against the VPS API, run npm run android.
Step 3. For local backend testing, run npm run android:local. The Android emulator reaches the Mac backend through http://10.0.2.2:8016/api.
Step 4. For a native Android launcher icon or Firebase build check, run npm run android:native or rebuild from mobile/android after prebuild.
## 6. Native Firebase Setup Boundary
Step 1. Register Android package com.easystudy.app in Firebase.
Step 2. Add the current debug/release SHA-1 and SHA-256 fingerprints.
Step 3. Download a matching google-services.json locally.
Step 4. Run npm run android:native for a development/native build.
Step 5. Only mark native Google/Firebase login completed after Firebase Auth returns a token and backend POST /api/auth/aulama-token or /api/auth/firebase succeeds.
## 7. DashScope / Qwen Backend AI Setup
Step 1. Set DASHSCOPE_API_KEY or DASHSCOPE_API_KEY_FILE only on the backend server or local .env.
Step 2. Use DASHSCOPE_VISION_MODEL=qwen3-vl-plus unless the team has tested another supported model.
Step 3. Do not commit AI keys. If the key is unavailable, keep DASHSCOPE_REQUIRE_AI=0 and document the boundary.
## 8. Android Local Verifier Boundary
Step 1. Set EXPO_PUBLIC_LOCAL_VERIFIER=1 for the native Android build.
Step 2. Test on a supported Android runtime.
Step 3. If AICore is unavailable, record unsupported fallback and do not claim completed Gemma verification.
## 9. Verification and Packaging
Step 1. Run ./scripts/verify-demo.sh.
Step 2. Run python3 scripts/capture-final-evidence.py to refresh evidence images.
Step 3. Run ./scripts/package-code-only.sh only after the working tree is clean.

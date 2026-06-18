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
## 3. Mobile Setup
Step 1. Run npm install in mobile/ if dependencies are missing.
Step 2. For a quick emulator UI smoke check, run npm run android.
Step 3. The Android emulator reaches the Mac backend through http://10.0.2.2:8016/api.
Step 4. For a native Android launcher icon or Firebase build check, run npm run android:native or rebuild from mobile/android after prebuild.
## 4. Native Firebase Setup Boundary
Step 1. Register Android package com.easystudy.app in Firebase.
Step 2. Add the current debug/release SHA-1 and SHA-256 fingerprints.
Step 3. Download a matching google-services.json locally.
Step 4. Run npm run android:native for a development/native build.
Step 5. Only mark Firebase login completed after Firebase Auth returns a token and backend POST /api/auth/firebase succeeds.
## 5. Android Local Verifier Boundary
Step 1. Set EXPO_PUBLIC_LOCAL_VERIFIER=1 for the native Android build.
Step 2. Test on a supported Android runtime.
Step 3. If AICore is unavailable, record unsupported fallback and do not claim completed Gemma verification.
## 6. Verification and Packaging
Step 1. Run ./scripts/verify-demo.sh.
Step 2. Run python3 scripts/capture-final-evidence.py to refresh evidence images.
Step 3. Run ./scripts/package-code-only.sh only after the working tree is clean.

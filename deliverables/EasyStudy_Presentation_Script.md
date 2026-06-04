# EasyStudy Presentation Script

Use this as the speaking script for the final presentation. The full deck is `deliverables/EasyStudy_Group1_Presentation.pptx`.

## 1. Title

Good morning. We are Group 1, and our project is EasyStudy, a mobile prototype for public library study-room seat discovery and seat handover.
## 2. Problem

The problem is that students waste time walking to study rooms without knowing whether seats are available, and when someone leaves, there is no fair handover process.
## 3. Solution

EasyStudy combines room discovery, private seat registration, release queues, handover confirmation, and availability reports into one mobile workflow.
## 4. User Journey

The demo journey starts from Expo Go login, then room search, seat registration, release, queue acceptance, handover confirmation, and profile evidence.
## 5. System Architecture

The mobile app talks to the FastAPI backend through the emulator route 10.0.2.2. The backend stores local JSON for demo and can switch to Firebase when credentials are configured.
## 6. Feature Completion

For the classroom demo, the core product flow is complete: demo seed, room discovery, release queue, handover, profile, reports, and notifications.
## 7. Firebase Boundary

Google Sign-In is implemented through Firebase Auth, but Expo Go cannot prove it because the native Google Sign-In module requires a development or production build.
## 8. AI Verification Boundary

The local AI verifier is designed as a safe contract. Android can use AICore or Gemma-style local verification in a native build; Expo Go returns unsupported and falls back to backend demo verification.
## 9. UI/UX Design

We redesigned the logo and light-mode UI with a modern blue-teal system, clear status colors, Figma-importable assets, and a readable mobile workflow.
## 10. Testing Evidence

The verification script runs four backend tests, TypeScript checks, design token validation, and preview asset checks. The emulator screenshots now show translated queue status and a completed profile result.
## 11. Course Mapping

The project combines 4229M planning and AI boundaries, 4231 mobile backend and Firebase work, and 4213 UI/UX prototype and usability evidence.
## 12. Close

In conclusion, EasyStudy is ready for Expo Go demonstration and Figma/report presentation. Native Firebase and device AI remain honest future work, not overclaimed demo results.

## Timing Guide

- Target length: 6 to 8 minutes.
- Suggested split: around 30 to 40 seconds per slide.
- If time is short, skip slide 7 details and keep the Firebase boundary to one sentence.

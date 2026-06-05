# EasyStudy Midterm Report

Hong Kong Institute of Information Technology at Hong Kong Institute of Vocational Education (Sha Tin)

4229M + 4231 + 4213 Integrated Group Project

Project Title: EasyStudy

Class / Group: Group 1

- Leader: 250103331 CHAN Chun Hei / 陳俊熹 | 91096812 | 250103331@stu.vtc.edu.hk
- Member: 250047027 OU Qixi / 歐啟熙 | 56423298 | 250047027@stu.vtc.edu.hk
- Member: 250345400 AU Chun Ngai / 歐駿毅 | 51789601 | 250345400@stu.vtc.edu.hk
- Member: 250235930 LAU Wai Shing / 劉煒承 | 55899269 | 250235930@stu.vtc.edu.hk

Date: 5 June 2026

## Table of Contents

1. Abstract ...... 3
2. Introduction ...... 4
3. Requirements ...... 5
4. Problem Analysis ...... 7
5. Detailed Design ...... 11
6. User Interface and Progress ...... 13
7. Testing and Evidence ...... 16
8. Critical Evaluation and Next Steps ...... 18

## 1. Abstract

EasyStudy is a mobile application prototype for students who need to find public library study-room seats and complete seat handover in a fairer way. The system combines room discovery, private seat registration, student identity verification, release queues, handover confirmation, notifications, profile records, settings, and availability reports.

The midterm version focuses on a repeatable Expo Go demonstration. It runs on the Android Studio emulator through Metro and connects to the local FastAPI backend through `10.0.2.2:8016`. The latest report screenshots were captured from that emulator run on 5 June 2026, not from the older concept mockup.

## 2. Introduction

Students often need quiet study spaces during peak periods, but public study-room availability is uncertain before they arrive. A student may spend time travelling to a room and only discover that seats are full after reaching the location. Seat handover is also informal: when one student leaves, another student may not know which seat is becoming available.

EasyStudy responds by turning seat availability and handover into a structured mobile workflow. The app focuses on room-level discovery, private seat registration, student verification, release queues, queue acceptance, completed handover evidence, and profile history. The project combines content from 4229M, 4231, and 4213: system analysis and testing, mobile/backend implementation, Firebase boundary planning, and UI/UX design.

## 3. Requirements

### Functional Requirements

- Users can sign in through a local demo path in Expo Go and through Firebase Google Sign-In in the native-build boundary.
- Users can search and filter public library study rooms by area, name, address, and occupancy signal.
- Users can verify their student identity by uploading a student-card photo; verified users can register seats with seat-photo verification waived.
- Users can register their current seat privately and release it to a queue when they are leaving.
- Queue students can view released seats, accept a queue offer, and complete handover confirmation.
- The system records notifications, profile evidence, successful claims, shared seats, and availability reports.
- Admin/demo endpoints can reset and seed a stable demonstration state for midterm screenshots.
- Users can open Settings to switch between Traditional Chinese and English interface copy.

### Non-Functional Requirements

- The Expo Go demo must be repeatable on the Android emulator without a real Google account.
- The backend API must validate state transitions and keep demo data consistent.
- The UI must be readable in light mode, modern enough for 4213 UI/UX evidence, and safe for screenshot submission.
- Native-only features, including Firebase Google Sign-In and Android local AI verification, must be isolated behind rollback-safe boundaries.

### Changes Since Initial Report

- The initial report proposed AI image verification for seat or availability reports; the midterm prototype splits this into seat-photo verification and student-card identity verification.
- The initial report described Firebase and Android as the intended implementation environment; the current report separates the Expo Go classroom demo, local JSON backend state, Firebase Google Sign-In boundary, and Android native verifier boundary.
- The app now includes practical demo support that was not in the initial report: demo seed, one-emulator completed-handover helper, room search/filter/sort/favourites, and bilingual settings.

## 4. Problem Analysis

### Entity Relationship Diagram

The ERD models users, rooms, seats, seat sessions, releases, queue entries, handovers, notifications, and availability reports. The current implementation also extends the user profile with student-verification status, trusted student flags, favourite rooms, and recent verification evidence. The diagram source is stored in `docs/diagrams/erd.mmd`; the rendered image is `docs/diagrams/erd.png`.

### Data Flow Diagram

The context diagram shows EasyStudy between the student, Firebase Auth, storage, and public library room data. The Level 0 DFD follows the classroom Visual Paradigm examples with numbered processes, D1-D4 data stores, external entities, and labelled one-way data flows. The Level 1 DFD focuses on the seat handover workflow from seat owner release to queue student confirmation.

Diagram files:

- `docs/diagrams/dfd-context.png`
- `docs/diagrams/dfd-level0.png`
- `docs/diagrams/dfd-level1-handover.png`

## 5. Detailed Design

### Data Design

The data model is centred on users, rooms, seats, sessions, releases, queue entries, handovers, reports, notifications, and verification results. The user record now stores student ID, student-verification status, trusted-student state, favourite rooms, shared-seat counts, claim counts, and profile evidence. The classroom demo uses local JSON storage for repeatable testing, while Firebase/Firestore remains a deployment boundary for the next native-build phase.

### Software and Hardware Architecture

The mobile app is built with React Native, Expo, and TypeScript. The backend is built with FastAPI and tested with pytest. During emulator testing, Expo Go loads the bundle from Metro on port `8082`, and the Android emulator reaches the Mac backend through `10.0.2.2:8016`.

### System Design

The main flow is login, room discovery, optional student-card verification, seat registration, release queue, queue acceptance, handover confirmation, notification update, and profile evidence. If a user has passed student verification, the backend can waive seat-photo verification during seat registration; otherwise the app sends a seat-photo verifier result or demo fallback. The demo seed endpoint creates a known state so the presentation can start from a stable queue scenario.

### Local AI and Firebase Boundary

Firebase Google Sign-In is implemented as a native-build path, but Expo Go cannot load the native Google Sign-In module. Android local AI verification is behind a feature flag and remains Android-only for the current prototype. The verifier contract supports both `seat` and `student_card` checks. Unsupported runtimes return a controlled fallback instead of breaking the main workflow.

## 6. User Interface and Progress

### UI Design

The current UI uses a library-blue and teal identity, a simplified modern logo, readable cards, clear status labels, and a bottom-tab structure. The bottom navigation now includes a Settings entry, where users can switch between Traditional Chinese and English and choose the appearance mode. The screenshot set now comes from the latest Android emulator run rather than the previous concept image.

### Implementation Progress

- Verified: Expo Go demo path, local/demo login, backend demo seed, Android emulator route, and completed handover helper.
- Implemented: room discovery, student identity verification, seat registration, release and queue, handover records, availability reports, notifications, and bilingual settings.
- In progress: real Firebase Google Sign-In and native Android local AI verification on supported devices.
- Fallback ready: Figma handoff package, design tokens, manual test flow, and screenshot checklist.

Runtime screenshot files:

- `docs/screenshots/01-home-current.png`
- `docs/screenshots/05-release-queue.png`
- `docs/screenshots/07-profile-result.png`

## 7. Testing and Evidence

### Testing Method

The project includes `./scripts/verify-demo.sh`. This script runs backend demo-flow tests, mobile TypeScript checking, design-token validation, and Figma preview asset checking. Manual evidence also checks the student-card and seat-photo verification paths, Expo Go fallback behaviour, language settings, and emulator screenshots captured from the current app screens.

### Evidence Package

The deliverables folder includes the midterm report, presentation deck, Chinese speaking script, and peer-review drafts. The docs folder includes manual test flow, screenshot checklist, local verification notes, diagrams, and emulator evidence screenshots.

### Course Content Mapping

- 4229M: SDLC, system boundaries, DFD, testing, version control, rollback-safe feature flags, and AI verification limits.
- 4231: mobile app workflow, backend API, Firebase Auth boundary, CRUD-style state changes, and API validation.
- 4213: UI/UX flow, visual system, bilingual interface settings, prototype evidence, accessibility, and design handoff.

## 8. Critical Evaluation and Next Steps

### Problems and Difficulties

The main difficulty is separating demo-proven features from native-only features. Expo Go proves the product workflow, but it does not prove native Firebase Google Sign-In. Real Google Sign-In still needs a native build, OAuth client configuration, SHA fingerprints, and a real Google account.

Another difficulty is local AI verification. Android can be tested through an AICore or Gemma-style verifier path, but iOS requires a separate future design. The midterm version therefore keeps Android local verification as a prototype boundary and does not claim iOS parity. The student-card verification also remains a prototype trust feature; it checks a submitted card image in the app flow, but it is not yet connected to an official school identity database.

### Suggested Progression Route

- Build an Android development or production build for Firebase Google Sign-In testing.
- Confirm Firebase project settings, OAuth client IDs, package name, and SHA fingerprints.
- Continue Android local AI verification behind the current feature flag.
- Decide whether student-card verification should stay as AI-assisted photo checking or later connect to a stricter school-account/Firebase rule.
- Add the latest student verification and bilingual settings screenshots before freezing the final report.
- Expand the Figma handoff into a real editable Figma file if tooling access becomes available.
- Freeze final demo screenshots only after the software demo is stable.

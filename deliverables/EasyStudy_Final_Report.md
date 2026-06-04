# EasyStudy Final Report

## Group 1 Members

| English name | Chinese name | Main contribution draft |
| --- | --- | --- |
| AU Chun Ngai | 歐駿毅 | Firebase/auth coordination, backend review, demo verification support |
| OU Qixi | 歐啟熙 | integration lead, Expo Go workflow, UI/logo polish, documentation, GitHub packaging |
| CHAN Chun Hei | 陳俊熹 | API/data-flow testing, handover workflow checks, report evidence support |
| LAU Wai Shing | 劉煒承 | UI/UX review, usability evidence, presentation and peer-review preparation |

## Executive Summary

EasyStudy is a React Native Expo + FastAPI prototype for public library study-room seat discovery and responsible seat handover. The current submission focuses on an Expo Go classroom demo that can be repeated without depending on native Firebase or device AI availability. The app includes local/demo login, room discovery, seat registration, release queues, handover confirmation, availability reporting, notifications, profile evidence, a rollback-safe local AI verifier contract, and a Figma/UI handoff package.

## Problem And Objectives

Students often need study spaces during peak periods, but public study-room availability is uncertain. EasyStudy aims to reduce wasted search time and make seat handover fairer by letting a leaving student release a seat to a queue student while avoiding public exposure of exact occupied seats.

Project objectives:

- Build a mobile-first study-room workflow that can run in Expo Go.
- Provide a backend API for users, rooms, sessions, queues, reports, notifications, and handovers.
- Support a Firebase Google Sign-In path while keeping Expo Go fallback honest.
- Prototype local AI verification without forcing unsupported devices to fail.
- Produce UI/UX evidence, Figma handoff assets, and repeatable submission checks.

## Feature Completion Matrix

| Feature / optimization | Status | Evidence |
| --- | --- | --- |
| Expo Go demo path | Complete | npm run android launches Expo Go on Metro 8082; Android emulator uses 10.0.2.2:8016. |
| Local/demo login | Complete | Expo Go button uses local login so the main workflow is not blocked by native Google modules. |
| Demo seed | Complete | One-tap endpoint creates seat owner, queue student, releasing seat, queue state, and notifications. |
| Room discovery | Complete | Search, district/region filtering, sorting, favorite rooms, and live occupancy summary. |
| Seat registration | Complete | Seat map, selected seat, student verification waiver, and photo verification fallback. |
| Release and queue | Complete | Seat owner releases a seat; queue student joins, accepts, and confirms handover. |
| Screenshot-ready demo helper | Complete | POST /api/admin/demo-complete lets one emulator capture a completed handover profile without switching accounts. |
| Handover records | Complete | Profiles show completed handover records, successful claims, and shared-seat counts. |
| Availability report | Complete | Users can report low/medium/high occupancy and room cards reflect live report data. |
| Notifications | Complete | Release, queue, promotion, expiry, and handover notifications are modeled in the API. |
| Firebase Google Sign-In | Configured boundary | Firebase Auth flow is implemented, but real sign-in needs native build, OAuth client, SHA fingerprints, and a real Google account. |
| On-device AI verifier | Prototype boundary | Android AICore/Gemma-style verifier contract exists behind a feature flag; Expo Go returns unsupported and uses backend demo fallback. |
| Figma/UI handoff | Complete fallback | Figma MCP quota was blocked, so SVG import board, PNG preview, brand tokens, and design brief are provided. |
| Submission verification | Complete | ./scripts/verify-demo.sh checks 4 backend flow tests, TypeScript, design tokens, and Figma preview asset. |

## System Design

The system has four boundaries:

- Mobile app: Expo React Native UI, login, room discovery, seat flows, profile, and reports.
- Backend API: FastAPI service providing authentication, room data, seat sessions, releases, queues, handovers, reports, notifications, and admin demo seed/reset.
- Storage: local JSON for classroom demo; Firebase/Firestore boundary documented for configured deployment.
- Native integrations: Firebase Google Sign-In and Android local AI verification require native/development builds, not Expo Go.

## Course Content Mapping

| Course | Applied classroom concepts | Evidence in project |
| --- | --- | --- |
| 4229M | SDLC, DFD/system boundaries, testing, version control, AI verification boundaries | README, manual flow, Git commits, local verifier contract, backend tests, rollback-safe feature flag. |
| 4231 | Mobile app + cloud/backend API, Firebase Auth, CRUD/data persistence, API validation | React Native Expo app, FastAPI endpoints, local JSON/Firebase storage boundary, Firebase Google Sign-In configuration. |
| 4213 | UX/UI design, usability, visual design system, prototype evidence, accessibility | Figma import board, logo/color tokens, readable states, fallback login, screenshot checklist, mobile flows. |

## Testing And Evidence

The project now includes `./scripts/verify-demo.sh`, which runs:

- backend demo-flow tests using FastAPI TestClient;
- mobile TypeScript compilation;
- design token JSON validation;
- Figma preview asset existence check.

The evidence checklist in `docs/submission-evidence-checklist.md` also defines the screenshot order and final zip rules, following the same approach used in previous lab submissions: live proof first, package second. Two current emulator screenshots are kept under `docs/screenshots/`: the release queue screen and the completed profile result.

## Limitations And Future Work

- Expo Go proves the main product workflow, but it does not prove real Firebase Google Sign-In.
- Real Google Sign-In requires native build, configured OAuth client ID, Android package `com.easystudy.app`, SHA-1/SHA-256 fingerprints, and a real Google account.
- Android on-device AI verification is a prototype contract. iOS currently returns `unsupported` and uses backend fallback.
- Figma MCP was blocked by Education plan limits, so the project provides an importable SVG board, PNG preview, design brief, and brand tokens as a rollback-safe handoff.

## Conclusion

EasyStudy is ready for an Expo Go classroom demo and project presentation. The product flow is complete enough to show the core user journey and backend interaction, while the report and evidence package clearly separate proven demo functionality from native-build future work.

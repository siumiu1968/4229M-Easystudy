# EasyStudy Midterm Report

## Table of Contents

1. Group 1 Members
2. Executive Summary
3. Project Scope At Midterm
4. Problem And Objectives
5. Implementation Progress Matrix
6. System Design
7. Course Content Mapping
8. Testing And Evidence So Far
9. Risks And Remaining Work
10. Next Milestones
11. Conclusion

## Group 1 Members

| English name | Chinese name | Main contribution draft |
| --- | --- | --- |
| AU Chun Ngai | 歐駿毅 | Firebase/auth coordination, backend review, demo verification support |
| OU Qixi | 歐啟熙 | integration lead, Expo Go workflow, UI/logo polish, documentation, GitHub packaging |
| CHAN Chun Hei | 陳俊熹 | API/data-flow testing, handover workflow checks, report evidence support |
| LAU Wai Shing | 劉煒承 | UI/UX review, usability evidence, presentation and peer-review preparation |

## Executive Summary

EasyStudy is a React Native Expo + FastAPI prototype for public library study-room seat discovery and responsible seat handover. This midterm report records the current checkpoint: the Expo Go demo path is working, the main seat-handover workflow is implemented, and the project now has repeatable backend/mobile/design verification evidence. Native Firebase Google Sign-In and on-device AI verification are documented as next-stage work instead of being overclaimed as fully proven features.

## Project Scope At Midterm

The midterm scope is to prove the product concept, core mobile workflow, backend API contract, UI direction, and rollback-safe technical boundaries. The project currently prioritizes a classroom-ready Expo Go demo because it can be repeated on the Android Studio emulator without requiring a custom native build or a real Google account during presentation.

## Problem And Objectives

Students often need study spaces during peak periods, but public study-room availability is uncertain. EasyStudy aims to reduce wasted search time and make seat handover fairer by letting a leaving student release a seat to a queue student while avoiding public exposure of exact occupied seats.

Project objectives:

- Build a mobile-first study-room workflow that can run in Expo Go.
- Provide a backend API for users, rooms, sessions, queues, reports, notifications, and handovers.
- Support a Firebase Google Sign-In path while keeping Expo Go fallback honest.
- Prototype local AI verification without forcing unsupported devices to fail.
- Produce UI/UX evidence, Figma handoff assets, and repeatable submission checks.

## Implementation Progress Matrix

| Feature / optimization | Status | Evidence |
| --- | --- | --- |
| Expo Go demo path | Verified | npm run android launches Expo Go on Metro 8082; Android emulator uses 10.0.2.2:8016. |
| Local/demo login | Verified | Expo Go button uses local login so the main workflow is not blocked by native Google modules. |
| Demo seed | Verified | One-tap endpoint creates seat owner, queue student, releasing seat, queue state, and notifications. |
| Room discovery | Implemented | Search, district/region filtering, sorting, favorite rooms, and live occupancy summary. |
| Seat registration | Implemented | Seat map, selected seat, student verification waiver, and photo verification fallback. |
| Release and queue | Implemented | Seat owner releases a seat; queue student joins, accepts, and confirms handover. |
| Screenshot-ready demo helper | Implemented | POST /api/admin/demo-complete lets one emulator capture a completed handover profile without switching accounts. |
| Handover records | Implemented | Profiles show completed handover records, successful claims, and shared-seat counts. |
| Availability report | Implemented | Users can report low/medium/high occupancy and room cards reflect live report data. |
| Notifications | Implemented | Release, queue, promotion, expiry, and handover notifications are modeled in the API. |
| Firebase Google Sign-In | In progress | Firebase Auth flow is implemented, but real sign-in still needs native build, OAuth client, SHA fingerprints, and a real Google account. |
| On-device AI verifier | Prototype boundary | Android AICore/Gemma-style verifier contract exists behind a feature flag; Expo Go returns unsupported and uses backend demo fallback. |
| Figma/UI handoff | Fallback ready | Figma MCP quota was blocked, so SVG import board, PNG preview, brand tokens, and design brief are provided. |
| Submission verification | Checkpoint ready | ./scripts/verify-demo.sh checks 4 backend flow tests, TypeScript, design tokens, and Figma preview asset. |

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

## Testing And Evidence So Far

The project currently includes `./scripts/verify-demo.sh`, which runs:

- backend demo-flow tests using FastAPI TestClient;
- mobile TypeScript compilation;
- design token JSON validation;
- Figma preview asset existence check.

The evidence checklist in `docs/submission-evidence-checklist.md` also defines the screenshot order and zip rules, following the same approach used in previous lab submissions: live proof first, package second. Two current emulator screenshots are kept under `docs/screenshots/`: the release queue screen and the completed profile result.

## Risks And Remaining Work

- Expo Go proves the main product workflow, but it does not prove real Firebase Google Sign-In.
- Real Google Sign-In requires native build, configured OAuth client ID, Android package `com.easystudy.app`, SHA-1/SHA-256 fingerprints, and a real Google account.
- Android on-device AI verification is a prototype contract. iOS currently returns `unsupported` and uses backend fallback.
- Figma MCP was blocked by Education plan limits, so the project provides an importable SVG board, PNG preview, design brief, and brand tokens as a rollback-safe handoff.

## Next Milestones

- Build a development or production Android build to test real Firebase Google Sign-In.
- Confirm Firebase project settings, OAuth client IDs, and SHA fingerprints with the project owner account.
- Expand the UI handoff into a real editable Figma file if Figma MCP or manual import becomes available.
- Decide whether the later submission should keep Expo Go as the main demo path or include a native Android build as additional evidence.
- Refine report screenshots and presentation flow after the software demo is frozen.

## Conclusion

At midterm, EasyStudy has moved from concept into a working Expo Go prototype with backend evidence, UI handoff assets, and a clear technical roadmap. The next phase should focus on native Firebase verification, optional Android AI verification, screenshot polish, and presentation refinement.

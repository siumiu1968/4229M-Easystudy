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

1. Title and Overview ...... 3
2. Problem Statement ...... 5
3. Objectives ...... 6
4. Target Audience ...... 7
5. Technical Approach ...... 8
6. Implementation Progress ...... 9
7. Testing and Evidence ...... 12
8. Challenges and Next Steps ...... 14

## 1. Title and Overview

### Project Name

The project name is EasyStudy. It is a React Native Expo mobile application with a FastAPI backend for students who need to find public library study-room seats and manage seat handover in a fairer way.

### Brief Description

EasyStudy helps a user search study rooms, check availability signals, register a current seat privately, release a seat, join a queue, accept a seat offer, confirm handover, and review the completed record in the profile page.

The midterm version focuses on a repeatable Expo Go demonstration. The app can run on the Android Studio emulator through Metro and connect to the local backend through `10.0.2.2:8016`. Native Firebase Google Sign-In and local device AI are treated as technical boundaries that need a development or production build before final verification.

## 2. Problem Statement

### Real-World Need

Students often need a quiet study space during peak periods, but public study-room availability is uncertain before they arrive. A student may spend time travelling to a room and only discover that seats are full after reaching the location.

### App Response

EasyStudy responds by turning seat availability and handover into a simple mobile workflow. Instead of showing every occupied seat publicly, the app focuses on room-level availability, private seat registration, release queues, and handover confirmation.

## 3. Objectives

### Main Goals

The main goal is to prove that a mobile app can reduce wasted search time and make study-room seat handover more organised.

### Feature Objectives

- Let users search and filter public library study rooms.
- Let a current user register a seat without exposing unnecessary private details.
- Let a leaving user release a seat to a queue student.
- Let a queue student accept and confirm the handover.
- Keep notifications, profile records, and availability reports visible for demo evidence.
- Keep Firebase and local AI verification honest by documenting what Expo Go can and cannot prove.

## 4. Target Audience

### Primary Users

The primary users are students who use public libraries, school study rooms, or similar shared study spaces during busy periods.

### Secondary Users

Secondary users include classmates and project assessors who need to test the demo workflow through Expo Go without preparing native build credentials.

### User Characteristics

The expected user prefers short mobile actions, clear status labels, readable room cards, and predictable navigation. The UI is designed around quick scanning rather than long forms.

## 5. Technical Approach

### Tools and Frameworks

The mobile app is built with React Native, Expo, and TypeScript. The backend is built with FastAPI and tested with pytest. The project also includes Firebase Auth integration code, design tokens, local verifier scaffolding, and scripts for repeatable verification.

### API and Storage

The backend provides API endpoints for authentication, rooms, seat sessions, releases, queues, handovers, reports, notifications, and admin demo setup. The classroom demo uses local JSON storage so the flow can be repeated without cloud setup. Firebase and Firestore remain documented deployment boundaries.

### Navigation and Design

The app flow includes login, room discovery, room detail, seat registration, release queue, reports, notifications, and profile evidence. The UI uses a modern library-blue and teal visual system, updated logo assets, and a fallback Figma handoff package.

## 6. Implementation Progress

### Current Workflow

At midterm, the Expo Go workflow is working from login to completed handover evidence. The demo seed creates a seat owner, queue student, releasing seat, queue state, and notifications. A screenshot-ready helper can also complete the handover state on one emulator so the profile page shows completed evidence.

### Completed and In-Progress Features

- Verified: Expo Go demo path, local/demo login, backend demo seed, and Android emulator route.
- Implemented: room discovery, seat registration, release and queue, handover records, availability reports, and notifications.
- In progress: real Firebase Google Sign-In, because Expo Go cannot load the native Google Sign-In module.
- Prototype boundary: Android local AI verification behind a feature flag; Expo Go and unsupported platforms use fallback verification.

Figure 1. Release queue evidence is stored in `docs/screenshots/05-release-queue.png`.

Figure 2. Completed profile evidence is stored in `docs/screenshots/07-profile-result.png`.

## 7. Testing and Evidence

### Testing Method

The project includes `./scripts/verify-demo.sh`. This script runs backend demo-flow tests, mobile TypeScript checking, design-token validation, and Figma preview asset checking.

### Evidence Package

The deliverables folder includes the midterm report, presentation deck, Chinese speaking script, and peer-review drafts. The docs folder includes manual test flow, screenshot checklist, local verification notes, and emulator evidence screenshots.

### Course Content Mapping

- 4229M: SDLC, system boundaries, testing, version control, rollback-safe feature flags, and AI verification limits.
- 4231: mobile app workflow, backend API, Firebase Auth boundary, CRUD-style state changes, and API validation.
- 4213: UI/UX flow, visual system, prototype evidence, accessibility, and design handoff.

## 8. Challenges and Next Steps

### Potential Roadblocks

The main technical roadblock is that Expo Go proves the product workflow but does not prove native Firebase Google Sign-In. Real Google Sign-In still needs a native build, OAuth client configuration, SHA fingerprints, and a real Google account. Local AI verification is also platform-specific and needs native runtime testing.

### Solutions

The project keeps these risky parts behind safe boundaries. The demo uses local login and backend verification fallback, while the native Firebase and local AI paths remain documented future work. This keeps the midterm demo stable and allows rollback if native modules fail.

### Next Steps

- Build an Android development or production build for Firebase Google Sign-In testing.
- Confirm Firebase project settings, OAuth client IDs, package name, and SHA fingerprints.
- Expand the Figma handoff into a real editable Figma file if tooling access becomes available.
- Refine final screenshots and presentation flow after the software demo is frozen.

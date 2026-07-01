# EasyStudy UX Audit Notes - 2026-07-02

## Scope

- Reviewed the signed-in Android emulator flow as a seat seeker and seat occupant.
- Focused on first-screen density, search discoverability, release-seat flow, account menu behavior, and written Chinese copy.
- References used: NN/g progressive disclosure, NN/g mobile onboarding/login guidance, Material card hierarchy guidance, and waitlist/queue app patterns.

## Findings Applied

- Home screen now surfaces search before secondary guidance, so users can immediately find a library or district.
- The quick-start area is now one primary action plus two secondary actions instead of three equal cards.
- Search mode hides hero, quick-start, stats, and flow disclosure so matching rooms appear directly below filters.
- Room "find seat" mode shows queueable releases before onsite reporting, matching the user's intent when finding a seat.
- Account menu now closes on every bottom-tab tap, including tapping the currently active tab.
- Visible Chinese copy was shortened and converted from Cantonese-style wording to written Chinese.
- Backend notification copy was also converted to written Chinese because it appears in the app notification feed.
- Main vertical scroll indicators are hidden to avoid a dark edge artifact in screenshots.

## Evidence

- `24-home-final.png` - final home hierarchy, search-first layout, primary quick action.
- `12-search-results-after-fix-ready.png` - search results appear immediately without being buried below hero content.
- `07-find-reordered-ready.png` - find-seat mode prioritizes release queue list before field reports.
- `08-register-flow.png` - register-seat mode keeps the private seat-map flow.
- `23-menu-closed-after-same-tab.png` - account menu closes after bottom-tab interaction.

## Verification

- `node mobile/node_modules/typescript/bin/tsc --noEmit --pretty false -p mobile/tsconfig.json`
- `python3 -m py_compile backend/main.py`
- `./scripts/verify-demo.sh`


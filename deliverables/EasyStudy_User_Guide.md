# EasyStudy User Guide
This guide explains how a student uses the final EasyStudy prototype.
## 1. Start and Login
Step 1. Open the EasyStudy app in an Android development or production build.
Step 2. On first use, complete the welcome screen, Cloudflare human check, email verification code, and Aulama ID registration form.
Step 3. Enter Aulama ID email and password, restore an existing session, or choose Sign in with Google.
Step 4. If Google account setup is unavailable during testing, record the issue as a native boundary and use Aulama ID email/password or guest browsing for the rest of the demo.
## 2. Search and Favourite a Study Room
Step 1. Open the Home/Search tab.
Step 2. Check the greeting, current district, room cover cards, and random study slogan on the home page.
Step 3. Enter a study-room name, district, or region in the search card.
Step 4. Use district/region filters, favourites, and people-count sorting to compare occupancy.
Step 5. Tap Nearest if you want EasyStudy to ask for location permission and sort study rooms from near to far.
Step 6. Tap a study-room card to open its room detail and seat workflow.
Step 7. Tap the favourite control to save a study room and make it easier to select next time.
## 3. Verify Student Status
Step 1. Open Profile or the verification entry.
Step 2. Expand the student verification card and upload a clear student-card image.
Step 3. Wait for the full-screen loading result. A successful result shows the student name and school; an unclear result moves to manual review.
Step 4. Check that the profile shows verified, rejected, pending/manual review, or unsupported fallback result. Backend AI may use DashScope/Qwen-VL when configured.
## 4. Register, Release, Queue, and Handover
Step 1. Select a room and register the current seat.
Step 2. When preparing to leave, create a release offer. The default release time is 10 minutes and can be adjusted upward; this gives other users time to arrive.
Step 3. The queue student opens the release and accepts the active claim.
Step 4. Owner and queue student confirm the handover.
Step 5. Open Profile to check the completed handover record.
## 5. Handover Report and Appeal
Step 1. If a handover problem occurs, submit a report with a reason and image evidence where possible. A report can only be submitted once for the same case.
Step 2. AI reviews the evidence and returns a confidence result. Valid reports deduct 10 trust points once; unclear reports can move to manual review.
Step 3. Check whether the case is marked open, reviewing, resolved, rejected, or closed.
Step 4. Submit an appeal if the user disagrees with the report outcome.
## 6. Availability Report
Step 1. Open the selected room.
Step 2. Submit low, medium, or high occupancy.
Step 3. Return to the room list and check the updated occupancy signal.
## 7. Ask AI and Admin
Step 1. Tap the centre Ask AI action to open Aulama CHAT for study support.
Step 2. Admin users can open the Admin dashboard to review student-verification cases and uploaded images, remove a verification for retesting, review reports/appeals, users, active sessions, demo robot state, and occupancy trends.
## 8. Settings and Focus Tools
Step 1. Use the bottom navigation for Home, Release, Focus, and Me, with the centre Ask AI action for Aulama CHAT.
Step 2. Open Settings from the header gear icon to switch English / Traditional Chinese and appearance.
Step 3. Open Focus to use the 25/5 Pomodoro timer.
Step 4. Choose Silent, Library ambience, or Rain focus. Library ambience and Rain focus play short local loop audio in the foreground; leaving the Focus page stops playback.

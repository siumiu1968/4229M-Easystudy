
# ITP4231 EA Checklist

Mapped against the Moodle EA guideline:

- Written proposal: `EasyStudy_ITP4231_Project_Proposal.pdf`.
- Backend service: FastAPI backend in `backend/main.py`.
- API communication: React Native / Expo mobile app calls backend over HTTP.
- Remote/persistent storage: MySQL is configured as the SQL database backend for shared EasyStudy state.
- Docker/containerization: backend Dockerfile is included under `backend/Dockerfile`; local Compose setup is included in `docker-compose.yml`, with MySQL, FastAPI API, and React Native Web served by nginx through `mobile/Dockerfile.web`.
- Docker purpose: the MySQL database, API runtime, Node/Expo web export runtime, nginx static server, ports, environment variables, and persistent MySQL data volume are packaged so another machine can reproduce the demo with one command.
- Major backend/storage features: Aulama/Firebase token auth, study-room search, availability reports, seat session registration, release queue, handover confirmation, report/appeal review, admin dashboard, and profile records.
- AI/backend evidence: DashScope/Qwen-VL image verification and handover-evidence review are documented as server-side AI when a valid key is configured.
- UI/UX: final mobile UI screenshots and 4213 design package are provided separately.
- Demo video: live presentation is primary; Moodle may require a public/unlisted YouTube link, not only a local MP4 backup.

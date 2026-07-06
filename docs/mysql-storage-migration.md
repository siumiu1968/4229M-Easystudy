# EasyStudy MySQL Storage Migration

## What Changed

EasyStudy now supports a MySQL-backed storage mode for the FastAPI backend.
When `EASYSTUDY_STORAGE_BACKEND=mysql` is set, the backend stores shared app
state in the MySQL table `easystudy_state_documents`.

The Docker Compose stack now starts three services:

- `mysql`: MySQL database with persistent Docker volume.
- `api`: FastAPI backend using the MySQL connection URL.
- `web`: React Native Web export served by nginx.

The existing local JSON storage path is kept as a developer fallback only. The
coursework/report storage description should refer to MySQL.

## Why This Change Was Made

The ITP4231 requirement asks for remote persistent storage using SQL or NoSQL.
MySQL matches the taught course content and is easier to explain in the report
than PostgreSQL for this project.

MySQL also gives EasyStudy a clearer production path for:

- users and Aulama ID identity records;
- seat sessions and release offers;
- one-to-one handover records;
- reports, appeals, notifications, and admin reviews;
- future analytics on study-room occupancy.

## How To Run With Docker Compose

From the repository root:

```bash
docker compose up --build
```

Default services:

- Web: `http://localhost:8080`
- API: `http://localhost:8016/api`
- API health: `http://localhost:8016/api/health`
- MySQL: `127.0.0.1:3306`

Default local MySQL values are defined in `docker-compose.yml` and can be
overridden with environment variables or `backend/.env.docker`.

## Migration From Existing JSON State

If an existing `backend/data/easystudy_state.json` should be imported into
MySQL:

```bash
python3 scripts/migrate-json-to-mysql.py \
  --database-url mysql+pymysql://easystudy:easystudy_password@127.0.0.1:3306/easystudy
```

The script creates the state table if needed and writes the JSON document to
`easystudy_state_documents`.

## Schema Files

- `backend/mysql_schema.sql` is the MySQL schema source.
- Generated submission packages copy this file to
  `database/easystudy_schema.sql`.

The first table is used by the current backend for stable migration:

- `easystudy_state_documents`

The remaining tables map the main EasyStudy entities for database review and
future row-by-row storage migration:

- `users`
- `auth_identities`
- `rooms`
- `favorite_rooms`
- `seat_sessions`
- `release_offers`
- `handover_records`
- `handover_chat_messages`
- `availability_reports`
- `student_verification_reviews`
- `user_reports`
- `appeals`
- `notifications`
- `admin_actions`

## Fallback Boundary

The code still has local JSON fallback so development does not break if a local
machine has no MySQL running. This fallback is for developer resilience only and
does not need to be presented as the final coursework database design.

## Final Package Boundary

The aggregate `EasyStudy_All_Courses_Final_Submission.zip` excludes the three
course-specific zip packages when it is generated. Those zip packages are already
tracked separately under `deliverables/final-submission/`. Including them again
inside the aggregate archive duplicated the same content and pushed the file
above GitHub's 100 MB single-file limit.

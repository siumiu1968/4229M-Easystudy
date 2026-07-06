
# EasyStudy Database Submission Note

EasyStudy uses a FastAPI backend with MySQL persistence for the deployed/coursework SQL database path.
The Docker Compose stack includes a `mysql` service and the backend stores shared
application state in the MySQL `easystudy_state_documents` table. The schema file
also includes relational tables for users, rooms, seat sessions, release offers,
handovers, reports, appeals, notifications, student-verification reviews, and admin actions.

Included files:

- `database_export.json`: current state export, if available at generation time.
- `easystudy_schema.sql`: MySQL schema used for state persistence and ERD/table review.

Aulama ID/Firebase token auth is used as the authentication provider boundary.
The app data is handled by the EasyStudy FastAPI API and persisted through MySQL.

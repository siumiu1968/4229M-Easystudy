
# EasyStudy Database Submission Note

EasyStudy final demo uses a FastAPI backend with JSON persistence at `backend/data/easystudy_state.json`.
It is not a production SQL database in the current proof build.

Included files:

- `database_export.json`: current local demo data export, if available at generation time.
- `easystudy_schema.sql`: schema-only SQL mapping of the ERD entities for teacher review if a `.sql` file is required.

Aulama ID/Firebase token auth is used as the authentication provider boundary. The final demo evidence keeps the active storage claim as the VPS/local JSON store. SQL/Postgres or another managed database is the planned production-style storage migration path.

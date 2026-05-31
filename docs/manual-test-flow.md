# EasyStudy Manual Test Flow

1. Reset backend state: `curl -X POST http://127.0.0.1:8000/api/admin/reset`.
2. Open the app and register User A with email and password.
3. On Home, confirm live data shows `No data`.
4. Open Queue for seat 12 and tap `Check in`.
5. Tap `10 MIN` to mark leaving soon.
6. Register or log in as User B on another device/session.
7. User B opens the same seat and taps `Join queue`.
8. User A taps `Release seat`.
9. User B taps `Accept claim`, then `Confirm arrival`.
10. User B can submit an availability report from Report.

Firebase storage is enabled when `FIREBASE_CREDENTIALS` points to a Firebase service-account JSON. Without it, the API uses `backend/data/easystudy_state.json` for local testing.

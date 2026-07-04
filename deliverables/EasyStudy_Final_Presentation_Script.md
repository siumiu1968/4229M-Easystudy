# EasyStudy Final Presentation Script

語言：中文；每位組員都有 present 部分。

## OU Qixi / 歐啟熙 (Slide 1-5)
大家好，我哋係第一組。今日介紹 Final 版 EasyStudy。EasyStudy 係一個俾學生搵公共圖書館自修室、登記自己而家坐緊嘅位、釋放座位、排隊同完成交接嘅 mobile prototype。因為呢個 project 同時對應 ITP4229M、ITP4231 同 ITP4213，所以今次我哋唔只講 app 功能，亦會講點樣將 UI/UX、mobile cloud/backend、同 AI project management 嘅課程內容用返喺系統入面。

## OU Qixi / 歐啟熙 (Slide 6-8)
Final 版嘅核心功能包括 Aulama ID login、study room search、favourite、最近排序、student verification、seat registration、release queue、handover record、report appeal、notifications、Ask AI、Admin dashboard、settings language switch，同新加入嘅 Focus tools。Focus tools 入面有 25/5 Pomodoro timer，同 Silent、Library ambience、Rain focus 三個 study-sound option；Library ambience 同 Rain focus 會播放本機短循環音訊。呢部分係本機狀態，唔影響 backend，所以 demo 風險低。

## LAU Wai Shing / 劉煒承 (Slide 9-10 + Demo)
而家我哋會做 live demo。正式登入入口係 Aulama ID email/password，同下面嘅 Google account option；如果現場 native Google account setup 卡住，我哋會清楚標明 Firebase native proof 未完成，而唔會當成已經登入成功。Demo 會展示 study-room search、定位排序、release queue、accept handover、profile record、Settings 語言切換、Ask AI affordance 同 Focus tools。

## CHAN Chun Hei / 陳俊熹 (Slide 11-14)
系統設計方面，mobile app 用 React Native、Expo 同 TypeScript；backend 用 FastAPI；目前 demo state 用 VPS/local JSON，未來可以換成 SQL/Postgres 或其他 managed database。ITP4231 嘅 FastAPI、CRUD API、JSON response、Android client 連 backend、Docker、VPS deployment 同 cloud database 概念，對應到我哋嘅 backend API、admin/review API、health check、emulator 連 10.0.2.2、aulama.org/easystudy web deployment 同 future managed database boundary。ERD 同 DFD 就對應 ITP4229M 嘅 problem analysis 要求。

## AU Chun Ngai / 歐駿毅 (Slide 15-17)
工具同 boundary 要講清楚。ITP4213 嘅 Figma、sign-in experience、App Icon Design 同 larger-screen design，反映喺我哋嘅 Aulama ID login UI、logo/icon、bottom navigation、centre Ask AI、Settings 語言切換同英文 screenshot。Backend AI 用 DashScope/Qwen-VL 做學生證同交接證據初步判斷；Firebase Google Sign-In 目前 native Android app 可以開到 Google Play Services account setup，但未完成真 Google account token exchange，所以唔寫 completed。Android local verifier 方面，native module 係 callable，但 emulator 回傳 AICore unsupported，所以只能寫 rollback-safe fallback。

## AU Chun Ngai / 歐駿毅 (Slide 18-19)
測試方面，我哋用 verify-demo.sh 跑 backend flow tests、mobile TypeScript check、design token check；另外補咗 /api/health evidence。Critical evaluation 主要係 native dependency、official data source、physical seat enforcement、identity proof limitation，同三科要求同時整合嘅範圍控制。總結嚟講，EasyStudy Final 版已經可以展示完整 core product workflow，但 native Firebase 同 supported-device AI proof 會誠實寫成下一步。多謝大家，歡迎提問。

# EasyStudy Final Presentation Script

語言：中文；每位組員都有 present 部分。

## OU Qixi / 歐啟熙 (Slide 1-4)
大家好，我哋係第一組。今日介紹 Final 版 EasyStudy。EasyStudy 係一個俾學生搵公共圖書館自修室、登記自己而家坐緊嘅位、釋放座位、排隊同完成交接嘅 mobile prototype。今次匯報重點唔係重講初期 report，而係講由初期到 Final 我哋加咗咩、證明到咩、同埋邊啲 native 功能仍然係 boundary。

## OU Qixi / 歐啟熙 (Slide 5-8)
Final 版嘅核心功能包括 study room search、favourite、student verification、seat registration、release queue、handover record、notifications、settings language switch，同新加入嘅 Focus tools。Focus tools 入面有 25/5 Pomodoro timer，同 Silent、Library ambience、Rain focus 三個 study-sound mode。呢部分係本機狀態，唔影響 backend，所以 demo 風險低。

## LAU Wai Shing / 劉煒承 (Slide 9-10 + Demo)
而家我哋會做 live demo。Demo 會用 Expo Go 跑核心流程：先進入 app，載入 demo seed，睇 study-room search，然後展示 release queue，接受座位，再完成 handover，最後到 profile 睇 completed handover record。如果時間夠，會再展示 Settings 語言切換同 Focus tools。Demo 目標係證明主流程可以完成，而唔係現場做 Google account setup。

## CHAN Chun Hei / 陳俊熹 (Slide 11-14)
系統設計方面，mobile app 用 React Native、Expo 同 TypeScript；backend 用 FastAPI；目前 demo state 用 local JSON，未來可以換成 Firestore。ERD 將 User、Room、Seat、Seat Session、Release、Queue Entry、Handover、Notification、Availability Report 同 Verification Result 分開。DFD 就由 context、Level 0 到 Level 1 展示 authentication、search、seat registration、release queue、handover 同 availability report。

## AU Chun Ngai / 歐駿毅 (Slide 15-16)
Firebase 同 local AI 要講清楚 boundary。Firebase Google Sign-In 目前 native Android app 可以開到 Google Play Services account setup，但未完成真 Google account token exchange，所以唔寫 completed。Android local verifier 方面，native module 係 callable，但 emulator 回傳 AICore unsupported，所以只能寫 rollback-safe fallback，唔可以寫 Gemma 已完成接入。Qwen 同 Hugging Face 只列 future model evaluation。

## AU Chun Ngai / 歐駿毅 (Slide 17-18)
測試方面，我哋用 verify-demo.sh 跑 backend flow tests、mobile TypeScript check、design token check；另外補咗 /api/health evidence。Critical evaluation 主要係 native dependency、official data source、physical seat enforcement 同 identity proof limitation。總結嚟講，EasyStudy Final 版已經可以展示完整 Expo Go product workflow，但 native Firebase 同 supported-device AI proof 會誠實寫成下一步。多謝大家，歡迎提問。

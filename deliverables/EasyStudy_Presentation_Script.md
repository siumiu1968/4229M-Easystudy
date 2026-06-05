# EasyStudy 中文 Present 講稿

以下講稿配合 `deliverables/EasyStudy_Group1_Presentation.pptx` 使用，可按每張 slide 30 至 40 秒左右分配。

## 1. 開場

大家好，我哋係第一組。今日介紹嘅 project 叫 EasyStudy，係一個幫學生搵公共圖書館自修室座位、排隊同交接座位嘅手機 prototype。
## 2. 問題背景

我哋想解決嘅問題係：學生去自修室之前通常唔知道現場仲有冇位，可能白行一趟；而有人準備離開時，座位交接又主要靠口頭或即場碰運氣，唔夠公平亦難以驗證。
## 3. 解決方案

EasyStudy 將自修室搜尋、座位登記、釋出座位、輪候、交接確認、現場佔用率回報同通知整合成一個 mobile workflow，令學生可以更有秩序咁搵位同交接。
## 4. 使用流程

Demo 流程會由 Expo Go 本地登入開始，然後載入 demo seed、搜尋自修室、查看釋出座位、接受輪候、完成交接，最後在個人頁看到新座位同已完成嘅交接紀錄。
## 5. 系統架構

系統分成 mobile app、FastAPI backend、storage 同 native integration 幾個部分。Android emulator 透過 10.0.2.2:8016 連到 Mac 上嘅 backend；課堂 demo 用 local JSON 儲存狀態，而 Firebase/Firestore 係可配置嘅部署邊界。
## 6. 功能完成度

現時 Expo Go demo 可以展示核心功能：demo seed、自修室搜尋、篩選排序、座位登記、釋出與輪候、接受座位、完成交接、profile record、通知同現場回報。為咗避免截圖停留在半成品狀態，我哋亦加入咗 Demo 截圖助手去完成一部 emulator 嘅交接證據。
## 7. Firebase 登入邊界

Google 登入係按 Firebase Auth flow 設計：mobile 取得 Google credential，再換 Firebase ID token，最後交俾 backend 驗證。不過 Expo Go 不能載入 native Google Sign-In module，所以課堂 demo 用本地登入；真正 Google 登入要用 development build 或 production build 再驗證。
## 8. 本地 AI 驗證邊界

本地 AI 驗證用 feature flag 控制。Android native build 可以接 AICore 或 Gemma-style verifier；Expo Go、iOS 或未支援嘅裝置會回傳 unsupported，然後用 backend demo verification fallback。這樣可以做到 rollback-safe，不會因為 native module 問題令主流程壞掉。
## 9. UI / UX 設計

UI 方面我哋重新設計咗 logo，同時改善 light mode 配色，用 library blue、teal accent 同清楚嘅 status colour。Figma MCP quota 有限制，所以我哋提供 SVG import board、PNG preview、brand tokens 同 design brief 作為可回檔嘅 Figma handoff。
## 10. 測試與證據

測試方面，verify-demo.sh 會跑四個 backend flow tests、mobile TypeScript check、design token JSON check 同 Figma preview asset check。Android emulator 亦已實測 release queue 同 completed profile 截圖，證明交接結果不是 pending 或半成品。
## 11. 課程對應

呢個 project 對應三科內容：4229M 主要係 SDLC、系統邊界、測試同 AI verifier limitation；4231 主要係 mobile app、backend API、Firebase Auth 同資料驗證；4213 主要係 UX/UI flow、prototype、visual system 同 usability evidence。
## 12. 總結

總括而言，EasyStudy 已經可以用 Expo Go 做中期 presentation demo，亦有 midterm report、PPT、中文講稿、peer review draft 同 evidence package。未來工作會集中在 real Firebase Google Sign-In、native Android AICore/Gemma 測試，以及 iOS verifier 方案。

## 時間分配建議

- 目標長度：6 至 8 分鐘。
- 建議每張 slide 約 30 至 40 秒。
- 如果時間不足，可以縮短第 7、8 張關於 Firebase / AI 邊界的技術細節。

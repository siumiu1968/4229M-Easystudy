# EasyStudy 中期匯報中文講稿

配合 `deliverables/EasyStudy_Group1_Midterm_Presentation.pptx` 使用。講稿以廣東話口吻撰寫，現場可按老師要求調整速度，並保留一段 live demo 時間。

## 1. 開場

大家好，我哋係第一組。今次中期匯報會介紹 EasyStudy，由初期 report 之後到而家，個 app 更新咗啲乜、完成咗邊啲核心流程，同埋仲有咩需要留到 final development 再證明。

## 2. 時間分配

今次流程會先重溫問題背景，之後重點講初期 report 之後新增同修改嘅功能，中段預留 live demo，最後再講系統設計、測試證據、限制同下一步計劃。

## 3. 初期至中期的主要改動

同初期 report 比，EasyStudy 已經由一個 study-room availability concept，變成可以示範嘅 seat-handover prototype。新增內容包括座位登記、釋出座位、輪候、接受交接、雙方確認、profile record，同埋 Visual Paradigm 畫好嘅 DFD。

## 4. 系統範圍

我哋要講清楚 EasyStudy 唔係官方預約系統，亦唔會取代 LCSD 或 HKPL 自修室規則。今次中期範圍係幫學生搜尋自修室、收藏常用自修室、登記現時座位、釋出座位、排隊、確認交接同保存紀錄。

## 5. 自修室搜尋和收藏

而家 app 可以用英文介面搜尋自修室，按地區、使用情況同收藏狀態幫學生判斷應該去邊個自修室。呢個功能回應咗最初問題：學生出門前通常唔清楚自修室情況，容易白行。

## 6. 學生證驗證

初期 report 只係提過 AI 或相片驗證概念。中期版新增咗學生證驗證狀態，已驗證學生可以減少重複座位相片檢查。呢個設計提高可信度，但我哋唔會聲稱佢已連接官方學生身份資料庫。

## 7. 座位交接流程

而家交接唔再只係單方面按一下完成。流程包括 seat owner 確認離開、queue student 確認到達、系統配對交接證據、轉移 seat session，最後更新 profile statistics 同通知。呢個就係 Level 1 DFD 入面展示嘅核心流程。

## 8. UI / UX 更新

UI 方面，之前 light mode 顏色唔夠清晰，語言切換放喺登入頁亦唔合理。中期版改咗 logo、調整咗 library blue 同 teal accent 嘅配色，並將語言切換移入 Settings。報告入面嘅截圖亦已改用英文版 app。

## 9. Demo 流程

Demo 流程要保持集中。先展示 home/search screen，之後揀一個自修室、登記座位、建立 seat release、展示 queue state、接受釋出座位，最後完成交接並打開 profile record。重點係最後要見到 completed handover，而唔係 pending 狀態。

## 10. Demo 暫停頁

去到呢張 slide 時可以切換到 Android Studio emulator 或現場可用嘅 app 畫面。Demo 時唔需要花時間做 Google account setup；今次只需要證明核心 study-room handover workflow 可以跑通。

## 11. 系統架構

系統分成 mobile app、FastAPI backend、storage、Firebase Auth boundary 同 Android verifier boundary。Mobile app 透過 API 讀寫自修室、座位、輪候同交接資料；中期 demo 用 local JSON 保持可重播同可回檔，Firebase/Firestore 係之後部署邊界。

## 12. 問題分析文件

Report 入面已加入 ERD、Context DFD、Level 0 DFD 同 Level 1 handover DFD。ERD 將 user、study room、seat session、release、queue entry、handover、notification 同 availability report 分開；DFD 則展示外部系統、資料儲存同交接流程。

## 13. Firebase 邊界

Google Sign-In 係按 Firebase Auth 設計，但真正證明要用 development build 或 production build，並配置 Firebase project、OAuth client、Android package name 同 SHA fingerprint。所以中期匯報只會將佢列為 native-build boundary，唔會當成已完成嘅 live proof。

## 14. 本地 AI 驗證邊界

本地 AI 驗證方面，我哋設計咗 Android-first、rollback-safe 嘅 verifier boundary。未來可以接 AICore 或 Gemma-style local verifier；如果裝置或 runtime 唔支援，就回傳 unsupported，主流程仍然可以繼續。

## 15. 測試與證據

現時證據包括 backend flow tests、mobile TypeScript check、English emulator screenshots、release queue screenshot 同 completed profile screenshot。呢啲證據可以證明課堂示範流程，但唔會被誇大成 native Firebase 或 Android AI proof。

## 16. Critical Evaluation

主要限制有四個。第一，Firebase Google Sign-In 需要 native build。第二，Android local AI verifier 需要支援裝置或 native build。第三，公共自修室未必有官方 real-time occupancy API。第四，學生證驗證目前只是 prototype trust signal，不是官方身份驗證。

## 17. Project Plan

接下來要做嘅事係先 freeze 中期 evidence，確保 report、PPT、VP diagrams 同 screenshots 一致。之後做 Android development build，證明 Firebase Google Sign-In；再用支援裝置測 Android verifier；最後做 UAT、final screenshots、final report 同 final presentation。

## 18. 總結

總括而言，EasyStudy 已經可以示範 study-room discovery、seat registration、release queue、handover confirmation 同 profile record。中期 report 亦更新咗需求、ERD、DFD、設計、測試、限制同計劃。Final 階段會集中證明 native services 同完成更完整嘅 UAT。

## 建議比重

- Slide 1-2：開場同流程
- Slide 3-8：初期至中期嘅主要更新
- Slide 9-10：Demo
- Slide 11-15：系統設計同證據
- Slide 16-18：限制、計劃同總結

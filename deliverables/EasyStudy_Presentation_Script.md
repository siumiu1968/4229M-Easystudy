# EasyStudy 中期 / Interim 匯報中文講稿

配合 `deliverables/EasyStudy_Group1_Midterm_Presentation.pptx` 使用。以下係逐頁講稿同講者分配，方便每位組員各自負責自己嘅 slide。現場可以按老師要求調整速度，並保留一段 live demo 時間。

## 講者分配總覽

| Slide | 負責講者 | 內容 |
| --- | --- | --- |
| 1-2 | OU Qixi / 歐啟熙 | 開場、流程安排 |
| 3-4 | CHAN Chun Hei / 陳俊熹 | Initial 至 interim 改動、系統範圍 |
| 5 | LAU Wai Shing / 劉煒承 | 自修室搜尋和收藏 |
| 6 | AU Chun Ngai / 歐駿毅 | 學生證驗證 |
| 7 | CHAN Chun Hei / 陳俊熹 | 座位交接流程 |
| 8 | LAU Wai Shing / 劉煒承 | UI / UX 更新 |
| 9-10 | OU Qixi / 歐啟熙 | Demo 流程同切換 |
| 11-13 | CHAN Chun Hei / 陳俊熹 | 系統架構、DFD overview、ERD |
| 14-15 | AU Chun Ngai / 歐駿毅 | Authentication / Search、Seat Registration / Release Queue DFD |
| 16 | LAU Wai Shing / 劉煒承 | Handover / Availability Report DFD |
| 17-18 | AU Chun Ngai / 歐駿毅 | Firebase 同本地 AI 驗證邊界 |
| 19-20 | LAU Wai Shing / 劉煒承 | 測試證據、Critical Evaluation |
| 21-22 | OU Qixi / 歐啟熙 | Project Plan、總結 |

## Slide 1 - OU Qixi / 歐啟熙：開場

大家好，我哋係第一組。今次中期匯報會介紹 EasyStudy 由 initial report 之後到而家，點樣由概念變成一個可以示範嘅 study-room handover prototype。今日重點唔係重讀成份 report，而係交代目前做到啲乜、證據喺邊度、同埋邊啲仍然係 final 階段先可以正式證明。

## Slide 2 - OU Qixi / 歐啟熙：流程安排

今次流程會先簡短重溫問題背景，之後講 initial report 之後新增同修改嘅功能，包括搜尋、交接、學生證驗證同 UI 更新。中段會切換去 live demo，demo 完之後再返嚟講系統架構、ERD、DFD、測試證據、限制同下一步計劃。Firebase 同 Android local AI 會清楚當作 native-build boundary，唔會當成 Expo Go demo 已經證明。

## Slide 3 - CHAN Chun Hei / 陳俊熹：Initial 至 Interim 的主要改動

同 initial report 比，EasyStudy 已經由一個 study-room availability concept，變成可以示範嘅 seat-handover flow。新增內容包括自修室搜尋、收藏、座位登記、釋出座位、輪候、接受交接、雙方確認、profile record，同埋 report 入面已經加入 ERD、Context DFD、Level 0 DFD 同六張 Level 1 Visual Paradigm DFD。

## Slide 4 - CHAN Chun Hei / 陳俊熹：系統範圍

我哋要先講清楚，EasyStudy 唔係官方預約系統，亦唔會取代 LCSD 或 HKPL 自修室規則。今次 interim 範圍係幫學生搜尋自修室、收藏常用自修室、登記現時座位、釋出座位、排隊、確認交接同保存紀錄。物理執法、正式身份驗證、同 native Firebase / AI proof 都唔會喺中期過度聲稱。

## Slide 5 - LAU Wai Shing / 劉煒承：自修室搜尋和收藏

而家 app 可以用英文介面搜尋自修室，按地區、使用情況同收藏狀態幫學生判斷應該去邊個自修室。卡片會顯示 occupancy、容量、開放時間 context 同 favourite state。呢個功能回應咗最初問題：學生出門前通常唔清楚自修室情況，容易白行。

## Slide 6 - AU Chun Ngai / 歐駿毅：學生證驗證

Initial report 只係提過 AI 或相片驗證概念。Interim 版本新增咗學生證驗證狀態，作用係記錄一個 prototype trust signal，令通過驗證嘅學生可以減少重複座位相片檢查。呢個設計係為咗提高可信度，但我哋唔會聲稱佢已經連接官方學生身份資料庫；結果只係記錄喺 profile 入面，作為中期 prototype 的信任狀態。

## Slide 7 - CHAN Chun Hei / 陳俊熹：座位交接流程

而家交接唔再只係單方面按一下完成。流程包括 seat owner 確認離開、queue student 確認到達、系統配對交接證據、轉移 seat session，最後更新 profile statistics 同通知。呢個就係 Level 1 handover DFD 入面展示嘅核心流程。

## Slide 8 - LAU Wai Shing / 劉煒承：UI / UX 更新

UI 方面，之前 light mode 顏色唔夠清晰，語言切換放喺登入頁亦唔理想。Interim 版本改咗 logo、調整咗 library blue 同 teal accent 嘅配色，並將語言切換移入 Settings。Report 入面嘅截圖亦已改用英文版 Android emulator 畫面，令提交證據更一致。

## Slide 9 - OU Qixi / 歐啟熙：Demo 流程

Demo 流程要保持集中。先展示 home/search screen，之後揀一個自修室、登記座位、建立 seat release、展示 queue state、接受釋出座位，最後完成交接並打開 profile record。重點係最後要見到 completed handover，而唔係 pending 狀態。

## Slide 10 - OU Qixi / 歐啟熙：Demo 切換

去到呢張 slide 時可以切換到 Android Studio emulator 或現場可用嘅 app 畫面。Demo 時唔需要花時間做 Google account setup；今次只需要證明核心 study-room handover workflow 可以跑通。完成 demo 後，再返嚟第 11 頁講系統設計。

## Slide 11 - CHAN Chun Hei / 陳俊熹：系統架構

系統分成 mobile app、FastAPI backend、storage、Firebase Auth boundary 同 Android verifier boundary。Mobile app 透過 API 讀寫自修室、座位、輪候同交接資料；中期 demo 用 local JSON 保持可重播同可回檔，Firebase/Firestore 係之後部署邊界。

## Slide 12 - CHAN Chun Hei / 陳俊熹：問題分析文件

Interim report 入面已加入 Context DFD、Level 0 DFD、ERD 同多張 Level 1 DFD。呢頁先用 Context DFD 同 Level 0 DFD 交代系統邊界同主要 process group。Context DFD 顯示學生、Firebase Auth、study-room data 同 EasyStudy system 之間嘅資料流；Level 0 DFD 再拆出 authentication、search、seat registration、release queue、handover、availability report 同 notification 等流程。

## Slide 13 - CHAN Chun Hei / 陳俊熹：ERD 完整頁

因為 ERD 細圖會睇唔清楚，所以呢頁獨立放大。重點係話俾老師知 data model 已經包括 USER、AUTH_IDENTITY、ROOM、SEAT、SEAT_SESSION、RELEASE、QUEUE_ENTRY、HANDOVER、VERIFICATION_RESULT、NOTIFICATION 同 AVAILABILITY_REPORT。呢個 ERD 支持 app 入面嘅 seat registration、release queue、handover confirmation、verification 同 notification records。

## Slide 14 - AU Chun Ngai / 歐駿毅：Level 1 DFD - Authentication / Search

呢頁開始展示 Level 1 DFD，但唔需要逐粒字讀晒。第一組係 authentication 同 study-room search。Authentication 展示 Google token、Firebase Auth、user profile 同 session 建立；Search rooms 展示 search criteria、room catalogue、availability checking 同 formatted room list。

## Slide 15 - AU Chun Ngai / 歐駿毅：Level 1 DFD - Seat Registration / Release Queue

呢頁係座位登記同釋出輪候。Seat registration 展示學生提交 seat details，系統驗證 room and seat，再保存 active seat session。Release queue 展示 seat owner 釋出座位、queue student 加入或接受、queue record 更新、通知同 confirm handover 的入口。

## Slide 16 - LAU Wai Shing / 劉煒承：Level 1 DFD - Handover / Availability Report

呢頁係完成交接同 availability report。Handover 展示 owner confirmation、queue student confirmation、matched handover、transfer seat session、profile update 同 notifications。Availability report 展示學生提交 occupancy report，系統驗證、保存 report、更新 room catalogue，再回傳 report receipt。

## Slide 17 - AU Chun Ngai / 歐駿毅：Firebase 邊界

Google Sign-In 係按 Firebase Auth 設計，但真正證明要用 development build 或 production build，並配置 Firebase project、OAuth client、Android package name 同 SHA fingerprint。所以 interim 匯報只會將佢列為 native-build boundary，唔會當成已完成嘅 live proof。

## Slide 18 - AU Chun Ngai / 歐駿毅：本地 AI 驗證邊界

本地 AI 驗證方面，我哋設計咗 Android-first、rollback-safe 嘅 verifier boundary。未來可以接 AICore 或 Gemma-style local verifier；如果裝置或 runtime 唔支援，就回傳 unsupported，主流程仍然可以繼續。iOS 會係另一條 future path，唔會直接套用 Android 假設。

## Slide 19 - LAU Wai Shing / 劉煒承：測試與證據

現時證據包括 backend flow tests、mobile TypeScript check、English emulator screenshots、release queue screenshot 同 completed profile screenshot。呢啲證據可以證明課堂示範流程，但唔會被誇大成 native Firebase 或 Android AI proof。提交腳本亦會排除 secrets、dependencies 同 local env files。

## Slide 20 - LAU Wai Shing / 劉煒承：Critical Evaluation

主要限制有五個。第一，Firebase Google Sign-In 需要 native build。第二，Android local AI verifier 需要支援裝置或 native build。第三，公共自修室未必有官方 real-time occupancy API。第四，學生證驗證目前只是 prototype trust signal，不是官方身份驗證。第五，Visual Paradigm source/project file 最好保留作 editable evidence。

## Slide 21 - OU Qixi / 歐啟熙：Project Plan

接下來要做嘅事係先 freeze interim evidence，確保 report、PPT、VP diagrams 同 screenshots 一致。之後做 Android development build，證明 Firebase Google Sign-In；再用支援裝置測 Android verifier；最後做 UAT、final screenshots、final report 同 final presentation。

## Slide 22 - OU Qixi / 歐啟熙：總結

總括而言，EasyStudy 已經可以示範 study-room discovery、seat registration、release queue、handover confirmation 同 profile record。Interim report 亦更新咗需求、ERD、DFD、設計、測試、限制同計劃。Final 階段會集中證明 native services 同完成更完整嘅 UAT。多謝大家。

## 講者交接提醒

- 每位講者講完自己最後一頁時，簡短交俾下一位，例如「下一位交俾 AU 講驗證邊界」。
- DFD 同 ERD 頁唔需要逐粒字讀，講清楚圖嘅目的同主要資料流即可。
- Demo 如果臨場未能連線，就照第 9-10 頁講預設流程，再用 screenshots 補充證據。

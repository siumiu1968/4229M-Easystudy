# EasyStudy 25分鐘中期匯報講稿（更新版）

配合 `deliverables/EasyStudy_Group1_Midterm_Presentation.pptx` 使用。呢份講稿按最新 22 頁 PPT 更新，保留現場講法，但已修正第 8 頁內容，避免同最新 PPT 不一致。

## 講者分工總覽

| 講者 | 負責 Slide | 主講重點 |
| --- | --- | --- |
| OU Qixi / 歐啟熙 | 1-5 | 開場、流程、初期至中期改動、系統範圍、自修室搜尋和收藏 |
| LAU Wai Shing / 劉煒承 | 6-10 | 學生證驗證、座位交接、使用工具、Demo 流程與現場示範 |
| CHAN Chun Hei / 陳俊熹 | 11-16 | 系統架構、Context / Level 0 DFD、ERD、Level 1 DFD |
| AU Chun Ngai / 歐駿毅 | 17-22 | Firebase 邊界、本地 AI 驗證邊界、測試證據、限制、Project Plan、總結 |

## Part 1 - OU Qixi / 歐啟熙：背景、痛點與主要更新

### Slide 1：開場

大家好，我哋係第一組。今日會講我哋 EasyStudy 自修室 App 嘅中期進度。平時考試季節喺香港搵自修室有幾難，大家都心中有數。由第一份 report 到而家，EasyStudy 已經由一個初步構思，變成一個真係做到「搜尋自修室、登記座位、釋出座位、排隊同交接座位」嘅 prototype。今日我哋會直接講個 App 而家做到咩位，同埋背後系統係點運作。

### Slide 2：流程安排

今日個流程好直接。首先會交代 initial report 之後有咩新改動，包括自修室搜尋、收藏、學生證驗證、座位交接，同埋而家用咗邊啲工具去開發同測試。之後會留時間做 live demo，示範核心 workflow。Demo 完之後，再返嚟講系統架構、ERD、DFD、測試證據、技術限制同最後階段計劃。Firebase 同本地 AI 驗證會清楚當作 native-build boundary，唔會講到好似 Expo Go demo 已經完整證明晒。

### Slide 3：初步至中期的主要改動

對比返初期 report，EasyStudy 升級咗唔少。最初只係想做一個睇「有冇位」嘅功能，但後來我哋發現最麻煩其實係霸位、讓位同交接唔透明。所以而家加入咗完整座位交接流程。同學可以喺 App 搵自修室、收藏常用自修室、登記自己坐緊嘅座位，亦可以將座位釋出畀其他同學排隊。為咗支援呢啲操作，中期 report 入面亦加入咗 ERD、Context DFD、Level 0 DFD，同六張 Level 1 DFD，令系統分析比初期更加完整。

### Slide 4：系統範圍

講清楚少少定位，EasyStudy 唔係要取代 LCSD 或 HKPL 官方預約系統，亦唔係物理上阻止所有霸位情況。EasyStudy 嘅定位係學生互助平台，核心係幫學生搜尋自修室、收藏常用地點、登記現時座位、釋出座位、排隊、確認交接同保存紀錄。至於官方身份查核、正式雲端部署、native Firebase Google Sign-In、同 Android local AI proof，今次中期會列為邊界或者下一階段，而唔會過度聲稱已經完成。

### Slide 5：自修室搜尋和收藏

首先係搜尋同收藏功能。以前出門去自修室，可能去到先知冇位，白行一趟。而家可以用 App 按地區、名稱同使用情況去搵自修室。每張卡片都會顯示 occupancy、容量、開放時間 context 同 favourite state。用戶可以將常用自修室加入收藏，出門前望一望就可以更快決定去邊度。呢個功能回應咗最初問題：學生唔清楚自修室情況，所以需要一個可以快速掃描嘅 mobile workflow。

## Part 2 - LAU Wai Shing / 劉煒承：信任、交接、工具與 Demo

### Slide 6：學生證驗證

我係劉煒承，跟住講信任機制同現場 demo。同學互助最緊要係信任。Initial report 入面主要提過 AI 或相片驗證概念，今次中期版本新增咗「學生證驗證」狀態。用戶提交學生證資料之後，profile 會記錄一個 prototype trust signal。通過驗證嘅學生，之後喺部分流程可以減少重複座位相片檢查。要講清楚，呢個功能未連去官方學校資料庫，所以佢唔係正式身份認證，而係中期 prototype 入面用嚟提升可信度嘅設計。

### Slide 7：座位交接流程

跟住係最核心嘅交接流程。以前讓位可能只係講句「我走啦」，但好難證明邊個先到、邊個有權坐。EasyStudy 改成雙向確認：準備離開嘅 seat owner 要喺 App 確認離開，排隊同學到達之後亦要確認到達。系統收到兩邊確認後，先會正式配對 handover evidence，轉移 seat session，最後更新 profile statistics 同通知。咁樣紀錄清楚啲，亦減少爭拗。

### Slide 8：使用過的軟件和工具

呢頁係今次新增嘅工具頁，取代原本獨立 UI update slide。開發方面，我哋目前用 Expo、React Native 同 TypeScript 做 mobile app，用 VS Code、Codex 同 GitHub 做開發、整理同版本管理。測試方面，用 Android Studio、Android Emulator 同 Expo Go 跑 demo。設計同文件方面，用 Figma、Stitch with Google、Visual Paradigm 去處理 UI 方向、設計稿同 DFD 圖。Backend 方面，用 Python、FastAPI 同 Local JSON 做可重播 demo。

同時我哋亦分清楚「而家已用」同「未來或邊界」。Firebase Auth、Firestore 同 Google Sign-In 係之後 native build 要證明嘅雲端邊界；Gemma、Qwen 同 Hugging Face 係未來本地 AI 或模型測試可能會用到嘅方向。咁樣寫係為咗避免過度聲稱，亦方便之後加功能時可以 rollback，不會破壞現有 demo。

### Slide 9：Demo 流程

Demo 流程會保持集中。首先開 App，展示 home/search screen；之後揀一個自修室，登記現時座位；再建立 seat release，展示 queue state；另一個學生接受釋出座位；最後完成 handover，打開 profile record。重點係最後要見到 completed handover，而唔係停喺 pending 狀態。Settings 入面嘅語言切換，如果時間夠先展示。

### Slide 10：現場示範切換

去到呢頁就可以切換去 Android Studio emulator 或現場可用嘅 App 畫面。Demo 時唔需要花太多時間做 Google account setup，因為今次重點係證明核心 study-room handover workflow 可以跑通。大家可以留意狀態點樣由搜尋、登記、釋出、接受，最後變成完成交接。Demo 完成之後，就會返嚟第 11 頁講系統設計。

## Part 3 - CHAN Chun Hei / 陳俊熹：系統分析與設計

### Slide 11：系統架構

我係陳俊熹，講下系統架構。EasyStudy 主要分成幾層：前台係 React Native / Expo Go / TypeScript mobile app；中間係 FastAPI backend；儲存方面中期 demo 用 Local JSON，之後可以換去 Firestore；登入方面準備咗 Firebase Auth boundary；本地 AI 驗證方面有 Android verifier boundary。Android emulator 會透過 `10.0.2.2:8016` 連返 Mac 上面嘅 backend，所以課室 demo 可以比較穩定同可重播。

### Slide 12：系統運作圖 - Context & Level 0 DFD

呢度係 Context Diagram 同 Level 0 DFD。Context Diagram 界定 EasyStudy System、Student User、Firebase Auth / Google Sign-In 同 Study Room Data 之間嘅資料流。Level 0 DFD 就將系統拆成幾個主要 process，包括 Authenticate User、Search Rooms、Register Current Seat、Manage Release Queue、Confirm Handover 同 Submit Availability Report。呢啲圖係跟返課堂 Visual Paradigm / DFD 格式，用 process、external entity、data store 同 data flow 表達。

### Slide 13：資料庫架構圖 - ERD

呢張係完整 ERD。重點唔係逐個欄位讀晒，而係俾老師見到 data model 已經支援而家 App 嘅 workflow。中心包括 USER、AUTH_IDENTITY、ROOM、SEAT、SEAT_SESSION、RELEASE、QUEUE_ENTRY、HANDOVER、VERIFICATION_RESULT、NOTIFICATION 同 AVAILABILITY_REPORT。一個用戶可以有多個 seat session；釋出座位會產生 release 同 queue entry；交接完成後會生成 handover record。呢個設計可以避免一個座位同時分畀兩個人。

### Slide 14：Level 1 DFD - Authentication / Search

呢頁開始展示 Level 1 DFD。第一張係 Authentication，顯示 login details、Google ID token、Firebase Auth verification、profile data 同 session 建立。第二張係 Search Rooms，顯示 search criteria、public library room data、room catalogue、seat availability checking 同 formatted room list。呢啲流程對應 App 入面搜尋自修室同登入邊界。

### Slide 15：Level 1 DFD - Seat Registration / Release Queue

呢頁係座位登記同釋出輪候。Seat registration 會接收 seat details，驗證 room and seat，再保存 active seat session。Release queue 就處理 seat owner 釋出座位、queue student 加入或接受請求、更新 release / queue records、發出 queue status alert，最後進入 confirm handover。呢度展示咗點樣由一個私人座位狀態，變成可以交接嘅公開 queue 狀態。

### Slide 16：Level 1 DFD - Handover / Availability Report

最後兩張 Level 1 圖係 Handover 同 Availability Report。Handover 圖展示 owner confirmation、queue student confirmation、match handover evidence、transfer seat session、update profile and alerts。Availability Report 就展示學生提交 occupancy report，系統驗證 report details，保存 availability report，更新 room catalogue，再回傳 receipt。呢兩個流程令 App 唔只可以搵位，亦可以累積最新使用情況。

## Part 4 - AU Chun Ngai / 歐駿毅：技術邊界、測試與下一步

### Slide 17：Firebase 邊界

我係歐駿毅，跟住講技術邊界同總結。首先係 Firebase Google Sign-In。正式設計係用 Firebase Auth 配合 Google Sign-In，但真正證明要用 development build 或 production build，並配置 Firebase project、OAuth client、Android package name、SHA-1 / SHA-256 fingerprints 同真實 Google account。Expo Go 不能完整載入 native Google Sign-In module，所以中期匯報只會將 Firebase 列為 native-build boundary，而唔會當成已完成 live proof。

### Slide 18：本地 AI 驗證邊界

第二係本地 AI 驗證。我哋設計方向係 Android-first、rollback-safe。Android path 之後可以接 AICore 或 Gemma-style local verifier；未來亦可以評估 Gemma、Qwen 或 Hugging Face 上嘅合適模型，睇下邊個適合做學生證或座位相片嘅輕量驗證。如果裝置或 runtime 唔支援，系統會回傳 unsupported，主流程仍然可以繼續。iOS 會係另一條 future path，唔會直接假設 Android 方案可以原封不動搬過去。

### Slide 19：測試與證據

測試方面，現時證據包括 backend flow tests、mobile TypeScript check、English emulator screenshots、release queue screenshot 同 completed profile screenshot。Backend tests 會檢查 demo reset、room list、release queue 同 handover completion；TypeScript check 可以捉 UI 同 data contract 錯漏。呢啲證據可以證明課堂 demo workflow，而唔會被誇大成 native Firebase 或 Android AI proof。

### Slide 20：系統主要限制評估

主要限制有五個。第一，Firebase Google Sign-In 要 native build 先可以完整證明。第二，本地 AI verifier 需要支援裝置、native runtime 或合適模型。第三，公共自修室未必有官方 real-time occupancy API，目前要靠用戶報告。第四，學生證驗證目前只係 prototype trust signal，唔係官方身份驗證。第五，Visual Paradigm source 或 project files 最好繼續保留，方便之後改圖同交 editable evidence。

### Slide 21：下一步計劃

下一步會先 freeze interim evidence，確保 report、PPT、VP diagrams、English screenshots 同 demo flow 一致。之後會做 Android development build，正式證明 Firebase Google Sign-In；再用支援裝置測 Android local verifier。Final 階段會做 UAT，最好用兩個 account 跑完整交接流程，重新截 final screenshots。同時我哋打算再 polish 幾個學習場景功能，例如 Pomodoro timer 幫同學管理溫書時間，亦可以加 study music 功能，令 App 唔只係搵位，亦更加貼近自修室使用情境。

### Slide 22：總結

總結來講，EasyStudy 已經由概念變成一個可以示範嘅 study-room discovery 同 seat handover prototype。中期 report 已更新需求、ERD、DFD、系統設計、測試證據、限制同 project plan。現階段我哋講得最清楚嘅係：App 核心 workflow 已經 demo-ready；Firebase、Firestore、Google Sign-In、本地 AI 模型同 iOS verifier 都會作為 final 階段嘅 native 或 future boundary。多謝大家，睇下大家有冇問題。

## 現場提醒

- Demo 要短，不要現場花時間處理 Google account setup。
- 第 8 頁不要再講成「UI Update slide」，而係講 current tools 同 future / boundary tools。
- ERD / DFD 頁不用逐粒字讀，講清楚圖嘅目的同主要資料流即可。
- 如果 emulator 臨場出問題，就用第 9-10 頁講 demo flow，再用 screenshots 補充證據。

#!/usr/bin/env node

import fs from "node:fs/promises";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "deliverables");
const WORKSPACE = path.join(ROOT, "outputs", "final-presentation");
const PREVIEW = path.join(WORKSPACE, "preview");
const LAYOUT = path.join(WORKSPACE, "layout");
const QA = path.join(WORKSPACE, "qa");
const HOME = process.env.HOME || "";
const RUNTIME_NODE_MODULES =
  process.env.CODEX_NODE_MODULES ||
  process.env.NODE_PATH ||
  path.join(HOME, ".cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules");
const ARTIFACT_TOOL = path.join(RUNTIME_NODE_MODULES, "@oai/artifact-tool/dist/artifact_tool.mjs");
const RUNTIME_PYTHON =
  process.env.CODEX_PYTHON ||
  path.join(HOME, ".cache/codex-runtimes/codex-primary-runtime/dependencies/python/bin/python3");

const { Presentation, PresentationFile } = await import(ARTIFACT_TOOL);

const FINAL_PPTX = path.join(OUT, "EasyStudy_Group1_Final_Presentation.pptx");
const CONTACT_SHEET = path.join(OUT, "EasyStudy_Group1_Final_Presentation_Contact_Sheet.png");

const A = {
  logo: path.join(ROOT, "mobile/assets/easystudy-logo.png"),
  home: path.join(ROOT, "docs/screenshots/01-home-current.png"),
  verify: path.join(ROOT, "docs/screenshots/02-student-verification.png"),
  release: path.join(ROOT, "docs/screenshots/05-release-queue.png"),
  profile: path.join(ROOT, "docs/screenshots/07-profile-result.png"),
  settings: path.join(ROOT, "docs/screenshots/08-settings-language.png"),
  focus: path.join(ROOT, "docs/screenshots/09-focus-tools.png"),
  verifyScript: path.join(ROOT, "docs/screenshots/01-verify-script.png"),
  health: path.join(ROOT, "docs/screenshots/02-backend-health.png"),
  nativeGoogle: path.join(ROOT, "docs/screenshots/10-native-google-login-release-emulator.png"),
  googleSetup: path.join(ROOT, "docs/screenshots/11-google-play-services-account-setup.png"),
  aiFallback: path.join(ROOT, "docs/screenshots/android-local-verifier-aicore-unsupported-fallback.png"),
  architecture: path.join(ROOT, "docs/current-diagrams/easystudy-current-architecture.png"),
  erd: path.join(ROOT, "docs/current-diagrams/easystudy-current-erd.png"),
  dfdContext: path.join(ROOT, "docs/current-diagrams/easystudy-current-dfd-context.png"),
  dfdLevel0: path.join(ROOT, "docs/current-diagrams/easystudy-current-dfd-level0.png"),
  dfdAuth: path.join(ROOT, "docs/current-diagrams/easystudy-current-auth-flow.png"),
  dfdSearch: path.join(ROOT, "docs/current-diagrams/easystudy-current-ui-journey.png"),
  dfdSeat: path.join(ROOT, "docs/current-diagrams/easystudy-current-seat-handover-flow.png"),
  dfdRelease: path.join(ROOT, "docs/current-diagrams/easystudy-current-seat-handover-flow.png"),
  dfdHandover: path.join(ROOT, "docs/current-diagrams/easystudy-current-seat-handover-flow.png"),
  dfdAvailability: path.join(ROOT, "docs/current-diagrams/easystudy-current-verification-admin-flow.png"),
};

const BLUE = "#064E8C";
const TEAL = "#087A8D";
const NAVY = "#14233B";
const TEXT = "#17202B";
const MUTED = "#526170";
const MIST = "#F6FAFD";
const WHITE = "#FFFFFF";
const LINE = "#CDE7F3";
const GOLD = "#F2C46D";
const PALE_GOLD = "#FFF7E5";
const GREEN = "#E3F4EE";
const RED = "#FDECEC";

const group = "AU Chun Ngai / OU Qixi / CHAN Chun Hei / LAU Wai Shing";

const slides = [
  {
    kicker: "FINAL PRESENTATION",
    title: "EasyStudy: study-room discovery, queue, handover, and focus support.",
    kind: "cover",
    image: A.logo,
    bullets: [
      "Integrated group project for ITP4229M, ITP4231 and ITP4213",
      "Final update: Aulama ID, Ask AI, admin review, AI image checks, evidence, and honest native boundaries",
      "Live demo included after feature overview",
    ],
    notes: "OU Qixi：大家好，我哋係第一組。今日介紹 Final 版 EasyStudy。重點係由初期到 Final 加咗咩、證明到咩，同埋邊啲 native 功能仍然係 boundary。",
  },
  {
    kicker: "PROBLEM",
    title: "Students need better visibility and a fairer handover path.",
    kind: "twoColumn",
    leftTitle: "Current pain points",
    left: ["Arrive before knowing whether seats are available", "Leaving seats are handed over informally", "Queue order is hard to prove", "Study session support is separate from seat search"],
    rightTitle: "EasyStudy response",
    right: ["Search study rooms and occupancy reports", "Register current seat privately", "Release into a queue", "Confirm handover from both sides", "Use Focus tools after finding a seat"],
    notes: "OU Qixi：問題係學生未到現場之前唔知有冇位，有人離開時亦冇公平交接渠道。EasyStudy 將搜尋、排隊、交接同 study support 合成一個 workflow。",
  },
  {
    kicker: "FINAL SCOPE",
    title: "The final version is demo-ready, with clear boundaries.",
    kind: "statusCards",
    cards: [
      ["Completed", "Core app flow", "Aulama ID, search, release queue, handover, profile, settings, Focus tools."],
      ["Completed", "AI and admin review", "Qwen/DashScope image checks, handover evidence review, appeals, and admin dashboard."],
      ["Completed", "Final documents", "Final Report, User Guide, Installation Guide, PPT, Chinese script, evidence checklist."],
      ["Boundary", "Native Google / local AI", "Google account flow is reachable; Android AICore verifier falls back safely on emulator."],
    ],
    notes: "OU Qixi：Final 要講清楚 completed 同 boundary。正式登入入口係 Aulama ID email/password，同 Google Sign-In option。Backend AI、Admin review、Ask AI 已經加咗；Firebase Google 同 Android local AI 就只寫已證明到嘅部分，唔會將未完成 token exchange 或 AICore proof 講成 completed。",
  },
  {
    kicker: "COURSE INTEGRATION",
    title: "EasyStudy applies the taught content from all three modules.",
    kind: "statusCards",
    cards: [
      ["ITP4213", "UI/UX Design", "Figma path tools, sign-in experience, App Icon Design, prototype thinking, and larger-screen awareness inform the final UI."],
      ["ITP4231", "Mobile Cloud Computing", "FastAPI/Express CRUD APIs, JSON, MySQL/MongoDB, Docker, Android client-to-backend labs, and deployment notes inform the backend and install guide."],
      ["ITP4229M", "Project with AI", "Design Thinking, SDLC, requirements, Gantt, Git, DFD, Aulama/Firebase boundary, AI, testing, and final packaging shape the final evidence."],
    ],
    notes: "OU Qixi：因為呢個 project 同時對應三科，所以我哋有專門整理課程內容點樣落到 EasyStudy。4213 對應 UI/UX、Figma、登入體驗同 app icon；4231 對應 cloud API、FastAPI、VPS JSON database、Docker 同 Android client；4229M 對應 project planning、DFD、Git、Aulama/Firebase boundary、AI 同 testing。",
  },
  {
    kicker: "FINAL FEATURE OVERVIEW",
    title: "Core app functions are ready for a classroom demo.",
    kind: "featureGrid",
    cards: [
      ["Search", "Filters, occupancy, favourites, nearest sorting"],
      ["Verify", "Student-card AI/manual review and waiver state"],
      ["Register", "Current seat session and verification fallback"],
      ["Release", "Seat owner creates a release offer"],
      ["Queue", "Queue student accepts or cancels active claim"],
      ["Handover", "Both-side confirmation and profile record"],
      ["Ask AI", "Centre action opens Aulama CHAT"],
      ["Admin", "Reviews users, reports, appeals, and trends"],
      ["Settings", "English / Traditional Chinese and appearance"],
      ["Focus", "25/5 Pomodoro and local study-sound playback"],
    ],
    notes: "OU Qixi：Final 版新增或完善咗好多功能，尤其係 Aulama ID、Ask AI、Admin dashboard、Qwen/DashScope image checking、Focus tools、language settings、student verification、定位最近排序，同完整 release queue 到 handover record。",
  },
  {
    kicker: "APP EVIDENCE",
    title: "Final screenshots use the English UI.",
    kind: "screenGrid",
    images: [
      [A.home, "Home/Search"],
      [A.verify, "Student Verification"],
      [A.release, "Release Queue"],
      [A.profile, "Profile Result"],
      [A.settings, "Settings"],
      [A.focus, "Focus Tools"],
    ],
    notes: "OU Qixi：Report 同 PPT 使用英文 UI 截圖，避免中英文混亂。畫面包括 search、verification、queue、profile、settings 同 Focus。",
  },
  {
    kicker: "DEMO ROUTE",
    title: "The live demo proves the product flow, not native account setup.",
    kind: "demoRoute",
    steps: ["Open app", "Sign in with Aulama ID or Google", "Search and sort room", "Show release queue", "Accept / confirm handover", "Open profile record", "Show Ask AI / Focus if time remains"],
    notes: "LAU Wai Shing：而家準備 live demo。正式入口係 Aulama ID email/password 或 Google Sign-In；如果 Google account setup 卡住，就清楚標明 native Firebase proof 未完成，唔會當成已登入成功。流程會由搜尋同定位排序，到 release queue，再到 profile completed handover，最後視乎時間展示 Ask AI 或 Focus。",
  },
  {
    kicker: "LIVE DEMO",
    title: "Switch to emulator now.",
    kind: "demoPause",
    image: A.release,
    bullets: ["Keep the demo short and focused.", "End on completed profile evidence.", "Use screenshots as backup if network or emulator fails."],
    notes: "LAU Wai Shing：呢頁係 demo pause。切去 emulator，展示 search、queue、handover、profile。若現場出問題，用備用截圖補充，但以 live demo 為主。",
  },
  {
    kicker: "ARCHITECTURE",
    title: "Architecture separates reliable demo flow from native proof paths.",
    kind: "architecture",
    nodes: [
      ["Mobile App", "React Native / Expo / TypeScript"],
      ["Backend API", "FastAPI on Japan VPS/local Mac"],
      ["Storage", "VPS/local JSON now; SQL/Postgres later"],
      ["Aulama ID / Firebase", "Cloud identity token path"],
      ["AI + Admin", "Qwen/DashScope review + admin dashboard"],
    ],
    notes: "CHAN Chun Hei：Architecture 分為 mobile app、backend API、VPS JSON storage、Aulama ID/Firebase token path，同 AI/Admin review。主 demo 唔依賴 Android native module，所以比較穩定；local verifier 仍然保留喺 boundary proof。",
  },
  {
    kicker: "DATA MODEL",
    title: "Final ERD supports the EasyStudy data model.",
    kind: "fullImage",
    image: A.erd,
    notes: "CHAN Chun Hei：ERD 顯示 User、Auth Identity、Room、Favourite、Seat Session、Release、Queue Entry、Handover、Notification、Availability Report、Student Review、Report、Appeal、Admin Action 同 Demo Robot State。呢個結構支援之後轉 SQL/Postgres 或其他 managed database。",
  },
  {
    kicker: "PROBLEM ANALYSIS",
    title: "Current Context and Level 0 DFD show the real final system boundary.",
    kind: "twoImages",
    images: [[A.dfdContext, "Context DFD"], [A.dfdLevel0, "Level 0 DFD"]],
    notes: "CHAN Chun Hei：Context DFD 表示 EasyStudy 同 Student/Guest、Seat Owner、Admin、Aulama/Cloud Services 同資料庫之間嘅資料流。Level 0 再拆成 authentication、discover rooms、register seat、release/queue、handover、report/appeal、verify student、admin/demo、Ask AI/Focus。",
  },
  {
    kicker: "LEVEL 1 DFD",
    title: "Current flow diagrams cover auth, UI journey, seat handover, and AI/admin review.",
    kind: "dfdGrid",
    images: [
      [A.dfdAuth, "Auth"],
      [A.dfdSearch, "UI"],
      [A.dfdSeat, "Seat"],
      [A.dfdRelease, "Queue"],
      [A.dfdHandover, "Handover"],
      [A.dfdAvailability, "Admin"],
    ],
    notes: "CHAN Chun Hei：舊 VP 圖已經唔準確，所以 Final 改用 current-state diagrams。呢頁總覽 auth、UI journey、seat handover、queue/handover 同 verification/admin/report flow，Report 入面會放大圖。",
  },
  {
    kicker: "UI DESIGN",
    title: "UI changes focus on readability, normal settings placement, and study support.",
    kind: "uiDesign",
    images: [[A.settings, "Settings"], [A.focus, "Focus"]],
    bullets: ["Bottom navigation keeps core tabs plus centre Ask AI", "Settings stays in the header", "Nearest sorting uses foreground location permission", "Focus tab adds Pomodoro and local sounds"],
    notes: "CHAN Chun Hei：UI 方面，語言切換唔再放 login page，而係放 Settings。底部導航保留主要入口，中間加 Ask AI action，令手機畫面清楚同有重點。Search 頁亦加入最近排序。Focus tab 新增 Pomodoro，同 Library ambience / Rain focus 本機短循環音訊，離開 Focus 頁會停止播放。",
  },
  {
    kicker: "SOFTWARE AND TOOLS",
    title: "Tools used now are separated from tools planned for future work.",
    kind: "tools",
    tools: [
      ["Current", "Expo / React Native / TypeScript"],
      ["Current", "Python / FastAPI / Local JSON"],
      ["Current", "Android Studio / Emulator / Expo Go"],
      ["Current", "VS Code / Codex / GitHub"],
      ["Current", "Figma / Stitch / regenerated SVG diagrams"],
      ["Current", "Aulama ID / Firebase token endpoints"],
      ["Current", "DashScope / Qwen-VL backend AI"],
      ["Boundary", "Native Google Sign-In / managed SQL database / Android AICore"],
      ["Future", "Gemma / Hugging Face model evaluation"],
    ],
    notes: "AU Chun Ngai：工具方面，現在真係用咗 Expo、React Native、FastAPI、Android Studio、VS Code、Codex、GitHub、Figma、Stitch、current SVG diagrams、Aulama ID/Firebase token path，同 DashScope/Qwen-VL backend AI。Native Google、managed SQL database 同 Android AICore 係 boundary；Gemma 同 Hugging Face 係 future model evaluation。",
  },
  {
    kicker: "TESTING",
    title: "Verification evidence is captured before packaging.",
    kind: "testing",
    images: [[A.verifyScript, "verify-demo.sh"], [A.health, "/api/health"]],
    bullets: ["4 backend flow tests passed", "Mobile TypeScript check passed", "Design tokens JSON ok", "Health endpoint returns EasyStudy API", "Manual smoke test covers search, nearest sorting UI, queue, handover, profile, settings, Focus"],
    notes: "AU Chun Ngai：測試包括 verify-demo.sh、TypeScript、design token、backend health，同 manual smoke test。Package 之前要重新跑，避免交舊 code ZIP。",
  },
  {
    kicker: "FIREBASE BOUNDARY",
    title: "Google Sign-In is reachable, but not claimed as completed login.",
    kind: "boundaryImages",
    images: [[A.nativeGoogle, "Native login button"], [A.googleSetup, "Google Play Services setup"]],
    bullets: ["Aulama ID email/password is the current app sign-in path", "Google account option reaches native Google Play Services account setup", "No proof yet of Google ID token -> Firebase ID token -> backend success"],
    notes: "AU Chun Ngai：Firebase 要講誠實。Aulama ID email/password 係 current app sign-in path；Native app 可以開到 Google Play Services account setup，但未完成真 Google account token exchange，所以 Final Report 唔寫 Google/Firebase completed。",
  },
  {
    kicker: "ANDROID LOCAL AI BOUNDARY",
    title: "Local verifier is rollback-safe, but emulator does not support AICore.",
    kind: "aiBoundary",
    image: A.aiFallback,
    bullets: ["Feature flag: EXPO_PUBLIC_LOCAL_VERIFIER=1", "Native EasyStudyLocalVerifier is callable", "Emulator result: aicore_unavailable", "Fallback keeps student verification and handover demo usable", "Backend Qwen/DashScope is separate from Android Gemma proof"],
    notes: "AU Chun Ngai：Android local AI verifier 已經證明 native module 可以被叫到，但 emulator 回傳 AICore unsupported。呢個係 fallback proof，不係 Gemma completed proof。Backend Qwen/DashScope 係另一條 server-side AI image review path。",
  },
  {
    kicker: "EVALUATION AND PLAN",
    title: "The final risks are native proof, official data, and real-world enforcement.",
    kind: "evaluation",
    rows: [
      ["Native auth", "Needs real account token exchange before completed claim"],
      ["Local AI", "Needs supported Android device for verified / needs_retake proof"],
      ["Official data", "Current room data is catalogue/demo based"],
      ["Physical seats", "App cannot enforce real public-library seat ownership"],
      ["Final package", "Regenerate code-only ZIP from latest clean commit"],
    ],
    notes: "AU Chun Ngai：Critical evaluation 主要有四個限制：native auth、local AI 支援、official live data、同現實座位 enforcement。最後提交會用最新 clean commit 重新生成 code-only ZIP。",
  },
  {
    kicker: "CLOSING",
    title: "EasyStudy is ready for a reliable Final demo with honest native boundaries.",
    kind: "closing",
    image: A.logo,
    bullets: ["Core product workflow is completed", "Final documentation and guides are prepared", "Native Google/Firebase and Android AI boundaries are clear", "Next step: real native login and supported-device AI proof"],
    notes: "AU Chun Ngai：總結，EasyStudy Final 版已經可以展示完整 core product workflow。Aulama ID、backend Qwen AI、native Google/Firebase 同 Android local AI 都會分開講，唔會過度聲稱。下一步先做真 native login 同 supported-device proof。多謝大家，歡迎提問。",
  },
];

function addShape(slide, geometry, left, top, width, height, fill = WHITE, line = LINE) {
  return slide.shapes.add({
    geometry,
    position: { left, top, width, height },
    fill,
    line: { style: "solid", fill: line, width: line === "none" ? 0 : 1 },
  });
}

function addText(slide, text, left, top, width, height, opts = {}) {
  const box = slide.shapes.add({
    geometry: "textbox",
    position: { left, top, width, height },
    fill: "none",
    line: { style: "solid", fill: "none", width: 0 },
  });
  box.text = text;
  box.text.style = {
    fontSize: opts.fontSize ?? 22,
    bold: opts.bold ?? false,
    color: opts.color ?? TEXT,
    alignment: opts.align ?? "left",
    verticalAlignment: opts.valign ?? "top",
    typeface: opts.typeface ?? "Aptos",
    insets: { left: 0, right: 0, top: 0, bottom: 0 },
  };
  return box;
}

function addBase(slide, index) {
  slide.background.fill = MIST;
  addShape(slide, "rect", 0, 0, 18, 720, BLUE, "none");
  addShape(slide, "rect", 18, 0, 9, 720, TEAL, "none");
  if (index > 0) {
    addText(slide, slides[index].kicker, 62, 38, 650, 26, { fontSize: 15, bold: true, color: TEAL });
    addText(slide, slides[index].title, 62, 72, 1060, 90, { fontSize: 34, bold: true, color: BLUE, typeface: "Aptos Display" });
    addFooter(slide, index);
  }
}

function addFooter(slide, index) {
  addText(slide, group, 62, 654, 670, 22, { fontSize: 11, color: MUTED });
  addText(slide, `${index + 1}/${slides.length}`, 1030, 654, 165, 22, { fontSize: 11, color: MUTED, align: "right" });
}

function addBullets(slide, items, left, top, width, gap = 40, fontSize = 18) {
  items.forEach((item, idx) => {
    const y = top + idx * gap;
    addShape(slide, "ellipse", left, y + 9, 10, 10, idx % 2 === 0 ? BLUE : TEAL, "none");
    addText(slide, item, left + 22, y, width, gap - 3, { fontSize, color: TEXT });
  });
}

async function addImage(slide, file, left, top, width, height, label = "", fit = "contain") {
  const exists = await fs.stat(file).then(() => true).catch(() => false);
  addShape(slide, "roundRect", left, top, width, height, WHITE, LINE);
  if (exists) {
    const blob = await fs.readFile(file);
    slide.images.add({
      blob,
      contentType: "image/png",
      alt: label || "EasyStudy evidence image",
      fit,
      geometry: "roundRect",
      borderRadius: "rounded-lg",
      position: { left: left + 10, top: top + 10, width: width - 20, height: height - (label ? 44 : 20) },
    });
  } else {
    addText(slide, `Missing: ${path.basename(file)}`, left + 20, top + 30, width - 40, 40, { fontSize: 16, color: "#9B1C1C", align: "center" });
  }
  if (label) addText(slide, label, left, top + height - 28, width, 18, { fontSize: 11, color: TEAL, bold: true, align: "center" });
}

function addTableLike(slide, rows, left, top, width, rowHeight = 70) {
  rows.forEach((row, idx) => {
    const y = top + idx * rowHeight;
    addShape(slide, "roundRect", left, y, width, rowHeight - 10, idx % 2 ? "#F0F7FB" : WHITE, LINE);
    addText(slide, row[0], left + 18, y + 15, 185, 26, { fontSize: 18, bold: true, color: BLUE });
    addText(slide, row[1], left + 210, y + 13, width - 235, 34, { fontSize: 16, color: TEXT });
  });
}

async function buildSlide(presentation, item, index) {
  const slide = presentation.slides.add();
  addBase(slide, index);
  if (item.kind === "cover") {
    addText(slide, item.kicker, 68, 52, 480, 26, { fontSize: 16, bold: true, color: TEAL });
    addText(slide, item.title, 68, 100, 780, 128, { fontSize: 44, bold: true, color: BLUE, typeface: "Aptos Display" });
    addBullets(slide, item.bullets, 94, 300, 690, 50, 20);
    await addImage(slide, item.image, 860, 150, 240, 240, "EasyStudy logo");
    addText(slide, group, 68, 614, 760, 24, { fontSize: 17, bold: true, color: MUTED });
  } else if (item.kind === "twoColumn") {
    addShape(slide, "roundRect", 82, 195, 500, 378, WHITE, LINE);
    addShape(slide, "roundRect", 650, 195, 500, 378, "#FFF9E8", GOLD);
    addText(slide, item.leftTitle, 112, 224, 430, 30, { fontSize: 23, bold: true, color: BLUE });
    addText(slide, item.rightTitle, 680, 224, 430, 30, { fontSize: 23, bold: true, color: "#9A5B00" });
    addBullets(slide, item.left, 116, 284, 410, 56, 17);
    addBullets(slide, item.right, 684, 284, 410, 50, 17);
  } else if (item.kind === "statusCards") {
    item.cards.forEach((card, idx) => {
      const x = 88 + (idx % 2) * 540;
      const y = 202 + Math.floor(idx / 2) * 182;
      const boundary = card[0] === "Boundary";
      addShape(slide, "roundRect", x, y, 488, 136, boundary ? PALE_GOLD : WHITE, boundary ? GOLD : LINE);
      addText(slide, card[0], x + 24, y + 20, 120, 24, { fontSize: 14, bold: true, color: boundary ? "#9A5B00" : TEAL });
      addText(slide, card[1], x + 24, y + 52, 430, 28, { fontSize: 22, bold: true, color: BLUE });
      addText(slide, card[2], x + 24, y + 84, 420, 46, { fontSize: 13.5, color: TEXT });
    });
  } else if (item.kind === "featureGrid") {
    item.cards.forEach((card, idx) => {
      const x = 72 + (idx % 4) * 276;
      const y = 190 + Math.floor(idx / 4) * 155;
      addShape(slide, "roundRect", x, y, 235, 116, idx === 7 ? GREEN : WHITE, idx === 7 ? TEAL : LINE);
      addText(slide, card[0], x + 18, y + 20, 190, 28, { fontSize: 22, bold: true, color: BLUE, align: "center" });
      addText(slide, card[1], x + 18, y + 58, 190, 44, { fontSize: 13.5, color: TEXT, align: "center" });
    });
  } else if (item.kind === "screenGrid") {
    for (let i = 0; i < item.images.length; i += 1) {
      const [file, label] = item.images[i];
      await addImage(slide, file, 78 + i * 185, 186, 150, 328, label, "contain");
    }
  } else if (item.kind === "demoRoute") {
    item.steps.forEach((step, idx) => {
      const x = 80 + (idx % 4) * 275;
      const y = idx < 4 ? 210 : 378;
      addShape(slide, "roundRect", x, y, 230, 104, idx === 5 ? GREEN : WHITE, idx === 5 ? TEAL : LINE);
      addShape(slide, "ellipse", x + 18, y + 28, 44, 44, idx % 2 ? TEAL : BLUE, "none");
      addText(slide, String(idx + 1), x + 18, y + 39, 44, 22, { fontSize: 18, bold: true, color: WHITE, align: "center" });
      addText(slide, step, x + 76, y + 25, 132, 48, { fontSize: 15.5, bold: true, color: TEXT });
    });
    addText(slide, "Demo target: finish on a completed handover profile record.", 210, 564, 790, 28, { fontSize: 20, bold: true, color: BLUE, align: "center" });
  } else if (item.kind === "demoPause") {
    addShape(slide, "roundRect", 86, 210, 580, 320, GREEN, TEAL);
    addText(slide, "Live demo checkpoint", 120, 258, 500, 70, { fontSize: 40, bold: true, color: BLUE, align: "center" });
    addBullets(slide, item.bullets, 142, 365, 440, 42, 18);
    await addImage(slide, item.image, 820, 168, 260, 430, "Release queue screen");
  } else if (item.kind === "architecture") {
    item.nodes.forEach((node, idx) => {
      const x = 62 + idx * 222;
      addShape(slide, "roundRect", x, 226, 182, 132, idx >= 3 ? PALE_GOLD : WHITE, idx >= 3 ? GOLD : LINE);
      addText(slide, node[0], x + 16, 248, 150, 28, { fontSize: 18, bold: true, color: BLUE, align: "center" });
      addText(slide, node[1], x + 16, 290, 150, 46, { fontSize: 13, color: MUTED, align: "center" });
      if (idx < item.nodes.length - 1) addShape(slide, "line", x + 188, 288, 30, 1, "none", TEAL);
    });
    addBullets(slide, ["Emulator uses 10.0.2.2:8016 to reach the local FastAPI backend.", "Native-only paths are isolated so unsupported devices do not break the demo."], 125, 455, 920, 42, 18);
  } else if (item.kind === "fullImage") {
    await addImage(slide, item.image, 74, 114, 1080, 550, "EasyStudy final ERD", "contain");
  } else if (item.kind === "twoImages") {
    await addImage(slide, item.images[0][0], 70, 188, 515, 360, item.images[0][1]);
    await addImage(slide, item.images[1][0], 650, 188, 515, 360, item.images[1][1]);
  } else if (item.kind === "dfdGrid") {
    for (let i = 0; i < item.images.length; i += 1) {
      const x = 70 + (i % 3) * 372;
      const y = 182 + Math.floor(i / 3) * 212;
      await addImage(slide, item.images[i][0], x, y, 325, 170, item.images[i][1]);
    }
  } else if (item.kind === "uiDesign") {
    await addImage(slide, item.images[0][0], 80, 185, 220, 390, item.images[0][1]);
    await addImage(slide, item.images[1][0], 332, 185, 220, 390, item.images[1][1]);
    addShape(slide, "roundRect", 630, 220, 440, 285, WHITE, LINE);
    addBullets(slide, item.bullets, 670, 266, 350, 52, 18);
  } else if (item.kind === "tools") {
    item.tools.forEach((tool, idx) => {
      const x = 74 + (idx % 3) * 372;
      const y = 182 + Math.floor(idx / 3) * 122;
      const boundary = tool[0] !== "Current";
      addShape(slide, "roundRect", x, y, 320, 92, boundary ? PALE_GOLD : WHITE, boundary ? GOLD : LINE);
      addText(slide, tool[0], x + 20, y + 18, 86, 18, { fontSize: 10, bold: true, color: boundary ? "#9A5B00" : TEAL });
      addText(slide, tool[1], x + 20, y + 44, 270, 30, { fontSize: 15.5, bold: true, color: BLUE });
    });
    addText(slide, "Future model evaluation: Gemma and Hugging Face. Backend Qwen is a separate server-side AI path.", 146, 565, 900, 28, { fontSize: 18, bold: true, color: MUTED, align: "center" });
  } else if (item.kind === "testing") {
    await addImage(slide, item.images[0][0], 72, 188, 500, 245, item.images[0][1]);
    await addImage(slide, item.images[1][0], 72, 458, 500, 136, item.images[1][1]);
    addShape(slide, "roundRect", 650, 205, 465, 320, WHITE, LINE);
    addBullets(slide, item.bullets, 690, 250, 380, 48, 17);
  } else if (item.kind === "boundaryImages") {
    await addImage(slide, item.images[0][0], 72, 186, 220, 390, item.images[0][1]);
    await addImage(slide, item.images[1][0], 330, 186, 220, 390, item.images[1][1]);
    addShape(slide, "roundRect", 625, 220, 490, 285, PALE_GOLD, GOLD);
    addBullets(slide, item.bullets, 665, 265, 400, 62, 17);
  } else if (item.kind === "aiBoundary") {
    await addImage(slide, item.image, 78, 176, 250, 430, "Unsupported fallback");
    addShape(slide, "roundRect", 415, 220, 660, 300, PALE_GOLD, GOLD);
    addBullets(slide, item.bullets, 460, 265, 540, 50, 17);
  } else if (item.kind === "evaluation") {
    addTableLike(slide, item.rows, 116, 190, 960, 72);
  } else if (item.kind === "closing") {
    addShape(slide, "roundRect", 92, 226, 690, 310, WHITE, LINE);
    addBullets(slide, item.bullets, 138, 280, 590, 56, 19);
    await addImage(slide, item.image, 850, 210, 250, 250, "EasyStudy logo");
    addText(slide, "Q&A", 815, 500, 320, 36, { fontSize: 34, bold: true, color: BLUE, align: "center" });
  }
  slide.speakerNotes.textFrame.setText(item.notes);
  slide.speakerNotes.setVisible(true);
}

async function writeBlob(file, blob) {
  await fs.writeFile(file, new Uint8Array(await blob.arrayBuffer()));
}

async function main() {
  await fs.rm(WORKSPACE, { recursive: true, force: true });
  await fs.mkdir(PREVIEW, { recursive: true });
  await fs.mkdir(LAYOUT, { recursive: true });
  await fs.mkdir(QA, { recursive: true });
  await fs.mkdir(OUT, { recursive: true });

  const presentation = Presentation.create({ slideSize: { width: 1280, height: 720 } });
  for (let i = 0; i < slides.length; i += 1) {
    await buildSlide(presentation, slides[i], i);
  }

  const sourceNotes = [
    "EasyStudy final presentation source notes",
    "",
    "Sources: current repo screenshots under docs/screenshots, regenerated current diagrams under docs/current-diagrams, and app-owned EasyStudy logo under mobile/assets.",
    "Course material reviewed: VTC Moodle pages and downloaded worksheets for ITP4213, ITP4231, and ITP4229M.",
    "Current auth claim: Aulama ID email/password is the current user-facing sign-in route.",
    "Boundary claim: native Google/Firebase Sign-In is account-flow reachable only; no completed backend token exchange proof.",
    "Current backend AI claim: DashScope/Qwen-VL image review is documented as the server-side AI path when a valid backend key is configured.",
    "Boundary claim: Android local verifier is callable but emulator AICore runtime is unsupported.",
  ].join("\n");
  await fs.writeFile(path.join(WORKSPACE, "source-notes.txt"), `${sourceNotes}\n`);
  await fs.writeFile(path.join(WORKSPACE, "slide-plan.txt"), slides.map((s, i) => `${i + 1}. ${s.kicker}: ${s.title}`).join("\n") + "\n");

  for (const [index, slide] of presentation.slides.items.entries()) {
    const stem = `slide-${String(index + 1).padStart(2, "0")}`;
    await writeBlob(path.join(PREVIEW, `${stem}.png`), await presentation.export({ slide, format: "png", scale: 1 }));
    await fs.writeFile(path.join(LAYOUT, `${stem}.layout.json`), await (await slide.export({ format: "layout" })).text());
  }

  const pptx = await PresentationFile.exportPptx(presentation);
  await pptx.save(FINAL_PPTX);

  const contactScript = `
from PIL import Image, ImageDraw, ImageFont
from pathlib import Path
preview = Path(${JSON.stringify(PREVIEW)})
out = Path(${JSON.stringify(CONTACT_SHEET)})
files = sorted(preview.glob("slide-*.png"))
thumb_w, thumb_h = 320, 180
cols = 3
rows = (len(files) + cols - 1) // cols
sheet = Image.new("RGB", (cols * thumb_w, rows * (thumb_h + 34)), "white")
draw = ImageDraw.Draw(sheet)
try:
    font = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial.ttf", 15)
except Exception:
    font = ImageFont.load_default()
for i, file in enumerate(files):
    img = Image.open(file).convert("RGB").resize((thumb_w, thumb_h))
    x = (i % cols) * thumb_w
    y = (i // cols) * (thumb_h + 34)
    sheet.paste(img, (x, y))
    draw.text((x + 8, y + thumb_h + 8), f"Slide {i + 1}", fill="#526170", font=font)
sheet.save(out)
`;
  const contact = spawnSync(RUNTIME_PYTHON, ["-c", contactScript], { encoding: "utf8" });
  if (contact.status !== 0) {
    process.stderr.write(contact.stderr);
    process.exit(contact.status ?? 1);
  }

  const qa = [
    "Final presentation QA",
    `Slide count: ${slides.length}`,
    "Render preview: completed for all slides.",
    "PPTX export: completed through @oai/artifact-tool PresentationFile.exportPptx.",
    "Known caveat: native Google/Firebase login and Android AICore are boundary evidence, not completed claims.",
  ].join("\n");
  await fs.writeFile(path.join(QA, "visual-qa.txt"), `${qa}\n`);
  console.log(FINAL_PPTX);
  console.log(CONTACT_SHEET);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

#!/usr/bin/env node

import fs from "node:fs/promises";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "deliverables");
const THREAD_ID =
  process.env.CODEX_THREAD_ID ||
  `manual-${new Date().toISOString().replace(/[-:T.Z]/g, "").slice(0, 14)}`;
const WORKSPACE = path.join(ROOT, "outputs", THREAD_ID, "presentations", "easystudy-midterm");
const SLIDES = path.join(WORKSPACE, "slides");
const PREVIEW = path.join(WORKSPACE, "preview");
const LAYOUT = path.join(WORKSPACE, "layout");
const SKILL = "/Users/ouqixi/.codex/plugins/cache/openai-primary-runtime/presentations/26.601.10930/skills/presentations";
const RUNTIME_NODE = "/Users/ouqixi/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node";
const RUNTIME_PYTHON = "/Users/ouqixi/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/bin/python3";

const ASSETS = {
  logo: path.join(ROOT, "mobile/assets/easystudy-logo.png"),
  authSettings: path.join(ROOT, "docs/screenshots/00-auth-settings.png"),
  home: path.join(ROOT, "docs/screenshots/01-home-current.png"),
  release: path.join(ROOT, "docs/screenshots/05-release-queue.png"),
  profile: path.join(ROOT, "docs/screenshots/07-profile-result.png"),
  settings: path.join(ROOT, "docs/screenshots/08-settings-language.png"),
  erd: path.join(ROOT, "docs/diagrams/easystudy-erd-presentation.png"),
  dfdContext: path.join(ROOT, "docs/visual-paradigm/exports/easystudy-dfd-context-vp-final.png"),
  dfdLevel0: path.join(ROOT, "docs/visual-paradigm/exports/easystudy-dfd-level0-vp-final.png"),
  dfdLevel1Auth: path.join(ROOT, "docs/visual-paradigm/exports/easystudy-dfd-level1-authentication-vp-final.png"),
  dfdLevel1Search: path.join(ROOT, "docs/visual-paradigm/exports/easystudy-dfd-level1-search-rooms-vp-final.png"),
  dfdLevel1Seat: path.join(ROOT, "docs/visual-paradigm/exports/easystudy-dfd-level1-seat-registration-vp-final.png"),
  dfdLevel1Release: path.join(ROOT, "docs/visual-paradigm/exports/easystudy-dfd-level1-release-queue-vp-final.png"),
  dfdLevel1Handover: path.join(ROOT, "docs/visual-paradigm/exports/easystudy-dfd-level1-handover-vp-final.png"),
  dfdLevel1Availability: path.join(ROOT, "docs/visual-paradigm/exports/easystudy-dfd-level1-availability-report-vp-final.png"),
};

const deck = {
  title: "EasyStudy Group 1 Interim / Midterm Presentation",
  subtitle: "Interim report update with a reserved live demo",
  group:
    "AU Chun Ngai / OU Qixi / CHAN Chun Hei / LAU Wai Shing",
  slides: [
    {
      kicker: "INTERIM / MIDTERM PRESENTATION",
      title: "EasyStudy is now a demonstrable study-room handover prototype.",
      kind: "cover",
      body: [
        "Integrated project for ITP4229M, ITP4231 and ITP4213",
        "Aligned with EasyStudy_Interim_Report.docx and current app evidence",
        "Includes a live demo slot for the current handover workflow",
      ],
      image: ASSETS.logo,
    },
    {
      kicker: "RUNNING ORDER",
      title: "The update flow moves from changes, to demo, then to system evidence.",
      kind: "timing",
      timing: [
        ["Opening recap", 3],
        ["Interim updates", 5],
        ["Live demo", 6],
        ["System evidence", 7],
        ["Evaluation and next plan", 6],
      ],
      body: [
        "The presentation should not repeat the whole initial report.",
        "The live demo is placed after the feature and toolchain update so the audience knows what to look for.",
        "After the demo, the deck returns to architecture, ERD, DFD and testing evidence.",
        "Native-only Firebase and Android AI work are explained as boundaries, not overclaimed as demo proof.",
      ],
    },
    {
      kicker: "CHANGE SINCE INITIAL REPORT",
      title: "The project moved from a concept report into a working seat-handover flow.",
      kind: "changeMatrix",
      columns: ["Initial report position", "Current interim update"],
      rows: [
        ["General study-room availability idea", "Study-room discovery plus seat registration, release queue and handover record"],
        ["AI seat-photo verification concept", "Student-card verification added as a prototype trust signal; verified users can reduce repeated seat-photo checks"],
        ["Google/Firebase planned", "Firebase boundary prepared; real proof still needs a native Android build and OAuth setup"],
        ["Early UI prototype", "New logo, clearer light/dark palette, Settings-based language switch and English screenshots"],
        ["Background analysis only", "ERD plus VP-made Context, Level 0 and six Level 1 DFDs inserted into the interim report"],
      ],
    },
    {
      kicker: "SCOPE",
      title: "EasyStudy supports fair discovery and handover, not official seat reservation.",
      kind: "scope",
      leftTitle: "In scope for interim",
      left: [
        "Search and filter public study rooms",
        "Favourite study rooms and check occupancy reports",
        "Register a private current seat",
        "Release a seat into a queue",
        "Accept, confirm and record handover",
        "Notifications and profile evidence",
      ],
      rightTitle: "Explicitly out of scope",
      right: [
        "Official LCSD or HKPL booking replacement",
        "Physical enforcement against non-app users",
        "Production-grade identity proof",
        "Claiming native Firebase or Android AI proof without a native build/device",
      ],
    },
    {
      kicker: "PRODUCT UPDATE",
      title: "Search and favourites now support the student's where-should-I-go decision.",
      kind: "imageBullets",
      image: ASSETS.home,
      imageLabel: "Current English study-room discovery screen",
      body: [
        "Study rooms can be searched by name, district and region.",
        "Cards show occupancy status, capacity, open-hours context and favourite state.",
        "The app language can switch between English and Traditional Chinese from Settings.",
      ],
    },
    {
      kicker: "TRUST UPDATE",
      title: "Student-card verification records a prototype trust signal.",
      kind: "verifier",
      stages: [
        ["1", "Profile evidence", "Student verification state is recorded in the user profile."],
        ["2", "Waiver rule", "Verified students can skip later seat-photo checks where the app allows it."],
        ["3", "Fallback", "If not verified, the seat registration flow can still request photo evidence."],
      ],
      body: [
        "This update was added after the initial report.",
        "It improves trust without pretending to connect to an official school identity database.",
        "The result is stored as verification state, not as a public identity document.",
      ],
    },
    {
      kicker: "HANDOVER UPDATE",
      title: "The handover flow now needs evidence from both sides.",
      kind: "diagramFocus",
      image: ASSETS.dfdLevel1Handover,
      body: [
        "The owner confirms leaving the seat.",
        "The queue student confirms arrival.",
        "The app matches both confirmations before transferring the seat session.",
        "The completed handover updates profile statistics and notifications.",
      ],
    },
    {
      kicker: "TOOLS USED",
      title: "Current tools are separated from future AI and cloud options.",
      kind: "toolStack",
      groups: [
        ["Current", "Mobile runtime", "Expo", "React Native", "TypeScript"],
        ["Current", "Development", "VS Code", "Codex", "GitHub"],
        ["Current", "Testing", "Android Studio", "Android Emulator", "Expo Go"],
        ["Current", "Design", "Figma", "Stitch with Google", "Visual Paradigm"],
        ["Current", "Backend", "Python", "FastAPI", "Local JSON"],
        ["Future / Boundary", "Cloud", "Firebase Auth", "Firestore", "Google Sign-In"],
        ["Future / Boundary", "AI models", "Gemma", "Qwen", "Hugging Face"],
      ],
      body: [
        "These tools let us design the interface, implement the prototype, test it on an emulator and prepare coursework evidence.",
        "Firebase, cloud storage and local AI models are future or boundary items; their code paths are separated so they can be added without breaking the demo.",
      ],
    },
    {
      kicker: "LIVE DEMO PLAN",
      title: "Reserve a demo slot to prove the core workflow.",
      kind: "demoPlan",
      steps: [
        "Open the current app and show the home/search screen",
        "Choose a study room and register a current seat",
        "Create a seat release and show the queue state",
        "Accept the release as the queue student",
        "Confirm handover and open the profile record",
        "Show Settings language switch only if time remains",
      ],
      body: [
        "Keep the demo focused on the app workflow.",
        "Do not spend demo time on native Google account setup.",
        "The demo proof should end on a completed profile record, not a pending state.",
      ],
    },
    {
      kicker: "DEMO PAUSE SLIDE",
      title: "Switch to the emulator now, then continue with system design.",
      kind: "demoPause",
      body: [
        "Show the audience the real app instead of reading this slide.",
        "Keep the flow short: search, release, queue, confirm, profile.",
        "After the demo, continue from System Architecture.",
      ],
      image: ASSETS.release,
    },
    {
      kicker: "SYSTEM DESIGN",
      title: "Architecture now separates app, API, storage, Firebase and native AI.",
      kind: "architecture",
      nodes: [
        ["Mobile app", "React Native, Expo Go, TypeScript"],
        ["Backend API", "FastAPI, study-room data, queue rules"],
        ["Storage", "Local JSON now; Firestore boundary later"],
        ["Firebase Auth", "Native Google Sign-In proof pending"],
        ["Android verifier", "AICore/Gemma path behind feature flag"],
      ],
      body: [
        "The emulator reaches the Mac backend through 10.0.2.2:8016.",
        "Local JSON keeps the classroom demo reproducible and rollback-safe.",
        "Native-only services are isolated so unsupported devices do not break the main workflow.",
      ],
    },
    {
      kicker: "PROBLEM ANALYSIS",
      title: "Context and Level 0 DFDs frame the system process flow.",
      kind: "dfdOverview",
      images: [
        [ASSETS.dfdContext, "DFD Context"],
        [ASSETS.dfdLevel0, "DFD Level 0"],
      ],
      body: [
        "Context DFD shows EasyStudy's external actors and system boundary.",
        "Level 0 DFD breaks the system into the main process groups.",
        "The ERD opens on the next slide at full size.",
      ],
    },
    {
      kicker: "ENTITY RELATIONSHIP DIAGRAM",
      title: "Current EasyStudy ERD.",
      kind: "erdFull",
      image: ASSETS.erd,
    },
    {
      kicker: "LEVEL 1 DFD COVERAGE",
      title: "Authentication and search are decomposed as Level 1 workflows.",
      kind: "level1Pair",
      images: [
        [ASSETS.dfdLevel1Auth, "Authentication"],
        [ASSETS.dfdLevel1Search, "Search rooms"],
      ],
    },
    {
      kicker: "LEVEL 1 DFD COVERAGE",
      title: "Seat registration and release queue are shown at readable size.",
      kind: "level1Pair",
      images: [
        [ASSETS.dfdLevel1Seat, "Seat registration"],
        [ASSETS.dfdLevel1Release, "Release queue"],
      ],
    },
    {
      kicker: "LEVEL 1 DFD COVERAGE",
      title: "Handover and availability reports complete the Level 1 set.",
      kind: "level1Pair",
      images: [
        [ASSETS.dfdLevel1Handover, "Handover"],
        [ASSETS.dfdLevel1Availability, "Availability report"],
      ],
    },
    {
      kicker: "FIREBASE BOUNDARY",
      title: "Firebase is prepared as a native-build boundary, not a demo claim.",
      kind: "boundary",
      label: "Firebase Auth",
      body: [
        "The formal design is Firebase Auth with Google Sign-In on Android.",
        "Real proof needs Firebase project configuration, OAuth client, package name and SHA fingerprints.",
        "This should be verified with a development or production Android build.",
        "For the interim report, the deck reports this as a native-build boundary instead of listing it as completed proof.",
      ],
    },
    {
      kicker: "AI VERIFICATION BOUNDARY",
      title: "Local AI verification is rollback-safe and Android-first.",
      kind: "aiBoundary",
      body: [
        "The Android path can connect to an AICore or Gemma-style local verifier later.",
        "The verifier sits behind a feature flag so it can be disabled quickly.",
        "Unsupported devices return an unsupported result and continue the normal workflow.",
        "iOS support remains a separate future path, not part of the current Android proof.",
      ],
    },
    {
      kicker: "TESTING EVIDENCE",
      title: "Current evidence proves the classroom workflow, not native-only claims.",
      kind: "testing",
      image: ASSETS.profile,
      body: [
        "Backend tests cover demo reset, room list, release queue and handover completion.",
        "Mobile TypeScript check catches UI and data-contract errors.",
        "English emulator screenshots show current UI, release queue and completed profile state.",
        "Submission scripts exclude secrets, dependencies and local environment files.",
      ],
    },
    {
      kicker: "CRITICAL EVALUATION",
      title: "The main risks are native dependencies, data source limits and proof scope.",
      kind: "risks",
      risks: [
        ["Native auth", "Google Sign-In must be proven outside the standard classroom runtime."],
        ["Local AI", "AICore/Gemma proof needs supported Android hardware or a native build path."],
        ["Room data", "No official real-time public library occupancy API is integrated yet."],
        ["Identity", "Student-card verification is useful but not official identity verification."],
        ["Documentation", "VP source/project files should be kept for editable evidence."],
      ],
    },
    {
      kicker: "PROJECT PLAN",
      title: "The remaining work is to freeze evidence, then prove native services.",
      kind: "timeline",
      rows: [
        ["Done", "Current app workflow, UI update, English screenshots, ERD and VP DFDs"],
        ["Now", "Interim report and presentation package"],
        ["Next", "Android development build for real Firebase Google Sign-In"],
        ["Next", "Supported-device test for Android local verifier"],
        ["Final", "UAT with two accounts, final screenshots, Pomodoro timer / study music polish, final report and presentation"],
      ],
    },
    {
      kicker: "CLOSING",
      title: "EasyStudy is demo-ready with honest boundaries for final development.",
      kind: "close",
      body: [
        "The app now demonstrates the core study-room discovery and handover workflow.",
        "The interim report has current diagrams, English screenshots, requirements, design, evaluation and project plan.",
        "The remaining work is clear: native Firebase proof, Android verifier proof, UAT and final documentation.",
      ],
      image: ASSETS.logo,
    },
  ],
};

function slideModule(index, item, total) {
  const n = String(index).padStart(2, "0");
  const data = JSON.stringify(item, null, 2);
  const group = JSON.stringify(deck.group);
  const title = JSON.stringify(deck.title);
  return `
const BLUE = '#064E8C';
const NAVY = '#14233B';
const TEAL = '#087A8D';
const MIST = '#F6FAFD';
const WHITE = '#FFFFFF';
const LINE = '#CDE7F3';
const TEXT = '#17202B';
const MUTED = '#526170';
const GOLD = '#F2C46D';
const GREEN = '#E3F4EE';
const PALE_BLUE = '#E6F0FF';
const FONT_SCALE = 1.10;

const item = ${data};

function withScaledText(ctx) {
  return new Proxy(ctx, {
    get(target, prop, receiver) {
      if (prop === 'addText') {
        return (slide, options) => {
          const fontSize =
            typeof options.fontSize === 'number'
              ? Math.round(options.fontSize * FONT_SCALE * 10) / 10
              : options.fontSize;
          return target.addText(slide, { ...options, fontSize });
        };
      }
      const value = Reflect.get(target, prop, receiver);
      return typeof value === 'function' ? value.bind(target) : value;
    },
  });
}

function addBase(slide, ctx) {
  ctx.addShape(slide, { x: 0, y: 0, w: ctx.W, h: ctx.H, fill: MIST, line: ctx.line('#00000000', 0) });
  ctx.addShape(slide, { x: 0, y: 0, w: 18, h: ctx.H, fill: BLUE, line: ctx.line('#00000000', 0) });
  ctx.addShape(slide, { x: 18, y: 0, w: 9, h: ctx.H, fill: TEAL, line: ctx.line('#00000000', 0) });
}

function addHeader(slide, ctx, title, kicker) {
  ctx.addText(slide, { x: 62, y: 38, w: 650, h: 26, text: kicker, fontSize: 15, color: TEAL, bold: true, allCaps: true, insets: { left: 0, right: 0, top: 0, bottom: 0 } });
  ctx.addText(slide, { x: 62, y: 72, w: 1060, h: 92, text: title, fontSize: 36, color: BLUE, bold: true, typeface: ctx.fonts.title, insets: { left: 0, right: 0, top: 0, bottom: 0 } });
}

function addFooter(slide, ctx) {
  ctx.addText(slide, { x: 62, y: 654, w: 600, h: 22, text: ${group}, fontSize: 11, color: MUTED });
  ctx.addText(slide, { x: 1030, y: 654, w: 165, h: 22, text: '${n}/${total}', fontSize: 11, color: MUTED, align: 'right' });
}

function addBullets(slide, ctx, items, x, y, w, gap = 42, size = 18) {
  items.forEach((text, i) => {
    const top = y + i * gap;
    ctx.addShape(slide, { x, y: top + 8, w: 10, h: 10, fill: i % 2 === 0 ? BLUE : TEAL, line: ctx.line('#00000000', 0), geometry: 'ellipse' });
    ctx.addText(slide, { x: x + 22, y: top, w, h: gap - 4, text, fontSize: size, color: TEXT, insets: { left: 0, right: 0, top: 0, bottom: 0 } });
  });
}

function addPanel(slide, ctx, x, y, w, h, fill = WHITE, stroke = LINE) {
  ctx.addShape(slide, { x, y, w, h, fill, line: ctx.line(stroke, 1.5), geometry: 'roundRect' });
}

async function addImageFrame(slide, ctx, imagePath, x, y, w, h, label, fit = 'contain') {
  addPanel(slide, ctx, x, y, w, h, WHITE, LINE);
  await ctx.addImage(slide, { path: imagePath, x: x + 12, y: y + 12, w: w - 24, h: h - 44, fit, alt: label || 'EasyStudy evidence image' });
  if (label) {
    ctx.addText(slide, { x, y: y + h - 28, w, h: 18, text: label, fontSize: 11, color: TEAL, bold: true, align: 'center' });
  }
}

function addTiming(slide, ctx, timing) {
  const total = timing.reduce((sum, row) => sum + row[1], 0);
  let x = 86;
  timing.forEach((row, i) => {
    const width = Math.round((row[1] / total) * 990);
    ctx.addShape(slide, { x, y: 244, w: width, h: 48, fill: i % 2 === 0 ? BLUE : TEAL, line: ctx.line('#00000000', 0) });
    ctx.addText(slide, { x: x + 8, y: 257, w: width - 16, h: 22, text: row[0], fontSize: 13, color: WHITE, bold: true, align: 'center' });
    x += width + 3;
  });
}

function addChangeMatrix(slide, ctx) {
  const x = 70, y = 190, w = 1080;
  const leftW = 425, rightW = 655, rowH = 70;
  ctx.addShape(slide, { x, y, w: leftW, h: 42, fill: BLUE, line: ctx.line(BLUE, 0) });
  ctx.addShape(slide, { x: x + leftW, y, w: rightW, h: 42, fill: TEAL, line: ctx.line(TEAL, 0) });
  ctx.addText(slide, { x: x + 18, y: y + 10, w: leftW - 36, h: 22, text: item.columns[0], fontSize: 16, color: WHITE, bold: true });
  ctx.addText(slide, { x: x + leftW + 18, y: y + 10, w: rightW - 36, h: 22, text: item.columns[1], fontSize: 16, color: WHITE, bold: true });
  item.rows.forEach((row, i) => {
    const top = y + 42 + i * rowH;
    const fill = i % 2 === 0 ? WHITE : '#F0F7FB';
    ctx.addShape(slide, { x, y: top, w: leftW, h: rowH, fill, line: ctx.line('#D8E6F0', 1) });
    ctx.addShape(slide, { x: x + leftW, y: top, w: rightW, h: rowH, fill, line: ctx.line('#D8E6F0', 1) });
    ctx.addText(slide, { x: x + 16, y: top + 14, w: leftW - 32, h: 42, text: row[0], fontSize: 15, color: TEXT });
    ctx.addText(slide, { x: x + leftW + 16, y: top + 12, w: rightW - 32, h: 46, text: row[1], fontSize: 15, color: TEXT, bold: true });
  });
}

function addScope(slide, ctx) {
  addPanel(slide, ctx, 70, 200, 500, 380, WHITE, LINE);
  addPanel(slide, ctx, 650, 200, 500, 380, '#FFF9E8', GOLD);
  ctx.addText(slide, { x: 100, y: 224, w: 430, h: 30, text: item.leftTitle, fontSize: 22, color: BLUE, bold: true });
  ctx.addText(slide, { x: 680, y: 224, w: 430, h: 30, text: item.rightTitle, fontSize: 22, color: '#9A5B00', bold: true });
  addBullets(slide, ctx, item.left, 105, 276, 410, 44, 17);
  addBullets(slide, ctx, item.right, 685, 276, 410, 58, 17);
}

function addVerifier(slide, ctx) {
  item.stages.forEach((stage, i) => {
    const x = 90 + i * 350;
    addPanel(slide, ctx, x, 214, 290, 190, i === 1 ? GREEN : WHITE, i === 1 ? TEAL : LINE);
    ctx.addShape(slide, { x: x + 22, y: 236, w: 48, h: 48, fill: i === 1 ? TEAL : BLUE, line: ctx.line('#00000000', 0), geometry: 'ellipse' });
    ctx.addText(slide, { x: x + 22, y: 248, w: 48, h: 24, text: stage[0], fontSize: 20, color: WHITE, bold: true, align: 'center' });
    ctx.addText(slide, { x: x + 86, y: 238, w: 170, h: 30, text: stage[1], fontSize: 21, color: BLUE, bold: true });
    ctx.addText(slide, { x: x + 26, y: 292, w: 236, h: 80, text: stage[2], fontSize: 16, color: TEXT });
    if (i < item.stages.length - 1) {
      ctx.addShape(slide, { x: x + 302, y: 303, w: 52, h: 4, fill: TEAL, line: ctx.line('#00000000', 0) });
    }
  });
  addBullets(slide, ctx, item.body, 118, 470, 930, 40, 17);
}

function addDemoPlan(slide, ctx) {
  item.steps.forEach((step, i) => {
    const x = 82 + (i % 3) * 355;
    const y = 196 + Math.floor(i / 3) * 136;
    addPanel(slide, ctx, x, y, 310, 92, i === 5 ? '#FFF9E8' : WHITE, i === 5 ? GOLD : LINE);
    ctx.addShape(slide, { x: x + 18, y: y + 23, w: 46, h: 46, fill: i % 2 === 0 ? BLUE : TEAL, line: ctx.line('#00000000', 0), geometry: 'ellipse' });
    ctx.addText(slide, { x: x + 18, y: y + 35, w: 46, h: 22, text: String(i + 1), fontSize: 18, color: WHITE, bold: true, align: 'center' });
    ctx.addText(slide, { x: x + 78, y: y + 20, w: 204, h: 54, text: step, fontSize: 16, color: TEXT, bold: true });
  });
  addBullets(slide, ctx, item.body, 125, 498, 920, 36, 17);
}

function addArchitecture(slide, ctx) {
  const xs = [62, 284, 506, 728, 950];
  item.nodes.forEach((node, i) => {
    addPanel(slide, ctx, xs[i], 226, 182, 132, i >= 3 ? '#FFF9E8' : WHITE, i >= 3 ? GOLD : LINE);
    ctx.addText(slide, { x: xs[i] + 16, y: 248, w: 150, h: 28, text: node[0], fontSize: 19, color: BLUE, bold: true, align: 'center' });
    ctx.addText(slide, { x: xs[i] + 16, y: 290, w: 150, h: 46, text: node[1], fontSize: 13, color: MUTED, align: 'center' });
    if (i < item.nodes.length - 1) {
      ctx.addShape(slide, { x: xs[i] + 188, y: 288, w: 32, h: 4, fill: TEAL, line: ctx.line('#00000000', 0) });
    }
  });
  addBullets(slide, ctx, item.body, 118, 445, 930, 44, 18);
}

function addRisks(slide, ctx) {
  item.risks.forEach((risk, i) => {
    const x = i < 3 ? 82 + i * 365 : 265 + (i - 3) * 365;
    const y = i < 3 ? 210 : 410;
    addPanel(slide, ctx, x, y, 310, 126, i % 2 === 0 ? WHITE : '#F0F7FB', LINE);
    ctx.addText(slide, { x: x + 20, y: y + 20, w: 260, h: 26, text: risk[0], fontSize: 20, color: BLUE, bold: true });
    ctx.addText(slide, { x: x + 20, y: y + 58, w: 260, h: 50, text: risk[1], fontSize: 15, color: TEXT });
  });
}

function addToolStack(slide, ctx) {
  item.groups.forEach((group, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = 78 + col * 370;
    const y = 178 + row * 128;
    const status = group[0];
    const title = group[1];
    const tools = group.slice(2).join(' / ');
    const isFuture = status.includes('Future');
    const accent = isFuture ? GOLD : col === 1 ? TEAL : BLUE;
    addPanel(slide, ctx, x, y, 320, 108, isFuture ? '#FFF9E8' : WHITE, isFuture ? GOLD : LINE);
    ctx.addShape(slide, { x: x + 16, y: y + 18, w: 10, h: 72, fill: accent, line: ctx.line('#00000000', 0) });
    ctx.addText(slide, { x: x + 42, y: y + 14, w: 150, h: 22, text: title, fontSize: 18, color: BLUE, bold: true });
    ctx.addText(slide, { x: x + 210, y: y + 15, w: 78, h: 20, text: status, fontSize: 9.5, color: isFuture ? '#9A5B00' : TEAL, bold: true, align: 'right' });
    ctx.addText(slide, { x: x + 42, y: y + 46, w: 240, h: 42, text: tools, fontSize: 13.5, color: TEXT });
  });
  addPanel(slide, ctx, 112, 574, 940, 50, '#F0F7FB', LINE);
  ctx.addText(slide, { x: 142, y: 585, w: 880, h: 28, text: item.body.join(' '), fontSize: 12.5, color: MUTED, align: 'center' });
}

function addTimeline(slide, ctx) {
  const x = 100, y = 205;
  ctx.addShape(slide, { x: x + 20, y: y + 26, w: 4, h: 360, fill: TEAL, line: ctx.line('#00000000', 0) });
  item.rows.forEach((row, i) => {
    const top = y + i * 76;
    ctx.addShape(slide, { x, y: top + 16, w: 44, h: 44, fill: i < 2 ? BLUE : GOLD, line: ctx.line('#00000000', 0), geometry: 'ellipse' });
    addPanel(slide, ctx, 170, top, 820, 64, i % 2 === 0 ? WHITE : '#F0F7FB', LINE);
    ctx.addText(slide, { x: 190, y: top + 14, w: 110, h: 26, text: row[0], fontSize: 18, color: i < 2 ? BLUE : '#9A5B00', bold: true });
    ctx.addText(slide, { x: 310, y: top + 14, w: 635, h: 30, text: row[1], fontSize: 17, color: TEXT });
  });
}

async function addErdFocus(slide, ctx) {
  await addImageFrame(slide, ctx, item.images[0][0], 68, 178, 745, 420, item.images[0][1]);
  await addImageFrame(slide, ctx, item.images[1][0], 860, 178, 290, 154, item.images[1][1]);
  await addImageFrame(slide, ctx, item.images[2][0], 860, 354, 290, 154, item.images[2][1]);
  addPanel(slide, ctx, 860, 530, 290, 72, WHITE, LINE);
  addBullets(slide, ctx, item.body, 884, 546, 230, 28, 13);
}

async function addDfdOverview(slide, ctx) {
  await addImageFrame(slide, ctx, item.images[0][0], 72, 178, 500, 314, item.images[0][1]);
  await addImageFrame(slide, ctx, item.images[1][0], 648, 178, 500, 314, item.images[1][1]);
  addPanel(slide, ctx, 120, 526, 980, 78, WHITE, LINE);
  addBullets(slide, ctx, item.body, 154, 544, 880, 24, 14);
}

async function addErdFull(slide, ctx) {
  ctx.addText(slide, { x: 52, y: 30, w: 350, h: 24, text: item.kicker, fontSize: 13, color: TEAL, bold: true, allCaps: true });
  ctx.addText(slide, { x: 52, y: 54, w: 760, h: 34, text: item.title, fontSize: 26, color: BLUE, bold: true, typeface: ctx.fonts.title });
  ctx.addText(slide, { x: 1050, y: 56, w: 160, h: 22, text: '${n}/${total}', fontSize: 11, color: MUTED, align: 'right' });
  await ctx.addImage(slide, { path: item.image, x: 70, y: 96, w: 1090, h: 613, fit: 'contain', alt: 'EasyStudy ERD full-size view' });
}

async function addLevel1Grid(slide, ctx) {
  for (let i = 0; i < item.images.length; i += 1) {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = 70 + col * 380;
    const y = 178 + row * 226;
    await addImageFrame(slide, ctx, item.images[i][0], x, y, 330, 182, item.images[i][1]);
  }
  ctx.addText(slide, {
    x: 88,
    y: 608,
    w: 1040,
    h: 24,
    text: 'These VP exports are the same Level 1 workflow figures inserted into the interim report.',
    fontSize: 15,
    color: MUTED,
    align: 'center',
  });
}

async function addLevel1Pair(slide, ctx) {
  await addImageFrame(slide, ctx, item.images[0][0], 62, 190, 555, 380, item.images[0][1]);
  await addImageFrame(slide, ctx, item.images[1][0], 650, 190, 555, 380, item.images[1][1]);
  ctx.addText(slide, {
    x: 100,
    y: 604,
    w: 1080,
    h: 24,
    text: 'These VP exports are inserted into the interim report and shown larger here for presentation readability.',
    fontSize: 15,
    color: MUTED,
    align: 'center',
  });
}

export async function slide${n}(presentation, ctx) {
  ctx = withScaledText(ctx);
  const slide = presentation.slides.add();
  addBase(slide, ctx);
  if (item.kind !== 'cover' && item.kind !== 'erdFull') addHeader(slide, ctx, item.title, item.kicker);

  if (item.kind === 'cover') {
    ctx.addText(slide, { x: 68, y: 52, w: 520, h: 26, text: item.kicker, fontSize: 16, color: TEAL, bold: true });
    ctx.addText(slide, { x: 68, y: 100, w: 760, h: 130, text: item.title, fontSize: 45, color: BLUE, bold: true, typeface: ctx.fonts.title });
    addBullets(slide, ctx, item.body, 94, 300, 720, 50, 20);
    await addImageFrame(slide, ctx, item.image, 850, 150, 245, 245, 'EasyStudy app logo');
    ctx.addText(slide, { x: 68, y: 610, w: 650, h: 24, text: ${title}, fontSize: 17, color: MUTED, bold: true });
  } else if (item.kind === 'timing') {
    addTiming(slide, ctx, item.timing);
    addBullets(slide, ctx, item.body, 118, 430, 950, 42, 18);
  } else if (item.kind === 'changeMatrix') {
    addChangeMatrix(slide, ctx);
  } else if (item.kind === 'scope') {
    addScope(slide, ctx);
  } else if (item.kind === 'imageBullets') {
    addPanel(slide, ctx, 80, 224, 650, 330, WHITE, LINE);
    addBullets(slide, ctx, item.body, 122, 284, 555, 62, 19);
    await addImageFrame(slide, ctx, item.image, 820, 174, 240, 420, item.imageLabel);
  } else if (item.kind === 'verifier') {
    addVerifier(slide, ctx);
  } else if (item.kind === 'diagramFocus') {
    await addImageFrame(slide, ctx, item.image, 68, 178, 700, 395, 'VP Level 1 handover DFD');
    addPanel(slide, ctx, 810, 202, 330, 330, WHITE, LINE);
    addBullets(slide, ctx, item.body, 846, 250, 250, 64, 17);
  } else if (item.kind === 'toolStack') {
    addToolStack(slide, ctx);
  } else if (item.kind === 'screenTrio') {
    for (let i = 0; i < item.images.length; i += 1) {
      await addImageFrame(slide, ctx, item.images[i][0], 82 + i * 245, 190, 185, 340, item.images[i][1]);
    }
    addPanel(slide, ctx, 840, 210, 300, 286, WHITE, LINE);
    addBullets(slide, ctx, item.body, 870, 248, 238, 64, 16);
  } else if (item.kind === 'demoPlan') {
    addDemoPlan(slide, ctx);
  } else if (item.kind === 'demoPause') {
    addPanel(slide, ctx, 86, 210, 580, 320, GREEN, TEAL);
    ctx.addText(slide, { x: 120, y: 258, w: 500, h: 70, text: 'Live demo checkpoint', fontSize: 40, color: BLUE, bold: true, align: 'center' });
    addBullets(slide, ctx, item.body, 142, 365, 440, 42, 18);
    await addImageFrame(slide, ctx, item.image, 820, 168, 260, 430, 'Release queue screen');
  } else if (item.kind === 'architecture') {
    addArchitecture(slide, ctx);
  } else if (item.kind === 'dfdOverview') {
    await addDfdOverview(slide, ctx);
  } else if (item.kind === 'erdFull') {
    await addErdFull(slide, ctx);
  } else if (item.kind === 'erdFocus') {
    await addErdFocus(slide, ctx);
  } else if (item.kind === 'diagramGrid') {
    await addImageFrame(slide, ctx, item.images[0][0], 68, 190, 340, 255, item.images[0][1]);
    await addImageFrame(slide, ctx, item.images[1][0], 442, 190, 340, 255, item.images[1][1]);
    await addImageFrame(slide, ctx, item.images[2][0], 816, 190, 340, 255, item.images[2][1]);
    addBullets(slide, ctx, item.body, 120, 500, 940, 38, 17);
  } else if (item.kind === 'level1Grid') {
    await addLevel1Grid(slide, ctx);
  } else if (item.kind === 'level1Pair') {
    await addLevel1Pair(slide, ctx);
  } else if (item.kind === 'boundary') {
    addPanel(slide, ctx, 90, 222, 330, 250, '#FFF9E8', GOLD);
    ctx.addText(slide, { x: 128, y: 270, w: 254, h: 36, text: item.label, fontSize: 24, color: '#9A5B00', bold: true, align: 'center' });
    ctx.addText(slide, { x: 128, y: 326, w: 254, h: 30, text: 'Google Sign-In', fontSize: 18, color: '#9A5B00', bold: true, align: 'center' });
    ctx.addText(slide, { x: 128, y: 374, w: 254, h: 42, text: 'native-build boundary', fontSize: 15, color: '#9A5B00', bold: true, align: 'center' });
    addPanel(slide, ctx, 490, 210, 610, 330, WHITE, LINE);
    addBullets(slide, ctx, item.body, 530, 255, 520, 62, 18);
  } else if (item.kind === 'aiBoundary') {
    const labels = ['Feature flag', 'Android path', 'Unsupported fallback', 'iOS future path'];
    labels.forEach((label, i) => {
      addPanel(slide, ctx, 84 + i * 270, 220, 220, 128, i === 1 ? GREEN : WHITE, i === 1 ? TEAL : LINE);
      ctx.addText(slide, { x: 104 + i * 270, y: 250, w: 180, h: 28, text: label, fontSize: 19, color: BLUE, bold: true, align: 'center' });
    });
    addBullets(slide, ctx, item.body, 138, 430, 890, 42, 18);
  } else if (item.kind === 'testing') {
    addPanel(slide, ctx, 76, 220, 690, 350, WHITE, LINE);
    addBullets(slide, ctx, item.body, 116, 266, 610, 58, 18);
    await addImageFrame(slide, ctx, item.image, 835, 162, 250, 430, 'Completed profile evidence');
  } else if (item.kind === 'risks') {
    addRisks(slide, ctx);
  } else if (item.kind === 'timeline') {
    addTimeline(slide, ctx);
  } else if (item.kind === 'close') {
    addPanel(slide, ctx, 92, 226, 690, 310, WHITE, LINE);
    addBullets(slide, ctx, item.body, 138, 280, 590, 58, 19);
    await addImageFrame(slide, ctx, item.image, 850, 210, 250, 250, 'EasyStudy logo');
    ctx.addText(slide, { x: 815, y: 500, w: 320, h: 36, text: 'Q&A', fontSize: 34, color: BLUE, bold: true, align: 'center' });
  }

  if (item.kind !== 'erdFull') addFooter(slide, ctx);
  return slide;
}
`;
}

function writePlanFiles() {
  const slideLines = deck.slides.map((slide, index) => {
    const proof =
      slide.kind.includes("image") || slide.image || slide.images
        ? "screenshot or diagram"
        : slide.kind;
    return `${index + 1}. ${slide.title}\n   proof: ${proof}`;
  });
  const sourceNotes = [
    "Identity assets:",
    `- EasyStudy logo: ${ASSETS.logo}; project-owned app asset.`,
    "",
    "Product screenshots:",
    `- Auth/settings screenshot: ${ASSETS.authSettings}`,
    `- Home/search screenshot: ${ASSETS.home}`,
    `- Release queue screenshot: ${ASSETS.release}`,
    `- Profile result screenshot: ${ASSETS.profile}`,
    `- Settings language screenshot: ${ASSETS.settings}`,
    "",
    "Problem-analysis diagrams:",
    `- ERD: ${ASSETS.erd}`,
    `- VP context DFD: ${ASSETS.dfdContext}`,
    `- VP Level 0 DFD: ${ASSETS.dfdLevel0}`,
    `- VP Level 1 authentication DFD: ${ASSETS.dfdLevel1Auth}`,
    `- VP Level 1 study-room search DFD: ${ASSETS.dfdLevel1Search}`,
    `- VP Level 1 seat registration DFD: ${ASSETS.dfdLevel1Seat}`,
    `- VP Level 1 release and queue DFD: ${ASSETS.dfdLevel1Release}`,
    `- VP Level 1 handover DFD: ${ASSETS.dfdLevel1Handover}`,
    `- VP Level 1 availability report DFD: ${ASSETS.dfdLevel1Availability}`,
  ].join("\n");
  const claimSpine = [
    "Thesis: EasyStudy has moved from an initial study-room concept into a demonstrable interim prototype with clearer boundaries.",
    "Audience: VTC coursework assessors and classmates.",
    "Arc: recap problem -> show interim feature/UI changes -> run the demo -> explain architecture, ERD/DFDs and testing evidence -> evaluate limits -> next plan.",
    "",
    ...slideLines,
  ].join("\n");
  const designSystem = [
    "Slide size: 1280x720.",
    "Background: light mist with left blue/teal spine.",
    "Typography: bundled artifact-tool default title/body fonts, title 34-45px, body 15-20px.",
    "Palette: library blue #064E8C, teal #087A8D, navy #14233B, mist #F6FAFD, white, gold #F2C46D.",
    "Chart/diagram grammar: VP diagrams as evidence images; editable architecture/timeline/flow built with shapes.",
    "Footer: group members and slide count on every slide.",
    "Banned motifs: no decorative blobs/orbs, no pseudo school logos, no unverified identity marks.",
  ].join("\n");
  const contactPlan = deck.slides
    .map((slide, index) => `${index + 1}. ${slide.kind}: ${slide.title}`)
    .join("\n");
  const profilePlan = [
    "task mode: create",
    "primary deck-profile: product-platform",
    "secondary profile gates: engineering-platform",
    "required proof objects: app screenshots, VP DFDs, ERD, architecture map, demo run sheet, testing evidence, project plan",
    "brand authenticity constraints: use only the project-owned EasyStudy logo and current app screenshots",
    "known missing inputs: native Firebase proof and Android AICore/Gemma proof are future-work boundaries",
  ].join("\n");
  return { sourceNotes, claimSpine, designSystem, contactPlan, profilePlan };
}

await fs.rm(WORKSPACE, { recursive: true, force: true });
await fs.mkdir(SLIDES, { recursive: true });
await fs.mkdir(OUT, { recursive: true });

for (let i = 0; i < deck.slides.length; i += 1) {
  await fs.writeFile(
    path.join(SLIDES, `slide-${String(i + 1).padStart(2, "0")}.mjs`),
    slideModule(i + 1, deck.slides[i], deck.slides.length),
    "utf8",
  );
}

const plans = writePlanFiles();
await fs.writeFile(path.join(WORKSPACE, "source-notes.txt"), `${plans.sourceNotes}\n`, "utf8");
await fs.writeFile(path.join(WORKSPACE, "claim-spine.txt"), `${plans.claimSpine}\n`, "utf8");
await fs.writeFile(path.join(WORKSPACE, "design-system.txt"), `${plans.designSystem}\n`, "utf8");
await fs.writeFile(path.join(WORKSPACE, "contact-sheet-plan.txt"), `${plans.contactPlan}\n`, "utf8");
await fs.writeFile(path.join(WORKSPACE, "profile-plan.txt"), `${plans.profilePlan}\n`, "utf8");

const outPptx = path.join(OUT, "EasyStudy_Group1_Midterm_Presentation.pptx");
const contactSheet = path.join(OUT, "EasyStudy_Group1_Midterm_Presentation_Contact_Sheet.png");

const result = spawnSync(
  RUNTIME_NODE,
  [
    path.join(SKILL, "scripts/build_artifact_deck.mjs"),
    "--slides-dir",
    SLIDES,
    "--out",
    outPptx,
    "--preview-dir",
    PREVIEW,
    "--layout-dir",
    LAYOUT,
    "--contact-sheet",
    contactSheet,
    "--manifest",
    path.join(WORKSPACE, "artifact-build-manifest.json"),
    "--slide-count",
    String(deck.slides.length),
    "--workspace",
    WORKSPACE,
    "--scale",
    "1",
  ],
  {
    cwd: ROOT,
    encoding: "utf8",
    env: { ...process.env, PYTHON: RUNTIME_PYTHON },
  },
);

if (result.status !== 0) {
  process.stdout.write(result.stdout);
  process.stderr.write(result.stderr);
  process.exit(result.status ?? 1);
}

process.stdout.write(result.stdout);

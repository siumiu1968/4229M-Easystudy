#!/usr/bin/env node

import fs from "node:fs/promises";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "deliverables");
const THREAD_ID = process.env.CODEX_THREAD_ID || `manual-${new Date().toISOString().replace(/[-:T.Z]/g, "").slice(0, 14)}`;
const WORKSPACE = path.join(ROOT, "outputs", THREAD_ID, "presentations", "easystudy-final");
const SLIDES = path.join(WORKSPACE, "slides");
const PREVIEW = path.join(WORKSPACE, "preview");
const LAYOUT = path.join(WORKSPACE, "layout");
const SKILL = "/Users/ouqixi/.codex/plugins/cache/openai-primary-runtime/presentations/26.601.10930/skills/presentations";
const RELEASE_SCREENSHOT = `${ROOT}/docs/screenshots/05-release-queue.png`;
const PROFILE_SCREENSHOT = `${ROOT}/docs/screenshots/07-profile-result.png`;

const slides = [
  { title: "EasyStudy", kicker: "Group 1 final project", body: ["Study-room discovery, queueing and seat handover", "4229M + 4231 + 4213 integrated coursework"], kind: "title" },
  { title: "The problem", kicker: "Why this matters", body: ["Students waste time checking study rooms without live availability.", "Seat handover is informal, unfair, and hard to verify.", "Existing information does not protect privacy or support queue priority."], kind: "problem" },
  { title: "Product concept", kicker: "What EasyStudy does", body: ["Find study rooms by region, district, occupancy and search.", "Register a private seat without exposing exact seat ownership.", "Release a seat into a queue and confirm handover from both sides.", "Record availability reports, notifications and profile evidence."], kind: "solution" },
  { title: "User journey", kicker: "Expo Go demo flow", body: ["Login or load demo seed", "Search study rooms and select a seat", "Register / release / queue", "Accept and confirm handover", "Profile shows result"], kind: "journey" },
  { title: "System architecture", kicker: "Mobile, API, storage and native boundaries", body: ["Expo React Native app", "FastAPI backend on 127.0.0.1:8016", "Android emulator reaches API via 10.0.2.2", "Local JSON for demo; Firebase boundary for configured deployment", "Native Google Sign-In and AICore require development build"], kind: "architecture" },
  { title: "Completed features", kicker: "What the current prototype can show", body: ["Demo seed: seat owner + queue student + releasing seat.", "Study-room discovery: search, filters, sorting and favorite study rooms.", "Seat workflow: register, release, queue, accept and confirm.", "Screenshot helper completes one-emulator profile evidence."], kind: "features" },
  { title: "Firebase sign-in boundary", kicker: "Implemented, but not overclaimed", body: ["Mobile requests Google credential and exchanges it for Firebase ID token.", "Backend verifies the token with Firebase Auth API.", "Expo Go cannot load native Google Sign-In module.", "Real proof requires native build, OAuth client, package/SHA setup and real account."], kind: "firebase" },
  { title: "Local AI verification boundary", kicker: "Rollback-safe verifier contract", body: ["Feature flag: EXPO_PUBLIC_LOCAL_VERIFIER=1.", "Android native module can call AICore / Gemma-style local verifier.", "Expo Go and iOS return unsupported and use backend demo fallback.", "Backend stores only the verdict, not the original photo."], kind: "ai" },
  { title: "UI / UX handoff", kicker: "4213 design evidence", body: ["Modern flat E logo with seat cue.", "Improved light-mode palette: library blue, mist background and teal accent.", "Figma MCP was quota-blocked, so we provide importable SVG, PNG preview and tokens.", "Readable states for login, study-room search, release queue and profile."], kind: "ux" },
  { title: "Testing and packaging", kicker: "Lab-style evidence chain", body: ["verify-demo.sh: 4 backend tests, TypeScript, token JSON, Figma preview.", "Emulator smoke test proves release queue and completed profile screenshots.", "package-submission.sh: tracked files only; excludes secrets and dependencies.", "Submission checklist defines screenshot order and readiness statement."], kind: "testing" },
  { title: "Course mapping", kicker: "How the three subjects fit together", body: ["4229M: SDLC, system boundary, testing, AI verifier limitation.", "4231: mobile cloud/backend API, Firebase Auth, persistence and validation.", "4213: UX/UI flow, prototype, visual system and usability evidence."], kind: "course" },
  { title: "Conclusion", kicker: "Ready demo, honest next steps", body: ["Ready for Expo Go demo and project presentation.", "Ready for Figma handoff through local import package.", "Future work: real Firebase sign-in proof, native Android AICore test, iOS verifier option."], kind: "close" },
];

function esc(value) {
  return String(value).replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$/g, "\\$");
}

function slideModule(index, item) {
  const n = String(index).padStart(2, "0");
  const bullets = item.body.map((text) => `    \`${esc(text)}\`,`).join("\n");
  return `
const BLUE = '#064E8C';
const TEAL = '#087A8D';
const MIST = '#F8FAFD';
const TEXT = '#17202B';
const MUTED = '#526170';

function bulletList(slide, ctx, items, x, y, w, gap = 52) {
  items.forEach((item, i) => {
    const top = y + i * gap;
    ctx.addShape(slide, { x, y: top + 9, w: 14, h: 14, fill: i % 2 === 0 ? BLUE : TEAL, line: ctx.line('#00000000', 0), geometry: 'ellipse' });
    ctx.addText(slide, { x: x + 28, y: top, w, h: 42, text: item, fontSize: 22, color: TEXT, insets: { left: 0, right: 0, top: 0, bottom: 0 } });
  });
}

export async function slide${n}(presentation, ctx) {
  const slide = presentation.slides.add();
  ctx.addShape(slide, { x: 0, y: 0, w: ctx.W, h: ctx.H, fill: MIST, line: ctx.line('#00000000', 0) });
  ctx.addShape(slide, { x: 0, y: 0, w: 18, h: ctx.H, fill: BLUE, line: ctx.line('#00000000', 0) });
  ctx.addShape(slide, { x: 18, y: 0, w: 9, h: ctx.H, fill: TEAL, line: ctx.line('#00000000', 0) });
  ctx.addText(slide, { x: 70, y: 46, w: 760, h: 34, text: \`${esc(item.kicker)}\`, fontSize: 18, color: TEAL, bold: true });
  ctx.addText(slide, { x: 70, y: 86, w: 840, h: 82, text: \`${esc(item.title)}\`, fontSize: ${item.kind === "title" ? 58 : 46}, color: BLUE, bold: true, typeface: ctx.fonts.title });
  ${item.kind === "title" ? `
  ctx.addShape(slide, { x: 850, y: 130, w: 250, h: 250, fill: '#FFFFFF', line: ctx.line('#CDE7F3', 2), geometry: 'roundRect' });
  await ctx.addImage(slide, { path: '${ROOT}/mobile/assets/easystudy-logo.png', x: 910, y: 190, w: 130, h: 130, fit: 'contain', alt: 'EasyStudy logo' });
  bulletList(slide, ctx, [${bullets}], 92, 260, 720, 62);
  ` : item.kind === "architecture" ? `
  const boxes = [
    ['Mobile App', 'Expo Go / React Native', 90, 245],
    ['API Backend', 'FastAPI auth, study rooms, queues, handovers', 390, 245],
    ['Storage', 'Local JSON / Firebase boundary', 700, 245],
    ['Native Build', 'Google Sign-In + AICore verifier', 980, 245],
  ];
  boxes.forEach(([a,b,x,y], i) => {
    ctx.addShape(slide, { x, y, w: 220, h: 145, fill: '#FFFFFF', line: ctx.line(i === 3 ? '#F2C46D' : '#CDE7F3', 2), geometry: 'roundRect' });
    ctx.addText(slide, { x: x + 18, y: y + 24, w: 185, h: 34, text: a, fontSize: 23, bold: true, color: BLUE });
    ctx.addText(slide, { x: x + 18, y: y + 66, w: 185, h: 58, text: b, fontSize: 17, color: MUTED });
  });
  ['HTTP API', 'state save', 'native only'].forEach((label, i) => {
    const x = 315 + i * 300;
    ctx.addShape(slide, { x, y: 300, w: 54, h: 4, fill: TEAL, line: ctx.line('#00000000', 0) });
    ctx.addText(slide, { x: x - 26, y: 322, w: 120, h: 24, text: label, fontSize: 15, color: MUTED, align: 'center' });
  });
  bulletList(slide, ctx, [${bullets}], 118, 460, 980, 42);
  ` : item.kind === "journey" ? `
  const steps = [${bullets}];
  steps.forEach((step, i) => {
    const x = 90 + i * 220;
    ctx.addShape(slide, { x, y: 285, w: 155, h: 155, fill: i % 2 === 0 ? '#E6F0FF' : '#E3F4EE', line: ctx.line('#CDE7F3', 2), geometry: 'ellipse' });
    ctx.addText(slide, { x: x + 34, y: 330, w: 88, h: 34, text: String(i + 1), fontSize: 32, bold: true, color: BLUE, align: 'center' });
    ctx.addText(slide, { x: x - 10, y: 465, w: 180, h: 60, text: step, fontSize: 19, bold: true, color: TEXT, align: 'center' });
    if (i < steps.length - 1) ctx.addShape(slide, { x: x + 164, y: 362, w: 58, h: 4, fill: TEAL, line: ctx.line('#00000000', 0) });
  });
  ` : item.kind === "testing" ? `
  ctx.addShape(slide, { x: 76, y: 215, w: 690, h: 365, fill: '#FFFFFF', line: ctx.line('#D8E6F0', 2), geometry: 'roundRect' });
  bulletList(slide, ctx, [${bullets}], 118, 260, 590, 58);
  ctx.addShape(slide, { x: 825, y: 172, w: 260, h: 410, fill: '#FFFFFF', line: ctx.line('#CDE7F3', 2), geometry: 'roundRect' });
  await ctx.addImage(slide, { path: '${PROFILE_SCREENSHOT}', x: 845, y: 192, w: 220, h: 370, fit: 'contain', alt: 'Completed EasyStudy profile screenshot' });
  ctx.addText(slide, { x: 825, y: 596, w: 260, h: 34, text: 'Completed profile evidence', fontSize: 16, bold: true, color: TEAL, align: 'center' });
  ` : item.kind === "features" ? `
  ctx.addShape(slide, { x: 76, y: 215, w: 690, h: 365, fill: '#FFFFFF', line: ctx.line('#D8E6F0', 2), geometry: 'roundRect' });
  bulletList(slide, ctx, [${bullets}], 118, 260, 590, 58);
  ctx.addShape(slide, { x: 825, y: 172, w: 260, h: 410, fill: '#FFFFFF', line: ctx.line('#CDE7F3', 2), geometry: 'roundRect' });
  await ctx.addImage(slide, { path: '${RELEASE_SCREENSHOT}', x: 845, y: 192, w: 220, h: 370, fit: 'contain', alt: 'EasyStudy release queue screenshot' });
  ctx.addText(slide, { x: 825, y: 596, w: 260, h: 34, text: 'Release queue evidence', fontSize: 16, bold: true, color: TEAL, align: 'center' });
  ` : `
  ctx.addShape(slide, { x: 76, y: 215, w: 760, h: 365, fill: '#FFFFFF', line: ctx.line('#D8E6F0', 2), geometry: 'roundRect' });
  bulletList(slide, ctx, [${bullets}], 118, 260, 650, 62);
  ctx.addShape(slide, { x: 890, y: 230, w: 260, h: 260, fill: '${item.kind === "close" ? "#E3F4EE" : "#E6F0FF"}', line: ctx.line('#CDE7F3', 2), geometry: 'roundRect' });
  ctx.addText(slide, { x: 925, y: 308, w: 190, h: 70, text: '${index < 10 ? `0${index}` : index}', fontSize: 62, bold: true, color: BLUE, align: 'center' });
  ctx.addText(slide, { x: 925, y: 390, w: 190, h: 44, text: 'EasyStudy', fontSize: 24, bold: true, color: TEAL, align: 'center' });
  `}
  ctx.addText(slide, { x: 70, y: 654, w: 420, h: 22, text: 'Group 1 | AU Chun Ngai, OU Qixi, CHAN Chun Hei, LAU Wai Shing', fontSize: 13, color: MUTED });
  ctx.addText(slide, { x: 1140, y: 654, w: 70, h: 22, text: '${index}/12', fontSize: 13, color: MUTED, align: 'right' });
  return slide;
}
`;
}

await fs.mkdir(SLIDES, { recursive: true });
await fs.mkdir(OUT, { recursive: true });
for (let i = 0; i < slides.length; i += 1) {
  await fs.writeFile(path.join(SLIDES, `slide-${String(i + 1).padStart(2, "0")}.mjs`), slideModule(i + 1, slides[i]), "utf8");
}
await fs.writeFile(path.join(WORKSPACE, "profile-plan.txt"), [
  "task mode: create",
  "primary deck-profile: product-platform",
  "secondary profile gates: engineering-platform",
  "proof objects: user journey, architecture map, feature completion, testing evidence, course mapping",
  "known limitations: Firebase and AICore native proof remain future-work boundaries",
].join("\\n") + "\\n", "utf8");

const result = spawnSync("node", [
  path.join(SKILL, "scripts/build_artifact_deck.mjs"),
  "--slides-dir", SLIDES,
  "--out", path.join(OUT, "EasyStudy_Group1_Presentation.pptx"),
  "--preview-dir", PREVIEW,
  "--layout-dir", LAYOUT,
  "--contact-sheet", path.join(OUT, "EasyStudy_Group1_Presentation_Contact_Sheet.png"),
  "--manifest", path.join(WORKSPACE, "artifact-build-manifest.json"),
  "--slide-count", "12",
  "--workspace", WORKSPACE,
  "--scale", "1",
], { cwd: ROOT, encoding: "utf8" });

if (result.status !== 0) {
  process.stdout.write(result.stdout);
  process.stderr.write(result.stderr);
  process.exit(result.status ?? 1);
}
process.stdout.write(result.stdout);

const SUPER_ADMIN_EMAIL = "chrispeter1022@gmail.com";
const ROLE_LABELS = {
  free: "免費",
  user: "免費",
  student: "學生",
  premium: "高級",
  admin: "管理員",
  super_admin: "最高管理員",
};
const MODEL_POLICY_ROLES = ["free", "student", "premium", "admin", "super_admin"];
const ROLE_DEFAULT_QUOTAS = {
  free: 20,
  student: 30,
};

const state = {
  me: null,
  aulamaUsers: [],
  easyStudy: null,
  easyStudyRooms: [],
  roomImageLibrary: null,
  models: [],
  modelPolicies: null,
  codex: null,
};

const $ = (selector) => document.querySelector(selector);

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function normalizeRole(role) {
  if (role === "user") return "free";
  if (role === "superadmin" || role === "super-admin" || role === "owner" || role === "root") return "super_admin";
  return ROLE_LABELS[role] ? role : "free";
}

function roleLabel(role) {
  return ROLE_LABELS[normalizeRole(role)] || "免費";
}

function isAdminRole(role) {
  const normalized = normalizeRole(role);
  return normalized === "admin" || normalized === "super_admin";
}

function isSuperAdminRole(role) {
  return normalizeRole(role) === "super_admin";
}

function studentStatusLabel(status, verified) {
  if (verified) return "已驗證";
  return { none: "未驗證", pending: "待審", rejected: "未通過", verified: "已驗證" }[status] || "未驗證";
}

function caseStatusLabel(status) {
  return { open: "待處理", reviewing: "處理中", resolved: "已處理", rejected: "已拒絕", closed: "已關閉" }[status] || status;
}

function setStatus(message, tone = "warn") {
  const banner = $("#status-banner");
  if (!message) {
    banner.hidden = true;
    banner.textContent = "";
    return;
  }
  banner.hidden = false;
  banner.textContent = message;
  banner.dataset.tone = tone;
}

async function api(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    credentials: "include",
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(options.headers || {}),
    },
  });
  const text = await response.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { raw: text };
  }
  if (!response.ok) {
    const error = new Error(data?.detail || data?.error || data?.message || `HTTP ${response.status}`);
    error.status = response.status;
    error.data = data;
    throw error;
  }
  return data;
}

function easyApi(path, options = {}) {
  return api(`/easystudy-api/api${path}`, options);
}

async function roomImageApi(path, options = {}) {
  const response = await fetch(`/easystudy-room-images-api/api${path}`, {
    ...options,
    credentials: "include",
    headers: {
      ...(options.headers || {}),
    },
  });
  const text = await response.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { raw: text };
  }
  if (!response.ok) {
    const error = new Error(data?.detail || data?.error || data?.message || `HTTP ${response.status}`);
    error.status = response.status;
    error.data = data;
    throw error;
  }
  return data;
}

function setPanel(name) {
  document.querySelectorAll(".nav-item").forEach((item) => {
    item.classList.toggle("is-active", item.dataset.panel === name);
  });
  document.querySelectorAll(".panel").forEach((panel) => {
    panel.classList.toggle("is-active", panel.id === `panel-${name}`);
  });
  $("#page-title").textContent = {
    overview: "統一管理後台",
    "aulama-chat": "Aulama Chat 管理",
    easystudy: "EasyStudy 管理",
  }[name] || "統一管理後台";
}

function bindNavigation() {
  document.querySelectorAll("[data-panel], [data-panel-link]").forEach((element) => {
    element.addEventListener("click", (event) => {
      const panel = element.dataset.panel || element.dataset.panelLink;
      if (!panel) return;
      event.preventDefault();
      setPanel(panel);
      history.replaceState(null, "", `#${panel}`);
    });
  });

  const initial = location.hash.replace("#", "");
  if (["overview", "aulama-chat", "easystudy"].includes(initial)) {
    setPanel(initial);
  }
}

async function loadSession() {
  try {
    state.me = await api("/hermes-auth/me");
  } catch (error) {
    location.replace(`/login.html?next=${encodeURIComponent("/admin/")}`);
    throw error;
  }

  if (!state.me?.is_admin) {
    location.replace(`/admin-forbidden.html?next=${encodeURIComponent("/admin/")}`);
    throw new Error("Admin permission is required");
  }

  $("#me-email").textContent = state.me.email || "-";
  $("#me-role").textContent = roleLabel(state.me.role || "admin");
}

function renderOverview() {
  const summary = state.easyStudy?.summary || {};
  const codexStatus = state.codex ? (state.codex.installed ? "已安裝" : "未安裝") : "-";
  $("#overview-kpis").innerHTML = [
    ["Aulama 用戶", state.aulamaUsers.length || "-"],
    ["Chat 模型", state.models.length || "-"],
    ["EasyStudy 用戶", summary.total_users ?? "-"],
    ["學生待審", summary.pending_student_reviews ?? "-"],
    ["投訴 / 申訴", state.easyStudy ? (summary.open_reports || 0) + (summary.open_appeals || 0) : "-"],
    ["自訂封面", state.easyStudyRooms.length ? `${selectedRoomImageCount()}/${state.easyStudyRooms.length}` : "-"],
    ["Codex", codexStatus],
  ].map(([label, value]) => `<article class="kpi"><strong>${escapeHtml(value)}</strong><span>${escapeHtml(label)}</span></article>`).join("");
}

async function loadAulamaUsers() {
  const data = await api("/hermes-auth/users");
  state.aulamaUsers = data.users || [];
  renderAulamaUsers();
}

function renderAulamaUsers() {
  const body = $("#aulama-users-body");
  if (!state.aulamaUsers.length) {
    body.innerHTML = '<tr><td colspan="6">暫時沒有用戶。</td></tr>';
    return;
  }

  body.innerHTML = state.aulamaUsers.map((user) => {
    const email = String(user.email || "").toLowerCase();
    const role = normalizeRole(user.role || "free");
    const locked = Boolean(user.locked) || email === SUPER_ADMIN_EMAIL || role === "super_admin";
    const quotaDisabled = locked || isAdminRole(role);
    const roleOptions = [
      ["free", "免費"],
      ["student", "學生"],
      ["premium", "高級"],
      ["admin", "管理員"],
      ...(role === "super_admin" ? [["super_admin", "最高管理員"]] : []),
    ].map(([value, label]) => `<option value="${value}" ${role === value ? "selected" : ""}>${label}</option>`).join("");

    return `
      <tr data-email="${escapeHtml(email)}">
        <td>
          <strong>${escapeHtml(user.email)}</strong>
          <small>${email === SUPER_ADMIN_EMAIL ? "最高管理員" : escapeHtml(user.display_name || user.source || "")}</small>
        </td>
        <td><select data-field="role" ${locked ? "disabled" : ""}>${roleOptions}</select></td>
        <td><input type="checkbox" data-field="blocked" ${user.blocked ? "checked" : ""} ${quotaDisabled ? "disabled" : ""}></td>
        <td><input type="number" min="0" max="100000" data-field="daily_limit" value="${Number(user.daily_limit || 0)}" ${quotaDisabled ? "disabled" : ""}></td>
        <td>${Number(user.used_today || 0)}</td>
        <td><button data-save-aulama ${locked ? "disabled" : ""}>保存</button></td>
      </tr>
    `;
  }).join("");

  body.querySelectorAll('[data-field="role"]').forEach((select) => {
    select.addEventListener("change", () => {
      const row = select.closest("tr");
      const adminRole = isAdminRole(select.value);
      row.querySelector('[data-field="blocked"]').disabled = adminRole;
      row.querySelector('[data-field="daily_limit"]').disabled = adminRole;
      if (adminRole) {
        row.querySelector('[data-field="blocked"]').checked = false;
        row.querySelector('[data-field="daily_limit"]').value = "0";
      } else if (ROLE_DEFAULT_QUOTAS[select.value]) {
        const limitInput = row.querySelector('[data-field="daily_limit"]');
        if (!Number(limitInput.value) || Number(limitInput.value) === ROLE_DEFAULT_QUOTAS.free) {
          limitInput.value = String(ROLE_DEFAULT_QUOTAS[select.value]);
        }
      }
    });
  });

  body.querySelectorAll("[data-save-aulama]").forEach((button) => {
    button.addEventListener("click", () => saveAulamaUser(button.closest("tr")));
  });
}

async function saveAulamaUser(row) {
  const email = row.dataset.email;
  const role = row.querySelector('[data-field="role"]').value;
  const blocked = row.querySelector('[data-field="blocked"]').checked;
  const dailyLimit = Number(row.querySelector('[data-field="daily_limit"]').value || 0);
  row.classList.add("is-saving");
  try {
    await api("/hermes-auth/users", {
      method: "POST",
      body: JSON.stringify({ email, role, active: true, blocked, daily_limit: dailyLimit }),
    });
    setStatus("Aulama 用戶權限已保存。", "good");
    await loadAulamaUsers();
    renderOverview();
  } catch (error) {
    setStatus(`保存失敗：${error.message}`);
  } finally {
    row.classList.remove("is-saving");
  }
}

async function loadModels() {
  const [data, policyData] = await Promise.all([
    api("/hermes-api/models/curated"),
    api("/hermes-api/admin/model-policies"),
  ]);
  const groups = data.groups || [];
  state.models = groups.flatMap((group) => (group.models || []).map((model) => ({ ...model, group: group.group })));
  state.modelPolicies = policyData;

  const grid = $("#model-grid");
  grid.innerHTML = "";
  for (const group of groups) {
    const card = document.createElement("article");
    card.innerHTML = `<h3>${escapeHtml(group.group)}</h3>`;
    const list = document.createElement("div");
    list.className = "model-list";
    for (const model of group.models || []) {
      const item = document.createElement("div");
      item.innerHTML = `<b>${escapeHtml(model.name || model.id)}</b><code>${escapeHtml(model.id)}</code><small>${escapeHtml(model.note || "")}</small>`;
      list.append(item);
    }
    card.append(list);
    grid.append(card);
  }

  renderModelPolicies();
}

function renderModelPolicies() {
  const container = $("#model-policy-grid");
  const policyData = state.modelPolicies || {};
  const safeModels = (policyData.available_groups || []).flatMap((group) =>
    (group.models || []).map((model) => ({ ...model, group: group.group }))
  );
  const allModels = state.models.length ? state.models : safeModels;
  const policies = policyData.policies || {};
  container.innerHTML = "";

  for (const role of MODEL_POLICY_ROLES) {
    const card = document.createElement("article");
    card.className = "policy-role-card";
    const locked = isAdminRole(role);
    const displayModels = isSuperAdminRole(role) ? allModels : safeModels;
    const selected = isSuperAdminRole(role)
      ? new Set(allModels.map((model) => model.id))
      : role === "admin"
        ? new Set(safeModels.map((model) => model.id))
        : new Set(policies[role] || []);

    card.innerHTML = `
      <header>
        <div>
          <strong>${ROLE_LABELS[role]}</strong>
          <small>${isSuperAdminRole(role) ? "固定完整權限：Codex、Hermès Agent、VPS 工具" : role === "admin" ? "可管理後台；聊天仍使用安全模型清單" : "只可使用已勾選純聊天模型"}</small>
        </div>
        <span>${locked ? "Locked" : `${selected.size}/${safeModels.length}`}</span>
      </header>
    `;

    const list = document.createElement("div");
    list.className = "policy-model-list";
    for (const model of displayModels) {
      const label = document.createElement("label");
      label.className = "policy-model-check";
      label.innerHTML = `
        <input type="checkbox" data-policy-role="${role}" value="${escapeHtml(model.id)}" ${selected.has(model.id) ? "checked" : ""} ${locked ? "disabled" : ""}>
        <span>
          <b>${escapeHtml(model.name || model.id)}</b>
          <small>${escapeHtml(model.group)} · ${escapeHtml(model.id)}</small>
        </span>
      `;
      list.append(label);
    }
    card.append(list);
    container.append(card);
  }
}

async function saveModelPolicies() {
  const status = $("#model-policy-status");
  const policies = { free: [], student: [], premium: [] };
  document.querySelectorAll("#model-policy-grid input[data-policy-role]:checked").forEach((input) => {
    const role = normalizeRole(input.dataset.policyRole);
    if (role === "free" || role === "student" || role === "premium") {
      policies[role].push(input.value);
    }
  });

  status.textContent = "保存中...";
  try {
    const data = await api("/hermes-api/admin/model-policies", {
      method: "POST",
      body: JSON.stringify({ policies }),
    });
    state.modelPolicies = data;
    renderModelPolicies();
    status.textContent = "已保存";
    setStatus("模型權限已保存。", "good");
    setTimeout(() => {
      if (status.textContent === "已保存") status.textContent = "";
    }, 1800);
  } catch (error) {
    status.textContent = error.message;
    setStatus(`模型權限保存失敗：${error.message}`);
  }
}

async function loadCodex() {
  try {
    const data = await api("/hermes-api/admin/codex/status");
    state.codex = data;
    $("#codex-status").textContent = JSON.stringify(data, null, 2);
  } catch (error) {
    state.codex = null;
    $("#codex-status").textContent = error.message;
    throw error;
  }
}

async function loadTerminalInfo() {
  try {
    const data = await api("/hermes-api/admin/terminal/info");
    $("#terminal-info").textContent = `允許目錄：${(data.allowed_cwds || []).join(", ")}`;
  } catch (error) {
    $("#terminal-info").textContent = error.message;
    throw error;
  }
}

async function runTerminal(command, cwd) {
  const output = $("#terminal-output");
  output.textContent = "執行中...";
  try {
    const data = await api("/hermes-api/admin/terminal/run", {
      method: "POST",
      body: JSON.stringify({ command, cwd, timeout: 60 }),
    });
    output.textContent = [
      `$ ${command}`,
      `exit ${data.exit_code} · ${data.duration_ms}ms`,
      "",
      data.stdout || "",
      data.stderr ? `\n[stderr]\n${data.stderr}` : "",
    ].join("\n");
  } catch (error) {
    output.textContent = error.message;
  }
}

async function loadEasyStudy() {
  try {
    state.easyStudy = await easyApi("/admin/dashboard-token?days=14");
    renderEasyStudy();
  } catch (error) {
    state.easyStudy = null;
    renderEasyStudyError(error);
    throw error;
  }
}

function renderEasyStudyError(error) {
  const message = escapeHtml(error?.message || "無法載入 EasyStudy 後台資料。");
  $("#easystudy-kpis").innerHTML = `<article class="kpi"><strong>!</strong><span>${message}</span></article>`;
  $("#room-image-manager").innerHTML = `<div class="case-item"><strong>自修室圖片無法載入。</strong><span>${message}</span></div>`;
  $("#student-reviews").innerHTML = `<div class="case-item"><strong>學生身份審核無法載入。</strong><span>${message}</span></div>`;
  $("#easy-cases").innerHTML = `<div class="case-item"><strong>投訴與申訴無法載入。</strong><span>${message}</span></div>`;
  $("#easy-trends").innerHTML = `<div class="trend-item"><strong>繁忙趨勢無法載入。</strong><span>${message}</span></div>`;
  $("#easy-users-body").innerHTML = `<tr><td colspan="5">${message}</td></tr>`;
}

function renderEasyStudy() {
  const data = state.easyStudy;
  const summary = data?.summary || {};
  $("#easystudy-kpis").innerHTML = [
    ["用戶", summary.total_users ?? 0],
    ["已驗證學生", summary.student_verified_users ?? 0],
    ["待審", summary.pending_student_reviews ?? 0],
    ["使用中座位", summary.active_sessions ?? 0],
  ].map(([label, value]) => `<article class="kpi"><strong>${escapeHtml(value)}</strong><span>${escapeHtml(label)}</span></article>`).join("");
  renderStudentReviews(data.student_reviews || []);
  renderEasyCases(data.user_reports || [], data.appeals || []);
  renderEasyTrends(data.occupancy_trends || []);
  renderEasyUsers(data.users || []);
}

function roomImageSelection(roomId) {
  return state.roomImageLibrary?.selections?.[`${roomId}:current`] || null;
}

function selectedRoomImageCount() {
  return state.easyStudyRooms.filter((room) => roomImageSelection(room.room_id)).length;
}

function roomImagePreviewUrl(roomId) {
  const selection = roomImageSelection(roomId);
  const rawUrl = selection?.url || `/easystudy/room-image-audit/current/${roomId}.jpg`;
  try {
    const url = new URL(rawUrl, location.origin);
    const version = selection?.selected_at || selection?.uploaded_at || selection?.upload_id;
    if (version && !url.searchParams.has("selected")) {
      url.searchParams.set("selected", version);
    }
    return url.toString();
  } catch {
    return `/easystudy/room-image-audit/current/${encodeURIComponent(roomId)}.jpg`;
  }
}

function renderRoomImageManager() {
  const target = $("#room-image-manager");
  const rooms = state.easyStudyRooms || [];
  if (!rooms.length) {
    target.innerHTML = '<div class="case-item"><strong>未能取得自修室清單。</strong><span>請先刷新 EasyStudy 資料。</span></div>';
    return;
  }

  target.innerHTML = rooms.map((room) => {
    const selection = roomImageSelection(room.room_id);
    const previewUrl = roomImagePreviewUrl(room.room_id);
    const selectedText = selection
      ? `現用自訂圖 · ${escapeHtml(selection.uploaded_at || selection.selected_at || "")}`
      : "目前使用內置圖；上傳後會改用自訂圖。";
    return `
      <article class="room-image-item" data-room-image-card="${escapeHtml(room.room_id)}">
        <img src="${escapeHtml(previewUrl)}" alt="${escapeHtml(room.name_zh || room.name)} 封面預覽" loading="lazy">
        <div class="room-image-meta">
          <strong>${escapeHtml(room.name_zh || room.name)}</strong>
          <span>${escapeHtml(room.name || "")}</span>
          <small>${selectedText}</small>
        </div>
        <label class="room-image-upload-button">
          <input type="file" accept="image/jpeg,image/png,image/webp" data-room-upload="${escapeHtml(room.room_id)}">
          上傳圖片
        </label>
      </article>
    `;
  }).join("");

  target.querySelectorAll("[data-room-upload]").forEach((input) => {
    input.addEventListener("change", () => uploadRoomImage(input.dataset.roomUpload, input.files?.[0], input));
  });
}

async function loadRoomImageManager() {
  const [rooms, library] = await Promise.all([
    easyApi("/rooms"),
    roomImageApi("/library"),
  ]);
  state.easyStudyRooms = Array.isArray(rooms) ? rooms : rooms?.rooms || [];
  state.roomImageLibrary = library;
  renderRoomImageManager();
}

async function uploadRoomImage(roomId, file, input) {
  if (!roomId || !file) return;
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    setStatus("只支援 JPEG、PNG 或 WebP 圖片。");
    input.value = "";
    return;
  }
  const maxBytes = Number(state.roomImageLibrary?.limits?.max_bytes || 8 * 1024 * 1024);
  if (file.size > maxBytes) {
    setStatus(`圖片太大，請上傳 ${Math.round(maxBytes / 1024 / 1024)}MB 以下的圖片。`);
    input.value = "";
    return;
  }

  const card = input?.closest?.("[data-room-image-card]");
  card?.classList.add("is-saving");
  setStatus(`正在上傳 ${file.name}...`, "info");
  try {
    const uploader = state.me?.email || "Aulama Admin";
    const uploaded = await roomImageApi(`/rooms/${encodeURIComponent(roomId)}/uploads`, {
      method: "POST",
      body: file,
      headers: {
        "Content-Type": file.type || "application/octet-stream",
        "X-Original-Filename": encodeURIComponent(file.name || "room-cover"),
        "X-Uploader-Name": encodeURIComponent(uploader),
        "X-Upload-Note": "Uploaded from Aulama Admin room cover manager",
      },
    });
    const uploadId = uploaded?.image?.upload_id;
    if (!uploadId) throw new Error("Upload succeeded but no upload_id was returned");
    const selected = await roomImageApi(`/rooms/${encodeURIComponent(roomId)}/select`, {
      method: "POST",
      body: JSON.stringify({ upload_id: uploadId, slot: "current" }),
      headers: {
        "Content-Type": "application/json",
        "X-Uploader-Name": encodeURIComponent(uploader),
      },
    });
    state.roomImageLibrary = selected?.library || uploaded?.library || state.roomImageLibrary;
    renderRoomImageManager();
    renderOverview();
    setStatus("自修室封面已上傳並設為現用圖片。首頁會在重新載入或下一次自動刷新後顯示。", "good");
  } catch (error) {
    setStatus(`上傳失敗：${error.message}`);
  } finally {
    card?.classList.remove("is-saving");
    input.value = "";
  }
}

function renderStudentReviews(reviews) {
  const pending = reviews.filter((item) => item.status === "pending");
  const target = $("#student-reviews");
  if (!pending.length) {
    target.innerHTML = '<div class="case-item"><strong>暫時沒有待審學生身份。</strong><span>AI 未能通過的個案會在此顯示。</span></div>';
    return;
  }
  target.innerHTML = pending.slice(0, 12).map((review) => `
    <div class="case-item">
      <strong>${escapeHtml(review.user?.display_name || review.user?.email || review.user_id)}</strong>
      <span>${escapeHtml(review.user?.email || "")}</span>
      <span>學生編號：${escapeHtml(review.student_id)} · 信心度 ${Number(review.verification?.confidence || 0)}%</span>
      <span>${escapeHtml(review.verification?.message || "")}</span>
      ${review.evidence_image_url
        ? `<div class="review-evidence"><img src="${escapeHtml(review.evidence_image_url)}" alt="學生證相片"></div>`
        : '<div class="review-evidence missing">未有上傳相片，請要求用戶重新提交。</div>'}
      <div class="case-actions">
        <button data-review-approve="${escapeHtml(review.review_id)}">通過</button>
        <button class="danger" data-review-reject="${escapeHtml(review.review_id)}">拒絕</button>
        <button class="danger" data-review-reset="${escapeHtml(review.user_id)}">重置學生驗證</button>
      </div>
    </div>
  `).join("");
  target.querySelectorAll("[data-review-approve]").forEach((button) => {
    button.addEventListener("click", () => updateStudentReview(button.dataset.reviewApprove, "approve"));
  });
  target.querySelectorAll("[data-review-reject]").forEach((button) => {
    button.addEventListener("click", () => updateStudentReview(button.dataset.reviewReject, "reject"));
  });
  target.querySelectorAll("[data-review-reset]").forEach((button) => {
    button.addEventListener("click", () => removeStudentVerification(button.dataset.reviewReset));
  });
}

function renderEasyCases(reports, appeals) {
  const openReports = reports.filter((item) => ["open", "reviewing"].includes(item.status));
  const openAppeals = appeals.filter((item) => ["open", "reviewing"].includes(item.status));
  const target = $("#easy-cases");
  const items = [
    ...openReports.map((item) => ({ type: "report", item })),
    ...openAppeals.map((item) => ({ type: "appeal", item })),
  ];
  if (!items.length) {
    target.innerHTML = '<div class="case-item"><strong>暫時沒有待處理個案。</strong><span>投訴與申訴會集中顯示在此。</span></div>';
    return;
  }
  target.innerHTML = items.slice(0, 12).map(({ type, item }) => {
    const title = type === "report"
      ? `投訴：${item.reported_user?.display_name || item.reported_user?.email || item.reported_user_id}`
      : `申訴：${item.user?.display_name || item.email || item.user_id}`;
    const body = item.reason;
    const id = type === "report" ? item.report_id : item.appeal_id;
    return `
      <div class="case-item">
        <strong>${escapeHtml(title)}</strong>
        <span>${escapeHtml(caseStatusLabel(item.status))} · ${escapeHtml(item.created_at || "")}</span>
        <span>${escapeHtml(body)}</span>
        <div class="case-actions">
          <button class="ghost" data-case-reviewing="${escapeHtml(type)}:${escapeHtml(id)}">處理中</button>
          <button data-case-resolved="${escapeHtml(type)}:${escapeHtml(id)}">已處理</button>
          ${type === "report" ? `<button class="danger" data-case-restore="${escapeHtml(id)}">回復信用分</button>` : `<button class="ghost" data-case-closed="${escapeHtml(id)}">關閉</button>`}
        </div>
      </div>
    `;
  }).join("");
  target.querySelectorAll("[data-case-reviewing]").forEach((button) => {
    const [type, id] = button.dataset.caseReviewing.split(":");
    button.addEventListener("click", () => updateCase(type, id, "reviewing"));
  });
  target.querySelectorAll("[data-case-resolved]").forEach((button) => {
    const [type, id] = button.dataset.caseResolved.split(":");
    button.addEventListener("click", () => updateCase(type, id, "resolved"));
  });
  target.querySelectorAll("[data-case-restore]").forEach((button) => {
    button.addEventListener("click", () => updateCase("report", button.dataset.caseRestore, "resolved", true));
  });
  target.querySelectorAll("[data-case-closed]").forEach((button) => {
    button.addEventListener("click", () => updateCase("appeal", button.dataset.caseClosed, "closed"));
  });
}

function renderEasyTrends(trends) {
  const target = $("#easy-trends");
  if (!trends.length) {
    target.innerHTML = '<div class="trend-item"><strong>暫時未有足夠趨勢資料。</strong><span>有現場回報或 App 使用量後會開始形成趨勢。</span></div>';
    return;
  }
  target.innerHTML = trends.slice(0, 8).map((trend) => `
    <div class="trend-item">
      <strong>${escapeHtml(trend.room_name_zh || trend.room_name)}</strong>
      <span>平均繁忙度 ${Number(trend.average_score || 0).toFixed(1)} / 100 · ${trend.points?.length || 0} 日資料</span>
    </div>
  `).join("");
}

function renderEasyUsers(users) {
  const body = $("#easy-users-body");
  if (!users.length) {
    body.innerHTML = '<tr><td colspan="5">暫時沒有 EasyStudy 用戶。</td></tr>';
    return;
  }
  body.innerHTML = users.slice(0, 80).map((user) => {
    const verified = Boolean(user.is_student_verified);
    const status = studentStatusLabel(user.student_verification_status, verified);
    const canReset = verified || user.student_verification_status !== "none" || user.verified_student_name || user.verified_school_name;
    return `
      <tr data-easy-user="${escapeHtml(user.user_id)}">
        <td>
          <strong>${escapeHtml(user.display_name || user.email)}</strong>
          <small>${escapeHtml(user.email)}</small>
        </td>
        <td><span class="pill ${verified ? "good" : user.student_verification_status === "pending" ? "warn" : ""}">${escapeHtml(status)}</span></td>
        <td>${Number(user.trust_score ?? 0)}</td>
        <td>${user.status === "blocked" ? '<span class="pill bad">已封鎖</span>' : '<span class="pill good">正常</span>'}</td>
        <td>${canReset ? '<button class="danger" data-remove-student>重置學生驗證</button>' : ""}</td>
      </tr>
    `;
  }).join("");
  body.querySelectorAll("[data-remove-student]").forEach((button) => {
    const row = button.closest("tr");
    button.addEventListener("click", () => removeStudentVerification(row.dataset.easyUser));
  });
}

async function updateStudentReview(reviewId, action) {
  if (!reviewId) return;
  try {
    await easyApi(`/admin/token/student-verifications/${encodeURIComponent(reviewId)}/${action}`, {
      method: "POST",
      body: JSON.stringify({ note: `Updated from Aulama Admin: ${action}` }),
    });
    setStatus("學生身份審核已更新。", "good");
    await loadEasyStudy();
    renderOverview();
  } catch (error) {
    setStatus(`學生審核更新失敗：${error.message}`);
  }
}

async function removeStudentVerification(userId) {
  if (!userId) return;
  try {
    await easyApi(`/admin/token/users/${encodeURIComponent(userId)}/student-verification/remove`, {
      method: "POST",
      body: JSON.stringify({ note: "Removed from Aulama Admin." }),
    });
    setStatus("學生身份已移除。", "good");
    await loadEasyStudy();
    renderOverview();
  } catch (error) {
    setStatus(`移除失敗：${error.message}`);
  }
}

async function updateCase(type, id, status, restoreScore = false) {
  if (!id) return;
  const path = type === "report"
    ? `/admin/token/reports/${encodeURIComponent(id)}/status`
    : `/admin/token/appeals/${encodeURIComponent(id)}/status`;
  try {
    await easyApi(path, {
      method: "POST",
      body: JSON.stringify({
        status,
        restore_score: Boolean(restoreScore),
        note: `Updated from Aulama Admin: ${status}`,
      }),
    });
    setStatus("個案狀態已更新。", "good");
    await loadEasyStudy();
    renderOverview();
  } catch (error) {
    setStatus(`個案更新失敗：${error.message}`);
  }
}

async function refreshAll() {
  setStatus("正在載入後台資料...", "info");
  const tasks = [
    ["Aulama 用戶", loadAulamaUsers()],
    ["Chat 模型", loadModels()],
    ["Codex 狀態", loadCodex()],
    ["Terminal 狀態", loadTerminalInfo()],
    ["EasyStudy", loadEasyStudy()],
    ["自修室圖片", loadRoomImageManager()],
  ];
  const results = await Promise.allSettled(tasks.map(([, task]) => task));
  const failed = results
    .map((result, index) => result.status === "rejected" ? `${tasks[index][0]}：${result.reason?.message || "載入失敗"}` : "")
    .filter(Boolean);
  renderOverview();
  if (failed.length) {
    setStatus(`部分資料載入失敗：${failed.join("；")}`);
  } else {
    setStatus("後台資料已更新。", "good");
    setTimeout(() => {
      const banner = $("#status-banner");
      if (banner.dataset.tone === "good") setStatus("");
    }, 1600);
  }
}

function bindActions() {
  $("#logout-button").addEventListener("click", async () => {
    await fetch("/hermes-auth/logout", { method: "POST", credentials: "include" }).catch(() => null);
    location.href = `/login.html?logout=1&next=${encodeURIComponent("/admin/")}`;
  });
  $("#refresh-button").addEventListener("click", refreshAll);
  $("#reload-users")?.addEventListener("click", () => loadAulamaUsers().then(renderOverview).catch((error) => setStatus(error.message)));
  $("#reload-models")?.addEventListener("click", () => loadModels().then(renderOverview).catch((error) => setStatus(error.message)));
  $("#save-model-policies")?.addEventListener("click", saveModelPolicies);
  $("#reload-codex")?.addEventListener("click", () => loadCodex().then(renderOverview).catch((error) => setStatus(error.message)));
  $("#reload-room-images")?.addEventListener("click", () => loadRoomImageManager().then(renderOverview).catch((error) => setStatus(error.message)));
  $("#terminal-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    runTerminal($("#terminal-command").value, $("#terminal-cwd").value);
  });
  document.querySelectorAll("[data-terminal-command]").forEach((button) => {
    button.addEventListener("click", () => {
      $("#terminal-command").value = button.dataset.terminalCommand || "";
      setPanel("aulama-chat");
      $("#terminal-command").focus();
    });
  });
}

async function boot() {
  try {
    bindNavigation();
    await loadSession();
    bindActions();
    $("#boot").hidden = true;
    $("#app").hidden = false;
    await refreshAll();
  } catch (error) {
    if (!document.hidden) {
      $("#boot").innerHTML = `<div><strong>後台載入失敗</strong><span>${escapeHtml(error.message || error)}</span></div>`;
    }
  }
}

void boot();

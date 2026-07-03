import { requireAdmin, signOutToLogin } from "/auth-guard.js?v=20260703-easystudy-admin";

const SUPER_ADMIN_EMAIL = "chrispeter1022@gmail.com";
const state = {
  auth: null,
  firebaseToken: "",
  aulamaUsers: [],
  easyStudy: null,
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

function roleLabel(role) {
  return { free: "免費", user: "免費", premium: "高級", admin: "管理員" }[role] || "免費";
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
    throw new Error(data?.detail || data?.error || data?.message || `HTTP ${response.status}`);
  }
  return data;
}

async function easyApi(path, options = {}) {
  if (!state.firebaseToken) {
    state.firebaseToken = await state.auth.user.getIdToken();
  }
  return api(`/easystudy-api/api${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${state.firebaseToken}`,
      ...(options.headers || {}),
    },
  });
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

function renderOverview() {
  const easy = state.easyStudy;
  const summary = easy?.summary || {};
  $("#overview-kpis").innerHTML = [
    ["Aulama 用戶", state.aulamaUsers.length],
    ["EasyStudy 用戶", summary.total_users ?? "-"],
    ["學生待審", summary.pending_student_reviews ?? "-"],
    ["投訴 / 申訴", easy ? (summary.open_reports || 0) + (summary.open_appeals || 0) : "-"],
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
    const role = user.role === "user" ? "free" : (user.role || "free");
    const locked = Boolean(user.locked) || email === SUPER_ADMIN_EMAIL;
    const quotaDisabled = locked || role === "admin";
    return `
      <tr data-email="${escapeHtml(email)}">
        <td>
          <strong>${escapeHtml(user.email)}</strong>
          <small>${email === SUPER_ADMIN_EMAIL ? "最高管理員" : escapeHtml(user.display_name || user.source || "")}</small>
        </td>
        <td>
          <select data-field="role" ${locked ? "disabled" : ""}>
            <option value="free" ${role === "free" ? "selected" : ""}>免費</option>
            <option value="premium" ${role === "premium" ? "selected" : ""}>高級</option>
            <option value="admin" ${role === "admin" ? "selected" : ""}>管理員</option>
          </select>
        </td>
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
      const isAdmin = select.value === "admin";
      row.querySelector('[data-field="blocked"]').disabled = isAdmin;
      row.querySelector('[data-field="daily_limit"]').disabled = isAdmin;
      if (isAdmin) {
        row.querySelector('[data-field="blocked"]').checked = false;
        row.querySelector('[data-field="daily_limit"]').value = "0";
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
    await loadEasyStudy();
    renderOverview();
  } catch (error) {
    setStatus(`保存失敗：${error.message}`);
  } finally {
    row.classList.remove("is-saving");
  }
}

async function loadEasyStudy() {
  state.firebaseToken = await state.auth.user.getIdToken();
  state.easyStudy = await easyApi("/admin/dashboard-token?days=14");
  renderEasyStudy();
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
    target.innerHTML = '<div class="case-item"><strong>暫時沒有待處理個案。</strong><span>投訴同申訴會集中顯示喺呢度。</span></div>';
    return;
  }
  target.innerHTML = items.slice(0, 12).map(({ type, item }) => {
    const title = type === "report"
      ? `投訴：${item.reported_user?.display_name || item.reported_user?.email || item.reported_user_id}`
      : `申訴：${item.user?.display_name || item.email || item.user_id}`;
    const body = type === "report" ? item.reason : item.reason;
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
  setStatus("");
  await Promise.allSettled([loadAulamaUsers(), loadEasyStudy()]).then((results) => {
    const failed = results.filter((item) => item.status === "rejected");
    if (failed.length) {
      setStatus(failed.map((item) => item.reason?.message || "載入失敗").join("；"));
    }
  });
  renderOverview();
}

async function boot() {
  try {
    bindNavigation();
    state.auth = await requireAdmin({ next: "/admin/" });
    $("#me-email").textContent = state.auth.user.email || "-";
    $("#me-role").textContent = state.auth.user.email?.toLowerCase() === SUPER_ADMIN_EMAIL ? "super admin" : "admin";
    $("#logout-button").addEventListener("click", () => signOutToLogin("/admin/"));
    $("#refresh-button").addEventListener("click", () => refreshAll());
    $("#boot").hidden = true;
    $("#app").hidden = false;
    await refreshAll();
  } catch (error) {
    $("#boot").innerHTML = `<div><strong>後台載入失敗</strong><span>${escapeHtml(error.message || error)}</span></div>`;
  }
}

void boot();

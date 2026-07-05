import {
  AdminCaseStatus,
  AdminDashboard,
  AppUser,
  AuthResponse,
  DemoCompleteResponse,
  DemoSeedResponse,
  EmailCodeResponse,
  EmailCodeVerifyResponse,
  HandoverRecord,
  HumanChallengeResponse,
  HumanChallengeVerifyResponse,
  LocalVerificationPayload,
  NotificationsResponse,
  OccupancyLevel,
  ReleaseNotificationSettings,
  ReleaseChat,
  ReleaseOffer,
  Room,
  SeatMapResponse,
  SeatSession,
  ScriptedDemoResponse,
  StudentVerificationReview,
  TurnstileVerifyResponse,
  UserReport,
  UserProfile,
  Verification,
} from '../types/easystudy';

declare const process: {
  env?: Record<string, string | undefined>;
};

const VPS_API_BASE = 'https://aulama.org/easystudy-api/api';

const defaultBase = VPS_API_BASE;

const configuredBase = process.env?.EXPO_PUBLIC_API_URL?.trim().replace(/\/$/, '');
const API_BASE = configuredBase || defaultBase;
const DEFAULT_API_TIMEOUT_MS = 30_000;
const MIN_API_TIMEOUT_MS = 1_000;

function env(name: string) {
  return process.env?.[name] || '';
}

function readTimeoutMs(name: string, fallback: number, minimum: number) {
  const rawValue = env(name);
  if (!rawValue) return fallback;

  const value = Number(rawValue);
  return Number.isFinite(value) && value >= minimum ? value : fallback;
}

const API_TIMEOUT_MS = readTimeoutMs('EXPO_PUBLIC_API_TIMEOUT_MS', DEFAULT_API_TIMEOUT_MS, MIN_API_TIMEOUT_MS);

function timeoutSeconds(timeoutMs: number) {
  return Math.ceil(timeoutMs / 1000);
}

function apiNetworkErrorMessage(path: string, error: unknown, timedOut: boolean) {
  const url = `${API_BASE}${path}`;
  if (timedOut || (error instanceof Error && error.name === 'AbortError')) {
    return `EasyStudy API 在 ${timeoutSeconds(API_TIMEOUT_MS)} 秒內沒有回應：${url}。請確認日本 VPS API 正常，或使用 EXPO_PUBLIC_API_URL 指向指定後端。`;
  }
  if (error instanceof Error && error.message) {
    return `無法連線到 EasyStudy API：${url}。${error.message}`;
  }
  return `無法連線到 EasyStudy API：${url}`;
}

function apiResponseErrorMessage(path: string, status: number, message: string) {
  if (path === '/auth/aulama-token' || path === '/auth/firebase' || path === '/auth/google') {
    return `Aulama ID token 已送到 EasyStudy API，但身份驗證未通過（HTTP ${status}）：${message}。請確認後端 FIREBASE_WEB_API_KEY、mobile Firebase 設定與 Aulama ID 使用同一 Firebase 專案。`;
  }
  return message;
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const controller = typeof AbortController === 'undefined' || options?.signal ? undefined : new AbortController();
  let timedOut = false;
  const timeout = controller
    ? setTimeout(() => {
        timedOut = true;
        controller.abort();
      }, API_TIMEOUT_MS)
    : undefined;

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...(options?.headers ?? {}),
      },
      signal: options?.signal ?? controller?.signal,
    });
  } catch (error) {
    throw new Error(apiNetworkErrorMessage(path, error, timedOut));
  } finally {
    if (timeout) clearTimeout(timeout);
  }

  if (!response.ok) {
    let message = `Request failed with ${response.status}`;
    const text = await response.text();
    if (text) {
      try {
        const body = JSON.parse(text);
        message = typeof body.detail === 'string' ? body.detail : JSON.stringify(body);
      } catch {
        message = text;
      }
    }
    throw new Error(apiResponseErrorMessage(path, response.status, message));
  }

  return response.json() as Promise<T>;
}

function query(params: Record<string, string | undefined>) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value) search.set(key, value);
  });
  const value = search.toString();
  return value ? `?${value}` : '';
}

export const api = {
  baseUrl: API_BASE,
  createHumanChallenge(): Promise<HumanChallengeResponse> {
    return request<HumanChallengeResponse>('/auth/human-challenge', {
      method: 'POST',
    });
  },
  verifyHumanChallenge(input: { challenge_id: string; answer: string }): Promise<HumanChallengeVerifyResponse> {
    return request<HumanChallengeVerifyResponse>('/auth/human-challenge/verify', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },
  verifyTurnstile(input: { turnstile_token: string }): Promise<TurnstileVerifyResponse> {
    return request<TurnstileVerifyResponse>('/auth/turnstile/verify', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },
  requestEmailCode(input: { email: string; human_verification_token: string }): Promise<EmailCodeResponse> {
    return request<EmailCodeResponse>('/auth/email-code', {
      method: 'POST',
      body: JSON.stringify({ ...input, purpose: 'register' }),
    });
  },
  verifyEmailCode(input: { email: string; email_code_id: string; email_code: string }): Promise<EmailCodeVerifyResponse> {
    return request<EmailCodeVerifyResponse>('/auth/email-code/verify', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },
  register(input: {
    display_name: string;
    student_id: string;
    email: string;
    password: string;
    human_verification_token?: string;
    email_code_id?: string;
    email_code?: string;
  }): Promise<AuthResponse> {
    return request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },
  login(input: { email: string; password: string }): Promise<AuthResponse> {
    return request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },
  loginWithFirebase(input: { id_token: string }): Promise<AuthResponse> {
    return request<AuthResponse>('/auth/firebase', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },
  loginWithGoogle(input: { id_token: string }): Promise<AuthResponse> {
    return request<AuthResponse>('/auth/google', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },
  loginWithAulamaToken(input: { id_token: string; email_verification_token?: string }): Promise<AuthResponse> {
    return request<AuthResponse>('/auth/aulama-token', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },
  loginWithAulamaSession(): Promise<AuthResponse> {
    return request<AuthResponse>('/auth/aulama-session', {
      method: 'POST',
    });
  },
  seedDemoData(): Promise<DemoSeedResponse> {
    return request<DemoSeedResponse>('/admin/demo-seed', {
      method: 'POST',
    });
  },
  completeDemoHandover(): Promise<DemoCompleteResponse> {
    return request<DemoCompleteResponse>('/admin/demo-complete', {
      method: 'POST',
    });
  },
  resetScriptedDemo(): Promise<ScriptedDemoResponse> {
    return request<ScriptedDemoResponse>('/demo/reset', {
      method: 'POST',
    });
  },
  resetDemoStudentVerification(userId: string): Promise<ScriptedDemoResponse> {
    return request<ScriptedDemoResponse>(`/demo/users/${userId}/student-reset`, {
      method: 'POST',
    });
  },
  prepareDemoScenario(
    mode: 'missing_seeker' | 'dishonest_owner' | 'timeout' | 'timeout_finish',
    userId?: string,
  ): Promise<ScriptedDemoResponse> {
    return request<ScriptedDemoResponse>('/demo/scenario', {
      method: 'POST',
      body: JSON.stringify({ mode, user_id: userId }),
    });
  },
  getRooms(input?: { search?: string; userId?: string }): Promise<Room[]> {
    return request<Room[]>(`/rooms${query({ search: input?.search, user_id: input?.userId })}`);
  },
  getRoom(roomId: string, userId?: string): Promise<Room> {
    return request<Room>(`/rooms/${roomId}${query({ user_id: userId })}`);
  },
  getSeatMap(roomId: string, userId: string): Promise<SeatMapResponse> {
    return request<SeatMapResponse>(`/rooms/${roomId}/seat-map${query({ user_id: userId })}`);
  },
  createSeatSession(input: {
    user_id: string;
    room_id: string;
    seat_number: number;
    photo_hint?: string;
    local_verification?: LocalVerificationPayload;
    image_base64?: string;
    image_mime_type?: string;
    demo?: boolean;
  }): Promise<{ session: SeatSession; room: Room }> {
    return request<{ session: SeatSession; room: Room }>('/seat-sessions', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },
  releaseSeat(
    sessionId: string,
    input: { user_id: string; minutes_from_now?: number; expected_release_at?: string; demo?: boolean },
  ): Promise<{ release: ReleaseOffer; session: SeatSession }> {
    return request<{ release: ReleaseOffer; session: SeatSession }>(`/seat-sessions/${sessionId}/release`, {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },
  getReleases(input?: { roomId?: string; userId?: string }): Promise<ReleaseOffer[]> {
    return request<ReleaseOffer[]>(`/releases${query({ room_id: input?.roomId, user_id: input?.userId })}`);
  },
  joinReleaseQueue(releaseId: string, userId: string, demo = false): Promise<ReleaseOffer> {
    return request<ReleaseOffer>(`/releases/${releaseId}/queue`, {
      method: 'POST',
      body: JSON.stringify({ user_id: userId, demo }),
    });
  },
  cancelReleaseQueue(releaseId: string, userId: string, demo = false): Promise<ReleaseOffer> {
    return request<ReleaseOffer>(`/releases/${releaseId}/cancel`, {
      method: 'POST',
      body: JSON.stringify({ user_id: userId, demo }),
    });
  },
  acceptReleaseClaim(releaseId: string, userId: string, demo = false): Promise<ReleaseOffer> {
    return request<ReleaseOffer>(`/releases/${releaseId}/accept`, {
      method: 'POST',
      body: JSON.stringify({ user_id: userId, demo }),
    });
  },
  confirmHandover(releaseId: string, userId: string, demo = false): Promise<{ release: ReleaseOffer; handover: HandoverRecord }> {
    return request<{ release: ReleaseOffer; handover: HandoverRecord }>(`/handovers/${releaseId}/confirm`, {
      method: 'POST',
      body: JSON.stringify({ user_id: userId, demo }),
    });
  },
  getReleaseChat(releaseId: string, userId: string): Promise<ReleaseChat> {
    return request<ReleaseChat>(`/releases/${releaseId}/chat${query({ user_id: userId })}`);
  },
  sendReleaseChatMessage(releaseId: string, input: { user_id: string; body: string }): Promise<ReleaseChat> {
    return request<ReleaseChat>(`/releases/${releaseId}/chat`, {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },
  reportAvailability(roomId: string, userId: string, level: Exclude<OccupancyLevel, 'no_data'>, demo = false): Promise<{ room: Room }> {
    return request<{ room: Room }>(`/rooms/${roomId}/availability-reports`, {
      method: 'POST',
      body: JSON.stringify({ user_id: userId, level, note: '', demo }),
    });
  },
  verifyStudent(userId: string, input: {
    student_id?: string;
    photo_hint?: string;
    local_verification?: LocalVerificationPayload;
    image_base64?: string;
    image_mime_type?: string;
    demo?: boolean;
  }): Promise<{ user: AppUser; verification: Verification; manual_review?: StudentVerificationReview | null }> {
    return request<{ user: AppUser; verification: Verification; manual_review?: StudentVerificationReview | null }>(`/users/${userId}/student-verification`, {
      method: 'POST',
      body: JSON.stringify({ user_id: userId, ...input }),
    });
  },
  getAdminDashboard(adminUserId: string, days = 7): Promise<AdminDashboard> {
    return request<AdminDashboard>(`/admin/dashboard${query({ admin_user_id: adminUserId, days: String(days) })}`);
  },
  approveStudentReview(reviewId: string, input: { admin_user_id: string; note?: string }): Promise<AdminDashboard> {
    return request<AdminDashboard>(`/admin/student-verifications/${reviewId}/approve`, {
      method: 'POST',
      body: JSON.stringify({ note: '', ...input }),
    });
  },
  rejectStudentReview(reviewId: string, input: { admin_user_id: string; note?: string }): Promise<AdminDashboard> {
    return request<AdminDashboard>(`/admin/student-verifications/${reviewId}/reject`, {
      method: 'POST',
      body: JSON.stringify({ note: '', ...input }),
    });
  },
  removeStudentVerification(targetUserId: string, input: { admin_user_id: string; note?: string }): Promise<AdminDashboard> {
    return request<AdminDashboard>(`/admin/users/${targetUserId}/student-verification/remove`, {
      method: 'POST',
      body: JSON.stringify({ note: '', ...input }),
    });
  },
  updateReportStatus(
    reportId: string,
    input: { admin_user_id: string; status: AdminCaseStatus; note?: string; restore_score?: boolean },
  ): Promise<AdminDashboard> {
    return request<AdminDashboard>(`/admin/reports/${reportId}/status`, {
      method: 'POST',
      body: JSON.stringify({ note: '', restore_score: false, ...input }),
    });
  },
  updateAppealStatus(
    appealId: string,
    input: { admin_user_id: string; status: AdminCaseStatus; note?: string; restore_score?: boolean },
  ): Promise<AdminDashboard> {
    return request<AdminDashboard>(`/admin/appeals/${appealId}/status`, {
      method: 'POST',
      body: JSON.stringify({ note: '', restore_score: false, ...input }),
    });
  },
  setDemoRobot(input: {
    admin_user_id: string;
    enabled: boolean;
    intensity: 'light' | 'normal' | 'busy';
    seed_history?: boolean;
    note?: string;
  }): Promise<AdminDashboard> {
    return request<AdminDashboard>('/admin/demo-robot', {
      method: 'POST',
      body: JSON.stringify({ seed_history: true, note: '', ...input }),
    });
  },
  addFavorite(userId: string, roomId: string): Promise<{ user: AppUser }> {
    return request<{ user: AppUser }>(`/users/${userId}/favorites/${roomId}`, { method: 'POST' });
  },
  removeFavorite(userId: string, roomId: string): Promise<{ user: AppUser }> {
    return request<{ user: AppUser }>(`/users/${userId}/favorites/${roomId}`, { method: 'DELETE' });
  },
  getNotificationSettings(userId: string): Promise<{ release_notifications: ReleaseNotificationSettings }> {
    return request<{ release_notifications: ReleaseNotificationSettings }>(`/users/${userId}/notification-settings`);
  },
  updateNotificationSettings(userId: string, settings: ReleaseNotificationSettings): Promise<{ user: AppUser; release_notifications: ReleaseNotificationSettings }> {
    return request<{ user: AppUser; release_notifications: ReleaseNotificationSettings }>(`/users/${userId}/notification-settings`, {
      method: 'PUT',
      body: JSON.stringify(settings),
    });
  },
  getNotifications(userId: string): Promise<NotificationsResponse> {
    return request<NotificationsResponse>(`/users/${userId}/notifications`);
  },
  markNotificationsRead(userId: string): Promise<NotificationsResponse> {
    return request<NotificationsResponse>(`/users/${userId}/notifications/read`, { method: 'POST' });
  },
  getProfile(userId: string): Promise<UserProfile> {
    return request<UserProfile>(`/users/${userId}/profile`);
  },
  reportHandover(
    handoverId: string,
    input: {
      reporter_user_id: string;
      reported_user_id: string;
      reason: string;
      image_base64: string;
      image_mime_type?: string;
      demo?: boolean;
    },
  ): Promise<{ report: UserReport; reported_user: AppUser }> {
    return request<{ report: UserReport; reported_user: AppUser }>(`/handovers/${handoverId}/reports`, {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },
  createAppeal(input: { user_id: string; email: string; reason: string }) {
    return request('/appeals', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },
};

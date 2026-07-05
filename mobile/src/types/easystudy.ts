export type SeatStatus =
  | 'available'
  | 'occupied'
  | 'releasing_soon'
  | 'handover_pending'
  | 'claimed'
  | 'unavailable'
  | 'unknown';

export type AvailabilityLevel = 'many_available' | 'limited' | 'almost_full' | 'no_data';
export type OccupancyLevel = 'low' | 'medium' | 'high' | 'no_data';
export type WeekdayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export type ReleaseNotificationSettings = {
  enabled: boolean;
  days: WeekdayKey[];
  start_time: string;
  end_time: string;
};

export type AppUser = {
  user_id: string;
  display_name: string;
  student_id: string;
  email: string;
  photo_url?: string | null;
  trust_score: number;
  reports_count: number;
  seats_shared: number;
  successful_claims: number;
  status: 'active' | 'blocked';
  is_student_verified: boolean;
  student_verification_status: 'none' | 'pending' | 'verified' | 'rejected';
  verified_student_name?: string;
  verified_school_name?: string;
  verified_school_source?: string;
  favorite_room_ids: string[];
  release_notifications?: ReleaseNotificationSettings;
  created_at: string;
};

export type AuthResponse = {
  user: AppUser;
  token: string;
  storage_backend: 'firestore' | 'local_json';
};

export type HumanChallengeResponse = {
  challenge_id: string;
  question: string;
  expires_at: string;
};

export type HumanChallengeVerifyResponse = {
  human_verification_token: string;
  expires_at: string;
};

export type TurnstileVerifyResponse = HumanChallengeVerifyResponse;

export type EmailCodeResponse = {
  email_code_id: string;
  expires_at: string;
  delivery_mode: 'smtp' | 'sendmail' | 'demo';
  demo_code?: string | null;
  message: string;
};

export type EmailCodeVerifyResponse = {
  email_verification_token: string;
  expires_at: string;
};

export type DemoSeedResponse = {
  status: 'seeded';
  storage: AuthResponse['storage_backend'];
  firestore_reset_allowed: boolean;
  owner_student: AppUser;
  queue_student: AppUser;
  seeded_users: {
    seat_owner: AppUser;
    queue_student: AppUser;
  };
  users: {
    owner_user_id: string;
    queue_student_user_id: string;
    occupant_user_id: string;
    seeker_user_id: string;
  };
  room_id: string;
  room: Room;
  seat_session: SeatSession;
  release: ReleaseOffer & {
    visible_to_queue_student: boolean;
    queue_student_status?: string | null;
    queue_student_can_accept: boolean;
  };
  credentials: {
    seat_owner: { email: string; password: string };
    queue_student: { email: string; password: string };
  };
  suggested_demo_steps: string[];
};

export type DemoCompleteResponse = {
  status: 'completed';
  storage: AuthResponse['storage_backend'];
  room: Room;
  release: ReleaseOffer;
  handover: HandoverRecord;
  queue_student: AppUser;
  profile: UserProfile;
};

export type ScriptedDemoResponse = {
  status?: string;
  mode?: 'missing_seeker' | 'dishonest_owner' | 'timeout' | 'timeout_finish';
  room_id?: string;
  room?: Room;
  owner?: AppUser;
  student?: AppUser;
  user?: AppUser;
  users?: {
    owner: AppUser;
    student: AppUser;
  };
  release?: ReleaseOffer;
  handover?: HandoverRecord;
  owner_profile?: UserProfile;
  student_profile?: UserProfile;
  credentials?: {
    owner: { email: string; password: string };
    student: { email: string; password: string };
  };
  checklist?: string[];
  message?: string;
};

export type StudentCardDetails = {
  student_name: string;
  school_name: string;
  school_verified: boolean;
  school_match: string;
  school_verification_source: string;
};

export type Verification = {
  verification_id: string;
  status: 'verified' | 'needs_retake' | 'pending' | 'not_required' | 'waived';
  confidence: number;
  checked_at: string;
  message: string;
  details?: StudentCardDetails | null;
};

export type AdminReviewStatus = 'pending' | 'approved' | 'rejected';
export type AdminCaseStatus = 'open' | 'reviewing' | 'resolved' | 'rejected' | 'closed';

export type LocalVerificationPayload = {
  status: 'verified' | 'needs_retake' | 'unsupported';
  confidence: number;
  engine: 'android-aicore' | 'fallback';
  reason: string;
  checked_at: string;
  model?: string;
};

export type RoomSummary = {
  capacity: number;
  app_occupied_count: number;
  app_occupancy_level: OccupancyLevel;
  reported_occupancy_level: OccupancyLevel;
  latest_reported_at?: string | null;
  release_count: number;
  last_updated: string;
  taken: number;
  known_seats: number;
  has_live_data: boolean;
  availability_level: AvailabilityLevel;
};

export type StudyRoomOpeningStatus = {
  is_open: boolean;
  status: 'open' | 'closed' | 'between_sessions';
  period: 'normal' | 'exam_priority' | 'exam_fcfs';
  timezone: 'Asia/Hong_Kong';
  current_time: string;
  today_intervals: Array<{ start: string; end: string }>;
  closes_at?: string | null;
  next_open_at?: string | null;
  message: string;
};

export type Room = {
  room_id: string;
  name: string;
  name_zh: string;
  district: string;
  district_zh: string;
  region: string;
  address: string;
  map_address?: string | null;
  map_address_zh?: string | null;
  map_latitude?: number | null;
  map_longitude?: number | null;
  phone: string;
  opening_hours: string;
  opening_status?: StudyRoomOpeningStatus;
  capacity: number;
  is_favorite: boolean;
  summary: RoomSummary;
  my_active_session?: SeatSession | null;
  study_room: string;
  location: string;
  zone: string;
  seats: Seat[];
  latest_report?: AvailabilityReport | null;
};

export type SeatChoice = {
  seat_number: number;
  status: 'private' | 'current_user';
  label: string;
};

export type SeatMapResponse = {
  room_id: string;
  seats: SeatChoice[];
};

export type SeatSession = {
  session_id: string;
  room_id: string;
  seat_number: number;
  user_id: string;
  status: 'active' | 'releasing' | 'handover_pending' | 'completed' | 'cancelled';
  registered_at: string;
  verification_status: Verification['status'];
  verification?: Verification | null;
  release_id?: string | null;
};

export type QueueEntry = {
  queue_id?: string | null;
  user_id?: string | null;
  status: 'waiting' | 'active_claim' | 'accepted' | 'cancelled' | 'completed' | 'expired' | 'reported';
  joined_at: string;
  position: number;
  claim_expires_at?: string | null;
  arrival_expires_at?: string | null;
  is_current_user?: boolean;
  seat_id?: string;
};

export type ReleaseOffer = {
  release_id: string;
  session_id: string;
  room_id: string;
  seat_number?: number | null;
  seat_label?: string;
  occupant_user_id?: string | null;
  expected_release_at: string;
  priority_until: string;
  status: 'open' | 'claimed' | 'completed' | 'cancelled' | 'expired';
  created_at: string;
  accepted_user_id?: string | null;
  is_mine?: boolean;
  is_accepted_by_me?: boolean;
  occupant_confirmed_at?: string | null;
  seeker_confirmed_at?: string | null;
  handover_id?: string | null;
  room_name: string;
  room_name_zh: string;
  district: string;
  district_zh: string;
  room_open_status?: StudyRoomOpeningStatus;
  queue: QueueEntry[];
  queue_count: number;
  my_queue_status?: QueueEntry['status'] | null;
  my_queue_position?: number | null;
  can_accept: boolean;
  can_confirm_handover: boolean;
};

export type ChatMessage = {
  message_id: string;
  user_id: string;
  body: string;
  created_at: string;
  status: 'active' | 'sealed' | 'deleted';
};

export type ReleaseChat = {
  release_id: string;
  handover_id?: string | null;
  closed: boolean;
  sealed: boolean;
  messages: ChatMessage[];
};

export type AvailabilityReport = {
  report_id: string;
  room_id: string;
  user_id: string;
  level: 'low' | 'medium' | 'high';
  submitted_at: string;
  note: string;
  zone?: string;
  verified_status?: 'verified' | 'needs_retake' | 'not_required';
  confidence?: number;
};

export type NotificationItem = {
  notification_id: string;
  user_id: string;
  type: string;
  title: string;
  body: string;
  created_at: string;
  read_at?: string | null;
  room_id?: string | null;
  release_id?: string | null;
  handover_id?: string | null;
};

export type NotificationsResponse = {
  unread_count: number;
  items: NotificationItem[];
};

export type HandoverRecord = {
  handover_id: string;
  release_id: string;
  room_id: string;
  seat_number: number;
  from_user_id: string;
  to_user_id: string;
  status: 'pending' | 'completed' | 'disputed' | 'cancelled';
  expected_handover_at?: string | null;
  report_available_at?: string | null;
  occupant_confirmed_at?: string | null;
  seeker_confirmed_at?: string | null;
  completed_at?: string | null;
};

export type UserReport = {
  report_id: string;
  handover_id: string;
  reporter_user_id: string;
  reported_user_id: string;
  reason: string;
  created_at: string;
  score_delta: number;
  score_applied?: boolean;
  status: AdminCaseStatus;
  evidence_status?: 'missing' | 'accepted' | 'manual_review' | 'rejected';
  evidence_mime_type?: string;
  evidence_image_url?: string;
  ai_verdict?: 'reasonable' | 'unreasonable' | 'manual_review';
  ai_confidence?: number;
  ai_reason?: string;
  reviewed_at?: string | null;
  reviewed_by?: string | null;
  admin_note: string;
  reporter?: AdminDashboardUser | null;
  reported_user?: AdminDashboardUser | null;
  handover?: HandoverRecord | null;
  chat_messages?: ChatMessage[];
};

export type Appeal = {
  appeal_id: string;
  user_id: string;
  email: string;
  reason: string;
  status: AdminCaseStatus;
  created_at: string;
  reviewed_at?: string | null;
  reviewed_by?: string | null;
  admin_note: string;
  user?: AdminDashboardUser | null;
};

export type StudentVerificationReview = {
  review_id: string;
  user_id: string;
  student_id: string;
  status: AdminReviewStatus;
  submitted_at: string;
  verification: Verification;
  evidence_mime_type?: string;
  evidence_image_url?: string;
  reviewed_at?: string | null;
  reviewed_by?: string | null;
  admin_note: string;
  user?: AdminDashboardUser | null;
};

export type AdminDashboardSummary = {
  total_users: number;
  active_users: number;
  blocked_users: number;
  student_verified_users: number;
  pending_student_reviews: number;
  open_reports: number;
  open_appeals: number;
  active_sessions: number;
  open_releases: number;
};

export type DemoRobotStatus = {
  enabled: boolean;
  intensity: 'light' | 'normal' | 'busy';
  updated_at?: string | null;
  last_run_at?: string | null;
  last_seeded_at?: string | null;
  peak_label: string;
  generated_users: number;
  active_sessions: number;
  open_releases: number;
  completed_handovers: number;
  availability_reports: number;
  reports: number;
  appeals: number;
  last_events: string[];
};

export type AdminDashboardUser = AppUser & {
  active_session?: SeatSession | null;
  pending_reports_against: number;
  appeal_count: number;
};

export type AdminOccupancyTrendPoint = {
  date: string;
  score: number;
  app_count: number;
  report_count: number;
};

export type AdminOccupancyTrend = {
  room_id: string;
  room_name: string;
  room_name_zh: string;
  average_score: number;
  points: AdminOccupancyTrendPoint[];
};

export type AdminDashboard = {
  generated_at: string;
  admin_user_id: string;
  summary: AdminDashboardSummary;
  users: AdminDashboardUser[];
  student_reviews: StudentVerificationReview[];
  user_reports: UserReport[];
  appeals: Appeal[];
  occupancy_trends: AdminOccupancyTrend[];
  demo_robot: DemoRobotStatus;
};

export type UserProfile = {
  user: AppUser;
  active_session?: SeatSession | null;
  active_release?: ReleaseOffer | null;
  handover_records: HandoverRecord[];
  reports_against_me: UserReport[];
  reports_made_by_me?: UserReport[];
  appeals: Appeal[];
};

export type Seat = {
  seat_id: string;
  room_id: string;
  zone: string;
  seat_number: string;
  status: SeatStatus;
  occupant_user_id?: string | null;
  planned_leave_time?: string | null;
  expected_release_time?: string | null;
  queue: QueueEntry[];
  current_claim_user_id?: string | null;
  last_verification?: Verification | null;
};

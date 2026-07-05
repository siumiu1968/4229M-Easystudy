import AsyncStorage from '@react-native-async-storage/async-storage';
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImageManipulator from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';
import { createContext, createElement, type ReactNode, type Ref, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  Image,
  type ImageSourcePropType,
  DimensionValue,
  LogBox,
  Linking,
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  StyleProp,
  Text,
  TextInput,
  useColorScheme,
  View,
  ViewStyle,
} from 'react-native';
import {
  ArrowRight,
  ArrowDownWideNarrow,
  ArrowUpNarrowWide,
  BadgeCheck,
  Bell,
  BookOpen,
  Building2,
  Camera,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  ChartLine,
  CloudRain,
  Clock3,
  ClipboardList,
  Coffee,
  CircleGauge,
  Crop,
  Home,
  Flame,
  Download,
  ImagePlus,
  Images,
  Languages,
  Leaf,
  Library,
  LogIn,
  LogOut,
  MapPin,
  Menu,
  MessageSquareWarning,
  Minus,
  Moon,
  Palette,
  Pencil,
  Plus,
  RefreshCw,
  Rows3,
  RotateCcw,
  Save,
  Search,
  Send,
  Settings,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Star,
  Sun,
  Timer,
  TriangleAlert,
  Trash2,
  UserCheck,
  UserRound,
  UserX,
  UsersRound,
  VolumeX,
  Waves,
  XCircle,
  ZoomIn,
  ZoomOut,
} from 'lucide-react-native';
import Svg, { Circle, Polyline } from 'react-native-svg';

import { api } from './src/api/client';
import { verifyImageLocally } from './src/ai/localVerifier';
import { signInWithFirebaseEmail, signInWithGoogle, signOutFirebaseAuth } from './src/firebase/googleAuth';
import {
  AdminCaseStatus,
  AdminDashboard,
  AdminDashboardUser,
  AdminOccupancyTrend,
  AppUser,
  DemoSeedResponse,
  DemoRobotStatus,
  HandoverRecord,
  NotificationItem,
  OccupancyLevel,
  ReleaseNotificationSettings,
  ReleaseChat,
  ReleaseOffer,
  Room,
  SeatChoice,
  StudyRoomOpeningStatus,
  UserProfile,
  WeekdayKey,
} from './src/types/easystudy';
import { getTheme, lightTheme, StitchTheme } from './src/theme/stitchTheme';

declare const process: {
  env?: Record<string, string | undefined>;
};

declare global {
  interface Window {
    turnstile?: {
      render: (container: unknown, options: Record<string, unknown>) => string;
      reset?: (widgetId?: string) => void;
      remove?: (widgetId?: string) => void;
    };
  }
}

const logo = require('./assets/easystudy-logo.png');
const wordmarkLogo = require('./assets/easystudy-wordmark.png');
const authWelcomeImage = require('./assets/auth-welcome-illustration.png');
const googleLogo = require('./assets/google-g-logo.png');
const askAiIcon = require('./assets/ask-ai-icon.png');
const roomImage = require('./assets/study-room.png');
const homeSearchHeroDark = require('./assets/home-search-hero-dark.png');
const homeSearchHeroLight = require('./assets/home-search-hero-light.png');
const roomCoverImages: Record<string, ImageSourcePropType> = {
  'aberdeen-public-library-study-room': require('./assets/room-covers/aberdeen-public-library-study-room.jpg'),
  'chai-wan-public-library-study-room': require('./assets/room-covers/chai-wan-public-library-study-room.jpg'),
  'cheung-chau-public-library-study-room': require('./assets/room-covers/cheung-chau-public-library-study-room.jpg'),
  'fa-yuen-street-public-library-study-room': require('./assets/room-covers/fa-yuen-street-public-library-study-room.jpg'),
  'fanling-public-library-study-room': require('./assets/room-covers/fanling-public-library-study-room.jpg'),
  'kowloon-public-library-study-room': require('./assets/room-covers/kowloon-public-library-study-room.jpg'),
  'lai-chi-kok-public-library-study-room': require('./assets/room-covers/lai-chi-kok-public-library-study-room.jpg'),
  'lam-tin-public-library-study-room': require('./assets/room-covers/lam-tin-public-library-study-room.jpg'),
  'lockhart-road-public-library-study-room': require('./assets/room-covers/lockhart-road-public-library-study-room.jpg'),
  'ma-on-shan-public-library-study-room': require('./assets/room-covers/ma-on-shan-public-library-study-room.jpg'),
  'ngau-chi-wan-public-library-study-room': require('./assets/room-covers/ngau-chi-wan-public-library-study-room.jpg'),
  'ngau-tau-kok-public-library-study-room': require('./assets/room-covers/ngau-tau-kok-public-library-study-room.jpg'),
  'north-kwai-chung-public-library-study-room': require('./assets/room-covers/north-kwai-chung-public-library-study-room.jpg'),
  'ping-shan-tin-shui-wai-public-library-study-room': require('./assets/room-covers/ping-shan-tin-shui-wai-public-library-study-room.jpg'),
  'po-on-road-public-library-study-room': require('./assets/room-covers/po-on-road-public-library-study-room.jpg'),
  'pok-fu-lam-public-library-study-room': require('./assets/room-covers/pok-fu-lam-public-library-study-room.jpg'),
  'quarry-bay-public-library-study-room': require('./assets/room-covers/quarry-bay-public-library-study-room.jpg'),
  'sai-kung-public-library-study-room': require('./assets/room-covers/sai-kung-public-library-study-room.jpg'),
  'san-po-kong-public-library-study-room': require('./assets/room-covers/san-po-kong-public-library-study-room.jpg'),
  'sha-tin-public-library-study-room': require('./assets/room-covers/sha-tin-public-library-study-room.jpg'),
  'sham-shui-po-public-library-study-room': require('./assets/room-covers/sham-shui-po-public-library-study-room.jpg'),
  'shek-tong-tsui-public-library-study-room': require('./assets/room-covers/shek-tong-tsui-public-library-study-room.jpg'),
  'sheung-shui-public-library-study-room': require('./assets/room-covers/sheung-shui-public-library-study-room.jpg'),
  'shui-wo-street-public-library-study-room': require('./assets/room-covers/shui-wo-street-public-library-study-room.jpg'),
  'south-kwai-chung-public-library-study-room': require('./assets/room-covers/south-kwai-chung-public-library-study-room.jpg'),
  'tai-po-public-library-study-room': require('./assets/room-covers/tai-po-public-library-study-room.jpg'),
  'tiu-keng-leng-public-library-study-room': require('./assets/room-covers/tiu-keng-leng-public-library-study-room.jpg'),
  'to-kwa-wan-public-library-study-room': require('./assets/room-covers/to-kwa-wan-public-library-study-room.jpg'),
  'tseung-kwan-o-public-library-study-room': require('./assets/room-covers/tseung-kwan-o-public-library-study-room.jpg'),
  'tsing-yi-public-library-study-room': require('./assets/room-covers/tsing-yi-public-library-study-room.jpg'),
  'tsuen-wan-public-library-study-room': require('./assets/room-covers/tsuen-wan-public-library-study-room.jpg'),
  'tuen-mun-public-library-study-room': require('./assets/room-covers/tuen-mun-public-library-study-room.jpg'),
  'tung-chung-public-library-study-room': require('./assets/room-covers/tung-chung-public-library-study-room.jpg'),
  'yau-ma-tei-public-library-study-room': require('./assets/room-covers/yau-ma-tei-public-library-study-room.jpg'),
  'yuen-chau-kok-public-library-study-room': require('./assets/room-covers/yuen-chau-kok-public-library-study-room.jpg'),
  'yuen-long-public-library-study-room': require('./assets/room-covers/yuen-long-public-library-study-room.jpg'),
};
const focusForestSound = require('./assets/audio/focus-forest.mp3');
const focusRainSound = require('./assets/audio/focus-rain.mp3');
const focusWhiteNoiseSound = require('./assets/audio/focus-white-noise.mp3');
const focusCafeSound = require('./assets/audio/focus-cafe.mp3');
const focusOceanSound = require('./assets/audio/focus-ocean.mp3');
const focusFireplaceSound = require('./assets/audio/focus-fireplace.mp3');
const focusBrownNoiseSound = require('./assets/audio/focus-brown-noise.mp3');
const AUTH_STORAGE_KEY = 'easystudy.auth.v2';
const THEME_STORAGE_KEY = 'easystudy.theme.v1';
const LANGUAGE_STORAGE_KEY = 'easystudy.language.v1';
const AVATAR_STORAGE_KEY = 'easystudy.avatar.v1';
const RELEASE_NOTIFICATION_SETTINGS_STORAGE_KEY = 'easystudy.release-notifications.v1';
const ONBOARDING_GUIDE_STORAGE_KEY = 'easystudy.onboarding-guide.v1';
const RELEASE_NOTIFICATION_CHANNEL_ID = 'seat-releases';
const CHAT_NOTIFICATION_CHANNEL_ID = 'handover-chat';
const ANDROID_APK_DOWNLOAD_URL = 'https://aulama.org/easystudy/downloads/EasyStudy-aulama-release.apk';
const AULAMA_CHAT_URL = 'https://aulama.org/chat/';
const AULAMA_ORIGIN = 'https://aulama.org';
const ROOM_IMAGE_LIBRARY_URL =
  process.env?.EXPO_PUBLIC_ROOM_IMAGE_LIBRARY_URL?.trim() ||
  `${AULAMA_ORIGIN}/easystudy-room-images-api/api/library`;
const ROOM_IMAGE_REFRESH_MS = 60_000;
const ADMIN_EMAILS = new Set([
  '250345400@stu.vtc.edu.hk',
  '250047027@stu.vtc.edu.hk',
  '250103331@stu.vtc.edu.hk',
  '250235930@stu.vtc.edu.hk',
]);
const IS_WEB = Platform.OS === 'web';
const WEB_PATHNAME = IS_WEB && typeof window !== 'undefined' ? window.location.pathname.replace(/\/+$/, '') : '';
const IS_SCRIPTED_DEMO_ROUTE = WEB_PATHNAME.endsWith('/easystudy/demo') || WEB_PATHNAME.endsWith('/demo');
const SCRIPTED_DEMO_OWNER_EMAIL = '1@demo.com';
const SCRIPTED_DEMO_STUDENT_EMAIL = '2@demo.com';
const SCRIPTED_DEMO_PASSWORD = '123456';
const SCRIPTED_DEMO_USER_IDS = new Set(['demo_seat_owner', 'demo_queue_student']);
const MIN_RELEASE_MINUTES = 10;
const DEMO_MIN_RELEASE_MINUTES = 1;
const MAX_RELEASE_MINUTES = 360;
const RELEASE_CLOSE_BUFFER_MINUTES = 30;
if (!IS_WEB) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: true,
      shouldSetBadge: true,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}
const TURNSTILE_CONFIG_URL = process.env?.EXPO_PUBLIC_TURNSTILE_CONFIG_URL?.trim() || '/hermes-auth/turnstile/config';
const TURNSTILE_SCRIPT_URL = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
type GradientStops = readonly [string, string, ...string[]];
const LIGHT_SCREEN_GRADIENT = ['#F3F8FF', '#EFFAF8', '#FFFFFF'] as const;
const NIGHT_SCREEN_GRADIENT = ['#07111F', '#0B1E2E', '#071E22'] as const;
const LIGHT_SURFACE_GRADIENT = ['rgba(255, 255, 255, 0.99)', 'rgba(250, 253, 255, 0.98)', 'rgba(247, 252, 250, 0.97)'] as const;
const NIGHT_SURFACE_GRADIENT = ['rgba(16, 28, 43, 0.98)', 'rgba(13, 28, 38, 0.97)', 'rgba(17, 31, 37, 0.96)'] as const;
const LIGHT_BRAND_GRADIENT = ['#064E8C', '#087A8D'] as const;
const NIGHT_BRAND_GRADIENT = ['#2F80ED', '#0891A6'] as const;
const LIGHT_HERO_OVERLAY_GRADIENT = ['rgba(5, 45, 80, 0.82)', 'rgba(7, 82, 113, 0.58)', 'rgba(10, 90, 106, 0.34)'] as const;
const NIGHT_HERO_OVERLAY_GRADIENT = ['rgba(4, 9, 18, 0.90)', 'rgba(7, 24, 36, 0.78)', 'rgba(4, 43, 48, 0.58)'] as const;
const LIGHT_NAV_GRADIENT = ['rgba(255, 255, 255, 0.99)', 'rgba(249, 252, 255, 0.99)', 'rgba(247, 251, 253, 0.98)'] as const;
const NIGHT_NAV_GRADIENT = ['rgba(9, 17, 31, 0.98)', 'rgba(11, 24, 34, 0.98)', 'rgba(8, 28, 31, 0.98)'] as const;
const AULAMA_READ_FONT = Platform.select({
  web: 'ui-serif, Georgia, Cambria, "Times New Roman", "Noto Serif TC", serif',
  ios: 'Georgia',
  default: 'serif',
}) ?? 'serif';
const DEV_DEMO_SEED_VALUES = new Set(['1', 'true', 'yes', 'on']);
// Temporary coursework demo switch. Set to false when opening-hour enforcement should resume.
const DISABLE_OPENING_HOURS_FOR_TESTING = true;

LogBox.ignoreLogs([
  'You are initializing Firebase Auth for React Native without providing',
]);

type AppLanguage = 'zh-Hant' | 'en';
type MainTab = 'home' | 'room' | 'releases' | 'focus' | 'profile' | 'settings' | 'admin' | 'guide' | 'notifications';
type RoomMode = 'register' | 'find';
type Level = Exclude<OccupancyLevel, 'no_data'>;
type AreaFilter = 'all' | `region:${string}` | `district:${string}`;
type SortMode = 'default' | 'least' | 'most' | 'nearest';
type ThemePreference = 'system' | 'light' | 'dark';
type AuthMode = 'signIn' | 'register';
type AuthStep = 'welcome' | 'human' | 'form';
type FocusMode = 'focus' | 'break';
type FocusSound = 'silent' | 'forest' | 'rain' | 'whiteNoise' | 'cafe' | 'ocean' | 'fireplace' | 'brownNoise';
type NotificationPermissionState = 'unknown' | 'granted' | 'denied' | 'web';
type BrowserNotificationConstructor = {
  permission: string;
  requestPermission?: () => Promise<string>;
  new(title: string, options?: { body?: string; tag?: string; silent?: boolean }): unknown;
};
type RoomCoverResolver = (room: Pick<Room, 'room_id'>) => ImageSourcePropType;
type RoomImageSelection = {
  room_id?: string;
  slot?: string;
  url?: string;
  selected_at?: string;
  uploaded_at?: string;
  upload_id?: string;
};
type RoomImageLibraryResponse = {
  selections?: Record<string, RoomImageSelection>;
};
const WEEKDAY_OPTIONS: WeekdayKey[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const DEFAULT_RELEASE_NOTIFICATION_SETTINGS: ReleaseNotificationSettings = {
  enabled: true,
  days: ['mon', 'tue', 'wed', 'thu', 'fri'],
  start_time: '15:00',
  end_time: '22:00',
};
type StudentVerificationDialogState = {
  tone: 'loading' | 'success' | 'manual';
  title: string;
  body: string;
  studentName?: string;
  schoolName?: string;
  source?: string;
};
type ReportDraft = {
  record: HandoverRecord;
  targetUserId: string;
};
type Coordinates = {
  latitude: number;
  longitude: number;
};
type HeaderIcon = typeof Home;
type AreaGroup = {
  region: string;
  regionLabel: string;
  count: number;
  districts: Array<{ value: string; label: string; count: number }>;
};

const FOCUS_SECONDS = 25 * 60;
const BREAK_SECONDS = 5 * 60;
const OCCUPANCY_LEVEL_PRIORITY: Record<OccupancyLevel, number> = {
  low: 0,
  medium: 1,
  no_data: 2,
  high: 3,
};
const REGION_ORDER = ['Hong Kong Island', 'Kowloon', 'New Territories'];
const REGION_LABELS: Record<string, string> = {
  'Hong Kong Island': '港島',
  Kowloon: '九龍',
  'New Territories': '新界',
};
const ROOM_COORDINATES: Record<string, Coordinates> = {
  'shek-tong-tsui-public-library-study-room': { latitude: 22.28571982, longitude: 114.13605113 },
  'lockhart-road-public-library-study-room': { latitude: 22.27807599, longitude: 114.17541888 },
  'chai-wan-public-library-study-room': { latitude: 22.2633257, longitude: 114.23997678 },
  'quarry-bay-public-library-study-room': { latitude: 22.28368928, longitude: 114.21178755 },
  'aberdeen-public-library-study-room': { latitude: 22.24956466, longitude: 114.15435797 },
  'pok-fu-lam-public-library-study-room': { latitude: 22.25061771, longitude: 114.13614861 },
  'lai-chi-kok-public-library-study-room': { latitude: 22.34015687, longitude: 114.13848158 },
  'po-on-road-public-library-study-room': { latitude: 22.33849772, longitude: 114.15749085 },
  'sham-shui-po-public-library-study-room': { latitude: 22.3305997, longitude: 114.14908 },
  'fa-yuen-street-public-library-study-room': { latitude: 22.32078166, longitude: 114.1707013 },
  'yau-ma-tei-public-library-study-room': { latitude: 22.3093607, longitude: 114.16991 },
  'kowloon-public-library-study-room': { latitude: 22.3185151, longitude: 114.17605906 },
  'to-kwa-wan-public-library-study-room': { latitude: 22.31714206, longitude: 114.18798751 },
  'ngau-chi-wan-public-library-study-room': { latitude: 22.33449607, longitude: 114.20888809 },
  'san-po-kong-public-library-study-room': { latitude: 22.3349695, longitude: 114.19596521 },
  'lam-tin-public-library-study-room': { latitude: 22.31010533, longitude: 114.23739676 },
  'ngau-tau-kok-public-library-study-room': { latitude: 22.32105696, longitude: 114.21615488 },
  'shui-wo-street-public-library-study-room': { latitude: 22.31566352, longitude: 114.22427705 },
  'north-kwai-chung-public-library-study-room': { latitude: 22.37059889, longitude: 114.13861889 },
  'south-kwai-chung-public-library-study-room': { latitude: 22.36312881, longitude: 114.13154307 },
  'tsing-yi-public-library-study-room': { latitude: 22.35409834, longitude: 114.10645957 },
  'tsuen-wan-public-library-study-room': { latitude: 22.37427627, longitude: 114.11558632 },
  'tuen-mun-public-library-study-room': { latitude: 22.39102413, longitude: 113.97678093 },
  'ping-shan-tin-shui-wai-public-library-study-room': { latitude: 22.44737923, longitude: 114.00473715 },
  'yuen-long-public-library-study-room': { latitude: 22.44133008, longitude: 114.02390141 },
  'fanling-public-library-study-room': { latitude: 22.5001177, longitude: 114.144424 },
  'sheung-shui-public-library-study-room': { latitude: 22.50216165, longitude: 114.13074959 },
  'tai-po-public-library-study-room': { latitude: 22.44612511, longitude: 114.16657675 },
  'ma-on-shan-public-library-study-room': { latitude: 22.4260238, longitude: 114.23032703 },
  'sha-tin-public-library-study-room': { latitude: 22.38066294, longitude: 114.18924519 },
  'yuen-chau-kok-public-library-study-room': { latitude: 22.37935157, longitude: 114.20482011 },
  'sai-kung-public-library-study-room': { latitude: 22.38223364, longitude: 114.27232681 },
  'tiu-keng-leng-public-library-study-room': { latitude: 22.30641358, longitude: 114.25444697 },
  'tseung-kwan-o-public-library-study-room': { latitude: 22.31816897, longitude: 114.25941318 },
  'cheung-chau-public-library-study-room': { latitude: 22.20681943, longitude: 114.02834637 },
  'tung-chung-public-library-study-room': { latitude: 22.2906245, longitude: 113.9442607 },
};

function roomCoverImage(room: Pick<Room, 'room_id'>): ImageSourcePropType {
  return roomCoverImages[room.room_id] ?? roomImage;
}

function roomCoverSource(room: Pick<Room, 'room_id'>, overrides: Record<string, ImageSourcePropType>): ImageSourcePropType {
  return overrides[room.room_id] ?? roomCoverImage(room);
}

const APP_COPY = {
  'zh-Hant': {
    loading: '載入 EasyStudy...',
    guestMode: '訪客模式',
    settings: '設定',
    guideTitle: '流程教學',
    guideSubtitle: '了解登記、釋出、接位和交接規則。',
    guideStepRegister: '到場後登記座位',
    guideStepRegisterBody: '選擇自修室及座位號碼。系統只用作統計 App 用戶佔用率，不會公開你的座位位置。',
    guideStepReport: '登記時回報現場',
    guideStepReportBody: '根據現場觀察選擇低 / 中 / 高。系統會綜合最近多位用戶的回報，而不是只取最後一個人。',
    guideStepRelease: '準備離開時設定釋出',
    guideStepReleaseBody: '最少提前 10 分鐘設定預計離開時間。到達時間仍無人接位，原座位登記會自動結束。',
    guideStepClaim: '先到先得接位',
    guideStepClaimBody: '學生驗證用戶可早約 1 分鐘看到釋出；第一個按接位的人會鎖定交接，其他人即時看不到該座位。',
    guideStepConfirm: '雙方確認交接',
    guideStepConfirmBody: '原用戶按確認交出，接位用戶按確認接收；雙方都確認後，新用戶會成為座位使用者。',
    guideStepReportIssue: '交接失敗可舉報',
    guideStepReportIssueBody: '預計時間後 2 分鐘才可舉報。需要原因及圖片證據，AI 先判斷，再由後台處理人工審查和申訴。',
    guideCloseAction: '開始使用 EasyStudy',
    backHome: '返回首頁',
    openSettings: '開啟設定',
    headerMenuTitle: '快速操作',
    openAccountMenu: '開啟帳戶選單',
    openProfile: '查看個人頁',
    toggleLight: '切換淺色模式',
    toggleDark: '切換深色模式',
    logout: '登出',
    adminPanel: '管理後台',
    adminPanelSubtitle: '審核、投訴、申訴',
    languageToggle: '語言',
    languageToggleDetail: '繁中 / English',
    themeMenuTitle: '外觀',
    logoutWarning: '結束目前登入',
    authSubtitle: '自修室座位交接',
    authHeroEyebrow: '尋位・登記・交接',
    authHeroHeadline: '自修室座位助手',
    authHeroTypingPhrases: [
      '找較少人的自修室',
      '登記目前座位',
      '輪候即將釋出的座位',
      '收藏常去地點',
    ],
    authHeroBody: '',
    authHeroFindChip: '尋找低佔用自修室',
    authHeroQueueChip: '輪候即將釋出的座位',
    authHeroTrustChip: '雙方確認交接',
    authActionPrompt: '',
    processing: '處理中...',
    email: '電郵',
    emailPlaceholder: 'student@stu.vtc.edu.hk',
    password: '密碼',
    authModeSignIn: '登入',
    authModeRegister: '註冊',
    authSignInTitle: '登入 EasyStudy',
    authRegisterTitle: '建立 EasyStudy 帳戶',
    authSignInBody: '使用登記、收藏、輪候與交接功能。',
    authRegisterBody: '建立 Aulama ID，並同步 EasyStudy 個人資料。',
    authEmailSectionTitle: 'Aulama ID',
    authGoogleSectionTitle: 'Google 登入',
    authGoogleRequirement: '使用 Aulama ID 的 Google 登入；APK / development build 需要先在裝置登入 Google 帳號。',
    authRegisterSwitchHint: '未有帳戶？切換到「註冊」建立帳號。',
    authSignInSwitchHint: '已有帳戶？切換到「登入」即可繼續。',
    accountPasswordLogin: '登入 Aulama ID',
    createFirebaseAccount: '註冊 Aulama ID',
    emailPasswordRequired: '請輸入電郵和密碼。',
    confirmPassword: '確認密碼',
    confirmPasswordRequired: '請再次輸入密碼。',
    passwordMismatch: '兩次輸入的密碼不一致。',
    humanCheckTitle: 'Cloudflare 人機驗證',
    humanCheckBody: '完成 Cloudflare 驗證後，會自動顯示登入或註冊表格。',
    humanCheckPlaceholder: '輸入答案',
    humanCheckAction: '驗證並繼續',
    humanCheckRefresh: '換一題',
    humanCheckRequired: '請先完成 Cloudflare 人機驗證。',
    humanCheckCloudflareLoading: '正在載入 Cloudflare 驗證...',
    humanCheckCloudflareHint: '請勾選 Cloudflare 視窗；完成後會自動繼續。',
    nativeHumanCheckTitle: '本機人機驗證',
    nativeHumanCheckBody: 'Android 測試版先使用本機驗證，完成後會顯示登入或註冊表格。',
    nativeHumanCheckRequired: '請先完成本機人機驗證。',
    emailCodeTitle: '電郵驗證碼',
    emailCodeBody: '先驗證電郵，再建立 Aulama ID。',
    emailCodePlaceholder: '6 位數驗證碼',
    emailCodeSendAction: '發送驗證碼',
    emailCodeResendAction: '重新發送',
    emailCodeRequired: '請輸入電郵驗證碼。',
    emailCodeSent: '驗證碼已發送。',
    emailCodeDemoHint: 'Demo 驗證碼：',
    orUseGoogle: '或',
    googleLogin: '使用 Google 登入',
    firebaseOnlyNote: '正式環境使用 Aulama ID 雲端帳號登入。',
    demoPreparing: '準備 Demo...',
    demoLoad: '建立 / 載入交接 Demo',
    guestOnly: '訪客模式',
    traditionalChinese: '繁體中文',
    english: 'English',
    homeHeroTitle: '尋找自修室',
    homeHeroSubtitle: '即時查看佔用情況，快速選擇合適地點。',
    homeGreetingMorning: '早上好',
    homeGreetingAfternoon: '午安',
    homeGreetingEvening: '晚上好',
    homeHeroHeadlines: [
      ['尋找自修室，', '開啟高效學習之旅'],
      ['查看附近空位，', '即刻進入專注狀態'],
      ['避開人潮，', '把時間留給溫習'],
      ['收藏常去地點，', '快速找到合適座位'],
      ['先看佔用率，', '再決定出發方向'],
      ['找到安靜角落，', '今日溫習更順暢'],
    ],
    homeSearchSlogans: [
      '今晚想在哪裡專注？',
      '先選自修室，再開始高效學習。',
      '查看佔用情況，少走冤枉路。',
      '把時間留給溫習，不浪費在找位。',
      '快速找到合適座位，讓學習更順暢。',
    ],
    homeSearchLocationLabel: '目前地區',
    homeSearchOtherAreas: '其他地區',
    homeLocationDetecting: '定位中',
    homeLocationUnavailable: '未能定位',
    flowRailTitle: '使用流程',
    flowRegisterTitle: '登記座位',
    flowRegisterBody: '選擇自修室和座位；普通用戶上傳座位相片，學生驗證用戶可豁免。',
    flowReleaseTitle: '提前釋出',
    flowReleaseBody: '至少 10 分鐘前設定離開時間，收藏此自修室的用戶會收到通知。',
    flowQueueTitle: '接位交接',
    flowQueueBody: '尋找座位的用戶先到先得接位，成功後只有雙方可見交接資料。',
    flowTrustTitle: '雙方確認',
    flowTrustBody: '交接要雙方確認；如未到場可舉報，亦可提交申訴。',
    flowDisclosureTitle: '完整流程',
    flowDisclosureBody: '登記、釋出、輪候和確認會在需要時逐步顯示。',
    flowDisclosureOpen: '展開',
    flowDisclosureClose: '收起',
    quickStartTitle: '快速操作',
    quickFindTitle: '快速找位',
    quickFindBody: '收藏釋出或其他自修室',
    quickFindAction: '尋找',
    quickFindChooserTitle: '想如何找位？',
    quickFindFavoriteReleases: '查看已收藏的自修室',
    quickFindFavoriteReleasesBody: '只看常用自修室的釋出座位。',
    quickFindOtherRooms: '選擇其他自修室',
    quickFindOtherRoomsBody: '前往自修室列表，選擇想找位的地點。',
    quickFindRoomPrompt: '請選擇你想找位的自修室。',
    quickRegisterTitle: '登記座位',
    quickRegisterBody: '選擇目前身處的自修室',
    quickRegisterAction: '登記',
    quickRegisterRoomPrompt: '請選擇你現在身處的自修室。',
    quickBrowseTitle: '低佔用',
    quickBrowseBody: '按 App 用戶佔用率排序。',
    quickBrowseAction: '瀏覽',
    favoriteHomeTitle: '常用自修室',
    favoriteHomeSubtitle: '收藏後會優先顯示，方便一入 App 即刻選擇。',
    favoriteHomeCount: '已收藏',
    favoriteHomeEmptyTitle: '未收藏常用自修室',
    favoriteHomeEmptyBody: '在自修室卡片按星號，之後會在這裡快速開啟。',
    favoriteHomeEmptyAction: '瀏覽低佔用',
    favoritePinnedBadge: '常用',
    favoriteAddedMessage: '已加入常用自修室，首頁會優先顯示。',
    favoriteRemovedMessage: '已從常用自修室移除。',
    activeSeatHomeTitle: '目前已有座位',
    activeSeatHomeBody: '如準備離開，請至少 10 分鐘前設定釋出時間。',
    activeSeatManage: '設定釋出',
    activeSeatOpenRoom: '查看自修室',
    activeSeatReleaseSet: '已設定釋出',
    hideNotifications: '收起通知',
    searchPlaceholder: '搜尋地區、自修室、地址',
    sortControlTitle: '排序',
    rooms: '自修室',
    roomsUnit: '間',
    noRooms: '暫時找不到符合條件的自修室。',
    areaFilter: '按分區篩選',
    allAreas: '全部分區',
    sortByPeople: '按人數排序',
    sortDefault: '預設排序',
    sortLeast: '較少人優先',
    sortMost: '較多人優先',
    sortNearest: '最近優先',
    locationSorting: '按定位由近到遠',
    locationRequesting: '定位中...',
    locationDenied: '未能使用定位，請在系統設定允許 EasyStudy 取用位置。',
    locationUnavailable: '暫時未能取得定位，會先保留原本排序。',
    bottomHome: '首頁',
    bottomRoom: '自修室',
    bottomReleases: '找位',
    bottomAskAi: 'ASK AI',
    bottomFocus: '專注',
    bottomProfile: '我的',
    aulamaChatMoreTitle: 'Aulama Chat',
    aulamaChatMoreBody: 'AI學習助手',
    appOccupancy: 'App 佔用',
    appUserOccupancy: 'App 用戶佔用',
    reportedOccupancy: '現場回報',
    releasesCount: '個釋出',
    readonlyGuest: '訪客模式只可查看佔用率',
    guestReadOnlyBanner: '訪客模式只可查看佔用率',
    openMap: '查看地圖',
    notSet: '未設定',
    roomOpenNow: '開放中',
    roomClosedNow: '未開放',
    roomBetweenSessions: '時段暫停',
    roomOpenUntil: '開放至',
    roomNextOpen: '下次開放',
    roomClosedActionTitle: '自修室目前未開放',
    roomClosedActionBody: '請於開放時間內再登記、釋出、輪候或交接座位。',
    roomOpeningUnknown: '請留意香港公共圖書館最新公布。',
    switchRoom: '切換自修室',
    registerSeat: '登記座位',
    findSeat: '尋找座位',
    modeGuideRegisterTitle: '登記座位',
    modeGuideRegisterBody: '座位號碼只供後台統計，不會公開給其他用戶。',
    modeGuideFindTitle: '尋找座位',
    modeGuideFindBody: '查看即將釋出的座位；成功接位後按時到場完成交接。',
    modeChecklistPrivacy: '座位號碼不公開',
    modeChecklistPhoto: '相片 / 學生驗證',
    modeChecklistTenMinutes: '最少 10 分鐘前釋出',
    modeChecklistReport: '登記時回報現場',
    modeChecklistQueue: '先到先得接位',
    modeChecklistConfirm: '雙方確認交接',
    findShortcutTitle: '可接位座位',
    findShortcutBody: '直接跳到此自修室的釋出列表。',
    findShortcutAction: '查看列表',
    privateSeatRegistration: '私人座位登記',
    privateSeatDescription: '此座位圖只供你選擇座位；其他用戶不會看到哪些座位已被登記，後台只用作計算 App 用戶佔用率。',
    verifiedSeatExempt: '你已完成學生驗證，登記座位時可豁免相片驗證。',
    seatPhotoRequired: '普通用戶登記座位時需要座位相片驗證。',
    seatPhoto: '座位相片',
    registerBusy: '登記中...',
    selectSeatFirst: '請先選擇座位',
    selectSeatPhotoFirst: '請先附上相片',
    fieldOccupancyReport: '現場佔用率回報',
    fieldOccupancyDescription: '請根據現場觀察回報低/中/高狀態；系統不會公開任何人的座位位置。',
    roomReleasesTitle: '此自修室釋出座位',
    noSeatReleases: '暫時無座位準備釋出。',
    releasesTitle: '找位',
    releasesSubtitle: '查看可接位座位；收藏常用自修室後才會收到相關通知，學生驗證用戶會較早看到。',
    releaseFavoriteOnlyHint: '此頁只顯示你已收藏自修室的釋出座位。',
    releaseNotifyTitle: '釋出通知',
    releaseNotifyBody: '只通知已收藏自修室；頁面仍會照常顯示可接位座位。',
    releaseNotifyEnabled: '接收通知',
    releaseNotifyDisabled: '暫停通知',
    releaseNotifyDays: '通知日子',
    releaseNotifyStart: '開始時間',
    releaseNotifyEnd: '結束時間',
    releaseNotifyPermissionGranted: '系統通知已允許',
    releaseNotifyPermissionDenied: '系統通知未允許；請到手機設定開啟。',
    releaseNotifyPermissionWeb: '網頁版會儲存設定；APK 版會彈出系統通知。',
    releaseNotifyFavoriteRooms: '已收藏自修室',
    releaseNotifySave: '儲存通知設定',
    releaseNotifySaved: '通知設定已更新。',
    releaseNotifyInvalid: '請使用 24 小時格式，例如 15:00。',
    releaseNotifyOffSummary: '通知已關閉',
    releaseEmptyTitle: '暫時未有可接位座位',
    releaseEmptyBody: '有人提前釋出時才會出現卡片。收藏常去自修室後，只會收到相關自修室通知。',
    releaseEmptyFavorite: '收藏後接收通知',
    releaseEmptyStudent: '學生驗證優先顯示',
    releaseEmptyQueue: '有人釋出後先到先得接位',
    profileLoading: '載入個人資料中...',
    guestProfileTitle: '訪客瀏覽中',
    guestProfileBody: '你可以繼續查看各自修室佔用情況。登入後可收藏自修室、登記座位、接位和完成學生驗證。',
    guestProfileSignIn: '返回登入頁',
    downloadAppTitle: '下載 Android App',
    downloadAppBody: '',
    downloadAppHint: '檔案由 aulama.org/easystudy 提供；下載後請在 Android 手機開啟安裝。',
    downloadAppAction: '下載 APK',
    trustScore: '信用分',
    studentVerificationTitle: '學生驗證',
    studentVerificationBody: '上傳清晰學生證，AI 會先核對資料。',
    studentVerificationBenefits: [
      '豁免登記座位相片驗證',
      '常用自修室釋出通知約早 1 分鐘',
      'AI 未能確認時轉交人工審核',
    ],
    studentVerified: '已驗證學生身份',
    studentNotVerified: '未驗證學生身份',
    studentPendingReview: '學生身份正在人工審核',
    studentManualReviewBody: '已提交人工審核，約一個工作天內以通知回覆。',
    studentCardPhoto: '學生證相片',
    verifying: '驗證中...',
    uploadStudentVerify: '上傳學生證並驗證',
    studentManualReviewSubmitted: '學生證已提交人工審核，通常需時約一個工作天。你會在通知中收到結果。',
    studentVerificationCheckingTitle: '正在驗證學生證',
    studentVerificationCheckingBody: 'AI 正在讀取學生姓名及學校。\n正在核對香港官方院校資料。',
    studentVerificationSuccessTitle: '學生身份驗證成功',
    studentVerificationSuccessBody: '已確認學生身份，之後可享有學生驗證權限。',
    studentVerificationManualTitle: '需要人工驗證',
    studentVerificationManualBody: '未能自動確認學生證或學校資料，請等待一個工作天後回覆。',
    studentNameLabel: '學生姓名',
    studentSchoolLabel: '學校',
    studentSchoolSourceLabel: '核對來源',
    studentVerificationOk: '知道',
    currentSeatTitle: '我目前的座位',
    seat: '座位',
    status: '狀態',
    handoverConfirmLeave: '我已到場交接 / 已離開',
    releaseMinutesLabel: '預設離開倒數（10 至 360 分鐘）',
    releaseSeatHelp: '這裡設定的是日後每次釋出座位時的預設時間。例：設為 10 分鐘，系統會預設你約 10 分鐘後離開，讓接位用戶提早到場交接。',
    releaseMinutesLimitHint: '最多 360 分鐘（6 小時）；正式版不可晚過自修室關門前 30 分鐘。',
    releaseMinutesCloseLimitHint: '按目前關門時間，最多可設定 {minutes} 分鐘。',
    releaseMinutesTooLateHint: '自修室快將關門，已不足以預留 30 分鐘交接。',
    releaseSeatNeedsSeat: '先登記目前座位，之後就可用這個預設時間快速設定釋出。',
    releaseDecreaseFive: '減 5 分鐘',
    releaseIncreaseFive: '加 5 分鐘',
    releaseIncreaseTen: '加 10 分鐘',
    releaseSeatBusy: '設定中...',
    releaseSeat: '設定釋出座位',
    noCurrentSeat: '目前未登記座位。找到座位後，系統會將你視為正在使用座位的用戶。',
    handoverRecords: '交接紀錄',
    noHandoverRecords: '暫時未有交接紀錄。',
    report: '舉報',
    reportNotReady: '未開放',
    reportedAlready: '已舉報',
    reportDialogTitle: '提交舉報',
    reportDialogBody: '每次交接只可舉報一次。請拍攝現場情況，最好清楚看到座位號碼；AI 會先判斷是否合理。',
    reportReasonLabel: '情況說明',
    reportReasonPlaceholder: '簡單描述對方未到場、座位不符或交接失敗的情況',
    reportEvidenceTitle: '圖片證據',
    reportEvidenceRequired: '請先附上現場圖片證據。',
    reportReasonRequired: '請簡單輸入舉報情況。',
    reportSubmit: '提交舉報',
    reportCancel: '取消',
    reportAiAcceptedMessage: 'AI 初步確認舉報合理，已扣除對方 20 分信用分。',
    reportManualReviewMessage: '舉報已提交人工審核，暫時不扣分。',
    reportAiRejectedMessage: 'AI 未能確認舉報合理，已轉交人工審核，暫時不扣分。',
    appealTitle: '申訴渠道',
    appealBody: '如果你認為舉報不合理，可在此填寫原因，管理員會使用你的帳號電郵跟進。',
    appealContent: '申訴內容',
    submitting: '提交中...',
    submitAppeal: '提交申訴',
    demoAssistantTitle: 'Demo 截圖助手',
    demoAssistantBody: '使用單一模擬器截圖時，可直接完成座位主人和接位學生的雙方確認；正式流程仍然需要兩位用戶各自確認。',
    demoCompleting: '完成 Demo 中...',
    demoCompleteAction: '完成交接並跳到個人頁',
    demoLoadedMessage: '已載入 Demo 資料，並以接位學生登入。',
    demoCompletedMessage: 'Demo 交接已完成。個人頁會顯示新座位、成功領取次數和交接紀錄，可用作最終截圖。',
    notificationsTitle: '通知',
    notificationsSubtitle: '交接聊天室、接位和系統提示都會集中在這裡。',
    notificationsUnread: '未讀',
    notificationsHistory: '通知紀錄',
    notificationsMarkRead: '全部標記為已讀',
    notificationUnreadBadge: '新',
    notificationEmptyTitle: '暫時未有通知',
    notificationEmptyBody: '當有人傳送交接訊息、座位狀態更新或後台完成審核時，通知會顯示在這裡。',
    noNotifications: '暫時未有通知。',
    avatarTitle: '個人頭像',
    avatarBody: 'Google 帳戶相片會自動顯示；你亦可在本機選擇自訂頭像覆蓋顯示。',
    avatarPickAction: '自訂頭像',
    avatarChangeAction: '更換頭像',
    avatarRemoveAction: '移除頭像',
    avatarPermissionError: '需要相簿權限才可選擇頭像。',
    cameraPermissionError: '需要相機權限才可拍照驗證。',
    avatarUpdated: '頭像已更新。',
    avatarReadyToSave: '請在圓形裁切框內調整頭像，儲存後套用。',
    avatarRemoved: '頭像已移除。',
    avatarEditorTitle: '調整頭像',
    avatarEditorBody: '在圓形框內直接拖動相片；手機可用雙指縮放，電腦亦可用下方按鈕微調大小。圓形範圍會成為頭像。',
    avatarCropInstruction: '圓形裁切框',
    avatarZoomOutAction: '縮小',
    avatarZoomInAction: '放大',
    avatarCropResetAction: '置中',
    avatarEditAction: '編輯頭像',
    avatarSaveAction: '儲存頭像',
    avatarCancelAction: '取消',
    photoSelected: '已選擇相片，準備驗證。',
    photoPickPrompt: '請拍攝或選擇一張清晰相片。',
    photoCameraAction: '拍照',
    photoLibraryAction: '相簿',
    opening: '開啟中',
    reselect: '重選',
    upload: '上傳',
    queueAction: '接位',
    acceptAction: '確認接位',
    cancelAction: '取消',
    confirmHandoverAction: '確認交接',
    handoverChatTitle: '交接聊天室',
    handoverChatPlaceholder: '輸入簡短訊息，例如會否遲到或現場位置',
    handoverChatSend: '發送',
    handoverChatClosed: '聊天室已關閉',
    noChatMessages: '暫時未有訊息。',
    peopleUnit: '人',
    releaseStatusPrefix: '釋出狀態',
    seatHiddenBeforeAccepting: '座位資料於接位後顯示',
    focusTitle: '專注工具',
    focusSubtitle: '使用番茄鐘和專注聲音，管理自修室溫習節奏。',
    pomodoroTitle: '番茄鐘',
    pomodoroBody: '25 分鐘專注、5 分鐘休息；只保存在本機。',
    pomodoroStepsTitle: '建議節奏',
    pomodoroFocusChip: '專注 25 分鐘',
    pomodoroBreakChip: '休息 5 分鐘',
    pomodoroCycleChip: '四輪後長休息',
    pomodoroLive: '進行',
    pomodoroReadyHint: '準備',
    focusModeTitle: '專注',
    breakModeTitle: '休息',
    focusRunning: '進行中',
    focusPaused: '已暫停',
    focusReady: '準備開始',
    focusDone: '專注完成，準備休息。',
    focusSessionCount: '已完成專注輪數',
    startFocus: '開始',
    pauseFocus: '暫停',
    resetFocus: '重置',
    studySoundTitle: '學習聲音',
    studySoundBody: '',
    soundSilentTitle: '靜音',
    soundSilentSubtitle: '無背景聲',
    soundForestTitle: '森林環境聲',
    soundForestSubtitle: '自然 ambience',
    soundRainTitle: '雨聲專注',
    soundRainSubtitle: '輕雨白噪',
    soundWhiteNoiseTitle: '白噪音',
    soundWhiteNoiseSubtitle: '遮蓋雜音',
    soundCafeTitle: '咖啡館環境',
    soundCafeSubtitle: '低聲人流',
    soundOceanTitle: '海浪聲',
    soundOceanSubtitle: '平穩海岸聲',
    soundFireplaceTitle: '爐火聲',
    soundFireplaceSubtitle: '柔和燃燒聲',
    soundBrownNoiseTitle: '棕噪音',
    soundBrownNoiseSubtitle: '低頻穩定噪音',
    soundStatusPrefix: '目前聲音',
    soundPlaying: '播放中',
    soundPaused: '已停止',
    soundError: '音訊暫時未能播放，請重試。',
    aulamaChatAction: '開啟 Aulama CHAT',
    adminTitle: '管理後台',
    adminSubtitle: '管理用戶、學生身份、投訴與申訴。',
    adminRefresh: '重新整理',
    adminSummary: '總覽',
    adminUsers: '用戶',
    adminStudentReviews: '學生審核',
    adminReports: '投訴',
    adminAppeals: '申訴',
    adminTrends: '繁忙趨勢',
    adminPendingReviews: '待審',
    adminOpenCases: '待處理',
    adminActiveSessions: '使用中',
    adminVerifiedStudents: '已驗證',
    adminApprove: '通過',
    adminReject: '拒絕',
    adminRemoveStudentVerification: '重置學生驗證',
    adminReviewing: '處理中',
    adminResolved: '已處理',
    adminRestoreScore: '回復信用分',
    adminClose: '關閉',
    adminNoReviews: '暫時沒有學生身份待審。',
    adminNoReports: '暫時沒有投訴紀錄。',
    adminReportAi: 'AI 判斷',
    adminReportConfidence: '信心分',
    adminReportPenalty: '扣分',
    adminChatEvidence: '交接聊天證據',
    adminNoAppeals: '暫時沒有申訴紀錄。',
    adminNoTrends: '暫時未有足夠趨勢資料。',
    adminGeneratedAt: '更新',
    adminTrustScore: '信用分',
    adminUserStatus: '狀態',
    adminBlocked: '已封鎖',
    adminActive: '正常',
    adminManualReviewHint: 'AI 未通過的學生證會在此人工審核。',
    adminTrendHint: '分數由現場回報與 App 使用量估算。',
    adminNotAllowed: '此帳戶沒有管理員權限。',
    adminDemoRobotTitle: 'Demo 模式機械人',
    adminDemoRobotBody: '模擬用戶登記、回報、釋出與交接，讓課堂展示有真實活動感。',
    adminDemoRobotOn: '已開啟',
    adminDemoRobotOff: '已關閉',
    adminDemoRobotEnable: '開啟 Demo',
    adminDemoRobotDisable: '關閉 Demo',
    adminDemoRobotLight: '輕量',
    adminDemoRobotNormal: '正常',
    adminDemoRobotBusy: '繁忙',
    adminDemoRobotUsers: '模擬用戶',
    adminDemoRobotReports: '回報',
    adminDemoRobotHandovers: '交接',
    adminDemoRobotLastRun: '最後推進',
    adminDemoRobotSeeded: '已按香港時間生成 Demo 數據。',
    adminDemoRobotStopped: 'Demo 機械人已停止產生新活動。',
    settingsTitle: '設定',
    settingsSubtitle: '調整語言、外觀和帳號操作。',
    languageTitle: '語言',
    languageSubtitle: '切換後會即時套用，並儲存在本機。',
    appearanceTitle: '外觀',
    appearanceSubtitle: '可跟隨系統，或固定使用淺色/深色模式。',
    systemTheme: '跟隨系統',
    lightTheme: '淺色',
    darkTheme: '深色',
    accountTitle: '帳號',
    signedInAs: '目前登入',
    currentMode: '目前模式',
    guestModeValue: '訪客',
    signOut: '登出',
    queueStatus: {
      waiting: '等待接位',
      active_claim: '可接位',
      accepted: '已接位，等待交接',
      completed: '交接完成',
      cancelled: '已取消',
      expired: '已逾時',
      reported: '已舉報',
      none: '未加入',
    },
    releaseStatus: {
      open: '可接位',
      claimed: '已有人接位，等待雙方確認',
      completed: '交接完成',
      cancelled: '已取消',
      expired: '已逾時',
    },
    handoverStatus: {
      pending: '等待雙方確認',
      completed: '已完成',
      disputed: '有爭議',
      cancelled: '已取消',
    },
    seatSessionStatus: {
      active: '使用中',
      releasing: '準備釋出',
      handover_pending: '等待交接',
      completed: '已完成',
      cancelled: '已取消',
    },
    occupancyLevel: {
      low: '低',
      medium: '中',
      high: '高',
      no_data: '未有',
    },
  },
  en: {
    loading: 'Loading EasyStudy...',
    guestMode: 'Guest mode',
    settings: 'Settings',
    guideTitle: 'Flow guide',
    guideSubtitle: 'Learn registration, release, claiming, and handover rules.',
    guideStepRegister: 'Register after you sit down',
    guideStepRegisterBody: 'Choose the study room and seat number. It is used for app occupancy only and is not shown publicly.',
    guideStepReport: 'Report onsite level while registering',
    guideStepReportBody: 'Choose low / medium / high based on what you see. The app aggregates recent reports from multiple users.',
    guideStepRelease: 'Schedule release before leaving',
    guideStepReleaseBody: 'Set the expected leaving time at least 10 minutes ahead. If no one claims by then, your seat session ends automatically.',
    guideStepClaim: 'First-come claim',
    guideStepClaimBody: 'Verified students see releases about 1 minute earlier. The first claimant locks the handover and hides it from others.',
    guideStepConfirm: 'Both sides confirm',
    guideStepConfirmBody: 'The owner confirms leaving and the claimant confirms receiving. When both confirm, the claimant becomes the active user.',
    guideStepReportIssue: 'Report failed handover',
    guideStepReportIssueBody: 'Reports open 2 minutes after the expected time. Reason and image evidence are required for AI review and admin follow-up.',
    guideCloseAction: 'Start using EasyStudy',
    backHome: 'Back home',
    openSettings: 'Open settings',
    headerMenuTitle: 'Quick actions',
    openAccountMenu: 'Open account menu',
    openProfile: 'Open profile',
    toggleLight: 'Switch to light mode',
    toggleDark: 'Switch to dark mode',
    logout: 'Sign out',
    adminPanel: 'Admin',
    adminPanelSubtitle: 'Reviews, reports, appeals',
    languageToggle: 'Language',
    languageToggleDetail: '繁中 / English',
    themeMenuTitle: 'Appearance',
    logoutWarning: 'End this session',
    authSubtitle: 'Study room handover',
    authHeroEyebrow: 'Find ・ Register ・ Handover',
    authHeroHeadline: 'Study room seat helper',
    authHeroTypingPhrases: [
      'Find quieter study rooms',
      'Register your current seat',
      'Queue releasing seats',
      'Save regular rooms',
    ],
    authHeroBody: '',
    authHeroFindChip: 'Find quieter rooms',
    authHeroQueueChip: 'Queue releasing seats',
    authHeroTrustChip: 'Confirm handovers',
    authActionPrompt: '',
    processing: 'Processing...',
    email: 'Email',
    emailPlaceholder: 'student@stu.vtc.edu.hk',
    password: 'Password',
    authModeSignIn: 'Sign in',
    authModeRegister: 'Register',
    authSignInTitle: 'Sign in to EasyStudy',
    authRegisterTitle: 'Create an EasyStudy account',
    authSignInBody: 'Use registration, favourites, queues, and handovers.',
    authRegisterBody: 'Create an Aulama ID and sync your EasyStudy profile.',
    authEmailSectionTitle: 'Aulama ID',
    authGoogleSectionTitle: 'Google sign-in',
    authGoogleRequirement: 'Uses Google sign-in inside Aulama ID. Android APK / development build requires the device to be signed into Google.',
    authRegisterSwitchHint: 'No account yet? Switch to Register to create an account.',
    authSignInSwitchHint: 'Already have an account? Switch to Sign in to continue.',
    accountPasswordLogin: 'Sign in to Aulama ID',
    createFirebaseAccount: 'Register Aulama ID',
    emailPasswordRequired: 'Enter email and password.',
    confirmPassword: 'Confirm password',
    confirmPasswordRequired: 'Enter the password again.',
    passwordMismatch: 'The two passwords do not match.',
    humanCheckTitle: 'Cloudflare check',
    humanCheckBody: 'Complete Cloudflare verification before the sign-in or register form appears.',
    humanCheckPlaceholder: 'Enter answer',
    humanCheckAction: 'Verify and continue',
    humanCheckRefresh: 'New question',
    humanCheckRequired: 'Complete the Cloudflare human check first.',
    humanCheckCloudflareLoading: 'Loading Cloudflare verification...',
    humanCheckCloudflareHint: 'Tick the Cloudflare box. The form appears automatically after verification.',
    nativeHumanCheckTitle: 'Local human check',
    nativeHumanCheckBody: 'The Android test build uses a local check before showing the sign-in or register form.',
    nativeHumanCheckRequired: 'Complete the local human check first.',
    emailCodeTitle: 'Email code',
    emailCodeBody: 'Verify your email before creating an Aulama ID.',
    emailCodePlaceholder: '6-digit code',
    emailCodeSendAction: 'Send code',
    emailCodeResendAction: 'Resend',
    emailCodeRequired: 'Enter the email verification code.',
    emailCodeSent: 'Verification code sent.',
    emailCodeDemoHint: 'Demo code: ',
    orUseGoogle: 'or',
    googleLogin: 'Sign in with Google',
    firebaseOnlyNote: 'Production sign-in uses Aulama ID cloud authentication. Sign in with email/password, or continue with Google.',
    demoPreparing: 'Preparing demo...',
    demoLoad: 'Create / load handover demo',
    guestOnly: 'Guest mode',
    traditionalChinese: '繁體中文',
    english: 'English',
    homeHeroTitle: 'Find a study room',
    homeHeroSubtitle: 'Check occupancy and choose a suitable study room quickly.',
    homeGreetingMorning: 'Good morning',
    homeGreetingAfternoon: 'Good afternoon',
    homeGreetingEvening: 'Good evening',
    homeHeroHeadlines: [
      ['Find a study room,', 'start focused learning'],
      ['Check nearby seats,', 'move into focus faster'],
      ['Avoid the crowd,', 'keep more time for revision'],
      ['Save frequent rooms,', 'choose your spot faster'],
      ['Check occupancy first,', 'then decide where to go'],
      ['Find a quiet corner,', 'make study flow smoother'],
    ],
    homeSearchSlogans: [
      'Where will you focus today?',
      'Pick a study room before the rush.',
      'Check occupancy before you go.',
      'Spend time studying, not searching.',
      'Find a suitable seat with less friction.',
    ],
    homeSearchLocationLabel: 'Current area',
    homeSearchOtherAreas: 'Other areas',
    homeLocationDetecting: 'Locating',
    homeLocationUnavailable: 'Location unavailable',
    flowRailTitle: 'How it works',
    flowRegisterTitle: 'Register seat',
    flowRegisterBody: 'Pick a room and seat. Regular users upload a seat photo; verified students can skip it.',
    flowReleaseTitle: 'Release ahead',
    flowReleaseBody: 'Set your leaving time at least 10 minutes ahead. Favourite-room users receive notifications.',
    flowQueueTitle: 'Queue handover',
    flowQueueBody: 'Seat seekers join the queue, accept when it is their turn, and arrive on time.',
    flowTrustTitle: 'Both confirm',
    flowTrustBody: 'Both sides confirm handover. No-show reports affect trust score, with appeal available.',
    flowDisclosureTitle: 'Full flow',
    flowDisclosureBody: 'Registration, release, queueing, and confirmation appear progressively when needed.',
    flowDisclosureOpen: 'Expand',
    flowDisclosureClose: 'Collapse',
    quickStartTitle: 'Quick actions',
    quickFindTitle: 'Find a seat',
    quickFindBody: 'Saved releases or another room',
    quickFindAction: 'Find',
    quickFindChooserTitle: 'How do you want to find a seat?',
    quickFindFavoriteReleases: 'View favourite study rooms',
    quickFindFavoriteReleasesBody: 'Only show releases from saved rooms.',
    quickFindOtherRooms: 'Choose another study room',
    quickFindOtherRoomsBody: 'Go to the study-room list and pick a place.',
    quickFindRoomPrompt: 'Choose the study room where you want to find a seat.',
    quickRegisterTitle: 'Register seat',
    quickRegisterBody: 'Choose your current study room',
    quickRegisterAction: 'Register',
    quickRegisterRoomPrompt: 'Choose the study room you are currently in.',
    quickBrowseTitle: 'Quiet rooms',
    quickBrowseBody: 'Sort by app-user occupancy and read low / medium / high levels. Guest mode can use this too.',
    quickBrowseAction: 'Browse',
    favoriteHomeTitle: 'Favourite rooms',
    favoriteHomeSubtitle: 'Saved rooms stay near the top for fast access.',
    favoriteHomeCount: 'Saved',
    favoriteHomeEmptyTitle: 'No favourite rooms yet',
    favoriteHomeEmptyBody: 'Tap the star on a room card to open it quickly next time.',
    favoriteHomeEmptyAction: 'Browse quiet rooms',
    favoritePinnedBadge: 'Saved',
    favoriteAddedMessage: 'Added to favourite rooms. It will appear first on Home.',
    favoriteRemovedMessage: 'Removed from favourite rooms.',
    activeSeatHomeTitle: 'You have a current seat',
    activeSeatHomeBody: 'The app treats you as currently seated. If you are leaving, schedule release at least 10 minutes ahead.',
    activeSeatManage: 'Set release',
    activeSeatOpenRoom: 'Open room',
    activeSeatReleaseSet: 'Release scheduled',
    hideNotifications: 'Hide notifications',
    searchPlaceholder: 'Search district, study room, address',
    sortControlTitle: 'Sort',
    rooms: 'Study rooms',
    roomsUnit: 'study rooms',
    noRooms: 'No study rooms match these filters yet.',
    areaFilter: 'Filter by area',
    allAreas: 'All areas',
    sortByPeople: 'Sort by people',
    sortDefault: 'Default',
    sortLeast: 'Least busy',
    sortMost: 'Most busy',
    sortNearest: 'Nearest',
    locationSorting: 'Sort by current location',
    locationRequesting: 'Locating...',
    locationDenied: 'Location is not available. Allow EasyStudy location access in system settings.',
    locationUnavailable: 'Current location is unavailable, so the current order is kept.',
    bottomHome: 'Home',
    bottomRoom: 'Study room',
    bottomReleases: 'Find',
    bottomAskAi: 'ASK AI',
    bottomFocus: 'Focus',
    bottomProfile: 'Me',
    aulamaChatMoreTitle: 'Aulama Chat',
    aulamaChatMoreBody: 'AI Study Assistant',
    appOccupancy: 'App occupancy',
    appUserOccupancy: 'App user occupancy',
    reportedOccupancy: 'Field report',
    releasesCount: 'releases',
    readonlyGuest: 'Guest mode only shows occupancy',
    guestReadOnlyBanner: 'Guest mode only shows occupancy',
    openMap: 'Map',
    notSet: 'Not set',
    roomOpenNow: 'Open',
    roomClosedNow: 'Closed',
    roomBetweenSessions: 'Session break',
    roomOpenUntil: 'Open until',
    roomNextOpen: 'Next opening',
    roomClosedActionTitle: 'Study room is currently closed',
    roomClosedActionBody: 'Please register, release, claim, or confirm handover during opening hours.',
    roomOpeningUnknown: 'Please check the latest Hong Kong Public Libraries announcement.',
    switchRoom: 'Switch study room',
    registerSeat: 'Register seat',
    findSeat: 'Find seat',
    modeGuideRegisterTitle: 'You are registering a seat',
    modeGuideRegisterBody: 'The backend records your seat privately. Other users only see occupancy level, not your seat number.',
    modeGuideFindTitle: 'You are finding a seat',
    modeGuideFindBody: 'View seats preparing to release; after claiming, arrive on time and confirm the handover.',
    modeChecklistPrivacy: 'Seat number stays private',
    modeChecklistPhoto: 'Photo / student verification',
    modeChecklistTenMinutes: 'Release at least 10 min ahead',
    modeChecklistReport: 'Report onsite level when registering',
    modeChecklistQueue: 'First-come claim',
    modeChecklistConfirm: 'Both sides confirm',
    findShortcutTitle: 'Claimable seats',
    findShortcutBody: 'Jump to releases for this study room.',
    findShortcutAction: 'View list',
    privateSeatRegistration: 'Private seat registration',
    privateSeatDescription: 'This seat map is only used for your seat selection. Other users cannot see which exact seats are occupied; the backend only uses it to calculate app-user occupancy.',
    verifiedSeatExempt: 'Student verification is complete, so seat photo verification is waived.',
    seatPhotoRequired: 'Regular users need a seat photo for verification when registering a seat.',
    seatPhoto: 'Seat photo',
    registerBusy: 'Registering...',
    selectSeatFirst: 'Select a seat first',
    selectSeatPhotoFirst: 'Add a photo first',
    fieldOccupancyReport: 'Field occupancy report',
    fieldOccupancyDescription: 'Report low / medium / high based on what you see onsite. Exact seat positions are never public.',
    roomReleasesTitle: 'Seats releasing in this study room',
    noSeatReleases: 'No seats are preparing to release yet.',
    releasesTitle: 'Find seats',
    releasesSubtitle: 'Shows seat releases visible to you. Favourite study rooms receive notifications, and verified students can see releases about 1 minute earlier.',
    releaseFavoriteOnlyHint: 'This page only shows releases from your favourite study rooms.',
    releaseNotifyTitle: 'Release notifications',
    releaseNotifyBody: 'Only favourite rooms trigger notifications. Visible release cards still stay on this page.',
    releaseNotifyEnabled: 'Notifications on',
    releaseNotifyDisabled: 'Notifications off',
    releaseNotifyDays: 'Notify on',
    releaseNotifyStart: 'Start time',
    releaseNotifyEnd: 'End time',
    releaseNotifyPermissionGranted: 'System notifications allowed',
    releaseNotifyPermissionDenied: 'System notifications are blocked. Enable them in device settings.',
    releaseNotifyPermissionWeb: 'Web saves the setting; the APK can show system notifications.',
    releaseNotifyFavoriteRooms: 'Favourite rooms',
    releaseNotifySave: 'Save notification settings',
    releaseNotifySaved: 'Notification settings updated.',
    releaseNotifyInvalid: 'Use 24-hour time, for example 15:00.',
    releaseNotifyOffSummary: 'Notifications are off',
    releaseEmptyTitle: 'No seats are available to claim yet',
    releaseEmptyBody: 'Cards appear only when someone schedules a release. Favourite your regular study rooms to receive relevant notifications only.',
    releaseEmptyFavorite: 'Favourite rooms for alerts',
    releaseEmptyStudent: 'Verified students see earlier',
    releaseEmptyQueue: 'Claiming appears after release',
    profileLoading: 'Loading profile...',
    guestProfileTitle: 'Browsing as guest',
    guestProfileBody: 'You can keep checking study-room occupancy. Sign in to favourite rooms, register seats, claim releases, and verify student status.',
    guestProfileSignIn: 'Back to sign in',
    downloadAppTitle: 'Download Android App',
    downloadAppBody: '',
    downloadAppHint: 'Hosted by aulama.org/easystudy. Download it and open the file on your Android phone to install.',
    downloadAppAction: 'Download APK',
    trustScore: 'Trust score',
    studentVerificationTitle: 'Student verification',
    studentVerificationBody: 'Upload a clear student card. AI checks the details first.',
    studentVerificationBenefits: [
      'Waive seat-photo verification',
      'Favourite-room release alerts arrive about 1 minute earlier',
      'Manual review if AI cannot confirm it',
    ],
    studentVerified: 'Student verified',
    studentNotVerified: 'Student not verified',
    studentPendingReview: 'Student status under manual review',
    studentManualReviewBody: 'Sent for manual review. Result appears in notifications within about one working day.',
    studentCardPhoto: 'Student card photo',
    verifying: 'Verifying...',
    uploadStudentVerify: 'Upload student card and verify',
    studentManualReviewSubmitted: 'Your student card has been sent for manual review. This usually takes about one working day.',
    studentVerificationCheckingTitle: 'Verifying student card',
    studentVerificationCheckingBody: 'AI is reading the student name and school.\nChecking official Hong Kong school records.',
    studentVerificationSuccessTitle: 'Student verification successful',
    studentVerificationSuccessBody: 'Student status is confirmed. Student-only privileges are now enabled.',
    studentVerificationManualTitle: 'Manual verification needed',
    studentVerificationManualBody: 'The app could not automatically confirm the student card or school. Please wait about one working day.',
    studentNameLabel: 'Student name',
    studentSchoolLabel: 'School',
    studentSchoolSourceLabel: 'Source',
    studentVerificationOk: 'OK',
    currentSeatTitle: 'My current seat',
    seat: 'Seat',
    status: 'Status',
    handoverConfirmLeave: 'I have arrived / left for handover',
    releaseMinutesLabel: 'Default leaving countdown (10 to 360 minutes)',
    releaseSeatHelp: 'This is the default countdown used when you release a seat later. For example, 10 minutes means the app assumes you will leave about 10 minutes after pressing release, so another user can arrive for handover.',
    releaseMinutesLimitHint: 'Maximum 360 minutes (6 hours); production releases must stay at least 30 minutes before closing.',
    releaseMinutesCloseLimitHint: 'Based on today’s closing time, the maximum is {minutes} minutes.',
    releaseMinutesTooLateHint: 'The study room is closing soon, so there is not enough time to reserve 30 minutes for handover.',
    releaseSeatNeedsSeat: 'Register your current seat first, then use this default time to release it quickly.',
    releaseDecreaseFive: '-5 min',
    releaseIncreaseFive: '+5 min',
    releaseIncreaseTen: '+10 min',
    releaseSeatBusy: 'Setting...',
    releaseSeat: 'Set seat release',
    noCurrentSeat: 'You have not registered a seat yet. After you find a seat, the system will mark you as currently seated.',
    handoverRecords: 'Handover records',
    noHandoverRecords: 'No handover records yet.',
    report: 'Report',
    reportNotReady: 'Not yet',
    reportedAlready: 'Reported',
    reportDialogTitle: 'Submit report',
    reportDialogBody: 'Each handover can be reported once. Upload an onsite photo, ideally with the seat number visible. AI reviews it first.',
    reportReasonLabel: 'Situation',
    reportReasonPlaceholder: 'Briefly describe the no-show, wrong seat, or failed handover',
    reportEvidenceTitle: 'Image evidence',
    reportEvidenceRequired: 'Please attach onsite image evidence first.',
    reportReasonRequired: 'Please briefly describe the situation.',
    reportSubmit: 'Submit report',
    reportCancel: 'Cancel',
    reportAiAcceptedMessage: 'AI considers the report reasonable. 20 trust points were deducted.',
    reportManualReviewMessage: 'Report sent for manual review. No points deducted yet.',
    reportAiRejectedMessage: 'AI could not validate the report. It is sent for manual review with no deduction.',
    appealTitle: 'Appeal channel',
    appealBody: 'If you think a report is unreasonable, write the reason here and admins will follow up through your account email.',
    appealContent: 'Appeal details',
    submitting: 'Submitting...',
    submitAppeal: 'Submit appeal',
    demoAssistantTitle: 'Demo screenshot helper',
    demoAssistantBody: 'For one-emulator screenshots, this completes both the owner and claiming-student confirmations. The production flow still requires each user to confirm separately.',
    demoCompleting: 'Completing demo...',
    demoCompleteAction: 'Complete handover and open profile',
    demoLoadedMessage: 'Demo data loaded and signed in as the claiming student.',
    demoCompletedMessage: 'Demo handover completed. The profile page now shows the claimed seat, successful claims, and handover record for screenshots.',
    notificationsTitle: 'Notifications',
    notificationsSubtitle: 'Handover chat, seat updates, and system notices are collected here.',
    notificationsUnread: 'Unread',
    notificationsHistory: 'Notification history',
    notificationsMarkRead: 'Mark all as read',
    notificationUnreadBadge: 'New',
    notificationEmptyTitle: 'No notifications yet',
    notificationEmptyBody: 'Handover messages, seat updates, and review results will appear here.',
    noNotifications: 'No notifications yet.',
    avatarTitle: 'Profile avatar',
    avatarBody: 'Your Google account photo appears automatically. You can override it on this device with a custom avatar.',
    avatarPickAction: 'Customize avatar',
    avatarChangeAction: 'Change avatar',
    avatarRemoveAction: 'Remove avatar',
    avatarPermissionError: 'Photo library permission is required to choose an avatar.',
    cameraPermissionError: 'Camera permission is required for photo verification.',
    avatarUpdated: 'Avatar updated.',
    avatarReadyToSave: 'Adjust the avatar inside the circular crop frame, then save.',
    avatarRemoved: 'Avatar removed.',
    avatarEditorTitle: 'Adjust avatar',
    avatarEditorBody: 'Drag the image inside the circular frame. On mobile, pinch to zoom; on desktop, the buttons below can fine-tune size. The circle becomes your avatar.',
    avatarCropInstruction: 'Circular crop frame',
    avatarZoomOutAction: 'Zoom out',
    avatarZoomInAction: 'Zoom in',
    avatarCropResetAction: 'Center',
    avatarEditAction: 'Edit avatar',
    avatarSaveAction: 'Save avatar',
    avatarCancelAction: 'Cancel',
    photoSelected: 'Photo selected and ready for verification.',
    photoPickPrompt: 'Take or choose a clear photo for verification.',
    photoCameraAction: 'Camera',
    photoLibraryAction: 'Album',
    opening: 'Opening',
    reselect: 'Change',
    upload: 'Upload',
    queueAction: 'Claim',
    acceptAction: 'Confirm claim',
    cancelAction: 'Cancel',
    confirmHandoverAction: 'Confirm handover',
    handoverChatTitle: 'Handover chat',
    handoverChatPlaceholder: 'Send a short update, such as arrival time or onsite location',
    handoverChatSend: 'Send',
    handoverChatClosed: 'Chat closed',
    noChatMessages: 'No messages yet.',
    peopleUnit: 'people',
    releaseStatusPrefix: 'Release status',
    seatHiddenBeforeAccepting: 'Seat details show after claiming',
    focusTitle: 'Focus tools',
    focusSubtitle: 'Use a Pomodoro timer and focus sound modes to manage study-room sessions.',
    pomodoroTitle: 'Pomodoro timer',
    pomodoroBody: '25 minutes focus, 5 minutes break; saved only on this device.',
    pomodoroStepsTitle: 'Suggested rhythm',
    pomodoroFocusChip: 'Focus 25 min',
    pomodoroBreakChip: 'Break 5 min',
    pomodoroCycleChip: 'Long break after 4 rounds',
    pomodoroLive: 'LIVE',
    pomodoroReadyHint: 'READY',
    focusModeTitle: 'Focus',
    breakModeTitle: 'Break',
    focusRunning: 'Running',
    focusPaused: 'Paused',
    focusReady: 'Ready',
    focusDone: 'Focus complete. Break is ready.',
    focusSessionCount: 'Completed focus rounds',
    startFocus: 'Start',
    pauseFocus: 'Pause',
    resetFocus: 'Reset',
    studySoundTitle: 'Study sound',
    studySoundBody: '',
    soundSilentTitle: 'Silent',
    soundSilentSubtitle: 'No background sound',
    soundForestTitle: 'Forest ambience',
    soundForestSubtitle: 'Natural ambience',
    soundRainTitle: 'Rain focus',
    soundRainSubtitle: 'Soft rain noise',
    soundWhiteNoiseTitle: 'White noise',
    soundWhiteNoiseSubtitle: 'Mask distractions',
    soundCafeTitle: 'Cafe ambience',
    soundCafeSubtitle: 'Soft crowd texture',
    soundOceanTitle: 'Ocean waves',
    soundOceanSubtitle: 'Steady coastal noise',
    soundFireplaceTitle: 'Fireplace',
    soundFireplaceSubtitle: 'Gentle crackle',
    soundBrownNoiseTitle: 'Brown noise',
    soundBrownNoiseSubtitle: 'Low-frequency noise',
    soundStatusPrefix: 'Current sound',
    soundPlaying: 'Playing',
    soundPaused: 'Stopped',
    soundError: 'Audio is temporarily unavailable. Please try again.',
    aulamaChatAction: 'Open Aulama CHAT',
    adminTitle: 'Admin dashboard',
    adminSubtitle: 'Manage users, student status, reports, and appeals.',
    adminRefresh: 'Refresh',
    adminSummary: 'Summary',
    adminUsers: 'Users',
    adminStudentReviews: 'Student reviews',
    adminReports: 'Reports',
    adminAppeals: 'Appeals',
    adminTrends: 'Busy trends',
    adminPendingReviews: 'Pending',
    adminOpenCases: 'Open cases',
    adminActiveSessions: 'Active seats',
    adminVerifiedStudents: 'Verified',
    adminApprove: 'Approve',
    adminReject: 'Reject',
    adminRemoveStudentVerification: 'Reset student status',
    adminReviewing: 'Reviewing',
    adminResolved: 'Resolved',
    adminRestoreScore: 'Restore score',
    adminClose: 'Close',
    adminNoReviews: 'No student reviews are pending.',
    adminNoReports: 'No report records yet.',
    adminReportAi: 'AI verdict',
    adminReportConfidence: 'Confidence',
    adminReportPenalty: 'Penalty',
    adminChatEvidence: 'Handover chat evidence',
    adminNoAppeals: 'No appeal records yet.',
    adminNoTrends: 'Not enough trend data yet.',
    adminGeneratedAt: 'Updated',
    adminTrustScore: 'Trust score',
    adminUserStatus: 'Status',
    adminBlocked: 'Blocked',
    adminActive: 'Active',
    adminManualReviewHint: 'Student cards that AI cannot approve appear here for manual review.',
    adminTrendHint: 'Scores combine field reports and app usage.',
    adminNotAllowed: 'This account does not have admin permission.',
    adminDemoRobotTitle: 'Demo activity robot',
    adminDemoRobotBody: 'Simulates user registrations, reports, releases, and handovers for classroom demos.',
    adminDemoRobotOn: 'Enabled',
    adminDemoRobotOff: 'Disabled',
    adminDemoRobotEnable: 'Enable demo',
    adminDemoRobotDisable: 'Disable demo',
    adminDemoRobotLight: 'Light',
    adminDemoRobotNormal: 'Normal',
    adminDemoRobotBusy: 'Busy',
    adminDemoRobotUsers: 'Demo users',
    adminDemoRobotReports: 'Reports',
    adminDemoRobotHandovers: 'Handovers',
    adminDemoRobotLastRun: 'Last run',
    adminDemoRobotSeeded: 'Demo data generated using Hong Kong time.',
    adminDemoRobotStopped: 'Demo robot stopped generating new activity.',
    settingsTitle: 'Settings',
    settingsSubtitle: 'Adjust language, appearance, and account actions.',
    languageTitle: 'Language',
    languageSubtitle: 'Changes apply immediately and are saved on this device.',
    appearanceTitle: 'Appearance',
    appearanceSubtitle: 'Follow the system setting or lock the app to light/dark mode.',
    systemTheme: 'System',
    lightTheme: 'Light',
    darkTheme: 'Dark',
    accountTitle: 'Account',
    signedInAs: 'Signed in as',
    currentMode: 'Current mode',
    guestModeValue: 'Guest',
    signOut: 'Sign out',
    queueStatus: {
      waiting: 'Waiting to claim',
      active_claim: 'Ready to claim',
      accepted: 'Claimed, waiting for handover',
      completed: 'Handover completed',
      cancelled: 'Cancelled',
      expired: 'Expired',
      reported: 'Reported',
      none: 'Not joined',
    },
    releaseStatus: {
      open: 'Available to claim',
      claimed: 'Claimed, waiting for both confirmations',
      completed: 'Handover completed',
      cancelled: 'Cancelled',
      expired: 'Expired',
    },
    handoverStatus: {
      pending: 'Waiting for both confirmations',
      completed: 'Completed',
      disputed: 'Disputed',
      cancelled: 'Cancelled',
    },
    seatSessionStatus: {
      active: 'Active',
      releasing: 'Preparing to release',
      handover_pending: 'Waiting for handover',
      completed: 'Completed',
      cancelled: 'Cancelled',
    },
    occupancyLevel: {
      low: 'Low',
      medium: 'Medium',
      high: 'High',
      no_data: 'No data',
    },
  },
} as const;

type AppCopy = (typeof APP_COPY)[AppLanguage];

function isDemoSeedEnabled() {
  return DEV_DEMO_SEED_VALUES.has((process.env?.EXPO_PUBLIC_SHOW_DEMO_SEED ?? '').toLowerCase());
}

function googleWebRequirement(language: AppLanguage) {
  if (language === 'en') {
    return 'Web opens a Google sign-in popup. Allow pop-ups if the browser blocks it.';
  }
  return '網頁版會開啟 Google 登入視窗；如被瀏覽器攔截，請允許彈出視窗。';
}

function openAndroidAppDownload() {
  void Linking.openURL(ANDROID_APK_DOWNLOAD_URL).catch((error) => {
    console.warn('Failed to open Android APK download URL', error);
  });
}

function openAulamaChatUrl() {
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    window.location.href = AULAMA_CHAT_URL;
    return;
  }
  void Linking.openURL(AULAMA_CHAT_URL).catch((error) => {
    console.warn('Failed to open Aulama CHAT URL', error);
  });
}

async function establishAulamaWebSession(idToken: string, turnstileToken: string) {
  if (!IS_WEB) return;
  if (!turnstileToken.trim()) {
    throw new Error('請重新完成人機驗證，以同步 Aulama ID 登入狀態。');
  }
  const response = await fetch(`${AULAMA_ORIGIN}/hermes-auth/login`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idToken, turnstileToken }),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.error || `Aulama ID session 建立失敗：${response.status}`);
  }
}

function normalizeRoomImageUrl(rawUrl: string | undefined, version: string | undefined) {
  if (!rawUrl) return null;
  try {
    const url = new URL(rawUrl, AULAMA_ORIGIN);
    if (url.protocol !== 'https:') return null;
    if (version && !url.searchParams.has('selected')) {
      url.searchParams.set('selected', version);
    }
    return url.toString();
  } catch {
    return null;
  }
}

async function loadRoomCoverOverrides(): Promise<Record<string, ImageSourcePropType>> {
  const response = await fetch(ROOM_IMAGE_LIBRARY_URL, {
    cache: 'no-store',
  });
  if (!response.ok) throw new Error(`Room image library failed with ${response.status}`);
  const library = (await response.json()) as RoomImageLibraryResponse;
  const nextSources: Record<string, ImageSourcePropType> = {};

  Object.values(library.selections ?? {}).forEach((selection) => {
    if (selection.slot !== 'current' || !selection.room_id) return;
    const url = normalizeRoomImageUrl(selection.url, selection.selected_at || selection.uploaded_at || selection.upload_id);
    if (url) {
      nextSources[selection.room_id] = { uri: url };
    }
  });

  return nextSources;
}

function coordinatesForRoom(room: Room): Coordinates | null {
  if (typeof room.map_latitude === 'number' && typeof room.map_longitude === 'number') {
    return { latitude: room.map_latitude, longitude: room.map_longitude };
  }
  return ROOM_COORDINATES[room.room_id] ?? null;
}

function mapAddressForRoom(room: Room) {
  return room.map_address_zh || room.map_address || room.address;
}

function openRoomMap(room: Room) {
  const coordinates = coordinatesForRoom(room);
  const query = encodeURIComponent(`${room.name_zh} ${mapAddressForRoom(room)}`);
  const url = coordinates
    ? `https://www.openstreetmap.org/?mlat=${coordinates.latitude}&mlon=${coordinates.longitude}#map=18/${coordinates.latitude}/${coordinates.longitude}`
    : `https://www.openstreetmap.org/search?query=${query}`;
  void Linking.openURL(url).catch((error) => {
    console.warn('Failed to open room map URL', error);
  });
}

type ImageSize = {
  width: number;
  height: number;
};

type AvatarCropState = {
  scale: number;
  offsetX: number;
  offsetY: number;
};

const AVATAR_CROP_FRAME_SIZE = 240;
const AVATAR_OUTPUT_SIZE = 512;
const AVATAR_MIN_SCALE = 1;
const AVATAR_MAX_SCALE = 3;
const SEAT_RANGE_SIZE = 50;
const DEFAULT_AVATAR_CROP: AvatarCropState = { scale: 1, offsetX: 0, offsetY: 0 };

function clampNumber(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function avatarBaseScale(size: ImageSize, frameSize = AVATAR_CROP_FRAME_SIZE) {
  if (size.width <= 0 || size.height <= 0) return 1;
  return Math.max(frameSize / size.width, frameSize / size.height);
}

function clampAvatarCrop(crop: AvatarCropState, size: ImageSize | null) {
  const scale = clampNumber(crop.scale, AVATAR_MIN_SCALE, AVATAR_MAX_SCALE);
  if (!size) return { ...DEFAULT_AVATAR_CROP, scale };
  const displayScale = avatarBaseScale(size) * scale;
  const displayWidth = size.width * displayScale;
  const displayHeight = size.height * displayScale;
  const maxOffsetX = Math.max(0, (displayWidth - AVATAR_CROP_FRAME_SIZE) / 2);
  const maxOffsetY = Math.max(0, (displayHeight - AVATAR_CROP_FRAME_SIZE) / 2);
  return {
    scale,
    offsetX: clampNumber(crop.offsetX, -maxOffsetX, maxOffsetX),
    offsetY: clampNumber(crop.offsetY, -maxOffsetY, maxOffsetY),
  };
}

function avatarCropImageLayout(size: ImageSize, crop: AvatarCropState) {
  const safeCrop = clampAvatarCrop(crop, size);
  const displayScale = avatarBaseScale(size) * safeCrop.scale;
  return {
    width: size.width * displayScale,
    height: size.height * displayScale,
    offsetX: safeCrop.offsetX,
    offsetY: safeCrop.offsetY,
  };
}

function avatarCropRect(crop: AvatarCropState, size: ImageSize) {
  const safeCrop = clampAvatarCrop(crop, size);
  const displayScale = avatarBaseScale(size) * safeCrop.scale;
  const displayWidth = size.width * displayScale;
  const displayHeight = size.height * displayScale;
  const imageLeft = AVATAR_CROP_FRAME_SIZE / 2 + safeCrop.offsetX - displayWidth / 2;
  const imageTop = AVATAR_CROP_FRAME_SIZE / 2 + safeCrop.offsetY - displayHeight / 2;
  const rawWidth = AVATAR_CROP_FRAME_SIZE / displayScale;
  const rawHeight = AVATAR_CROP_FRAME_SIZE / displayScale;
  const originX = clampNumber(-imageLeft / displayScale, 0, Math.max(0, size.width - rawWidth));
  const originY = clampNumber(-imageTop / displayScale, 0, Math.max(0, size.height - rawHeight));
  const roundedOriginX = Math.round(originX);
  const roundedOriginY = Math.round(originY);
  return {
    originX: roundedOriginX,
    originY: roundedOriginY,
    width: Math.max(1, Math.min(size.width - roundedOriginX, Math.round(rawWidth))),
    height: Math.max(1, Math.min(size.height - roundedOriginY, Math.round(rawHeight))),
  };
}

function touchDistance(touches: ReadonlyArray<{ pageX: number; pageY: number }>) {
  if (touches.length < 2) return 0;
  const [first, second] = touches;
  return Math.hypot(second.pageX - first.pageX, second.pageY - first.pageY);
}

type OccupancyMeta = Record<OccupancyLevel, { zh: string; color: string; bg: string }>;
type AppThemeRuntime = {
  theme: StitchTheme;
  colors: StitchTheme['colors'];
  styles: ReturnType<typeof createStyles>;
  screenGradient: GradientStops;
  surfaceGradient: GradientStops;
  brandGradient: GradientStops;
  heroOverlayGradient: GradientStops;
  navGradient: GradientStops;
  levelCopy: OccupancyMeta;
};

const ThemeRuntimeContext = createContext<AppThemeRuntime>(createThemeRuntime(lightTheme));
const I18nContext = createContext<{ language: AppLanguage; copy: AppCopy }>({
  language: 'zh-Hant',
  copy: APP_COPY['zh-Hant'],
});

function createLevelCopy(colors: StitchTheme['colors'], language: AppLanguage = 'zh-Hant'): OccupancyMeta {
  const levelCopy = APP_COPY[language].occupancyLevel;
  return {
    low: { zh: levelCopy.low, color: colors.success, bg: colors.successContainer },
    medium: { zh: levelCopy.medium, color: colors.warning, bg: colors.warningContainer },
    high: { zh: levelCopy.high, color: colors.error, bg: colors.errorContainer },
    no_data: { zh: levelCopy.no_data, color: colors.muted, bg: colors.surfaceLow },
  };
}

function createThemeRuntime(theme: StitchTheme, language: AppLanguage = 'zh-Hant'): AppThemeRuntime {
  return {
    theme,
    colors: theme.colors,
    styles: createStyles(theme),
    screenGradient: theme.dark ? NIGHT_SCREEN_GRADIENT : LIGHT_SCREEN_GRADIENT,
    surfaceGradient: theme.dark ? NIGHT_SURFACE_GRADIENT : LIGHT_SURFACE_GRADIENT,
    brandGradient: theme.dark ? NIGHT_BRAND_GRADIENT : LIGHT_BRAND_GRADIENT,
    heroOverlayGradient: theme.dark ? NIGHT_HERO_OVERLAY_GRADIENT : LIGHT_HERO_OVERLAY_GRADIENT,
    navGradient: theme.dark ? NIGHT_NAV_GRADIENT : LIGHT_NAV_GRADIENT,
    levelCopy: createLevelCopy(theme.colors, language),
  };
}

function useDesign() {
  return useContext(ThemeRuntimeContext);
}

function useI18n() {
  return useContext(I18nContext);
}

function formatTime(value?: string | null, language: AppLanguage = 'zh-Hant') {
  if (!value) return APP_COPY[language].notSet;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  if (language === 'en') {
    return date.toLocaleString('en-HK', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hour = String(date.getHours()).padStart(2, '0');
  const minute = String(date.getMinutes()).padStart(2, '0');
  return `${month}月${day}日 ${hour}:${minute}`;
}

function openingStatusLabel(status: StudyRoomOpeningStatus | undefined, copy: AppCopy) {
  if (!status) return copy.roomOpeningUnknown;
  if (status.is_open) return copy.roomOpenNow;
  if (status.status === 'between_sessions') return copy.roomBetweenSessions;
  return copy.roomClosedNow;
}

function openingStatusDetail(status: StudyRoomOpeningStatus | undefined, language: AppLanguage, copy: AppCopy) {
  if (!status) return copy.roomOpeningUnknown;
  if (status.is_open && status.closes_at) return `${copy.roomOpenUntil} ${formatTime(status.closes_at, language)}`;
  if (status.next_open_at) return `${copy.roomNextOpen} ${formatTime(status.next_open_at, language)}`;
  return status.message || copy.roomOpeningUnknown;
}

function roomIsOpen(room?: Room | null) {
  if (DISABLE_OPENING_HOURS_FOR_TESTING) return true;
  return room?.opening_status?.is_open !== false;
}

function releaseRoomIsOpen(release: ReleaseOffer) {
  if (DISABLE_OPENING_HOURS_FOR_TESTING) return true;
  return release.room_open_status?.is_open !== false;
}

function releaseMinutesLimitForRoom(room?: Room | null) {
  const closesAt = room?.opening_status?.closes_at;
  if (!room?.opening_status?.is_open || !closesAt) return MAX_RELEASE_MINUTES;
  const closeTime = new Date(closesAt).getTime();
  if (Number.isNaN(closeTime)) return MAX_RELEASE_MINUTES;
  const closeLimit = Math.floor((closeTime - Date.now()) / 60000) - RELEASE_CLOSE_BUFFER_MINUTES;
  return Math.max(0, Math.min(MAX_RELEASE_MINUTES, closeLimit));
}

function formatTimer(seconds: number) {
  const safeSeconds = Math.max(0, seconds);
  const minutes = Math.floor(safeSeconds / 60);
  const remainingSeconds = safeSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
}

function focusSoundTitle(sound: FocusSound, copy: AppCopy) {
  if (sound === 'forest') return copy.soundForestTitle;
  if (sound === 'rain') return copy.soundRainTitle;
  if (sound === 'whiteNoise') return copy.soundWhiteNoiseTitle;
  if (sound === 'cafe') return copy.soundCafeTitle;
  if (sound === 'ocean') return copy.soundOceanTitle;
  if (sound === 'fireplace') return copy.soundFireplaceTitle;
  if (sound === 'brownNoise') return copy.soundBrownNoiseTitle;
  return copy.soundSilentTitle;
}

function focusSoundSource(sound: FocusSound): number | null {
  if (sound === 'forest') return focusForestSound;
  if (sound === 'rain') return focusRainSound;
  if (sound === 'whiteNoise') return focusWhiteNoiseSound;
  if (sound === 'cafe') return focusCafeSound;
  if (sound === 'ocean') return focusOceanSound;
  if (sound === 'fireplace') return focusFireplaceSound;
  if (sound === 'brownNoise') return focusBrownNoiseSound;
  return null;
}

function focusSoundVolume(sound: FocusSound) {
  if (sound === 'whiteNoise') return 0.16;
  if (sound === 'brownNoise') return 0.14;
  if (sound === 'cafe') return 0.20;
  if (sound === 'fireplace') return 0.22;
  if (sound === 'rain') return 0.30;
  if (sound === 'ocean') return 0.26;
  return 0.24;
}

function formatNotificationBody(body: string, language: AppLanguage = 'zh-Hant') {
  return body.replace(/\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\+00:00|Z)/g, (value) => formatTime(value, language));
}

function releaseNotificationStorageKey(userId: string) {
  return `${RELEASE_NOTIFICATION_SETTINGS_STORAGE_KEY}:${userId}`;
}

function isValidTimeValue(value: string) {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

function normalizeReleaseNotificationSettings(settings?: ReleaseNotificationSettings | null): ReleaseNotificationSettings {
  const days = (settings?.days ?? DEFAULT_RELEASE_NOTIFICATION_SETTINGS.days).filter((day) => WEEKDAY_OPTIONS.includes(day));
  return {
    enabled: settings?.enabled ?? DEFAULT_RELEASE_NOTIFICATION_SETTINGS.enabled,
    days: days.length ? Array.from(new Set(days)) : DEFAULT_RELEASE_NOTIFICATION_SETTINGS.days,
    start_time: isValidTimeValue(settings?.start_time ?? '') ? settings!.start_time : DEFAULT_RELEASE_NOTIFICATION_SETTINGS.start_time,
    end_time: isValidTimeValue(settings?.end_time ?? '') ? settings!.end_time : DEFAULT_RELEASE_NOTIFICATION_SETTINGS.end_time,
  };
}

function weekdayLabel(day: WeekdayKey, language: AppLanguage) {
  const zh: Record<WeekdayKey, string> = {
    mon: '一',
    tue: '二',
    wed: '三',
    thu: '四',
    fri: '五',
    sat: '六',
    sun: '日',
  };
  const en: Record<WeekdayKey, string> = {
    mon: 'Mon',
    tue: 'Tue',
    wed: 'Wed',
    thu: 'Thu',
    fri: 'Fri',
    sat: 'Sat',
    sun: 'Sun',
  };
  return language === 'en' ? en[day] : zh[day];
}

function weekdayKeyForDate(date: Date): WeekdayKey {
  const mondayBased = (date.getDay() + 6) % 7;
  return WEEKDAY_OPTIONS[mondayBased];
}

function minutesFromTimeValue(value: string) {
  const [hour, minute] = value.split(':').map(Number);
  return hour * 60 + minute;
}

function dateMatchesNotificationWindow(date: Date, settings: ReleaseNotificationSettings) {
  if (!settings.enabled || !settings.days.includes(weekdayKeyForDate(date))) return false;
  if (!isValidTimeValue(settings.start_time) || !isValidTimeValue(settings.end_time)) return false;
  const currentMinutes = date.getHours() * 60 + date.getMinutes();
  const startMinutes = minutesFromTimeValue(settings.start_time);
  const endMinutes = minutesFromTimeValue(settings.end_time);
  if (startMinutes <= endMinutes) {
    return currentMinutes >= startMinutes && currentMinutes <= endMinutes;
  }
  return currentMinutes >= startMinutes || currentMinutes <= endMinutes;
}

function releaseNotificationFireDate(release: ReleaseOffer, user: AppUser | null, settings: ReleaseNotificationSettings) {
  if (release.status !== 'open' && release.status !== 'claimed') return null;
  if (release.is_mine || (user?.user_id && user.user_id === release.occupant_user_id)) return null;
  const expected = new Date(release.expected_release_at);
  if (Number.isNaN(expected.getTime())) return null;
  const leadMs = user?.is_student_verified ? 60_000 : 0;
  const candidate = new Date(expected.getTime() - leadMs);
  const minimum = new Date(Date.now() + 5_000);
  const fireDate = candidate.getTime() > minimum.getTime() ? candidate : minimum;
  if (expected.getTime() < Date.now()) return null;
  return dateMatchesNotificationWindow(fireDate, settings) ? fireDate : null;
}

function notificationScheduleSummary(settings: ReleaseNotificationSettings, language: AppLanguage, copy: AppCopy) {
  const days = settings.days.map((day) => weekdayLabel(day, language)).join(language === 'en' ? ', ' : '、');
  if (!settings.enabled) return copy.releaseNotifyOffSummary;
  return `${days} · ${settings.start_time}-${settings.end_time}`;
}

function peopleCountLabel(count: number, language: AppLanguage, copy: AppCopy) {
  if (language === 'en') {
    return `${count} ${count === 1 ? 'person' : copy.peopleUnit}`;
  }
  return `${count} ${copy.peopleUnit}`;
}

function notificationBadgeText(count: number) {
  return count > 99 ? '99+' : String(count);
}

function shouldShowLocalNotification(item: NotificationItem) {
  return !item.read_at && item.type === 'handover_chat_message';
}

function browserNotificationConstructor() {
  return (globalThis as unknown as { Notification?: BrowserNotificationConstructor }).Notification;
}

function initialsForUser(user: AppUser | null, fallback: string) {
  const raw = (user?.display_name || user?.email || fallback || 'ES').trim();
  const parts = raw.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${Array.from(parts[0])[0] ?? ''}${Array.from(parts[1])[0] ?? ''}`.toUpperCase();
  }
  return Array.from(raw).slice(0, 2).join('').toUpperCase() || 'ES';
}

function avatarStorageKey(userId: string) {
  return `${AVATAR_STORAGE_KEY}.${userId}`;
}

function onboardingGuideStorageKey(userId: string) {
  return `${ONBOARDING_GUIDE_STORAGE_KEY}.${userId}`;
}

function isTemporaryAvatarUri(uri: string | null) {
  if (!uri) return false;
  return uri.startsWith('blob:') || uri.startsWith('file:') || uri.startsWith('content:');
}

async function dataUriFromBlobUri(uri: string) {
  if (!IS_WEB || typeof FileReader === 'undefined' || !uri.startsWith('blob:')) return uri;
  const response = await fetch(uri);
  const blob = await response.blob();
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error ?? new Error('Failed to read avatar image'));
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to encode avatar image'));
      }
    };
    reader.readAsDataURL(blob);
  });
}

function canAccessAdmin(user: AppUser | null) {
  return Boolean(user && ADMIN_EMAILS.has(user.email.toLowerCase()));
}

function queueStatusLabel(status?: ReleaseOffer['my_queue_status'] | null, copy: AppCopy = APP_COPY['zh-Hant']) {
  switch (status) {
    case 'waiting':
      return copy.queueStatus.waiting;
    case 'active_claim':
      return copy.queueStatus.active_claim;
    case 'accepted':
      return copy.queueStatus.accepted;
    case 'completed':
      return copy.queueStatus.completed;
    case 'cancelled':
      return copy.queueStatus.cancelled;
    case 'expired':
      return copy.queueStatus.expired;
    case 'reported':
      return copy.queueStatus.reported;
    default:
      return copy.queueStatus.none;
  }
}

function releaseStatusLabel(status: ReleaseOffer['status'], copy: AppCopy = APP_COPY['zh-Hant']) {
  switch (status) {
    case 'open':
      return copy.releaseStatus.open;
    case 'claimed':
      return copy.releaseStatus.claimed;
    case 'completed':
      return copy.releaseStatus.completed;
    case 'cancelled':
      return copy.releaseStatus.cancelled;
    case 'expired':
      return copy.releaseStatus.expired;
    default:
      return status;
  }
}

function handoverStatusLabel(status: HandoverRecord['status'], copy: AppCopy = APP_COPY['zh-Hant']) {
  switch (status) {
    case 'pending':
      return copy.handoverStatus.pending;
    case 'completed':
      return copy.handoverStatus.completed;
    case 'disputed':
      return copy.handoverStatus.disputed;
    case 'cancelled':
      return copy.handoverStatus.cancelled;
    default:
      return status;
  }
}

function seatSessionStatusLabel(status: NonNullable<UserProfile['active_session']>['status'], copy: AppCopy = APP_COPY['zh-Hant']) {
  switch (status) {
    case 'active':
      return copy.seatSessionStatus.active;
    case 'releasing':
      return copy.seatSessionStatus.releasing;
    case 'handover_pending':
      return copy.seatSessionStatus.handover_pending;
    case 'completed':
      return copy.seatSessionStatus.completed;
    case 'cancelled':
      return copy.seatSessionStatus.cancelled;
    default:
      return status;
  }
}

function adminCaseStatusLabel(status: AdminCaseStatus, copy: AppCopy = APP_COPY['zh-Hant']) {
  switch (status) {
    case 'open':
      return copy.adminOpenCases;
    case 'reviewing':
      return copy.adminReviewing;
    case 'resolved':
      return copy.adminResolved;
    case 'rejected':
      return copy.adminReject;
    case 'closed':
      return copy.adminClose;
    default:
      return status;
  }
}

function adminUserStatusLabel(user: AppUser, copy: AppCopy = APP_COPY['zh-Hant']) {
  return user.status === 'blocked' ? copy.adminBlocked : copy.adminActive;
}

function authTypingDelay(char: string, index: number, mode: 'type' | 'erase') {
  const code = char.charCodeAt(0) || 0;
  if (mode === 'erase') return 24 + ((index * 7 + code) % 18);
  let delay = 48 + ((index * 11 + code) % 38);
  if (/[，。！？,.!?]/.test(char)) delay += 90;
  if (/\s/.test(char)) delay += 16;
  return delay;
}

type TurnstileConfig = {
  enabled?: boolean;
  siteKey?: string;
  appearance?: string;
};

let turnstileScriptPromise: Promise<void> | null = null;

function waitForTurnstileReady(timeoutMs = 10000) {
  return new Promise<void>((resolve, reject) => {
    const startedAt = Date.now();
    const tick = () => {
      if (window.turnstile?.render) {
        resolve();
        return;
      }
      if (Date.now() - startedAt >= timeoutMs) {
        reject(new Error('Cloudflare 驗證載入逾時，請重新整理頁面後再試。'));
        return;
      }
      window.setTimeout(tick, 100);
    };
    tick();
  });
}

function loadTurnstileScript() {
  if (!IS_WEB || typeof document === 'undefined') return Promise.reject(new Error('Cloudflare Turnstile 只適用於網頁版。'));
  if (window.turnstile?.render) return Promise.resolve();
  if (!turnstileScriptPromise) {
    turnstileScriptPromise = new Promise((resolve, reject) => {
      const existing = document.querySelector('script[data-easystudy-turnstile]');
      if (existing) {
        waitForTurnstileReady().then(resolve).catch(reject);
        existing.addEventListener('load', () => {
          waitForTurnstileReady().then(resolve).catch(reject);
        }, { once: true });
        existing.addEventListener('error', () => reject(new Error('Cloudflare 驗證載入失敗，請稍後再試。')), { once: true });
        return;
      }
      const script = document.createElement('script');
      script.src = TURNSTILE_SCRIPT_URL;
      script.async = true;
      script.defer = true;
      script.dataset.easystudyTurnstile = 'true';
      script.onload = () => {
        waitForTurnstileReady().then(resolve).catch(reject);
      };
      script.onerror = () => reject(new Error('Cloudflare 驗證載入失敗，請稍後再試。'));
      document.head.appendChild(script);
    });
  }
  return turnstileScriptPromise;
}

async function loadTurnstileConfig(): Promise<TurnstileConfig> {
  const response = await fetch(TURNSTILE_CONFIG_URL, {
    cache: 'no-store',
    credentials: 'include',
  });
  if (!response.ok) throw new Error('Cloudflare 驗證設定讀取失敗。');
  return response.json() as Promise<TurnstileConfig>;
}

function turnstileTheme(themePreference: ThemePreference) {
  if (themePreference === 'light') return 'light';
  if (themePreference === 'dark') return 'dark';
  if (IS_WEB && typeof window !== 'undefined') {
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  }
  return 'dark';
}

function matchesRoom(room: Room, keyword: string) {
  const q = keyword.trim().toLowerCase();
  if (!q) return true;
  return [
    room.name,
    room.name_zh,
    room.district,
    room.district_zh,
    room.region,
    room.address,
    room.map_address,
    room.map_address_zh,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
    .includes(q);
}

function matchesArea(room: Room, filter: AreaFilter) {
  if (filter === 'all') return true;
  if (filter.startsWith('region:')) return room.region === filter.replace('region:', '');
  if (filter.startsWith('district:')) return room.district === filter.replace('district:', '');
  return true;
}

function buildAreaGroups(rooms: Room[]): AreaGroup[] {
  return REGION_ORDER.map((region) => {
    const regionRooms = rooms.filter((room) => room.region === region);
    const districtMap = new Map<string, { label: string; count: number }>();
    regionRooms.forEach((room) => {
      const current = districtMap.get(room.district) ?? { label: room.district_zh, count: 0 };
      districtMap.set(room.district, { ...current, count: current.count + 1 });
    });
    return {
      region,
      regionLabel: REGION_LABELS[region] ?? region,
      count: regionRooms.length,
      districts: Array.from(districtMap.entries()).map(([value, meta]) => ({ value, ...meta })),
    };
  }).filter((group) => group.count > 0);
}

function areaLabel(filter: AreaFilter, groups: AreaGroup[], language: AppLanguage) {
  const copy = APP_COPY[language];
  if (filter === 'all') return copy.allAreas;
  if (filter.startsWith('region:')) {
    const region = filter.replace('region:', '');
    return language === 'en' ? region : REGION_LABELS[region] ?? region;
  }
  const district = filter.replace('district:', '');
  const item = groups.flatMap((group) => group.districts).find((districtItem) => districtItem.value === district);
  return item ? (language === 'en' ? item.value : item.label) : copy.allAreas;
}

function nearestRoomForLocation(rooms: Room[], userLocation: Coordinates | null) {
  if (!userLocation) return null;
  return rooms.reduce<{ room: Room; distance: number } | null>((nearest, room) => {
    const distance = distanceForRoom(room, userLocation);
    if (distance === null) return nearest;
    if (!nearest || distance < nearest.distance) return { room, distance };
    return nearest;
  }, null)?.room ?? null;
}

function currentAreaLabel({
  rooms,
  areaFilter,
  areaGroups,
  userLocation,
  locationBusy,
  locationError,
  language,
  copy,
}: {
  rooms: Room[];
  areaFilter: AreaFilter;
  areaGroups: AreaGroup[];
  userLocation: Coordinates | null;
  locationBusy: boolean;
  locationError: string | null;
  language: AppLanguage;
  copy: AppCopy;
}) {
  if (areaFilter !== 'all') return areaLabel(areaFilter, areaGroups, language);
  if (locationBusy) return copy.homeLocationDetecting;
  const nearestRoom = nearestRoomForLocation(rooms, userLocation);
  if (nearestRoom) return language === 'en' ? nearestRoom.district : nearestRoom.district_zh;
  if (locationError) return copy.homeLocationUnavailable;
  return copy.allAreas;
}

function homeGreeting(copy: AppCopy) {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return copy.homeGreetingMorning;
  if (hour >= 12 && hour < 18) return copy.homeGreetingAfternoon;
  return copy.homeGreetingEvening;
}

function homeHeroHeadline(copy: AppCopy, index: number) {
  return copy.homeHeroHeadlines[index % copy.homeHeroHeadlines.length] ?? [copy.homeHeroTitle, copy.homeHeroSubtitle];
}

function homeDisplayName(user: AppUser | null, guestMode: boolean, copy: AppCopy) {
  if (guestMode || !user) return copy.guestModeValue;
  return user.display_name?.trim() || user.email?.split('@')[0] || 'EasyStudy';
}

function distanceKm(from: Coordinates, to: Coordinates) {
  const earthRadiusKm = 6371;
  const toRadians = (value: number) => (value * Math.PI) / 180;
  const latDelta = toRadians(to.latitude - from.latitude);
  const lonDelta = toRadians(to.longitude - from.longitude);
  const fromLat = toRadians(from.latitude);
  const toLat = toRadians(to.latitude);
  const haversine =
    Math.sin(latDelta / 2) ** 2 +
    Math.cos(fromLat) * Math.cos(toLat) * Math.sin(lonDelta / 2) ** 2;
  return earthRadiusKm * 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
}

function distanceForRoom(room: Room, userLocation: Coordinates | null) {
  const roomLocation = coordinatesForRoom(room);
  if (!roomLocation || !userLocation) return null;
  return distanceKm(userLocation, roomLocation);
}

function formatDistance(value: number | null, language: AppLanguage) {
  if (value === null) return null;
  if (value < 1) return language === 'en' ? `${Math.round(value * 1000)} m away` : `距離 ${Math.round(value * 1000)} m`;
  const rounded = value < 10 ? value.toFixed(1) : Math.round(value).toString();
  return language === 'en' ? `${rounded} km away` : `距離 ${rounded} km`;
}

function favoritePriority(a: Room, b: Room) {
  return Number(b.is_favorite) - Number(a.is_favorite);
}

function compareRoomName(a: Room, b: Room) {
  return a.name_zh.localeCompare(b.name_zh, 'zh-Hant');
}

function sortRooms(rooms: Room[], mode: SortMode, userLocation: Coordinates | null) {
  const indexed = rooms.map((room, index) => ({ room, index }));
  if (mode === 'default' || (mode === 'nearest' && !userLocation)) {
    return indexed
      .sort((a, b) => favoritePriority(a.room, b.room) || a.index - b.index)
      .map((item) => item.room);
  }
  const sorted = indexed.map((item) => item.room);
  if (mode === 'nearest') {
    sorted.sort((a, b) => {
      const aDistance = distanceForRoom(a, userLocation);
      const bDistance = distanceForRoom(b, userLocation);
      if (aDistance === null && bDistance === null) return favoritePriority(a, b) || compareRoomName(a, b);
      if (aDistance === null) return 1;
      if (bDistance === null) return -1;
      return aDistance - bDistance || favoritePriority(a, b) || compareRoomName(a, b);
    });
    return sorted;
  }
  sorted.sort((a, b) => {
    const aCount = a.summary.app_occupied_count;
    const bCount = b.summary.app_occupied_count;
    const countDiff = mode === 'least' ? aCount - bCount : bCount - aCount;
    return countDiff || favoritePriority(a, b) || compareRoomName(a, b);
  });
  return sorted;
}

function userFromDemoSeedStudent(student: DemoSeedResponse['queue_student'] | undefined): AppUser {
  if (!student) {
    throw new Error('Demo seed did not return a queue student.');
  }
  return student;
}

export default function App() {
  const colorScheme = useColorScheme();
  const [themePreference, setThemePreference] = useState<ThemePreference>('system');
  const [language, setLanguage] = useState<AppLanguage>('zh-Hant');
  const theme = useMemo(() => {
    const resolved =
      themePreference === 'system'
        ? colorScheme === 'dark'
          ? 'dark'
          : 'light'
        : themePreference;
    return getTheme(resolved === 'dark' ? 'night' : 'light');
  }, [colorScheme, themePreference]);
  const design = useMemo(() => createThemeRuntime(theme, language), [language, theme]);
  const i18n = useMemo(() => ({ language, copy: APP_COPY[language] }), [language]);
  const { copy } = i18n;
  const { colors, screenGradient, styles } = design;
  const [authReady, setAuthReady] = useState(false);
  const [currentUser, setCurrentUser] = useState<AppUser | null>(null);
  const currentUserRef = useRef<AppUser | null>(null);
  const [guestMode, setGuestMode] = useState(false);
  const [avatarUri, setAvatarUri] = useState<string | null>(null);
  const [avatarDraftUri, setAvatarDraftUri] = useState<string | null>(null);
  const [avatarDraftSize, setAvatarDraftSize] = useState<ImageSize | null>(null);
  const [avatarCrop, setAvatarCrop] = useState<AvatarCropState>(DEFAULT_AVATAR_CROP);
  const [tab, setTab] = useState<MainTab>('home');
  const [headerMenuCloseSignal, setHeaderMenuCloseSignal] = useState(0);
  const [roomMode, setRoomMode] = useState<RoomMode>('register');
  const [rooms, setRooms] = useState<Room[]>([]);
  const [roomCoverOverrides, setRoomCoverOverrides] = useState<Record<string, ImageSourcePropType>>({});
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [areaFilter, setAreaFilter] = useState<AreaFilter>('all');
  const [areaFilterManual, setAreaFilterManual] = useState(false);
  const [areaDropdownOpen, setAreaDropdownOpen] = useState(false);
  const [sortMode, setSortMode] = useState<SortMode>('default');
  const [userLocation, setUserLocation] = useState<Coordinates | null>(null);
  const [locationBusy, setLocationBusy] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [locationPrompted, setLocationPrompted] = useState(false);
  const [seatMap, setSeatMap] = useState<SeatChoice[]>([]);
  const [selectedSeat, setSelectedSeat] = useState<number | null>(null);
  const [seatPhotoUri, setSeatPhotoUri] = useState<string | null>(null);
  const [seatPhotoBase64, setSeatPhotoBase64] = useState<string | null>(null);
  const [seatPhotoMimeType, setSeatPhotoMimeType] = useState<string | null>(null);
  const [studentCardUri, setStudentCardUri] = useState<string | null>(null);
  const [studentCardBase64, setStudentCardBase64] = useState<string | null>(null);
  const [studentCardMimeType, setStudentCardMimeType] = useState<string | null>(null);
  const [reportDraft, setReportDraft] = useState<ReportDraft | null>(null);
  const [reportReason, setReportReason] = useState('');
  const [reportEvidenceUri, setReportEvidenceUri] = useState<string | null>(null);
  const [reportEvidenceBase64, setReportEvidenceBase64] = useState<string | null>(null);
  const [reportEvidenceMimeType, setReportEvidenceMimeType] = useState<string | null>(null);
  const [releases, setReleases] = useState<ReleaseOffer[]>([]);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [adminDashboard, setAdminDashboard] = useState<AdminDashboard | null>(null);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [releaseNotificationSettings, setReleaseNotificationSettings] = useState<ReleaseNotificationSettings>(DEFAULT_RELEASE_NOTIFICATION_SETTINGS);
  const [notificationPermissionState, setNotificationPermissionState] = useState<NotificationPermissionState>(IS_WEB ? 'web' : 'unknown');
  const [releaseMinutes, setReleaseMinutes] = useState(IS_SCRIPTED_DEMO_ROUTE ? '5' : '10');
  const [appealReason, setAppealReason] = useState('');
  const [focusMode, setFocusMode] = useState<FocusMode>('focus');
  const [focusRemainingSeconds, setFocusRemainingSeconds] = useState(FOCUS_SECONDS);
  const [focusRunning, setFocusRunning] = useState(false);
  const [completedFocusSessions, setCompletedFocusSessions] = useState(0);
  const [focusSound, setFocusSound] = useState<FocusSound>('silent');
  const [focusSoundError, setFocusSoundError] = useState<string | null>(null);
  const focusAudioSource = useMemo(() => focusSoundSource(focusSound), [focusSound]);
  const focusAudioPlayer = useAudioPlayer(focusAudioSource, { updateInterval: 500 });
  const focusAudioStatus = useAudioPlayerStatus(focusAudioPlayer);
  const [onboardingGuideActive, setOnboardingGuideActive] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [studentVerificationDialog, setStudentVerificationDialog] = useState<StudentVerificationDialogState | null>(null);
  const scheduledReleaseNotificationIds = useRef<string[]>([]);
  const knownNotificationIds = useRef<Set<string>>(new Set());
  const localNotificationsPrimed = useRef(false);

  useEffect(() => {
    currentUserRef.current = currentUser;
  }, [currentUser]);
  useEffect(() => {
    knownNotificationIds.current = new Set();
    localNotificationsPrimed.current = false;
  }, [currentUser?.user_id]);

  useEffect(() => {
    let cancelled = false;
    async function maybeOpenOnboardingGuide() {
      if (!authReady || guestMode || !currentUser?.user_id) {
        setOnboardingGuideActive(false);
        return;
      }
      const seen = await AsyncStorage.getItem(onboardingGuideStorageKey(currentUser.user_id));
      if (!seen && !cancelled) {
        setOnboardingGuideActive(true);
        setTab('guide');
      }
    }
    maybeOpenOnboardingGuide().catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [authReady, currentUser?.user_id, guestMode]);
  const resolveRoomCover = useCallback<RoomCoverResolver>(
    (room) => roomCoverSource(room, roomCoverOverrides),
    [roomCoverOverrides],
  );

  useEffect(() => {
    async function restorePreferences() {
      const [savedTheme, savedLanguage] = await Promise.all([
        AsyncStorage.getItem(THEME_STORAGE_KEY),
        AsyncStorage.getItem(LANGUAGE_STORAGE_KEY),
      ]);
      if (savedTheme === 'system' || savedTheme === 'light' || savedTheme === 'dark') {
        setThemePreference(savedTheme);
      }
      if (savedLanguage === 'zh-Hant' || savedLanguage === 'en') {
        setLanguage(savedLanguage);
      }
    }
    restorePreferences().catch(() => undefined);
  }, []);

  useEffect(() => {
    let cancelled = false;

    const refreshRoomCovers = () => {
      loadRoomCoverOverrides()
        .then((overrides) => {
          if (!cancelled) setRoomCoverOverrides(overrides);
        })
        .catch((error) => {
          console.warn('Failed to load room image overrides', error);
        });
    };

    refreshRoomCovers();
    const interval = setInterval(refreshRoomCovers, ROOM_IMAGE_REFRESH_MS);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function restoreAvatar() {
      if (!currentUser) {
        setAvatarUri(null);
        setAvatarDraftUri(null);
        return;
      }
      const storageKey = avatarStorageKey(currentUser.user_id);
      const savedAvatar = await AsyncStorage.getItem(storageKey);
      if (isTemporaryAvatarUri(savedAvatar)) {
        await AsyncStorage.removeItem(storageKey);
        if (!cancelled) {
          setAvatarUri(null);
          setAvatarDraftUri(null);
        }
        return;
      }
      if (!cancelled) {
        setAvatarUri(savedAvatar);
        setAvatarDraftUri(null);
      }
    }

    restoreAvatar().catch(() => {
      if (!cancelled) setAvatarUri(null);
    });
    return () => {
      cancelled = true;
    };
  }, [currentUser?.user_id]);

  useEffect(() => {
    let cancelled = false;

    async function restoreReleaseNotificationSettings() {
      if (!currentUser) {
        setReleaseNotificationSettings(DEFAULT_RELEASE_NOTIFICATION_SETTINGS);
        return;
      }

      const storageKey = releaseNotificationStorageKey(currentUser.user_id);
      const localSettings = await AsyncStorage.getItem(storageKey);
      if (localSettings && !cancelled) {
        try {
          setReleaseNotificationSettings(normalizeReleaseNotificationSettings(JSON.parse(localSettings)));
        } catch {
          setReleaseNotificationSettings(normalizeReleaseNotificationSettings(currentUser.release_notifications));
        }
      } else if (!cancelled) {
        setReleaseNotificationSettings(normalizeReleaseNotificationSettings(currentUser.release_notifications));
      }

      try {
        const response = await api.getNotificationSettings(currentUser.user_id);
        const nextSettings = normalizeReleaseNotificationSettings(response.release_notifications);
        if (!cancelled) {
          setReleaseNotificationSettings(nextSettings);
          await AsyncStorage.setItem(storageKey, JSON.stringify(nextSettings));
        }
      } catch {
        // Keep local settings if the VPS is temporarily unavailable.
      }
    }

    restoreReleaseNotificationSettings();
    return () => {
      cancelled = true;
    };
  }, [currentUser?.user_id]);

  useEffect(() => {
    setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: false,
      interruptionMode: 'mixWithOthers',
    }).catch(() => undefined);
  }, []);

  useEffect(() => {
    if (tab !== 'focus' && focusSound !== 'silent') {
      setFocusSound('silent');
    }
  }, [focusSound, tab]);

  useEffect(() => {
    let cancelled = false;

    async function applyFocusSound() {
      setFocusSoundError(null);
      try {
        focusAudioPlayer.loop = focusSound !== 'silent';
        focusAudioPlayer.volume = focusSoundVolume(focusSound);

        if (focusSound === 'silent') {
          focusAudioPlayer.pause();
          await focusAudioPlayer.seekTo(0).catch(() => undefined);
          return;
        }

        focusAudioPlayer.play();
      } catch {
        if (!cancelled) {
          setFocusSoundError(copy.soundError);
        }
      }
    }

    applyFocusSound();

    return () => {
      cancelled = true;
      try {
        focusAudioPlayer.pause();
      } catch {
        // Player may already be released during hot reload or tab changes.
      }
    };
  }, [copy.soundError, focusAudioPlayer, focusSound]);

  useEffect(() => {
    if (!focusRunning) return undefined;
    const timer = setInterval(() => {
      setFocusRemainingSeconds((seconds) => {
        if (seconds > 1) return seconds - 1;
        setFocusRunning(false);
        if (focusMode === 'focus') {
          setCompletedFocusSessions((count) => count + 1);
          setFocusMode('break');
          setMessage(copy.focusDone);
          return BREAK_SECONDS;
        }
        setFocusMode('focus');
        return FOCUS_SECONDS;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [copy.focusDone, focusMode, focusRunning]);

  const selectedRoom = useMemo(
    () => rooms.find((room) => room.room_id === selectedRoomId) ?? rooms[0] ?? null,
    [rooms, selectedRoomId],
  );

  const areaGroups = useMemo(() => buildAreaGroups(rooms), [rooms]);
  const favoriteRooms = useMemo(
    () => rooms
      .filter((room) => room.is_favorite)
      .sort((a, b) => {
        const occupancyDiff = OCCUPANCY_LEVEL_PRIORITY[a.summary.app_occupancy_level] - OCCUPANCY_LEVEL_PRIORITY[b.summary.app_occupancy_level];
        return occupancyDiff || b.summary.release_count - a.summary.release_count || compareRoomName(a, b);
      }),
    [rooms],
  );
  const favoriteRoomIds = useMemo(() => new Set(favoriteRooms.map((room) => room.room_id)), [favoriteRooms]);
  const favoriteReleases = useMemo(
    () => releases.filter((release) => favoriteRoomIds.has(release.room_id)),
    [favoriteRoomIds, releases],
  );
  const nearestLocatedRoom = useMemo(() => nearestRoomForLocation(rooms, userLocation), [rooms, userLocation]);
  const effectiveAreaFilter: AreaFilter = !areaFilterManual && areaFilter === 'all' && nearestLocatedRoom
    ? `district:${nearestLocatedRoom.district}` as AreaFilter
    : areaFilter;
  const filteredRooms = useMemo(
    () => sortRooms(rooms.filter((room) => matchesRoom(room, search) && matchesArea(room, effectiveAreaFilter)), sortMode, userLocation),
    [effectiveAreaFilter, rooms, search, sortMode, userLocation],
  );

  const setUserAndPersist = useCallback(async (user: AppUser | null) => {
    if (user) {
      await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
    } else {
      await AsyncStorage.removeItem(AUTH_STORAGE_KEY);
    }
    setCurrentUser(user);
  }, []);

  const loadRooms = useCallback(async (userId?: string) => {
    const nextRooms = await api.getRooms({ userId });
    setRooms(nextRooms);
    setSelectedRoomId((current) => current ?? nextRooms[0]?.room_id ?? null);
  }, []);

  const refreshUserData = useCallback(
    async (user = currentUser) => {
      if (!user) {
        await loadRooms(undefined);
        return;
      }
      const [nextRooms, nextReleases, nextProfile, nextNotifications] = await Promise.all([
        api.getRooms({ userId: user.user_id }),
        api.getReleases({ userId: user.user_id }),
        api.getProfile(user.user_id),
        api.getNotifications(user.user_id),
      ]);
      setRooms(nextRooms);
      setReleases(nextReleases);
      setProfile(nextProfile);
      setNotifications(nextNotifications.items);
      setUnreadCount(nextNotifications.unread_count);
      setCurrentUser(nextProfile.user);
      const nextSettings = normalizeReleaseNotificationSettings(nextProfile.user.release_notifications);
      setReleaseNotificationSettings(nextSettings);
      await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextProfile.user));
      await AsyncStorage.setItem(releaseNotificationStorageKey(nextProfile.user.user_id), JSON.stringify(nextSettings));
      setSelectedRoomId((current) => current ?? nextRooms[0]?.room_id ?? null);
    },
    [currentUser, loadRooms],
  );

  const loadAdminDashboard = useCallback(async (user = currentUser) => {
    if (!user) return;
    const dashboard = await api.getAdminDashboard(user.user_id);
    setAdminDashboard(dashboard);
  }, [currentUser]);

  const loadRoomSideData = useCallback(
    async (roomId: string, user = currentUser) => {
      if (!user) return;
      const [map, roomReleases] = await Promise.all([
        api.getSeatMap(roomId, user.user_id),
        api.getReleases({ roomId, userId: user.user_id }),
      ]);
      setSeatMap(map.seats);
      setReleases((current) => {
        const rest = current.filter((item) => item.room_id !== roomId);
        return [...rest, ...roomReleases].sort((a, b) => a.expected_release_at.localeCompare(b.expected_release_at));
      });
    },
    [currentUser],
  );
  const refreshUserDataRef = useRef(refreshUserData);
  const loadRoomSideDataRef = useRef(loadRoomSideData);

  useEffect(() => {
    refreshUserDataRef.current = refreshUserData;
    loadRoomSideDataRef.current = loadRoomSideData;
  }, [loadRoomSideData, refreshUserData]);

  const requestReleaseNotificationPermission = useCallback(async () => {
    if (IS_WEB) {
      setNotificationPermissionState('web');
      return 'web' as NotificationPermissionState;
    }
    try {
      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync(RELEASE_NOTIFICATION_CHANNEL_ID, {
          name: 'Seat releases',
          importance: Notifications.AndroidImportance.HIGH,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#8FD7FF',
        });
        await Notifications.setNotificationChannelAsync(CHAT_NOTIFICATION_CHANNEL_ID, {
          name: 'Handover chat',
          importance: Notifications.AndroidImportance.HIGH,
          vibrationPattern: [0, 200, 120, 200],
          lightColor: '#34D399',
        });
      }
      const existing = await Notifications.getPermissionsAsync();
      const finalStatus = existing.status === 'granted'
        ? existing.status
        : (await Notifications.requestPermissionsAsync()).status;
      const nextState: NotificationPermissionState = finalStatus === 'granted' ? 'granted' : 'denied';
      setNotificationPermissionState(nextState);
      return nextState;
    } catch {
      setNotificationPermissionState('denied');
      return 'denied' as NotificationPermissionState;
    }
  }, []);

  useEffect(() => {
    if (!currentUser || guestMode) return;
    requestReleaseNotificationPermission().catch(() => undefined);
  }, [currentUser?.user_id, guestMode, requestReleaseNotificationPermission]);

  const refreshNotificationsOnly = useCallback(
    async (user = currentUser) => {
      if (!user) return;
      const response = await api.getNotifications(user.user_id);
      setNotifications(response.items);
      setUnreadCount(response.unread_count);
    },
    [currentUser],
  );

  useEffect(() => {
    const userId = currentUser?.user_id;
    if (!userId || guestMode) return undefined;
    const timer = setInterval(() => {
      const user = currentUserRef.current;
      if (!user || user.user_id !== userId) return;
      void refreshNotificationsOnly(user).catch(() => undefined);
    }, 10000);
    return () => clearInterval(timer);
  }, [currentUser?.user_id, guestMode, refreshNotificationsOnly]);

  const presentLocalNotification = useCallback(
    async (item: NotificationItem) => {
      const body = formatNotificationBody(item.body, language);
      if (IS_WEB) {
        const BrowserNotification = browserNotificationConstructor();
        if (!BrowserNotification) return;
        let permission = BrowserNotification.permission;
        if (permission === 'default' && BrowserNotification.requestPermission) {
          permission = await BrowserNotification.requestPermission();
        }
        if (permission === 'granted') {
          new BrowserNotification(item.title || copy.notificationsTitle, {
            body,
            tag: item.notification_id,
            silent: false,
          });
        }
        return;
      }

      const permission = notificationPermissionState === 'unknown'
        ? await requestReleaseNotificationPermission()
        : notificationPermissionState;
      if (permission !== 'granted') return;
      await Notifications.scheduleNotificationAsync({
        content: {
          title: item.title || copy.notificationsTitle,
          body,
          data: {
            notification_id: item.notification_id,
            release_id: item.release_id ?? '',
            handover_id: item.handover_id ?? '',
            type: item.type,
          },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: 1,
          channelId: CHAT_NOTIFICATION_CHANNEL_ID,
        },
      });
    },
    [copy.notificationsTitle, language, notificationPermissionState, requestReleaseNotificationPermission],
  );

  useEffect(() => {
    if (!currentUser || guestMode) {
      knownNotificationIds.current = new Set();
      localNotificationsPrimed.current = false;
      return;
    }

    if (!localNotificationsPrimed.current) {
      knownNotificationIds.current = new Set(notifications.map((item) => item.notification_id));
      localNotificationsPrimed.current = true;
      return;
    }

    for (const item of [...notifications].reverse()) {
      if (knownNotificationIds.current.has(item.notification_id)) continue;
      knownNotificationIds.current.add(item.notification_id);
      if (shouldShowLocalNotification(item)) {
        void presentLocalNotification(item).catch(() => undefined);
      }
    }
  }, [currentUser?.user_id, guestMode, notifications, presentLocalNotification]);

  const requestUserLocation = useCallback(async () => {
    if (userLocation) return true;

    setLocationBusy(true);
    setLocationError(null);
    try {
      const servicesEnabled = await Location.hasServicesEnabledAsync();
      if (!servicesEnabled) {
        setLocationError(copy.locationUnavailable);
        return false;
      }

      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== 'granted') {
        setLocationError(copy.locationDenied);
        return false;
      }

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      setUserLocation({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      });
      return true;
    } catch {
      setLocationError(copy.locationUnavailable);
      return false;
    } finally {
      setLocationBusy(false);
    }
  }, [copy.locationDenied, copy.locationUnavailable, userLocation]);

  const selectSortMode = useCallback(
    async (mode: SortMode) => {
      if (mode !== 'nearest') {
        setLocationError(null);
        setSortMode(mode);
        return;
      }

      setSortMode('nearest');
      await requestUserLocation();
    },
    [requestUserLocation],
  );

  useEffect(() => {
    async function restore() {
      let raw: string | null = null;
      try {
        raw = await AsyncStorage.getItem(AUTH_STORAGE_KEY);
        if (raw) {
          const saved = JSON.parse(raw) as AppUser;
          setCurrentUser(saved);
          await refreshUserData(saved);
        } else if (IS_WEB) {
          try {
            const response = await api.loginWithAulamaSession();
            setGuestMode(false);
            setCurrentUser(response.user);
            await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(response.user));
            await refreshUserData(response.user);
          } catch {
            await loadRooms(undefined);
          }
        } else {
          await loadRooms(undefined);
        }
      } catch (err) {
        await AsyncStorage.removeItem(AUTH_STORAGE_KEY);
        setCurrentUser(null);
        setGuestMode(false);
        await loadRooms(undefined);
        setError(raw ? '登入狀態已失效，請重新登入。' : err instanceof Error ? err.message : '載入失敗');
      } finally {
        setAuthReady(true);
      }
    }
    restore();
  }, []);

  useEffect(() => {
    if (!authReady || locationPrompted || (!currentUser && !guestMode)) return;
    setLocationPrompted(true);
    void requestUserLocation();
  }, [authReady, currentUser, guestMode, locationPrompted, requestUserLocation]);

  useEffect(() => {
    if (selectedRoom && currentUser && tab === 'room') {
      loadRoomSideData(selectedRoom.room_id);
    }
  }, [currentUser, loadRoomSideData, selectedRoom, tab]);

  useEffect(() => {
    const userId = currentUser?.user_id;
    const roomId = selectedRoom?.room_id;
    if (!userId || guestMode || (tab !== 'releases' && tab !== 'room')) return undefined;
    const refreshVisibleReleases = () => {
      const user = currentUserRef.current;
      if (!user || user.user_id !== userId) return;
      if (tab === 'room' && roomId) {
        void loadRoomSideDataRef.current(roomId, user).catch(() => undefined);
        return;
      }
      void refreshUserDataRef.current(user).catch(() => undefined);
    };
    refreshVisibleReleases();
    const timer = setInterval(refreshVisibleReleases, 15000);
    return () => clearInterval(timer);
  }, [currentUser?.user_id, guestMode, selectedRoom?.room_id, tab]);

  useEffect(() => {
    if (guestMode && tab !== 'home') {
      setTab('home');
    }
  }, [guestMode, tab]);

  const cancelScheduledReleaseNotifications = useCallback(async () => {
    if (IS_WEB) return;
    const scheduledIds = scheduledReleaseNotificationIds.current;
    scheduledReleaseNotificationIds.current = [];
    await Promise.all(scheduledIds.map((id) => Notifications.cancelScheduledNotificationAsync(id).catch(() => undefined)));
  }, []);

  const syncScheduledReleaseNotifications = useCallback(async () => {
    if (IS_WEB || !currentUser || guestMode) {
      await cancelScheduledReleaseNotifications();
      return;
    }

    const settings = normalizeReleaseNotificationSettings(releaseNotificationSettings);
    if (!settings.enabled || favoriteReleases.length === 0) {
      await cancelScheduledReleaseNotifications();
      return;
    }

    const permission = notificationPermissionState === 'unknown'
      ? await requestReleaseNotificationPermission()
      : notificationPermissionState;
    if (permission !== 'granted') {
      await cancelScheduledReleaseNotifications();
      return;
    }

    await cancelScheduledReleaseNotifications();
    const nextScheduledIds: string[] = [];
    for (const release of favoriteReleases.slice(0, 12)) {
      const fireDate = releaseNotificationFireDate(release, currentUser, settings);
      if (!fireDate) continue;
      const roomName = language === 'en' ? release.room_name : release.room_name_zh;
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: copy.releaseNotifyTitle,
          body: `${roomName} · ${formatTime(release.expected_release_at, language)} · ${peopleCountLabel(release.queue_count, language, copy)}`,
          data: {
            release_id: release.release_id,
            room_id: release.room_id,
          },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: fireDate,
          channelId: RELEASE_NOTIFICATION_CHANNEL_ID,
        },
      });
      nextScheduledIds.push(notificationId);
    }
    scheduledReleaseNotificationIds.current = nextScheduledIds;
  }, [
    cancelScheduledReleaseNotifications,
    copy,
    currentUser,
    favoriteReleases,
    guestMode,
    language,
    notificationPermissionState,
    releaseNotificationSettings,
    requestReleaseNotificationPermission,
  ]);

  useEffect(() => {
    syncScheduledReleaseNotifications().catch(() => undefined);
  }, [syncScheduledReleaseNotifications]);

  async function run(action: string, fn: () => Promise<void>) {
    setBusy(action);
    setError(null);
    setMessage(null);
    try {
      await fn();
    } catch (err) {
      setError(err instanceof Error ? err.message : '操作失敗');
    } finally {
      setBusy(null);
    }
  }

  function requireUser() {
    if (!currentUser) {
      throw new Error('請先登入。');
    }
    if (currentUser.status === 'blocked') {
      throw new Error('帳號已被封鎖，請先提交申訴。');
    }
    return currentUser;
  }

  async function updateReleaseNotificationSettings(nextSettings: ReleaseNotificationSettings) {
    const user = requireUser();
    const normalized = normalizeReleaseNotificationSettings(nextSettings);
    await run('notification-settings', async () => {
      const response = await api.updateNotificationSettings(user.user_id, normalized);
      const savedSettings = normalizeReleaseNotificationSettings(response.release_notifications);
      setReleaseNotificationSettings(savedSettings);
      setCurrentUser(response.user);
      await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(response.user));
      await AsyncStorage.setItem(releaseNotificationStorageKey(user.user_id), JSON.stringify(savedSettings));
      setMessage(copy.releaseNotifySaved);
    });
  }

  async function enterGuestMode() {
    setGuestMode(true);
    setCurrentUser(null);
    setTab('home');
    await loadRooms(undefined);
  }

  async function logout() {
    if (IS_WEB) {
      await fetch(`${AULAMA_ORIGIN}/hermes-auth/logout`, {
        method: 'POST',
        credentials: 'include',
      }).catch(() => undefined);
    }
    await signOutFirebaseAuth();
    setGuestMode(false);
    setProfile(null);
    setReleases([]);
    setNotifications([]);
    setUnreadCount(0);
    setAdminDashboard(null);
    setAvatarDraftUri(null);
    setStudentVerificationDialog(null);
    setTab('home');
    await setUserAndPersist(null);
    await loadRooms(undefined);
  }

  async function selectThemePreference(nextPreference: ThemePreference) {
    setThemePreference(nextPreference);
    await AsyncStorage.setItem(THEME_STORAGE_KEY, nextPreference);
  }

  async function toggleThemePreference() {
    await selectThemePreference(theme.dark ? 'light' : 'dark');
  }

  async function selectLanguage(nextLanguage: AppLanguage) {
    setLanguage(nextLanguage);
    await AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, nextLanguage);
  }

  function selectFocusMode(nextMode: FocusMode) {
    setFocusRunning(false);
    setFocusMode(nextMode);
    setFocusRemainingSeconds(nextMode === 'focus' ? FOCUS_SECONDS : BREAK_SECONDS);
  }

  function toggleFocusRunning() {
    setFocusRunning((running) => !running);
  }

  function resetFocusTimer() {
    setFocusRunning(false);
    setFocusMode('focus');
    setFocusRemainingSeconds(FOCUS_SECONDS);
  }

  function launchAulamaChat() {
    openAulamaChatUrl();
  }

  function selectMainTab(nextTab: MainTab) {
    setHeaderMenuCloseSignal((value) => value + 1);
    setTab(nextTab);
    if (currentUser && !guestMode && (nextTab === 'releases' || nextTab === 'room')) {
      void refreshUserData(currentUser).catch(() => undefined);
    }
  }

  function openAdminPanel() {
    if (!canAccessAdmin(currentUser)) {
      setError(copy.adminNotAllowed);
      return;
    }
    setHeaderMenuCloseSignal((value) => value + 1);
    setTab('admin');
    void run('admin-dashboard', async () => {
      await loadAdminDashboard(currentUser);
    });
  }

  async function selectRoom(room: Room, mode: RoomMode = 'register') {
    if (guestMode) {
      setMessage('訪客模式只可查看各自修室佔用情況；登入後可登記座位和輪候。');
      return;
    }
    setSelectedRoomId(room.room_id);
    setTab('room');
    setRoomMode(mode);
    setSelectedSeat(null);
    setSeatPhotoUri(null);
    setSeatPhotoBase64(null);
    setSeatPhotoMimeType(null);
    if (currentUser) {
      await loadRoomSideData(room.room_id, currentUser);
    }
  }

  async function startRoomFlow(mode: RoomMode) {
    if (guestMode || !currentUser) {
      setMessage(copy.readonlyGuest);
      return;
    }

    const room = selectedRoom ?? rooms[0];
    if (!room) {
      setMessage(copy.noRooms);
      return;
    }

    setSelectedRoomId(room.room_id);
    setRoomMode(mode);
    setTab('room');
    setSelectedSeat(null);
    setSeatPhotoUri(null);
    setSeatPhotoBase64(null);
    setSeatPhotoMimeType(null);
    await loadRoomSideData(room.room_id, currentUser);
  }

  function browseQuietRooms() {
    setSortMode('least');
    setTab('home');
  }

  async function openCurrentSeatRoom() {
    if (!currentUser) return;
    const roomId = profile?.active_session?.room_id ?? selectedRoom?.room_id;
    if (!roomId) return;
    setSelectedRoomId(roomId);
    setRoomMode('register');
    setTab('room');
    setSelectedSeat(profile?.active_session?.seat_number ?? null);
    await loadRoomSideData(roomId, currentUser);
  }

  async function pickVerificationImage(kind: 'seat' | 'student' | 'report', source: 'camera' | 'library') {
    await run(`${source === 'camera' ? 'capture' : 'pick'}-${kind}`, async () => {
      const permission = source === 'camera'
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        throw new Error(source === 'camera' ? copy.cameraPermissionError : '需要相簿權限才可上傳驗證相片。');
      }
      const pickerOptions: ImagePicker.ImagePickerOptions = {
        mediaTypes: ['images'],
        quality: 0.55,
        base64: true,
      };
      const result = source === 'camera'
        ? await ImagePicker.launchCameraAsync(pickerOptions)
        : await ImagePicker.launchImageLibraryAsync(pickerOptions);
      if (result.canceled) return;
      const asset = result.assets[0];
      if (!asset?.uri) return;
      if (kind === 'seat') {
        setSeatPhotoUri(asset.uri);
        setSeatPhotoBase64(asset.base64 ?? null);
        setSeatPhotoMimeType(asset.mimeType ?? 'image/jpeg');
      } else if (kind === 'student') {
        setStudentCardUri(asset.uri);
        setStudentCardBase64(asset.base64 ?? null);
        setStudentCardMimeType(asset.mimeType ?? 'image/jpeg');
      } else {
        setReportEvidenceUri(asset.uri);
        setReportEvidenceBase64(asset.base64 ?? null);
        setReportEvidenceMimeType(asset.mimeType ?? 'image/jpeg');
      }
    });
  }

  async function pickProfileAvatar() {
    await run('pick-avatar', async () => {
      requireUser();
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        throw new Error(copy.avatarPermissionError);
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        allowsEditing: false,
        mediaTypes: ['images'],
        quality: 0.85,
      });
      if (result.canceled || !result.assets?.[0]?.uri) return;
      const asset = result.assets[0];
      const uri = asset.uri;
      setAvatarDraftUri(uri);
      setAvatarCrop(DEFAULT_AVATAR_CROP);
      if (asset.width && asset.height) {
        setAvatarDraftSize({ width: asset.width, height: asset.height });
      } else {
        setAvatarDraftSize(null);
        Image.getSize(
          uri,
          (width, height) => setAvatarDraftSize({ width, height }),
          () => setAvatarDraftSize(null),
        );
      }
      setMessage(copy.avatarReadyToSave);
    });
  }

  async function saveProfileAvatar() {
    await run('save-avatar', async () => {
      const user = requireUser();
      if (!avatarDraftUri) return;
      let nextUri = avatarDraftUri;
      if (avatarDraftSize) {
        const result = await ImageManipulator.manipulateAsync(
          avatarDraftUri,
          [
            { crop: avatarCropRect(avatarCrop, avatarDraftSize) },
            { resize: { width: AVATAR_OUTPUT_SIZE, height: AVATAR_OUTPUT_SIZE } },
          ],
          { base64: true, compress: 0.9, format: ImageManipulator.SaveFormat.JPEG },
        );
        nextUri = result.base64 ? `data:image/jpeg;base64,${result.base64}` : await dataUriFromBlobUri(result.uri);
      } else {
        nextUri = await dataUriFromBlobUri(avatarDraftUri);
      }
      await AsyncStorage.setItem(avatarStorageKey(user.user_id), nextUri);
      setAvatarUri(nextUri);
      setAvatarDraftUri(null);
      setAvatarDraftSize(null);
      setAvatarCrop(DEFAULT_AVATAR_CROP);
      setMessage(copy.avatarUpdated);
    });
  }

  async function removeProfileAvatar() {
    await run('remove-avatar', async () => {
      const user = requireUser();
      await AsyncStorage.removeItem(avatarStorageKey(user.user_id));
      setAvatarUri(null);
      setAvatarDraftUri(null);
      setAvatarDraftSize(null);
      setAvatarCrop(DEFAULT_AVATAR_CROP);
      setMessage(copy.avatarRemoved);
    });
  }

  function cancelProfileAvatarDraft() {
    setAvatarDraftUri(null);
    setAvatarDraftSize(null);
    setAvatarCrop(DEFAULT_AVATAR_CROP);
  }

  async function toggleFavorite(room: Room) {
    await run('favorite', async () => {
      const user = requireUser();
      const wasFavorite = room.is_favorite;
      const response = room.is_favorite
        ? await api.removeFavorite(user.user_id, room.room_id)
        : await api.addFavorite(user.user_id, room.room_id);
      await setUserAndPersist(response.user);
      await refreshUserData(response.user);
      setMessage(wasFavorite ? copy.favoriteRemovedMessage : copy.favoriteAddedMessage);
    });
  }

  async function markNotificationsRead() {
    if (!currentUser) return;
    const response = await api.markNotificationsRead(currentUser.user_id);
    setNotifications(response.items);
    setUnreadCount(response.unread_count);
  }

  async function openNotificationsFromHeader() {
    if (!currentUser) return;
    setTab('notifications');
    await markNotificationsRead();
  }

  async function closeGuideScreen() {
    if (currentUser?.user_id) {
      await AsyncStorage.setItem(onboardingGuideStorageKey(currentUser.user_id), '1');
    }
    setOnboardingGuideActive(false);
    setTab('home');
  }

  async function registerSeat() {
    await run('registerSeat', async () => {
      const user = requireUser();
      if (!selectedRoom || !selectedSeat) throw new Error('請先選擇自修室和座位。');
      if (!IS_SCRIPTED_DEMO_ROUTE && !roomIsOpen(selectedRoom)) throw new Error(openingStatusDetail(selectedRoom.opening_status, language, copy));
      if (!user.is_student_verified && !seatPhotoUri) {
        throw new Error('普通用戶請先上傳座位相片作驗證。');
      }
      const localVerification = !user.is_student_verified && seatPhotoUri
        ? await verifyImageLocally({ imageUri: seatPhotoUri, kind: 'seat' })
        : null;
      if (localVerification?.status === 'needs_retake') {
        throw new Error(`本地 AI 驗證未通過：${localVerification.reason}`);
      }
      const response = await api.createSeatSession({
        user_id: user.user_id,
        room_id: selectedRoom.room_id,
        seat_number: selectedSeat,
        photo_hint: user.is_student_verified
          ? undefined
          : localVerification?.status === 'verified'
            ? 'on-device verified study room desk chair seat photo'
            : `uploaded study room desk chair seat photo ${seatPhotoUri}`,
        local_verification: localVerification ?? undefined,
        image_base64: !user.is_student_verified ? seatPhotoBase64 ?? undefined : undefined,
        image_mime_type: !user.is_student_verified ? seatPhotoMimeType ?? undefined : undefined,
        demo: IS_SCRIPTED_DEMO_ROUTE,
      });
      setSeatPhotoUri(null);
      setSeatPhotoBase64(null);
      setSeatPhotoMimeType(null);
      setMessage(
        response.session.verification_status === 'waived'
          ? '學生驗證用戶已豁免座位相片驗證，座位已登記。'
          : localVerification?.status === 'verified'
            ? '座位已完成手機本地 AI 驗證並登記。'
          : '座位已通過相片驗證並登記。',
      );
      await refreshUserData(user);
      await loadRoomSideData(selectedRoom.room_id, user);
    });
  }

  async function releaseMySeat() {
    await run('releaseSeat', async () => {
      const user = requireUser();
      const session = profile?.active_session;
      if (!session) throw new Error('目前未有登記座位。');
      const minimumMinutes = IS_SCRIPTED_DEMO_ROUTE ? DEMO_MIN_RELEASE_MINUTES : MIN_RELEASE_MINUTES;
      const activeRoom = rooms.find((room) => room.room_id === session.room_id) ?? null;
      const maxMinutes = IS_SCRIPTED_DEMO_ROUTE ? MAX_RELEASE_MINUTES : releaseMinutesLimitForRoom(activeRoom);
      if (maxMinutes < minimumMinutes) {
        throw new Error(copy.releaseMinutesTooLateHint);
      }
      const parsedMinutes = Number.parseInt(releaseMinutes, 10);
      const minutes = Math.max(minimumMinutes, Math.min(maxMinutes, Number.isFinite(parsedMinutes) ? parsedMinutes : minimumMinutes));
      await api.releaseSeat(session.session_id, { user_id: user.user_id, minutes_from_now: minutes, demo: IS_SCRIPTED_DEMO_ROUTE });
      setReleaseMinutes(String(minutes));
      setMessage(`已設定 ${minutes} 分鐘後釋出座位。收藏此自修室的用戶會按優先級收到通知。`);
      await refreshUserData(user);
    });
  }

  async function reportOccupancy(level: Level) {
    await run(`report-${level}`, async () => {
      const user = requireUser();
      if (!selectedRoom) throw new Error('請先選擇自修室。');
      if (!IS_SCRIPTED_DEMO_ROUTE && !roomIsOpen(selectedRoom)) throw new Error(openingStatusDetail(selectedRoom.opening_status, language, copy));
      await api.reportAvailability(selectedRoom.room_id, user.user_id, level, IS_SCRIPTED_DEMO_ROUTE);
      setMessage('現場佔用率已回報。');
      await refreshUserData(user);
    });
  }

  async function queueRelease(release: ReleaseOffer) {
    await run(`queue-${release.release_id}`, async () => {
      const user = requireUser();
      if (!IS_SCRIPTED_DEMO_ROUTE && !releaseRoomIsOpen(release)) throw new Error(openingStatusDetail(release.room_open_status, language, copy));
      await api.joinReleaseQueue(release.release_id, user.user_id, IS_SCRIPTED_DEMO_ROUTE);
      setMessage('已成功接位；請準時到場，並與原用戶完成交接。');
      await refreshUserData(user);
    });
  }

  async function acceptRelease(release: ReleaseOffer) {
    await run(`accept-${release.release_id}`, async () => {
      const user = requireUser();
      if (!IS_SCRIPTED_DEMO_ROUTE && !releaseRoomIsOpen(release)) throw new Error(openingStatusDetail(release.room_open_status, language, copy));
      await api.acceptReleaseClaim(release.release_id, user.user_id, IS_SCRIPTED_DEMO_ROUTE);
      setMessage('已接受預訂，請按時到場交接。');
      await refreshUserData(user);
    });
  }

  async function cancelRelease(release: ReleaseOffer) {
    await run(`cancel-${release.release_id}`, async () => {
      const user = requireUser();
      await api.cancelReleaseQueue(release.release_id, user.user_id, IS_SCRIPTED_DEMO_ROUTE);
      setMessage('已取消接位或釋出設定。');
      await refreshUserData(user);
    });
  }

  async function confirmHandover(release: ReleaseOffer) {
    await run(`confirm-${release.release_id}`, async () => {
      const user = requireUser();
      if (!IS_SCRIPTED_DEMO_ROUTE && !releaseRoomIsOpen(release)) throw new Error(openingStatusDetail(release.room_open_status, language, copy));
      await api.confirmHandover(release.release_id, user.user_id, IS_SCRIPTED_DEMO_ROUTE);
      setMessage('交接確認已提交；雙方都確認後會完成紀錄。');
      await refreshUserData(user);
    });
  }

  async function verifyStudent() {
    await run('verifyStudent', async () => {
      const user = requireUser();
      if (!studentCardUri) throw new Error('請先上傳學生證相片。');
      setStudentVerificationDialog({
        tone: 'loading',
        title: copy.studentVerificationCheckingTitle,
        body: copy.studentVerificationCheckingBody,
      });
      try {
        const localVerification = await verifyImageLocally({ imageUri: studentCardUri, kind: 'student_card' });
        const response = await api.verifyStudent(user.user_id, {
          student_id: user.student_id,
          photo_hint: localVerification?.status === 'verified'
            ? 'on-device verified student card school id photo'
            : `uploaded student card school id photo ${studentCardUri}`,
          local_verification: localVerification ?? undefined,
          image_base64: studentCardBase64 ?? undefined,
          image_mime_type: studentCardMimeType ?? undefined,
          demo: IS_SCRIPTED_DEMO_ROUTE,
        });
        setStudentCardUri(null);
        setStudentCardBase64(null);
        setStudentCardMimeType(null);
        await setUserAndPersist(response.user);
        await refreshUserData(response.user);

        const details = response.verification.details;
        const studentName = response.user.verified_student_name || details?.student_name || '';
        const schoolName = response.user.verified_school_name || details?.school_match || details?.school_name || '';
        const source = response.user.verified_school_source || details?.school_verification_source || '';

        if (response.user.is_student_verified) {
          if (IS_SCRIPTED_DEMO_ROUTE && user.email.toLowerCase() === SCRIPTED_DEMO_OWNER_EMAIL) {
            const resetResponse = await api.resetDemoStudentVerification(user.user_id);
            if (resetResponse.user) {
              await setUserAndPersist(resetResponse.user);
              await refreshUserData(resetResponse.user);
            }
          }
          setStudentVerificationDialog({
            tone: 'success',
            title: copy.studentVerificationSuccessTitle,
            body: IS_SCRIPTED_DEMO_ROUTE && user.email.toLowerCase() === SCRIPTED_DEMO_OWNER_EMAIL
              ? `${copy.studentVerificationSuccessBody}\n\nDemo 已重置學生身份，下一步可示範普通用戶座位相片驗證。`
              : copy.studentVerificationSuccessBody,
            studentName,
            schoolName,
            source,
          });
          setMessage(copy.studentVerificationSuccessTitle);
          return;
        }

        if (IS_SCRIPTED_DEMO_ROUTE && user.email.toLowerCase() === SCRIPTED_DEMO_OWNER_EMAIL) {
          const resetResponse = await api.resetDemoStudentVerification(user.user_id);
          if (resetResponse.user) {
            await setUserAndPersist(resetResponse.user);
            await refreshUserData(resetResponse.user);
          }
        }
        setStudentVerificationDialog({
          tone: 'manual',
          title: copy.studentVerificationManualTitle,
          body: IS_SCRIPTED_DEMO_ROUTE && user.email.toLowerCase() === SCRIPTED_DEMO_OWNER_EMAIL
            ? `${copy.studentVerificationManualBody}\n\nDemo reset：你可以立即再上傳一次，示範成功驗證。`
            : copy.studentVerificationManualBody,
          studentName,
          schoolName,
          source,
        });
        setMessage(copy.studentManualReviewSubmitted);
      } catch (err) {
        setStudentVerificationDialog({
          tone: 'manual',
          title: copy.studentVerificationManualTitle,
          body: copy.studentVerificationManualBody,
        });
        throw err;
      }
    });
  }

  function reportRecord(record: HandoverRecord, targetUserId: string) {
    setReportDraft({ record, targetUserId });
    setReportReason('');
    setReportEvidenceUri(null);
    setReportEvidenceBase64(null);
    setReportEvidenceMimeType(null);
  }

  function closeReportDialog() {
    if (busy === 'submitReport' || busy === 'pick-report' || busy === 'capture-report') return;
    setReportDraft(null);
    setReportReason('');
    setReportEvidenceUri(null);
    setReportEvidenceBase64(null);
    setReportEvidenceMimeType(null);
  }

  async function submitHandoverReport() {
    if (!reportDraft) return;
    await run('submitReport', async () => {
      const user = requireUser();
      const trimmedReason = reportReason.trim();
      if (trimmedReason.length < 3) throw new Error(copy.reportReasonRequired);
      if (!reportEvidenceBase64) throw new Error(copy.reportEvidenceRequired);
      const response = await api.reportHandover(reportDraft.record.handover_id, {
        reporter_user_id: user.user_id,
        reported_user_id: reportDraft.targetUserId,
        reason: trimmedReason,
        image_base64: reportEvidenceBase64,
        image_mime_type: reportEvidenceMimeType ?? 'image/jpeg',
        demo: IS_SCRIPTED_DEMO_ROUTE,
      });
      if (response.report.score_applied || response.report.score_delta < 0) {
        setMessage(copy.reportAiAcceptedMessage);
      } else if (response.report.ai_verdict === 'unreasonable') {
        setMessage(copy.reportAiRejectedMessage);
      } else {
        setMessage(copy.reportManualReviewMessage);
      }
      setReportDraft(null);
      setReportReason('');
      setReportEvidenceUri(null);
      setReportEvidenceBase64(null);
      setReportEvidenceMimeType(null);
      await refreshUserData(user);
    });
  }

  async function submitAppeal() {
    await run('appeal', async () => {
      const user = currentUser;
      if (!user) throw new Error('請先登入。');
      if (appealReason.trim().length < 5) throw new Error('請填寫申訴原因。');
      await api.createAppeal({ user_id: user.user_id, email: user.email, reason: appealReason.trim() });
      setAppealReason('');
      setMessage('申訴已提交，管理員會透過電郵跟進。');
      await refreshUserData(user);
    });
  }

  async function refreshAdminPanel() {
    await run('admin-dashboard', async () => {
      const user = requireUser();
      await loadAdminDashboard(user);
    });
  }

  async function approveStudentReview(reviewId: string) {
    await run(`admin-approve-${reviewId}`, async () => {
      const user = requireUser();
      const dashboard = await api.approveStudentReview(reviewId, {
        admin_user_id: user.user_id,
        note: 'Approved in EasyStudy admin dashboard.',
      });
      setAdminDashboard(dashboard);
      await refreshUserData(user);
    });
  }

  async function rejectStudentReview(reviewId: string) {
    await run(`admin-reject-${reviewId}`, async () => {
      const user = requireUser();
      const dashboard = await api.rejectStudentReview(reviewId, {
        admin_user_id: user.user_id,
        note: 'Rejected in EasyStudy admin dashboard.',
      });
      setAdminDashboard(dashboard);
      await refreshUserData(user);
    });
  }

  async function removeStudentVerification(targetUserId: string) {
    await run(`admin-remove-student-${targetUserId}`, async () => {
      const user = requireUser();
      const dashboard = await api.removeStudentVerification(targetUserId, {
        admin_user_id: user.user_id,
        note: 'Student verification removed in EasyStudy admin dashboard.',
      });
      setAdminDashboard(dashboard);
      await refreshUserData(user);
    });
  }

  async function updateReportCase(reportId: string, status: AdminCaseStatus, restoreScore = false) {
    await run(`admin-report-${reportId}-${status}`, async () => {
      const user = requireUser();
      const dashboard = await api.updateReportStatus(reportId, {
        admin_user_id: user.user_id,
        status,
        restore_score: restoreScore,
        note: restoreScore ? 'Report reviewed and trust score restored.' : 'Report status updated.',
      });
      setAdminDashboard(dashboard);
      await refreshUserData(user);
    });
  }

  async function updateAppealCase(appealId: string, status: AdminCaseStatus) {
    await run(`admin-appeal-${appealId}-${status}`, async () => {
      const user = requireUser();
      const dashboard = await api.updateAppealStatus(appealId, {
        admin_user_id: user.user_id,
        status,
        note: 'Appeal status updated in EasyStudy admin dashboard.',
      });
      setAdminDashboard(dashboard);
      await refreshUserData(user);
    });
  }

  async function setDemoRobot(enabled: boolean, intensity: 'light' | 'normal' | 'busy') {
    await run('admin-demo-robot', async () => {
      const user = requireUser();
      const dashboard = await api.setDemoRobot({
        admin_user_id: user.user_id,
        enabled,
        intensity,
        seed_history: enabled,
        note: enabled ? 'Demo robot enabled in EasyStudy admin dashboard.' : 'Demo robot disabled in EasyStudy admin dashboard.',
      });
      setAdminDashboard(dashboard);
      await refreshUserData(user);
      setMessage(enabled ? copy.adminDemoRobotSeeded : copy.adminDemoRobotStopped);
    });
  }

  async function seedDemoAndLogin() {
    await run('demoSeed', async () => {
      const response = await api.seedDemoData();
      const queueStudent = userFromDemoSeedStudent(response.queue_student);
      await setUserAndPersist(queueStudent);
      setGuestMode(false);
      if (response.room?.room_id) {
        setSelectedRoomId(response.room.room_id);
      }
      setTab('releases');
      await refreshUserData(queueStudent);
      setMessage(copy.demoLoadedMessage);
    });
  }

  async function completeDemoHandoverForScreenshot() {
    await run('demoComplete', async () => {
      const response = await api.completeDemoHandover();
      await setUserAndPersist(response.queue_student);
      setGuestMode(false);
      setSelectedRoomId(response.room.room_id);
      setProfile(response.profile);
      setTab('profile');
      await refreshUserData(response.queue_student);
      setMessage(copy.demoCompletedMessage);
    });
  }

  async function resetScriptedDemoForPresentation() {
    await run('scriptedDemoReset', async () => {
      const response = await api.resetScriptedDemo();
      const activeUser = currentUser;
      if (activeUser) {
        const refreshedUser = activeUser.user_id === 'demo_seat_owner'
          ? response.users?.owner
          : activeUser.user_id === 'demo_queue_student'
            ? response.users?.student
            : null;
        if (refreshedUser) await setUserAndPersist(refreshedUser);
        await refreshUserData(refreshedUser ?? activeUser);
      }
      if (response.room_id) setSelectedRoomId(response.room_id);
      setReleaseMinutes('5');
      setMessage('Demo 已重置：1 號未驗證學生，2 號已驗證學生，沙田 60 號位狀態已清空。');
    });
  }

  async function prepareScriptedDemoScenario(mode: 'missing_seeker' | 'dishonest_owner' | 'timeout') {
    await run(`scriptedDemo-${mode}`, async () => {
      const user = requireUser();
      const response = await api.prepareDemoScenario(mode, user.user_id);
      if (response.room?.room_id) setSelectedRoomId(response.room.room_id);
      if (response.owner_profile && user.user_id === 'demo_seat_owner') setProfile(response.owner_profile);
      if (response.student_profile && user.user_id === 'demo_queue_student') setProfile(response.student_profile);
      await refreshUserData(user);
      if (mode === 'timeout') {
        setMessage('Demo timeout 已準備：10 秒後會模擬交接逾時取消。');
        setTimeout(() => {
          void run('scriptedDemo-timeout-finish', async () => {
            await api.prepareDemoScenario('timeout_finish', user.user_id);
            await refreshUserData(user);
            setMessage('Demo timeout 已完成：交接已自動取消，雙方不扣分。');
          });
        }, 10_000);
      } else if (mode === 'missing_seeker') {
        setMessage('已準備「攞位人士失蹤」情境：1 號可在個人頁舉報 2 號。');
      } else {
        setMessage('已準備「登記方詐騙」情境：2 號可在個人頁舉報 1 號。');
      }
      setTab('profile');
    });
  }

  if (!authReady) {
    return (
      <ThemeRuntimeContext.Provider value={design}>
        <I18nContext.Provider value={i18n}>
          <LinearGradient colors={screenGradient} style={styles.loading}>
            <ActivityIndicator color={colors.primary} />
            <Text style={styles.mutedText}>{copy.loading}</Text>
          </LinearGradient>
        </I18nContext.Provider>
      </ThemeRuntimeContext.Provider>
    );
  }

  if (!currentUser && !guestMode) {
    return (
      <ThemeRuntimeContext.Provider value={design}>
        <I18nContext.Provider value={i18n}>
          <AuthScreen
            busy={busy}
            error={error}
            language={language}
            themePreference={themePreference}
            onLanguage={selectLanguage}
            onThemePreference={selectThemePreference}
            onGuest={enterGuestMode}
            onDemoSeed={seedDemoAndLogin}
            onAuth={(user) => run('auth', async () => {
              await setUserAndPersist(user);
              setGuestMode(false);
              await refreshUserData(user);
            })}
          />
        </I18nContext.Provider>
      </ThemeRuntimeContext.Provider>
    );
  }

  const activeTab = guestMode ? 'home' : tab;
  const displayedAvatarUri = guestMode ? null : avatarUri ?? currentUser?.photo_url ?? null;
  const homeAreaLabel = currentAreaLabel({
    rooms,
    areaFilter,
    areaGroups,
    userLocation,
    locationBusy,
    locationError,
    language,
    copy,
  });
  const appContent =
    activeTab === 'home' ? (
      <HomeScreen
        rooms={filteredRooms}
        favoriteRooms={favoriteRooms}
        totalRooms={rooms.length}
        search={search}
        areaFilter={effectiveAreaFilter}
        areaFilterLabel={homeAreaLabel}
        areaGroups={areaGroups}
        areaDropdownOpen={areaDropdownOpen}
        sortMode={sortMode}
        userLocation={userLocation}
        locationBusy={locationBusy}
        guestMode={guestMode}
        currentUser={currentUser}
        profile={profile}
        roomCoverSource={resolveRoomCover}
        onSearch={setSearch}
        onToggleAreaDropdown={() => setAreaDropdownOpen((value) => !value)}
        onAreaFilter={(value) => {
          setAreaFilterManual(true);
          setAreaFilter(value);
          setAreaDropdownOpen(false);
        }}
        onSortMode={selectSortMode}
        onRoomPress={selectRoom}
        onToggleFavorite={toggleFavorite}
        onOpenFavoriteReleases={() => selectMainTab('releases')}
        onBrowseQuietRooms={browseQuietRooms}
        onOpenCurrentSeatRoom={openCurrentSeatRoom}
        onManageCurrentSeat={() => setTab('profile')}
      />
    ) : activeTab === 'room' && selectedRoom ? (
      <RoomScreen
        room={selectedRoom}
        rooms={rooms}
        mode={roomMode}
        seatMap={seatMap}
        selectedSeat={selectedSeat}
        releases={releases.filter((release) => release.room_id === selectedRoom.room_id)}
        currentUser={currentUser}
        seatPhotoUri={seatPhotoUri}
        busy={busy}
        onMode={setRoomMode}
        onSelectRoom={selectRoom}
        onSelectSeat={setSelectedSeat}
        onPickSeatPhoto={() => pickVerificationImage('seat', 'library')}
        onCaptureSeatPhoto={() => pickVerificationImage('seat', 'camera')}
        onRegisterSeat={registerSeat}
        onReportOccupancy={reportOccupancy}
        onQueue={queueRelease}
        onAccept={acceptRelease}
        onCancel={cancelRelease}
        onConfirm={confirmHandover}
      />
    ) : activeTab === 'releases' ? (
      <ReleasesScreen
        releases={favoriteReleases}
        currentUser={currentUser}
        favoriteRoomCount={favoriteRooms.length}
        notificationPermissionState={notificationPermissionState}
        notificationSettings={releaseNotificationSettings}
        busy={busy}
        demoUser={currentUser?.user_id === 'demo_queue_student' || currentUser?.user_id === 'demo_seat_owner'}
        onNotificationSettings={updateReleaseNotificationSettings}
        onCompleteDemo={completeDemoHandoverForScreenshot}
        onQueue={queueRelease}
        onAccept={acceptRelease}
        onCancel={cancelRelease}
        onConfirm={confirmHandover}
      />
    ) : activeTab === 'focus' ? (
      <FocusToolsScreen
        mode={focusMode}
        remainingSeconds={focusRemainingSeconds}
        running={focusRunning}
        completedSessions={completedFocusSessions}
        sound={focusSound}
        soundPlaying={focusSound !== 'silent' && focusAudioStatus.playing}
        soundError={focusSoundError}
        onMode={selectFocusMode}
        onToggleRunning={toggleFocusRunning}
        onReset={resetFocusTimer}
        onSound={setFocusSound}
      />
    ) : activeTab === 'admin' ? (
      <AdminScreen
        dashboard={adminDashboard}
        currentUser={currentUser}
        busy={busy}
        onRefresh={refreshAdminPanel}
        onApproveStudentReview={approveStudentReview}
        onRejectStudentReview={rejectStudentReview}
        onRemoveStudentVerification={removeStudentVerification}
        onUpdateReport={updateReportCase}
        onUpdateAppeal={updateAppealCase}
        onSetDemoRobot={setDemoRobot}
      />
    ) : activeTab === 'guide' ? (
      <GuideScreen onboarding={onboardingGuideActive} onClose={closeGuideScreen} />
    ) : activeTab === 'settings' ? (
      <SettingsScreen
        currentUser={currentUser}
        guestMode={guestMode}
        language={language}
        themePreference={themePreference}
        onLanguage={selectLanguage}
        onThemePreference={selectThemePreference}
        onLogout={logout}
      />
    ) : activeTab === 'notifications' ? (
      <NotificationsScreen
        notifications={notifications}
        unreadCount={unreadCount}
        onMarkRead={markNotificationsRead}
      />
    ) : (
      <ProfileScreen
        profile={profile}
        currentUser={currentUser}
        activeSeatRoom={rooms.find((room) => room.room_id === profile?.active_session?.room_id) ?? null}
        avatarUri={displayedAvatarUri}
        avatarDraftUri={avatarDraftUri}
        avatarDraftSize={avatarDraftSize}
        avatarCrop={avatarCrop}
        hasCustomAvatar={Boolean(avatarUri)}
        studentCardUri={studentCardUri}
        releaseMinutes={releaseMinutes}
        appealReason={appealReason}
        busy={busy}
        guestMode={guestMode}
        demoUser={currentUser?.user_id === 'demo_queue_student' || currentUser?.user_id === 'demo_seat_owner'}
        onReleaseMinutes={setReleaseMinutes}
        onReleaseSeat={releaseMySeat}
        onAvatarCrop={setAvatarCrop}
        onPickAvatar={pickProfileAvatar}
        onSaveAvatar={saveProfileAvatar}
        onCancelAvatarDraft={cancelProfileAvatarDraft}
        onRemoveAvatar={removeProfileAvatar}
        onPickStudentCard={() => pickVerificationImage('student', 'library')}
        onCaptureStudentCard={() => pickVerificationImage('student', 'camera')}
        onVerifyStudent={verifyStudent}
        onConfirm={confirmHandover}
        onReportRecord={reportRecord}
        onAppealReason={setAppealReason}
        onSubmitAppeal={submitAppeal}
        onCompleteDemo={completeDemoHandoverForScreenshot}
        onExitGuest={logout}
      />
    );

  return (
    <ThemeRuntimeContext.Provider value={design}>
      <LinearGradient colors={screenGradient} style={styles.safeArea}>
        <I18nContext.Provider value={i18n}>
          <ExpoStatusBar style={theme.dark ? 'light' : 'dark'} />
          <View style={styles.app}>
            <Header
              user={currentUser}
              guestMode={guestMode}
              avatarUri={displayedAvatarUri}
              unreadCount={unreadCount}
              activeTab={activeTab}
              closeSignal={headerMenuCloseSignal}
              language={language}
              themePreference={themePreference}
              demoMode={IS_SCRIPTED_DEMO_ROUTE && Boolean(currentUser && SCRIPTED_DEMO_USER_IDS.has(currentUser.user_id))}
              onLogout={logout}
              onOpenProfile={() => selectMainTab('profile')}
              onOpenGuide={() => selectMainTab('guide')}
              onOpenAdmin={openAdminPanel}
              onOpenNotifications={openNotificationsFromHeader}
              onOpenAulamaChat={launchAulamaChat}
              onResetDemo={resetScriptedDemoForPresentation}
              onDemoScenario={prepareScriptedDemoScenario}
              onLanguage={selectLanguage}
              onThemePreference={selectThemePreference}
            />
            {message ? <Banner tone="success" text={message} onDismiss={() => setMessage(null)} /> : null}
            {error ? <Banner tone="error" text={error} onDismiss={() => setError(null)} /> : null}
            <View style={styles.content}>{appContent}</View>
            {guestMode ? null : (
              <>
                <BottomNavBackdrop />
                <BottomNav active={activeTab} onSelect={selectMainTab} />
              </>
            )}
            <StudentVerificationDialog
              result={studentVerificationDialog}
              onDismiss={() => setStudentVerificationDialog(null)}
            />
            <HandoverReportDialog
              draft={reportDraft}
              reason={reportReason}
              evidenceUri={reportEvidenceUri}
              busy={busy}
              onReason={setReportReason}
              onPick={() => pickVerificationImage('report', 'library')}
              onCapture={() => pickVerificationImage('report', 'camera')}
              onCancel={closeReportDialog}
              onSubmit={submitHandoverReport}
            />
          </View>
        </I18nContext.Provider>
      </LinearGradient>
    </ThemeRuntimeContext.Provider>
  );
}

function AuthScreen({
  busy,
  error,
  language,
  themePreference,
  onLanguage,
  onThemePreference,
  onGuest,
  onDemoSeed,
  onAuth,
}: {
  busy: string | null;
  error: string | null;
  language: AppLanguage;
  themePreference: ThemePreference;
  onLanguage: (language: AppLanguage) => void | Promise<void>;
  onThemePreference: (theme: ThemePreference) => void | Promise<void>;
  onGuest: () => void;
  onDemoSeed: () => void | Promise<void>;
  onAuth: (user: AppUser) => void | Promise<void>;
}) {
  const { colors, screenGradient, styles } = useDesign();
  const { copy } = useI18n();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>('signIn');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [humanAnswer, setHumanAnswer] = useState('');
  const [humanChallenge, setHumanChallenge] = useState<{ challenge_id: string; question: string } | null>(null);
  const [humanToken, setHumanToken] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [emailCodeId, setEmailCodeId] = useState('');
  const [emailCode, setEmailCode] = useState('');
  const [emailCodeSentTo, setEmailCodeSentTo] = useState('');
  const [emailCodeDemo, setEmailCodeDemo] = useState<string | null>(null);
  const [emailVerificationToken, setEmailVerificationToken] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);
  const [localNotice, setLocalNotice] = useState<string | null>(null);
  const [authStep, setAuthStep] = useState<AuthStep>('welcome');
  const [turnstileLoading, setTurnstileLoading] = useState(false);
  const [typingPhraseIndex, setTypingPhraseIndex] = useState(0);
  const [typingCharCount, setTypingCharCount] = useState(0);
  const [typingDeleting, setTypingDeleting] = useState(false);
  const [typingCursorVisible, setTypingCursorVisible] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const heroOpacity = useRef(new Animated.Value(0)).current;
  const heroLift = useRef(new Animated.Value(16)).current;
  const formReveal = useRef(new Animated.Value(0)).current;
  const turnstileHostRef = useRef<HTMLElement | null>(null);
  const turnstileWidgetIdRef = useRef<string | null>(null);
  const passwordInputRef = useRef<TextInput>(null);
  const confirmPasswordInputRef = useRef<TextInput>(null);
  const authBusy = Boolean(busy) || submitting;
  const showDemoSeed = isDemoSeedEnabled();
  const demoSeedBusy = busy === 'demoSeed';
  const creatingAccount = authMode === 'register';
  const authPanelOpen = authStep !== 'welcome';
  const humanStepOpen = authStep === 'human';
  const formStepOpen = authStep === 'form';
  const normalizedEmail = email.trim().toLowerCase();
  const emailCodeReady = Boolean(emailCodeId && emailCodeSentTo === normalizedEmail);
  const authSwitchHint = creatingAccount ? copy.authSignInSwitchHint : copy.authRegisterSwitchHint;
  const authPrimaryLabel = creatingAccount && !emailCodeReady ? copy.emailCodeSendAction : creatingAccount ? copy.createFirebaseAccount : copy.accountPasswordLogin;
  const googleRequirement = Platform.OS === 'web' ? googleWebRequirement(language) : copy.authGoogleRequirement;
  const humanGateTitle = IS_WEB ? copy.humanCheckTitle : copy.nativeHumanCheckTitle;
  const humanGateBody = IS_WEB ? copy.humanCheckBody : copy.nativeHumanCheckBody;
  const humanGateRequired = IS_WEB ? copy.humanCheckRequired : copy.nativeHumanCheckRequired;
  const typingPhrases = copy.authHeroTypingPhrases;
  const activeTypingPhrase = typingPhrases.length
    ? typingPhrases[typingPhraseIndex % typingPhrases.length]
    : copy.authHeroHeadline;
  const activeTypingChars = Array.from(activeTypingPhrase);
  const typedHeroText = activeTypingChars.slice(0, typingCharCount).join('');
  const isTypedScriptedDemoLogin = IS_SCRIPTED_DEMO_ROUTE
    && !creatingAccount
    && [SCRIPTED_DEMO_OWNER_EMAIL, SCRIPTED_DEMO_STUDENT_EMAIL].includes(normalizedEmail)
    && password === SCRIPTED_DEMO_PASSWORD;
  const heroIntroStyle = {
    opacity: heroOpacity,
    transform: [{ translateY: heroLift }],
  };
  const formRevealStyle = {
    opacity: formReveal,
    transform: [
      {
        translateY: formReveal.interpolate({
          inputRange: [0, 1],
          outputRange: [26, 0],
        }),
      },
    ],
  };

  useEffect(() => {
    Animated.parallel([
      Animated.timing(heroOpacity, {
        toValue: 1,
        duration: 260,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(heroLift, {
        toValue: 0,
        duration: 260,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [heroLift, heroOpacity]);

  useEffect(() => {
    if (!authPanelOpen) {
      formReveal.setValue(0);
      return;
    }
    formReveal.setValue(0);
    Animated.timing(formReveal, {
      toValue: 1,
      duration: 280,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [authPanelOpen, authStep, formReveal]);

  useEffect(() => {
    const timer = setInterval(() => setTypingCursorVisible((visible) => !visible), 520);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    setTypingPhraseIndex(0);
    setTypingCharCount(0);
    setTypingDeleting(false);
  }, [language]);

  useEffect(() => {
    setEmailCodeId('');
    setEmailCode('');
    setEmailCodeSentTo('');
    setEmailCodeDemo(null);
    setEmailVerificationToken('');
  }, [normalizedEmail]);

  useEffect(() => {
    const chars = Array.from(activeTypingPhrase);
    const maxLength = chars.length;
    if (!maxLength) return undefined;

    const atEnd = typingCharCount >= maxLength;
    const atStart = typingCharCount <= 0;
    const mode = typingDeleting ? 'erase' : 'type';
    const charIndex = typingDeleting ? Math.max(0, typingCharCount - 1) : Math.min(typingCharCount, maxLength - 1);
    const nextDelay = !typingDeleting && atEnd
      ? 1450
      : typingDeleting && atStart
        ? 260
        : authTypingDelay(chars[charIndex] ?? '', charIndex, mode);

    const timer = setTimeout(() => {
      if (!typingDeleting && atEnd) {
        setTypingDeleting(true);
        return;
      }
      if (typingDeleting && atStart) {
        setTypingDeleting(false);
        setTypingPhraseIndex((value) => (value + 1) % Math.max(typingPhrases.length, 1));
        return;
      }
      setTypingCharCount((value) => {
        const nextValue = value + (typingDeleting ? -1 : 1);
        return Math.max(0, Math.min(maxLength, nextValue));
      });
    }, nextDelay);

    return () => clearTimeout(timer);
  }, [activeTypingPhrase, typingCharCount, typingDeleting, typingPhrases.length]);

  useEffect(() => {
    if (!humanStepOpen || !IS_WEB) return undefined;

    let cancelled = false;
    async function renderCloudflareTurnstile() {
      setTurnstileLoading(true);
      setLocalError(null);
      try {
        const config = await loadTurnstileConfig();
        if (!config.enabled || !config.siteKey) {
          throw new Error('Cloudflare 人機驗證未設定。');
        }
        await loadTurnstileScript();
        if (cancelled) return;
        const host = document.getElementById('easystudy-turnstile-host') || turnstileHostRef.current;
        if (!host || !window.turnstile) {
          throw new Error('Cloudflare 驗證容器未能載入，請重新整理頁面。');
        }
        if (turnstileWidgetIdRef.current) {
          window.turnstile.remove?.(turnstileWidgetIdRef.current);
          turnstileWidgetIdRef.current = null;
        }
        host.innerHTML = '';
        turnstileWidgetIdRef.current = window.turnstile.render(host, {
          sitekey: config.siteKey,
          action: authMode === 'register' ? 'aulama-register' : 'aulama-login',
          appearance: 'always',
          size: window.matchMedia('(max-width: 640px)').matches ? 'compact' : 'flexible',
          theme: turnstileTheme(themePreference),
          callback: async (token: unknown) => {
            if (cancelled || typeof token !== 'string' || !token) return;
            setSubmitting(true);
            setLocalError(null);
            setLocalNotice(null);
            setTurnstileToken(token);
            try {
              if (authMode === 'signIn') {
                setHumanToken(token);
                setAuthStep('form');
                return;
              }
              const verified = await api.verifyTurnstile({ turnstile_token: token });
              setHumanToken(verified.human_verification_token);
              setAuthStep('form');
            } catch (err) {
              setLocalError(err instanceof Error ? err.message : humanGateRequired);
              if (turnstileWidgetIdRef.current) {
                window.turnstile?.reset?.(turnstileWidgetIdRef.current);
              }
            } finally {
              setSubmitting(false);
            }
          },
          'expired-callback': () => {
            setHumanToken('');
            setTurnstileToken('');
            setLocalError(humanGateRequired);
          },
          'error-callback': () => {
            setHumanToken('');
            setTurnstileToken('');
            setLocalError(humanGateRequired);
          },
        });
      } catch (err) {
        setLocalError(err instanceof Error ? err.message : humanGateRequired);
      } finally {
        if (!cancelled) setTurnstileLoading(false);
      }
    }

    void renderCloudflareTurnstile();

    return () => {
      cancelled = true;
      if (turnstileWidgetIdRef.current && window.turnstile?.remove) {
        try {
          window.turnstile.remove(turnstileWidgetIdRef.current);
        } catch {
          // Cloudflare may already have removed the iframe after route changes.
        }
      }
      turnstileWidgetIdRef.current = null;
    };
  }, [authMode, humanGateRequired, humanStepOpen, themePreference]);

  async function loadHumanChallenge() {
    setSubmitting(true);
    try {
      const challenge = await api.createHumanChallenge();
      setHumanChallenge({ challenge_id: challenge.challenge_id, question: challenge.question });
      setHumanAnswer('');
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : humanGateRequired);
    } finally {
      setSubmitting(false);
    }
  }

  function selectAuthMode(nextMode: AuthMode) {
    setAuthMode(nextMode);
    setLocalError(null);
    setLocalNotice(null);
    setConfirmPassword('');
    setEmailCode('');
    setEmailCodeId('');
    setEmailCodeSentTo('');
    setEmailCodeDemo(null);
    setEmailVerificationToken('');
    setHumanToken('');
    setTurnstileToken('');
    setAuthStep('human');
    if (!IS_WEB) {
      void loadHumanChallenge();
    }
  }

  async function verifyHumanGate() {
    if (authBusy) return;
    if (IS_WEB) {
      setLocalError(humanGateRequired);
      setLocalNotice(null);
      return;
    }
    if (!humanChallenge || !humanAnswer.trim()) {
      setLocalError(humanGateRequired);
      setLocalNotice(null);
      return;
    }
    setLocalError(null);
    setLocalNotice(null);
    setSubmitting(true);
    try {
      const verified = await api.verifyHumanChallenge({
        challenge_id: humanChallenge.challenge_id,
        answer: humanAnswer.trim(),
      });
      setHumanToken(verified.human_verification_token);
      setAuthStep('form');
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : humanGateRequired);
      void loadHumanChallenge();
    } finally {
      setSubmitting(false);
    }
  }

  async function requestRegistrationCode() {
    if (!normalizedEmail) {
      setLocalError(copy.emailPasswordRequired);
      setLocalNotice(null);
      return false;
    }
    if (!humanToken) {
      setAuthStep('human');
      setLocalError(humanGateRequired);
      setLocalNotice(null);
      return false;
    }
    setLocalError(null);
    setLocalNotice(null);
    setSubmitting(true);
    try {
      const response = await api.requestEmailCode({
        email: normalizedEmail,
        human_verification_token: humanToken,
      });
      setEmailCodeId(response.email_code_id);
      setEmailCodeSentTo(normalizedEmail);
      setEmailCode('');
      setEmailVerificationToken('');
      setEmailCodeDemo(response.demo_code ?? null);
      setLocalNotice(response.message || copy.emailCodeSent);
      return true;
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : copy.emailCodeRequired);
      setLocalNotice(null);
      return false;
    } finally {
      setSubmitting(false);
    }
  }

  async function verifyRegistrationCode() {
    if (!emailCodeReady || !emailCode.trim()) {
      setLocalError(copy.emailCodeRequired);
      setLocalNotice(null);
      return '';
    }
    if (emailVerificationToken) return emailVerificationToken;
    const response = await api.verifyEmailCode({
      email: normalizedEmail,
      email_code_id: emailCodeId,
      email_code: emailCode.trim(),
    });
    setEmailVerificationToken(response.email_verification_token);
    return response.email_verification_token;
  }

  async function submitEmailPassword() {
    if (authBusy) return;
    setLocalError(null);
    setLocalNotice(null);
    if (!email.trim() || !password) {
      setLocalError(copy.emailPasswordRequired);
      return;
    }
    if (creatingAccount && !confirmPassword) {
      setLocalError(copy.confirmPasswordRequired);
      return;
    }
    if (creatingAccount && password !== confirmPassword) {
      setLocalError(copy.passwordMismatch);
      return;
    }
    if (isTypedScriptedDemoLogin) {
      await loginScriptedDemo(normalizedEmail);
      return;
    }
    if (!humanToken) {
      setAuthStep('human');
      setLocalError(humanGateRequired);
      return;
    }
    if (creatingAccount && !emailCodeReady) {
      await requestRegistrationCode();
      return;
    }
    if (creatingAccount && !emailCode.trim()) {
      setLocalError(copy.emailCodeRequired);
      return;
    }

    setSubmitting(true);
    try {
      const verifiedEmailToken = creatingAccount ? await verifyRegistrationCode() : undefined;
      const result = await signInWithFirebaseEmail(email, password, creatingAccount);
      if (IS_WEB && !creatingAccount) {
        await establishAulamaWebSession(result.idToken, turnstileToken);
      }
      const authResult = await api.loginWithAulamaToken({
        id_token: result.idToken,
        email_verification_token: verifiedEmailToken || undefined,
      });
      await onAuth(authResult.user);
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : '登入失敗，請稍後再試。');
    } finally {
      setSubmitting(false);
    }
  }

  async function loginScriptedDemo(demoEmail: string) {
    if (authBusy) return;
    setLocalError(null);
    setLocalNotice(null);
    setSubmitting(true);
    try {
      const authResult = await api.login({ email: demoEmail, password: SCRIPTED_DEMO_PASSWORD });
      await onAuth(authResult.user);
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Demo 帳號登入失敗');
    } finally {
      setSubmitting(false);
    }
  }

  async function submitGoogle() {
    setLocalError(null);
    if (!humanToken) {
      setAuthStep('human');
      setLocalError(humanGateRequired);
      return;
    }
    setSubmitting(true);
    try {
      const result = await signInWithGoogle();
      if (IS_WEB) {
        await establishAulamaWebSession(result.idToken, turnstileToken);
      }
      const authResult = await api.loginWithAulamaToken({ id_token: result.idToken });
      await onAuth(authResult.user);
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Google 登入失敗');
    } finally {
      setSubmitting(false);
    }
  }

  async function submitDemoSeed() {
    setLocalError(null);
    setSubmitting(true);
    try {
      await onDemoSeed();
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Demo 資料載入失敗');
    } finally {
      setSubmitting(false);
    }
  }

  function focusPasswordField() {
    passwordInputRef.current?.focus();
  }

  function submitPasswordField() {
    if (creatingAccount) {
      confirmPasswordInputRef.current?.focus();
      return;
    }
    void submitEmailPassword();
  }

  function submitConfirmPasswordField() {
    void submitEmailPassword();
  }

  return (
    <LinearGradient colors={screenGradient} style={styles.authShell}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        style={styles.authScrollView}
        contentContainerStyle={styles.authScroll}
      >
        <View style={styles.authPage}>
        <View style={styles.authTopActions}>
          <IconAction icon={Settings} label={copy.openSettings} onPress={() => setSettingsOpen((value) => !value)} />
        </View>

        {settingsOpen ? (
          <View style={styles.authSettingsPanel}>
            <Text style={styles.cardTitle}>{copy.settingsTitle}</Text>
            <Text style={styles.cardText}>{copy.settingsSubtitle}</Text>
            <Text style={styles.inputLabel}>{copy.languageTitle}</Text>
            <View style={styles.settingsOptionGrid}>
              <SettingsOption
                title={copy.traditionalChinese}
                subtitle="繁中"
                active={language === 'zh-Hant'}
                onPress={() => onLanguage('zh-Hant')}
              />
              <SettingsOption
                title={copy.english}
                subtitle="EN"
                active={language === 'en'}
                onPress={() => onLanguage('en')}
              />
            </View>
            <Text style={styles.inputLabel}>{copy.appearanceTitle}</Text>
            <View style={styles.settingsOptionGrid}>
              <SettingsOption
                title={copy.systemTheme}
                subtitle="Auto"
                active={themePreference === 'system'}
                onPress={() => onThemePreference('system')}
              />
              <SettingsOption
                title={copy.lightTheme}
                subtitle="Light"
                active={themePreference === 'light'}
                onPress={() => onThemePreference('light')}
              />
              <SettingsOption
                title={copy.darkTheme}
                subtitle="Dark"
                active={themePreference === 'dark'}
                onPress={() => onThemePreference('dark')}
              />
            </View>
          </View>
        ) : null}

        <Animated.View style={[styles.authHeroCard, authPanelOpen && styles.authHeroCardCompact, heroIntroStyle]}>
          {!authPanelOpen ? (
            <View style={styles.authWelcomeImageFrame}>
              <Image
                source={authWelcomeImage}
                style={styles.authWelcomeImage}
                accessibilityLabel={copy.authHeroHeadline}
              />
            </View>
          ) : null}
          <View style={styles.authHeroHeader}>
            <Image source={logo} style={styles.authHeroLogo} />
            <View style={styles.authHeroTitleBlock}>
              <Text style={styles.authHeroEyebrow}>{copy.authHeroEyebrow}</Text>
              <Text style={styles.authTitle}>EasyStudy</Text>
            </View>
          </View>
          <View style={styles.authTypingLine}>
            <Text style={styles.authHeroHeadline} accessibilityLabel={`${copy.authHeroHeadline}: ${activeTypingPhrase}`} numberOfLines={2}>
              {typedHeroText || '\u00A0'}
              <Text style={[styles.authTypingCursor, !typingCursorVisible && styles.authTypingCursorHidden]}>|</Text>
            </Text>
          </View>
        </Animated.View>

        <View style={styles.authActionDock}>
          <View style={styles.segment}>
            <SegmentButton active={!creatingAccount} label={copy.authModeSignIn} onPress={() => selectAuthMode('signIn')} />
            <SegmentButton active={creatingAccount} label={copy.authModeRegister} onPress={() => selectAuthMode('register')} />
          </View>
        </View>

        {IS_SCRIPTED_DEMO_ROUTE ? (
          <View style={styles.authMethodCard}>
            <Text style={styles.smallLabel}>DEMO 帳號</Text>
            <Text style={styles.cardText}>明日演示用：1 號負責登記及釋出，2 號負責接位。</Text>
            <View style={styles.quickFindChoiceRow}>
              <Pressable
                style={styles.quickFindChoiceButton}
                disabled={authBusy}
                onPress={() => void loginScriptedDemo(SCRIPTED_DEMO_OWNER_EMAIL)}
              >
                <UserRound color={colors.primary} size={18} strokeWidth={2.6} />
                <View style={styles.flex}>
                  <Text style={styles.quickFindChoiceTitle}>1 號：登記座位</Text>
                  <Text style={styles.quickFindChoiceBody}>1@demo.com / 123456</Text>
                </View>
              </Pressable>
              <Pressable
                style={styles.quickFindChoiceButton}
                disabled={authBusy}
                onPress={() => void loginScriptedDemo(SCRIPTED_DEMO_STUDENT_EMAIL)}
              >
                <BadgeCheck color={colors.success} size={18} strokeWidth={2.6} />
                <View style={styles.flex}>
                  <Text style={styles.quickFindChoiceTitle}>2 號：已驗證學生</Text>
                  <Text style={styles.quickFindChoiceBody}>2@demo.com / 123456</Text>
                </View>
              </Pressable>
            </View>
          </View>
        ) : null}

        {humanStepOpen ? (
          <Animated.View style={[styles.authFormReveal, formRevealStyle]}>
            <View style={styles.authMethodCard}>
              <View style={styles.authGateHeader}>
                <View style={styles.authGateIcon}>
                  <ShieldCheck color={colors.primary} size={20} />
                </View>
                <View style={styles.flex}>
                  <Text style={styles.cardTitle}>{humanGateTitle}</Text>
                  <Text style={styles.cardText}>{humanGateBody}</Text>
                </View>
              </View>
              {IS_WEB ? (
                <>
                  <View style={styles.turnstileWidgetShell}>
                    <View
                      ref={turnstileHostRef as unknown as Ref<View>}
                      nativeID="easystudy-turnstile-host"
                      style={styles.turnstileWidgetHost}
                    />
                  </View>
                  {turnstileLoading ? <Text style={styles.emailCodeHint}>{copy.humanCheckCloudflareLoading}</Text> : null}
                  <Text style={styles.authSwitchHint} numberOfLines={2}>{copy.humanCheckCloudflareHint}</Text>
                  {localError || error ? <Text style={styles.errorText}>{localError ?? error}</Text> : null}
                </>
              ) : (
                <>
                  <View style={styles.authChallengeBox}>
                    <Text style={styles.authChallengeQuestion}>{humanChallenge?.question ?? '...'}</Text>
                    <Pressable style={styles.authChallengeRefresh} disabled={authBusy} onPress={() => void loadHumanChallenge()}>
                      <RefreshCw color={colors.primary} size={15} />
                      <Text style={styles.authChallengeRefreshText}>{copy.humanCheckRefresh}</Text>
                    </Pressable>
                  </View>
                  <Input
                    label={humanGateTitle}
                    value={humanAnswer}
                    onChangeText={setHumanAnswer}
                    placeholder={copy.humanCheckPlaceholder}
                    keyboardType="number-pad"
                    returnKeyType="go"
                    onSubmitEditing={verifyHumanGate}
                  />
                  {localError || error ? <Text style={styles.errorText}>{localError ?? error}</Text> : null}
                  <PrimaryAction
                    icon={ShieldCheck}
                    label={authBusy ? copy.processing : copy.humanCheckAction}
                    disabled={authBusy}
                    onPress={verifyHumanGate}
                  />
                </>
              )}
            </View>
          </Animated.View>
        ) : null}

        {formStepOpen ? (
          <Animated.View style={[styles.authFormReveal, formRevealStyle]}>
            <View style={styles.authMethodCard}>
              <Text style={styles.smallLabel}>{copy.authEmailSectionTitle}</Text>
              <Input
                label={copy.email}
                value={email}
                onChangeText={setEmail}
                placeholder={copy.emailPlaceholder}
                autoCapitalize="none"
                keyboardType="email-address"
                returnKeyType="next"
                blurOnSubmit={false}
                onSubmitEditing={focusPasswordField}
              />
              <Input
                inputRef={passwordInputRef}
                label={copy.password}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                returnKeyType={creatingAccount ? 'next' : 'go'}
                blurOnSubmit={!creatingAccount}
                onSubmitEditing={submitPasswordField}
              />
              {creatingAccount ? (
                <Input
                  inputRef={confirmPasswordInputRef}
                  label={copy.confirmPassword}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry
                  returnKeyType="go"
                  onSubmitEditing={submitConfirmPasswordField}
                />
              ) : null}
              {creatingAccount && emailCodeReady ? (
                <View style={styles.emailCodePanel}>
                  <View style={styles.authGateHeader}>
                    <Send color={colors.primary} size={18} />
                    <View style={styles.flex}>
                      <Text style={styles.inputLabel}>{copy.emailCodeTitle}</Text>
                      <Text style={styles.mutedText}>{copy.emailCodeBody}</Text>
                    </View>
                    <Pressable disabled={authBusy} onPress={() => void requestRegistrationCode()}>
                      <Text style={styles.authChallengeRefreshText}>{copy.emailCodeResendAction}</Text>
                    </Pressable>
                  </View>
                  <Input
                    label={copy.emailCodeTitle}
                    value={emailCode}
                    onChangeText={setEmailCode}
                    placeholder={copy.emailCodePlaceholder}
                    keyboardType="number-pad"
                    returnKeyType="go"
                    onSubmitEditing={submitConfirmPasswordField}
                  />
                  {emailCodeDemo ? <Text style={styles.emailCodeHint}>{copy.emailCodeDemoHint}{emailCodeDemo}</Text> : null}
                </View>
              ) : null}
              {localNotice ? <Text style={styles.emailCodeHint}>{localNotice}</Text> : null}
              {localError || error ? <Text style={styles.errorText}>{localError ?? error}</Text> : null}
              <PrimaryAction
                icon={LogIn}
                label={authBusy ? copy.processing : authPrimaryLabel}
                disabled={authBusy}
                onPress={submitEmailPassword}
              />
              <Text style={styles.authSwitchHint} numberOfLines={1}>{authSwitchHint}</Text>
            </View>

            <View style={styles.authMethodCard}>
              <Text style={styles.smallLabel}>{copy.authGoogleSectionTitle}</Text>
              <Pressable style={[styles.googleButton, authBusy && styles.disabledButton]} disabled={authBusy} onPress={submitGoogle}>
                <View style={styles.googleLogoMark}>
                  <Image source={googleLogo} style={styles.googleLogoImage} />
                </View>
                <Text style={styles.googleButtonText}>{authBusy ? copy.processing : copy.googleLogin}</Text>
              </Pressable>
              <Text style={styles.authSwitchHint} numberOfLines={2}>{googleRequirement}</Text>
            </View>

            {showDemoSeed ? (
              <Pressable style={[styles.googleButton, authBusy && styles.disabledButton]} disabled={authBusy} onPress={submitDemoSeed}>
                <UsersRound color={colors.primary} size={19} />
                <Text style={styles.googleButtonText}>{demoSeedBusy ? copy.demoPreparing : copy.demoLoad}</Text>
              </Pressable>
            ) : null}
          </Animated.View>
        ) : null}
        <Pressable style={styles.ghostButton} onPress={onGuest}>
          <Text style={styles.ghostText}>{copy.guestOnly}</Text>
        </Pressable>
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

function Header({
  user,
  guestMode,
  avatarUri,
  unreadCount,
  activeTab,
  closeSignal,
  language,
  themePreference,
  demoMode,
  onLogout,
  onOpenProfile,
  onOpenGuide,
  onOpenAdmin,
  onOpenNotifications,
  onOpenAulamaChat,
  onResetDemo,
  onDemoScenario,
  onLanguage,
  onThemePreference,
}: {
  user: AppUser | null;
  guestMode: boolean;
  avatarUri: string | null;
  unreadCount: number;
  activeTab: MainTab;
  closeSignal: number;
  language: AppLanguage;
  themePreference: ThemePreference;
  demoMode: boolean;
  onLogout: () => void;
  onOpenProfile: () => void;
  onOpenGuide: () => void;
  onOpenAdmin: () => void;
  onOpenNotifications: () => void;
  onOpenAulamaChat: () => void;
  onResetDemo: () => void | Promise<void>;
  onDemoScenario: (mode: 'missing_seeker' | 'dishonest_owner' | 'timeout') => void | Promise<void>;
  onLanguage: (language: AppLanguage) => void | Promise<void>;
  onThemePreference: (theme: ThemePreference) => void | Promise<void>;
}) {
  const { colors, styles } = useDesign();
  const { copy } = useI18n();
  const [menuOpen, setMenuOpen] = useState(false);
  const initials = initialsForUser(user, copy.guestMode);
  const notificationDetail = unreadCount > 0 ? notificationBadgeText(unreadCount) : copy.noNotifications;
  const showMenuIcon = activeTab === 'profile';

  useEffect(() => {
    setMenuOpen(false);
  }, [activeTab, closeSignal]);

  function closeAndRun(action: () => void | Promise<void>) {
    setMenuOpen(false);
    void action();
  }

  function runAndKeepOpen(action: () => void | Promise<void>) {
    void action();
  }

  return (
    <View style={styles.header}>
      <View style={styles.brandRow}>
        <Image source={wordmarkLogo} style={styles.wordmarkLogo} />
      </View>
      <View style={styles.headerActions}>
        <Pressable style={styles.headerAvatarButton} accessibilityLabel={copy.openAccountMenu} onPress={() => setMenuOpen((value) => !value)}>
          {showMenuIcon ? (
            <View style={styles.headerAvatarInitials}>
              <Menu color={colors.primary} size={20} strokeWidth={2.6} />
            </View>
          ) : avatarUri ? (
            <Image source={{ uri: avatarUri }} style={styles.headerAvatarImage} />
          ) : (
            <View style={styles.headerAvatarInitials}>
              {guestMode ? (
                <UserRound color={colors.primary} size={19} strokeWidth={2.5} />
              ) : (
                <Text style={styles.headerAvatarText}>{initials}</Text>
              )}
            </View>
          )}
          {unreadCount > 0 && !guestMode ? (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{notificationBadgeText(unreadCount)}</Text>
            </View>
          ) : null}
          {guestMode ? null : <ChevronDown color={colors.primary} size={16} />}
        </Pressable>
        {menuOpen ? (
          <View style={styles.headerMenu}>
            <Text style={styles.headerMenuTitle}>{copy.headerMenuTitle}</Text>
            {guestMode ? null : (
              <>
                <HeaderMenuRow
                  icon={Bell}
                  label={copy.notificationsTitle}
                  detail={notificationDetail}
                  badge={unreadCount > 0 ? notificationBadgeText(unreadCount) : undefined}
                  onPress={() => closeAndRun(onOpenNotifications)}
                />
                <HeaderMenuRow icon={UserRound} label={copy.openProfile} detail={user?.display_name ?? user?.email ?? ''} onPress={() => closeAndRun(onOpenProfile)} />
                <HeaderMenuRow image={askAiIcon} label={copy.aulamaChatMoreTitle} detail={copy.aulamaChatMoreBody} onPress={() => closeAndRun(onOpenAulamaChat)} />
                <HeaderMenuRow icon={BookOpen} label={copy.guideTitle} detail={copy.guideSubtitle} onPress={() => closeAndRun(onOpenGuide)} />
                {demoMode ? (
                  <>
                    <HeaderMenuRow icon={RotateCcw} label="重置 Demo" detail="清空 demo 座位、交接和驗證狀態" onPress={() => runAndKeepOpen(onResetDemo)} />
                    <HeaderMenuRow icon={UserX} label="攞位人士失蹤" detail="1 號可舉報 2 號未到場" onPress={() => runAndKeepOpen(() => onDemoScenario('missing_seeker'))} />
                    <HeaderMenuRow icon={ShieldAlert} label="登記方詐騙" detail="2 號可舉報 1 號未交位" onPress={() => runAndKeepOpen(() => onDemoScenario('dishonest_owner'))} />
                    <HeaderMenuRow icon={Timer} label="Timeout 模式" detail="10 秒後模擬交接逾時取消" onPress={() => runAndKeepOpen(() => onDemoScenario('timeout'))} />
                  </>
                ) : null}
              </>
            )}
            <View style={styles.headerLanguageBlock}>
              <View style={styles.headerThemeTitleRow}>
                <Languages color={colors.muted} size={16} strokeWidth={2.4} />
                <Text style={styles.headerMenuLabel}>{copy.languageToggle}</Text>
              </View>
              <View style={styles.headerLanguageChoices}>
                <HeaderLanguageChoice label="繁中" active={language === 'zh-Hant'} onPress={() => runAndKeepOpen(() => onLanguage('zh-Hant'))} />
                <HeaderLanguageChoice label="English" active={language === 'en'} onPress={() => runAndKeepOpen(() => onLanguage('en'))} />
              </View>
            </View>
            <View style={styles.headerThemeBlock}>
              <View style={styles.headerThemeTitleRow}>
                <Palette color={colors.muted} size={16} strokeWidth={2.4} />
                <Text style={styles.headerMenuLabel}>{copy.themeMenuTitle}</Text>
              </View>
              <View style={styles.headerThemeChoices}>
                <HeaderThemeChoice
                  label="Auto"
                  active={themePreference === 'system'}
                  icon={Settings}
                  onPress={() => runAndKeepOpen(() => onThemePreference('system'))}
                />
                <HeaderThemeChoice
                  label={copy.lightTheme}
                  active={themePreference === 'light'}
                  icon={Sun}
                  onPress={() => runAndKeepOpen(() => onThemePreference('light'))}
                />
                <HeaderThemeChoice
                  label={copy.darkTheme}
                  active={themePreference === 'dark'}
                  icon={Moon}
                  onPress={() => runAndKeepOpen(() => onThemePreference('dark'))}
                />
              </View>
            </View>
            <HeaderMenuRow
              icon={LogOut}
              label={copy.logout}
              detail={guestMode ? copy.guestProfileSignIn : copy.logoutWarning}
              destructive
              onPress={() => closeAndRun(onLogout)}
            />
          </View>
        ) : null}
      </View>
    </View>
  );
}

function HeaderMenuRow({
  icon: Icon,
  image,
  label,
  detail,
  badge,
  destructive = false,
  onPress,
}: {
  icon?: HeaderIcon;
  image?: ImageSourcePropType;
  label: string;
  detail?: string;
  badge?: string;
  destructive?: boolean;
  onPress: () => void;
}) {
  const { colors, styles } = useDesign();
  return (
    <Pressable style={[styles.headerMenuRow, destructive && styles.headerMenuRowDanger]} onPress={onPress}>
      <View style={[styles.headerMenuIcon, destructive && styles.headerMenuIconDanger]}>
        {image ? (
          <Image source={image} style={styles.headerMenuImageIcon} resizeMode="contain" />
        ) : Icon ? (
          <Icon color={destructive ? colors.error : colors.primary} size={18} strokeWidth={2.4} />
        ) : null}
      </View>
      <View style={styles.flex}>
        <Text style={[styles.headerMenuLabel, destructive && styles.headerMenuLabelDanger]}>{label}</Text>
        {detail ? <Text style={[styles.headerMenuDetail, destructive && styles.headerMenuDetailDanger]} numberOfLines={1}>{detail}</Text> : null}
      </View>
      {badge ? (
        <View style={styles.headerMenuBadge}>
          <Text style={styles.headerMenuBadgeText}>{badge}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

function HeaderLanguageChoice({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  const { styles } = useDesign();
  return (
    <Pressable style={[styles.headerLanguageChoice, active && styles.headerLanguageChoiceActive]} onPress={onPress}>
      <Text style={[styles.headerLanguageChoiceText, active && styles.headerLanguageChoiceTextActive]}>{label}</Text>
    </Pressable>
  );
}

function HeaderThemeChoice({
  label,
  active,
  icon: Icon,
  onPress,
}: {
  label: string;
  active: boolean;
  icon: HeaderIcon;
  onPress: () => void;
}) {
  const { colors, styles } = useDesign();
  return (
    <Pressable style={[styles.headerThemeChoice, active && styles.headerThemeChoiceActive]} onPress={onPress}>
      <Icon color={active ? colors.primary : colors.muted} size={14} strokeWidth={2.4} />
      <Text style={[styles.headerThemeChoiceText, active && styles.headerThemeChoiceTextActive]}>{label}</Text>
    </Pressable>
  );
}

function FloatingAccent({
  style,
  delay = 0,
  duration = 3200,
}: {
  style: StyleProp<ViewStyle>;
  delay?: number;
  duration?: number;
}) {
  const scale = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(scale, {
          toValue: 1,
          duration,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.timing(scale, {
          toValue: 0.35,
          duration: Math.round(duration * 0.55),
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: Platform.OS !== 'web',
        }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [delay, duration, scale]);

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        style,
        {
          opacity: scale.interpolate({ inputRange: [0, 1], outputRange: [0.68, 1] }),
          transform: [{ scale: scale.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1.08] }) }],
        },
      ]}
    />
  );
}

function HomeInsightCard({
  icon: Icon,
  value,
  label,
  detail,
  tone,
}: {
  icon: typeof Home;
  value: string;
  label: string;
  detail: string;
  tone: 'blue' | 'green' | 'tomato';
}) {
  const { colors, styles } = useDesign();
  const toneStyle =
    tone === 'green'
      ? { bg: 'rgba(39, 174, 96, 0.15)', icon: '#15956D' }
      : tone === 'tomato'
        ? { bg: 'rgba(239, 68, 68, 0.14)', icon: '#E04435' }
        : { bg: 'rgba(47, 128, 237, 0.15)', icon: colors.primary };

  return (
    <View
      accessibilityLabel={`${label}: ${value}. ${detail}`}
      style={styles.insightCard}
    >
      <View style={[styles.insightIcon, { backgroundColor: toneStyle.bg }]}>
        <Icon color={toneStyle.icon} size={20} strokeWidth={2.5} />
      </View>
      <View style={styles.insightTextBlock}>
        <Text style={styles.insightValue}>{value}</Text>
        <Text style={styles.insightLabel} numberOfLines={1}>{label}</Text>
      </View>
    </View>
  );
}

function HomeFlowRail() {
  const { colors, styles } = useDesign();
  const { copy } = useI18n();
  const steps: Array<{ icon: typeof Home; title: string; body: string; color: string; bg: string }> = [
    { icon: CheckCircle2, title: copy.flowRegisterTitle, body: copy.flowRegisterBody, color: colors.primary, bg: 'rgba(47, 128, 237, 0.15)' },
    { icon: Clock3, title: copy.flowReleaseTitle, body: copy.flowReleaseBody, color: '#E04435', bg: 'rgba(239, 68, 68, 0.14)' },
    { icon: UsersRound, title: copy.flowQueueTitle, body: copy.flowQueueBody, color: '#15956D', bg: 'rgba(39, 174, 96, 0.15)' },
    { icon: ShieldCheck, title: copy.flowTrustTitle, body: copy.flowTrustBody, color: colors.warning, bg: colors.warningContainer },
  ];

  return (
    <View style={styles.flowBlock}>
      <Text style={styles.smallLabel}>{copy.flowRailTitle}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.flowRail}>
        {steps.map((step) => {
          const Icon = step.icon;
          return (
            <View key={step.title} style={styles.flowCard}>
              <View style={[styles.flowIcon, { backgroundColor: step.bg }]}>
                <Icon color={step.color} size={20} strokeWidth={2.5} />
              </View>
              <Text style={styles.flowTitle}>{step.title}</Text>
              <Text style={styles.flowBody}>{step.body}</Text>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

function HomeFlowDisclosure({ open, onToggle }: { open: boolean; onToggle: () => void }) {
  const { colors, styles } = useDesign();
  const { copy } = useI18n();
  return (
    <View style={styles.flowDisclosureWrap}>
      <Pressable style={styles.flowDisclosureCard} onPress={onToggle}>
        <View style={styles.flowDisclosureIcon}>
          <Rows3 color={colors.primary} size={19} strokeWidth={2.5} />
        </View>
        <View style={styles.flex}>
          <Text style={styles.flowDisclosureTitle}>{copy.flowDisclosureTitle}</Text>
          {open ? <Text style={styles.flowDisclosureBody} numberOfLines={2}>{copy.flowDisclosureBody}</Text> : null}
        </View>
        <View style={styles.flowDisclosureAction}>
          <Text style={styles.flowDisclosureActionText}>{open ? copy.flowDisclosureClose : copy.flowDisclosureOpen}</Text>
          <ChevronDown color={colors.primary} size={16} style={open ? styles.chevronOpen : undefined} />
        </View>
      </Pressable>
      {open ? <HomeFlowRail /> : null}
    </View>
  );
}

function HomeFavoriteRooms({
  rooms,
  userLocation,
  roomCoverSource,
  onRoomPress,
  onBrowseQuietRooms,
}: {
  rooms: Room[];
  userLocation: Coordinates | null;
  roomCoverSource: RoomCoverResolver;
  onRoomPress: (room: Room) => void;
  onBrowseQuietRooms: () => void;
}) {
  const { colors, levelCopy, styles } = useDesign();
  const { copy, language } = useI18n();

  if (rooms.length === 0) {
    return (
      <View style={styles.favoriteEmptyNudge}>
        <View style={styles.favoriteEmptyIcon}>
          <Star color={colors.warning} size={18} strokeWidth={2.7} />
        </View>
        <View style={styles.flex}>
          <Text style={styles.favoriteEmptyTitle}>{copy.favoriteHomeEmptyTitle}</Text>
          <Text style={styles.favoriteEmptyBody} numberOfLines={2}>{copy.favoriteHomeEmptyBody}</Text>
        </View>
        <Pressable style={styles.favoriteEmptyAction} onPress={onBrowseQuietRooms}>
          <Text style={styles.favoriteEmptyActionText}>{copy.favoriteHomeEmptyAction}</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.favoriteBlock}>
      <View style={styles.favoriteHeaderRow}>
        <View style={styles.favoriteTitleRow}>
          <Star color={colors.warning} fill={colors.tertiaryContainer} size={18} strokeWidth={2.6} />
          <Text style={styles.sectionTitle}>{copy.favoriteHomeTitle}</Text>
        </View>
        <Text style={styles.favoriteCountText}>{copy.favoriteHomeCount} {rooms.length}</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.favoriteShortcutRail}>
        {rooms.map((room) => {
          const level = levelCopy[room.summary.app_occupancy_level];
          const roomName = language === 'en' ? room.name : room.name_zh;
          const roomArea = language === 'en' ? room.district : room.district_zh;
          const distanceText = formatDistance(distanceForRoom(room, userLocation), language);
          return (
            <Pressable
              accessibilityLabel={`${copy.favoriteHomeTitle}: ${roomName}`}
              key={room.room_id}
              style={styles.favoriteCoverCard}
              onPress={() => onRoomPress(room)}
            >
              <Image source={roomCoverSource(room)} style={styles.favoriteCoverImage} />
              <LinearGradient
                colors={['rgba(4, 9, 18, 0.04)', 'rgba(4, 9, 18, 0.54)', 'rgba(4, 9, 18, 0.92)']}
                start={{ x: 0, y: 0 }}
                end={{ x: 0, y: 1 }}
                style={styles.favoriteCoverOverlay}
              >
                <View style={styles.favoriteCoverTopRow}>
                  <View style={styles.favoriteCoverBadge}>
                    <Star color={colors.warning} fill={colors.tertiaryContainer} size={13} strokeWidth={2.6} />
                    <Text style={styles.favoriteCoverBadgeText}>{copy.favoritePinnedBadge}</Text>
                  </View>
                  <View style={[styles.favoriteCoverLevel, { backgroundColor: level.bg }]}>
                    <CircleGauge color={level.color} size={13} strokeWidth={2.6} />
                    <Text style={[styles.favoriteCoverLevelText, { color: level.color }]}>{level.zh}</Text>
                  </View>
                </View>
                <View style={styles.favoriteCoverTextBlock}>
                  <Text style={[styles.favoriteCoverName, styles.libraryNameText]} numberOfLines={1}>{roomName}</Text>
                  <Text style={styles.favoriteCoverMeta} numberOfLines={1}>
                    {roomArea}{distanceText ? ` · ${distanceText}` : ''}
                  </Text>
                </View>
              </LinearGradient>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

function ActiveSeatHomeCard({
  profile,
  rooms,
  onManage,
  onOpenRoom,
}: {
  profile: UserProfile;
  rooms: Room[];
  onManage: () => void;
  onOpenRoom: () => void | Promise<void>;
}) {
  const { styles } = useDesign();
  const { copy, language } = useI18n();
  const active = profile.active_session;
  if (!active) return null;

  const room = rooms.find((item) => item.room_id === active.room_id);
  const release = profile.active_release;
  const roomName = language === 'en'
    ? room?.name ?? release?.room_name ?? active.room_id
    : room?.name_zh ?? release?.room_name_zh ?? active.room_id;
  const statusText = seatSessionStatusLabel(active.status, copy);
  const releaseText = release
    ? `${copy.activeSeatReleaseSet}: ${formatTime(release.expected_release_at, language)} · ${peopleCountLabel(release.queue_count, language, copy)}`
    : copy.activeSeatHomeBody;

  return (
    <LinearGradient colors={['#0C6B8F', '#08876D', '#FF7A45']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.activeSeatCard}>
      <FloatingAccent style={styles.activeSeatBlobOne} duration={3600} />
      <FloatingAccent style={styles.activeSeatBlobTwo} delay={500} duration={4200} />
      <View style={styles.activeSeatTop}>
        <View style={styles.activeSeatIcon}>
          <CheckCircle2 color="#0C6B8F" size={24} strokeWidth={2.8} />
        </View>
        <View style={styles.flex}>
          <Text style={styles.activeSeatTitle}>{copy.activeSeatHomeTitle}</Text>
          <Text style={styles.activeSeatRoom}>{roomName}</Text>
        </View>
      </View>
      <Text style={styles.activeSeatBody}>{`${copy.seat} ${active.seat_number} · ${statusText}`}</Text>
      <Text style={styles.activeSeatMeta}>{releaseText}</Text>
      <View style={styles.activeSeatActionRow}>
        <Pressable style={styles.activeSeatButton} onPress={onManage}>
          <Clock3 color="#0C6B8F" size={16} strokeWidth={2.6} />
          <Text style={styles.activeSeatButtonText}>{copy.activeSeatManage}</Text>
        </Pressable>
        <Pressable style={styles.activeSeatGhostButton} onPress={onOpenRoom}>
          <Library color="#FFFFFF" size={16} strokeWidth={2.6} />
          <Text style={styles.activeSeatGhostText}>{copy.activeSeatOpenRoom}</Text>
        </Pressable>
      </View>
    </LinearGradient>
  );
}

function HomeQuickStart({
  onOpenFavoriteReleases,
  onChooseOtherRooms,
  onStartRegister,
}: {
  onOpenFavoriteReleases: () => void;
  onChooseOtherRooms: () => void;
  onStartRegister: () => void | Promise<void>;
}) {
  const { colors, styles, theme } = useDesign();
  const { copy } = useI18n();
  const [findChooserOpen, setFindChooserOpen] = useState(false);
  const items: Array<{
    icon: typeof Home;
    title: string;
    body: string;
    colors: readonly [string, string];
    iconBg: string;
    iconColor: string;
    titleColor: string;
    bodyColor: string;
    arrowColor: string;
    onPress: () => void;
  }> = [
    {
      icon: Search,
      title: copy.quickFindTitle,
      body: copy.quickFindBody,
      colors: theme.dark
        ? ['rgba(0, 104, 82, 0.96)', 'rgba(5, 53, 56, 0.86)']
        : ['rgba(218, 250, 241, 0.98)', 'rgba(174, 232, 216, 0.96)'],
      iconBg: theme.dark ? 'rgba(47, 255, 190, 0.18)' : 'rgba(13, 148, 136, 0.14)',
      iconColor: theme.dark ? '#55F0C1' : '#0F766E',
      titleColor: theme.dark ? '#FFFFFF' : '#064E3B',
      bodyColor: theme.dark ? 'rgba(255, 255, 255, 0.70)' : 'rgba(6, 78, 59, 0.70)',
      arrowColor: theme.dark ? '#55F0C1' : '#0F9F8F',
      onPress: () => setFindChooserOpen((value) => !value),
    },
    {
      icon: BadgeCheck,
      title: copy.quickRegisterTitle,
      body: copy.quickRegisterBody,
      colors: theme.dark
        ? ['rgba(64, 29, 128, 0.96)', 'rgba(20, 33, 92, 0.88)']
        : ['rgba(239, 233, 255, 0.98)', 'rgba(220, 211, 255, 0.96)'],
      iconBg: theme.dark ? 'rgba(171, 99, 255, 0.20)' : 'rgba(124, 58, 237, 0.14)',
      iconColor: theme.dark ? '#B56DFF' : '#7C3AED',
      titleColor: theme.dark ? '#FFFFFF' : '#3B2372',
      bodyColor: theme.dark ? 'rgba(255, 255, 255, 0.70)' : 'rgba(69, 49, 119, 0.70)',
      arrowColor: theme.dark ? '#C58BFF' : '#8B5CF6',
      onPress: () => {
        setFindChooserOpen(false);
        void onStartRegister();
      },
    },
  ];

  const handleFavoriteReleases = () => {
    setFindChooserOpen(false);
    onOpenFavoriteReleases();
  };

  const handleOtherRooms = () => {
    setFindChooserOpen(false);
    onChooseOtherRooms();
  };

  return (
    <View style={styles.quickStartBlock}>
      <View style={styles.quickStartHeaderRow}>
        <Text style={styles.sectionTitle}>{copy.quickStartTitle}</Text>
      </View>
      <View style={styles.quickActionCards}>
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <Pressable
              accessibilityLabel={`${item.title}. ${item.body}`}
              key={item.title}
              style={styles.quickActionCardPressable}
              onPress={item.onPress}
            >
              <LinearGradient colors={item.colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.quickActionCard}>
                <View style={[styles.quickActionGradientIcon, { backgroundColor: item.iconBg }]}>
                  <Icon color={item.iconColor} size={23} strokeWidth={2.7} />
                </View>
                <View style={styles.quickActionTextBlock}>
                  <Text style={[styles.quickActionGradientTitle, { color: item.titleColor }]} numberOfLines={1}>{item.title}</Text>
                  <Text style={[styles.quickActionGradientBody, { color: item.bodyColor }]} numberOfLines={1}>{item.body}</Text>
                </View>
                <ArrowRight color={item.arrowColor} size={18} strokeWidth={2.7} />
              </LinearGradient>
            </Pressable>
          );
        })}
      </View>
      <AnimatedReveal visible={findChooserOpen}>
        <View style={styles.quickFindChooser}>
          <View style={styles.quickFindChooserHeader}>
            <Search color={colors.secondary} size={18} strokeWidth={2.7} />
            <Text style={styles.quickFindChooserTitle}>{copy.quickFindChooserTitle}</Text>
          </View>
          <View style={styles.quickFindChoiceRow}>
            <Pressable style={styles.quickFindChoiceButton} onPress={handleFavoriteReleases}>
              <View style={[styles.quickFindChoiceIcon, { backgroundColor: colors.warningContainer }]}>
                <Star color={colors.warning} size={18} strokeWidth={2.8} />
              </View>
              <View style={styles.flex}>
                <Text style={styles.quickFindChoiceTitle}>{copy.quickFindFavoriteReleases}</Text>
                <Text style={styles.quickFindChoiceBody}>{copy.quickFindFavoriteReleasesBody}</Text>
              </View>
              <ArrowRight color={colors.secondary} size={16} strokeWidth={2.6} />
            </Pressable>
            <Pressable style={styles.quickFindChoiceButton} onPress={handleOtherRooms}>
              <View style={[styles.quickFindChoiceIcon, { backgroundColor: colors.primaryContainer }]}>
                <Library color={colors.primary} size={18} strokeWidth={2.8} />
              </View>
              <View style={styles.flex}>
                <Text style={styles.quickFindChoiceTitle}>{copy.quickFindOtherRooms}</Text>
                <Text style={styles.quickFindChoiceBody}>{copy.quickFindOtherRoomsBody}</Text>
              </View>
              <ArrowRight color={colors.secondary} size={16} strokeWidth={2.6} />
            </Pressable>
          </View>
        </View>
      </AnimatedReveal>
    </View>
  );
}

function GuestReadOnlyBanner() {
  const { colors, styles } = useDesign();
  const { copy } = useI18n();
  return (
    <View style={styles.guestReadOnlyBanner}>
      <View style={styles.guestReadOnlyIcon}>
        <TriangleAlert color={colors.warning} size={18} strokeWidth={2.8} />
      </View>
      <Text style={styles.guestReadOnlyText}>{copy.guestReadOnlyBanner}</Text>
    </View>
  );
}

function HomeSearchHero({
  search,
  greeting,
  headline,
  areaFilter,
  areaFilterLabel,
  areaDropdownOpen,
  onSearch,
  onToggleAreaDropdown,
}: {
  search: string;
  greeting: string;
  headline: readonly string[];
  areaFilter: AreaFilter;
  areaFilterLabel: string;
  areaDropdownOpen: boolean;
  onSearch: (value: string) => void;
  onToggleAreaDropdown: () => void;
}) {
  const { colors, theme, styles } = useDesign();
  const { copy } = useI18n();
  const heroImage = theme.dark ? homeSearchHeroDark : homeSearchHeroLight;
  const heroOverlay = theme.dark
    ? (['rgba(3, 7, 18, 0.10)', 'rgba(4, 9, 21, 0.42)', 'rgba(4, 9, 18, 0.82)'] as const)
    : (['rgba(255, 255, 255, 0.18)', 'rgba(248, 252, 255, 0.52)', 'rgba(247, 252, 255, 0.92)'] as const);
  const titleColor = theme.dark ? '#FFFFFF' : '#08233D';
  const mutedColor = theme.dark ? 'rgba(237, 247, 255, 0.72)' : 'rgba(8, 35, 61, 0.62)';
  const activeArea = areaFilter !== 'all';

  return (
    <View style={styles.homeSearchHero}>
      <Image source={heroImage} style={[styles.homeSearchHeroImage, theme.dark && styles.homeSearchHeroImageDark]} />
      <LinearGradient colors={heroOverlay} start={{ x: 1, y: 0 }} end={{ x: 0, y: 1 }} style={styles.homeSearchHeroOverlay}>
        <View style={styles.homeSearchTextBlock}>
          <View style={styles.homeSearchSloganRow}>
            <Text style={styles.homeSearchGreetingEmoji}>👋</Text>
            <Text style={[styles.homeSearchSlogan, { color: mutedColor }]} numberOfLines={1}>{greeting}</Text>
          </View>
          <View>
            <Text style={[styles.homeSearchTitle, { color: titleColor }]}>{headline[0]}</Text>
            <Text style={[styles.homeSearchTitle, { color: titleColor }]}>{headline[1] ?? ''}</Text>
          </View>
        </View>

        <View style={styles.homeSearchBox}>
          <Search color={theme.dark ? 'rgba(237, 247, 255, 0.72)' : 'rgba(8, 35, 61, 0.58)'} size={19} />
          <TextInput
            value={search}
            onChangeText={onSearch}
            placeholder={copy.searchPlaceholder}
            placeholderTextColor={theme.dark ? 'rgba(237, 247, 255, 0.58)' : 'rgba(8, 35, 61, 0.48)'}
            style={[styles.homeSearchInput, { color: titleColor }]}
          />
        </View>

        <View style={styles.homeSearchAreaRow}>
          <View style={styles.homeSearchAreaPill}>
            <MapPin color={theme.dark ? '#8FE7FF' : colors.primary} size={16} strokeWidth={2.5} />
            <View style={styles.homeSearchAreaTextBlock}>
              <Text style={[styles.homeSearchAreaLabel, { color: mutedColor }]}>{copy.homeSearchLocationLabel}</Text>
              <Text style={[styles.homeSearchAreaValue, { color: titleColor }]} numberOfLines={1}>{areaFilterLabel}</Text>
            </View>
          </View>
          <Pressable
            accessibilityLabel={`${copy.homeSearchOtherAreas}: ${areaFilterLabel}`}
            accessibilityRole="button"
            accessibilityState={{ expanded: areaDropdownOpen, selected: activeArea }}
            style={[styles.homeSearchAreaButton, activeArea && styles.homeSearchAreaButtonActive]}
            onPress={onToggleAreaDropdown}
          >
            <SlidersHorizontal color={activeArea ? colors.secondary : theme.dark ? '#8FE7FF' : colors.primary} size={16} strokeWidth={2.6} />
            <Text style={[styles.homeSearchAreaButtonText, activeArea && styles.homeSearchAreaButtonTextActive]}>{copy.homeSearchOtherAreas}</Text>
            <ChevronDown color={activeArea ? colors.secondary : theme.dark ? '#8FE7FF' : colors.primary} size={15} style={areaDropdownOpen ? styles.chevronOpen : undefined} />
          </Pressable>
        </View>
      </LinearGradient>
    </View>
  );
}

function HomeScreen({
  rooms,
  favoriteRooms,
  totalRooms,
  search,
  areaFilter,
  areaFilterLabel,
  areaGroups,
  areaDropdownOpen,
  sortMode,
  userLocation,
  locationBusy,
  guestMode,
  currentUser,
  profile,
  roomCoverSource,
  onSearch,
  onToggleAreaDropdown,
  onAreaFilter,
  onSortMode,
  onRoomPress,
  onToggleFavorite,
  onOpenFavoriteReleases,
  onBrowseQuietRooms,
  onOpenCurrentSeatRoom,
  onManageCurrentSeat,
}: {
  rooms: Room[];
  favoriteRooms: Room[];
  totalRooms: number;
  search: string;
  areaFilter: AreaFilter;
  areaFilterLabel: string;
  areaGroups: AreaGroup[];
  areaDropdownOpen: boolean;
  sortMode: SortMode;
  userLocation: Coordinates | null;
  locationBusy: boolean;
  guestMode: boolean;
  currentUser: AppUser | null;
  profile: UserProfile | null;
  roomCoverSource: RoomCoverResolver;
  onSearch: (value: string) => void;
  onToggleAreaDropdown: () => void;
  onAreaFilter: (value: AreaFilter) => void;
  onSortMode: (value: SortMode) => void;
  onRoomPress: (room: Room, mode?: RoomMode) => void;
  onToggleFavorite: (room: Room) => void;
  onOpenFavoriteReleases: () => void;
  onBrowseQuietRooms: () => void;
  onOpenCurrentSeatRoom: () => void | Promise<void>;
  onManageCurrentSeat: () => void;
}) {
  const { styles } = useDesign();
  const { copy, language } = useI18n();
  const scrollRef = useRef<ScrollView>(null);
  const roomsSectionY = useRef(0);
  const [sloganIndex] = useState(() => Math.floor(Math.random() * 1000));
  const [roomPickMode, setRoomPickMode] = useState<RoomMode>('register');
  const [roomListHint, setRoomListHint] = useState('');
  const [sortToastLabel, setSortToastLabel] = useState('');
  const sortToastAnim = useRef(new Animated.Value(0)).current;
  const hasSearch = search.trim().length > 0;
  const roomCountLabel = rooms.length === totalRooms ? `${totalRooms} ${copy.roomsUnit}` : `${rooms.length}/${totalRooms} ${copy.roomsUnit}`;
  const heroName = homeDisplayName(currentUser, guestMode, copy);
  const heroGreeting = language === 'en' ? `${homeGreeting(copy)}, ${heroName}!` : `${homeGreeting(copy)}，${heroName}！`;
  const heroHeadline = homeHeroHeadline(copy, sloganIndex);
  const showSortToast = useCallback(
    (mode: SortMode) => {
      const label =
        mode === 'least'
          ? copy.sortLeast
          : mode === 'most'
            ? copy.sortMost
            : mode === 'nearest'
              ? copy.sortNearest
              : copy.sortDefault;
      setSortToastLabel(label);
      sortToastAnim.stopAnimation();
      sortToastAnim.setValue(0);
      Animated.sequence([
        Animated.timing(sortToastAnim, {
          toValue: 1,
          duration: 160,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.delay(650),
        Animated.timing(sortToastAnim, {
          toValue: 0,
          duration: 170,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start(({ finished }) => {
        if (finished) setSortToastLabel('');
      });
    },
    [copy.sortDefault, copy.sortLeast, copy.sortMost, copy.sortNearest, sortToastAnim],
  );
  const handleSortMode = useCallback(
    (mode: SortMode) => {
      showSortToast(mode);
      void onSortMode(mode);
    },
    [onSortMode, showSortToast],
  );

  const scrollToRoomList = useCallback((mode: RoomMode, hint: string) => {
    setRoomPickMode(mode);
    setRoomListHint(hint);
    requestAnimationFrame(() => {
      scrollRef.current?.scrollTo({ y: Math.max(0, roomsSectionY.current - 16), animated: true });
    });
  }, []);

  return (
    <ScrollView ref={scrollRef} showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
      <HomeSearchHero
        search={search}
        greeting={heroGreeting}
        headline={heroHeadline}
        areaFilter={areaFilter}
        areaFilterLabel={areaFilterLabel}
        areaDropdownOpen={areaDropdownOpen}
        onSearch={onSearch}
        onToggleAreaDropdown={onToggleAreaDropdown}
      />

      <AreaFilterDropdown
        value={areaFilter}
        groups={areaGroups}
        open={areaDropdownOpen}
        onSelect={onAreaFilter}
      />

      {profile?.active_session ? (
        <ActiveSeatHomeCard
          profile={profile}
          rooms={rooms}
          onManage={onManageCurrentSeat}
          onOpenRoom={onOpenCurrentSeatRoom}
        />
      ) : null}

      {!hasSearch && !guestMode ? (
        <HomeFavoriteRooms
          rooms={favoriteRooms}
          userLocation={userLocation}
          roomCoverSource={roomCoverSource}
          onRoomPress={onRoomPress}
          onBrowseQuietRooms={onBrowseQuietRooms}
        />
      ) : null}

      {!hasSearch && !guestMode ? (
        <HomeQuickStart
          onOpenFavoriteReleases={onOpenFavoriteReleases}
          onChooseOtherRooms={() => scrollToRoomList('find', copy.quickFindRoomPrompt)}
          onStartRegister={() => scrollToRoomList('register', copy.quickRegisterRoomPrompt)}
        />
      ) : null}

      {guestMode ? <GuestReadOnlyBanner /> : null}

      <View
        style={styles.sectionHeader}
        onLayout={(event) => {
          roomsSectionY.current = event.nativeEvent.layout.y;
        }}
      >
        <View style={styles.roomsTitleRow}>
          <Text style={styles.sectionTitle}>{copy.rooms}</Text>
          <Text style={styles.mutedText}>{roomCountLabel}</Text>
        </View>
        <View style={styles.roomsSortCluster}>
          {sortToastLabel ? (
            <Animated.View
              pointerEvents="none"
              style={[
                styles.sortToast,
                {
                  opacity: sortToastAnim,
                  transform: [
                    {
                      translateY: sortToastAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [-6, 0],
                      }),
                    },
                    {
                      scale: sortToastAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0.96, 1],
                      }),
                    },
                  ],
                },
              ]}
            >
              <Text style={styles.sortToastText}>{sortToastLabel}</Text>
            </Animated.View>
          ) : null}
          <SortControls value={sortMode} locationBusy={locationBusy} onChange={handleSortMode} />
        </View>
      </View>
      <AnimatedReveal visible={Boolean(roomListHint)}>
        {roomListHint ? <InfoStrip text={roomListHint} /> : null}
      </AnimatedReveal>
      {rooms.length === 0 ? <EmptyState text={copy.noRooms} /> : null}
      {rooms.map((room) => (
        <RoomCard
          key={room.room_id}
          room={room}
          distanceText={formatDistance(distanceForRoom(room, userLocation), language)}
          guestMode={guestMode}
          roomCoverSource={roomCoverSource}
          onPress={() => onRoomPress(room, roomPickMode)}
          onToggleFavorite={() => onToggleFavorite(room)}
        />
      ))}
    </ScrollView>
  );
}

function RoomScreen({
  room,
  rooms,
  mode,
  seatMap,
  selectedSeat,
  seatPhotoUri,
  releases,
  currentUser,
  busy,
  onMode,
  onSelectRoom,
  onSelectSeat,
  onPickSeatPhoto,
  onCaptureSeatPhoto,
  onRegisterSeat,
  onReportOccupancy,
  onQueue,
  onAccept,
  onCancel,
  onConfirm,
}: {
  room: Room;
  rooms: Room[];
  mode: RoomMode;
  seatMap: SeatChoice[];
  selectedSeat: number | null;
  seatPhotoUri: string | null;
  releases: ReleaseOffer[];
  currentUser: AppUser | null;
  busy: string | null;
  onMode: (mode: RoomMode) => void;
  onSelectRoom: (room: Room) => void;
  onSelectSeat: (seat: number) => void;
  onPickSeatPhoto: () => void;
  onCaptureSeatPhoto: () => void;
  onRegisterSeat: () => void;
  onReportOccupancy: (level: Level) => void;
  onQueue: (release: ReleaseOffer) => void;
  onAccept: (release: ReleaseOffer) => void;
  onCancel: (release: ReleaseOffer) => void;
  onConfirm: (release: ReleaseOffer) => void;
}) {
  const { levelCopy, styles } = useDesign();
  const { copy, language } = useI18n();
  const scrollRef = useRef<ScrollView>(null);
  const releaseSectionY = useRef(0);
  const currentRoomOpen = roomIsOpen(room);
  const needsSeatPhoto = Boolean(selectedSeat && !currentUser?.is_student_verified && !seatPhotoUri);
  const registerSeatLabel =
    busy === 'registerSeat'
      ? copy.registerBusy
      : !selectedSeat
        ? copy.selectSeatFirst
        : needsSeatPhoto
          ? copy.selectSeatPhotoFirst
          : `${copy.registerSeat} ${selectedSeat}`;
  const scrollToReleases = () => {
    scrollRef.current?.scrollTo({ y: Math.max(0, releaseSectionY.current - 14), animated: true });
  };
  const occupancyReportCard = (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{copy.fieldOccupancyReport}</Text>
      <Text style={styles.cardText}>{copy.fieldOccupancyDescription}</Text>
      <View style={styles.levelRow}>
        {(['low', 'medium', 'high'] as Level[]).map((level) => (
          <Pressable
            key={level}
            disabled={!currentRoomOpen}
            style={[styles.levelButton, { backgroundColor: levelCopy[level].bg }, !currentRoomOpen && styles.disabledButton]}
            onPress={() => onReportOccupancy(level)}
          >
            <Text style={[styles.levelText, { color: levelCopy[level].color }]}>{levelCopy[level].zh}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );

  return (
    <ScrollView ref={scrollRef} showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
      <RoomIntro room={room} />

      <Text style={styles.smallLabel}>{copy.switchRoom}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.roomSwitcher}>
        {rooms.map((item) => (
          <Pressable
            key={item.room_id}
            style={[styles.roomSwitchChip, item.room_id === room.room_id && styles.roomSwitchChipActive]}
            onPress={() => onSelectRoom(item)}
          >
            <Text style={[styles.roomSwitchText, styles.libraryNameText, item.room_id === room.room_id && styles.roomSwitchTextActive]}>
              {language === 'en' ? item.name : item.name_zh}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <View style={styles.segment}>
        <SegmentButton active={mode === 'register'} label={copy.registerSeat} onPress={() => onMode('register')} />
        <SegmentButton active={mode === 'find'} label={copy.findSeat} onPress={() => onMode('find')} />
      </View>

      <RoomModeGuide mode={mode} />
      {!currentRoomOpen ? <OpeningHoursNotice status={room.opening_status} /> : null}

      {mode === 'find' ? (
        <Pressable
          accessibilityLabel={`${copy.findShortcutTitle}. ${copy.findShortcutBody}. ${copy.findShortcutAction}`}
          style={styles.findShortcutCard}
          onPress={scrollToReleases}
        >
          <View style={styles.findShortcutIcon}>
            <Flame color="#E04435" size={22} strokeWidth={2.7} />
          </View>
          <View style={styles.flex}>
            <Text style={styles.findShortcutTitle}>{copy.findShortcutTitle}</Text>
            <Text style={styles.findShortcutBody} numberOfLines={1}>{copy.findShortcutBody}</Text>
          </View>
          <View style={styles.findShortcutBadge}>
            <Text style={styles.findShortcutBadgeText}>{releases.length}</Text>
          </View>
        </Pressable>
      ) : null}

      {mode === 'register' ? (
        <View style={styles.stack}>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{copy.privateSeatRegistration}</Text>
            <Text style={styles.cardText}>{copy.privateSeatDescription}</Text>
            {currentUser?.is_student_verified ? (
              <InfoStrip text={copy.verifiedSeatExempt} />
            ) : (
              <InfoStrip text={copy.seatPhotoRequired} />
            )}
            <SeatGrid seats={seatMap} selectedSeat={selectedSeat} onSelectSeat={onSelectSeat} />
            {!currentUser?.is_student_verified ? (
              <UploadBox
                title={copy.seatPhoto}
                value={seatPhotoUri}
                busy={busy === 'pick-seat' || busy === 'capture-seat'}
                onPick={onPickSeatPhoto}
                onCapture={onCaptureSeatPhoto}
              />
            ) : null}
            <PrimaryAction
              icon={CheckCircle2}
              label={registerSeatLabel}
              disabled={!currentRoomOpen || !selectedSeat || busy === 'registerSeat' || (!currentUser?.is_student_verified && !seatPhotoUri)}
              onPress={onRegisterSeat}
            />
          </View>
          {occupancyReportCard}
        </View>
      ) : (
        <View style={styles.stack}>
          <View
            onLayout={(event) => {
              releaseSectionY.current = event.nativeEvent.layout.y;
            }}
          >
            <Text style={styles.sectionTitle}>{copy.roomReleasesTitle}</Text>
          </View>
          {releases.length === 0 ? <EmptyState text={copy.noSeatReleases} /> : null}
          {releases.map((release) => (
            <ReleaseCard
              key={release.release_id}
              release={release}
              currentUser={currentUser}
              busy={busy}
              onQueue={() => onQueue(release)}
              onAccept={() => onAccept(release)}
              onCancel={() => onCancel(release)}
              onConfirm={() => onConfirm(release)}
            />
          ))}
        </View>
      )}
    </ScrollView>
  );
}

function RoomModeGuide({ mode }: { mode: RoomMode }) {
  const { colors, styles } = useDesign();
  const { copy } = useI18n();
  const isRegister = mode === 'register';
  const Icon = isRegister ? CheckCircle2 : UsersRound;
  const accent = isRegister
    ? { color: colors.primary, bg: 'rgba(47, 128, 237, 0.15)' }
    : { color: '#15956D', bg: 'rgba(39, 174, 96, 0.15)' };
  const checklist: Array<{ icon: typeof Home; label: string; color: string; bg: string }> = isRegister
    ? [
        { icon: ShieldCheck, label: copy.modeChecklistPrivacy, color: colors.primary, bg: 'rgba(47, 128, 237, 0.15)' },
        { icon: BookOpen, label: copy.modeChecklistPhoto, color: '#15956D', bg: 'rgba(39, 174, 96, 0.15)' },
        { icon: Clock3, label: copy.modeChecklistTenMinutes, color: '#E04435', bg: 'rgba(239, 68, 68, 0.14)' },
      ]
    : [
        { icon: CircleGauge, label: copy.modeChecklistReport, color: colors.warning, bg: colors.warningContainer },
        { icon: UsersRound, label: copy.modeChecklistQueue, color: '#15956D', bg: 'rgba(39, 174, 96, 0.15)' },
        { icon: CheckCircle2, label: copy.modeChecklistConfirm, color: colors.primary, bg: 'rgba(47, 128, 237, 0.15)' },
      ];

  return (
    <View style={styles.modeGuide}>
      <View style={[styles.modeGuideIcon, { backgroundColor: accent.bg }]}>
        <Icon color={accent.color} size={22} strokeWidth={2.5} />
      </View>
      <View style={styles.flex}>
        <Text style={styles.modeGuideTitle}>{isRegister ? copy.modeGuideRegisterTitle : copy.modeGuideFindTitle}</Text>
        <Text style={styles.modeGuideBody} numberOfLines={2}>{isRegister ? copy.modeGuideRegisterBody : copy.modeGuideFindBody}</Text>
        <View style={styles.modeGuideChips}>
          {checklist.map((item) => {
            const ItemIcon = item.icon;
            return (
              <View key={item.label} style={styles.modeGuideChip}>
                <View style={[styles.modeGuideChipIcon, { backgroundColor: item.bg }]}>
                  <ItemIcon color={item.color} size={13} strokeWidth={2.6} />
                </View>
                <Text style={styles.modeGuideChipText}>{item.label}</Text>
              </View>
            );
          })}
        </View>
      </View>
    </View>
  );
}

function ReleasesScreen({
  releases,
  currentUser,
  favoriteRoomCount,
  notificationPermissionState,
  notificationSettings,
  busy,
  demoUser,
  onNotificationSettings,
  onCompleteDemo,
  onQueue,
  onAccept,
  onCancel,
  onConfirm,
}: {
  releases: ReleaseOffer[];
  currentUser: AppUser | null;
  favoriteRoomCount: number;
  notificationPermissionState: NotificationPermissionState;
  notificationSettings: ReleaseNotificationSettings;
  busy: string | null;
  demoUser: boolean;
  onNotificationSettings: (settings: ReleaseNotificationSettings) => void;
  onCompleteDemo: () => void;
  onQueue: (release: ReleaseOffer) => void;
  onAccept: (release: ReleaseOffer) => void;
  onCancel: (release: ReleaseOffer) => void;
  onConfirm: (release: ReleaseOffer) => void;
}) {
  const { styles } = useDesign();
  const { copy } = useI18n();
  const [notificationPanelOpen, setNotificationPanelOpen] = useState(false);
  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
      <View style={styles.releaseHeaderRow}>
        <View style={styles.releaseHeaderText}>
          <Text style={styles.screenTitle}>{copy.releasesTitle}</Text>
          <Text style={styles.screenSubtitle} numberOfLines={2}>{copy.releasesSubtitle}</Text>
        </View>
        <ReleaseNotificationTrigger
          enabled={notificationSettings.enabled}
          open={notificationPanelOpen}
          onPress={() => setNotificationPanelOpen((value) => !value)}
        />
      </View>
      <InfoStrip text={copy.releaseFavoriteOnlyHint} />
      <AnimatedReveal visible={notificationPanelOpen}>
        <ReleaseNotificationSettingsCard
          settings={notificationSettings}
          permissionState={notificationPermissionState}
          favoriteRoomCount={favoriteRoomCount}
          saving={busy === 'notification-settings'}
          onClose={() => setNotificationPanelOpen(false)}
          onSave={onNotificationSettings}
        />
      </AnimatedReveal>
      {demoUser && !IS_SCRIPTED_DEMO_ROUTE ? <DemoAssistCard busy={busy === 'demoComplete'} onCompleteDemo={onCompleteDemo} /> : null}
      {releases.length === 0 ? <ReleaseEmptyState /> : null}
      {releases.map((release) => (
        <ReleaseCard
          key={release.release_id}
          release={release}
          currentUser={currentUser}
          busy={busy}
          onQueue={() => onQueue(release)}
          onAccept={() => onAccept(release)}
          onCancel={() => onCancel(release)}
          onConfirm={() => onConfirm(release)}
        />
      ))}
    </ScrollView>
  );
}

function ReleaseNotificationTrigger({
  enabled,
  open,
  onPress,
}: {
  enabled: boolean;
  open: boolean;
  onPress: () => void;
}) {
  const { colors, styles } = useDesign();
  const { copy } = useI18n();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ expanded: open, checked: enabled }}
      accessibilityLabel={copy.releaseNotifyTitle}
      style={[
        styles.releaseNotifyTrigger,
        enabled ? styles.releaseNotifyTriggerEnabled : styles.releaseNotifyTriggerDisabled,
        open && styles.releaseNotifyTriggerOpen,
      ]}
      onPress={onPress}
    >
      <Bell color={enabled ? colors.success : colors.error} size={24} strokeWidth={2.8} />
      <View style={[styles.releaseNotifyTriggerDot, enabled ? styles.releaseNotifyTriggerDotEnabled : styles.releaseNotifyTriggerDotDisabled]} />
    </Pressable>
  );
}

function ReleaseNotificationSettingsCard({
  settings,
  permissionState,
  favoriteRoomCount,
  saving,
  onClose,
  onSave,
}: {
  settings: ReleaseNotificationSettings;
  permissionState: NotificationPermissionState;
  favoriteRoomCount: number;
  saving: boolean;
  onClose: () => void;
  onSave: (settings: ReleaseNotificationSettings) => void;
}) {
  const { colors, surfaceGradient, styles } = useDesign();
  const { copy, language } = useI18n();
  const [draft, setDraft] = useState<ReleaseNotificationSettings>(() => normalizeReleaseNotificationSettings(settings));

  useEffect(() => {
    setDraft(normalizeReleaseNotificationSettings(settings));
  }, [settings]);

  const startValid = isValidTimeValue(draft.start_time);
  const endValid = isValidTimeValue(draft.end_time);
  const canSave = startValid && endValid && draft.days.length > 0 && !saving;
  const permissionText =
    permissionState === 'granted'
      ? copy.releaseNotifyPermissionGranted
      : permissionState === 'denied'
        ? copy.releaseNotifyPermissionDenied
        : copy.releaseNotifyPermissionWeb;

  const updateDraft = (patch: Partial<ReleaseNotificationSettings>) => {
    setDraft((current) => ({ ...current, ...patch }));
  };

  const toggleDay = (day: WeekdayKey) => {
    setDraft((current) => {
      const hasDay = current.days.includes(day);
      const nextDays = hasDay ? current.days.filter((item) => item !== day) : [...current.days, day];
      return {
        ...current,
        days: nextDays.length ? WEEKDAY_OPTIONS.filter((item) => nextDays.includes(item)) : current.days,
      };
    });
  };

  return (
    <LinearGradient colors={surfaceGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.notificationSettingsCard}>
      <View style={styles.notificationSettingsHeaderRow}>
        <Pressable
          accessibilityRole="switch"
          accessibilityState={{ checked: draft.enabled }}
          accessibilityLabel={copy.releaseNotifyTitle}
          style={styles.notificationSettingsHeader}
          onPress={() => updateDraft({ enabled: !draft.enabled })}
        >
          <View style={[styles.notificationSettingsIcon, draft.enabled ? styles.notificationSettingsIconEnabled : styles.notificationSettingsIconDisabled]}>
            <Bell color={draft.enabled ? colors.success : colors.error} size={22} strokeWidth={2.6} />
          </View>
          <View style={styles.flex}>
            <Text style={styles.cardTitle}>{copy.releaseNotifyTitle}</Text>
            <Text style={styles.cardText} numberOfLines={2}>{copy.releaseNotifyBody}</Text>
          </View>
          <NotificationToggleSwitch enabled={draft.enabled} />
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel={copy.hideNotifications} style={styles.notificationSettingsClose} onPress={onClose}>
          <XCircle color={colors.muted} size={21} strokeWidth={2.4} />
        </Pressable>
      </View>

      <View style={styles.notificationMetaGrid}>
        <View style={styles.notificationMetaChip}>
          <Star color={colors.warning} size={15} strokeWidth={2.6} />
          <Text style={styles.notificationMetaText}>{copy.releaseNotifyFavoriteRooms} {favoriteRoomCount}</Text>
        </View>
        <View style={styles.notificationMetaChip}>
          <Clock3 color={colors.primary} size={15} strokeWidth={2.6} />
          <Text style={styles.notificationMetaText}>{notificationScheduleSummary(draft, language, copy)}</Text>
        </View>
        <View style={styles.notificationMetaChip}>
          <ShieldCheck color={permissionState === 'denied' ? colors.warning : colors.success} size={15} strokeWidth={2.6} />
          <Text style={styles.notificationMetaText}>{permissionText}</Text>
        </View>
      </View>

      <View style={styles.notificationSectionBlock}>
        <Text style={styles.smallLabel}>{copy.releaseNotifyDays}</Text>
        <View style={styles.weekdayChipRow}>
          {WEEKDAY_OPTIONS.map((day) => {
            const active = draft.days.includes(day);
            return (
              <Pressable
                key={day}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                style={[styles.weekdayChip, active && styles.weekdayChipActive]}
                onPress={() => toggleDay(day)}
              >
                <Text style={[styles.weekdayChipText, active && styles.weekdayChipTextActive]}>{weekdayLabel(day, language)}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.notificationTimeRow}>
        <View style={styles.flex}>
          <Input label={copy.releaseNotifyStart} value={draft.start_time} onChangeText={(value) => updateDraft({ start_time: value })} placeholder="15:00" />
        </View>
        <View style={styles.flex}>
          <Input label={copy.releaseNotifyEnd} value={draft.end_time} onChangeText={(value) => updateDraft({ end_time: value })} placeholder="22:00" />
        </View>
      </View>
      {startValid && endValid ? null : <InfoStrip tone="warning" text={copy.releaseNotifyInvalid} />}
      <PrimaryAction
        icon={Save}
        label={saving ? copy.processing : copy.releaseNotifySave}
        disabled={!canSave}
        onPress={() => onSave(normalizeReleaseNotificationSettings(draft))}
      />
    </LinearGradient>
  );
}

function NotificationToggleSwitch({ enabled }: { enabled: boolean }) {
  const { styles } = useDesign();
  return (
    <View style={[styles.notificationSwitchTrack, enabled && styles.notificationSwitchTrackActive]}>
      <View style={[styles.notificationSwitchThumb, enabled && styles.notificationSwitchThumbActive]} />
    </View>
  );
}

function ReleaseEmptyState() {
  const { colors, styles } = useDesign();
  const { copy } = useI18n();
  const items: Array<{ icon: typeof Home; label: string; color: string; bg: string }> = [
    { icon: Star, label: copy.releaseEmptyFavorite, color: colors.warning, bg: colors.warningContainer },
    { icon: ShieldCheck, label: copy.releaseEmptyStudent, color: '#15956D', bg: 'rgba(39, 174, 96, 0.15)' },
    { icon: UsersRound, label: copy.releaseEmptyQueue, color: colors.primary, bg: 'rgba(47, 128, 237, 0.15)' },
  ];

  return (
    <View style={styles.releaseEmptyCard}>
      <FloatingAccent style={styles.releaseEmptyBlobOne} duration={3600} />
      <FloatingAccent style={styles.releaseEmptyBlobTwo} delay={650} duration={4200} />
      <View style={styles.releaseEmptyHeroRow}>
        <View style={styles.releaseEmptyHeroIcon}>
          <Bell color="#E04435" size={25} strokeWidth={2.5} />
        </View>
        <View style={styles.flex}>
          <Text style={styles.releaseEmptyTitle}>{copy.releaseEmptyTitle}</Text>
          <Text style={styles.releaseEmptyBody} numberOfLines={2}>{copy.releaseEmptyBody}</Text>
        </View>
      </View>
      <View style={styles.releaseEmptyGrid}>
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <View key={item.label} style={styles.releaseEmptyItem}>
              <View style={[styles.releaseEmptyItemIcon, { backgroundColor: item.bg }]}>
                <Icon color={item.color} size={17} strokeWidth={2.4} />
              </View>
              <Text style={styles.releaseEmptyItemText}>{item.label}</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

type ProfilePanelKey = 'student' | 'seat' | 'release';

function ProfileScreen({
  profile,
  currentUser,
  activeSeatRoom,
  avatarUri,
  avatarDraftUri,
  avatarDraftSize,
  avatarCrop,
  hasCustomAvatar,
  studentCardUri,
  releaseMinutes,
  appealReason,
  busy,
  guestMode,
  demoUser,
  onReleaseMinutes,
  onReleaseSeat,
  onAvatarCrop,
  onPickAvatar,
  onSaveAvatar,
  onCancelAvatarDraft,
  onRemoveAvatar,
  onPickStudentCard,
  onCaptureStudentCard,
  onVerifyStudent,
  onConfirm,
  onReportRecord,
  onAppealReason,
  onSubmitAppeal,
  onCompleteDemo,
  onExitGuest,
}: {
  profile: UserProfile | null;
  currentUser: AppUser | null;
  activeSeatRoom: Room | null;
  avatarUri: string | null;
  avatarDraftUri: string | null;
  avatarDraftSize: ImageSize | null;
  avatarCrop: AvatarCropState;
  hasCustomAvatar: boolean;
  studentCardUri: string | null;
  releaseMinutes: string;
  appealReason: string;
  busy: string | null;
  guestMode: boolean;
  demoUser: boolean;
  onReleaseMinutes: (value: string) => void;
  onReleaseSeat: () => void;
  onAvatarCrop: (value: AvatarCropState) => void;
  onPickAvatar: () => void;
  onSaveAvatar: () => void;
  onCancelAvatarDraft: () => void;
  onRemoveAvatar: () => void;
  onPickStudentCard: () => void;
  onCaptureStudentCard: () => void;
  onVerifyStudent: () => void;
  onConfirm: (release: ReleaseOffer) => void;
  onReportRecord: (record: HandoverRecord, targetUserId: string) => void;
  onAppealReason: (value: string) => void;
  onSubmitAppeal: () => void;
  onCompleteDemo: () => void;
  onExitGuest: () => void | Promise<void>;
}) {
  const { colors, styles } = useDesign();
  const { copy, language } = useI18n();
  const [activeProfilePanel, setActiveProfilePanel] = useState<ProfilePanelKey | null>(null);
  const [pendingProfilePanel, setPendingProfilePanel] = useState<ProfilePanelKey | null>(null);
  const [profilePanelSwitching, setProfilePanelSwitching] = useState(false);
  const toggleProfilePanel = (panel: ProfilePanelKey) => {
    if (profilePanelSwitching) {
      setPendingProfilePanel((current) => (current === panel ? null : panel));
      return;
    }
    if (activeProfilePanel === panel) {
      setPendingProfilePanel(null);
      setActiveProfilePanel(null);
      return;
    }
    if (activeProfilePanel) {
      setPendingProfilePanel(panel);
      setProfilePanelSwitching(true);
      setActiveProfilePanel(null);
      return;
    }
    setPendingProfilePanel(null);
    setActiveProfilePanel(panel);
  };
  const handleProfilePanelExitComplete = () => {
    if (!profilePanelSwitching) return;
    const nextPanel = pendingProfilePanel;
    setPendingProfilePanel(null);
    setProfilePanelSwitching(false);
    if (nextPanel) setActiveProfilePanel(nextPanel);
  };

  useEffect(() => {
    setActiveProfilePanel(null);
    setPendingProfilePanel(null);
    setProfilePanelSwitching(false);
  }, [currentUser?.user_id]);

  if (guestMode) return <GuestProfileScreen onExitGuest={onExitGuest} onDownloadApp={openAndroidAppDownload} />;
  if (!currentUser || !profile) return <EmptyState text={copy.profileLoading} />;
  const active = profile.active_session;
  const activeRelease = profile.active_release;
  const initials = initialsForUser(currentUser, 'ES');
  const currentSeatSummary = active ? `${copy.seat} ${active.seat_number}` : language === 'en' ? 'Not registered' : '未登記座位';
  const studentVerificationExpanded = activeProfilePanel === 'student';
  const currentSeatExpanded = activeProfilePanel === 'seat';
  const releaseControlExpanded = activeProfilePanel === 'release';
  const parsedReleaseMinutes = Number.parseInt(releaseMinutes, 10);
  const minimumReleaseMinutes = IS_SCRIPTED_DEMO_ROUTE ? DEMO_MIN_RELEASE_MINUTES : MIN_RELEASE_MINUTES;
  const releaseMinutesMax = IS_SCRIPTED_DEMO_ROUTE ? MAX_RELEASE_MINUTES : releaseMinutesLimitForRoom(activeSeatRoom);
  const effectiveReleaseUpperBound = Math.max(minimumReleaseMinutes, releaseMinutesMax);
  const normalizedReleaseMinutes = Number.isFinite(parsedReleaseMinutes)
    ? Math.max(minimumReleaseMinutes, Math.min(effectiveReleaseUpperBound, parsedReleaseMinutes))
    : minimumReleaseMinutes;
  const releaseLimitText = releaseMinutesMax < minimumReleaseMinutes
    ? copy.releaseMinutesTooLateHint
    : releaseMinutesMax < MAX_RELEASE_MINUTES
      ? copy.releaseMinutesCloseLimitHint.replace('{minutes}', String(releaseMinutesMax))
      : copy.releaseMinutesLimitHint;
  const handleReleaseMinutesChange = (value: string) => {
    const digits = value.replace(/[^\d]/g, '');
    if (!digits) {
      onReleaseMinutes('');
      return;
    }
    const nextValue = Number.parseInt(digits, 10);
    if (!Number.isFinite(nextValue)) {
      onReleaseMinutes(String(minimumReleaseMinutes));
      return;
    }
    onReleaseMinutes(String(Math.min(effectiveReleaseUpperBound, Math.max(0, nextValue))));
  };
  const adjustReleaseMinutes = (delta: number) => {
    onReleaseMinutes(String(Math.max(minimumReleaseMinutes, Math.min(effectiveReleaseUpperBound, normalizedReleaseMinutes + delta))));
  };
  const renderReleaseControls = (canSubmit: boolean) => {
    const releaseCanSubmit = canSubmit && releaseMinutesMax >= minimumReleaseMinutes && normalizedReleaseMinutes <= releaseMinutesMax;
    return (
    <>
      <Text style={styles.cardText}>{copy.releaseSeatHelp}</Text>
      <Input
        label={IS_SCRIPTED_DEMO_ROUTE ? 'Demo 離開倒數（1 至 360 分鐘）' : copy.releaseMinutesLabel}
        value={releaseMinutes}
        onChangeText={handleReleaseMinutesChange}
        keyboardType="number-pad"
      />
      <View style={styles.releaseTimeActions}>
        <SmallAction icon={Minus} label={copy.releaseDecreaseFive} tone="ghost" disabled={normalizedReleaseMinutes <= minimumReleaseMinutes} onPress={() => adjustReleaseMinutes(-5)} />
        <SmallAction icon={Plus} label={copy.releaseIncreaseFive} tone="ghost" disabled={normalizedReleaseMinutes >= effectiveReleaseUpperBound} onPress={() => adjustReleaseMinutes(5)} />
        <SmallAction icon={Plus} label={copy.releaseIncreaseTen} tone="ghost" disabled={normalizedReleaseMinutes >= effectiveReleaseUpperBound} onPress={() => adjustReleaseMinutes(10)} />
      </View>
      <InfoStrip tone={releaseMinutesMax < minimumReleaseMinutes ? 'warning' : 'info'} text={releaseLimitText} />
      {canSubmit ? null : <InfoStrip tone="warning" text={copy.releaseSeatNeedsSeat} />}
      <PrimaryAction
        icon={Clock3}
        label={busy === 'releaseSeat' ? copy.releaseSeatBusy : copy.releaseSeat}
        disabled={busy === 'releaseSeat' || !releaseCanSubmit}
        onPress={onReleaseSeat}
      />
    </>
    );
  };

  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
      <View style={styles.profileHeader}>
        <Pressable style={styles.avatarEditable} onPress={onPickAvatar} accessibilityLabel={copy.avatarEditAction}>
          <View style={styles.avatar}>
            {avatarUri ? (
              <Image source={{ uri: avatarUri }} style={styles.profileAvatarImage} />
            ) : (
              <Text style={styles.avatarText}>{initials}</Text>
            )}
          </View>
          <View style={styles.avatarEditBadge}>
            <Pencil color="#FFFFFF" size={13} strokeWidth={2.8} />
          </View>
        </Pressable>
        <View style={styles.flex}>
          <Text style={styles.screenTitle}>{currentUser.display_name}</Text>
          <Text style={styles.screenSubtitle}>{currentUser.email}</Text>
        </View>
        <View style={[styles.scoreBox, currentUser.status === 'blocked' && styles.scoreBoxDanger]}>
          <Text style={styles.scoreValue}>{currentUser.trust_score}</Text>
          <Text style={styles.scoreLabel}>{copy.trustScore}</Text>
        </View>
      </View>

      {avatarDraftUri ? (
        <View style={styles.avatarEditorCard}>
          <View style={styles.avatarEditorTop}>
            <View style={styles.avatarEditorTitleRow}>
              <Crop color={colors.primary} size={18} strokeWidth={2.5} />
              <Text style={styles.cardTitle}>{copy.avatarEditorTitle}</Text>
            </View>
            <SmallAction icon={Save} label={copy.avatarSaveAction} onPress={onSaveAvatar} />
          </View>
          <AvatarCropBox
            uri={avatarDraftUri}
            size={avatarDraftSize}
            crop={avatarCrop}
            onCropChange={onAvatarCrop}
          />
          <Text style={styles.cardText}>{copy.avatarEditorBody}</Text>
          <View style={styles.profileAvatarActions}>
            <SmallAction icon={ImagePlus} iconOnly label={copy.avatarChangeAction} tone="ghost" onPress={onPickAvatar} />
            <SmallAction icon={XCircle} iconOnly label={copy.avatarCancelAction} tone="ghost" onPress={onCancelAvatarDraft} />
            {hasCustomAvatar ? <SmallAction icon={Trash2} iconOnly label={copy.avatarRemoveAction} tone="ghost" onPress={onRemoveAvatar} /> : null}
          </View>
        </View>
      ) : null}

      <View style={styles.profileStatRow}>
        <ProfileStatCard
          icon={ShieldCheck}
          value={currentUser.is_student_verified ? copy.studentVerified : copy.studentNotVerified}
          label={copy.studentVerificationTitle}
          tone="green"
          expanded={studentVerificationExpanded}
          onPress={() => toggleProfilePanel('student')}
        />
        <ProfileStatCard
          icon={Library}
          value={currentSeatSummary}
          label={copy.currentSeatTitle}
          tone="blue"
          expanded={currentSeatExpanded}
          onPress={() => toggleProfilePanel('seat')}
        />
        <ProfileStatCard
          icon={Clock3}
          value={activeRelease ? formatTime(activeRelease.expected_release_at, language) : `${releaseMinutes} min`}
          label={copy.releaseSeat}
          tone="tomato"
          expanded={releaseControlExpanded}
          onPress={() => toggleProfilePanel('release')}
        />
      </View>

      <AnimatedReveal visible={studentVerificationExpanded} onExitComplete={handleProfilePanelExitComplete}>
        <View style={styles.card}>
          <CardTitleWithIcon icon={ShieldCheck} title={copy.studentVerificationTitle} />
          <Text style={styles.cardText}>{copy.studentVerificationBody}</Text>
          <View style={styles.studentBenefitList}>
            {copy.studentVerificationBenefits.map((item) => (
              <View key={item} style={styles.studentBenefitRow}>
                <CheckCircle2 color={colors.success} size={15} strokeWidth={2.8} />
                <Text style={styles.studentBenefitText}>{item}</Text>
              </View>
            ))}
          </View>
          <InfoStrip
            tone={currentUser.student_verification_status === 'pending' ? 'warning' : 'info'}
            text={
              currentUser.is_student_verified
                ? copy.studentVerified
                : currentUser.student_verification_status === 'pending'
                  ? copy.studentPendingReview
                  : copy.studentNotVerified
            }
          />
          {currentUser.is_student_verified && (currentUser.verified_student_name || currentUser.verified_school_name) ? (
            <View style={styles.studentIdentityCard}>
              <View style={styles.studentIdentityIcon}>
                <BadgeCheck color={colors.success} size={18} strokeWidth={2.7} />
              </View>
              <View style={styles.flex}>
                {currentUser.verified_student_name ? (
                  <Text style={styles.studentIdentityText}>
                    {copy.studentNameLabel}: {currentUser.verified_student_name}
                  </Text>
                ) : null}
                {currentUser.verified_school_name ? (
                  <Text style={styles.studentIdentityText}>
                    {copy.studentSchoolLabel}: {currentUser.verified_school_name}
                  </Text>
                ) : null}
              </View>
            </View>
          ) : null}
          {currentUser.student_verification_status === 'pending' ? <Text style={styles.cardText}>{copy.studentManualReviewBody}</Text> : null}
          {!currentUser.is_student_verified && currentUser.student_verification_status !== 'pending' ? (
            <UploadBox
              title={copy.studentCardPhoto}
              value={studentCardUri}
              busy={busy === 'pick-student' || busy === 'capture-student'}
              onPick={onPickStudentCard}
              onCapture={onCaptureStudentCard}
            />
          ) : null}
          <PrimaryAction
            icon={ShieldCheck}
            label={
              busy === 'verifyStudent'
                ? copy.verifying
                : currentUser.student_verification_status === 'pending'
                  ? copy.studentPendingReview
                  : copy.uploadStudentVerify
            }
            disabled={busy === 'verifyStudent' || currentUser.is_student_verified || currentUser.student_verification_status === 'pending' || !studentCardUri}
            onPress={onVerifyStudent}
          />
        </View>
      </AnimatedReveal>

      <AnimatedReveal visible={currentSeatExpanded} onExitComplete={handleProfilePanelExitComplete}>
        <View style={styles.card}>
          <CardTitleWithIcon icon={Library} title={copy.currentSeatTitle} />
          {active ? (
            <>
              <Text style={styles.cardText}>{copy.seat}: {active.seat_number}</Text>
              <Text style={styles.cardText}>{copy.status}: {seatSessionStatusLabel(active.status, copy)}</Text>
              {activeRelease ? (
                <>
                  <InfoStrip
                    text={
                      language === 'en'
                        ? `Release set for ${formatTime(activeRelease.expected_release_at, language)}. Queue count: ${activeRelease.queue_count}.`
                        : `已設定 ${formatTime(activeRelease.expected_release_at, language)} 釋出，輪候人數 ${activeRelease.queue_count}。`
                    }
                  />
                  {!IS_SCRIPTED_DEMO_ROUTE && !releaseRoomIsOpen(activeRelease) ? (
                    <InfoStrip tone="warning" text={openingStatusDetail(activeRelease.room_open_status, language, copy)} />
                  ) : null}
                  <PrimaryAction
                    icon={CheckCircle2}
                    label={copy.handoverConfirmLeave}
                    disabled={busy === `confirm-${activeRelease.release_id}` || (!IS_SCRIPTED_DEMO_ROUTE && !releaseRoomIsOpen(activeRelease))}
                    onPress={() => onConfirm(activeRelease)}
                  />
                </>
              ) : (
                releaseControlExpanded ? <Text style={styles.cardText}>{copy.releaseSeatHelp}</Text> : renderReleaseControls(true)
              )}
            </>
          ) : (
            <Text style={styles.cardText}>{copy.noCurrentSeat}</Text>
          )}
        </View>
      </AnimatedReveal>

      <AnimatedReveal visible={releaseControlExpanded} onExitComplete={handleProfilePanelExitComplete}>
        <View style={styles.card}>
          <CardTitleWithIcon icon={Clock3} title={copy.releaseSeat} />
          {active ? (
            activeRelease ? (
              <>
                <InfoStrip
                  text={
                    language === 'en'
                      ? `Release set for ${formatTime(activeRelease.expected_release_at, language)}. Status: ${releaseStatusLabel(activeRelease.status, copy)}.`
                      : `已設定 ${formatTime(activeRelease.expected_release_at, language)} 釋出，狀態：${releaseStatusLabel(activeRelease.status, copy)}。`
                  }
                />
                <PrimaryAction
                  icon={CheckCircle2}
                  label={copy.handoverConfirmLeave}
                  disabled={busy === `confirm-${activeRelease.release_id}` || (!IS_SCRIPTED_DEMO_ROUTE && !releaseRoomIsOpen(activeRelease))}
                  onPress={() => onConfirm(activeRelease)}
                />
              </>
            ) : (
              renderReleaseControls(true)
            )
          ) : (
            renderReleaseControls(false)
          )}
        </View>
      </AnimatedReveal>

      {demoUser && !IS_SCRIPTED_DEMO_ROUTE ? <DemoAssistCard busy={busy === 'demoComplete'} onCompleteDemo={onCompleteDemo} /> : null}

      <View style={styles.card}>
        <CardTitleWithIcon icon={ClipboardList} title={copy.handoverRecords} />
        {profile.handover_records.length === 0 ? <Text style={styles.cardText}>{copy.noHandoverRecords}</Text> : null}
        {profile.handover_records.map((record) => {
          const target = record.from_user_id === currentUser.user_id ? record.to_user_id : record.from_user_id;
          const submittedReport = profile.reports_made_by_me?.find((item) => item.handover_id === record.handover_id);
          const reportAgainstMe = profile.reports_against_me?.find((item) => item.handover_id === record.handover_id);
          const reportAvailable = !record.report_available_at || new Date(record.report_available_at).getTime() <= Date.now();
          const recordStatusText = submittedReport
            ? `${copy.reportedAlready} · ID ${submittedReport.report_id}`
            : reportAgainstMe
              ? `${language === 'en' ? 'Reported against you' : '被舉報'} · ID ${reportAgainstMe.report_id}`
              : handoverStatusLabel(record.status, copy);
          return (
            <View key={record.handover_id} style={styles.recordRow}>
              <View style={styles.flex}>
                <Text style={styles.recordTitle}>{copy.seat}: {record.seat_number}</Text>
                <Text style={styles.mutedText}>{recordStatusText} · {formatTime(record.completed_at, language)}</Text>
              </View>
              <Pressable
                style={[styles.smallDangerButton, (submittedReport || !reportAvailable) && styles.disabledButton]}
                disabled={Boolean(submittedReport) || !reportAvailable}
                onPress={() => onReportRecord(record, target)}
              >
                <Text style={styles.smallDangerText}>{submittedReport ? copy.reportedAlready : reportAvailable ? copy.report : copy.reportNotReady}</Text>
              </Pressable>
            </View>
          );
        })}
      </View>

      <View style={styles.card}>
        <CardTitleWithIcon icon={MessageSquareWarning} title={copy.appealTitle} />
        <Text style={styles.cardText}>{copy.appealBody}</Text>
        <Input label={copy.appealContent} value={appealReason} onChangeText={onAppealReason} multiline />
        <PrimaryAction
          icon={Send}
          label={busy === 'appeal' ? copy.submitting : copy.submitAppeal}
          disabled={busy === 'appeal'}
          onPress={onSubmitAppeal}
        />
      </View>

      <DownloadAppCard onDownload={openAndroidAppDownload} />
    </ScrollView>
  );
}

function FocusToolsScreen({
  mode,
  remainingSeconds,
  running,
  completedSessions,
  sound,
  soundPlaying,
  soundError,
  onMode,
  onToggleRunning,
  onReset,
  onSound,
}: {
  mode: FocusMode;
  remainingSeconds: number;
  running: boolean;
  completedSessions: number;
  sound: FocusSound;
  soundPlaying: boolean;
  soundError: string | null;
  onMode: (mode: FocusMode) => void;
  onToggleRunning: () => void;
  onReset: () => void;
  onSound: (sound: FocusSound) => void;
}) {
  const { colors, surfaceGradient, theme, styles } = useDesign();
  const { copy } = useI18n();
  const readySeconds = mode === 'focus' ? FOCUS_SECONDS : BREAK_SECONDS;
  const progress = Math.min(1, Math.max(0, (readySeconds - remainingSeconds) / readySeconds));
  const progressWidth = `${Math.max(running || progress > 0 ? 8 : 0, progress * 100)}%` as DimensionValue;
  const status = running
    ? copy.focusRunning
    : remainingSeconds === readySeconds
      ? copy.focusReady
      : copy.focusPaused;
  const soundStatus = sound === 'silent' ? copy.soundPaused : soundPlaying ? copy.soundPlaying : copy.soundPaused;
  const soundOptions: Array<{ key: FocusSound; title: string; subtitle: string; icon: typeof Home }> = [
    { key: 'silent', title: copy.soundSilentTitle, subtitle: copy.soundSilentSubtitle, icon: VolumeX },
    { key: 'forest', title: copy.soundForestTitle, subtitle: copy.soundForestSubtitle, icon: Leaf },
    { key: 'rain', title: copy.soundRainTitle, subtitle: copy.soundRainSubtitle, icon: CloudRain },
    { key: 'whiteNoise', title: copy.soundWhiteNoiseTitle, subtitle: copy.soundWhiteNoiseSubtitle, icon: Coffee },
    { key: 'cafe', title: copy.soundCafeTitle, subtitle: copy.soundCafeSubtitle, icon: Coffee },
    { key: 'ocean', title: copy.soundOceanTitle, subtitle: copy.soundOceanSubtitle, icon: Waves },
    { key: 'fireplace', title: copy.soundFireplaceTitle, subtitle: copy.soundFireplaceSubtitle, icon: Flame },
    { key: 'brownNoise', title: copy.soundBrownNoiseTitle, subtitle: copy.soundBrownNoiseSubtitle, icon: CircleGauge },
  ];

  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
      <Text style={styles.screenTitle}>{copy.focusTitle}</Text>
      <Text style={styles.screenSubtitle}>{copy.focusSubtitle}</Text>

      <LinearGradient colors={theme.dark ? surfaceGradient : (['rgba(255, 255, 255, 0.96)', 'rgba(247, 252, 255, 0.94)', 'rgba(238, 250, 248, 0.92)'] as const)} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.focusPomodoroCard}>
        <View style={styles.focusHeroHeader}>
          <View style={styles.flex}>
            <Text style={styles.focusKicker}>{copy.pomodoroTitle}</Text>
            <Text style={styles.focusHeroTitle}>{mode === 'focus' ? copy.focusModeTitle : copy.breakModeTitle}</Text>
            <Text style={styles.focusHeroBody} numberOfLines={2}>{copy.pomodoroBody}</Text>
          </View>
          <View style={[styles.timerStatePill, running && styles.timerStatePillActive]}>
            <Clock3 size={14} color={running ? '#FFFFFF' : colors.primary} />
            <Text style={[styles.timerStateText, running && styles.timerStateTextActive]}>{status}</Text>
          </View>
        </View>

        <PomodoroRhythmChips />

        <View style={[styles.segment, styles.focusSegment]}>
          <SegmentButton active={mode === 'focus'} label={copy.focusModeTitle} onPress={() => onMode('focus')} />
          <SegmentButton active={mode === 'break'} label={copy.breakModeTitle} onPress={() => onMode('break')} />
        </View>

        <LinearGradient colors={theme.dark ? (['rgba(6, 78, 140, 0.24)', 'rgba(8, 122, 141, 0.16)'] as const) : (['rgba(255, 255, 255, 0.95)', 'rgba(246, 252, 255, 0.90)'] as const)} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.timerPanel}>
          <FloatingAccent style={styles.timerPatternDotOne} duration={3600} />
          <FloatingAccent style={styles.timerPatternDotTwo} delay={400} duration={4300} />
          <View style={styles.timerMetaRow}>
            <Text style={styles.timerModeLabel}>{mode === 'focus' ? copy.focusModeTitle : copy.breakModeTitle}</Text>
            <Text style={styles.timerModeLabel}>{Math.round(progress * 100)}%</Text>
          </View>

          <TomatoTimerVisual
            value={formatTimer(remainingSeconds)}
            progress={progress}
            running={running}
            runningLabel={copy.pomodoroLive}
            readyLabel={copy.pomodoroReadyHint}
          />
          <View style={styles.focusActionRow}>
            <PrimaryAction
              icon={Clock3}
              label={running ? copy.pauseFocus : copy.startFocus}
              onPress={onToggleRunning}
            />
            <SmallAction label={copy.resetFocus} tone="ghost" onPress={onReset} />
          </View>
          <View style={styles.timerProgressTrack}>
            <View style={[styles.timerProgressFill, { width: progressWidth }]} />
          </View>
          <Text style={styles.mutedText}>{copy.focusSessionCount}: {completedSessions}</Text>
        </LinearGradient>
      </LinearGradient>

      <View style={styles.focusSoundCard}>
        <Text style={styles.cardTitle}>{copy.studySoundTitle}</Text>
        {copy.studySoundBody ? <Text style={styles.cardText}>{copy.studySoundBody}</Text> : null}
        <View style={styles.settingsOptionGrid}>
          {soundOptions.map((item) => (
            <SettingsOption
              key={item.key}
              title={item.title}
              subtitle={item.subtitle}
              icon={item.icon}
              active={sound === item.key}
              badge={sound === item.key && item.key !== 'silent' ? soundStatus : undefined}
              onPress={() => onSound(item.key)}
            />
          ))}
        </View>
        <InfoStrip text={`${copy.soundStatusPrefix}: ${focusSoundTitle(sound, copy)} · ${soundStatus}`} />
        {soundError ? <InfoStrip tone="warning" text={soundError} /> : null}
      </View>
    </ScrollView>
  );
}

function PomodoroRhythmChips() {
  const { colors, styles, theme } = useDesign();
  const { copy } = useI18n();
  const chips: Array<{ icon: typeof Home; label: string; color: string; bg: string }> = [
    { icon: Timer, label: copy.pomodoroFocusChip, color: colors.error, bg: colors.errorContainer },
    { icon: Coffee, label: copy.pomodoroBreakChip, color: colors.success, bg: colors.successContainer },
    { icon: RefreshCw, label: copy.pomodoroCycleChip, color: theme.dark ? colors.text : colors.onPrimary, bg: colors.primaryContainer },
  ];
  return (
    <View style={styles.pomodoroRhythmBlock}>
      <Text style={styles.smallLabel}>{copy.pomodoroStepsTitle}</Text>
      <View style={styles.pomodoroChipRow}>
        {chips.map((chip) => {
          const Icon = chip.icon;
          return (
            <View key={chip.label} style={[styles.pomodoroChip, { backgroundColor: chip.bg }]}>
              <Icon color={chip.color} size={15} strokeWidth={2.5} />
              <Text style={[styles.pomodoroChipText, { color: chip.color }]}>{chip.label}</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

function TomatoTimerVisual({
  value,
  progress,
  running,
  runningLabel,
  readyLabel,
}: {
  value: string;
  progress: number;
  running: boolean;
  runningLabel: string;
  readyLabel: string;
}) {
  const { colors, styles } = useDesign();
  const orbit = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0)).current;
  const progressDegrees = `${Math.round(progress * 360)}deg`;
  const orbitRotation = orbit.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const pulseStyle = {
    opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.38, 0.88] }),
    transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1.1] }) }],
  };

  useEffect(() => {
    if (!running) {
      orbit.stopAnimation();
      pulse.stopAnimation();
      pulse.setValue(0);
      return undefined;
    }
    const spin = Animated.loop(
      Animated.timing(orbit, {
        toValue: 1,
        duration: 7800,
        easing: Easing.linear,
        useNativeDriver: Platform.OS !== 'web',
      }),
    );
    const breathe = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 1600,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 1600,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: Platform.OS !== 'web',
        }),
      ]),
    );
    orbit.setValue(0);
    spin.start();
    breathe.start();
    return () => {
      spin.stop();
      breathe.stop();
    };
  }, [orbit, pulse, running]);

  return (
    <View style={styles.tomatoWrap}>
      <Animated.View style={[styles.tomatoPulseHalo, running && pulseStyle]} />
      <Animated.View style={[styles.tomatoOrbitRing, { transform: [{ rotate: orbitRotation }] }]}>
        <View style={styles.tomatoOrbitDot} />
      </Animated.View>
      <View style={[styles.tomatoGlow, running && styles.tomatoGlowActive]} />
      <View style={[styles.tomatoLeafCluster, { transform: [{ rotate: progressDegrees }] }]}>
        <Leaf color="#2BB673" fill="#8BDF7D" size={28} strokeWidth={2.4} />
      </View>
      <LinearGradient colors={['#FF6B4A', '#E64536', '#C82432']} start={{ x: 0.15, y: 0 }} end={{ x: 1, y: 1 }} style={styles.tomatoBody}>
        <View style={styles.tomatoHighlight} />
        <Timer color="rgba(255,255,255,0.92)" size={26} strokeWidth={2.6} />
        <Text style={styles.tomatoTimerValue}>{value}</Text>
        <Text style={[styles.tomatoTimerHint, { color: colors.errorContainer }]}>{running ? runningLabel : readyLabel}</Text>
      </LinearGradient>
    </View>
  );
}

function ProfileStatCard({
  icon: Icon,
  value,
  label,
  tone,
  expanded,
  onPress,
}: {
  icon: typeof Home;
  value: string;
  label: string;
  tone: 'blue' | 'green' | 'tomato';
  expanded?: boolean;
  onPress?: () => void;
}) {
  const { colors, styles } = useDesign();
  const toneStyle =
    tone === 'green'
      ? { bg: 'rgba(39, 174, 96, 0.15)', icon: '#15956D' }
      : tone === 'tomato'
        ? { bg: 'rgba(239, 68, 68, 0.14)', icon: '#E04435' }
        : { bg: 'rgba(47, 128, 237, 0.15)', icon: colors.primary };
  const ChevronIcon = expanded ? ChevronUp : ChevronDown;
  const chevronColor = expanded ? colors.text : colors.primary;

  const content = (
    <>
      <View style={styles.profileStatTopRow}>
        <View style={[styles.profileStatIcon, { backgroundColor: toneStyle.bg }]}>
          <Icon color={toneStyle.icon} size={18} strokeWidth={2.4} />
        </View>
        {onPress ? (
          <View style={styles.profileStatChevron}>
            <ChevronIcon color={chevronColor} size={15} strokeWidth={2.8} />
          </View>
        ) : null}
      </View>
      <Text style={styles.profileStatValue} numberOfLines={2}>{value}</Text>
      <Text style={styles.profileStatLabel} numberOfLines={2}>{label}</Text>
    </>
  );

  if (onPress) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: Boolean(expanded) }}
        onPress={onPress}
        style={({ pressed }) => [styles.profileStatCard, pressed && styles.profileStatCardPressed]}
      >
        {content}
      </Pressable>
    );
  }

  return (
    <View style={styles.profileStatCard}>
      {content}
    </View>
  );
}

function AnimatedReveal({
  visible,
  children,
  onExitComplete,
}: {
  visible: boolean;
  children: ReactNode;
  onExitComplete?: () => void;
}) {
  const opacity = useRef(new Animated.Value(visible ? 1 : 0)).current;
  const translateY = useRef(new Animated.Value(visible ? 0 : -12)).current;
  const scale = useRef(new Animated.Value(visible ? 1 : 0.96)).current;
  const [mounted, setMounted] = useState(visible);
  const onExitCompleteRef = useRef(onExitComplete);

  useEffect(() => {
    onExitCompleteRef.current = onExitComplete;
  }, [onExitComplete]);

  useEffect(() => {
    const shouldNotifyExit = mounted;
    if (visible) setMounted(true);
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: visible ? 1 : 0,
        duration: visible ? 240 : 180,
        easing: visible ? Easing.out(Easing.cubic) : Easing.in(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: visible ? 0 : -12,
        duration: visible ? 240 : 180,
        easing: visible ? Easing.out(Easing.cubic) : Easing.in(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(scale, {
        toValue: visible ? 1 : 0.96,
        duration: visible ? 240 : 180,
        easing: visible ? Easing.out(Easing.cubic) : Easing.in(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start(({ finished }) => {
      if (finished && !visible) {
        setMounted(false);
        if (shouldNotifyExit) onExitCompleteRef.current?.();
      }
    });

    return () => {
      opacity.stopAnimation();
      translateY.stopAnimation();
      scale.stopAnimation();
    };
  }, [opacity, scale, translateY, visible]);

  if (!mounted) return null;

  return (
    <Animated.View style={{ opacity, transform: [{ translateY }, { scale }] }}>
      {children}
    </Animated.View>
  );
}

function AvatarCropBox({
  uri,
  size,
  crop,
  onCropChange,
}: {
  uri: string;
  size: ImageSize | null;
  crop: AvatarCropState;
  onCropChange: (value: AvatarCropState) => void;
}) {
  const { colors, styles } = useDesign();
  const { copy } = useI18n();
  const gestureStart = useRef({ offsetX: 0, offsetY: 0, pinchDistance: 0, scale: 1 });
  const webPointers = useRef(new Map<number, { x: number; y: number }>());
  const webGestureStart = useRef({ offsetX: 0, offsetY: 0, pinchDistance: 0, scale: 1, startX: 0, startY: 0 });
  const safeCrop = clampAvatarCrop(crop, size);
  const layout = size ? avatarCropImageLayout(size, safeCrop) : null;
  const canEdit = Boolean(size);
  const isTouchCropDevice =
    !IS_WEB ||
    (typeof navigator !== 'undefined' && (navigator.maxTouchPoints ?? 0) > 0) ||
    (typeof window !== 'undefined' && 'ontouchstart' in window);
  const updateCrop = (next: AvatarCropState) => onCropChange(clampAvatarCrop(next, size));
  const zoomCrop = (delta: number) => {
    updateCrop({ ...safeCrop, scale: safeCrop.scale + delta });
  };
  const pointerPoint = (event: any) => {
    const nativeEvent = event?.nativeEvent ?? event ?? {};
    return {
      id: Number(nativeEvent.pointerId ?? 1),
      x: Number(nativeEvent.clientX ?? nativeEvent.pageX ?? 0),
      y: Number(nativeEvent.clientY ?? nativeEvent.pageY ?? 0),
    };
  };
  const webPointerHandlers = useMemo(() => {
    if (!IS_WEB) return {};
    const resetWebGesture = () => {
      webPointers.current.clear();
    };
    return {
      onDragStart: (event: any) => event.preventDefault?.(),
      onPointerDown: (event: any) => {
        if (!canEdit) return;
        const point = pointerPoint(event);
        webPointers.current.set(point.id, { x: point.x, y: point.y });
        const pointers = Array.from(webPointers.current.values());
        webGestureStart.current = {
          offsetX: safeCrop.offsetX,
          offsetY: safeCrop.offsetY,
          pinchDistance: pointers.length >= 2 ? touchDistance(pointers.map((item) => ({ pageX: item.x, pageY: item.y }))) : 0,
          scale: safeCrop.scale,
          startX: point.x,
          startY: point.y,
        };
        event.preventDefault?.();
        event.currentTarget?.setPointerCapture?.(point.id);
      },
      onPointerMove: (event: any) => {
        if (!canEdit) return;
        const point = pointerPoint(event);
        if (!webPointers.current.has(point.id)) return;
        webPointers.current.set(point.id, { x: point.x, y: point.y });
        const pointers = Array.from(webPointers.current.values());
        if (pointers.length >= 2 && webGestureStart.current.pinchDistance > 0) {
          updateCrop({
            ...safeCrop,
            scale:
              webGestureStart.current.scale *
              (touchDistance(pointers.map((item) => ({ pageX: item.x, pageY: item.y }))) / webGestureStart.current.pinchDistance),
          });
          return;
        }
        updateCrop({
          ...safeCrop,
          offsetX: webGestureStart.current.offsetX + point.x - webGestureStart.current.startX,
          offsetY: webGestureStart.current.offsetY + point.y - webGestureStart.current.startY,
        });
      },
      onPointerUp: (event: any) => {
        const point = pointerPoint(event);
        webPointers.current.delete(point.id);
        event.currentTarget?.releasePointerCapture?.(point.id);
      },
      onPointerCancel: resetWebGesture,
      onPointerLeave: resetWebGesture,
    };
  }, [canEdit, safeCrop.offsetX, safeCrop.offsetY, safeCrop.scale, size]);
  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => canEdit,
        onMoveShouldSetPanResponder: (event, gesture) => {
          const touches = event.nativeEvent.touches ?? [];
          return canEdit && (touches.length >= 2 || Math.abs(gesture.dx) > 2 || Math.abs(gesture.dy) > 2);
        },
        onPanResponderGrant: (event) => {
          const touches = event.nativeEvent.touches ?? [];
          gestureStart.current = {
            offsetX: safeCrop.offsetX,
            offsetY: safeCrop.offsetY,
            pinchDistance: touchDistance(touches),
            scale: safeCrop.scale,
          };
        },
        onPanResponderMove: (_event, gesture) => {
          const touches = _event.nativeEvent.touches ?? [];
          if (touches.length >= 2 && gestureStart.current.pinchDistance > 0) {
            updateCrop({
              ...safeCrop,
              scale: gestureStart.current.scale * (touchDistance(touches) / gestureStart.current.pinchDistance),
            });
            return;
          }
          updateCrop({
            ...safeCrop,
            offsetX: gestureStart.current.offsetX + gesture.dx,
            offsetY: gestureStart.current.offsetY + gesture.dy,
          });
        },
    }),
    [canEdit, onCropChange, safeCrop.offsetX, safeCrop.offsetY, safeCrop.scale, size],
  );
  const cropFrameHandlers = IS_WEB ? webPointerHandlers : panResponder.panHandlers;

  return (
    <View style={styles.avatarCropWrap}>
      <View style={styles.avatarCropHintRow}>
        <Crop color={colors.primary} size={16} strokeWidth={2.6} />
        <Text style={styles.avatarCropHintText}>{copy.avatarCropInstruction}</Text>
      </View>
      <View style={styles.avatarCropFrame} {...cropFrameHandlers}>
        <Image
          source={{ uri }}
          resizeMode="cover"
          style={[
            styles.avatarCropImage,
            layout
              ? {
                  height: layout.height,
                  left: AVATAR_CROP_FRAME_SIZE / 2,
                  top: AVATAR_CROP_FRAME_SIZE / 2,
                  transform: [
                    { translateX: layout.offsetX - layout.width / 2 },
                    { translateY: layout.offsetY - layout.height / 2 },
                  ],
                  width: layout.width,
                }
              : styles.avatarCropImageFallback,
          ]}
          {...(IS_WEB ? ({ draggable: false } as any) : null)}
        />
        <View pointerEvents="none" style={[styles.avatarCropGridLineVertical, { left: AVATAR_CROP_FRAME_SIZE / 3 }]} />
        <View pointerEvents="none" style={[styles.avatarCropGridLineVertical, { left: (AVATAR_CROP_FRAME_SIZE / 3) * 2 }]} />
        <View pointerEvents="none" style={[styles.avatarCropGridLineHorizontal, { top: AVATAR_CROP_FRAME_SIZE / 3 }]} />
        <View pointerEvents="none" style={[styles.avatarCropGridLineHorizontal, { top: (AVATAR_CROP_FRAME_SIZE / 3) * 2 }]} />
        {canEdit ? null : (
          <View style={styles.avatarCropLoading}>
            <ActivityIndicator color={colors.primary} />
          </View>
        )}
      </View>
      {!isTouchCropDevice ? (
        <View style={styles.avatarCropControls}>
          <SmallAction icon={ZoomOut} iconOnly label={copy.avatarZoomOutAction} tone="ghost" disabled={!canEdit || safeCrop.scale <= AVATAR_MIN_SCALE} onPress={() => zoomCrop(-0.12)} />
          <SmallAction icon={RotateCcw} iconOnly label={copy.avatarCropResetAction} tone="ghost" disabled={!canEdit} onPress={() => updateCrop(DEFAULT_AVATAR_CROP)} />
          <SmallAction icon={ZoomIn} iconOnly label={copy.avatarZoomInAction} tone="ghost" disabled={!canEdit || safeCrop.scale >= AVATAR_MAX_SCALE} onPress={() => zoomCrop(0.12)} />
        </View>
      ) : null}
    </View>
  );
}

function CardTitleWithIcon({
  icon: Icon,
  title,
  compact,
}: {
  icon: typeof Home;
  title: string;
  compact?: boolean;
}) {
  const { colors, styles } = useDesign();
  return (
    <View style={styles.cardTitleRow}>
      <View style={styles.cardTitleIcon}>
        <Icon color={colors.primary} size={17} strokeWidth={2.7} />
      </View>
      <Text style={[compact ? styles.downloadCompactTitle : styles.cardTitle, styles.cardTitleWithIconText]} numberOfLines={1}>
        {title}
      </Text>
    </View>
  );
}

function DownloadAppCard({ onDownload }: { onDownload: () => void }) {
  const { colors, styles } = useDesign();
  const { copy } = useI18n();
  return (
    <View style={styles.downloadCompactCard}>
      <View style={styles.downloadCompactCopy}>
        <CardTitleWithIcon icon={Download} title={copy.downloadAppTitle} compact />
        {copy.downloadAppBody ? (
          <Text style={styles.downloadCompactText} numberOfLines={1}>{copy.downloadAppBody}</Text>
        ) : null}
      </View>
      <Pressable style={styles.downloadCompactButton} onPress={onDownload}>
        <Download color={colors.onPrimary} size={17} strokeWidth={2.8} />
        <Text style={styles.downloadCompactButtonText}>{copy.downloadAppAction}</Text>
      </Pressable>
    </View>
  );
}

function GuestProfileScreen({
  onExitGuest,
  onDownloadApp,
}: {
  onExitGuest: () => void | Promise<void>;
  onDownloadApp: () => void;
}) {
  const { brandGradient, colors, styles } = useDesign();
  const { copy } = useI18n();
  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
      <LinearGradient colors={brandGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.guestProfileHero}>
        <View style={styles.guestProfileIcon}>
          <UserRound color={colors.primary} size={30} strokeWidth={2.5} />
        </View>
        <Text style={styles.guestProfileTitle}>{copy.guestProfileTitle}</Text>
        <Text style={styles.guestProfileBody}>{copy.guestProfileBody}</Text>
      </LinearGradient>

      <View style={styles.profileStatRow}>
        <ProfileStatCard icon={Library} value={copy.guestModeValue} label={copy.rooms} tone="blue" />
        <ProfileStatCard icon={ShieldCheck} value={copy.studentNotVerified} label={copy.studentVerificationTitle} tone="green" />
        <ProfileStatCard icon={UsersRound} value={copy.notSet} label={copy.currentSeatTitle} tone="tomato" />
      </View>

      <DownloadAppCard onDownload={onDownloadApp} />

      <View style={styles.card}>
        <Text style={styles.cardTitle}>{copy.accountTitle}</Text>
        <Text style={styles.cardText}>{copy.guestProfileBody}</Text>
        <InfoStrip text={copy.firebaseOnlyNote} />
        <PrimaryAction icon={LogIn} label={copy.guestProfileSignIn} onPress={onExitGuest} />
      </View>
    </ScrollView>
  );
}

function GuideScreen({ onboarding = false, onClose }: { onboarding?: boolean; onClose?: () => void | Promise<void> }) {
  const { colors, styles } = useDesign();
  const { copy } = useI18n();
  const steps: Array<{ icon: HeaderIcon; title: string; body: string; tone: string }> = [
    { icon: CheckCircle2, title: copy.guideStepRegister, body: copy.guideStepRegisterBody, tone: colors.primary },
    { icon: CircleGauge, title: copy.guideStepReport, body: copy.guideStepReportBody, tone: colors.warning },
    { icon: Clock3, title: copy.guideStepRelease, body: copy.guideStepReleaseBody, tone: '#E04435' },
    { icon: UsersRound, title: copy.guideStepClaim, body: copy.guideStepClaimBody, tone: '#15956D' },
    { icon: BadgeCheck, title: copy.guideStepConfirm, body: copy.guideStepConfirmBody, tone: colors.success },
    { icon: ShieldAlert, title: copy.guideStepReportIssue, body: copy.guideStepReportIssueBody, tone: colors.error },
  ];
  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
      <Text style={styles.screenTitle}>{copy.guideTitle}</Text>
      <Text style={styles.screenSubtitle}>{copy.guideSubtitle}</Text>
      <View style={styles.stack}>
        {steps.map((step, index) => {
          const Icon = step.icon;
          return (
            <View key={step.title} style={styles.card}>
              <View style={styles.roomCardTop}>
                <View style={[styles.releaseIconBadge, { backgroundColor: `${step.tone}22` }]}>
                  <Icon color={step.tone} size={22} strokeWidth={2.6} />
                </View>
                <View style={styles.flex}>
                  <Text style={styles.cardTitle}>{index + 1}. {step.title}</Text>
                  <Text style={styles.cardText}>{step.body}</Text>
                </View>
              </View>
            </View>
          );
        })}
        {onClose ? (
          <View style={styles.guideCloseBlock}>
            <PrimaryAction icon={CheckCircle2} label={onboarding ? copy.guideCloseAction : copy.backHome} onPress={() => { void onClose(); }} />
          </View>
        ) : null}
      </View>
    </ScrollView>
  );
}

function SettingsScreen({
  currentUser,
  guestMode,
  language,
  themePreference,
  onLanguage,
  onThemePreference,
  onLogout,
}: {
  currentUser: AppUser | null;
  guestMode: boolean;
  language: AppLanguage;
  themePreference: ThemePreference;
  onLanguage: (language: AppLanguage) => void | Promise<void>;
  onThemePreference: (theme: ThemePreference) => void | Promise<void>;
  onLogout: () => void | Promise<void>;
}) {
  const { styles } = useDesign();
  const { copy } = useI18n();
  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
      <Text style={styles.screenTitle}>{copy.settingsTitle}</Text>
      <Text style={styles.screenSubtitle}>{copy.settingsSubtitle}</Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>{copy.languageTitle}</Text>
        <Text style={styles.cardText}>{copy.languageSubtitle}</Text>
        <View style={styles.settingsOptionGrid}>
          <SettingsOption
            title={copy.traditionalChinese}
            subtitle="繁中"
            active={language === 'zh-Hant'}
            onPress={() => onLanguage('zh-Hant')}
          />
          <SettingsOption
            title={copy.english}
            subtitle="EN"
            active={language === 'en'}
            onPress={() => onLanguage('en')}
          />
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>{copy.appearanceTitle}</Text>
        <Text style={styles.cardText}>{copy.appearanceSubtitle}</Text>
        <View style={styles.settingsOptionGrid}>
          <SettingsOption
            title={copy.systemTheme}
            subtitle="Auto"
            active={themePreference === 'system'}
            onPress={() => onThemePreference('system')}
          />
          <SettingsOption
            title={copy.lightTheme}
            subtitle="Light"
            active={themePreference === 'light'}
            onPress={() => onThemePreference('light')}
          />
          <SettingsOption
            title={copy.darkTheme}
            subtitle="Dark"
            active={themePreference === 'dark'}
            onPress={() => onThemePreference('dark')}
          />
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>{copy.accountTitle}</Text>
        <Text style={styles.cardText}>
          {guestMode
            ? `${copy.currentMode}: ${copy.guestModeValue}`
            : `${copy.signedInAs}: ${currentUser?.display_name ?? currentUser?.email ?? '-'}`}
        </Text>
        <PrimaryAction icon={LogOut} label={copy.signOut} onPress={onLogout} />
      </View>
    </ScrollView>
  );
}

function AdminScreen({
  dashboard,
  currentUser,
  busy,
  onRefresh,
  onApproveStudentReview,
  onRejectStudentReview,
  onRemoveStudentVerification,
  onUpdateReport,
  onUpdateAppeal,
  onSetDemoRobot,
}: {
  dashboard: AdminDashboard | null;
  currentUser: AppUser | null;
  busy: string | null;
  onRefresh: () => void;
  onApproveStudentReview: (reviewId: string) => void;
  onRejectStudentReview: (reviewId: string) => void;
  onRemoveStudentVerification: (userId: string) => void;
  onUpdateReport: (reportId: string, status: AdminCaseStatus, restoreScore?: boolean) => void;
  onUpdateAppeal: (appealId: string, status: AdminCaseStatus) => void;
  onSetDemoRobot: (enabled: boolean, intensity: 'light' | 'normal' | 'busy') => void;
}) {
  const { brandGradient, colors, styles } = useDesign();
  const { copy, language } = useI18n();

  if (!canAccessAdmin(currentUser)) {
    return <EmptyState text={copy.adminNotAllowed} />;
  }

  if (!dashboard) {
    return (
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <Text style={styles.screenTitle}>{copy.adminTitle}</Text>
        <Text style={styles.screenSubtitle}>{copy.adminSubtitle}</Text>
        <PrimaryAction icon={RefreshCw} label={busy === 'admin-dashboard' ? copy.processing : copy.adminRefresh} disabled={busy === 'admin-dashboard'} onPress={onRefresh} />
      </ScrollView>
    );
  }

  const pendingReviews = dashboard.student_reviews.filter((item) => item.status === 'pending');
  const openReports = dashboard.user_reports.filter((item) => item.status === 'open' || item.status === 'reviewing');
  const openAppeals = dashboard.appeals.filter((item) => item.status === 'open' || item.status === 'reviewing');
  const topUsers = dashboard.users.slice(0, 8);

  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
      <LinearGradient colors={brandGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.adminHero}>
        <View style={styles.adminHeroIcon}>
          <ShieldAlert color={colors.primary} size={24} strokeWidth={2.6} />
        </View>
        <View style={styles.flex}>
          <Text style={styles.adminHeroTitle}>{copy.adminTitle}</Text>
          <Text style={styles.adminHeroText}>{copy.adminSubtitle}</Text>
          <Text style={styles.adminHeroMeta}>{copy.adminGeneratedAt}: {formatTime(dashboard.generated_at, language)}</Text>
        </View>
        <IconAction icon={RefreshCw} label={copy.adminRefresh} onPress={onRefresh} />
      </LinearGradient>

      <View style={styles.adminKpiGrid}>
        <AdminKpiCard icon={ClipboardList} label={copy.adminPendingReviews} value={String(dashboard.summary.pending_student_reviews)} tone="blue" />
        <AdminKpiCard icon={MessageSquareWarning} label={copy.adminOpenCases} value={String(dashboard.summary.open_reports + dashboard.summary.open_appeals)} tone="tomato" />
        <AdminKpiCard icon={Library} label={copy.adminActiveSessions} value={String(dashboard.summary.active_sessions)} tone="green" />
        <AdminKpiCard icon={BadgeCheck} label={copy.adminVerifiedStudents} value={String(dashboard.summary.student_verified_users)} tone="blue" />
      </View>

      <DemoRobotAdminCard
        status={dashboard.demo_robot}
        busy={busy === 'admin-demo-robot'}
        onSetDemoRobot={onSetDemoRobot}
      />

      <View style={styles.card}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{copy.adminTrends}</Text>
          <Text style={styles.mutedText}>{copy.adminTrendHint}</Text>
        </View>
        {dashboard.occupancy_trends.length === 0 ? <Text style={styles.cardText}>{copy.adminNoTrends}</Text> : null}
        {dashboard.occupancy_trends.slice(0, 4).map((trend) => (
          <AdminTrendRow key={trend.room_id} trend={trend} />
        ))}
      </View>

      <View style={styles.card}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{copy.adminStudentReviews}</Text>
          <Text style={styles.mutedText}>{copy.adminManualReviewHint}</Text>
        </View>
        {pendingReviews.length === 0 ? <Text style={styles.cardText}>{copy.adminNoReviews}</Text> : null}
        {pendingReviews.slice(0, 6).map((review) => (
          <View key={review.review_id} style={styles.adminCaseCard}>
            <View style={styles.adminCaseTop}>
              <View style={styles.adminCaseIcon}>
                <UserCheck color={colors.success} size={19} strokeWidth={2.5} />
              </View>
              <View style={styles.flex}>
                <Text style={styles.recordTitle}>{review.user?.display_name ?? review.student_id}</Text>
                <Text style={styles.mutedText}>{review.user?.email ?? review.user_id}</Text>
              </View>
              <Text style={styles.adminScoreText}>{review.verification.confidence}%</Text>
            </View>
            <Text style={styles.cardText}>{review.verification.message}</Text>
            {review.evidence_image_url ? (
              <Image source={{ uri: review.evidence_image_url }} style={styles.adminEvidenceImage} />
            ) : (
              <View style={styles.adminEvidenceMissing}>
                <BookOpen color={colors.muted} size={17} strokeWidth={2.5} />
                <Text style={styles.mutedText}>未提供學生證相片</Text>
              </View>
            )}
            <View style={styles.profileAvatarActions}>
              <SmallAction label={copy.adminApprove} disabled={busy === `admin-approve-${review.review_id}`} onPress={() => onApproveStudentReview(review.review_id)} />
              <Pressable style={styles.smallDangerButton} onPress={() => onRejectStudentReview(review.review_id)}>
                <Text style={styles.smallDangerText}>{copy.adminReject}</Text>
              </Pressable>
              <Pressable style={styles.smallDangerButton} onPress={() => onRemoveStudentVerification(review.user_id)}>
                <UserX color={colors.error} size={14} strokeWidth={2.5} />
                <Text style={styles.smallDangerText}>{copy.adminRemoveStudentVerification}</Text>
              </Pressable>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>{copy.adminReports}</Text>
        {openReports.length === 0 ? <Text style={styles.cardText}>{copy.adminNoReports}</Text> : null}
        {openReports.slice(0, 6).map((report) => (
          <View key={report.report_id} style={styles.adminCaseCard}>
            <View style={styles.adminCaseTop}>
              <View style={styles.adminCaseIconTomato}>
                <MessageSquareWarning color={colors.error} size={18} strokeWidth={2.5} />
              </View>
              <View style={styles.flex}>
                <Text style={styles.recordTitle}>{report.reported_user?.display_name ?? report.reported_user_id}</Text>
                <Text style={styles.mutedText}>{adminCaseStatusLabel(report.status, copy)} · {formatTime(report.created_at, language)}</Text>
              </View>
            </View>
            <Text style={styles.cardText}>{report.reason}</Text>
            <View style={styles.adminReportMetaRow}>
              <Text style={styles.mutedText}>{copy.adminReportAi}: {report.ai_verdict ?? 'manual_review'}</Text>
              <Text style={styles.mutedText}>{copy.adminReportConfidence}: {report.ai_confidence ?? 0}</Text>
              <Text style={styles.mutedText}>{copy.adminReportPenalty}: {report.score_delta < 0 ? report.score_delta : 0}</Text>
            </View>
            {report.ai_reason ? <Text style={styles.cardText}>{report.ai_reason}</Text> : null}
            {report.evidence_image_url ? <Image source={{ uri: report.evidence_image_url }} style={styles.adminEvidenceImage} /> : null}
            {report.chat_messages?.length ? (
              <View style={styles.adminChatEvidenceBox}>
                <Text style={styles.mutedText}>{copy.adminChatEvidence}</Text>
                {report.chat_messages.slice(-4).map((message) => (
                  <Text key={message.message_id} style={styles.cardText}>
                    {formatTime(message.created_at, language)} · {message.user_id}: {message.body}
                  </Text>
                ))}
              </View>
            ) : null}
            <View style={styles.profileAvatarActions}>
              <SmallAction label={copy.adminReviewing} tone="ghost" onPress={() => onUpdateReport(report.report_id, 'reviewing')} />
              <SmallAction label={copy.adminResolved} onPress={() => onUpdateReport(report.report_id, 'resolved')} />
              <Pressable style={styles.smallDangerButton} onPress={() => onUpdateReport(report.report_id, 'resolved', true)}>
                <Text style={styles.smallDangerText}>{copy.adminRestoreScore}</Text>
              </Pressable>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>{copy.adminAppeals}</Text>
        {openAppeals.length === 0 ? <Text style={styles.cardText}>{copy.adminNoAppeals}</Text> : null}
        {openAppeals.slice(0, 6).map((appeal) => (
          <View key={appeal.appeal_id} style={styles.adminCaseCard}>
            <View style={styles.adminCaseTop}>
              <View style={styles.adminCaseIcon}>
                <ShieldCheck color={colors.primary} size={18} strokeWidth={2.5} />
              </View>
              <View style={styles.flex}>
                <Text style={styles.recordTitle}>{appeal.user?.display_name ?? appeal.email}</Text>
                <Text style={styles.mutedText}>{adminCaseStatusLabel(appeal.status, copy)} · {formatTime(appeal.created_at, language)}</Text>
              </View>
            </View>
            <Text style={styles.cardText}>{appeal.reason}</Text>
            <View style={styles.profileAvatarActions}>
              <SmallAction label={copy.adminReviewing} tone="ghost" onPress={() => onUpdateAppeal(appeal.appeal_id, 'reviewing')} />
              <SmallAction label={copy.adminResolved} onPress={() => onUpdateAppeal(appeal.appeal_id, 'resolved')} />
              <SmallAction label={copy.adminClose} tone="ghost" onPress={() => onUpdateAppeal(appeal.appeal_id, 'closed')} />
            </View>
          </View>
        ))}
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>{copy.adminUsers}</Text>
        {topUsers.map((user) => (
          <AdminUserRow key={user.user_id} user={user} onRemoveStudentVerification={onRemoveStudentVerification} />
        ))}
      </View>
    </ScrollView>
  );
}

function DemoRobotAdminCard({
  status,
  busy,
  onSetDemoRobot,
}: {
  status: DemoRobotStatus;
  busy: boolean;
  onSetDemoRobot: (enabled: boolean, intensity: 'light' | 'normal' | 'busy') => void;
}) {
  const { colors, styles } = useDesign();
  const { copy, language } = useI18n();
  const intensityOptions: Array<{ value: 'light' | 'normal' | 'busy'; label: string }> = [
    { value: 'light', label: copy.adminDemoRobotLight },
    { value: 'normal', label: copy.adminDemoRobotNormal },
    { value: 'busy', label: copy.adminDemoRobotBusy },
  ];
  const lastRun = status.last_run_at ? formatTime(status.last_run_at, language) : copy.notSet;
  return (
    <View style={styles.demoRobotCard}>
      <View style={styles.demoRobotHeader}>
        <View style={styles.demoRobotIcon}>
          <Sparkles color={colors.primary} size={20} strokeWidth={2.6} />
        </View>
        <View style={styles.flex}>
          <Text style={styles.sectionTitle}>{copy.adminDemoRobotTitle}</Text>
          <Text style={styles.cardText}>{copy.adminDemoRobotBody}</Text>
        </View>
        <View style={[styles.demoRobotStatusPill, status.enabled && styles.demoRobotStatusPillActive]}>
          <Text style={[styles.demoRobotStatusText, status.enabled && styles.demoRobotStatusTextActive]}>
            {status.enabled ? copy.adminDemoRobotOn : copy.adminDemoRobotOff}
          </Text>
        </View>
      </View>

      <View style={styles.demoRobotStats}>
        <DemoRobotStat label={copy.adminDemoRobotUsers} value={String(status.generated_users)} />
        <DemoRobotStat label={copy.adminActiveSessions} value={String(status.active_sessions)} />
        <DemoRobotStat label={copy.adminDemoRobotReports} value={String(status.availability_reports)} />
        <DemoRobotStat label={copy.adminDemoRobotHandovers} value={String(status.completed_handovers)} />
      </View>

      <View style={styles.demoRobotMetaRow}>
        <Text style={styles.mutedText}>{status.peak_label}</Text>
        <Text style={styles.mutedText}>{copy.adminDemoRobotLastRun}: {lastRun}</Text>
      </View>

      {status.last_events.length ? (
        <View style={styles.demoRobotEventList}>
          {status.last_events.slice(-3).map((event, index) => (
            <Text key={`${event}-${index}`} style={styles.mutedText}>• {event}</Text>
          ))}
        </View>
      ) : null}

      <View style={styles.demoRobotIntensityRow}>
        {intensityOptions.map((option) => (
          <Pressable
            key={option.value}
            disabled={busy}
            style={[
              styles.demoRobotIntensityButton,
              status.intensity === option.value && styles.demoRobotIntensityButtonActive,
              busy && styles.disabledButton,
            ]}
            onPress={() => onSetDemoRobot(true, option.value)}
          >
            <Text style={[styles.demoRobotIntensityText, status.intensity === option.value && styles.demoRobotIntensityTextActive]}>
              {option.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.profileAvatarActions}>
        <SmallAction
          label={busy ? copy.processing : status.enabled ? copy.adminDemoRobotDisable : copy.adminDemoRobotEnable}
          disabled={busy}
          tone={status.enabled ? 'ghost' : 'primary'}
          onPress={() => onSetDemoRobot(!status.enabled, status.intensity)}
        />
        <SmallAction
          label={copy.adminRefresh}
          disabled={busy}
          tone="ghost"
          onPress={() => onSetDemoRobot(true, status.intensity)}
        />
      </View>
    </View>
  );
}

function DemoRobotStat({ label, value }: { label: string; value: string }) {
  const { styles } = useDesign();
  return (
    <View style={styles.demoRobotStat}>
      <Text style={styles.demoRobotStatValue}>{value}</Text>
      <Text style={styles.demoRobotStatLabel}>{label}</Text>
    </View>
  );
}

function AdminKpiCard({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: HeaderIcon;
  label: string;
  value: string;
  tone: 'blue' | 'green' | 'tomato';
}) {
  const { styles } = useDesign();
  return (
    <View style={styles.adminKpiItem}>
      <ProfileStatCard icon={Icon} value={value} label={label} tone={tone} />
    </View>
  );
}

function AdminTrendRow({ trend }: { trend: AdminOccupancyTrend }) {
  const { colors, styles } = useDesign();
  const { language } = useI18n();
  return (
    <View style={styles.adminTrendRow}>
      <View style={styles.flex}>
        <Text style={styles.recordTitle}>{language === 'en' ? trend.room_name : trend.room_name_zh}</Text>
        <Text style={styles.mutedText}>{Math.round(trend.average_score)} / 100</Text>
      </View>
      <MiniLineChart trend={trend} color={colors.primary} />
    </View>
  );
}

function MiniLineChart({ trend, color }: { trend: AdminOccupancyTrend; color: string }) {
  const { colors, styles } = useDesign();
  const width = 132;
  const height = 46;
  const points = trend.points.length > 1 ? trend.points : [...trend.points, ...trend.points];
  const coordinates = points.map((point, index) => {
    const x = points.length === 1 ? width : (index / (points.length - 1)) * width;
    const y = height - (Math.min(100, Math.max(0, point.score)) / 100) * height;
    return { x, y };
  });
  const polylinePoints = coordinates.map((point) => `${point.x.toFixed(1)},${point.y.toFixed(1)}`).join(' ');
  const last = coordinates[coordinates.length - 1] ?? { x: 0, y: height };
  return (
    <View style={styles.miniChartBox}>
      <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <Polyline points={polylinePoints} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <Circle cx={last.x} cy={last.y} r="4" fill={colors.secondary} />
      </Svg>
    </View>
  );
}

function AdminUserRow({
  user,
  onRemoveStudentVerification,
}: {
  user: AdminDashboardUser;
  onRemoveStudentVerification: (userId: string) => void;
}) {
  const { colors, styles } = useDesign();
  const { copy } = useI18n();
  const canResetStudentStatus = user.is_student_verified
    || user.student_verification_status !== 'none'
    || Boolean(user.verified_student_name || user.verified_school_name);
  return (
    <View style={styles.adminUserRow}>
      <View style={styles.adminUserIcon}>
        {user.is_student_verified ? <BadgeCheck color={colors.success} size={18} /> : <UserRound color={colors.muted} size={18} />}
      </View>
      <View style={styles.flex}>
        <Text style={styles.recordTitle}>{user.display_name}</Text>
        <Text style={styles.mutedText}>{user.email}</Text>
        {user.verified_school_name ? <Text style={styles.mutedText}>{user.verified_school_name}</Text> : null}
        <Text style={styles.mutedText}>{copy.adminTrustScore}: {user.trust_score} · {adminUserStatusLabel(user, copy)}</Text>
      </View>
      {canResetStudentStatus ? (
        <Pressable style={styles.smallDangerButton} onPress={() => onRemoveStudentVerification(user.user_id)}>
          <UserX color={colors.error} size={14} strokeWidth={2.5} />
          <Text style={styles.smallDangerText}>{copy.adminRemoveStudentVerification}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

function SettingsOption({
  title,
  subtitle,
  icon: Icon,
  badge,
  active,
  onPress,
}: {
  title: string;
  subtitle: string;
  icon?: typeof Home;
  badge?: string;
  active: boolean;
  onPress: () => void | Promise<void>;
}) {
  const { colors, styles } = useDesign();
  return (
    <Pressable style={[styles.settingsOption, active && styles.settingsOptionActive]} onPress={onPress}>
      {Icon || badge ? (
        <View style={styles.settingsOptionHeader}>
          {Icon ? (
            <View style={[styles.settingsOptionIcon, active && styles.settingsOptionIconActive]}>
              <Icon color={active ? colors.primary : colors.muted} size={17} strokeWidth={2.35} />
            </View>
          ) : null}
          {badge ? (
            <View style={styles.settingsOptionBadge}>
              <Text style={styles.settingsOptionBadgeText}>{badge}</Text>
            </View>
          ) : null}
        </View>
      ) : null}
      <Text style={[styles.settingsOptionTitle, active && styles.settingsOptionTitleActive]}>{title}</Text>
      <Text style={[styles.settingsOptionSubtitle, active && styles.settingsOptionTitleActive]}>{subtitle}</Text>
    </Pressable>
  );
}

function RoomCard({
  room,
  distanceText,
  guestMode,
  roomCoverSource,
  onPress,
  onToggleFavorite,
}: {
  room: Room;
  distanceText: string | null;
  guestMode: boolean;
  roomCoverSource: RoomCoverResolver;
  onPress: () => void;
  onToggleFavorite: () => void;
}) {
  const { colors, levelCopy, styles, theme } = useDesign();
  const { copy, language } = useI18n();
  const occupancyMeta = levelCopy[room.summary.app_occupancy_level];
  const reportedMeta = levelCopy[room.summary.reported_occupancy_level];
  const roomOverlayColors = theme.dark
    ? ['rgba(3, 7, 16, 0.02)', 'rgba(3, 7, 16, 0.58)', 'rgba(3, 7, 16, 0.96)'] as const
    : ['rgba(255, 255, 255, 0.00)', 'rgba(14, 58, 83, 0.16)', 'rgba(10, 39, 58, 0.62)'] as const;
  const roomName = language === 'en' ? room.name : room.name_zh;
  const secondaryName = language === 'en' ? room.name_zh : room.name;
  const districtLabel = language === 'en' ? room.district : room.district_zh;
  function handleOpenMap(event: { stopPropagation?: () => void }) {
    event.stopPropagation?.();
    openRoomMap(room);
  }
  return (
    <Pressable style={[styles.roomCard, guestMode && styles.roomCardReadonly]} onPress={guestMode ? undefined : onPress}>
      <Image source={roomCoverSource(room)} style={styles.roomCoverImage} />
      <LinearGradient
        colors={roomOverlayColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={styles.roomCoverOverlay}
      >
        <View style={styles.roomCoverTopRow}>
          {guestMode ? null : (
            <Pressable accessibilityLabel={room.is_favorite ? copy.favoriteRemovedMessage : copy.favoriteAddedMessage} style={styles.roomCoverFavoriteButton} onPress={(event) => {
              event.stopPropagation();
              onToggleFavorite();
            }}>
              <Star color={room.is_favorite ? colors.warning : 'rgba(255, 255, 255, 0.76)'} fill={room.is_favorite ? colors.tertiaryContainer : 'transparent'} size={22} strokeWidth={2.6} />
            </Pressable>
          )}
        </View>
        <View style={styles.roomCoverContent}>
          <Text style={styles.roomCoverName} numberOfLines={1}>{roomName}</Text>
          <Text style={styles.roomCoverEnglish} numberOfLines={1}>{secondaryName}</Text>
          {room.is_favorite ? (
            <View style={styles.roomCoverFavoriteBadge}>
              <Star color={colors.warning} fill={colors.tertiaryContainer} size={12} strokeWidth={2.5} />
              <Text style={styles.roomCoverFavoriteBadgeText}>{copy.favoritePinnedBadge}</Text>
            </View>
          ) : null}
          <Pressable
            accessibilityLabel={`${copy.openMap}: ${districtLabel} ${room.address}`}
            style={styles.roomCoverMapRow}
            onPress={handleOpenMap}
          >
            <MapPin color="rgba(255, 255, 255, 0.78)" size={16} />
            <Text style={styles.roomCoverMapText} numberOfLines={1}>{districtLabel} · {room.address}{distanceText ? ` · ${distanceText}` : ''}</Text>
            <Text style={styles.roomCoverMapLink}>{copy.openMap}</Text>
          </Pressable>
        </View>
        <View style={styles.roomCoverChipRow}>
          <View style={[styles.roomCoverChip, !theme.dark && styles.roomCoverChipLight]}>
            <ChartLine color={occupancyMeta.color} size={17} strokeWidth={2.7} />
            <View>
              <Text style={[styles.roomCoverChipLabel, !theme.dark && styles.roomCoverChipLabelLight]}>{copy.appUserOccupancy}</Text>
              <Text style={[styles.roomCoverChipValue, { color: occupancyMeta.color }]}>{occupancyMeta.zh}</Text>
            </View>
          </View>
          <View style={[styles.roomCoverChip, !theme.dark && styles.roomCoverChipLight]}>
            <UsersRound color={reportedMeta.color} size={17} strokeWidth={2.7} />
            <View>
              <Text style={[styles.roomCoverChipLabel, !theme.dark && styles.roomCoverChipLabelLight]}>{copy.reportedOccupancy}</Text>
              <Text style={[styles.roomCoverChipValue, { color: reportedMeta.color }]}>{reportedMeta.zh}</Text>
            </View>
          </View>
        </View>
      </LinearGradient>
    </Pressable>
  );
}

function AreaFilterDropdown({
  value,
  groups,
  open,
  onSelect,
}: {
  value: AreaFilter;
  groups: AreaGroup[];
  open: boolean;
  onSelect: (value: AreaFilter) => void;
}) {
  const { styles } = useDesign();
  const { copy, language } = useI18n();
  if (!open) return null;
  return (
    <View style={styles.areaFilter}>
      <View style={styles.areaFilterMenu}>
        <AreaOption
          label={copy.allAreas}
          count={groups.reduce((sum, group) => sum + group.count, 0)}
          active={value === 'all'}
          onPress={() => onSelect('all')}
        />
        {groups.map((group) => (
          <View key={group.region} style={styles.areaGroup}>
            <AreaOption
              label={`-- ${language === 'en' ? group.region : group.regionLabel}`}
              count={group.count}
              active={value === `region:${group.region}`}
              onPress={() => onSelect(`region:${group.region}`)}
            />
            {group.districts.map((district) => (
              <AreaOption
                key={district.value}
                label={language === 'en' ? district.value : district.label}
                count={district.count}
                active={value === `district:${district.value}`}
                inset
                onPress={() => onSelect(`district:${district.value}`)}
              />
            ))}
          </View>
        ))}
      </View>
    </View>
  );
}

function AreaOption({
  label,
  count,
  active,
  inset,
  onPress,
}: {
  label: string;
  count: number;
  active: boolean;
  inset?: boolean;
  onPress: () => void;
}) {
  const { styles } = useDesign();
  const { copy } = useI18n();
  return (
    <Pressable style={[styles.areaOption, inset && styles.areaOptionInset, active && styles.areaOptionActive]} onPress={onPress}>
      <Text style={[styles.areaOptionText, active && styles.areaOptionTextActive]}>{label}</Text>
      <Text style={[styles.areaOptionCount, active && styles.areaOptionTextActive]}>{count} {copy.roomsUnit}</Text>
    </Pressable>
  );
}

function SortControls({
  value,
  locationBusy,
  onChange,
}: {
  value: SortMode;
  locationBusy: boolean;
  onChange: (value: SortMode) => void;
}) {
  const { styles } = useDesign();
  const { copy } = useI18n();
  const activeLabel =
    value === 'least'
      ? copy.sortLeast
      : value === 'most'
        ? copy.sortMost
        : value === 'nearest'
          ? locationBusy
            ? copy.locationRequesting
            : copy.sortNearest
          : copy.sortDefault;
  return (
    <View accessibilityLabel={`${copy.sortByPeople}: ${activeLabel}`} style={styles.sortButtonRow}>
      <SortIconButton icon={Rows3} active={value === 'default'} label={copy.sortDefault} onPress={() => onChange('default')} />
      <SortIconButton icon={ArrowUpNarrowWide} active={value === 'least'} label={copy.sortLeast} onPress={() => onChange('least')} />
      <SortIconButton icon={ArrowDownWideNarrow} active={value === 'most'} label={copy.sortMost} onPress={() => onChange('most')} />
      <SortIconButton icon={MapPin} active={value === 'nearest'} label={copy.sortNearest} onPress={() => onChange('nearest')} />
    </View>
  );
}

function SortIconButton({
  icon: Icon,
  active,
  label,
  onPress,
}: {
  icon: typeof Home;
  active: boolean;
  label: string;
  onPress: () => void;
}) {
  const { colors, styles } = useDesign();
  return (
    <Pressable accessibilityLabel={label} style={[styles.sortIconButton, active && styles.sortIconButtonActive]} onPress={onPress}>
      <Icon color={active ? colors.secondary : colors.muted} size={20} strokeWidth={2.3} />
    </Pressable>
  );
}

function RoomIntro({ room }: { room: Room }) {
  const { colors, styles } = useDesign();
  const { copy, language } = useI18n();
  return (
    <View style={styles.card}>
      <Text style={[styles.screenTitle, styles.libraryNameText]}>{language === 'en' ? room.name : room.name_zh}</Text>
      <Text style={[styles.screenSubtitle, styles.libraryNameText]}>{language === 'en' ? room.name_zh : room.name}</Text>
      <Pressable accessibilityLabel={`${copy.openMap}: ${room.address}`} style={styles.metaLine} onPress={() => openRoomMap(room)}>
        <MapPin color={colors.muted} size={16} />
        <Text style={styles.metaText}>{room.address}</Text>
      </Pressable>
      <View style={styles.chipRow}>
        <OpeningStatusChip status={room.opening_status} />
        <OccupancyChip label={copy.appOccupancy} level={room.summary.app_occupancy_level} />
        <OccupancyChip label={copy.reportedOccupancy} level={room.summary.reported_occupancy_level} />
      </View>
    </View>
  );
}

function OpeningStatusChip({ status, compact = false }: { status?: StudyRoomOpeningStatus; compact?: boolean }) {
  const { colors, styles } = useDesign();
  const { copy } = useI18n();
  const isOpen = status?.is_open;
  const isBreak = status?.status === 'between_sessions';
  const color = isOpen ? colors.success : isBreak ? colors.warning : colors.error;
  const backgroundColor = isOpen
    ? colors.successContainer
    : isBreak
      ? colors.warningContainer
      : colors.errorContainer;
  const foreground = compact ? '#FFFFFF' : color;
  return (
    <View style={[styles.openingStatusChip, !compact && { backgroundColor }, compact && styles.openingStatusChipCompact]}>
      <Clock3 color={foreground} size={compact ? 13 : 15} strokeWidth={2.5} />
      <Text style={[styles.openingStatusText, compact && styles.openingStatusTextCompact, { color: foreground }]}>
        {openingStatusLabel(status, copy)}
      </Text>
    </View>
  );
}

function OpeningHoursNotice({ status }: { status?: StudyRoomOpeningStatus }) {
  const { colors, styles } = useDesign();
  const { copy, language } = useI18n();
  return (
    <View style={styles.openingNotice}>
      <View style={styles.openingNoticeIcon}>
        <TriangleAlert color={colors.warning} size={18} strokeWidth={2.6} />
      </View>
      <View style={styles.flex}>
        <Text style={styles.openingNoticeTitle}>{copy.roomClosedActionTitle}</Text>
        <Text style={styles.openingNoticeBody}>{openingStatusDetail(status, language, copy)}</Text>
        <Text style={styles.openingNoticeBody}>{copy.roomClosedActionBody}</Text>
      </View>
    </View>
  );
}

function ReleaseCard({
  release,
  currentUser,
  busy,
  onQueue,
  onAccept,
  onCancel,
  onConfirm,
}: {
  release: ReleaseOffer;
  currentUser: AppUser | null;
  busy: string | null;
  onQueue: () => void;
  onAccept: () => void;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const { brandGradient, colors, surfaceGradient, styles } = useDesign();
  const { copy, language } = useI18n();
  const isMine = Boolean(release.is_mine || (currentUser?.user_id && currentUser.user_id === release.occupant_user_id));
  const isAcceptedByMe = Boolean(release.is_accepted_by_me || (currentUser?.user_id && currentUser.user_id === release.accepted_user_id));
  const releaseOpen = IS_SCRIPTED_DEMO_ROUTE || releaseRoomIsOpen(release);
  const canUseChat = Boolean(currentUser && release.status === 'claimed' && release.handover_id && (isMine || isAcceptedByMe));
  const seatLabel = release.seat_number ? `${copy.seat} ${release.seat_number}` : copy.seatHiddenBeforeAccepting;
  const statusColor = release.status === 'open' ? colors.success : release.status === 'claimed' ? colors.warning : colors.primary;
  const statusBg =
    release.status === 'open'
      ? colors.successContainer
      : release.status === 'claimed'
        ? colors.warningContainer
        : 'rgba(47, 128, 237, 0.15)';
  return (
    <View style={styles.releaseCard}>
      <LinearGradient colors={surfaceGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.releaseCardGradient}>
      <View style={[styles.releaseCardAccent, { backgroundColor: statusColor }]} />
      <View style={styles.roomCardTop}>
        <View style={[styles.releaseIconBadge, { backgroundColor: statusBg }]}>
          <UsersRound color={statusColor} size={22} strokeWidth={2.5} />
        </View>
        <View style={styles.flex}>
          <Text style={[styles.cardTitle, styles.libraryNameText]}>{language === 'en' ? release.room_name : release.room_name_zh}</Text>
          <Text style={styles.cardText}>
            {seatLabel} · {formatTime(release.expected_release_at, language)}
          </Text>
        </View>
        <LinearGradient colors={brandGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.queuePill}>
          <Flame color="#FFE08A" size={14} strokeWidth={2.5} />
          <Text style={styles.queuePillText}>{peopleCountLabel(release.queue_count, language, copy)}</Text>
        </LinearGradient>
      </View>
      <Text style={styles.cardText}>
        {release.my_queue_status
          ? language === 'en'
            ? `Your claim status: ${queueStatusLabel(release.my_queue_status, copy)}`
            : `你的接位狀態：${queueStatusLabel(release.my_queue_status, copy)}`
          : isMine
            ? language === 'en' ? 'You are the user releasing this seat.' : '你是釋出座位的用戶。'
            : language === 'en' ? 'First come, first served. Claiming locks this handover to you.' : '先到先得；成功接位後，此交接只會保留給你。'}
      </Text>
      <InfoStrip text={`${copy.releaseStatusPrefix}: ${releaseStatusLabel(release.status, copy)}`} />
      {!releaseOpen ? <InfoStrip tone="warning" text={openingStatusDetail(release.room_open_status, language, copy)} /> : null}
      <View style={styles.actionRow}>
        {!release.my_queue_status && !isMine ? (
          <SmallAction label={busy === `queue-${release.release_id}` ? copy.processing : copy.queueAction} disabled={!releaseOpen} onPress={onQueue} />
        ) : null}
        {release.can_accept ? (
          <SmallAction label={busy === `accept-${release.release_id}` ? copy.processing : copy.acceptAction} disabled={!releaseOpen} onPress={onAccept} />
        ) : null}
        {release.my_queue_status && release.my_queue_status !== 'completed' ? (
          <SmallAction label={copy.cancelAction} tone="ghost" onPress={onCancel} />
        ) : null}
        {release.can_confirm_handover && release.status === 'claimed' ? (
          <SmallAction label={copy.confirmHandoverAction} disabled={!releaseOpen} onPress={onConfirm} />
        ) : null}
      </View>
      {canUseChat && currentUser ? (
        <HandoverChatPanel release={release} currentUser={currentUser} />
      ) : null}
      </LinearGradient>
    </View>
  );
}

function HandoverChatPanel({ release, currentUser }: { release: ReleaseOffer; currentUser: AppUser }) {
  const { colors, styles } = useDesign();
  const { copy, language } = useI18n();
  const [open, setOpen] = useState(false);
  const [chat, setChat] = useState<ReleaseChat | null>(null);
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    let cancelled = false;
    async function loadChat() {
      try {
        const next = await api.getReleaseChat(release.release_id, currentUser.user_id);
        if (!cancelled) setChat(next);
      } catch {
        if (!cancelled) setChat(null);
      }
    }
    loadChat();
    const timer = setInterval(loadChat, 10000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [currentUser.user_id, open, release.release_id]);

  async function sendMessage() {
    const value = body.trim();
    if (!value || busy) return;
    setBusy(true);
    try {
      const next = await api.sendReleaseChatMessage(release.release_id, {
        user_id: currentUser.user_id,
        body: value,
      });
      setChat(next);
      setBody('');
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.handoverChatBox}>
      <Pressable style={styles.handoverChatHeader} onPress={() => setOpen((value) => !value)}>
        <MessageSquareWarning color={colors.primary} size={17} strokeWidth={2.6} />
        <Text style={styles.handoverChatTitle}>{copy.handoverChatTitle}</Text>
        {open ? <ChevronUp color={colors.muted} size={16} /> : <ChevronDown color={colors.muted} size={16} />}
      </Pressable>
      <AnimatedReveal visible={open}>
        <View style={styles.handoverChatMessages}>
          {chat?.closed ? <InfoStrip tone="warning" text={copy.handoverChatClosed} /> : null}
          {chat && chat.messages.length === 0 ? <Text style={styles.mutedText}>{copy.noChatMessages}</Text> : null}
          {chat?.messages.slice(-6).map((message) => {
            const mine = message.user_id === currentUser.user_id;
            return (
              <View key={message.message_id} style={[styles.chatBubble, mine ? styles.chatBubbleMine : styles.chatBubbleOther]}>
                <Text style={styles.chatBubbleText}>{message.body}</Text>
                <Text style={styles.chatBubbleTime}>{formatTime(message.created_at, language)}</Text>
              </View>
            );
          })}
          {!chat?.closed ? (
            <View style={styles.chatComposer}>
              <TextInput
                value={body}
                onChangeText={setBody}
                placeholder={copy.handoverChatPlaceholder}
                placeholderTextColor={colors.muted}
                style={styles.chatInput}
                multiline
              />
              <Pressable style={[styles.chatSendButton, (!body.trim() || busy) && styles.disabledButton]} disabled={!body.trim() || busy} onPress={sendMessage}>
                <Send color="#FFFFFF" size={16} strokeWidth={2.6} />
                <Text style={styles.chatSendText}>{busy ? copy.processing : copy.handoverChatSend}</Text>
              </Pressable>
            </View>
          ) : null}
        </View>
      </AnimatedReveal>
    </View>
  );
}

function DemoAssistCard({
  busy,
  onCompleteDemo,
}: {
  busy: boolean;
  onCompleteDemo: () => void;
}) {
  const { styles } = useDesign();
  const { copy } = useI18n();
  return (
    <View style={styles.demoAssistCard}>
      <Text style={styles.cardTitle}>{copy.demoAssistantTitle}</Text>
      <Text style={styles.cardText}>{copy.demoAssistantBody}</Text>
      <PrimaryAction
        icon={CheckCircle2}
        label={busy ? copy.demoCompleting : copy.demoCompleteAction}
        disabled={busy}
        onPress={onCompleteDemo}
      />
    </View>
  );
}

function SeatGrid({
  seats,
  selectedSeat,
  onSelectSeat,
}: {
  seats: SeatChoice[];
  selectedSeat: number | null;
  onSelectSeat: (seat: number) => void;
}) {
  const { styles } = useDesign();
  const [activeRangeIndex, setActiveRangeIndex] = useState(0);
  const list = useMemo(
    () =>
      (seats.length ? seats : Array.from({ length: 170 }, (_, index) => ({
        seat_number: index + 1,
        status: 'private' as const,
        label: String(index + 1),
      }))).slice().sort((a, b) => a.seat_number - b.seat_number),
    [seats],
  );
  const maxSeatNumber = list.reduce((max, seat) => Math.max(max, seat.seat_number), 0);
  const seatRanges = useMemo(
    () =>
      Array.from({ length: Math.max(1, Math.ceil(maxSeatNumber / SEAT_RANGE_SIZE)) }, (_, index) => {
        const start = index * SEAT_RANGE_SIZE + 1;
        return {
          end: Math.min((index + 1) * SEAT_RANGE_SIZE, maxSeatNumber),
          start,
        };
      }),
    [maxSeatNumber],
  );
  const safeRangeIndex = Math.min(activeRangeIndex, seatRanges.length - 1);
  const activeRange = seatRanges[safeRangeIndex] ?? { start: 1, end: maxSeatNumber };
  const visibleSeats = list.filter((seat) => seat.seat_number >= activeRange.start && seat.seat_number <= activeRange.end);

  useEffect(() => {
    if (!selectedSeat) return;
    const nextIndex = Math.floor((selectedSeat - 1) / SEAT_RANGE_SIZE);
    if (nextIndex >= 0 && nextIndex < seatRanges.length) {
      setActiveRangeIndex(nextIndex);
    }
  }, [selectedSeat, seatRanges.length]);

  useEffect(() => {
    if (activeRangeIndex >= seatRanges.length) {
      setActiveRangeIndex(Math.max(0, seatRanges.length - 1));
    }
  }, [activeRangeIndex, seatRanges.length]);

  return (
    <View style={styles.seatPicker}>
      {seatRanges.length > 1 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.seatRangeSwitcher}>
          {seatRanges.map((range, index) => {
            const active = index === safeRangeIndex;
            return (
              <Pressable
                key={`${range.start}-${range.end}`}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                style={[styles.seatRangeChip, active && styles.seatRangeChipActive]}
                onPress={() => setActiveRangeIndex(index)}
              >
                <Text style={[styles.seatRangeText, active && styles.seatRangeTextActive]}>
                  {range.start}-{range.end}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      ) : null}
      <View style={styles.seatGrid}>
        {visibleSeats.map((seat) => {
          const selected = seat.seat_number === selectedSeat;
          const mine = seat.status === 'current_user';
          return (
            <Pressable
              key={seat.seat_number}
              style={[styles.seatCell, selected && styles.seatCellSelected, mine && styles.seatCellMine]}
              onPress={() => onSelectSeat(seat.seat_number)}
            >
              <Text style={[styles.seatText, (selected || mine) && styles.seatTextSelected]}>{seat.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function NotificationsScreen({
  notifications,
  unreadCount,
  onMarkRead,
}: {
  notifications: NotificationItem[];
  unreadCount: number;
  onMarkRead: () => void | Promise<void>;
}) {
  const { brandGradient, colors, surfaceGradient, styles } = useDesign();
  const { copy, language } = useI18n();
  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
      <LinearGradient colors={surfaceGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.notificationsHeroCard}>
        <View style={styles.notificationsHeroTop}>
          <View style={styles.notificationsHeroIcon}>
            <Bell color={colors.primary} size={22} strokeWidth={2.6} />
          </View>
          <View style={styles.flex}>
            <Text style={styles.sectionTitle}>{copy.notificationsTitle}</Text>
            <Text style={styles.cardText}>{copy.notificationsSubtitle}</Text>
          </View>
        </View>
        <View style={styles.notificationsSummaryRow}>
          <LinearGradient colors={brandGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.notificationsUnreadPill}>
            <Text style={styles.notificationsUnreadNumber}>{notificationBadgeText(unreadCount)}</Text>
            <Text style={styles.notificationsUnreadLabel}>{copy.notificationsUnread}</Text>
          </LinearGradient>
          <SmallAction icon={CheckCircle2} label={copy.notificationsMarkRead} tone="ghost" disabled={unreadCount === 0} onPress={() => void onMarkRead()} />
        </View>
      </LinearGradient>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{copy.notificationsHistory}</Text>
      </View>

      {notifications.length === 0 ? (
        <LinearGradient colors={surfaceGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.notificationEmptyCard}>
          <View style={styles.notificationsHeroIcon}>
            <Bell color={colors.muted} size={22} strokeWidth={2.5} />
          </View>
          <Text style={styles.cardTitle}>{copy.notificationEmptyTitle}</Text>
          <Text style={styles.cardText}>{copy.notificationEmptyBody}</Text>
        </LinearGradient>
      ) : null}

      {notifications.map((item) => {
        const unread = !item.read_at;
        return (
          <LinearGradient
            key={item.notification_id}
            colors={surfaceGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.notificationHistoryCard, unread && styles.notificationHistoryCardUnread]}
          >
            <View style={styles.notificationHistoryHeader}>
              <View style={styles.notificationHistoryIcon}>
                <Bell color={unread ? colors.primary : colors.muted} size={17} strokeWidth={2.6} />
              </View>
              <View style={styles.flex}>
                <View style={styles.notificationTitleRow}>
                  <Text style={styles.recordTitle}>{item.title}</Text>
                  {unread ? <Text style={styles.notificationUnreadBadge}>{copy.notificationUnreadBadge}</Text> : null}
                </View>
                <Text style={styles.notificationTimeText}>{formatTime(item.created_at, language)}</Text>
              </View>
            </View>
            <Text style={styles.cardText}>{formatNotificationBody(item.body, language)}</Text>
          </LinearGradient>
        );
      })}
    </ScrollView>
  );
}

function OccupancyChip({ label, level }: { label: string; level: OccupancyLevel }) {
  const { levelCopy, styles } = useDesign();
  const meta = levelCopy[level];
  return (
    <View style={[styles.occupancyChip, { backgroundColor: meta.bg }]}>
      <View style={styles.occupancyChipHeader}>
        <CircleGauge color={meta.color} size={15} strokeWidth={2.5} />
        <Text style={[styles.occupancyLabel, { color: meta.color }]}>{label}</Text>
      </View>
      <Text style={[styles.occupancyValue, { color: meta.color }]}>{meta.zh}</Text>
    </View>
  );
}

function BottomNavBackdrop() {
  const { theme, styles } = useDesign();
  const colors = theme.dark
    ? (['rgba(7, 17, 31, 0)', 'rgba(7, 17, 31, 0.24)', 'rgba(7, 17, 31, 0.78)', 'rgba(7, 17, 31, 0.95)'] as const)
    : (['rgba(243, 248, 255, 0)', 'rgba(243, 248, 255, 0.30)', 'rgba(243, 248, 255, 0.82)', 'rgba(243, 248, 255, 0.96)'] as const);

  if (IS_WEB) {
    const background = theme.dark
      ? 'linear-gradient(to bottom, rgba(7, 17, 31, 0) 0%, rgba(7, 17, 31, 0.24) 32%, rgba(7, 17, 31, 0.78) 72%, rgba(7, 17, 31, 0.95) 100%)'
      : 'linear-gradient(to bottom, rgba(243, 248, 255, 0) 0%, rgba(243, 248, 255, 0.30) 32%, rgba(243, 248, 255, 0.82) 72%, rgba(243, 248, 255, 0.96) 100%)';

    return createElement('div', {
      'aria-hidden': true,
      style: {
        WebkitBackdropFilter: 'blur(18px) saturate(145%)',
        WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, rgba(0, 0, 0, 0.20) 24%, rgba(0, 0, 0, 0.86) 62%, black 100%)',
        backdropFilter: 'blur(18px) saturate(145%)',
        background,
        bottom: 0,
        height: 166,
        left: 0,
        maskImage: 'linear-gradient(to bottom, transparent 0%, rgba(0, 0, 0, 0.20) 24%, rgba(0, 0, 0, 0.86) 62%, black 100%)',
        pointerEvents: 'none',
        position: 'absolute',
        right: 0,
        zIndex: 8,
      },
    });
  }

  return (
    <LinearGradient
      colors={colors}
      locations={[0, 0.32, 0.72, 1]}
      pointerEvents="none"
      style={styles.bottomNavBackdrop}
    />
  );
}

function BottomNav({ active, onSelect }: { active: MainTab; onSelect: (tab: MainTab) => void }) {
  const { colors, navGradient, styles } = useDesign();
  const { copy } = useI18n();
  const items: Array<{ key: MainTab; label: string; icon: typeof Home }> = [
    { key: 'home', label: copy.bottomHome, icon: Home },
    { key: 'releases', label: copy.bottomReleases, icon: UsersRound },
    { key: 'focus', label: copy.bottomFocus, icon: Timer },
    { key: 'profile', label: copy.bottomProfile, icon: UserRound },
  ];
  const renderItem = (item: { key: MainTab; label: string; icon: typeof Home }) => {
    const Icon = item.icon;
    const selected = active === item.key;
    return (
      <Pressable
        key={item.key}
        accessibilityRole="tab"
        accessibilityState={{ selected }}
        style={[styles.navItem, selected && styles.navItemActive]}
        onPress={() => onSelect(item.key)}
      >
        <Icon color={selected ? colors.secondary : colors.muted} size={20} />
        <Text style={[styles.navText, selected && styles.navTextActive]}>{item.label}</Text>
      </Pressable>
    );
  };

  return (
    <LinearGradient colors={navGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.bottomNav}>
      {items.map(renderItem)}
    </LinearGradient>
  );
}

function SegmentButton({ active, label, onPress }: { active: boolean; label: string; onPress: () => void }) {
  const { styles } = useDesign();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      style={[styles.segmentButton, active && styles.segmentButtonActive]}
      onPress={onPress}
    >
      <Text style={[styles.segmentText, active && styles.segmentTextActive]}>{label}</Text>
    </Pressable>
  );
}

function PrimaryAction({
  icon: Icon,
  label,
  disabled,
  onPress,
}: {
  icon: typeof CheckCircle2;
  label: string;
  disabled?: boolean;
  onPress: () => void;
}) {
  const { brandGradient, colors, styles } = useDesign();
  const iconColor = disabled ? colors.muted : '#FFFFFF';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: Boolean(disabled) }}
      style={[styles.primaryButton, !disabled && styles.primaryButtonActive, disabled && styles.disabledButton]}
      disabled={disabled}
      onPress={onPress}
    >
      <LinearGradient colors={brandGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.primaryButtonGradient}>
        <Icon color={iconColor} size={19} strokeWidth={2.8} />
        <Text style={[styles.primaryButtonText, disabled && styles.primaryButtonTextDisabled]}>{label}</Text>
      </LinearGradient>
    </Pressable>
  );
}

function UploadBox({
  title,
  value,
  busy,
  onPick,
  onCapture,
}: {
  title: string;
  value: string | null;
  busy: boolean;
  onPick: () => void;
  onCapture: () => void;
}) {
  const { colors, styles } = useDesign();
  const { copy } = useI18n();
  return (
    <View style={[styles.uploadBox, value && styles.uploadBoxSelected]}>
      <View style={styles.uploadMainRow}>
        {value ? (
          <View style={styles.uploadPreviewWrap}>
            <Image source={{ uri: value }} style={styles.uploadPreviewImage} />
            <View style={styles.uploadPreviewBadge}>
              <CheckCircle2 color={colors.success} size={13} strokeWidth={3} />
            </View>
          </View>
        ) : null}
        <View style={styles.flex}>
          <Text style={styles.inputLabel}>{title}</Text>
          <Text style={styles.mutedText}>{value ? copy.photoSelected : copy.photoPickPrompt}</Text>
        </View>
      </View>
      <View style={styles.uploadActions}>
        <SmallAction icon={Camera} iconOnly label={busy ? copy.opening : copy.photoCameraAction} disabled={busy} onPress={onCapture} />
        <SmallAction icon={value ? ImagePlus : Images} iconOnly label={value ? copy.reselect : copy.photoLibraryAction} tone="ghost" disabled={busy} onPress={onPick} />
      </View>
    </View>
  );
}

function SmallAction({
  icon: Icon,
  iconOnly = false,
  label,
  tone = 'primary',
  disabled = false,
  onPress,
}: {
  icon?: typeof CheckCircle2;
  iconOnly?: boolean;
  label: string;
  tone?: 'primary' | 'ghost';
  disabled?: boolean;
  onPress: () => void;
}) {
  const { colors, styles } = useDesign();
  const iconColor = disabled ? colors.muted : tone === 'ghost' ? colors.primary : '#FFFFFF';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      style={[styles.smallAction, iconOnly && styles.smallIconAction, tone === 'ghost' && styles.smallGhost, disabled && styles.disabledButton]}
      disabled={disabled}
      onPress={onPress}
    >
      {Icon ? <Icon color={iconColor} size={iconOnly ? 18 : 16} strokeWidth={2.8} /> : null}
      {iconOnly ? null : <Text style={[styles.smallActionText, tone === 'ghost' && styles.smallGhostText, disabled && styles.smallActionTextDisabled]}>{label}</Text>}
    </Pressable>
  );
}

function IconAction({ icon: Icon, label, onPress }: { icon: typeof RefreshCw; label: string; onPress: () => void }) {
  const { colors, styles } = useDesign();
  return (
    <Pressable style={styles.iconButton} accessibilityLabel={label} onPress={onPress}>
      <Icon color={colors.primary} size={20} />
    </Pressable>
  );
}

function Input(props: {
  inputRef?: Ref<TextInput>;
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  secureTextEntry?: boolean;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  keyboardType?: 'default' | 'email-address' | 'number-pad';
  multiline?: boolean;
  returnKeyType?: 'done' | 'go' | 'next' | 'search' | 'send';
  blurOnSubmit?: boolean;
  onSubmitEditing?: () => void;
}) {
  const { colors, styles } = useDesign();
  const { inputRef, ...textInputProps } = props;
  return (
    <View style={styles.inputWrap}>
      <Text style={styles.inputLabel}>{props.label}</Text>
      <TextInput
        ref={inputRef}
        {...textInputProps}
        placeholderTextColor={colors.muted}
        style={[styles.input, props.multiline && styles.multilineInput]}
      />
    </View>
  );
}

function InfoStrip({ tone = 'info', text }: { tone?: 'info' | 'warning'; text: string }) {
  const { colors, styles } = useDesign();
  return (
    <View style={[styles.infoStrip, tone === 'warning' && styles.warningStrip]}>
      <BookOpen color={tone === 'warning' ? colors.warning : colors.primary} size={16} />
      <Text style={[styles.infoText, tone === 'warning' && styles.warningText]}>{text}</Text>
    </View>
  );
}

function EmptyState({ text }: { text: string }) {
  const { styles } = useDesign();
  return (
    <View style={styles.empty}>
      <Text style={styles.mutedText}>{text}</Text>
    </View>
  );
}

function Banner({ tone, text, onDismiss }: { tone: 'success' | 'error'; text: string; onDismiss: () => void }) {
  const { styles } = useDesign();
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(-24)).current;
  const scale = useRef(new Animated.Value(0.98)).current;
  const dismissRef = useRef(onDismiss);
  const closeRef = useRef<() => void>(() => undefined);

  useEffect(() => {
    dismissRef.current = onDismiss;
  }, [onDismiss]);

  useEffect(() => {
    let dismissed = false;
    const close = () => {
      if (dismissed) return;
      dismissed = true;
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 0,
          duration: 180,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: -18,
          duration: 180,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(scale, {
          toValue: 0.96,
          duration: 180,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start(({ finished }) => {
        if (finished) dismissRef.current();
      });
    };
    closeRef.current = close;

    opacity.setValue(0);
    translateY.setValue(-24);
    scale.setValue(0.98);
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 240,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(translateY, {
        toValue: 0,
        damping: 16,
        mass: 0.8,
        stiffness: 180,
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 1,
        damping: 14,
        mass: 0.8,
        stiffness: 170,
        useNativeDriver: true,
      }),
    ]).start();

    const timer = setTimeout(close, tone === 'error' ? 4400 : 3000);
    return () => {
      dismissed = true;
      clearTimeout(timer);
      opacity.stopAnimation();
      translateY.stopAnimation();
      scale.stopAnimation();
      closeRef.current = () => undefined;
    };
  }, [opacity, scale, text, tone, translateY]);

  return (
    <Animated.View
      style={[
        styles.bannerMotion,
        {
          opacity,
          transform: [{ translateY }, { scale }],
        },
      ]}
    >
      <Pressable
        accessibilityRole="button"
        style={[styles.banner, tone === 'error' ? styles.bannerError : styles.bannerSuccess]}
        onPress={() => closeRef.current()}
      >
        <Text style={[styles.bannerText, tone === 'error' ? styles.bannerErrorText : styles.bannerSuccessText]}>{text}</Text>
      </Pressable>
    </Animated.View>
  );
}

function HandoverReportDialog({
  draft,
  reason,
  evidenceUri,
  busy,
  onReason,
  onPick,
  onCapture,
  onCancel,
  onSubmit,
}: {
  draft: ReportDraft | null;
  reason: string;
  evidenceUri: string | null;
  busy: string | null;
  onReason: (value: string) => void;
  onPick: () => void;
  onCapture: () => void;
  onCancel: () => void;
  onSubmit: () => void;
}) {
  const { colors, styles } = useDesign();
  const { copy } = useI18n();
  if (!draft) return null;

  const isBusy = busy === 'submitReport' || busy === 'pick-report' || busy === 'capture-report';
  return (
    <View style={styles.studentDialogPortal} pointerEvents="auto">
      <View style={styles.studentDialogBackdrop}>
        <View style={styles.reportDialogCard}>
          <View style={styles.reportDialogHeader}>
            <View style={styles.reportDialogLeading}>
              <View style={styles.reportDialogIcon}>
                <MessageSquareWarning color={colors.error} size={23} strokeWidth={2.7} />
              </View>
              <View style={styles.reportSeatPill}>
                <Text style={styles.reportDialogSeat}>{copy.seat} {draft.record.seat_number}</Text>
              </View>
            </View>
            <Text style={styles.reportDialogTitle}>{copy.reportDialogTitle}</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={copy.reportCancel}
              style={styles.reportDialogCloseButton}
              disabled={isBusy}
              onPress={onCancel}
            >
              <XCircle color={colors.muted} size={22} strokeWidth={2.4} />
            </Pressable>
          </View>
          <View style={styles.reportDialogMobileTitle}>
            <View style={styles.reportDialogIcon}>
              <MessageSquareWarning color={colors.error} size={23} strokeWidth={2.7} />
            </View>
            <Text style={styles.reportDialogTitleCompact}>{copy.reportDialogTitle}</Text>
            <View style={styles.reportSeatPill}>
              <Text style={styles.reportDialogSeat}>{copy.seat} {draft.record.seat_number}</Text>
            </View>
          </View>
          <View style={styles.reportWarningBox}>
            <TriangleAlert color={colors.warning} size={18} strokeWidth={2.8} />
            <Text style={styles.reportWarningText}>{copy.reportDialogBody}</Text>
          </View>
          <Input
            label={copy.reportReasonLabel}
            value={reason}
            onChangeText={onReason}
            placeholder={copy.reportReasonPlaceholder}
            multiline
            returnKeyType="done"
          />
          <UploadBox
            title={copy.reportEvidenceTitle}
            value={evidenceUri}
            busy={isBusy}
            onPick={onPick}
            onCapture={onCapture}
          />
          <View style={styles.reportDialogActions}>
            <View style={styles.reportCancelAction}>
              <SmallAction label={copy.reportCancel} tone="ghost" disabled={isBusy} onPress={onCancel} />
            </View>
            <View style={styles.reportSubmitAction}>
              <PrimaryAction
                icon={ShieldAlert}
                label={busy === 'submitReport' ? copy.submitting : copy.reportSubmit}
                disabled={isBusy || !reason.trim() || !evidenceUri}
                onPress={onSubmit}
              />
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}

function StudentVerificationDialog({
  result,
  onDismiss,
}: {
  result: StudentVerificationDialogState | null;
  onDismiss: () => void;
}) {
  const { colors, styles } = useDesign();
  const { copy } = useI18n();
  if (!result) return null;

  const isLoading = result.tone === 'loading';
  const Icon = result.tone === 'success' ? CheckCircle2 : XCircle;
  const iconColor = result.tone === 'success' ? colors.success : colors.error;
  const iconStyle = result.tone === 'success'
    ? styles.studentDialogIconSuccess
    : styles.studentDialogIconError;
  const detailRows = [
    result.studentName ? { label: copy.studentNameLabel, value: result.studentName } : null,
    result.schoolName ? { label: copy.studentSchoolLabel, value: result.schoolName } : null,
    result.source ? { label: copy.studentSchoolSourceLabel, value: result.source } : null,
  ].filter(Boolean) as Array<{ label: string; value: string }>;

  return (
    <View style={styles.studentDialogPortal} pointerEvents="auto">
      <View style={styles.studentDialogBackdrop}>
        <View style={[styles.studentDialogCard, result.tone === 'manual' && styles.studentDialogCardError]}>
          <View style={[styles.studentDialogIcon, isLoading ? styles.studentDialogIconLoading : iconStyle]}>
            {isLoading ? (
              <ActivityIndicator color={colors.primary} size="large" />
            ) : (
              <Icon color={iconColor} size={48} strokeWidth={2.8} />
            )}
          </View>
          <Text style={styles.studentDialogTitle}>{result.title}</Text>
          <Text style={styles.studentDialogBody}>{result.body}</Text>
          {detailRows.length ? (
            <View style={styles.studentDialogDetails}>
              {detailRows.map((row) => (
                <View key={row.label} style={styles.studentDialogDetailRow}>
                  <Text style={styles.studentDialogDetailLabel}>{row.label}</Text>
                  <Text style={styles.studentDialogDetailValue}>{row.value}</Text>
                </View>
              ))}
            </View>
          ) : null}
          {!isLoading ? (
            <Pressable style={[styles.studentDialogAction, result.tone === 'manual' && styles.studentDialogActionError]} onPress={onDismiss}>
              <Text style={styles.studentDialogActionText}>{copy.studentVerificationOk}</Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    </View>
  );
}

function createStyles(theme: StitchTheme) {
  const colors = theme.colors;
  const softPrimaryBg = theme.dark ? colors.surfaceHigh : '#E7F2FA';
  const activeNavBg = theme.dark ? 'rgba(111, 229, 208, 0.16)' : 'rgba(8, 122, 141, 0.12)';
  const activeAccentBg = theme.dark ? colors.successContainer : '#E8F4F8';
  const activeAccentBorder = theme.dark ? colors.secondaryContainer : 'rgba(8, 122, 141, 0.34)';
  const activeAccentText = theme.dark ? colors.secondary : colors.primary;
  const cardShadow = {
    elevation: theme.dark ? 0 : 3,
    shadowColor: theme.dark ? '#000000' : '#2A5C7A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: theme.dark ? 0 : 0.11,
    shadowRadius: 18,
  };
  const navShadow = {
    elevation: theme.dark ? 0 : 10,
    shadowColor: theme.dark ? '#000000' : '#1B5270',
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: theme.dark ? 0 : 0.12,
    shadowRadius: 18,
  };

  return StyleSheet.create({
  safeArea: {
    alignItems: 'center',
    flex: 1,
  },
  app: {
    alignSelf: 'center',
    flex: 1,
    maxWidth: 520,
    paddingTop: IS_WEB ? 18 : 48,
    position: 'relative',
    width: '100%',
  },
  content: {
    flex: 1,
  },
  bottomNavBackdrop: {
    bottom: 0,
    height: 190,
    left: 0,
    position: 'absolute',
    right: 0,
    zIndex: 8,
  },
  loading: {
    alignItems: 'center',
    flex: 1,
    gap: 12,
    justifyContent: 'center',
  },
  authShell: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  authScrollView: {
    flex: 1,
    width: '100%',
  },
  authScroll: {
    flexGrow: 1,
    justifyContent: 'flex-start',
  },
  authPage: {
    alignSelf: 'center',
    gap: 18,
    justifyContent: 'flex-start',
    maxWidth: 480,
    paddingHorizontal: 22,
    paddingBottom: 24,
    paddingTop: 26,
    width: '100%',
  },
  authTopActions: {
    alignItems: 'flex-end',
    minHeight: 30,
    width: '100%',
  },
  authSettingsPanel: {
    backgroundColor: colors.surface,
    borderColor: colors.outlineSoft,
    borderRadius: 8,
    borderWidth: 1,
    gap: 12,
    padding: 14,
    ...cardShadow,
  },
  authHeroCard: {
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingTop: 18,
    paddingBottom: 10,
  },
  authHeroCardCompact: {
    gap: 6,
    paddingBottom: 6,
    paddingTop: 8,
  },
  authWelcomeImageFrame: {
    alignItems: 'center',
    backgroundColor: theme.dark ? 'rgba(245, 251, 255, 0.96)' : 'rgba(255, 255, 255, 0.74)',
    borderColor: theme.dark ? 'rgba(143, 215, 255, 0.20)' : 'rgba(8, 122, 141, 0.14)',
    borderRadius: 24,
    borderWidth: 1,
    height: 228,
    justifyContent: 'center',
    overflow: 'hidden',
    width: '100%',
    ...cardShadow,
  },
  authWelcomeImageFrameCompact: {
    height: 118,
    borderRadius: 18,
  },
  authWelcomeImage: {
    height: '100%',
    resizeMode: 'cover',
    width: '100%',
  },
  authHeroHeader: {
    alignItems: 'center',
    gap: 8,
  },
  authHeroLogo: {
    height: 72,
    resizeMode: 'contain',
    width: 72,
  },
  authHeroTitleBlock: {
    alignItems: 'center',
    gap: 3,
  },
  authLogo: {
    alignSelf: 'center',
    height: 52,
    resizeMode: 'contain',
    width: 52,
  },
  authTitle: {
    color: colors.primary,
    fontSize: 42,
    fontWeight: '900',
    letterSpacing: 0,
    textAlign: 'center',
  },
  authSubtitle: {
    color: colors.muted,
    fontSize: 13,
    textAlign: 'center',
  },
  authHeroEyebrow: {
    color: colors.secondary,
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 1.2,
  },
  authHeroHeadline: {
    color: colors.muted,
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 0,
    lineHeight: 22,
    minHeight: 44,
    textAlign: 'center',
  },
  authTypingLine: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
    paddingHorizontal: 10,
    width: '100%',
  },
  authTypingCursor: {
    color: colors.secondary,
    fontWeight: '900',
  },
  authTypingCursorHidden: {
    opacity: 0,
  },
  authHeroBody: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 19,
  },
  authHeroChipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  authHeroChip: {
    alignItems: 'center',
    backgroundColor: theme.dark ? 'rgba(143, 215, 255, 0.09)' : 'rgba(232, 244, 248, 0.88)',
    borderColor: theme.dark ? 'rgba(143, 215, 255, 0.14)' : 'rgba(8, 122, 141, 0.16)',
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  authHeroChipText: {
    color: colors.text,
    fontSize: 11,
    fontWeight: '900',
  },
  authActionDock: {
    gap: 12,
    paddingHorizontal: 8,
  },
  authActionPrompt: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '800',
    lineHeight: 17,
    textAlign: 'center',
  },
  authFormReveal: {
    gap: 10,
  },
  authDividerText: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '800',
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  authModeSummary: {
    alignItems: 'center',
    backgroundColor: theme.dark ? 'rgba(24, 45, 62, 0.78)' : 'rgba(255, 255, 255, 0.82)',
    borderColor: colors.outlineSoft,
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 11,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  authModeIcon: {
    alignItems: 'center',
    backgroundColor: softPrimaryBg,
    borderRadius: 999,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  authModeTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '900',
    textAlign: 'left',
  },
  authModeBody: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'left',
  },
  authMethodCard: {
    backgroundColor: colors.surface,
    borderColor: colors.outlineSoft,
    borderRadius: 18,
    borderWidth: 1,
    gap: 10,
    padding: 14,
    ...cardShadow,
  },
  authGateHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
  },
  authGateIcon: {
    alignItems: 'center',
    backgroundColor: softPrimaryBg,
    borderRadius: 999,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  authChallengeBox: {
    alignItems: 'center',
    backgroundColor: colors.surfaceLow,
    borderColor: colors.outlineSoft,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    padding: 12,
  },
  authChallengeQuestion: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  authChallengeRefresh: {
    alignItems: 'center',
    borderColor: colors.outlineSoft,
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  authChallengeRefreshText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '900',
  },
  turnstileWidgetShell: {
    alignItems: 'center',
    backgroundColor: colors.surfaceLow,
    borderColor: colors.outlineSoft,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 92,
    overflow: 'hidden',
    padding: 12,
  },
  turnstileWidgetHost: {
    alignItems: 'center',
    minHeight: 74,
    width: '100%',
  },
  emailCodePanel: {
    backgroundColor: colors.surfaceLow,
    borderColor: colors.outlineSoft,
    borderRadius: 12,
    borderWidth: 1,
    gap: 10,
    padding: 12,
  },
  emailCodeHint: {
    color: colors.secondary,
    fontSize: 12,
    fontWeight: '900',
    textAlign: 'center',
  },
  authSwitchHint: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '700',
    lineHeight: 17,
    textAlign: 'center',
  },
	  header: {
	    alignItems: 'center',
	    flexDirection: 'row',
	    justifyContent: 'space-between',
	    paddingHorizontal: 18,
	    paddingBottom: IS_WEB ? 8 : 12,
	    position: 'relative',
	    zIndex: 40,
	  },
	  brandRow: {
	    alignItems: 'center',
	    flex: 1,
	    flexDirection: 'row',
	    paddingRight: 12,
	  },
	  headerActions: {
	    alignItems: 'center',
	    flexDirection: 'row',
	    gap: 8,
	    position: 'relative',
	    zIndex: 50,
	  },
	  headerAvatarButton: {
	    alignItems: 'center',
	    backgroundColor: colors.surface,
	    borderColor: colors.outlineSoft,
	    borderRadius: 999,
	    borderWidth: 1,
	    flexDirection: 'row',
	    gap: 6,
	    minHeight: 44,
	    paddingLeft: 5,
	    paddingRight: 9,
	    position: 'relative',
	    ...cardShadow,
	  },
	  headerAvatarImage: {
	    borderRadius: 18,
	    height: 36,
	    resizeMode: 'cover',
	    width: 36,
	  },
	  headerAvatarInitials: {
	    alignItems: 'center',
	    backgroundColor: activeAccentBg,
	    borderColor: activeAccentBorder,
	    borderRadius: 18,
	    borderWidth: 1,
	    height: 36,
	    justifyContent: 'center',
	    width: 36,
	  },
	  headerAvatarText: {
	    color: activeAccentText,
	    fontSize: 13,
	    fontWeight: '900',
	  },
	  headerMenu: {
	    backgroundColor: colors.surface,
	    borderColor: colors.outlineSoft,
	    borderRadius: 16,
	    borderWidth: 1,
	    gap: 6,
	    padding: 10,
	    position: 'absolute',
	    right: 0,
	    top: 52,
	    width: 254,
	    zIndex: 60,
	    ...cardShadow,
	  },
	  headerMenuTitle: {
	    color: colors.muted,
	    fontSize: 11,
	    fontWeight: '900',
	    paddingHorizontal: 8,
	    paddingVertical: 4,
	    textTransform: 'uppercase',
	  },
	  headerMenuRow: {
	    alignItems: 'center',
	    borderRadius: 12,
	    flexDirection: 'row',
	    gap: 10,
	    minHeight: 48,
	    paddingHorizontal: 8,
	    paddingVertical: 7,
	  },
	  headerMenuRowDanger: {
	    backgroundColor: colors.surfaceLow,
	    borderColor: theme.dark ? 'rgba(248, 113, 113, 0.16)' : 'rgba(224, 68, 53, 0.14)',
	    borderWidth: 1,
	  },
	  headerMenuIcon: {
	    alignItems: 'center',
	    backgroundColor: softPrimaryBg,
	    borderRadius: 999,
	    height: 34,
	    justifyContent: 'center',
	    width: 34,
	  },
	  headerMenuIconDanger: {
	    backgroundColor: theme.dark ? 'rgba(239, 68, 68, 0.18)' : 'rgba(224, 68, 53, 0.12)',
	  },
	  headerMenuImageIcon: {
	    height: 25,
	    width: 25,
	  },
	  headerMenuLabel: {
	    color: colors.text,
	    fontSize: 14,
	    fontWeight: '900',
	  },
	  headerMenuLabelDanger: {
	    color: colors.error,
	  },
	  headerMenuDetail: {
	    color: colors.muted,
	    fontSize: 11,
	    fontWeight: '700',
	    marginTop: 1,
	  },
	  headerMenuDetailDanger: {
	    color: theme.dark ? '#FCA5A5' : '#B42318',
	  },
	  headerMenuBadge: {
	    backgroundColor: colors.error,
	    borderRadius: 999,
	    minWidth: 24,
	    paddingHorizontal: 7,
	    paddingVertical: 4,
	  },
	  headerMenuBadgeText: {
	    color: '#FFFFFF',
	    fontSize: 10,
	    fontWeight: '900',
	    textAlign: 'center',
	  },
	  headerThemeBlock: {
	    backgroundColor: colors.surfaceLow,
	    borderColor: colors.outlineSoft,
	    borderRadius: 12,
	    borderWidth: 1,
	    gap: 9,
	    padding: 9,
	  },
	  headerLanguageBlock: {
	    backgroundColor: colors.surfaceLow,
	    borderColor: colors.outlineSoft,
	    borderRadius: 12,
	    borderWidth: 1,
	    gap: 9,
	    padding: 9,
	  },
	  headerThemeTitleRow: {
	    alignItems: 'center',
	    flexDirection: 'row',
	    gap: 7,
	  },
	  headerLanguageChoices: {
	    flexDirection: 'row',
	    gap: 8,
	  },
	  headerLanguageChoice: {
	    alignItems: 'center',
	    backgroundColor: colors.surface,
	    borderColor: colors.outlineSoft,
	    borderRadius: 999,
	    borderWidth: 1,
	    flex: 1,
	    justifyContent: 'center',
	    minHeight: 34,
	    paddingHorizontal: 10,
	  },
	  headerLanguageChoiceActive: {
	    backgroundColor: activeAccentBg,
	    borderColor: activeAccentBorder,
	  },
	  headerLanguageChoiceText: {
	    color: colors.muted,
	    fontSize: 11,
	    fontWeight: '900',
	  },
	  headerLanguageChoiceTextActive: {
	    color: activeAccentText,
	  },
	  headerThemeChoices: {
	    flexDirection: 'row',
	    gap: 6,
	  },
	  headerThemeChoice: {
	    alignItems: 'center',
	    backgroundColor: colors.surface,
	    borderColor: colors.outlineSoft,
	    borderRadius: 999,
	    borderWidth: 1,
	    flex: 1,
	    flexDirection: 'row',
	    gap: 4,
	    justifyContent: 'center',
	    minHeight: 34,
	    paddingHorizontal: 7,
	  },
	  headerThemeChoiceActive: {
	    backgroundColor: activeAccentBg,
	    borderColor: activeAccentBorder,
	  },
	  headerThemeChoiceText: {
	    color: colors.muted,
	    fontSize: 10,
	    fontWeight: '900',
	  },
	  headerThemeChoiceTextActive: {
	    color: activeAccentText,
	  },
	  headerBellButton: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.outlineSoft,
    borderRadius: 20,
    borderWidth: 1,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  logo: {
    height: 38,
    resizeMode: 'contain',
    width: 38,
  },
  wordmarkLogo: {
    height: 50,
    resizeMode: 'contain',
    width: 204,
  },
  appTitle: {
    color: colors.primary,
    fontSize: 20,
    fontWeight: '800',
  },
  headerSub: {
    color: colors.muted,
    fontSize: 12,
  },
  scroll: {
    gap: 14,
    paddingHorizontal: 18,
    paddingTop: IS_WEB ? 10 : 18,
    paddingBottom: IS_WEB ? 118 : 240,
  },
  homeSearchHero: {
    backgroundColor: theme.dark ? '#050A18' : '#F7FCFF',
    borderColor: theme.dark ? 'rgba(143, 215, 255, 0.20)' : 'rgba(6, 78, 140, 0.12)',
    borderRadius: 24,
    borderWidth: 1,
    marginBottom: 8,
    minHeight: 294,
    overflow: 'hidden',
    position: 'relative',
    ...cardShadow,
  },
  homeSearchHeroImage: {
    height: '100%',
    position: 'absolute',
    resizeMode: 'cover',
    width: '100%',
  },
  homeSearchHeroImageDark: {
    width: '100%',
  },
  homeSearchHeroOverlay: {
    gap: 15,
    justifyContent: 'flex-end',
    minHeight: 294,
    paddingBottom: 32,
    paddingHorizontal: 18,
    paddingTop: 14,
    position: 'relative',
  },
  homeSearchTextBlock: {
    gap: 8,
    maxWidth: '76%',
  },
  homeSearchSloganRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 7,
    minHeight: 20,
  },
  homeSearchSlogan: {
    flex: 1,
    fontSize: 15,
    fontWeight: '800',
  },
  homeSearchGreetingEmoji: {
    fontSize: 16,
    lineHeight: 21,
  },
  homeSearchTitle: {
    fontSize: 31,
    fontWeight: '900',
    letterSpacing: -0.4,
    lineHeight: 38,
  },
  homeSearchBox: {
    alignItems: 'center',
    backgroundColor: theme.dark ? 'rgba(11, 24, 42, 0.56)' : 'rgba(255, 255, 255, 0.58)',
    borderColor: theme.dark ? 'rgba(143, 215, 255, 0.18)' : 'rgba(6, 78, 140, 0.12)',
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 10,
    maxWidth: '100%',
    minHeight: 52,
    paddingHorizontal: 14,
    width: '100%',
  },
  homeSearchInput: {
    flex: 1,
    fontSize: 14,
    fontWeight: '800',
    height: 48,
    minWidth: 0,
  },
  homeSearchAreaRow: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  homeSearchAreaPill: {
    alignItems: 'center',
    backgroundColor: theme.dark ? 'rgba(11, 24, 42, 0.48)' : 'rgba(255, 255, 255, 0.52)',
    borderColor: theme.dark ? 'rgba(143, 215, 255, 0.16)' : 'rgba(6, 78, 140, 0.12)',
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 8,
    minHeight: 42,
    minWidth: 0,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  homeSearchAreaTextBlock: {
    minWidth: 0,
  },
  homeSearchAreaLabel: {
    fontSize: 10,
    fontWeight: '800',
    lineHeight: 13,
  },
  homeSearchAreaValue: {
    fontSize: 13,
    fontWeight: '900',
    lineHeight: 16,
    maxWidth: 132,
  },
  homeSearchAreaButton: {
    alignItems: 'center',
    backgroundColor: theme.dark ? 'rgba(12, 107, 143, 0.24)' : 'rgba(255, 255, 255, 0.56)',
    borderColor: theme.dark ? 'rgba(143, 215, 255, 0.18)' : 'rgba(6, 78, 140, 0.14)',
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 6,
    minHeight: 42,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  homeSearchAreaButtonActive: {
    backgroundColor: activeAccentBg,
    borderColor: activeAccentBorder,
  },
  homeSearchAreaButtonText: {
    color: theme.dark ? '#8FE7FF' : colors.primary,
    fontSize: 12,
    fontWeight: '900',
  },
  homeSearchAreaButtonTextActive: {
    color: activeAccentText,
  },
  favoriteBlock: {
    gap: 8,
  },
  favoriteHeaderRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  favoriteTitleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 7,
  },
  favoriteCountText: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '900',
  },
  favoriteSubtitle: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '700',
    lineHeight: 17,
  },
  favoriteShortcutRail: {
    gap: 8,
    paddingRight: 18,
  },
  favoriteShortcutCard: {
    borderRadius: 16,
    overflow: 'hidden',
    width: 220,
  },
  favoriteShortcutGradient: {
    alignItems: 'center',
    borderColor: colors.outlineSoft,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 10,
    minHeight: 72,
    paddingLeft: 11,
    paddingRight: 14,
    paddingVertical: 10,
  },
  favoriteShortcutIcon: {
    alignItems: 'center',
    borderRadius: 13,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  favoriteShortcutTextBlock: {
    flex: 1,
    gap: 3,
    minWidth: 0,
  },
  favoriteShortcutName: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '900',
  },
  favoriteShortcutMeta: {
    color: colors.muted,
    flex: 1,
    fontSize: 12,
    fontWeight: '700',
    minWidth: 0,
  },
  favoriteShortcutMetaRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'space-between',
  },
  favoriteShortcutLevel: {
    alignItems: 'center',
    borderRadius: 999,
    flexDirection: 'row',
    flexShrink: 0,
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  favoriteShortcutLevelText: {
    fontSize: 11,
    fontWeight: '900',
  },
  favoriteCoverCard: {
    borderColor: theme.dark ? 'rgba(143, 215, 255, 0.20)' : 'rgba(8, 122, 141, 0.18)',
    borderRadius: 18,
    borderWidth: 1,
    height: 154,
    overflow: 'hidden',
    position: 'relative',
    width: 250,
    ...cardShadow,
  },
  favoriteCoverImage: {
    height: '100%',
    position: 'absolute',
    resizeMode: 'cover',
    width: '100%',
  },
  favoriteCoverOverlay: {
    flex: 1,
    justifyContent: 'space-between',
    padding: 12,
  },
  favoriteCoverTopRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  favoriteCoverBadge: {
    alignItems: 'center',
    backgroundColor: 'rgba(10, 17, 31, 0.54)',
    borderColor: 'rgba(255, 255, 255, 0.18)',
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  favoriteCoverBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '900',
  },
  favoriteCoverLevel: {
    alignItems: 'center',
    borderRadius: 999,
    flexDirection: 'row',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  favoriteCoverLevelText: {
    fontSize: 11,
    fontWeight: '900',
  },
  favoriteCoverTextBlock: {
    gap: 4,
  },
  favoriteCoverName: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '900',
    textShadowColor: 'rgba(0, 0, 0, 0.40)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 8,
  },
  favoriteCoverMeta: {
    color: 'rgba(255, 255, 255, 0.78)',
    fontSize: 12,
    fontWeight: '800',
  },
  favoriteEmptyNudge: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.outlineSoft,
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 10,
    padding: 12,
    ...cardShadow,
  },
  favoriteEmptyIcon: {
    alignItems: 'center',
    backgroundColor: colors.warningContainer,
    borderRadius: 15,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  favoriteEmptyTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '900',
  },
  favoriteEmptyBody: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: '700',
    lineHeight: 16,
    marginTop: 2,
  },
  favoriteEmptyAction: {
    backgroundColor: activeAccentBg,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  favoriteEmptyActionText: {
    color: activeAccentText,
    fontSize: 11,
    fontWeight: '900',
  },
  insightGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  insightCard: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.outlineSoft,
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: 'row',
    flex: 1,
    gap: 7,
    minHeight: 54,
    paddingHorizontal: 9,
    paddingVertical: 8,
    ...cardShadow,
  },
  insightIcon: {
    alignItems: 'center',
    borderRadius: 999,
    height: 34,
    justifyContent: 'center',
    width: 34,
  },
  insightTextBlock: {
    flex: 1,
    minWidth: 0,
  },
  insightValue: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '900',
    lineHeight: 20,
  },
  insightLabel: {
    color: colors.muted,
    fontSize: 10,
    fontWeight: '900',
    lineHeight: 13,
  },
  activeSeatCard: {
    borderRadius: 16,
    gap: 11,
    overflow: 'hidden',
    padding: 16,
    position: 'relative',
    ...cardShadow,
  },
  activeSeatBlobOne: {
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    borderRadius: 999,
    height: 108,
    position: 'absolute',
    right: -34,
    top: -28,
    width: 108,
  },
  activeSeatBlobTwo: {
    backgroundColor: 'rgba(255, 224, 138, 0.20)',
    borderRadius: 999,
    bottom: -34,
    height: 96,
    left: -28,
    position: 'absolute',
    width: 96,
  },
  activeSeatTop: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 11,
    zIndex: 2,
  },
  activeSeatIcon: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    height: 46,
    justifyContent: 'center',
    width: 46,
  },
  activeSeatTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '900',
  },
  activeSeatRoom: {
    color: 'rgba(255, 255, 255, 0.82)',
    fontFamily: AULAMA_READ_FONT,
    fontSize: 12,
    fontWeight: '800',
    marginTop: 2,
  },
  activeSeatBody: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
    zIndex: 2,
  },
  activeSeatMeta: {
    color: 'rgba(255, 255, 255, 0.86)',
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 18,
    zIndex: 2,
  },
  activeSeatActionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    zIndex: 2,
  },
  activeSeatButton: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 999,
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  activeSeatButtonText: {
    color: '#0C6B8F',
    fontSize: 13,
    fontWeight: '900',
  },
  activeSeatGhostButton: {
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    borderColor: 'rgba(255, 255, 255, 0.30)',
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  activeSeatGhostText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '900',
  },
  quickStartBlock: {
    gap: 8,
  },
  quickStartHeaderRow: {
    alignItems: 'baseline',
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'space-between',
  },
  quickActionCards: {
    flexDirection: 'row',
    gap: 10,
  },
  quickActionCardPressable: {
    flex: 1,
  },
  quickActionCard: {
    alignItems: 'center',
    borderColor: theme.dark ? 'rgba(143, 215, 255, 0.16)' : 'rgba(255, 255, 255, 0.46)',
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 8,
    minHeight: 84,
    overflow: 'hidden',
    paddingHorizontal: 10,
    paddingVertical: 12,
    ...cardShadow,
  },
  quickActionGradientIcon: {
    alignItems: 'center',
    borderRadius: 999,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  quickActionTextBlock: {
    flex: 1,
    minWidth: 0,
  },
  quickActionGradientTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
    lineHeight: 20,
  },
  quickActionGradientBody: {
    color: 'rgba(255, 255, 255, 0.70)',
    fontSize: 12,
    fontWeight: '800',
    lineHeight: 17,
    marginTop: 2,
  },
  quickFindChooser: {
    backgroundColor: theme.dark ? 'rgba(14, 30, 45, 0.92)' : 'rgba(255, 255, 255, 0.92)',
    borderColor: theme.dark ? 'rgba(143, 215, 255, 0.18)' : 'rgba(8, 122, 141, 0.14)',
    borderRadius: 18,
    borderWidth: 1,
    gap: 12,
    padding: 12,
    ...cardShadow,
  },
  quickFindChooserHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  quickFindChooserTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '900',
  },
  quickFindChoiceRow: {
    gap: 9,
  },
  quickFindChoiceButton: {
    alignItems: 'center',
    backgroundColor: theme.dark ? 'rgba(16, 39, 62, 0.82)' : 'rgba(243, 250, 255, 0.86)',
    borderColor: theme.dark ? 'rgba(143, 215, 255, 0.16)' : 'rgba(8, 122, 141, 0.12)',
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 10,
    minHeight: 68,
    paddingHorizontal: 11,
    paddingVertical: 10,
  },
  quickFindChoiceIcon: {
    alignItems: 'center',
    borderRadius: 999,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  quickFindChoiceTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '900',
  },
  quickFindChoiceBody: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '700',
    lineHeight: 16,
    marginTop: 2,
  },
  guestReadOnlyBanner: {
    alignItems: 'center',
    backgroundColor: colors.warningContainer,
    borderColor: colors.warning,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
  },
  guestReadOnlyIcon: {
    alignItems: 'center',
    backgroundColor: theme.dark ? 'rgba(255, 196, 87, 0.14)' : 'rgba(255, 255, 255, 0.72)',
    borderRadius: 999,
    height: 34,
    justifyContent: 'center',
    width: 34,
  },
  guestReadOnlyText: {
    color: colors.warning,
    flex: 1,
    fontSize: 14,
    fontWeight: '900',
    lineHeight: 19,
  },
  quickStartCard: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.outlineSoft,
    borderRadius: 18,
    borderWidth: 1,
    flex: 1,
    gap: 8,
    justifyContent: 'space-between',
    minHeight: 106,
    padding: 10,
    ...cardShadow,
  },
  quickStartIcon: {
    alignItems: 'center',
    borderRadius: 18,
    height: 50,
    justifyContent: 'center',
    width: 50,
  },
  quickStartTitle: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '900',
    textAlign: 'center',
  },
  quickStartAccent: {
    borderRadius: 999,
    height: 4,
    opacity: 0.75,
    width: 34,
  },
  flowBlock: {
    gap: 8,
  },
  flowRail: {
    gap: 10,
    paddingRight: 18,
  },
  flowCard: {
    backgroundColor: colors.surface,
    borderColor: colors.outlineSoft,
    borderRadius: 12,
    borderWidth: 1,
    gap: 6,
    minHeight: 142,
    padding: 12,
    width: 164,
    ...cardShadow,
  },
  flowIcon: {
    alignItems: 'center',
    borderRadius: 14,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  flowTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '900',
  },
	  flowBody: {
	    color: colors.muted,
	    fontSize: 11,
	    fontWeight: '700',
	    lineHeight: 16,
	  },
	  flowDisclosureWrap: {
	    gap: 8,
	  },
	  flowDisclosureCard: {
	    alignItems: 'center',
	    backgroundColor: 'transparent',
	    borderColor: theme.dark ? 'rgba(143, 215, 255, 0.18)' : 'rgba(8, 122, 141, 0.14)',
	    borderRadius: 16,
	    borderWidth: 1,
	    flexDirection: 'row',
	    gap: 11,
	    padding: 12,
	  },
	  flowDisclosureIcon: {
	    alignItems: 'center',
	    backgroundColor: softPrimaryBg,
	    borderRadius: 16,
	    height: 42,
	    justifyContent: 'center',
	    width: 42,
	  },
	  flowDisclosureTitle: {
	    color: colors.text,
	    fontSize: 15,
	    fontWeight: '900',
	  },
	  flowDisclosureBody: {
	    color: colors.muted,
	    fontSize: 12,
	    fontWeight: '700',
	    lineHeight: 17,
	    marginTop: 2,
	  },
	  flowDisclosureAction: {
	    alignItems: 'center',
	    backgroundColor: activeAccentBg,
	    borderRadius: 999,
	    flexDirection: 'row',
	    gap: 4,
	    paddingHorizontal: 9,
	    paddingVertical: 7,
	  },
	  flowDisclosureActionText: {
	    color: activeAccentText,
	    fontSize: 11,
	    fontWeight: '900',
	  },
	  chevronOpen: {
	    transform: [{ rotate: '180deg' }],
	  },
	  bellButton: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.outlineSoft,
    borderRadius: 22,
    borderWidth: 1,
    height: 44,
    justifyContent: 'center',
    position: 'absolute',
    right: 12,
    top: 12,
    width: 44,
  },
  badge: {
    alignItems: 'center',
    backgroundColor: colors.error,
    borderRadius: 10,
    minWidth: 20,
    paddingHorizontal: 5,
    position: 'absolute',
    right: -3,
    top: -4,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  screenTitle: {
    color: colors.primary,
    fontSize: 25,
    fontWeight: '800',
    letterSpacing: 0,
  },
  screenSubtitle: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
  },
  searchBox: {
    alignItems: 'center',
    backgroundColor: colors.surfaceHigh,
    borderColor: colors.outlineSoft,
    borderRadius: 10,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 9,
    paddingHorizontal: 12,
  },
  searchFilterButton: {
    alignItems: 'center',
    backgroundColor: theme.dark ? 'rgba(143, 215, 255, 0.10)' : 'rgba(8, 122, 141, 0.08)',
    borderRadius: 999,
    height: 34,
    justifyContent: 'center',
    width: 34,
  },
  searchFilterButtonActive: {
    backgroundColor: activeAccentBg,
  },
  searchInput: {
    color: colors.text,
    flex: 1,
    fontSize: 15,
    height: 46,
  },
  areaFilter: {
    marginTop: -4,
  },
  areaFilterLabelRow: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: 7,
    minWidth: 0,
  },
  areaFilterPrefix: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '900',
  },
  areaFilterValue: {
    color: colors.primary,
    flex: 1,
    fontSize: 14,
    fontWeight: '900',
  },
  areaFilterMenu: {
    backgroundColor: colors.surface,
    borderColor: colors.outlineSoft,
    borderRadius: 10,
    borderWidth: 1,
    gap: 4,
    padding: 8,
  },
  areaGroup: {
    gap: 4,
    paddingTop: 4,
  },
  areaOption: {
    alignItems: 'center',
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    minHeight: 38,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  areaOptionInset: {
    paddingLeft: 22,
  },
  areaOptionActive: {
    backgroundColor: activeAccentBg,
  },
  areaOptionText: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '800',
  },
  areaOptionCount: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '800',
  },
  areaOptionTextActive: {
    color: activeAccentText,
  },
  sortPanel: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.outlineSoft,
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    minHeight: 46,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  sortTextBlock: {
    flex: 1,
    paddingLeft: 2,
    paddingRight: 8,
  },
  sortControlTitle: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '900',
  },
  sortActiveLabel: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '900',
    marginTop: 1,
  },
  sortHint: {
    color: colors.warning,
    fontSize: 11,
    fontWeight: '700',
    lineHeight: 15,
    marginTop: 3,
  },
  sortButtonRow: {
    flexDirection: 'row',
    gap: 7,
  },
  sortIconButton: {
    alignItems: 'center',
    backgroundColor: colors.surfaceLow,
    borderColor: colors.outlineSoft,
    borderRadius: 999,
    borderWidth: 1,
    height: 38,
    justifyContent: 'center',
    width: 38,
  },
  sortIconButtonActive: {
    backgroundColor: activeAccentBg,
    borderColor: activeAccentBorder,
  },
  sectionHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  roomsTitleRow: {
    alignItems: 'baseline',
    flex: 1,
    flexDirection: 'row',
    gap: 9,
    minWidth: 0,
  },
  roomsSortCluster: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'flex-end',
    position: 'relative',
  },
  sortToast: {
    alignItems: 'center',
    backgroundColor: theme.dark ? 'rgba(143, 215, 255, 0.16)' : 'rgba(8, 122, 141, 0.12)',
    borderColor: theme.dark ? 'rgba(143, 215, 255, 0.28)' : 'rgba(8, 122, 141, 0.20)',
    borderRadius: 999,
    borderWidth: 1,
    minWidth: 92,
    paddingHorizontal: 11,
    paddingVertical: 6,
    position: 'absolute',
    right: 178,
    top: 5,
    zIndex: 10,
  },
  sortToastText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '900',
    textAlign: 'center',
  },
  sectionTitle: {
    color: colors.primary,
    fontSize: 18,
    fontWeight: '800',
  },
  roomCard: {
    backgroundColor: theme.dark ? '#07111F' : '#0A1524',
    borderColor: theme.dark ? 'rgba(143, 215, 255, 0.20)' : 'rgba(8, 122, 141, 0.22)',
    borderRadius: 24,
    borderWidth: 1,
    minHeight: 268,
    overflow: 'hidden',
    position: 'relative',
    ...cardShadow,
  },
  roomCardGradient: {
    gap: 12,
    padding: 14,
    paddingLeft: 18,
    position: 'relative',
  },
  roomCardAccent: {
    bottom: 0,
    left: 0,
    opacity: 0.82,
    position: 'absolute',
    top: 0,
    width: 5,
  },
  roomCardReadonly: {
    opacity: 0.92,
  },
  roomCardTop: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
  },
  roomCoverImage: {
    height: '100%',
    position: 'absolute',
    resizeMode: 'cover',
    width: '100%',
  },
  roomCoverOverlay: {
    flex: 1,
    gap: 12,
    justifyContent: 'flex-end',
    minHeight: 268,
    padding: 18,
  },
  roomCoverTopRow: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    justifyContent: 'flex-end',
    left: 16,
    position: 'absolute',
    right: 16,
    top: 16,
    zIndex: 2,
  },
  roomCoverFavoriteButton: {
    alignItems: 'center',
    backgroundColor: 'rgba(8, 17, 31, 0.72)',
    borderColor: 'rgba(255, 255, 255, 0.18)',
    borderRadius: 999,
    borderWidth: 1,
    height: 46,
    justifyContent: 'center',
    width: 46,
  },
  roomCoverContent: {
    gap: 6,
    paddingRight: 6,
  },
  roomCoverName: {
    color: '#FFFFFF',
    fontFamily: AULAMA_READ_FONT,
    fontSize: 27,
    fontWeight: '900',
    letterSpacing: -0.4,
    textShadowColor: 'rgba(0, 0, 0, 0.48)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 10,
  },
  roomCoverEnglish: {
    color: 'rgba(255, 255, 255, 0.82)',
    fontFamily: AULAMA_READ_FONT,
    fontSize: 14,
    fontWeight: '800',
  },
  roomCoverFavoriteBadge: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255, 224, 138, 0.18)',
    borderColor: 'rgba(255, 224, 138, 0.34)',
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 5,
    marginTop: 3,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  roomCoverFavoriteBadgeText: {
    color: '#FFE08A',
    fontSize: 11,
    fontWeight: '900',
  },
  roomCoverMapRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 7,
    marginTop: 4,
    minHeight: 28,
  },
  roomCoverMapText: {
    color: 'rgba(255, 255, 255, 0.78)',
    flex: 1,
    fontSize: 13,
    fontWeight: '800',
  },
  roomCoverMapLink: {
    color: '#9BE7FF',
    fontSize: 12,
    fontWeight: '900',
  },
  roomCoverChipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 9,
  },
  roomCoverChip: {
    alignItems: 'center',
    backgroundColor: 'rgba(20, 49, 72, 0.46)',
    borderColor: 'rgba(143, 215, 255, 0.14)',
    borderRadius: 14,
    borderWidth: 1,
    flex: 1,
    flexDirection: 'row',
    gap: 8,
    minHeight: 58,
    minWidth: 134,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  roomCoverChipLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.58)',
    borderColor: 'rgba(255, 255, 255, 0.46)',
  },
  roomCoverChipPrimary: {
    backgroundColor: 'rgba(20, 49, 72, 0.46)',
    borderColor: 'rgba(143, 215, 255, 0.14)',
  },
  roomCoverChipLabel: {
    color: 'rgba(255, 255, 255, 0.72)',
    fontSize: 11,
    fontWeight: '800',
  },
  roomCoverChipLabelLight: {
    color: 'rgba(20, 46, 65, 0.74)',
  },
  roomCoverChipValue: {
    fontSize: 16,
    fontWeight: '900',
    marginTop: 2,
  },
  roomIconBadge: {
    alignItems: 'center',
    borderRadius: 16,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  roomName: {
    color: colors.text,
    fontFamily: AULAMA_READ_FONT,
    fontSize: 17,
    fontWeight: '800',
  },
  roomEnglish: {
    color: colors.muted,
    fontFamily: AULAMA_READ_FONT,
    fontSize: 13,
    marginTop: 2,
  },
  roomFavoriteBadge: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: colors.warningContainer,
    borderRadius: 999,
    flexDirection: 'row',
    gap: 4,
    marginTop: 7,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  roomFavoriteBadgeText: {
    color: colors.warning,
    fontSize: 11,
    fontWeight: '900',
  },
  favoriteButton: {
    alignItems: 'center',
    backgroundColor: colors.surfaceLow,
    borderRadius: 20,
    height: 38,
    justifyContent: 'center',
    width: 38,
  },
  metaLine: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  metaText: {
    color: colors.muted,
    flex: 1,
    fontSize: 13,
  },
  mapLinkText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '900',
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  occupancyChip: {
    borderRadius: 7,
    gap: 3,
    minWidth: 116,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  occupancyChipHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 5,
  },
  occupancyLabel: {
    fontSize: 11,
    fontWeight: '700',
  },
  occupancyValue: {
    fontSize: 17,
    fontWeight: '900',
  },
  releaseChip: {
    alignItems: 'center',
    backgroundColor: softPrimaryBg,
    borderRadius: 7,
    flexDirection: 'row',
    gap: 5,
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  releaseChipText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '800',
  },
  readonlyNote: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '700',
  },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.outlineSoft,
    borderRadius: 8,
    borderWidth: 1,
    gap: 12,
    padding: 14,
    ...cardShadow,
  },
  downloadCompactCard: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.outlineSoft,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
    minHeight: 72,
    paddingHorizontal: 14,
    paddingVertical: 12,
    ...cardShadow,
  },
  downloadCompactCopy: {
    flex: 1,
    gap: 3,
    minWidth: 0,
  },
  downloadCompactTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '900',
  },
  downloadCompactText: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '700',
  },
  downloadCompactButton: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 999,
    flexDirection: 'row',
    gap: 6,
    minHeight: 42,
    paddingHorizontal: 14,
  },
  downloadCompactButtonText: {
    color: colors.onPrimary,
    fontSize: 13,
    fontWeight: '900',
  },
  guideCloseBlock: {
    marginTop: 4,
  },
  demoAssistCard: {
    backgroundColor: theme.dark ? 'rgba(47, 58, 16, 0.74)' : '#E3F4EE',
    borderColor: theme.dark ? 'rgba(187, 218, 98, 0.34)' : 'rgba(15, 122, 91, 0.22)',
    borderRadius: 8,
    borderWidth: 1,
    gap: 12,
    padding: 14,
    ...cardShadow,
  },
  adminHero: {
    alignItems: 'center',
    borderRadius: 18,
    flexDirection: 'row',
    gap: 12,
    overflow: 'hidden',
    padding: 15,
    ...cardShadow,
  },
  adminHeroIcon: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    height: 46,
    justifyContent: 'center',
    width: 46,
  },
  adminHeroTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '900',
  },
  adminHeroText: {
    color: 'rgba(255, 255, 255, 0.88)',
    fontSize: 13,
    fontWeight: '800',
    marginTop: 2,
  },
  adminHeroMeta: {
    color: 'rgba(255, 255, 255, 0.74)',
    fontSize: 11,
    fontWeight: '800',
    marginTop: 5,
  },
  adminKpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  adminKpiItem: {
    flexBasis: '47%',
    flexGrow: 1,
  },
  demoRobotCard: {
    backgroundColor: theme.dark ? 'rgba(9, 28, 45, 0.86)' : '#F3FBFF',
    borderColor: theme.dark ? 'rgba(143, 215, 255, 0.26)' : 'rgba(8, 122, 141, 0.22)',
    borderRadius: 18,
    borderWidth: 1,
    gap: 12,
    padding: 14,
    ...cardShadow,
  },
  demoRobotHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 11,
  },
  demoRobotIcon: {
    alignItems: 'center',
    backgroundColor: softPrimaryBg,
    borderRadius: 15,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  demoRobotStatusPill: {
    backgroundColor: colors.surfaceLow,
    borderColor: colors.outlineSoft,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  demoRobotStatusPillActive: {
    backgroundColor: colors.successContainer,
    borderColor: theme.dark ? 'rgba(125, 221, 183, 0.36)' : 'rgba(15, 122, 91, 0.22)',
  },
  demoRobotStatusText: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '900',
  },
  demoRobotStatusTextActive: {
    color: colors.success,
  },
  demoRobotStats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  demoRobotStat: {
    backgroundColor: colors.surface,
    borderColor: colors.outlineSoft,
    borderRadius: 12,
    borderWidth: 1,
    flexBasis: '47%',
    flexGrow: 1,
    paddingHorizontal: 11,
    paddingVertical: 10,
  },
  demoRobotStatValue: {
    color: colors.text,
    fontSize: 21,
    fontWeight: '900',
  },
  demoRobotStatLabel: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '800',
    marginTop: 2,
  },
  demoRobotMetaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'space-between',
  },
  demoRobotEventList: {
    backgroundColor: theme.dark ? 'rgba(143, 215, 255, 0.08)' : 'rgba(143, 215, 255, 0.16)',
    borderRadius: 12,
    gap: 4,
    paddingHorizontal: 11,
    paddingVertical: 9,
  },
  demoRobotIntensityRow: {
    flexDirection: 'row',
    gap: 8,
  },
  demoRobotIntensityButton: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.outlineSoft,
    borderRadius: 999,
    borderWidth: 1,
    flex: 1,
    paddingVertical: 10,
  },
  demoRobotIntensityButtonActive: {
    backgroundColor: activeAccentBg,
    borderColor: activeAccentBorder,
  },
  demoRobotIntensityText: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '900',
  },
  demoRobotIntensityTextActive: {
    color: colors.primary,
  },
  adminCaseCard: {
    backgroundColor: colors.surfaceLow,
    borderColor: colors.outlineSoft,
    borderRadius: 12,
    borderWidth: 1,
    gap: 9,
    padding: 11,
  },
  adminCaseTop: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
  },
  adminCaseIcon: {
    alignItems: 'center',
    backgroundColor: softPrimaryBg,
    borderRadius: 14,
    height: 38,
    justifyContent: 'center',
    width: 38,
  },
  adminCaseIconTomato: {
    alignItems: 'center',
    backgroundColor: theme.dark ? 'rgba(239, 68, 68, 0.18)' : 'rgba(224, 68, 53, 0.12)',
    borderRadius: 14,
    height: 38,
    justifyContent: 'center',
    width: 38,
  },
  adminReportMetaRow: {
    backgroundColor: colors.surface,
    borderColor: colors.outlineSoft,
    borderRadius: 10,
    borderWidth: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  adminEvidenceImage: {
    backgroundColor: colors.surface,
    borderColor: colors.outlineSoft,
    borderRadius: 12,
    borderWidth: 1,
    height: 150,
    resizeMode: 'cover',
    width: '100%',
  },
  adminChatEvidenceBox: {
    backgroundColor: colors.surface,
    borderColor: colors.outlineSoft,
    borderRadius: 12,
    borderWidth: 1,
    gap: 6,
    padding: 10,
  },
  adminEvidenceMissing: {
    alignItems: 'center',
    backgroundColor: colors.surfaceLow,
    borderColor: colors.outlineSoft,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  adminScoreText: {
    color: colors.primary,
    fontSize: 15,
    fontVariant: ['tabular-nums'],
    fontWeight: '900',
  },
  adminTrendRow: {
    alignItems: 'center',
    borderTopColor: colors.outlineSoft,
    borderTopWidth: 1,
    flexDirection: 'row',
    gap: 12,
    paddingTop: 11,
  },
  miniChartBox: {
    alignItems: 'center',
    backgroundColor: colors.surfaceLow,
    borderColor: colors.outlineSoft,
    borderRadius: 12,
    borderWidth: 1,
    height: 58,
    justifyContent: 'center',
    width: 148,
  },
  adminUserRow: {
    alignItems: 'center',
    borderTopColor: colors.outlineSoft,
    borderTopWidth: 1,
    flexDirection: 'row',
    gap: 10,
    paddingTop: 10,
  },
  adminUserIcon: {
    alignItems: 'center',
    backgroundColor: colors.surfaceLow,
    borderRadius: 999,
    height: 38,
    justifyContent: 'center',
    width: 38,
  },
  cardTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '800',
  },
  cardTitleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    minWidth: 0,
  },
  cardTitleIcon: {
    alignItems: 'center',
    backgroundColor: colors.surfaceLow,
    borderRadius: 999,
    height: 30,
    justifyContent: 'center',
    width: 30,
  },
  cardTitleWithIconText: {
    flexShrink: 1,
  },
	  cardText: {
	    color: colors.muted,
	    fontSize: 14,
	    lineHeight: 20,
	  },
  focusPomodoroCard: {
    borderColor: theme.dark ? activeAccentBorder : colors.outlineSoft,
    borderRadius: 24,
    borderWidth: 1,
    gap: 16,
    overflow: 'hidden',
    padding: 16,
    position: 'relative',
    ...cardShadow,
  },
  focusHeroHeader: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
  },
  focusKicker: {
    color: colors.secondary,
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  focusHeroTitle: {
    color: colors.text,
    fontSize: 25,
    fontWeight: '900',
    letterSpacing: -0.9,
    marginTop: 4,
  },
  focusHeroBody: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 6,
  },
  focusSegment: {
    backgroundColor: theme.dark ? 'rgba(9, 22, 38, 0.72)' : colors.surfaceLow,
    borderColor: theme.dark ? activeAccentBorder : colors.outlineSoft,
    borderWidth: 1,
  },
  focusActionRow: {
    gap: 10,
    width: '100%',
  },
  focusSoundCard: {
    backgroundColor: theme.dark ? 'rgba(13, 26, 39, 0.82)' : colors.surface,
    borderColor: colors.outlineSoft,
    borderRadius: 18,
    borderWidth: 1,
    gap: 12,
    padding: 14,
    ...cardShadow,
  },
	  pomodoroRhythmBlock: {
	    gap: 8,
	  },
	  pomodoroChipRow: {
	    flexDirection: 'row',
	    flexWrap: 'wrap',
	    gap: 8,
	  },
	  pomodoroChip: {
	    alignItems: 'center',
	    borderRadius: 999,
	    flexDirection: 'row',
	    gap: 6,
	    paddingHorizontal: 10,
	    paddingVertical: 7,
	  },
	  pomodoroChipText: {
	    fontSize: 12,
	    fontWeight: '900',
	  },
	  timerPanel: {
	    alignItems: 'center',
	    borderColor: theme.dark ? activeAccentBorder : colors.outlineSoft,
    backgroundColor: theme.dark ? 'rgba(7, 17, 31, 0.62)' : colors.surface,
    borderRadius: 22,
    borderWidth: 1,
    gap: 12,
    overflow: 'hidden',
    paddingHorizontal: 16,
    paddingVertical: 14,
    position: 'relative',
  },
  timerPatternDotOne: {
    backgroundColor: theme.dark ? 'rgba(255, 196, 87, 0.28)' : colors.warningContainer,
    borderRadius: 999,
    height: theme.dark ? 92 : 76,
    opacity: theme.dark ? 1 : 0.58,
    position: 'absolute',
    right: -28,
    top: -30,
    width: theme.dark ? 92 : 76,
  },
  timerPatternDotTwo: {
    backgroundColor: theme.dark ? 'rgba(239, 68, 68, 0.16)' : colors.errorContainer,
    borderRadius: 999,
    bottom: -36,
    height: theme.dark ? 120 : 96,
    left: -30,
    opacity: theme.dark ? 1 : 0.46,
    position: 'absolute',
    width: theme.dark ? 120 : 96,
  },
  timerMetaRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'space-between',
    width: '100%',
    zIndex: 2,
  },
  timerStatePill: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: activeAccentBorder,
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 6,
    minHeight: 30,
    paddingHorizontal: 10,
  },
  timerStatePillActive: {
    backgroundColor: colors.primaryContainer,
    borderColor: colors.primaryContainer,
  },
  timerStateText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '900',
  },
  timerStateTextActive: {
    color: '#FFFFFF',
  },
  timerModeLabel: {
    color: activeAccentText,
    flexShrink: 1,
    fontSize: 12,
    fontWeight: '900',
    textAlign: 'right',
    textTransform: 'uppercase',
  },
  timerValue: {
    color: colors.primary,
    fontSize: 48,
    fontWeight: '900',
    letterSpacing: 0,
  },
  tomatoWrap: {
    alignItems: 'center',
    height: 156,
    justifyContent: 'center',
    width: 156,
    zIndex: 2,
  },
  tomatoPulseHalo: {
    backgroundColor: theme.dark ? 'rgba(111, 229, 208, 0.14)' : colors.primaryContainer,
    borderColor: theme.dark ? 'rgba(143, 215, 255, 0.26)' : colors.outlineSoft,
    borderRadius: 999,
    borderWidth: 1,
    height: 154,
    opacity: theme.dark ? 1 : 0.58,
    position: 'absolute',
    width: 154,
  },
  tomatoOrbitRing: {
    borderColor: theme.dark ? 'rgba(143, 215, 255, 0.44)' : colors.outlineSoft,
    borderRadius: 999,
    borderWidth: 1,
    height: 142,
    position: 'absolute',
    width: 142,
  },
  tomatoOrbitDot: {
    backgroundColor: colors.secondary,
    borderColor: theme.dark ? colors.background : colors.surface,
    borderRadius: 999,
    borderWidth: 2,
    height: 14,
    left: 64,
    position: 'absolute',
    top: -7,
    width: 14,
  },
  tomatoGlow: {
    backgroundColor: 'rgba(255, 111, 79, 0.20)',
    borderRadius: 999,
    height: 134,
    position: 'absolute',
    width: 134,
  },
  tomatoGlowActive: {
    backgroundColor: 'rgba(255, 111, 79, 0.32)',
  },
  tomatoLeafCluster: {
    position: 'absolute',
    top: 0,
    zIndex: 4,
  },
  tomatoBody: {
    alignItems: 'center',
    borderColor: 'rgba(255, 255, 255, 0.42)',
    borderRadius: 64,
    borderWidth: 2,
    height: 128,
    justifyContent: 'center',
    overflow: 'hidden',
    paddingTop: 10,
    width: 128,
  },
  tomatoHighlight: {
    backgroundColor: 'rgba(255, 255, 255, 0.32)',
    borderRadius: 999,
    height: 36,
    left: 22,
    position: 'absolute',
    top: 22,
    transform: [{ rotate: '-18deg' }],
    width: 18,
  },
  tomatoTimerValue: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: -1,
    marginTop: 2,
  },
  tomatoTimerHint: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.4,
    marginTop: 2,
  },
  timerProgressTrack: {
    backgroundColor: theme.dark ? 'rgba(143, 215, 255, 0.16)' : colors.surfaceLow,
    borderRadius: 999,
    height: 8,
    overflow: 'hidden',
    width: '100%',
    zIndex: 2,
  },
  timerProgressFill: {
    backgroundColor: colors.secondary,
    borderRadius: 999,
    height: '100%',
  },
  timerStatus: {
    color: activeAccentText,
    fontSize: 15,
    fontWeight: '900',
  },
  segment: {
    backgroundColor: colors.surfaceHigh,
    borderRadius: 999,
    flexDirection: 'row',
    padding: 4,
  },
  segmentButton: {
    alignItems: 'center',
    borderRadius: 999,
    flex: 1,
    paddingVertical: 10,
  },
  segmentButtonActive: {
    backgroundColor: colors.surface,
  },
  segmentText: {
    color: colors.muted,
    fontSize: 14,
    fontWeight: '800',
  },
  segmentTextActive: {
    color: colors.primary,
  },
  modeGuide: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.outlineSoft,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    padding: 12,
    ...cardShadow,
  },
  modeGuideIcon: {
    alignItems: 'center',
    borderRadius: 16,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  modeGuideTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '900',
  },
  modeGuideBody: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: '700',
    lineHeight: 15,
    marginTop: 2,
  },
  modeGuideChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    marginTop: 10,
  },
  modeGuideChip: {
    alignItems: 'center',
    backgroundColor: 'transparent',
    borderColor: colors.outlineSoft,
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 5,
    paddingHorizontal: 7,
    paddingVertical: 5,
  },
  modeGuideChipIcon: {
    alignItems: 'center',
    borderRadius: 999,
    height: 22,
    justifyContent: 'center',
    width: 22,
  },
  modeGuideChipText: {
    color: colors.muted,
    fontSize: 10,
    fontWeight: '800',
  },
  findShortcutCard: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: activeAccentBorder,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 11,
    padding: 12,
    ...cardShadow,
  },
  findShortcutIcon: {
    alignItems: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.14)',
    borderRadius: 16,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  findShortcutTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '900',
  },
  findShortcutBody: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: '700',
    marginTop: 2,
  },
  findShortcutBadge: {
    alignItems: 'center',
    backgroundColor: activeAccentBg,
    borderRadius: 999,
    minWidth: 34,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  findShortcutBadgeText: {
    color: activeAccentText,
    fontSize: 12,
    fontWeight: '900',
  },
  settingsOptionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  settingsOption: {
    backgroundColor: colors.surfaceLow,
    borderColor: colors.outlineSoft,
    borderRadius: 8,
    borderWidth: 1,
    flexGrow: 1,
    minWidth: '30%',
    paddingHorizontal: 12,
    paddingVertical: 11,
  },
  settingsOptionHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  settingsOptionIcon: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.outlineSoft,
    borderRadius: 999,
    borderWidth: 1,
    height: 30,
    justifyContent: 'center',
    width: 30,
  },
  settingsOptionIconActive: {
    backgroundColor: theme.dark ? 'rgba(111, 229, 208, 0.16)' : '#FFFFFF',
    borderColor: activeAccentBorder,
  },
  settingsOptionBadge: {
    backgroundColor: colors.primaryContainer,
    borderRadius: 999,
    flexShrink: 1,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  settingsOptionBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '900',
  },
  settingsOptionActive: {
    backgroundColor: activeAccentBg,
    borderColor: activeAccentBorder,
  },
  settingsOptionTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '900',
  },
  settingsOptionTitleActive: {
    color: activeAccentText,
  },
  settingsOptionSubtitle: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '800',
    marginTop: 3,
  },
  roomSwitcher: {
    gap: 8,
  },
  roomSwitchChip: {
    backgroundColor: colors.surface,
    borderColor: colors.outlineSoft,
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  roomSwitchChipActive: {
    backgroundColor: softPrimaryBg,
    borderColor: colors.primary,
  },
  roomSwitchText: {
    color: colors.muted,
    fontFamily: AULAMA_READ_FONT,
    fontSize: 13,
    fontWeight: '700',
  },
  roomSwitchTextActive: {
    color: colors.primary,
  },
  smallLabel: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  seatPicker: {
    gap: 10,
  },
  seatRangeSwitcher: {
    gap: 8,
    paddingRight: 4,
  },
  seatRangeChip: {
    alignItems: 'center',
    backgroundColor: colors.surfaceLow,
    borderColor: colors.outlineSoft,
    borderRadius: 999,
    borderWidth: 1,
    minWidth: 82,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  seatRangeChipActive: {
    backgroundColor: softPrimaryBg,
    borderColor: colors.primary,
  },
  seatRangeText: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '900',
  },
  seatRangeTextActive: {
    color: colors.primary,
  },
  seatGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  seatCell: {
    alignItems: 'center',
    backgroundColor: colors.surfaceLow,
    borderColor: colors.outlineSoft,
    borderRadius: 7,
    borderWidth: 1,
    height: 42,
    justifyContent: 'center',
    width: '18.2%',
  },
  seatCellSelected: {
    backgroundColor: colors.primaryContainer,
    borderColor: colors.primaryContainer,
  },
  seatCellMine: {
    backgroundColor: colors.success,
    borderColor: colors.success,
  },
  seatText: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '800',
  },
  seatTextSelected: {
    color: colors.onPrimary,
  },
  infoStrip: {
    alignItems: 'center',
    backgroundColor: softPrimaryBg,
    borderRadius: 8,
    flexDirection: 'row',
    gap: 8,
    padding: 10,
  },
  warningStrip: {
    backgroundColor: colors.warningContainer,
  },
  infoText: {
    color: colors.primary,
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
  },
  warningText: {
    color: colors.warning,
  },
  openingStatusChip: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: 999,
    flexDirection: 'row',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  openingStatusChipCompact: {
    backgroundColor: 'rgba(8, 17, 31, 0.62)',
    borderColor: 'rgba(255, 255, 255, 0.16)',
    borderWidth: 1,
    paddingHorizontal: 9,
    paddingVertical: 7,
  },
  openingStatusText: {
    fontSize: 12,
    fontWeight: '900',
  },
  openingStatusTextCompact: {
    color: '#FFFFFF',
    fontSize: 11,
  },
  openingNotice: {
    alignItems: 'flex-start',
    backgroundColor: colors.warningContainer,
    borderColor: theme.dark ? 'rgba(255, 196, 87, 0.24)' : 'rgba(173, 111, 0, 0.20)',
    borderRadius: 10,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 10,
    padding: 12,
  },
  openingNoticeIcon: {
    alignItems: 'center',
    backgroundColor: theme.dark ? 'rgba(255, 196, 87, 0.13)' : 'rgba(255, 255, 255, 0.64)',
    borderRadius: 999,
    height: 34,
    justifyContent: 'center',
    width: 34,
  },
  openingNoticeTitle: {
    color: colors.warning,
    fontSize: 14,
    fontWeight: '900',
  },
  openingNoticeBody: {
    color: colors.warning,
    fontSize: 12,
    fontWeight: '700',
    lineHeight: 17,
    marginTop: 2,
  },
  levelRow: {
    flexDirection: 'row',
    gap: 10,
  },
  levelButton: {
    alignItems: 'center',
    borderRadius: 8,
    flex: 1,
    paddingVertical: 12,
  },
  levelText: {
    fontSize: 16,
    fontWeight: '900',
  },
  releaseCard: {
    backgroundColor: colors.surface,
    borderColor: theme.dark ? colors.outlineSoft : 'rgba(0, 95, 184, 0.18)',
    borderRadius: 8,
    borderWidth: 1,
    overflow: 'hidden',
    ...cardShadow,
  },
  releaseCardGradient: {
    gap: 12,
    padding: 14,
    paddingLeft: 18,
    position: 'relative',
  },
  releaseCardAccent: {
    bottom: 0,
    left: 0,
    opacity: 0.82,
    position: 'absolute',
    top: 0,
    width: 5,
  },
  releaseHeaderRow: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 14,
  },
  releaseHeaderText: {
    flex: 1,
  },
  releaseNotifyTrigger: {
    alignItems: 'center',
    borderRadius: 999,
    borderWidth: 1,
    height: 54,
    justifyContent: 'center',
    marginTop: 4,
    position: 'relative',
    width: 54,
    ...cardShadow,
  },
  releaseNotifyTriggerEnabled: {
    backgroundColor: colors.successContainer,
    borderColor: colors.success,
  },
  releaseNotifyTriggerDisabled: {
    backgroundColor: colors.errorContainer,
    borderColor: colors.error,
  },
  releaseNotifyTriggerOpen: {
    transform: [{ scale: 1.04 }],
  },
  releaseNotifyTriggerDot: {
    borderColor: colors.surface,
    borderRadius: 999,
    borderWidth: 2,
    height: 13,
    position: 'absolute',
    right: 4,
    top: 4,
    width: 13,
  },
  releaseNotifyTriggerDotEnabled: {
    backgroundColor: colors.success,
  },
  releaseNotifyTriggerDotDisabled: {
    backgroundColor: colors.error,
  },
  notificationSettingsCard: {
    borderColor: colors.outlineSoft,
    borderRadius: 18,
    borderWidth: 1,
    gap: 14,
    overflow: 'hidden',
    padding: 16,
    ...cardShadow,
  },
  notificationSettingsHeaderRow: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 8,
  },
  notificationSettingsHeader: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: 12,
  },
  notificationSettingsIcon: {
    alignItems: 'center',
    borderRadius: 18,
    borderWidth: 1,
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  notificationSettingsIconEnabled: {
    backgroundColor: colors.successContainer,
    borderColor: colors.success,
  },
  notificationSettingsIconDisabled: {
    backgroundColor: colors.errorContainer,
    borderColor: colors.error,
  },
  notificationSettingsClose: {
    alignItems: 'center',
    backgroundColor: colors.surfaceLow,
    borderColor: colors.outlineSoft,
    borderRadius: 999,
    borderWidth: 1,
    height: 32,
    justifyContent: 'center',
    width: 32,
  },
  notificationMetaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  notificationMetaChip: {
    alignItems: 'center',
    backgroundColor: colors.surfaceLow,
    borderColor: colors.outlineSoft,
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  notificationMetaText: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '800',
  },
  notificationSectionBlock: {
    gap: 8,
  },
  weekdayChipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  weekdayChip: {
    alignItems: 'center',
    backgroundColor: colors.surfaceLow,
    borderColor: colors.outlineSoft,
    borderRadius: 999,
    borderWidth: 1,
    justifyContent: 'center',
    minWidth: 44,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  weekdayChipActive: {
    backgroundColor: colors.primaryContainer,
    borderColor: colors.primary,
  },
  weekdayChipText: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '900',
  },
  weekdayChipTextActive: {
    color: '#FFFFFF',
  },
  notificationTimeRow: {
    flexDirection: 'row',
    gap: 10,
  },
  notificationSwitchTrack: {
    backgroundColor: colors.surfaceLow,
    borderColor: colors.outlineSoft,
    borderRadius: 999,
    borderWidth: 1,
    height: 32,
    justifyContent: 'center',
    paddingHorizontal: 4,
    width: 58,
  },
  notificationSwitchTrackActive: {
    backgroundColor: colors.primaryContainer,
    borderColor: colors.primary,
  },
  notificationSwitchThumb: {
    backgroundColor: colors.muted,
    borderRadius: 999,
    height: 24,
    width: 24,
  },
  notificationSwitchThumbActive: {
    alignSelf: 'flex-end',
    backgroundColor: '#FFFFFF',
  },
  releaseEmptyCard: {
    backgroundColor: colors.surface,
    borderColor: theme.dark ? colors.outlineSoft : 'rgba(239, 68, 68, 0.16)',
    borderRadius: 14,
    borderWidth: 1,
    gap: 14,
    overflow: 'hidden',
    padding: 16,
    position: 'relative',
    ...cardShadow,
  },
  releaseEmptyBlobOne: {
    backgroundColor: 'rgba(239, 68, 68, 0.14)',
    borderRadius: 999,
    height: 118,
    position: 'absolute',
    right: -38,
    top: -34,
    width: 118,
  },
  releaseEmptyBlobTwo: {
    backgroundColor: 'rgba(39, 174, 96, 0.13)',
    borderRadius: 999,
    bottom: -46,
    height: 132,
    left: -38,
    position: 'absolute',
    width: 132,
  },
  releaseEmptyHeroRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    zIndex: 2,
  },
  releaseEmptyHeroIcon: {
    alignItems: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.14)',
    borderColor: 'rgba(239, 68, 68, 0.18)',
    borderRadius: 18,
    borderWidth: 1,
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  releaseEmptyTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '900',
  },
  releaseEmptyBody: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 19,
    marginTop: 3,
  },
  releaseEmptyGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    zIndex: 2,
  },
  releaseEmptyItem: {
    alignItems: 'center',
    backgroundColor: colors.surfaceLow,
    borderColor: colors.outlineSoft,
    borderRadius: 10,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 7,
    paddingHorizontal: 9,
    paddingVertical: 8,
  },
  releaseEmptyItemIcon: {
    alignItems: 'center',
    borderRadius: 999,
    height: 28,
    justifyContent: 'center',
    width: 28,
  },
  releaseEmptyItemText: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '800',
  },
  releaseIconBadge: {
    alignItems: 'center',
    borderRadius: 16,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  queuePill: {
    alignItems: 'center',
    borderRadius: 14,
    flexDirection: 'row',
    gap: 4,
    justifyContent: 'center',
    minWidth: 48,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  queuePillText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
    textShadowColor: 'rgba(0, 0, 0, 0.22)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  actionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  handoverChatBox: {
    backgroundColor: theme.dark ? 'rgba(9, 30, 44, 0.72)' : 'rgba(255, 255, 255, 0.74)',
    borderColor: colors.outlineSoft,
    borderRadius: 8,
    borderWidth: 1,
    gap: 8,
    padding: 10,
  },
  handoverChatHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  handoverChatTitle: {
    color: colors.text,
    flex: 1,
    fontSize: 13,
    fontWeight: '900',
  },
  handoverChatMessages: {
    gap: 8,
    paddingTop: 4,
  },
  chatBubble: {
    borderRadius: 10,
    maxWidth: '92%',
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  chatBubbleMine: {
    alignSelf: 'flex-end',
    backgroundColor: colors.primary,
  },
  chatBubbleOther: {
    alignSelf: 'flex-start',
    backgroundColor: theme.dark ? 'rgba(148, 163, 184, 0.14)' : 'rgba(15, 47, 74, 0.08)',
  },
  chatBubbleText: {
    color: theme.dark ? '#FFFFFF' : colors.text,
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 18,
  },
  chatBubbleTime: {
    color: theme.dark ? 'rgba(255,255,255,0.68)' : colors.muted,
    fontSize: 10,
    fontWeight: '700',
    marginTop: 3,
  },
  chatComposer: {
    gap: 8,
  },
  chatInput: {
    backgroundColor: colors.surfaceLow,
    borderColor: colors.outlineSoft,
    borderRadius: 8,
    borderWidth: 1,
    color: colors.text,
    fontSize: 13,
    minHeight: 46,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  chatSendButton: {
    alignItems: 'center',
    alignSelf: 'flex-end',
    backgroundColor: colors.primary,
    borderRadius: 999,
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  chatSendText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
  },
  smallAction: {
    alignItems: 'center',
    backgroundColor: colors.primaryContainer,
    borderColor: theme.dark ? 'rgba(143, 215, 255, 0.34)' : 'rgba(6, 78, 140, 0.18)',
    borderWidth: 1,
    borderRadius: 999,
    flexDirection: 'row',
    gap: 6,
    justifyContent: 'center',
    minHeight: 40,
    paddingHorizontal: 12,
    paddingVertical: 9,
    shadowColor: colors.primary,
    shadowOpacity: theme.dark ? 0.24 : 0.16,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
  },
  smallIconAction: {
    height: 42,
    minHeight: 42,
    minWidth: 42,
    paddingHorizontal: 0,
    paddingVertical: 0,
    width: 42,
  },
  smallActionText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '900',
    textShadowColor: 'rgba(0, 0, 0, 0.18)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  smallGhost: {
    backgroundColor: colors.surfaceLow,
    borderColor: colors.outlineSoft,
    shadowOpacity: 0,
  },
  smallGhostText: {
    color: colors.text,
    textShadowRadius: 0,
  },
  smallActionTextDisabled: {
    color: colors.muted,
  },
	  profileHeader: {
	    alignItems: 'center',
	    flexDirection: 'row',
	    gap: 12,
	  },
	  avatarEditable: {
	    minHeight: 58,
	    minWidth: 58,
	    position: 'relative',
	  },
	  avatarEditBadge: {
	    alignItems: 'center',
	    backgroundColor: colors.primary,
	    borderColor: colors.surface,
	    borderRadius: 999,
	    borderWidth: 2,
	    bottom: 2,
	    height: 24,
	    justifyContent: 'center',
	    position: 'absolute',
	    right: 2,
	    width: 24,
	  },
	  avatarEditorCard: {
	    backgroundColor: colors.surface,
	    borderColor: activeAccentBorder,
	    borderRadius: 16,
	    borderWidth: 1,
	    gap: 12,
	    padding: 13,
	    ...cardShadow,
	  },
	  avatarEditorTop: {
	    alignItems: 'center',
	    flexDirection: 'row',
	    gap: 10,
	    justifyContent: 'space-between',
	  },
	  avatarEditorTitleRow: {
	    alignItems: 'center',
	    flexDirection: 'row',
	    flex: 1,
	    gap: 8,
	  },
	  avatarCropWrap: {
	    alignItems: 'center',
	    gap: 10,
	  },
	  avatarCropHintRow: {
	    alignItems: 'center',
	    flexDirection: 'row',
	    gap: 7,
	  },
	  avatarCropHintText: {
	    color: colors.muted,
	    fontSize: 12,
	    fontWeight: '800',
	  },
	  avatarCropFrame: {
	    alignSelf: 'center',
	    backgroundColor: colors.surfaceLow,
	    borderColor: activeAccentBorder,
	    borderRadius: AVATAR_CROP_FRAME_SIZE / 2,
	    borderWidth: 1,
	    height: AVATAR_CROP_FRAME_SIZE,
	    overflow: 'hidden',
	    position: 'relative',
	    width: AVATAR_CROP_FRAME_SIZE,
	    ...(IS_WEB ? ({ cursor: 'grab', touchAction: 'none', userSelect: 'none' } as unknown as ViewStyle) : null),
	  },
	  avatarCropImage: {
	    position: 'absolute',
	  },
	  avatarCropImageFallback: {
	    height: AVATAR_CROP_FRAME_SIZE,
	    left: 0,
	    top: 0,
	    width: AVATAR_CROP_FRAME_SIZE,
	  },
	  avatarCropGridLineVertical: {
	    backgroundColor: theme.dark ? 'rgba(255, 255, 255, 0.34)' : 'rgba(8, 25, 42, 0.20)',
	    bottom: 0,
	    position: 'absolute',
	    top: 0,
	    width: 1,
	  },
	  avatarCropGridLineHorizontal: {
	    backgroundColor: theme.dark ? 'rgba(255, 255, 255, 0.34)' : 'rgba(8, 25, 42, 0.20)',
	    height: 1,
	    left: 0,
	    position: 'absolute',
	    right: 0,
	  },
	  avatarCropLoading: {
	    alignItems: 'center',
	    backgroundColor: theme.dark ? 'rgba(3, 13, 24, 0.58)' : 'rgba(255, 255, 255, 0.58)',
	    bottom: 0,
	    justifyContent: 'center',
	    left: 0,
	    position: 'absolute',
	    right: 0,
	    top: 0,
	  },
	  avatarCropControls: {
	    flexDirection: 'row',
	    flexWrap: 'wrap',
	    gap: 8,
	    justifyContent: 'center',
	  },
	  profileAvatarCard: {
	    alignItems: 'center',
	    backgroundColor: colors.surface,
	    borderColor: colors.outlineSoft,
	    borderRadius: 14,
	    borderWidth: 1,
	    flexDirection: 'row',
	    gap: 12,
	    padding: 13,
	    ...cardShadow,
	  },
	  profileAvatarPreview: {
	    alignItems: 'center',
	    backgroundColor: activeAccentBg,
	    borderColor: activeAccentBorder,
	    borderRadius: 28,
	    borderWidth: 1,
	    height: 56,
	    justifyContent: 'center',
	    overflow: 'hidden',
	    width: 56,
	  },
	  profileAvatarActions: {
	    flexDirection: 'row',
	    flexWrap: 'wrap',
	    gap: 8,
	    marginTop: 10,
	  },
  releaseTimeActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  profileStatRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  studentIdentityCard: {
    alignItems: 'center',
    backgroundColor: colors.successContainer,
    borderColor: theme.dark ? 'rgba(125, 221, 183, 0.34)' : 'rgba(15, 122, 91, 0.18)',
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  studentIdentityIcon: {
    alignItems: 'center',
    backgroundColor: theme.dark ? 'rgba(125, 221, 183, 0.16)' : 'rgba(255, 255, 255, 0.72)',
    borderRadius: 999,
    height: 34,
    justifyContent: 'center',
    width: 34,
  },
  studentIdentityText: {
    color: colors.success,
    fontSize: 13,
    fontWeight: '900',
    lineHeight: 18,
  },
  studentBenefitList: {
    gap: 8,
  },
  studentBenefitRow: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 8,
  },
  studentBenefitText: {
    color: colors.text,
    flex: 1,
    fontSize: 13,
    fontWeight: '800',
    lineHeight: 18,
  },
  profileStatCard: {
    backgroundColor: colors.surface,
    borderColor: colors.outlineSoft,
    borderRadius: 12,
    borderWidth: 1,
    flex: 1,
    flexBasis: IS_WEB ? '22%' : '46%',
    gap: 5,
    minHeight: 104,
    minWidth: 148,
    padding: 10,
    ...cardShadow,
  },
  profileStatCardPressed: {
    backgroundColor: colors.surfaceLow,
  },
  profileStatTopRow: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'space-between',
  },
  profileStatIcon: {
    alignItems: 'center',
    borderRadius: 13,
    height: 34,
    justifyContent: 'center',
    width: 34,
  },
  profileStatChevron: {
    alignItems: 'center',
    backgroundColor: colors.surfaceLow,
    borderRadius: 999,
    height: 24,
    justifyContent: 'center',
    width: 24,
  },
  profileStatValue: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '900',
  },
  profileStatLabel: {
    color: colors.muted,
    fontSize: 10,
    fontWeight: '800',
    lineHeight: 13,
  },
  guestProfileHero: {
    borderRadius: 18,
    gap: 10,
    overflow: 'hidden',
    padding: 20,
    ...cardShadow,
  },
  guestProfileIcon: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    height: 52,
    justifyContent: 'center',
    width: 52,
  },
  guestProfileTitle: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '900',
  },
  guestProfileBody: {
    color: 'rgba(255, 255, 255, 0.88)',
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 22,
  },
	  avatar: {
	    alignItems: 'center',
	    backgroundColor: softPrimaryBg,
	    borderColor: activeAccentBorder,
	    borderWidth: 1,
	    borderRadius: 26,
	    height: 52,
	    justifyContent: 'center',
	    overflow: 'hidden',
	    width: 52,
	  },
	  avatarText: {
	    color: activeAccentText,
	    fontSize: 16,
	    fontWeight: '900',
	  },
	  profileAvatarImage: {
	    borderRadius: 999,
	    height: '100%',
	    resizeMode: 'cover',
	    width: '100%',
	  },
  scoreBox: {
    alignItems: 'center',
    backgroundColor: colors.successContainer,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  scoreBoxDanger: {
    backgroundColor: colors.errorContainer,
  },
  scoreValue: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '900',
  },
  scoreLabel: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: '700',
  },
  recordRow: {
    alignItems: 'center',
    borderTopColor: colors.outlineSoft,
    borderTopWidth: 1,
    flexDirection: 'row',
    gap: 10,
    paddingTop: 10,
  },
  recordTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '800',
  },
  smallDangerButton: {
    alignItems: 'center',
    backgroundColor: colors.errorContainer,
    borderRadius: 999,
    flexDirection: 'row',
    gap: 5,
    minHeight: 34,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  smallDangerText: {
    color: colors.error,
    fontSize: 12,
    fontWeight: '800',
  },
  notificationRow: {
    borderTopColor: colors.outlineSoft,
    borderTopWidth: 1,
    gap: 4,
    paddingTop: 10,
  },
  panelHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'space-between',
  },
  notificationsHeroCard: {
    borderColor: colors.outlineSoft,
    borderRadius: 26,
    borderWidth: 1,
    gap: 18,
    padding: 18,
    ...cardShadow,
  },
  notificationsHeroTop: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
  },
  notificationsHeroIcon: {
    alignItems: 'center',
    backgroundColor: softPrimaryBg,
    borderColor: activeAccentBorder,
    borderRadius: 18,
    borderWidth: 1,
    height: 46,
    justifyContent: 'center',
    width: 46,
  },
  notificationsSummaryRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
  },
  notificationsUnreadPill: {
    alignItems: 'center',
    borderRadius: 22,
    flexDirection: 'row',
    gap: 8,
    minHeight: 42,
    paddingHorizontal: 14,
  },
  notificationsUnreadNumber: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '900',
  },
  notificationsUnreadLabel: {
    color: 'rgba(255, 255, 255, 0.92)',
    fontSize: 12,
    fontWeight: '800',
  },
  notificationEmptyCard: {
    alignItems: 'flex-start',
    borderColor: colors.outlineSoft,
    borderRadius: 22,
    borderWidth: 1,
    gap: 10,
    padding: 18,
  },
  notificationHistoryCard: {
    borderColor: colors.outlineSoft,
    borderRadius: 20,
    borderWidth: 1,
    gap: 10,
    padding: 15,
  },
  notificationHistoryCardUnread: {
    borderColor: activeAccentBorder,
  },
  notificationHistoryHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
  },
  notificationHistoryIcon: {
    alignItems: 'center',
    backgroundColor: colors.surfaceLow,
    borderRadius: 999,
    height: 34,
    justifyContent: 'center',
    width: 34,
  },
  notificationTitleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  notificationUnreadBadge: {
    backgroundColor: colors.primaryContainer,
    borderRadius: 999,
    color: colors.primary,
    fontSize: 11,
    fontWeight: '900',
    overflow: 'hidden',
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  notificationTimeText: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '700',
    marginTop: 2,
  },
  uploadBox: {
    alignItems: 'center',
    backgroundColor: colors.surfaceLow,
    borderColor: colors.outlineSoft,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 10,
    padding: 12,
  },
  uploadBoxSelected: {
    borderColor: activeAccentBorder,
    backgroundColor: softPrimaryBg,
  },
  uploadMainRow: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: 10,
    minWidth: 180,
  },
  uploadPreviewWrap: {
    backgroundColor: colors.surface,
    borderColor: activeAccentBorder,
    borderRadius: 12,
    borderWidth: 1,
    height: 58,
    overflow: 'hidden',
    position: 'relative',
    width: 58,
  },
  uploadPreviewImage: {
    height: '100%',
    resizeMode: 'cover',
    width: '100%',
  },
  uploadPreviewBadge: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.success,
    borderRadius: 999,
    borderWidth: 1,
    bottom: 4,
    height: 20,
    justifyContent: 'center',
    position: 'absolute',
    right: 4,
    width: 20,
  },
  uploadActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'flex-end',
  },
  inputWrap: {
    gap: 6,
  },
  inputLabel: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '800',
  },
  input: {
    backgroundColor: colors.surface,
    borderColor: colors.outlineSoft,
    borderRadius: 8,
    borderWidth: 1,
    color: colors.text,
    fontSize: 15,
    minHeight: 46,
    paddingHorizontal: 12,
  },
  multilineInput: {
    minHeight: 90,
    paddingTop: 12,
    textAlignVertical: 'top',
  },
  primaryButton: {
    backgroundColor: colors.primaryContainer,
    borderColor: theme.dark ? 'rgba(143, 215, 255, 0.28)' : 'rgba(6, 78, 140, 0.18)',
    borderRadius: 999,
    borderWidth: 1,
    minHeight: 48,
    overflow: 'hidden',
  },
  primaryButtonActive: {
    borderColor: theme.dark ? 'rgba(143, 215, 255, 0.58)' : 'rgba(6, 78, 140, 0.28)',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: theme.dark ? 0.34 : 0.2,
    shadowRadius: 18,
  },
  primaryButtonGradient: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    minHeight: 48,
    paddingHorizontal: 14,
  },
  disabledButton: {
    opacity: 0.68,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
  },
  primaryButtonTextDisabled: {
    color: colors.muted,
  },
  googleButton: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.outlineSoft,
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    minHeight: 48,
    paddingHorizontal: 14,
  },
  googleLogoMark: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderColor: colors.outlineSoft,
    borderRadius: 999,
    borderWidth: 1,
    height: 28,
    justifyContent: 'center',
    overflow: 'hidden',
    width: 28,
  },
  googleLogoImage: {
    height: 20,
    resizeMode: 'contain',
    width: 20,
  },
  googleButtonText: {
    color: colors.primary,
    fontSize: 15,
    fontWeight: '900',
  },
  ghostButton: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  ghostText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '800',
  },
  iconButton: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.outlineSoft,
    borderRadius: 20,
    borderWidth: 1,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  bottomNav: {
    backgroundColor: colors.nav,
    borderColor: theme.dark ? 'rgba(143, 215, 255, 0.20)' : 'rgba(6, 78, 140, 0.14)',
    borderRadius: 34,
    borderWidth: 1,
    bottom: IS_WEB ? 18 : 20,
    flexDirection: 'row',
    left: 24,
    overflow: 'visible',
    paddingBottom: IS_WEB ? 10 : 14,
    paddingHorizontal: 12,
    paddingTop: IS_WEB ? 10 : 12,
    position: 'absolute',
    right: 24,
    zIndex: 12,
    ...navShadow,
  },
  navItem: {
    alignItems: 'center',
    borderRadius: 26,
    flex: 1,
    gap: 4,
    minHeight: 58,
    paddingVertical: IS_WEB ? 8 : 9,
  },
  navItemActive: {
    backgroundColor: activeNavBg,
    borderColor: theme.dark ? 'rgba(111, 229, 208, 0.16)' : 'rgba(8, 122, 141, 0.14)',
    borderWidth: 1,
  },
  navText: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '800',
  },
  navTextActive: {
    color: activeAccentText,
  },
  banner: {
    borderRadius: 8,
    marginHorizontal: 18,
    marginBottom: 8,
    padding: 10,
  },
  bannerMotion: {
    overflow: 'visible',
    zIndex: 30,
  },
  bannerSuccess: {
    backgroundColor: colors.successContainer,
  },
  bannerError: {
    backgroundColor: colors.errorContainer,
  },
  bannerText: {
    fontSize: 13,
    fontWeight: '800',
  },
  bannerSuccessText: {
    color: colors.success,
  },
  bannerErrorText: {
    color: colors.error,
  },
  studentDialogPortal: {
    bottom: 0,
    elevation: 80,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
    zIndex: 9999,
  },
  studentDialogBackdrop: {
    alignItems: 'center',
    backgroundColor: theme.dark ? 'rgba(2, 8, 18, 0.84)' : 'rgba(8, 32, 48, 0.52)',
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  studentDialogCard: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.outlineSoft,
    borderRadius: 24,
    borderWidth: 1,
    gap: 12,
    maxWidth: 460,
    padding: 24,
    width: '100%',
    ...cardShadow,
  },
  reportDialogCard: {
    backgroundColor: colors.surface,
    borderColor: colors.outlineSoft,
    borderRadius: 24,
    borderWidth: 1,
    gap: 16,
    maxWidth: 520,
    padding: 22,
    width: '100%',
    ...cardShadow,
  },
  reportDialogHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    minHeight: 58,
    position: 'relative',
  },
  reportDialogLeading: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
    zIndex: 2,
  },
  reportDialogIcon: {
    alignItems: 'center',
    backgroundColor: colors.errorContainer,
    borderColor: theme.dark ? 'rgba(255, 180, 171, 0.18)' : 'rgba(186, 26, 26, 0.14)',
    borderRadius: 20,
    borderWidth: 1,
    height: 54,
    justifyContent: 'center',
    width: 54,
  },
  reportDialogTitle: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '900',
    left: 0,
    letterSpacing: -0.4,
    paddingHorizontal: 104,
    position: 'absolute',
    right: 0,
    textAlign: 'center',
    zIndex: 1,
  },
  reportDialogMobileTitle: {
    display: 'none',
  },
  reportDialogTitleCompact: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: -0.3,
  },
  reportDialogCloseButton: {
    alignItems: 'center',
    backgroundColor: colors.surfaceLow,
    borderColor: colors.outlineSoft,
    borderRadius: 999,
    borderWidth: 1,
    height: 40,
    justifyContent: 'center',
    width: 40,
    zIndex: 2,
  },
  reportSeatPill: {
    alignItems: 'center',
    backgroundColor: colors.surfaceLow,
    borderColor: colors.outlineSoft,
    borderRadius: 999,
    borderWidth: 1,
    minHeight: 34,
    paddingHorizontal: 12,
    justifyContent: 'center',
  },
  reportDialogSeat: {
    color: colors.muted,
    fontSize: 14,
    fontWeight: '900',
  },
  reportWarningBox: {
    alignItems: 'flex-start',
    backgroundColor: colors.warningContainer,
    borderColor: theme.dark ? 'rgba(255, 196, 87, 0.32)' : 'rgba(148, 108, 0, 0.18)',
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  reportWarningText: {
    color: colors.warning,
    flex: 1,
    fontSize: 13,
    fontWeight: '800',
    lineHeight: 19,
  },
  reportDialogActions: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'flex-end',
    marginTop: 2,
  },
  reportCancelAction: {
    minWidth: 86,
  },
  reportSubmitAction: {
    flex: 1,
    maxWidth: 230,
  },
  studentDialogCardError: {
    borderColor: theme.dark ? 'rgba(255, 180, 171, 0.48)' : 'rgba(186, 26, 26, 0.28)',
  },
  studentDialogIcon: {
    alignItems: 'center',
    borderRadius: 999,
    height: 94,
    justifyContent: 'center',
    width: 94,
  },
  studentDialogIconLoading: {
    backgroundColor: colors.surfaceLow,
  },
  studentDialogIconSuccess: {
    backgroundColor: colors.successContainer,
  },
  studentDialogIconError: {
    backgroundColor: colors.errorContainer,
  },
  studentDialogTitle: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '900',
    textAlign: 'center',
  },
  studentDialogBody: {
    color: colors.muted,
    fontSize: 15,
    fontWeight: '800',
    lineHeight: 22,
    maxWidth: 340,
    textAlign: 'center',
  },
  studentDialogDetails: {
    alignSelf: 'stretch',
    backgroundColor: colors.surfaceLow,
    borderColor: colors.outlineSoft,
    borderRadius: 16,
    borderWidth: 1,
    gap: 8,
    padding: 12,
  },
  studentDialogDetailRow: {
    gap: 2,
  },
  studentDialogDetailLabel: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: '900',
  },
  studentDialogDetailValue: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '900',
    lineHeight: 19,
  },
  studentDialogAction: {
    alignSelf: 'stretch',
    backgroundColor: colors.primaryContainer,
    borderRadius: 999,
    minHeight: 46,
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  studentDialogActionError: {
    backgroundColor: colors.error,
  },
  studentDialogActionText: {
    color: colors.onPrimary,
    fontSize: 15,
    fontWeight: '900',
    textAlign: 'center',
  },
  errorText: {
    color: colors.error,
    fontSize: 13,
    fontWeight: '700',
  },
  mutedText: {
    color: colors.muted,
    fontSize: 13,
  },
  empty: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.outlineSoft,
    borderRadius: 8,
    borderWidth: 1,
    padding: 24,
  },
  flex: {
    flex: 1,
  },
  libraryNameText: {
    fontFamily: AULAMA_READ_FONT,
  },
  stack: {
    gap: 14,
  },
  });
}

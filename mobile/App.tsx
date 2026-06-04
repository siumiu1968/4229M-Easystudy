import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useColorScheme,
  View,
} from 'react-native';
import {
  ArrowDownWideNarrow,
  ArrowUpNarrowWide,
  Bell,
  BookOpen,
  Building2,
  ChevronDown,
  CheckCircle2,
  Clock3,
  Home,
  LogIn,
  LogOut,
  MapPin,
  Moon,
  RefreshCw,
  Rows3,
  Search,
  Send,
  ShieldCheck,
  Star,
  Sun,
  UserRound,
  UsersRound,
} from 'lucide-react-native';

import { api } from './src/api/client';
import { verifyImageLocally } from './src/ai/localVerifier';
import { signInWithGoogle } from './src/firebase/googleAuth';
import { isExpoGoRuntime } from './src/runtime/expoGo';
import {
  AppUser,
  DemoSeedResponse,
  HandoverRecord,
  NotificationItem,
  OccupancyLevel,
  ReleaseOffer,
  Room,
  SeatChoice,
  UserProfile,
} from './src/types/easystudy';
import { getTheme, lightTheme, StitchTheme } from './src/theme/stitchTheme';

declare const process: {
  env?: Record<string, string | undefined>;
};

const logo = require('./assets/easystudy-logo.png');
const roomImage = require('./assets/study-room.png');
const AUTH_STORAGE_KEY = 'easystudy.auth.v2';
const THEME_STORAGE_KEY = 'easystudy.theme.v1';
type GradientStops = readonly [string, string, ...string[]];
const LIGHT_SCREEN_GRADIENT = ['#F8FAFD', '#F2F7FB', '#FFFFFF'] as const;
const NIGHT_SCREEN_GRADIENT = ['#07111F', '#0D1A27', '#0A1B1E'] as const;
const LIGHT_SURFACE_GRADIENT = ['rgba(255, 255, 255, 0.99)', 'rgba(250, 252, 255, 0.98)', 'rgba(248, 251, 252, 0.97)'] as const;
const NIGHT_SURFACE_GRADIENT = ['rgba(16, 28, 43, 0.98)', 'rgba(13, 28, 38, 0.97)', 'rgba(17, 31, 37, 0.96)'] as const;
const LIGHT_BRAND_GRADIENT = ['#064E8C', '#087A8D'] as const;
const NIGHT_BRAND_GRADIENT = ['#2F80ED', '#0891A6'] as const;
const LIGHT_HERO_OVERLAY_GRADIENT = ['rgba(5, 45, 80, 0.82)', 'rgba(7, 82, 113, 0.58)', 'rgba(10, 90, 106, 0.34)'] as const;
const NIGHT_HERO_OVERLAY_GRADIENT = ['rgba(4, 9, 18, 0.90)', 'rgba(7, 24, 36, 0.78)', 'rgba(4, 43, 48, 0.58)'] as const;
const LIGHT_NAV_GRADIENT = ['rgba(255, 255, 255, 0.99)', 'rgba(249, 252, 255, 0.99)', 'rgba(247, 251, 253, 0.98)'] as const;
const NIGHT_NAV_GRADIENT = ['rgba(9, 17, 31, 0.98)', 'rgba(11, 24, 34, 0.98)', 'rgba(8, 28, 31, 0.98)'] as const;
const DEV_GOOGLE_BYPASS_VALUES = new Set(['1', 'true', 'yes', 'on']);
const DEV_GOOGLE_USER = {
  display_name: 'Google Dev User',
  student_id: 'google-dev',
  email: 'google-dev@example.com',
  password: 'google-dev-password',
};

type MainTab = 'home' | 'room' | 'releases' | 'profile';
type RoomMode = 'register' | 'find';
type Level = Exclude<OccupancyLevel, 'no_data'>;
type AreaFilter = 'all' | `region:${string}` | `district:${string}`;
type SortMode = 'default' | 'least' | 'most';
type ThemePreference = 'system' | 'light' | 'dark';
type AreaGroup = {
  region: string;
  regionLabel: string;
  count: number;
  districts: Array<{ value: string; label: string; count: number }>;
};

const REGION_ORDER = ['Hong Kong Island', 'Kowloon', 'New Territories'];
const REGION_LABELS: Record<string, string> = {
  'Hong Kong Island': '港島',
  Kowloon: '九龍',
  'New Territories': '新界',
};

function isGoogleBypassEnabled() {
  return DEV_GOOGLE_BYPASS_VALUES.has((process.env?.EXPO_PUBLIC_BYPASS_GOOGLE_SIGN_IN ?? '').toLowerCase());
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

function createLevelCopy(colors: StitchTheme['colors']): OccupancyMeta {
  return {
    low: { zh: '低', color: colors.success, bg: colors.successContainer },
    medium: { zh: '中', color: colors.warning, bg: colors.warningContainer },
    high: { zh: '高', color: colors.error, bg: colors.errorContainer },
    no_data: { zh: '未有', color: colors.muted, bg: colors.surfaceLow },
  };
}

function createThemeRuntime(theme: StitchTheme): AppThemeRuntime {
  return {
    theme,
    colors: theme.colors,
    styles: createStyles(theme),
    screenGradient: theme.dark ? NIGHT_SCREEN_GRADIENT : LIGHT_SCREEN_GRADIENT,
    surfaceGradient: theme.dark ? NIGHT_SURFACE_GRADIENT : LIGHT_SURFACE_GRADIENT,
    brandGradient: theme.dark ? NIGHT_BRAND_GRADIENT : LIGHT_BRAND_GRADIENT,
    heroOverlayGradient: theme.dark ? NIGHT_HERO_OVERLAY_GRADIENT : LIGHT_HERO_OVERLAY_GRADIENT,
    navGradient: theme.dark ? NIGHT_NAV_GRADIENT : LIGHT_NAV_GRADIENT,
    levelCopy: createLevelCopy(theme.colors),
  };
}

function useDesign() {
  return useContext(ThemeRuntimeContext);
}

function formatTime(value?: string | null) {
  if (!value) return '未設定';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hour = String(date.getHours()).padStart(2, '0');
  const minute = String(date.getMinutes()).padStart(2, '0');
  return `${month}月${day}日 ${hour}:${minute}`;
}

function formatNotificationBody(body: string) {
  return body.replace(/\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\+00:00|Z)/g, (value) => formatTime(value));
}

function queueStatusLabel(status?: ReleaseOffer['my_queue_status'] | null) {
  switch (status) {
    case 'waiting':
      return '輪候中';
    case 'active_claim':
      return '輪到你接受';
    case 'accepted':
      return '已接受，等待交接';
    case 'completed':
      return '交接完成';
    case 'cancelled':
      return '已取消';
    case 'expired':
      return '已逾時';
    case 'reported':
      return '已舉報';
    default:
      return '未加入';
  }
}

function releaseStatusLabel(status: ReleaseOffer['status']) {
  switch (status) {
    case 'open':
      return '開放輪候';
    case 'claimed':
      return '已接受，等待雙方確認';
    case 'completed':
      return '交接完成';
    case 'cancelled':
      return '已取消';
    case 'expired':
      return '已逾時';
    default:
      return status;
  }
}

function handoverStatusLabel(status: HandoverRecord['status']) {
  switch (status) {
    case 'pending':
      return '等待雙方確認';
    case 'completed':
      return '已完成';
    case 'disputed':
      return '有爭議';
    default:
      return status;
  }
}

function seatSessionStatusLabel(status: NonNullable<UserProfile['active_session']>['status']) {
  switch (status) {
    case 'active':
      return '使用中';
    case 'releasing':
      return '準備釋出';
    case 'handover_pending':
      return '等待交接';
    case 'completed':
      return '已完成';
    case 'cancelled':
      return '已取消';
    default:
      return status;
  }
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

function areaLabel(filter: AreaFilter, groups: AreaGroup[]) {
  if (filter === 'all') return '全部分區';
  if (filter.startsWith('region:')) {
    const region = filter.replace('region:', '');
    return REGION_LABELS[region] ?? region;
  }
  const district = filter.replace('district:', '');
  return groups.flatMap((group) => group.districts).find((item) => item.value === district)?.label ?? '全部分區';
}

function sortRooms(rooms: Room[], mode: SortMode) {
  const sorted = [...rooms];
  if (mode === 'default') return sorted;
  sorted.sort((a, b) => {
    const aCount = a.summary.app_occupied_count;
    const bCount = b.summary.app_occupied_count;
    const countDiff = mode === 'least' ? aCount - bCount : bCount - aCount;
    return countDiff || a.name_zh.localeCompare(b.name_zh, 'zh-Hant');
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
  const theme = useMemo(() => {
    const resolved =
      themePreference === 'system'
        ? colorScheme === 'dark'
          ? 'dark'
          : 'light'
        : themePreference;
    return getTheme(resolved === 'dark' ? 'night' : 'light');
  }, [colorScheme, themePreference]);
  const design = useMemo(() => createThemeRuntime(theme), [theme]);
  const { colors, screenGradient, styles } = design;
  const [authReady, setAuthReady] = useState(false);
  const [currentUser, setCurrentUser] = useState<AppUser | null>(null);
  const [guestMode, setGuestMode] = useState(false);
  const [tab, setTab] = useState<MainTab>('home');
  const [roomMode, setRoomMode] = useState<RoomMode>('register');
  const [rooms, setRooms] = useState<Room[]>([]);
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [areaFilter, setAreaFilter] = useState<AreaFilter>('all');
  const [areaDropdownOpen, setAreaDropdownOpen] = useState(false);
  const [sortMode, setSortMode] = useState<SortMode>('default');
  const [seatMap, setSeatMap] = useState<SeatChoice[]>([]);
  const [selectedSeat, setSelectedSeat] = useState<number | null>(null);
  const [seatPhotoUri, setSeatPhotoUri] = useState<string | null>(null);
  const [studentCardUri, setStudentCardUri] = useState<string | null>(null);
  const [releases, setReleases] = useState<ReleaseOffer[]>([]);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [releaseMinutes, setReleaseMinutes] = useState('10');
  const [appealReason, setAppealReason] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function restoreThemePreference() {
      const saved = await AsyncStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'system' || saved === 'light' || saved === 'dark') {
        setThemePreference(saved);
      }
    }
    restoreThemePreference().catch(() => undefined);
  }, []);

  const selectedRoom = useMemo(
    () => rooms.find((room) => room.room_id === selectedRoomId) ?? rooms[0] ?? null,
    [rooms, selectedRoomId],
  );

  const areaGroups = useMemo(() => buildAreaGroups(rooms), [rooms]);
  const filteredRooms = useMemo(
    () => sortRooms(rooms.filter((room) => matchesRoom(room, search) && matchesArea(room, areaFilter)), sortMode),
    [areaFilter, rooms, search, sortMode],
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
      await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextProfile.user));
      setSelectedRoomId((current) => current ?? nextRooms[0]?.room_id ?? null);
    },
    [currentUser, loadRooms],
  );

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

  useEffect(() => {
    async function restore() {
      let raw: string | null = null;
      try {
        raw = await AsyncStorage.getItem(AUTH_STORAGE_KEY);
        if (raw) {
          const saved = JSON.parse(raw) as AppUser;
          setCurrentUser(saved);
          await refreshUserData(saved);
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
    if (selectedRoom && currentUser && tab === 'room') {
      loadRoomSideData(selectedRoom.room_id);
    }
  }, [currentUser, loadRoomSideData, selectedRoom, tab]);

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

  async function enterGuestMode() {
    setGuestMode(true);
    setCurrentUser(null);
    setTab('home');
    await loadRooms(undefined);
  }

  async function logout() {
    setGuestMode(false);
    setProfile(null);
    setReleases([]);
    setNotifications([]);
    setUnreadCount(0);
    setTab('home');
    await setUserAndPersist(null);
    await loadRooms(undefined);
  }

  async function toggleThemePreference() {
    const nextPreference: ThemePreference = theme.dark ? 'light' : 'dark';
    setThemePreference(nextPreference);
    await AsyncStorage.setItem(THEME_STORAGE_KEY, nextPreference);
  }

  async function selectRoom(room: Room) {
    if (guestMode) {
      setMessage('訪客模式只可查看各自修室佔用情況；登入後可登記座位同輪候。');
      return;
    }
    setSelectedRoomId(room.room_id);
    setTab('room');
    setRoomMode('register');
    setSelectedSeat(null);
    setSeatPhotoUri(null);
    if (currentUser) {
      await loadRoomSideData(room.room_id, currentUser);
    }
  }

  async function pickVerificationImage(kind: 'seat' | 'student') {
    await run(`pick-${kind}`, async () => {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        throw new Error('需要相簿權限先可以上傳驗證相片。');
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.8,
      });
      if (result.canceled || !result.assets[0]?.uri) return;
      if (kind === 'seat') {
        setSeatPhotoUri(result.assets[0].uri);
      } else {
        setStudentCardUri(result.assets[0].uri);
      }
    });
  }

  async function toggleFavorite(room: Room) {
    await run('favorite', async () => {
      const user = requireUser();
      const response = room.is_favorite
        ? await api.removeFavorite(user.user_id, room.room_id)
        : await api.addFavorite(user.user_id, room.room_id);
      await setUserAndPersist(response.user);
      await refreshUserData(response.user);
    });
  }

  async function openNotifications() {
    if (!currentUser) return;
    setShowNotifications((value) => !value);
    const response = await api.markNotificationsRead(currentUser.user_id);
    setNotifications(response.items);
    setUnreadCount(response.unread_count);
  }

  async function registerSeat() {
    await run('registerSeat', async () => {
      const user = requireUser();
      if (!selectedRoom || !selectedSeat) throw new Error('請先揀自修室同座位。');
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
      });
      setSeatPhotoUri(null);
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
      if (!session) throw new Error('你而家未有登記座位。');
      const minutes = Math.max(10, Number.parseInt(releaseMinutes, 10) || 10);
      await api.releaseSeat(session.session_id, { user_id: user.user_id, minutes_from_now: minutes });
      setReleaseMinutes(String(minutes));
      setMessage(`已設定 ${minutes} 分鐘後釋出座位。收藏呢間自修室嘅用戶會按優先級收到通知。`);
      await refreshUserData(user);
    });
  }

  async function reportOccupancy(level: Level) {
    await run(`report-${level}`, async () => {
      const user = requireUser();
      if (!selectedRoom) throw new Error('請先揀自修室。');
      await api.reportAvailability(selectedRoom.room_id, user.user_id, level);
      setMessage('現場佔用率已回報。');
      await refreshUserData(user);
    });
  }

  async function queueRelease(release: ReleaseOffer) {
    await run(`queue-${release.release_id}`, async () => {
      const user = requireUser();
      await api.joinReleaseQueue(release.release_id, user.user_id);
      setMessage('已加入輪候；如果你係第一位，會收到接受預訂提示。');
      await refreshUserData(user);
    });
  }

  async function acceptRelease(release: ReleaseOffer) {
    await run(`accept-${release.release_id}`, async () => {
      const user = requireUser();
      await api.acceptReleaseClaim(release.release_id, user.user_id);
      setMessage('已接受預訂，請按時到場交接。');
      await refreshUserData(user);
    });
  }

  async function cancelRelease(release: ReleaseOffer) {
    await run(`cancel-${release.release_id}`, async () => {
      const user = requireUser();
      await api.cancelReleaseQueue(release.release_id, user.user_id);
      setMessage('已取消輪候，下一位會自動補上。');
      await refreshUserData(user);
    });
  }

  async function confirmHandover(release: ReleaseOffer) {
    await run(`confirm-${release.release_id}`, async () => {
      const user = requireUser();
      await api.confirmHandover(release.release_id, user.user_id);
      setMessage('交接確認已提交；雙方都確認後會完成紀錄。');
      await refreshUserData(user);
    });
  }

  async function verifyStudent() {
    await run('verifyStudent', async () => {
      const user = requireUser();
      if (!studentCardUri) throw new Error('請先上傳學生證相片。');
      const localVerification = await verifyImageLocally({ imageUri: studentCardUri, kind: 'student_card' });
      if (localVerification?.status === 'needs_retake') {
        throw new Error(`本地 AI 驗證未通過：${localVerification.reason}`);
      }
      const response = await api.verifyStudent(user.user_id, {
        student_id: user.student_id,
        photo_hint: localVerification?.status === 'verified'
          ? 'on-device verified student card school id photo'
          : `uploaded student card school id photo ${studentCardUri}`,
        local_verification: localVerification ?? undefined,
      });
      setStudentCardUri(null);
      await setUserAndPersist(response.user);
      await refreshUserData(response.user);
      setMessage(
        response.user.is_student_verified
          ? localVerification?.status === 'verified'
            ? '學生身份已完成手機本地 AI 驗證，以後可豁免座位相片驗證。'
            : '學生身份已驗證，以後可豁免座位相片驗證並優先看到釋出座位。'
          : '學生身份驗證未通過，請重新上傳更清晰學生證相片。',
      );
    });
  }

  async function reportRecord(record: HandoverRecord, targetUserId: string) {
    await run(`handover-report-${record.handover_id}`, async () => {
      const user = requireUser();
      await api.reportHandover(record.handover_id, {
        reporter_user_id: user.user_id,
        reported_user_id: targetUserId,
        reason: '交接未能完成或對方未按時到場。',
      });
      setMessage('舉報已提交；對方信用分會扣 20 分，可再提交申訴。');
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
      setMessage('已載入 Demo 資料，並以輪候學生登入。');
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
      setMessage('Demo 交接已完成。個人頁會顯示新座位、成功領取次數同交接紀錄，可用作最終截圖。');
    });
  }

  if (!authReady) {
    return (
      <ThemeRuntimeContext.Provider value={design}>
        <LinearGradient colors={screenGradient} style={styles.loading}>
          <ActivityIndicator color={colors.primary} />
          <Text style={styles.mutedText}>載入 EasyStudy...</Text>
        </LinearGradient>
      </ThemeRuntimeContext.Provider>
    );
  }

  if (!currentUser && !guestMode) {
    return (
      <ThemeRuntimeContext.Provider value={design}>
        <AuthScreen
          busy={busy}
          error={error}
          onGuest={enterGuestMode}
          onToggleTheme={toggleThemePreference}
          onDemoSeed={seedDemoAndLogin}
          onAuth={(user) => run('auth', async () => {
            await setUserAndPersist(user);
            setGuestMode(false);
            await refreshUserData(user);
          })}
        />
      </ThemeRuntimeContext.Provider>
    );
  }

  const appContent =
    tab === 'home' ? (
      <HomeScreen
        rooms={filteredRooms}
        totalRooms={rooms.length}
        search={search}
        areaFilter={areaFilter}
        areaFilterLabel={areaLabel(areaFilter, areaGroups)}
        areaGroups={areaGroups}
        areaDropdownOpen={areaDropdownOpen}
        sortMode={sortMode}
        guestMode={guestMode}
        unreadCount={unreadCount}
        notifications={notifications}
        showNotifications={showNotifications}
        onSearch={setSearch}
        onToggleAreaDropdown={() => setAreaDropdownOpen((value) => !value)}
        onAreaFilter={(value) => {
          setAreaFilter(value);
          setAreaDropdownOpen(false);
        }}
        onSortMode={setSortMode}
        onRoomPress={selectRoom}
        onToggleFavorite={toggleFavorite}
        onOpenNotifications={openNotifications}
      />
    ) : tab === 'room' && selectedRoom ? (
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
        onPickSeatPhoto={() => pickVerificationImage('seat')}
        onRegisterSeat={registerSeat}
        onReportOccupancy={reportOccupancy}
        onQueue={queueRelease}
        onAccept={acceptRelease}
        onCancel={cancelRelease}
        onConfirm={confirmHandover}
      />
  ) : tab === 'releases' ? (
      <ReleasesScreen
        releases={releases}
        currentUser={currentUser}
        busy={busy}
        demoUser={currentUser?.user_id === 'demo_queue_student' || currentUser?.user_id === 'demo_seat_owner'}
        onCompleteDemo={completeDemoHandoverForScreenshot}
        onQueue={queueRelease}
        onAccept={acceptRelease}
        onCancel={cancelRelease}
        onConfirm={confirmHandover}
      />
    ) : (
      <ProfileScreen
        profile={profile}
        currentUser={currentUser}
        studentCardUri={studentCardUri}
        releaseMinutes={releaseMinutes}
        appealReason={appealReason}
        busy={busy}
        demoUser={currentUser?.user_id === 'demo_queue_student' || currentUser?.user_id === 'demo_seat_owner'}
        onReleaseMinutes={setReleaseMinutes}
        onReleaseSeat={releaseMySeat}
        onPickStudentCard={() => pickVerificationImage('student')}
        onVerifyStudent={verifyStudent}
        onConfirm={confirmHandover}
        onReportRecord={reportRecord}
        onAppealReason={setAppealReason}
        onSubmitAppeal={submitAppeal}
        onCompleteDemo={completeDemoHandoverForScreenshot}
      />
    );

  return (
    <ThemeRuntimeContext.Provider value={design}>
      <LinearGradient colors={screenGradient} style={styles.safeArea}>
        <ExpoStatusBar style={theme.dark ? 'light' : 'dark'} />
        <View style={styles.app}>
          <Header
            user={currentUser}
            guestMode={guestMode}
            onLogout={logout}
            onToggleTheme={toggleThemePreference}
          />
          {message ? <Banner tone="success" text={message} onDismiss={() => setMessage(null)} /> : null}
          {error ? <Banner tone="error" text={error} onDismiss={() => setError(null)} /> : null}
          <View style={styles.content}>{appContent}</View>
          {guestMode ? null : <BottomNav active={tab} onSelect={setTab} />}
        </View>
      </LinearGradient>
    </ThemeRuntimeContext.Provider>
  );
}

function AuthScreen({
  busy,
  error,
  onGuest,
  onToggleTheme,
  onDemoSeed,
  onAuth,
}: {
  busy: string | null;
  error: string | null;
  onGuest: () => void;
  onToggleTheme: () => void;
  onDemoSeed: () => void | Promise<void>;
  onAuth: (user: AppUser) => void | Promise<void>;
}) {
  const { colors, screenGradient, styles, theme } = useDesign();
  const [registering, setRegistering] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [email, setEmail] = useState('student@stu.vtc.edu.hk');
  const [password, setPassword] = useState('password123');
  const [confirmPassword, setConfirmPassword] = useState('password123');
  const [localError, setLocalError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const authBusy = Boolean(busy) || submitting;
  const demoSeedBusy = busy === 'demoSeed';
  const expoGoRuntime = isExpoGoRuntime();
  const bypassGoogle = isGoogleBypassEnabled() || expoGoRuntime;
  const googleButtonLabel = expoGoRuntime ? 'Expo Go 本地登入' : bypassGoogle ? '繞過 Google 登入' : '使用 Google 登入';

  async function submit() {
    setLocalError(null);
    setSubmitting(true);
    try {
      if (registering && password !== confirmPassword) {
        throw new Error('兩次密碼不一致。');
      }
      const result = registering
        ? await api.register({
            display_name: displayName || email.split('@')[0],
            student_id: studentId || email.split('@')[0],
            email,
            password,
          })
        : await api.login({ email, password });
      await onAuth(result.user);
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : '登入失敗');
    } finally {
      setSubmitting(false);
    }
  }

  async function submitGoogle() {
    setLocalError(null);
    setSubmitting(true);
    try {
      if (bypassGoogle) {
        let authResult;
        try {
          authResult = await api.register(DEV_GOOGLE_USER);
        } catch (err) {
          if (!(err instanceof Error) || !err.message.toLowerCase().includes('already registered')) {
            throw err;
          }
          authResult = await api.login({ email: DEV_GOOGLE_USER.email, password: DEV_GOOGLE_USER.password });
        }
        await onAuth(authResult.user);
        return;
      }

      const result = await signInWithGoogle();
      const authResult = await api.loginWithGoogle({ id_token: result.idToken });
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

  return (
    <LinearGradient colors={screenGradient} style={styles.authShell}>
      <View style={styles.authPage}>
        <View style={styles.authToolbar}>
          <IconAction icon={theme.dark ? Sun : Moon} label={theme.dark ? '切換淺色模式' : '切換深色模式'} onPress={onToggleTheme} />
        </View>
        <Image source={logo} style={styles.authLogo} />
        <Text style={styles.authTitle}>EasyStudy</Text>
        <Text style={styles.authSubtitle}>香港公共圖書館自修室座位交接</Text>

        <View style={styles.segment}>
          <SegmentButton active={!registering} label="登入" onPress={() => setRegistering(false)} />
          <SegmentButton active={registering} label="註冊" onPress={() => setRegistering(true)} />
        </View>

        {registering ? (
          <>
            <Input label="顯示名稱" value={displayName} onChangeText={setDisplayName} placeholder="例如 Alex" />
            <Input label="學生編號" value={studentId} onChangeText={setStudentId} placeholder="之後可上傳學生證驗證" />
          </>
        ) : null}
        <Input label="電郵" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
        <Input label="密碼" value={password} onChangeText={setPassword} secureTextEntry />
        {registering ? <Input label="確認密碼" value={confirmPassword} onChangeText={setConfirmPassword} secureTextEntry /> : null}

        {localError || error ? <Text style={styles.errorText}>{localError ?? error}</Text> : null}
        <PrimaryAction
          icon={LogIn}
          label={authBusy ? '處理中...' : registering ? '建立帳號' : '登入'}
          disabled={authBusy}
          onPress={submit}
        />
        <Pressable style={[styles.googleButton, authBusy && styles.disabledButton]} disabled={authBusy} onPress={submitGoogle}>
          <ShieldCheck color={colors.primary} size={19} />
          <Text style={styles.googleButtonText}>{googleButtonLabel}</Text>
        </Pressable>
        <Pressable style={[styles.googleButton, authBusy && styles.disabledButton]} disabled={authBusy} onPress={submitDemoSeed}>
          <UsersRound color={colors.primary} size={19} />
          <Text style={styles.googleButtonText}>{demoSeedBusy ? '準備 Demo...' : '建立 / 載入交接 Demo'}</Text>
        </Pressable>
        <Pressable style={styles.ghostButton} onPress={onGuest}>
          <Text style={styles.ghostText}>訪客模式，只查看各自修室佔用情況</Text>
        </Pressable>
      </View>
    </LinearGradient>
  );
}

function Header({
  user,
  guestMode,
  onLogout,
  onToggleTheme,
}: {
  user: AppUser | null;
  guestMode: boolean;
  onLogout: () => void;
  onToggleTheme: () => void;
}) {
  const { styles, theme } = useDesign();
  return (
    <View style={styles.header}>
      <View style={styles.brandRow}>
        <Image source={logo} style={styles.logo} />
        <View>
          <Text style={styles.appTitle}>EasyStudy</Text>
          <Text style={styles.headerSub}>{guestMode ? '訪客模式' : user?.display_name ?? ''}</Text>
        </View>
      </View>
      <View style={styles.headerActions}>
        <IconAction icon={theme.dark ? Sun : Moon} label={theme.dark ? '切換淺色模式' : '切換深色模式'} onPress={onToggleTheme} />
        <IconAction icon={LogOut} label="登出" onPress={onLogout} />
      </View>
    </View>
  );
}

function HomeScreen({
  rooms,
  totalRooms,
  search,
  areaFilter,
  areaFilterLabel,
  areaGroups,
  areaDropdownOpen,
  sortMode,
  guestMode,
  unreadCount,
  notifications,
  showNotifications,
  onSearch,
  onToggleAreaDropdown,
  onAreaFilter,
  onSortMode,
  onRoomPress,
  onToggleFavorite,
  onOpenNotifications,
}: {
  rooms: Room[];
  totalRooms: number;
  search: string;
  areaFilter: AreaFilter;
  areaFilterLabel: string;
  areaGroups: AreaGroup[];
  areaDropdownOpen: boolean;
  sortMode: SortMode;
  guestMode: boolean;
  unreadCount: number;
  notifications: NotificationItem[];
  showNotifications: boolean;
  onSearch: (value: string) => void;
  onToggleAreaDropdown: () => void;
  onAreaFilter: (value: AreaFilter) => void;
  onSortMode: (value: SortMode) => void;
  onRoomPress: (room: Room) => void;
  onToggleFavorite: (room: Room) => void;
  onOpenNotifications: () => void;
}) {
  const { colors, heroOverlayGradient, styles } = useDesign();
  return (
    <ScrollView contentContainerStyle={styles.scroll}>
      <View style={styles.homeHero}>
        <Image source={roomImage} style={styles.heroImage} />
        <LinearGradient colors={heroOverlayGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.heroText}>
          <Text style={styles.homeHeroTitle}>搵自修室</Text>
          <Text style={styles.homeHeroSubtitle}>搜尋全香港公共圖書館學生自修室，先睇佔用率，再決定去邊間。</Text>
        </LinearGradient>
        {guestMode ? null : (
          <Pressable style={styles.bellButton} onPress={onOpenNotifications}>
            <Bell color={colors.text} size={22} />
            {unreadCount > 0 ? (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{unreadCount}</Text>
              </View>
            ) : null}
          </Pressable>
        )}
      </View>

      {showNotifications ? <NotificationsPanel notifications={notifications} /> : null}

      <View style={styles.searchBox}>
        <Search color={colors.muted} size={18} />
        <TextInput
          value={search}
          onChangeText={onSearch}
          placeholder="搜尋地區、自修室、地址"
          placeholderTextColor={colors.muted}
          style={styles.searchInput}
        />
      </View>

      <AreaFilterDropdown
        value={areaFilter}
        label={areaFilterLabel}
        groups={areaGroups}
        open={areaDropdownOpen}
        onToggle={onToggleAreaDropdown}
        onSelect={onAreaFilter}
      />

      <SortControls value={sortMode} onChange={onSortMode} />

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>自修室</Text>
        <Text style={styles.mutedText}>{rooms.length === totalRooms ? `${totalRooms} 間` : `${rooms.length}/${totalRooms} 間`}</Text>
      </View>
      {rooms.length === 0 ? <EmptyState text="呢個條件暫時搵唔到自修室。" /> : null}
      {rooms.map((room) => (
        <RoomCard
          key={room.room_id}
          room={room}
          guestMode={guestMode}
          onPress={() => onRoomPress(room)}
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
  onRegisterSeat: () => void;
  onReportOccupancy: (level: Level) => void;
  onQueue: (release: ReleaseOffer) => void;
  onAccept: (release: ReleaseOffer) => void;
  onCancel: (release: ReleaseOffer) => void;
  onConfirm: (release: ReleaseOffer) => void;
}) {
  const { levelCopy, styles } = useDesign();
  return (
    <ScrollView contentContainerStyle={styles.scroll}>
      <RoomIntro room={room} />

      <Text style={styles.smallLabel}>切換自修室</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.roomSwitcher}>
        {rooms.map((item) => (
          <Pressable
            key={item.room_id}
            style={[styles.roomSwitchChip, item.room_id === room.room_id && styles.roomSwitchChipActive]}
            onPress={() => onSelectRoom(item)}
          >
            <Text style={[styles.roomSwitchText, item.room_id === room.room_id && styles.roomSwitchTextActive]}>
              {item.name_zh}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <View style={styles.segment}>
        <SegmentButton active={mode === 'register'} label="登記座位" onPress={() => onMode('register')} />
        <SegmentButton active={mode === 'find'} label="搵位" onPress={() => onMode('find')} />
      </View>

      {mode === 'register' ? (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>私人座位登記</Text>
          <Text style={styles.cardText}>
            呢個座位圖只用嚟俾你選擇座位；其他用戶唔會見到邊個座位已被登記，後台只用嚟計算 App 用戶佔用率。
          </Text>
          {currentUser?.is_student_verified ? (
            <InfoStrip text="你已完成學生驗證，登記座位時可豁免相片驗證。" />
          ) : (
            <InfoStrip text="普通用戶登記座位時需要座位相片驗證。" />
          )}
          <SeatGrid seats={seatMap} selectedSeat={selectedSeat} onSelectSeat={onSelectSeat} />
          {!currentUser?.is_student_verified ? (
            <UploadBox
              title="座位相片"
              value={seatPhotoUri}
              busy={busy === 'pick-seat'}
              onPress={onPickSeatPhoto}
            />
          ) : null}
          <PrimaryAction
            icon={CheckCircle2}
            label={busy === 'registerSeat' ? '登記中...' : selectedSeat ? `登記 ${selectedSeat} 號座位` : '請先揀座位'}
            disabled={!selectedSeat || busy === 'registerSeat' || (!currentUser?.is_student_verified && !seatPhotoUri)}
            onPress={onRegisterSeat}
          />
        </View>
      ) : (
        <View style={styles.stack}>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>現場佔用率回報</Text>
            <Text style={styles.cardText}>呢個係用戶現場觀察嘅低/中/高，不會公開任何人坐邊個位。</Text>
            <View style={styles.levelRow}>
              {(['low', 'medium', 'high'] as Level[]).map((level) => (
                <Pressable key={level} style={[styles.levelButton, { backgroundColor: levelCopy[level].bg }]} onPress={() => onReportOccupancy(level)}>
                  <Text style={[styles.levelText, { color: levelCopy[level].color }]}>{levelCopy[level].zh}</Text>
                </Pressable>
              ))}
            </View>
          </View>

          <Text style={styles.sectionTitle}>呢間自修室釋出座位</Text>
          {releases.length === 0 ? <EmptyState text="暫時無座位準備釋出。" /> : null}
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

function ReleasesScreen({
  releases,
  currentUser,
  busy,
  demoUser,
  onCompleteDemo,
  onQueue,
  onAccept,
  onCancel,
  onConfirm,
}: {
  releases: ReleaseOffer[];
  currentUser: AppUser | null;
  busy: string | null;
  demoUser: boolean;
  onCompleteDemo: () => void;
  onQueue: (release: ReleaseOffer) => void;
  onAccept: (release: ReleaseOffer) => void;
  onCancel: (release: ReleaseOffer) => void;
  onConfirm: (release: ReleaseOffer) => void;
}) {
  const { styles } = useDesign();
  return (
    <ScrollView contentContainerStyle={styles.scroll}>
      <Text style={styles.screenTitle}>釋出座位</Text>
      <Text style={styles.screenSubtitle}>顯示你而家可見嘅釋出座位；收藏自修室會收到通知，學生驗證用戶會早約 1 分鐘見到。</Text>
      {demoUser ? <DemoAssistCard busy={busy === 'demoComplete'} onCompleteDemo={onCompleteDemo} /> : null}
      {releases.length === 0 ? <EmptyState text="暫時無座位準備釋出。" /> : null}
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

function ProfileScreen({
  profile,
  currentUser,
  studentCardUri,
  releaseMinutes,
  appealReason,
  busy,
  demoUser,
  onReleaseMinutes,
  onReleaseSeat,
  onPickStudentCard,
  onVerifyStudent,
  onConfirm,
  onReportRecord,
  onAppealReason,
  onSubmitAppeal,
  onCompleteDemo,
}: {
  profile: UserProfile | null;
  currentUser: AppUser | null;
  studentCardUri: string | null;
  releaseMinutes: string;
  appealReason: string;
  busy: string | null;
  demoUser: boolean;
  onReleaseMinutes: (value: string) => void;
  onReleaseSeat: () => void;
  onPickStudentCard: () => void;
  onVerifyStudent: () => void;
  onConfirm: (release: ReleaseOffer) => void;
  onReportRecord: (record: HandoverRecord, targetUserId: string) => void;
  onAppealReason: (value: string) => void;
  onSubmitAppeal: () => void;
  onCompleteDemo: () => void;
}) {
  const { colors, styles } = useDesign();
  if (!currentUser || !profile) return <EmptyState text="載入個人資料中..." />;
  const active = profile.active_session;
  const activeRelease = profile.active_release;

  return (
    <ScrollView contentContainerStyle={styles.scroll}>
      <View style={styles.profileHeader}>
        <View style={styles.avatar}>
          <UserRound color={colors.primary} size={30} />
        </View>
        <View style={styles.flex}>
          <Text style={styles.screenTitle}>{currentUser.display_name}</Text>
          <Text style={styles.screenSubtitle}>{currentUser.email}</Text>
        </View>
        <View style={[styles.scoreBox, currentUser.status === 'blocked' && styles.scoreBoxDanger]}>
          <Text style={styles.scoreValue}>{currentUser.trust_score}</Text>
          <Text style={styles.scoreLabel}>信用分</Text>
        </View>
      </View>

      {demoUser ? <DemoAssistCard busy={busy === 'demoComplete'} onCompleteDemo={onCompleteDemo} /> : null}

      <View style={styles.card}>
        <Text style={styles.cardTitle}>學生驗證</Text>
        <Text style={styles.cardText}>
          完成學生證驗證後，可以豁免登記座位相片驗證，亦會比普通用戶早約 1 分鐘收到收藏自修室嘅釋出通知。
        </Text>
        <InfoStrip text={currentUser.is_student_verified ? '已驗證學生身份' : '未驗證學生身份'} />
        {!currentUser.is_student_verified ? (
          <UploadBox
            title="學生證相片"
            value={studentCardUri}
            busy={busy === 'pick-student'}
            onPress={onPickStudentCard}
          />
        ) : null}
        <PrimaryAction
          icon={ShieldCheck}
          label={busy === 'verifyStudent' ? '驗證中...' : '上傳學生證並驗證'}
          disabled={busy === 'verifyStudent' || currentUser.is_student_verified || !studentCardUri}
          onPress={onVerifyStudent}
        />
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>我而家嘅座位</Text>
        {active ? (
          <>
            <Text style={styles.cardText}>座位：{active.seat_number} 號</Text>
            <Text style={styles.cardText}>狀態：{seatSessionStatusLabel(active.status)}</Text>
            {activeRelease ? (
              <>
                <InfoStrip text={`已設定 ${formatTime(activeRelease.expected_release_at)} 釋出，輪候人數 ${activeRelease.queue_count}。`} />
                <PrimaryAction
                  icon={CheckCircle2}
                  label="我已到場交接 / 已離開"
                  disabled={busy === `confirm-${activeRelease.release_id}`}
                  onPress={() => onConfirm(activeRelease)}
                />
              </>
            ) : (
              <>
                <Input label="幾多分鐘後離開（最少 10）" value={releaseMinutes} onChangeText={onReleaseMinutes} keyboardType="number-pad" />
                <PrimaryAction
                  icon={Clock3}
                  label={busy === 'releaseSeat' ? '設定中...' : '設定釋出座位'}
                  disabled={busy === 'releaseSeat'}
                  onPress={onReleaseSeat}
                />
              </>
            )}
          </>
        ) : (
          <Text style={styles.cardText}>你而家未登記座位。搵到位之後，系統會將你轉成用緊位嘅用戶。</Text>
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>交接紀錄</Text>
        {profile.handover_records.length === 0 ? <Text style={styles.cardText}>暫時未有交接紀錄。</Text> : null}
        {profile.handover_records.map((record) => {
          const target = record.from_user_id === currentUser.user_id ? record.to_user_id : record.from_user_id;
          return (
            <View key={record.handover_id} style={styles.recordRow}>
              <View style={styles.flex}>
                <Text style={styles.recordTitle}>{record.seat_number} 號座位</Text>
                <Text style={styles.mutedText}>{handoverStatusLabel(record.status)} · {formatTime(record.completed_at)}</Text>
              </View>
              <Pressable style={styles.smallDangerButton} onPress={() => onReportRecord(record, target)}>
                <Text style={styles.smallDangerText}>舉報</Text>
              </Pressable>
            </View>
          );
        })}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>申訴渠道</Text>
        <Text style={styles.cardText}>如果你覺得舉報唔合理，可以喺呢度寫低原因，管理員會用你帳號電郵跟進。</Text>
        <Input label="申訴內容" value={appealReason} onChangeText={onAppealReason} multiline />
        <PrimaryAction
          icon={Send}
          label={busy === 'appeal' ? '提交中...' : '提交申訴'}
          disabled={busy === 'appeal'}
          onPress={onSubmitAppeal}
        />
      </View>
    </ScrollView>
  );
}

function RoomCard({
  room,
  guestMode,
  onPress,
  onToggleFavorite,
}: {
  room: Room;
  guestMode: boolean;
  onPress: () => void;
  onToggleFavorite: () => void;
}) {
  const { colors, surfaceGradient, styles } = useDesign();
  return (
    <Pressable disabled={guestMode} style={[styles.roomCard, guestMode && styles.roomCardReadonly]} onPress={onPress}>
      <LinearGradient colors={surfaceGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.roomCardGradient}>
        <View style={styles.roomCardTop}>
          <View style={styles.flex}>
            <Text style={styles.roomName}>{room.name_zh}</Text>
            <Text style={styles.roomEnglish}>{room.name}</Text>
          </View>
          {guestMode ? null : (
            <Pressable style={styles.favoriteButton} onPress={(event) => {
              event.stopPropagation();
              onToggleFavorite();
            }}>
              <Star color={room.is_favorite ? colors.warning : colors.outline} fill={room.is_favorite ? colors.tertiaryContainer : 'transparent'} size={21} />
            </Pressable>
          )}
        </View>
        <View style={styles.metaLine}>
          <MapPin color={colors.muted} size={16} />
          <Text style={styles.metaText}>{room.district_zh} · {room.address}</Text>
        </View>
        <View style={styles.chipRow}>
          <OccupancyChip label="App 用戶佔用" level={room.summary.app_occupancy_level} />
          <OccupancyChip label="現場回報" level={room.summary.reported_occupancy_level} />
          <View style={styles.releaseChip}>
            <Text style={styles.releaseChipText}>{room.summary.release_count} 個釋出</Text>
          </View>
        </View>
        {guestMode ? <Text style={styles.readonlyNote}>訪客模式只可查看佔用率</Text> : null}
      </LinearGradient>
    </Pressable>
  );
}

function AreaFilterDropdown({
  value,
  label,
  groups,
  open,
  onToggle,
  onSelect,
}: {
  value: AreaFilter;
  label: string;
  groups: AreaGroup[];
  open: boolean;
  onToggle: () => void;
  onSelect: (value: AreaFilter) => void;
}) {
  const { colors, styles } = useDesign();
  return (
    <View style={styles.areaFilter}>
      <Pressable style={styles.areaFilterButton} onPress={onToggle}>
        <View>
          <Text style={styles.smallLabel}>按分區篩選</Text>
          <Text style={styles.areaFilterValue}>{label}</Text>
        </View>
        <ChevronDown color={colors.primary} size={20} />
      </Pressable>
      {open ? (
        <View style={styles.areaFilterMenu}>
          <AreaOption
            label="全部分區"
            count={groups.reduce((sum, group) => sum + group.count, 0)}
            active={value === 'all'}
            onPress={() => onSelect('all')}
          />
          {groups.map((group) => (
            <View key={group.region} style={styles.areaGroup}>
              <AreaOption
                label={`-- ${group.regionLabel}`}
                count={group.count}
                active={value === `region:${group.region}`}
                onPress={() => onSelect(`region:${group.region}`)}
              />
              {group.districts.map((district) => (
                <AreaOption
                  key={district.value}
                  label={district.label}
                  count={district.count}
                  active={value === `district:${district.value}`}
                  inset
                  onPress={() => onSelect(`district:${district.value}`)}
                />
              ))}
            </View>
          ))}
        </View>
      ) : null}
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
  return (
    <Pressable style={[styles.areaOption, inset && styles.areaOptionInset, active && styles.areaOptionActive]} onPress={onPress}>
      <Text style={[styles.areaOptionText, active && styles.areaOptionTextActive]}>{label}</Text>
      <Text style={[styles.areaOptionCount, active && styles.areaOptionTextActive]}>{count} 間</Text>
    </Pressable>
  );
}

function SortControls({
  value,
  onChange,
}: {
  value: SortMode;
  onChange: (value: SortMode) => void;
}) {
  const { styles } = useDesign();
  const activeLabel = value === 'least' ? '少人先' : value === 'most' ? '多人先' : '預設排序';
  return (
    <View style={styles.sortPanel}>
      <View>
        <Text style={styles.smallLabel}>按人數排序</Text>
        <Text style={styles.sortValue}>{activeLabel}</Text>
      </View>
      <View style={styles.sortButtonRow}>
        <SortIconButton icon={Rows3} active={value === 'default'} label="預設排序" onPress={() => onChange('default')} />
        <SortIconButton icon={ArrowUpNarrowWide} active={value === 'least'} label="少人先" onPress={() => onChange('least')} />
        <SortIconButton icon={ArrowDownWideNarrow} active={value === 'most'} label="多人先" onPress={() => onChange('most')} />
      </View>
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
  return (
    <View style={styles.card}>
      <Text style={styles.screenTitle}>{room.name_zh}</Text>
      <Text style={styles.screenSubtitle}>{room.name}</Text>
      <View style={styles.metaLine}>
        <MapPin color={colors.muted} size={16} />
        <Text style={styles.metaText}>{room.address}</Text>
      </View>
      <View style={styles.chipRow}>
        <OccupancyChip label="App 佔用" level={room.summary.app_occupancy_level} />
        <OccupancyChip label="現場回報" level={room.summary.reported_occupancy_level} />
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
  const { brandGradient, surfaceGradient, styles } = useDesign();
  const isMine = Boolean(release.is_mine || (currentUser?.user_id && currentUser.user_id === release.occupant_user_id));
  const isAcceptedByMe = Boolean(release.is_accepted_by_me || (currentUser?.user_id && currentUser.user_id === release.accepted_user_id));
  return (
    <View style={styles.releaseCard}>
      <LinearGradient colors={surfaceGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.releaseCardGradient}>
      <View style={styles.roomCardTop}>
        <View style={styles.flex}>
          <Text style={styles.cardTitle}>{release.room_name_zh}</Text>
          <Text style={styles.cardText}>{release.seat_label ?? '座位資料於接受後顯示'} · {formatTime(release.expected_release_at)}</Text>
        </View>
        <LinearGradient colors={brandGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.queuePill}>
          <Text style={styles.queuePillText}>{release.queue_count} 人</Text>
        </LinearGradient>
      </View>
      <Text style={styles.cardText}>
        {release.my_queue_status
          ? `你嘅輪候狀態：${queueStatusLabel(release.my_queue_status)}，位置 ${release.my_queue_position ?? '-'}`
          : isMine
            ? '你係釋出座位嘅用戶。'
            : '可加入輪候；第一位會先收到接受提示。'}
      </Text>
      <InfoStrip text={`釋出狀態：${releaseStatusLabel(release.status)}`} />
      <View style={styles.actionRow}>
        {!release.my_queue_status && !isMine ? (
          <SmallAction label={busy === `queue-${release.release_id}` ? '處理中' : '輪候'} onPress={onQueue} />
        ) : null}
        {release.can_accept ? (
          <SmallAction label={busy === `accept-${release.release_id}` ? '處理中' : '接受'} onPress={onAccept} />
        ) : null}
        {release.my_queue_status && release.my_queue_status !== 'completed' ? (
          <SmallAction label="取消" tone="ghost" onPress={onCancel} />
        ) : null}
        {(release.can_confirm_handover || isAcceptedByMe || isMine) && release.status === 'claimed' ? (
          <SmallAction label="確認交接" onPress={onConfirm} />
        ) : null}
      </View>
      </LinearGradient>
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
  return (
    <View style={styles.demoAssistCard}>
      <Text style={styles.cardTitle}>Demo 截圖助手</Text>
      <Text style={styles.cardText}>
        單一 emulator 截圖時，可直接完成座位主人同輪候學生嘅雙方確認；正式流程仍然需要兩位用戶各自按確認。
      </Text>
      <PrimaryAction
        icon={CheckCircle2}
        label={busy ? '完成 Demo 中...' : '完成交接並跳到個人頁'}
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
  const list = seats.length ? seats : Array.from({ length: 170 }, (_, index) => ({
    seat_number: index + 1,
    status: 'private' as const,
    label: String(index + 1),
  }));
  return (
    <View style={styles.seatGrid}>
      {list.map((seat) => {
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
  );
}

function NotificationsPanel({ notifications }: { notifications: NotificationItem[] }) {
  const { styles } = useDesign();
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>通知</Text>
      {notifications.length === 0 ? <Text style={styles.cardText}>暫時未有通知。</Text> : null}
      {notifications.slice(0, 6).map((item) => (
        <View key={item.notification_id} style={styles.notificationRow}>
          <Text style={styles.recordTitle}>{item.title}</Text>
          <Text style={styles.mutedText}>{formatNotificationBody(item.body)}</Text>
        </View>
      ))}
    </View>
  );
}

function OccupancyChip({ label, level }: { label: string; level: OccupancyLevel }) {
  const { levelCopy, styles } = useDesign();
  const meta = levelCopy[level];
  return (
    <View style={[styles.occupancyChip, { backgroundColor: meta.bg }]}>
      <Text style={[styles.occupancyLabel, { color: meta.color }]}>{label}</Text>
      <Text style={[styles.occupancyValue, { color: meta.color }]}>{meta.zh}</Text>
    </View>
  );
}

function BottomNav({ active, onSelect }: { active: MainTab; onSelect: (tab: MainTab) => void }) {
  const { colors, navGradient, styles } = useDesign();
  const items: Array<{ key: MainTab; label: string; icon: typeof Home }> = [
    { key: 'home', label: '首頁', icon: Home },
    { key: 'room', label: '自修室', icon: Building2 },
    { key: 'releases', label: '釋出', icon: UsersRound },
    { key: 'profile', label: '我的', icon: UserRound },
  ];
  return (
    <LinearGradient colors={navGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.bottomNav}>
      {items.map((item) => {
        const Icon = item.icon;
        const selected = active === item.key;
        return (
          <Pressable key={item.key} style={[styles.navItem, selected && styles.navItemActive]} onPress={() => onSelect(item.key)}>
            <Icon color={selected ? colors.secondary : colors.muted} size={20} />
            <Text style={[styles.navText, selected && styles.navTextActive]}>{item.label}</Text>
          </Pressable>
        );
      })}
    </LinearGradient>
  );
}

function SegmentButton({ active, label, onPress }: { active: boolean; label: string; onPress: () => void }) {
  const { styles } = useDesign();
  return (
    <Pressable style={[styles.segmentButton, active && styles.segmentButtonActive]} onPress={onPress}>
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
  const { brandGradient, styles } = useDesign();
  return (
    <Pressable style={[styles.primaryButton, disabled && styles.disabledButton]} disabled={disabled} onPress={onPress}>
      <LinearGradient colors={brandGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.primaryButtonGradient}>
        <Icon color="#FFFFFF" size={19} />
        <Text style={styles.primaryButtonText}>{label}</Text>
      </LinearGradient>
    </Pressable>
  );
}

function UploadBox({
  title,
  value,
  busy,
  onPress,
}: {
  title: string;
  value: string | null;
  busy: boolean;
  onPress: () => void;
}) {
  const { styles } = useDesign();
  return (
    <View style={styles.uploadBox}>
      <View style={styles.flex}>
        <Text style={styles.inputLabel}>{title}</Text>
        <Text style={styles.mutedText}>{value ? '已選擇相片，準備驗證。' : '請先由相簿選擇一張清晰相片。'}</Text>
      </View>
      <SmallAction label={busy ? '開啟中' : value ? '重選' : '上傳'} onPress={onPress} />
    </View>
  );
}

function SmallAction({
  label,
  tone = 'primary',
  onPress,
}: {
  label: string;
  tone?: 'primary' | 'ghost';
  onPress: () => void;
}) {
  const { styles } = useDesign();
  return (
    <Pressable style={[styles.smallAction, tone === 'ghost' && styles.smallGhost]} onPress={onPress}>
      <Text style={[styles.smallActionText, tone === 'ghost' && styles.smallGhostText]}>{label}</Text>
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
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  secureTextEntry?: boolean;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  keyboardType?: 'default' | 'email-address' | 'number-pad';
  multiline?: boolean;
}) {
  const { colors, styles } = useDesign();
  return (
    <View style={styles.inputWrap}>
      <Text style={styles.inputLabel}>{props.label}</Text>
      <TextInput
        {...props}
        placeholderTextColor={colors.muted}
        style={[styles.input, props.multiline && styles.multilineInput]}
      />
    </View>
  );
}

function InfoStrip({ text }: { text: string }) {
  const { colors, styles } = useDesign();
  return (
    <View style={styles.infoStrip}>
      <BookOpen color={colors.primary} size={16} />
      <Text style={styles.infoText}>{text}</Text>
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
  return (
    <Pressable style={[styles.banner, tone === 'error' ? styles.bannerError : styles.bannerSuccess]} onPress={onDismiss}>
      <Text style={[styles.bannerText, tone === 'error' ? styles.bannerErrorText : styles.bannerSuccessText]}>{text}</Text>
    </Pressable>
  );
}

function createStyles(theme: StitchTheme) {
  const colors = theme.colors;
  const softPrimaryBg = theme.dark ? colors.surfaceHigh : '#E7F2FA';
  const activeNavBg = theme.dark ? 'rgba(246, 200, 59, 0.24)' : 'rgba(6, 78, 140, 0.12)';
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
    paddingTop: 48,
    width: '100%',
  },
  content: {
    flex: 1,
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
  authPage: {
    alignSelf: 'center',
    gap: 14,
    justifyContent: 'center',
    maxWidth: 520,
    padding: 24,
    width: '100%',
  },
  authToolbar: {
    alignItems: 'flex-end',
  },
  authLogo: {
    alignSelf: 'center',
    height: 76,
    resizeMode: 'contain',
    width: 76,
  },
  authTitle: {
    color: colors.primary,
    fontSize: 34,
    fontWeight: '800',
    letterSpacing: 0,
    textAlign: 'center',
  },
  authSubtitle: {
    color: colors.muted,
    fontSize: 15,
    textAlign: 'center',
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingBottom: 12,
  },
  brandRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  logo: {
    height: 38,
    resizeMode: 'contain',
    width: 38,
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
    padding: 18,
    paddingBottom: 240,
  },
  homeHero: {
    backgroundColor: colors.surfaceHigh,
    borderColor: theme.dark ? 'rgba(246, 200, 59, 0.18)' : 'rgba(0, 95, 184, 0.12)',
    borderRadius: 10,
    borderWidth: 1,
    minHeight: 178,
    overflow: 'hidden',
    position: 'relative',
    ...cardShadow,
  },
  heroImage: {
    height: 178,
    opacity: 0.96,
    position: 'absolute',
    width: '100%',
  },
  heroText: {
    flex: 1,
    justifyContent: 'flex-end',
    minHeight: 178,
    padding: 18,
  },
  homeHeroTitle: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: '900',
    letterSpacing: 0,
  },
  homeHeroSubtitle: {
    color: '#F7F9FF',
    fontSize: 14,
    lineHeight: 20,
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
  searchInput: {
    color: colors.text,
    flex: 1,
    fontSize: 15,
    height: 46,
  },
  areaFilter: {
    gap: 8,
  },
  areaFilterButton: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.outlineSoft,
    borderRadius: 10,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    minHeight: 54,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  areaFilterValue: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '900',
    marginTop: 2,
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
    borderRadius: 10,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    minHeight: 54,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  sortValue: {
    color: colors.primary,
    fontSize: 15,
    fontWeight: '900',
    marginTop: 2,
  },
  sortButtonRow: {
    flexDirection: 'row',
    gap: 8,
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
  },
  sectionTitle: {
    color: colors.primary,
    fontSize: 18,
    fontWeight: '800',
  },
  roomCard: {
    backgroundColor: colors.surface,
    borderColor: colors.outlineSoft,
    borderRadius: 8,
    borderWidth: 1,
    overflow: 'hidden',
    ...cardShadow,
  },
  roomCardGradient: {
    gap: 12,
    padding: 14,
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
  roomName: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '800',
  },
  roomEnglish: {
    color: colors.muted,
    fontSize: 13,
    marginTop: 2,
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
  occupancyLabel: {
    fontSize: 11,
    fontWeight: '700',
  },
  occupancyValue: {
    fontSize: 17,
    fontWeight: '900',
  },
  releaseChip: {
    backgroundColor: softPrimaryBg,
    borderRadius: 7,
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
  demoAssistCard: {
    backgroundColor: theme.dark ? 'rgba(47, 58, 16, 0.74)' : '#E3F4EE',
    borderColor: theme.dark ? 'rgba(187, 218, 98, 0.34)' : 'rgba(15, 122, 91, 0.22)',
    borderRadius: 8,
    borderWidth: 1,
    gap: 12,
    padding: 14,
    ...cardShadow,
  },
  cardTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '800',
  },
  cardText: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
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
  infoText: {
    color: colors.primary,
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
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
  },
  queuePill: {
    alignItems: 'center',
    borderRadius: 14,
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
  smallAction: {
    backgroundColor: colors.primaryContainer,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  smallActionText: {
    color: colors.onPrimary,
    fontSize: 13,
    fontWeight: '800',
  },
  smallGhost: {
    backgroundColor: colors.surfaceLow,
  },
  smallGhostText: {
    color: colors.muted,
  },
  profileHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
  },
  avatar: {
    alignItems: 'center',
    backgroundColor: softPrimaryBg,
    borderRadius: 26,
    height: 52,
    justifyContent: 'center',
    width: 52,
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
    backgroundColor: colors.errorContainer,
    borderRadius: 999,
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
    borderRadius: 999,
    minHeight: 48,
    overflow: 'hidden',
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
    opacity: 0.55,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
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
    borderTopColor: colors.outlineSoft,
    borderTopWidth: 1,
    bottom: 0,
    flexDirection: 'row',
    left: 0,
    paddingBottom: 24,
    paddingHorizontal: 10,
    paddingTop: 8,
    position: 'absolute',
    right: 0,
    ...navShadow,
  },
  navItem: {
    alignItems: 'center',
    borderRadius: 999,
    flex: 1,
    gap: 3,
    paddingVertical: 8,
  },
  navItemActive: {
    backgroundColor: activeNavBg,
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
  stack: {
    gap: 14,
  },
  });
}

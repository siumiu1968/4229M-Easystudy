import { FirebaseError, getApps, initializeApp } from 'firebase/app';
import {
  type Auth,
  createUserWithEmailAndPassword,
  getAuth,
  GoogleAuthProvider,
  signInWithCredential,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import type { UserCredential } from 'firebase/auth';
import { Platform } from 'react-native';

import { isExpoGoRuntime } from '../runtime/expoGo';

declare const process: {
  env?: Record<string, string | undefined>;
};

type NativeGoogleSigninModule = typeof import('@react-native-google-signin/google-signin');
type GoogleAuthTimeoutStep = 'play-services' | 'native-sign-in' | 'google-token' | 'firebase-credential';

const DEFAULT_GOOGLE_SIGN_IN_TIMEOUT_MS = 90_000;
const MIN_GOOGLE_SIGN_IN_TIMEOUT_MS = 10_000;
const publicEnv: Record<string, string | undefined> = {
  EXPO_PUBLIC_FIREBASE_API_KEY: process.env?.EXPO_PUBLIC_FIREBASE_API_KEY,
  EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN: process.env?.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  EXPO_PUBLIC_FIREBASE_PROJECT_ID: process.env?.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET: process.env?.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: process.env?.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  EXPO_PUBLIC_FIREBASE_APP_ID: process.env?.EXPO_PUBLIC_FIREBASE_APP_ID,
  EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID: process.env?.EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID,
  EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID: process.env?.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
  EXPO_PUBLIC_FIREBASE_WEB_CLIENT_ID: process.env?.EXPO_PUBLIC_FIREBASE_WEB_CLIENT_ID,
  EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID: process.env?.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
  EXPO_PUBLIC_GOOGLE_HOSTED_DOMAIN: process.env?.EXPO_PUBLIC_GOOGLE_HOSTED_DOMAIN,
  EXPO_PUBLIC_GOOGLE_SIGN_IN_TIMEOUT_MS: process.env?.EXPO_PUBLIC_GOOGLE_SIGN_IN_TIMEOUT_MS,
};

function env(name: string) {
  return publicEnv[name] || process.env?.[name] || '';
}

const firebaseConfig = {
  apiKey: env('EXPO_PUBLIC_FIREBASE_API_KEY'),
  authDomain: env('EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN'),
  projectId: env('EXPO_PUBLIC_FIREBASE_PROJECT_ID'),
  storageBucket: env('EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET'),
  messagingSenderId: env('EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID'),
  appId: env('EXPO_PUBLIC_FIREBASE_APP_ID'),
  measurementId: env('EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID'),
};

let firebaseAuth: Auth | undefined;
let googleProvider: GoogleAuthProvider | undefined;
let nativeGoogleConfigured = false;

function getGoogleWebClientId() {
  return env('EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID') || env('EXPO_PUBLIC_FIREBASE_WEB_CLIENT_ID');
}

function isPlaceholderValue(value: string) {
  const normalized = value.trim().toLowerCase();
  return (
    normalized.includes('your-') ||
    normalized.includes('your_') ||
    normalized.includes('replace-me') ||
    normalized.includes('changeme') ||
    normalized === 'todo'
  );
}

function readTimeoutMs(name: string, fallback: number, minimum: number) {
  const rawValue = env(name);
  if (!rawValue) return fallback;

  const value = Number(rawValue);
  return Number.isFinite(value) && value >= minimum ? value : fallback;
}

function getGoogleSignInTimeoutMs() {
  return readTimeoutMs(
    'EXPO_PUBLIC_GOOGLE_SIGN_IN_TIMEOUT_MS',
    DEFAULT_GOOGLE_SIGN_IN_TIMEOUT_MS,
    MIN_GOOGLE_SIGN_IN_TIMEOUT_MS,
  );
}

function timeoutSeconds(timeoutMs: number) {
  return Math.ceil(timeoutMs / 1000);
}

function assertFirebaseConfigReady() {
  const configEntries = [
    ['EXPO_PUBLIC_FIREBASE_API_KEY', firebaseConfig.apiKey],
    ['EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN', firebaseConfig.authDomain],
    ['EXPO_PUBLIC_FIREBASE_PROJECT_ID', firebaseConfig.projectId],
    ['EXPO_PUBLIC_FIREBASE_APP_ID', firebaseConfig.appId],
  ];

  const missing = configEntries.filter(([, value]) => !value?.trim()).map(([name]) => name);
  const placeholders = configEntries
    .filter(([, value]) => value && isPlaceholderValue(value))
    .map(([name]) => name);

  if (missing.length || placeholders.length) {
    const problems = [
      missing.length ? `缺少 ${missing.join(', ')}` : '',
      placeholders.length ? `${placeholders.join(', ')} 仍是 .env.example 佔位值` : '',
    ].filter(Boolean);
    throw new Error(
      `Firebase Auth 設定未完成：${problems.join('；')}。請檢查 mobile/.env.local，並使用 Android development build 或 production build 測試真實 Firebase 登入。`,
    );
  }
}

function getFirebaseAuth() {
  assertFirebaseConfigReady();
  if (!firebaseAuth) {
    const firebaseApp = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
    firebaseAuth = getAuth(firebaseApp);
  }
  return firebaseAuth;
}

function getGoogleProvider() {
  if (!googleProvider) {
    googleProvider = new GoogleAuthProvider();
    googleProvider.setCustomParameters({ prompt: 'select_account' });
  }
  return googleProvider;
}

async function loadNativeGoogleSignin() {
  try {
    return await import('@react-native-google-signin/google-signin');
  } catch (error) {
    if (isExpoGoRuntime()) {
      throw new Error(
        'Expo Go 不能使用原生 Google Sign-In。請安裝 EasyStudy Android development build / APK 後再測試 Google 登入。',
      );
    }

    const detail = error instanceof Error && error.message ? `（${error.message}）` : '';
    throw new Error(
      `Google Sign-In 原生模組未成功載入${detail}。請確認 @react-native-google-signin/google-signin config plugin 已進入 app.config.js，並重新執行 npx expo prebuild / npx expo run:android 安裝新的 APK。`,
    );
  }
}

function getErrorCode(error: unknown) {
  if (error instanceof FirebaseError) return error.code;
  if (typeof error === 'object' && error && 'code' in error) {
    const code = (error as { code?: unknown }).code;
    if (typeof code === 'string') return code;
    if (typeof code === 'number') return String(code);
  }
  return undefined;
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : '';
}

function googleAuthErrorMessage(error: unknown, nativeStatusCodes?: NativeGoogleSigninModule['statusCodes']) {
  const code = getErrorCode(error);
  const message = getErrorMessage(error);
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return '你已關閉 Google 登入視窗。';
  }
  if (nativeStatusCodes && code === nativeStatusCodes.SIGN_IN_CANCELLED) {
    return '你已取消 Google 登入。';
  }
  if (nativeStatusCodes && code === nativeStatusCodes.IN_PROGRESS) {
    return 'Google 登入正在進行中，請稍候。';
  }
  if (nativeStatusCodes && code === nativeStatusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
    return '此 Android 裝置未安裝或未更新 Google Play Services。請使用含 Google APIs/Play Store 的 emulator image，或在系統設定完成 Google Play Services 更新後重試。';
  }
  if (nativeStatusCodes && code === nativeStatusCodes.SIGN_IN_REQUIRED) {
    return '模擬器目前沒有可用的 Google 帳號。請先在 Android 系統的 Google Play Services 帳號流程登入真人 Google 帳號，然後重試 Firebase Google Sign-In。';
  }
  if (code === 'DEVELOPER_ERROR' || code === '10' || message.includes('DEVELOPER_ERROR')) {
    return 'Google Sign-In 拒絕目前的 Android 設定。請確認 google-services.json 來自 package com.easystudy.app，並且同一 Firebase/Google Cloud 專案已加入本機 debug/release SHA-1/SHA-256；EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID 必須是 Web OAuth client ID。';
  }
  if (code === 'auth/invalid-api-key') {
    return 'Firebase API key 無效。請確認 EXPO_PUBLIC_FIREBASE_API_KEY 與後端 FIREBASE_WEB_API_KEY 來自同一 Firebase 專案。';
  }
  if (code === 'auth/invalid-credential') {
    return 'Firebase 拒絕 Google credential。請確認 Google OAuth client ID、Firebase 專案與 Android package/SHA 設定一致。';
  }
  if (code === 'auth/operation-not-allowed') {
    return 'Firebase Authentication 未啟用 Google 登入。';
  }
  if (code === 'auth/unauthorized-domain') {
    return 'Firebase Authentication 未授權目前網域。';
  }
  if (message) {
    return message;
  }
  return 'Google 登入失敗。';
}

function firebaseEmailAuthErrorMessage(error: unknown, creatingAccount: boolean) {
  const code = getErrorCode(error);
  const message = getErrorMessage(error);
  if (code === 'auth/invalid-email') return '電郵格式不正確。';
  if (code === 'auth/missing-password') return '請輸入密碼。';
  if (code === 'auth/weak-password') return '密碼至少需要 6 個字元。';
  if (code === 'auth/email-already-in-use') return '此電郵已經註冊，請直接登入。';
  if (code === 'auth/user-not-found' || code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
    return creatingAccount
      ? '未能建立帳戶，請檢查電郵及密碼。'
      : '帳號或密碼不正確。';
  }
  if (code === 'auth/operation-not-allowed') {
    return 'Firebase Authentication 未啟用 Email/Password 登入。請到 Firebase Console 啟用。';
  }
  if (code === 'auth/too-many-requests') return '登入嘗試太多，請稍後再試。';
  if (message) return message;
  return creatingAccount ? '建立帳戶失敗。' : '帳號登入失敗。';
}

function assertGoogleWebClientIdReady(webClientId: string) {
  if (!webClientId) {
    throw new Error(
      '請設定 EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID，使用同一 Firebase/Google Cloud 專案內的 Web OAuth client ID。',
    );
  }
  if (isPlaceholderValue(webClientId) || !webClientId.endsWith('.apps.googleusercontent.com')) {
    throw new Error(
      'EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID 看起來不是有效的 Google Web OAuth client ID。請使用 Firebase/Google Cloud 的 Web client ID，不要使用 Android client ID 或 .env.example 佔位值。',
    );
  }
}

function configureNativeGoogleSignin(googleSignin: NativeGoogleSigninModule['GoogleSignin']) {
  if (nativeGoogleConfigured) return;

  const webClientId = getGoogleWebClientId();
  assertGoogleWebClientIdReady(webClientId);

  googleSignin.configure({
    scopes: ['profile', 'email'],
    webClientId,
    iosClientId: env('EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID') || undefined,
    hostedDomain: env('EXPO_PUBLIC_GOOGLE_HOSTED_DOMAIN') || undefined,
    offlineAccess: false,
    profileImageSize: 120,
  });
  nativeGoogleConfigured = true;
}

async function withGoogleAuthTimeout<T>(operation: Promise<T>, step: GoogleAuthTimeoutStep): Promise<T> {
  const timeoutMs = getGoogleSignInTimeoutMs();
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      const seconds = timeoutSeconds(timeoutMs);
      const stepLabel =
        step === 'play-services'
          ? 'Google Play Services 檢查'
          : step === 'native-sign-in'
            ? 'Google Play Services 帳號流程'
            : step === 'google-token'
              ? 'Google token 讀取'
              : 'Firebase token 交換';
      reject(
        new Error(
          `${stepLabel}已等待 ${seconds} 秒仍未返回。這通常表示 emulator 停在 Google Play Services 新增/登入帳號頁，EasyStudy 仍在等系統回調，並不代表 app 崩潰。請先在模擬器完成真人 Google 帳號登入後重試。`,
        ),
      );
    }, timeoutMs);

    operation.then(
      (value) => {
        clearTimeout(timeout);
        resolve(value);
      },
      (error) => {
        clearTimeout(timeout);
        reject(error);
      },
    );
  });
}

async function signInWithFirebaseCredential(googleIdToken: string): Promise<{ idToken: string }> {
  const credential = GoogleAuthProvider.credential(googleIdToken);
  const result: UserCredential = await withGoogleAuthTimeout(
    signInWithCredential(getFirebaseAuth(), credential),
    'firebase-credential',
  );
  return { idToken: await result.user.getIdToken(true) };
}

async function signInWithGoogleNative() {
  const { GoogleSignin, statusCodes } = await loadNativeGoogleSignin();
  try {
    assertFirebaseConfigReady();
    configureNativeGoogleSignin(GoogleSignin);
    if (Platform.OS === 'android') {
      const playServicesReady = await withGoogleAuthTimeout(
        GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true }),
        'play-services',
      );
      if (!playServicesReady) {
        throw new Error('此 Android 裝置未通過 Google Play Services 檢查。');
      }
    }

    const response = await withGoogleAuthTimeout(GoogleSignin.signIn(), 'native-sign-in');
    if (response.type !== 'success') {
      throw new Error('你已取消 Google 登入。');
    }

    const googleIdToken =
      response.data.idToken || (await withGoogleAuthTimeout(GoogleSignin.getTokens(), 'google-token')).idToken;
    if (!googleIdToken) {
      throw new Error('Google 未回傳 ID token，請檢查 Firebase OAuth client 設定。');
    }

    return await signInWithFirebaseCredential(googleIdToken);
  } catch (error) {
    throw new Error(googleAuthErrorMessage(error, statusCodes));
  }
}

async function signInWithGoogleWeb() {
  try {
    const result = await signInWithPopup(getFirebaseAuth(), getGoogleProvider());
    const idToken = await result.user.getIdToken(true);
    return { idToken };
  } catch (error) {
    throw new Error(googleAuthErrorMessage(error));
  }
}

export async function signInWithGoogle() {
  if (Platform.OS === 'web') {
    return signInWithGoogleWeb();
  }

  if (isExpoGoRuntime()) {
    throw new Error(
      'Expo Go 不能使用原生 Google Sign-In。請安裝 EasyStudy Android development build / APK 後再測試 Google 登入。',
    );
  }

  return signInWithGoogleNative();
}

export async function signInWithFirebaseEmail(email: string, password: string, creatingAccount = false) {
  try {
    const auth = getFirebaseAuth();
    const normalizedEmail = email.trim().toLowerCase();
    const result = creatingAccount
      ? await createUserWithEmailAndPassword(auth, normalizedEmail, password)
      : await signInWithEmailAndPassword(auth, normalizedEmail, password);
    return { idToken: await result.user.getIdToken(true) };
  } catch (error) {
    throw new Error(firebaseEmailAuthErrorMessage(error, creatingAccount));
  }
}

export async function signOutFirebaseAuth() {
  try {
    await signOut(getFirebaseAuth());
  } catch {
    // Sign-out is best-effort because missing Firebase config should not block local logout.
  }

  if (Platform.OS !== 'web') {
    try {
      const { GoogleSignin } = await loadNativeGoogleSignin();
      await GoogleSignin.signOut();
    } catch {
      // Native Google state may not exist, especially for email/password users.
    }
  }
}

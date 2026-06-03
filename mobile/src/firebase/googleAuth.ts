import { FirebaseError, getApps, initializeApp } from 'firebase/app';
import {
  type Auth,
  getAuth,
  GoogleAuthProvider,
  signInWithCredential,
  signInWithPopup,
} from 'firebase/auth';
import type { UserCredential } from 'firebase/auth';
import { Platform } from 'react-native';

declare const process: {
  env?: Record<string, string | undefined>;
};

type NativeGoogleSigninModule = typeof import('@react-native-google-signin/google-signin');

function env(name: string, fallback = '') {
  return process.env?.[name] || fallback;
}

const firebaseConfig = {
  apiKey: env('EXPO_PUBLIC_FIREBASE_API_KEY', 'AIzaSyBOD1WPVvgP8i-NNzfnfn5GlujkZY6A4KU'),
  authDomain: env('EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN', 'auvps-670b7.firebaseapp.com'),
  projectId: env('EXPO_PUBLIC_FIREBASE_PROJECT_ID', 'auvps-670b7'),
  storageBucket: env('EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET', 'auvps-670b7.firebasestorage.app'),
  messagingSenderId: env('EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID', '801580337664'),
  appId: env('EXPO_PUBLIC_FIREBASE_APP_ID', '1:801580337664:web:8d53a7ae296111940426e5'),
  measurementId: env('EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID', 'G-R78R43Q42N'),
};

let firebaseAuth: Auth | undefined;
let googleProvider: GoogleAuthProvider | undefined;
let nativeGoogleConfigured = false;

function getGoogleWebClientId() {
  return env('EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID') || env('EXPO_PUBLIC_FIREBASE_WEB_CLIENT_ID');
}

function assertFirebaseConfigReady() {
  const missing = [
    ['EXPO_PUBLIC_FIREBASE_API_KEY', firebaseConfig.apiKey],
    ['EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN', firebaseConfig.authDomain],
    ['EXPO_PUBLIC_FIREBASE_PROJECT_ID', firebaseConfig.projectId],
    ['EXPO_PUBLIC_FIREBASE_APP_ID', firebaseConfig.appId],
  ]
    .filter(([, value]) => !value)
    .map(([name]) => name);

  if (missing.length) {
    throw new Error(`請先設定 Firebase 專案環境變數：${missing.join(', ')}`);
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
    throw new Error(
      'Google 登入需要安裝原生 Google Sign-In module，請重新 prebuild / 安裝 development build。',
    );
  }
}

function getErrorCode(error: unknown) {
  if (error instanceof FirebaseError) return error.code;
  if (typeof error === 'object' && error && 'code' in error) {
    const code = (error as { code?: unknown }).code;
    return typeof code === 'string' ? code : undefined;
  }
  return undefined;
}

function googleAuthErrorMessage(error: unknown, nativeStatusCodes?: NativeGoogleSigninModule['statusCodes']) {
  const code = getErrorCode(error);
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
    return '此 Android 裝置未安裝或未更新 Google Play Services。';
  }
  if (code === 'auth/operation-not-allowed') {
    return 'Firebase Authentication 未啟用 Google 登入。';
  }
  if (code === 'auth/unauthorized-domain') {
    return 'Firebase Authentication 未授權目前網域。';
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return 'Google 登入失敗。';
}

function configureNativeGoogleSignin(googleSignin: NativeGoogleSigninModule['GoogleSignin']) {
  if (nativeGoogleConfigured) return;

  const webClientId = getGoogleWebClientId();
  if (!webClientId) {
    throw new Error(
      '請設定 EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID，使用 Firebase 專案內的 Web OAuth client ID。',
    );
  }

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

async function signInWithFirebaseCredential(googleIdToken: string): Promise<{ idToken: string }> {
  const credential = GoogleAuthProvider.credential(googleIdToken);
  const result: UserCredential = await signInWithCredential(getFirebaseAuth(), credential);
  return { idToken: await result.user.getIdToken(true) };
}

async function signInWithGoogleNative() {
  const { GoogleSignin, statusCodes } = await loadNativeGoogleSignin();
  try {
    configureNativeGoogleSignin(GoogleSignin);
    if (Platform.OS === 'android') {
      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    }

    const response = await GoogleSignin.signIn();
    if (response.type !== 'success') {
      throw new Error('你已取消 Google 登入。');
    }

    const googleIdToken = response.data.idToken || (await GoogleSignin.getTokens()).idToken;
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

  return signInWithGoogleNative();
}

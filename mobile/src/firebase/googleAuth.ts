import { FirebaseError, getApps, initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { Platform } from 'react-native';

const firebaseConfig = {
  apiKey: 'AIzaSyBOD1WPVvgP8i-NNzfnfn5GlujkZY6A4KU',
  authDomain: 'auvps-670b7.firebaseapp.com',
  projectId: 'auvps-670b7',
  storageBucket: 'auvps-670b7.firebasestorage.app',
  messagingSenderId: '801580337664',
  appId: '1:801580337664:web:8d53a7ae296111940426e5',
  measurementId: 'G-R78R43Q42N',
};

const firebaseApp = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
const firebaseAuth = getAuth(firebaseApp);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

function googleAuthErrorMessage(error: unknown) {
  const code = error instanceof FirebaseError ? error.code : undefined;
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return '你已關閉 Google 登入視窗。';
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

export async function signInWithGoogle() {
  if (Platform.OS !== 'web') {
    throw new Error('Google 登入暫時只支援網頁預覽；Android 版本要再設定原生 OAuth client。');
  }

  try {
    const result = await signInWithPopup(firebaseAuth, googleProvider);
    const idToken = await result.user.getIdToken(true);
    return { idToken };
  } catch (error) {
    throw new Error(googleAuthErrorMessage(error));
  }
}

import Constants from 'expo-constants';

export function isExpoGoRuntime() {
  return Constants.appOwnership === 'expo';
}

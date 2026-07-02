#!/usr/bin/env node

const { execFileSync } = require('node:child_process');
const { mkdirSync, readFileSync, rmSync, writeFileSync } = require('node:fs');
const { homedir } = require('node:os');
const { join, resolve } = require('node:path');

const repoRoot = resolve(__dirname, '..');
const projectId = process.env.FIREBASE_PROJECT_ID || 'auvps-670b7';
const androidPackage = process.env.EXPO_ANDROID_PACKAGE || 'com.easystudy.app';
const webAppId = process.env.FIREBASE_WEB_APP_ID || '1:801580337664:web:8d53a7ae296111940426e5';
const androidAppId = process.env.FIREBASE_ANDROID_APP_ID || '1:801580337664:android:ada1e8a81ada32af0426e5';
const apiUrl = process.env.EASYSTUDY_API_URL || process.env.EXPO_PUBLIC_API_URL || 'https://auvps.ccwu.cc/easystudy-api/api';
const configDir = process.env.EASYSTUDY_FIREBASE_CONFIG_DIR || join(homedir(), '.config', 'easystudy', 'firebase');
const webConfigPath = join(configDir, 'firebase-web-config.json');
const googleServicesPath = join(configDir, 'google-services.json');

function runFirebase(args) {
  return execFileSync('firebase', args, {
    cwd: repoRoot,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
}

function downloadConfig(platform, appId, outPath) {
  rmSync(outPath, { force: true });
  runFirebase(['apps:sdkconfig', platform, appId, '--project', projectId, '--out', outPath]);
}

function writeEnvFile(path, rows) {
  writeFileSync(path, `${rows.join('\n')}\n`, { mode: 0o600 });
}

mkdirSync(configDir, { recursive: true });
downloadConfig('WEB', webAppId, webConfigPath);
downloadConfig('ANDROID', androidAppId, googleServicesPath);

const firebaseConfig = JSON.parse(readFileSync(webConfigPath, 'utf8'));
const androidConfig = JSON.parse(readFileSync(googleServicesPath, 'utf8'));
const androidClient = (androidConfig.client || []).find(
  (item) => item.client_info?.android_client_info?.package_name === androidPackage,
);

if (!androidClient) {
  throw new Error(`Downloaded google-services.json does not include Android package ${androidPackage}`);
}

const webOauthClient = (androidClient.oauth_client || []).find((item) => item.client_type === 3 && item.client_id);

if (!webOauthClient) {
  throw new Error('Downloaded google-services.json does not include a Web OAuth client ID');
}

writeEnvFile(join(repoRoot, 'mobile', '.env.local'), [
  '# Generated locally by scripts/setup-firebase-local.js. Do not commit.',
  `EXPO_PUBLIC_API_URL=${apiUrl}`,
  'EXPO_PUBLIC_LOCAL_VERIFIER=0',
  'EXPO_PUBLIC_SHOW_DEMO_SEED=0',
  `EXPO_PUBLIC_FIREBASE_API_KEY=${firebaseConfig.apiKey || ''}`,
  `EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=${firebaseConfig.authDomain || ''}`,
  `EXPO_PUBLIC_FIREBASE_PROJECT_ID=${firebaseConfig.projectId || ''}`,
  `EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=${firebaseConfig.storageBucket || ''}`,
  `EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=${firebaseConfig.messagingSenderId || ''}`,
  `EXPO_PUBLIC_FIREBASE_APP_ID=${firebaseConfig.appId || ''}`,
  `EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID=${firebaseConfig.measurementId || ''}`,
  `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=${webOauthClient.client_id}`,
  'EXPO_PUBLIC_GOOGLE_HOSTED_DOMAIN=',
  `EXPO_ANDROID_PACKAGE=${androidPackage}`,
  'EXPO_IOS_BUNDLE_IDENTIFIER=com.easystudy.app',
  `EXPO_GOOGLE_SERVICES_JSON=${googleServicesPath}`,
]);

writeEnvFile(join(repoRoot, 'backend', '.env'), [
  '# Generated locally by scripts/setup-firebase-local.js. Do not commit.',
  `FIREBASE_PROJECT_ID=${firebaseConfig.projectId || projectId}`,
  `FIREBASE_WEB_API_KEY=${firebaseConfig.apiKey || ''}`,
]);

console.log(
  JSON.stringify(
    {
      projectId: firebaseConfig.projectId || projectId,
      androidPackage,
      mobileEnv: 'mobile/.env.local',
      backendEnv: 'backend/.env',
      apiUrl,
      googleServicesPath,
      hasFirebaseWebApiKey: Boolean(firebaseConfig.apiKey),
      hasGoogleWebClientId: Boolean(webOauthClient.client_id),
    },
    null,
    2,
  ),
);

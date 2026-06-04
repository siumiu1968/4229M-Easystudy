import { requireOptionalNativeModule } from 'expo-modules-core';
import { Platform } from 'react-native';

import { isExpoGoRuntime } from '../runtime/expoGo';
import { LocalVerificationPayload } from '../types/easystudy';

declare const process: {
  env?: Record<string, string | undefined>;
};
declare const __DEV__: boolean | undefined;

type VerificationKind = 'seat' | 'student_card';

type NativeVerifierInput = {
  imageUri: string;
  kind: VerificationKind;
  prompt: string;
};

type NativeLocalVerifier = {
  verifyImage?: (input: NativeVerifierInput) => Promise<Partial<LocalVerificationPayload>>;
};

const enabledValues = new Set(['1', 'true', 'yes', 'enabled']);
const nativeVerifier = requireOptionalNativeModule<NativeLocalVerifier>('EasyStudyLocalVerifier');

function isLocalVerifierEnabled() {
  return enabledValues.has((process.env?.EXPO_PUBLIC_LOCAL_VERIFIER ?? '').toLowerCase());
}

function platformEngine(): LocalVerificationPayload['engine'] {
  if (Platform.OS === 'android') return 'android-aicore';
  return 'fallback';
}

function normalizeStatus(value: unknown): LocalVerificationPayload['status'] {
  if (value === 'verified' || value === 'needs_retake' || value === 'unsupported') {
    return value;
  }
  return 'unsupported';
}

function normalizeEngine(
  value: unknown,
  fallbackEngine: LocalVerificationPayload['engine'],
): LocalVerificationPayload['engine'] {
  if (value === 'android-aicore' || value === 'fallback') return value;
  return fallbackEngine;
}

function normalizeReason(
  value: Partial<LocalVerificationPayload> | undefined,
  status: LocalVerificationPayload['status'],
): string {
  const reason = typeof value?.reason === 'string' ? value.reason.trim() : '';
  if (reason) return reason;

  if (value?.status && value.status !== status) {
    return `native_invalid_status: Native verifier returned unsupported status "${value.status}".`;
  }

  if (status === 'unsupported') {
    return 'native_module_missing: EasyStudyLocalVerifier is unavailable in this build.';
  }

  return 'model_result_missing_reason: On-device verifier returned a verdict without a reason.';
}

function logVerifierResult(stage: string, result: LocalVerificationPayload) {
  if (typeof __DEV__ !== 'undefined' && !__DEV__) return;

  const log = result.status === 'verified' ? console.info : console.warn;
  log('[EasyStudyLocalVerifier]', stage, {
    status: result.status,
    engine: result.engine,
    confidence: result.confidence,
    reason: result.reason,
    model: result.model,
  });
}

function buildPrompt(kind: VerificationKind) {
  if (kind === 'student_card') {
    return [
      'You are verifying a student card photo locally on the phone.',
      'Do not extract or return personal data.',
      'Return only whether the image clearly looks like a student ID card.',
      'Reject blurry, cropped, unrelated, or unsafe images.',
      'Use JSON: {"status":"verified|needs_retake","confidence":0-100,"reason":"short reason"}.',
    ].join(' ');
  }

  return [
    'You are verifying a study room seat photo locally on the phone.',
    'Return only whether the image clearly shows a library or study-room desk/chair/seat area.',
    'Reject blurry, empty, unrelated, or unsafe images.',
    'Use JSON: {"status":"verified|needs_retake","confidence":0-100,"reason":"short reason"}.',
  ].join(' ');
}

function normalizeResult(
  value: Partial<LocalVerificationPayload> | undefined,
  fallbackEngine: LocalVerificationPayload['engine'],
): LocalVerificationPayload {
  const status = normalizeStatus(value?.status);
  const rawConfidence = typeof value?.confidence === 'number' ? value.confidence : Number.NaN;
  const confidence = Math.max(0, Math.min(100, Number.isFinite(rawConfidence) ? rawConfidence : 0));
  const reason = normalizeReason(value, status);
  return {
    status,
    confidence,
    engine: normalizeEngine(value?.engine, fallbackEngine),
    reason,
    checked_at: value?.checked_at ?? new Date().toISOString(),
    model: value?.model,
  };
}

export async function verifyImageLocally(input: {
  imageUri: string;
  kind: VerificationKind;
}): Promise<LocalVerificationPayload | null> {
  if (!isLocalVerifierEnabled()) return null;

  const engine = platformEngine();
  if (isExpoGoRuntime()) {
    const result = normalizeResult(
      {
        status: 'unsupported',
        confidence: 0,
        engine: 'fallback',
        reason: 'expo_go_runtime: Expo Go cannot load EasyStudyLocalVerifier; using the backend demo verification fallback.',
      },
      'fallback',
    );
    logVerifierResult('expo-go-runtime', result);
    return result;
  }

  if (Platform.OS !== 'android') {
    const result = normalizeResult(
      {
        status: 'unsupported',
        confidence: 0,
        engine: 'fallback',
        reason: `platform_unsupported: On-device verification is not implemented for ${Platform.OS} in this Android-only prototype.`,
      },
      'fallback',
    );
    logVerifierResult('platform-unsupported', result);
    return result;
  }

  if (!nativeVerifier?.verifyImage) {
    const result = normalizeResult(
      {
        status: 'unsupported',
        confidence: 0,
        engine: 'fallback',
        reason: 'native_module_missing: EasyStudyLocalVerifier.verifyImage is unavailable. Rebuild the Android development app with npm run android:native.',
      },
      'fallback',
    );
    logVerifierResult('native-module-missing', result);
    return result;
  }

  try {
    const result = normalizeResult(
      await nativeVerifier.verifyImage({
        imageUri: input.imageUri,
        kind: input.kind,
        prompt: buildPrompt(input.kind),
      }),
      engine,
    );
    logVerifierResult('native-result', result);
    return result;
  } catch (error) {
    const result = {
      status: 'unsupported',
      confidence: 0,
      engine,
      reason: error instanceof Error
        ? `native_exception: ${error.message}`
        : 'native_exception: On-device verifier threw a non-Error value.',
      checked_at: new Date().toISOString(),
    } satisfies LocalVerificationPayload;
    logVerifierResult('native-exception', result);
    return result;
  }
}

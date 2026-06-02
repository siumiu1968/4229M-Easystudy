import { requireOptionalNativeModule } from 'expo-modules-core';
import { Platform } from 'react-native';

import { LocalVerificationPayload } from '../types/easystudy';

declare const process: {
  env?: Record<string, string | undefined>;
};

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
  const status = value?.status === 'verified' || value?.status === 'needs_retake'
    ? value.status
    : 'unsupported';
  const rawConfidence = typeof value?.confidence === 'number' ? value.confidence : Number.NaN;
  const confidence = Math.max(0, Math.min(100, Number.isFinite(rawConfidence) ? rawConfidence : 0));
  const reason = typeof value?.reason === 'string' && value.reason.trim()
    ? value.reason.trim()
    : status === 'unsupported'
      ? 'On-device verifier is unavailable on this build.'
      : 'On-device verifier returned a result.';
  return {
    status,
    confidence,
    engine: value?.engine ?? fallbackEngine,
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
  if (Platform.OS !== 'android') {
    return normalizeResult(
      {
        status: 'unsupported',
        confidence: 0,
        engine: 'fallback',
        reason: 'On-device verification is only implemented for Android in this prototype.',
      },
      'fallback',
    );
  }

  if (!nativeVerifier?.verifyImage) {
    return normalizeResult(undefined, 'fallback');
  }

  try {
    return normalizeResult(
      await nativeVerifier.verifyImage({
        imageUri: input.imageUri,
        kind: input.kind,
        prompt: buildPrompt(input.kind),
      }),
      engine,
    );
  } catch (error) {
    return {
      status: 'unsupported',
      confidence: 0,
      engine,
      reason: error instanceof Error ? error.message : 'On-device verifier failed.',
      checked_at: new Date().toISOString(),
    };
  }
}

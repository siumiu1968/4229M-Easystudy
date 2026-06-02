# Android On-Device Verification Prototype

EasyStudy can now route seat-photo and student-card checks through an optional
Android on-device verifier before falling back to the existing backend demo
check.

## Safety Switches

- Default: off.
- Enable only in a development build with `EXPO_PUBLIC_LOCAL_VERIFIER=1`.
- If no native verifier is installed, the app returns `unsupported` and the
  backend keeps using the existing `photo_hint` demo verification.
- To roll back fully, switch back to `main` or set `EXPO_PUBLIC_LOCAL_VERIFIER=0`.

## React Native Contract

The JS bridge looks for a native module named `EasyStudyLocalVerifier`.

Input:

```ts
{
  imageUri: string;
  kind: 'seat' | 'student_card';
  prompt: string;
}
```

Output:

```ts
{
  status: 'verified' | 'needs_retake' | 'unsupported';
  confidence: number;
  engine: 'android-aicore' | 'fallback';
  reason: string;
  checked_at: string;
  model?: string;
}
```

## Platform Plan

- Android: implement `EasyStudyLocalVerifier` with ML Kit GenAI Prompt API /
  AICore when supported by the device.
- Android builds use `expo-build-properties` with `minSdkVersion` 26 because
  `com.google.mlkit:genai-prompt:1.0.0-beta2` declares Android API 26 as its
  minimum.
- iOS and web: return `unsupported` and use the existing backend demo fallback.
- Backend: accepts `local_verification` but still supports old requests.

The app should send only the verdict to the API, not the original image.

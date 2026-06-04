# Android On-Device Verification Prototype

EasyStudy can now route seat-photo and student-card checks through an optional
Android on-device verifier before falling back to the existing backend demo
check.

## Safety Switches

- Default: off.
- Enable only in a development build with `EXPO_PUBLIC_LOCAL_VERIFIER=1`.
- Expo Go cannot load this custom native module; when the flag is on in Expo Go,
  the app reports `unsupported` and keeps using backend demo verification.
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

In development builds, the JS bridge logs each attempted local verdict to Metro
with the `EasyStudyLocalVerifier` tag. The log intentionally includes only the
status, engine, confidence, reason, and model; it does not log the source image
URI.

## Platform Plan

- Android: implement `EasyStudyLocalVerifier` with ML Kit GenAI Prompt API /
  AICore when supported by the device.
- Android builds use `expo-build-properties` with `minSdkVersion` 26 because
  `com.google.mlkit:genai-prompt:1.0.0-beta2` declares Android API 26 as its
  minimum.
- iOS and web: return `unsupported` and use the existing backend demo fallback.
- Backend: accepts `local_verification` but still supports old requests.

The app should send only the verdict to the API, not the original image.

## Reason Codes

`reason` starts with a stable code so unsupported-device and real-device testing
can separate runtime problems without reading native logs.

| Code | Status | Meaning |
| --- | --- | --- |
| `platform_unsupported` | `unsupported` | The feature flag is on, but the app is running outside Android. |
| `expo_go_runtime` | `unsupported` | Expo Go is running; custom native modules are unavailable, so the app uses backend demo verification. |
| `native_module_missing` | `unsupported` | The Android development build does not contain `EasyStudyLocalVerifier.verifyImage`; rebuild with `npm run android:native`. |
| `native_exception` | `unsupported` | The bridge call threw before returning a verifier payload. |
| `react_context_unavailable` | `unsupported` | Expo did not provide a React context to the native module. |
| `aicore_status_check_failed` | `unsupported` | Checking ML Kit GenAI / AICore availability threw an exception. |
| `aicore_unavailable` | `unsupported` | ML Kit GenAI Prompt API is unavailable on this Android device. |
| `aicore_model_downloading` | `unsupported` | AICore reports that the model is still downloading. Retry later. |
| `aicore_model_download_failed` | `unsupported` | The module attempted download and ML Kit reported a failure. |
| `aicore_model_download_incomplete` | `unsupported` | Download finished without an available model. |
| `aicore_unexpected_status` | `unsupported` | ML Kit returned a status not handled by this prototype. |
| `image_uri_missing` | `needs_retake` | The app called the verifier without an image URI. |
| `image_uri_invalid` | `needs_retake` | Android could not interpret the image URI or path. |
| `image_uri_unsupported_scheme` | `needs_retake` | The image URI is not `file://`, `content://`, or a readable local path. |
| `image_decode_failed` | `needs_retake` | Android opened the URI but `BitmapFactory` could not decode an image. |
| `image_decode_exception` | `needs_retake` | Android threw while opening or decoding the image. |
| `model_generation_failed` | `unsupported` | AICore was available, but generation threw. |
| `model_empty_response` | `needs_retake` | AICore returned no text candidate. |
| `model_non_json_response` | `needs_retake` | The model returned text but no JSON verdict. |
| `model_malformed_json` | `needs_retake` | The model returned JSON-like text that could not be parsed. |
| `model_verified` | `verified` | The model returned a valid `verified` verdict. |
| `model_needs_retake` | `needs_retake` | The model returned a valid `needs_retake` verdict. |

## Manual Test Boundary

Emulator testing can prove that the app loads, the native module is packaged,
and unsupported paths are reported cleanly. It does not prove AICore model
quality or availability unless the Android image is running on a supported
device with the required ML Kit GenAI / AICore runtime.

For device closeout, capture the Metro log line and the stored
`local_verification.reason` for each of these cases:

- Unsupported Android device: expect `aicore_unavailable` or
  `aicore_status_check_failed`.
- Supported device before model is ready: expect `aicore_model_downloading`,
  `aicore_model_download_failed`, or `aicore_model_download_incomplete`.
- Bad local image input: expect an `image_*` reason.
- AICore returns but the prompt/JSON contract fails: expect `model_empty_response`,
  `model_non_json_response`, or `model_malformed_json`.
- Successful supported-device run: expect `model_verified` or
  `model_needs_retake`.

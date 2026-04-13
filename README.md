# expo-screen-capture manifest merge bug repro

Demonstrates that `expo-screen-capture`'s `maxSdkVersion="33"` on `READ_MEDIA_IMAGES` breaks `expo-media-library` photo access on Android 14+ (API 34+).

## Setup

```bash
npm install
npx expo prebuild --platform android
```

## Verify the bug in the merged manifest

After prebuild, inspect the merged manifest:

```bash
grep -n "READ_MEDIA_IMAGES" android/app/src/main/AndroidManifest.xml
```

You'll see `maxSdkVersion="33"` applied — this means the permission is absent on API 34+.

## Run on Android 14+ device/emulator

```bash
npx expo run:android
```

1. Tap **"Request Permission"** — the system dialog appears, grant full access
2. Tap **"Check Permission"** — observe `status=denied` or `access=none` on Android 14+
3. Tap **"Load Photos"** — observe `ERROR: ...` (SecurityException)

## Expected

After granting permission, photo access should work on all Android versions.

## Cause

`expo-screen-capture` declares in its `AndroidManifest.xml`:

```xml
<uses-permission android:name="android.permission.READ_MEDIA_IMAGES"
    android:minSdkVersion="33" android:maxSdkVersion="33"/>
```

The Android manifest merger applies the most restrictive `maxSdkVersion` when multiple libraries declare the same permission. This caps `READ_MEDIA_IMAGES` at API 33 for the entire app, breaking `expo-media-library` on API 34+.

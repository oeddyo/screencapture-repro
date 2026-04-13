# expo-screen-capture manifest merge bug repro

Demonstrates that `expo-screen-capture`'s `maxSdkVersion="33"` on `READ_MEDIA_IMAGES` breaks `expo-media-library` photo access on Android 14+ (API 34+).

## Setup

```bash
npm install
npx expo prebuild --platform android
```

## Verify the bug in the merged manifest

Build the Android project to trigger manifest merging:

```bash
cd android && ./gradlew :app:processDebugManifest && cd ..
```

Then inspect the final merged manifest:

```bash
grep -A1 "READ_MEDIA_IMAGES" android/app/build/intermediates/merged_manifests/debug/processDebugManifest/AndroidManifest.xml
```

Output:

```
        android:name="android.permission.READ_MEDIA_IMAGES"
        android:maxSdkVersion="33"
```

The `maxSdkVersion="33"` is injected by `expo-screen-capture`. You can confirm with the manifest merger blame log:

```bash
grep -A5 "READ_MEDIA_IMAGES" android/app/build/outputs/logs/manifest-merger-debug-report.txt
```

Output:

```
uses-permission#android.permission.READ_MEDIA_IMAGES
ADDED from .../android/app/src/main/AndroidManifest.xml:6:3-73
MERGED from [host.exp.exponent:expo.modules.screencapture:8.0.9] ...
	android:maxSdkVersion
		ADDED from [host.exp.exponent:expo.modules.screencapture:8.0.9] ...
```

The app manifest declares `READ_MEDIA_IMAGES` without a cap, but the merger adds `maxSdkVersion="33"` from the screen-capture library.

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

The Android manifest merger injects the `maxSdkVersion` attribute into the final merged manifest even though the app-level manifest has no such cap. This removes `READ_MEDIA_IMAGES` from the app on API 34+, breaking `expo-media-library`.

## Workaround

Add to your app-level `AndroidManifest.xml`:

```xml
<uses-permission android:name="android.permission.READ_MEDIA_IMAGES"
    tools:remove="android:maxSdkVersion"/>
```

## Environment

- `expo-screen-capture`: 8.0.9
- `expo-media-library`: 18.2.1
- Expo SDK: 54

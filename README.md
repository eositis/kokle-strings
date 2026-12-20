# Kokle String Picker

Kokle String Picker chooses D'Addario plain steel (`PL`) and nickel-wound steel (`NW`) guitar strings for a Latvian kokle. Enter the instrument, and the app estimates a full string table from the speaking lengths, the key, and a wood-safe tuning tension.

The same picker runs as a macOS app, an Android app, and a mobile web app for iPhone and iPad.

## What it calculates

- Notes follow the selected key. Typical kokles are in E, and the key can be changed.
- Tension uses the speaking length, pitch, and the published unit weight of the nearest catalog gauge:
  `T (lbf) = UW × (2 × L_in × F)² / 386.4`, with A4 = 440 Hz.
- Each estimated string stays near the target tension. The app picks the closest `PL` gauge and the closest `NW` gauge, then keeps the family nearer that target. If both are within 0.5 kg of the target, it keeps the lower tension.
- A length, gauge, or type you edit stays as you left it and is marked edited.
- Break tension is shown for plain strings from ASTM A228 minimum tensile strength. Wound break tension is left blank because D'Addario does not publish the core size.
- A new kokle can borrow estimates from a saved instrument with similar string lengths.
- **Shop list** prints or copies the `PL`/`NW` codes to take to the shop.

Saved macOS instruments live in one file:

`~/Library/Application Support/KokleStrings/kokles.json`

The mobile apps keep the same archive in local storage.

## macOS

Needs macOS 14 or later and the Swift toolchain.

Build the app:

```bash
cd KokleStrings
./scripts/make-app.sh
open KokleStrings.app
```

Build the installer, which places **Kokle String Picker** in `/Applications`:

```bash
cd KokleStrings
./scripts/make-installer.sh
```

The package is written to `KokleStrings/dist/KokleStringPicker.pkg`. It is unsigned, so macOS may ask you to approve it in System Settings.

Run the built-in checks with Command Line Tools:

```bash
cd KokleStrings
swift run KokleStringsCheck
```

`swift test` needs full Xcode, because Command Line Tools do not include XCTest.

## Android

The Android app is a WebView wrapper around the mobile picker. It targets API 34 and runs on Android 9 or later, including a Galaxy Note10+.

Needs JDK 17, Gradle, and the Android SDK with platform 34 and build-tools 34.0.0.

```bash
./android/build-apk.sh
```

The debug APK is written to `dist/KokleStringPicker-note10.apk`. Copy it to the phone and allow install from that source.

## iPhone and iPad

The mobile web app is the iPhone and iPad version. Serve it on the local network:

```bash
./mobile/serve.sh
```

Open the shown address in Safari, then use **Share → Add to Home Screen**.

A native Xcode wrapper is in `ios/`. Building it needs full Xcode:

```bash
./ios/build-ios.sh
```

Check the shared mobile engine with:

```bash
node mobile/check.js
```

## Project layout

- `KokleStrings/` — macOS SwiftUI app, tension engine, and installer scripts
- `mobile/` — shared web picker used by Android, iPhone, and iPad
- `android/` — Galaxy Note10+ / Android WebView project
- `ios/` — Xcode WKWebView project

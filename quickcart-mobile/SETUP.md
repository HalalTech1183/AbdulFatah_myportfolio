# QuickCart Android setup

## Required tools

- Node.js 24 or later (Capacitor 9 requirement)
- Android Studio 2026.1.4 or later
- Android SDK Platform 26 or later
- A physical Android device or an Android emulator

## Install and create the Android project

From this directory:

```powershell
npm install
npx cap add android
npx cap sync android
npx cap open android
```

The `android/` platform folder is generated locally by Capacitor and is not committed until its native project has been reviewed.

## Run on a device

Connect an Android device with USB debugging enabled, or start an emulator in Android Studio. Then run:

```powershell
npx cap run android
```

## Current status

The `www/` interface is an interactive visual preview using sample data. It is not connected to the backend, does not authenticate users, and must not be used for real sales or inventory updates yet. The next implementation phase connects the API, then replaces preview values with shared store data and SQLite-backed offline state.

Capacitor 9 requires Node 24 and Android Studio 2026.1.4 or newer. Check the official Capacitor setup documentation before installing: https://capacitorjs.com/docs/getting-started/environment-setup

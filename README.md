# The Pass by Gerzsi: Android and iOS apps

A Capacitor project that wraps the web app in `www/` as native Android and iOS apps.
App id: `com.gerzsi.thepass`.

## Build in the cloud (no computer setup)
Put this folder in a GitHub repository. The workflow in `.github/workflows/build-apps.yml` then builds:
- **Android**: a debug `.apk` that installs on any Android phone (Actions tab, open the run, download `the-pass-android-debug-apk`).
- **iOS**: an unsigned simulator build, which proves the iPhone project compiles.

## What the stores need
- **Google Play**: a Play Console account (one-time fee), a signed release bundle (`./gradlew bundleRelease` with an upload key), store listing and privacy policy.
- **App Store**: an Apple Developer Program membership (yearly fee), a Mac or a cloud Mac build with signing certificates, store listing and privacy policy.

## Update the app content
Replace the files in `www/` with a new build of the web app, then run `npx cap sync`.

Native HTTP is enabled (`CapacitorHttp`), so the recipe import reads recipe pages directly inside the apps.

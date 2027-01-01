# School ERP — Android app

A thin native shell (Java, no extra libraries) around the live web app
(`https://school-erp-frontend-lvyo.onrender.com`): WebView with cookies and storage, a progress bar,
an offline page with "retry", back button history, external links (tel:, mailto:, other sites) opened
outside the app. It adds `SchoolERPApp/<version>` to the user agent so the site can hide its
"Download for Android" button inside the app.

The APK served on the home page is `../public/downloads/school-erp.apk` (details in `../src/lib/android.ts`).

## Build a new version

Needs JDK 17+ and the Android SDK (platform 35, build-tools 35). Bump `versionCode`/`versionName` in
`app/build.gradle`, then:

```bash
echo "sdk.dir=$ANDROID_HOME" > local.properties
ANDROID_KEYSTORE=/path/to/schoolerp.jks ANDROID_KEYSTORE_PASSWORD='…' ./gradlew assembleRelease
cp app/build/outputs/apk/release/app-release.apk ../public/downloads/school-erp.apk
```

Update size, version and SHA-256 in `../src/lib/android.ts`. **Always sign with the same keystore**
(alias `schoolerp`): phones only accept an update signed with the key of the installed app.
The keystore is never committed (see `.gitignore`).

## Build on GitHub instead (recommended)

`.github/workflows/android-apk.yml` builds and signs the APK on GitHub — no Android SDK on your computer.
One-time setup: GitHub → repository **Settings → Secrets and variables → Actions → New repository secret**:

- `ANDROID_KEYSTORE_BASE64`: the keystore as base64 (`base64 -w0 schoolerp.jks` on Linux,
  `base64 -i schoolerp.jks` on macOS, or `[Convert]::ToBase64String([IO.File]::ReadAllBytes("schoolerp.jks"))` in PowerShell)
- `ANDROID_KEYSTORE_PASSWORD`: the keystore password

Then **Actions → Android APK → Run workflow** (optionally with a new versionName / versionCode) and download the
`school-erp-apk` artifact; copy it to `public/downloads/school-erp.apk` and update `src/lib/android.ts`.
GitHub secrets cannot be read back, so keep your own copy of the keystore too.

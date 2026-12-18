# MiBibliotecaApp

An Android application built with Kotlin and Jetpack Compose for organizing personal sections and items (links, notes, images, PDFs, and ZIP archives), with local persistence, cloud synchronization, and Google Drive backup.

## Features

- **Section & Item Management**: Create, rename, reorder, search, filter, and delete sections and items.
- **Built-in Document Viewer**: View text files, images, PDFs (rendered via `PdfRenderer`), and inspect or extract entries from `.zip` / `.cbz` / `.epub` archives.
- **Offline-First Sync**: Stores data locally using Room and synchronizes with a remote REST API.
- **Google Sign-In & Google Drive Upload**: Authenticate using Jetpack Credential Manager and upload local documents directly to Google Drive (`drive.file` scope) via Google Identity Services.

## Tech Stack

- **Language**: Kotlin 2.0.21 (JVM 11)
- **UI**: Jetpack Compose + Material Design 3
- **Local Database**: Room + KSP
- **Networking**: Retrofit, OkHttp, Kotlinx Serialization
- **Images**: Coil
- **Authentication & Drive**: Jetpack Credential Manager (`credentials`, `googleid`) & Google Play Services Auth (`Identity.getAuthorizationClient`)

## Setup & Build

### 1. Google Cloud Configuration
1. Enable the **Google Drive API** in your Google Cloud project.
2. Create an **Android OAuth 2.0 Client ID** matching `com.example.mibibliotecaapp` and your keystore SHA-1 (`./gradlew signingReport`).
3. Ensure the **Web OAuth 2.0 Client ID** belongs to the same Google Cloud project and is configured in `MainActivity.kt`.
4. Add the `https://www.googleapis.com/auth/drive.file` scope and test users in the **OAuth Consent Screen**.

### 2. Build Signed Release APK

    ./gradlew assembleRelease -x lintVitalAnalyzeRelease -x lintVitalRelease

Output APK: `app/build/outputs/apk/release/app-release.apk`

### 3. Install via ADB

    adb install -r app/build/outputs/apk/release/app-release.apk

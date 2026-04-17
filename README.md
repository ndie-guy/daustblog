# DaustBlog 📝

A React Native blog app built with **Expo Router** featuring deep linking, theme switching, and a clean UI.

---

## ✨ Features

- **BlogList** — Fetches and displays the first 7 posts from JSONPlaceholder
- **BlogDetail** — Full post view with comments and share functionality
- **Deep Linking** — Open any post directly via `daustblog://details/{id}`
- **Theme Switcher** — Toggle between light 🌙 and dark ☀️ mode from the header

---

## 📁 Project Structure

```
daustblog/
├── app/
│   ├── _layout.tsx          # Root layout with ThemeProvider
│   ├── index.tsx            # BlogList screen
│   └── details/
│       └── [id].tsx         # BlogDetail dynamic screen
├── hooks/
│   └── useTheme.tsx         # Theme context + toggle logic
├── assets/                  # App icons & splash screen
├── app.json                 # Expo config (scheme, deep links)
└── eas.json                 # EAS build config
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- Expo CLI: `npm install -g expo-cli`
- EAS CLI (for builds): `npm install -g eas-cli`

### Install & Run

```bash
git clone https://github.com/YOUR_USERNAME/daustblog.git
cd daustblog
npm install
npx expo start
```

Scan the QR code with **Expo Go** on your phone.

---

## 🔗 Deep Linking

The app uses the custom scheme `daustblog://`.

**Test a deep link:**

```bash
# Android (via adb)
adb shell am start \
  -W -a android.intent.action.VIEW \
  -d "daustblog://details/5" \
  com.daustblog.app

# iOS Simulator
xcrun simctl openurl booted "daustblog://details/5"
```

This will open the app directly to **Post #5**.

---

## 📦 Building the APK

### 1. Login to Expo / EAS
```bash
eas login
eas build:configure
```

### 2. Build Preview APK (direct download, no store)
```bash
eas build --platform android --profile preview
```

### 3. Build Production APK
```bash
eas build --platform android --profile production
```

EAS will provide a download link when the build is complete (~5–10 min).

---

## 📤 Push to GitHub

```bash
git init
git add .
git commit -m "feat: initial DaustBlog app"
git remote add origin https://github.com/YOUR_USERNAME/daustblog.git
git push -u origin main
```

---

## 🎨 Theme Switcher

Tap the 🌙/☀️ button in the top-right of the `BlogList` header to toggle between:
- **Light mode** — clean white/grey palette
- **Dark mode** — deep black/dark grey palette

The theme is managed globally via React Context (`hooks/useTheme.tsx`) and persists during the session.

---

## 🛠 Tech Stack

| Tool | Purpose |
|------|---------|
| Expo ~52 | React Native framework |
| Expo Router ~4 | File-based navigation |
| TypeScript | Type safety |
| JSONPlaceholder | Mock blog API |
| EAS Build | APK/IPA cloud builds |

---

## 📸 Screens

| BlogList | BlogDetail |
|----------|-----------|
| Header with theme toggle | Back button + share |
| 7 post cards | Full post content |
| Post number badge | Deep link display |
| Read time estimate | 3 comments preview |

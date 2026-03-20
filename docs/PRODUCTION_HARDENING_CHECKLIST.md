# Vinie Production Hardening Checklist

This checklist is the path from pilot-ready to app-store-ready.

## 1) Environment + Secrets

- Copy `.env.example` to `.env` and fill all `EXPO_PUBLIC_FIREBASE_*` values.
- Verify app starts only with real values (the app now fails fast if Firebase vars are missing).
- Keep `.env` out of source control (already covered in `.gitignore`).

## 2) Firebase Project Setup

- Create production Firebase project.
- Enable:
  - Authentication (Email/Password)
  - Firestore Database (Native mode)
- Deploy Firestore rules:

```bash
firebase deploy --only firestore:rules
```

- Deploy Firestore indexes:

```bash
firebase deploy --only firestore:indexes
```

- Confirm required collections exist after first usage:
  - `dealerships`
  - `users`
  - `memberships`
  - `invites`

## 3) Release Build Configuration

- Ensure `eas.json` profiles are in place (`development`, `preview`, `production`).
- Login and configure EAS credentials:

```bash
eas login
eas build:configure
```

- Create internal test builds:

```bash
eas build --platform ios --profile preview
eas build --platform android --profile preview
```

## 4) Store-Required Product Policies

- Host and link:
  - Privacy Policy
  - Terms of Service
  - Support URL
- Implement in-app account deletion request flow (required by Apple for account-based apps).

## 5) App Metadata + Compliance

- iOS App Store Connect:
  - App description, keywords, support URL, privacy URL
  - Screenshots for required device sizes
  - Age rating questionnaire
- Google Play Console:
  - Store listing, screenshots, feature graphic
  - Data safety form
  - Content rating questionnaire

## 6) Quality Gates Before Submission

- Test matrix on physical devices:
  - iPhone (current iOS)
  - Android (at least one Pixel + one Samsung)
- Verify critical flows:
  - Signup/login
  - Invite and join by code
  - Deactivate/reactivate
  - Subscription access gating
  - VIN scan + manual VIN lookup
- Crash monitoring:
  - Add Sentry or Crashlytics before broad release.

## 7) Submission Commands (when ready)

```bash
eas build --platform ios --profile production
eas submit --platform ios --profile production

eas build --platform android --profile production
eas submit --platform android --profile production
```

## 8) Recommended Order of Operations

1. Complete Firebase production setup
2. Complete policy/legal pages
3. Ship preview builds to internal testers
4. Fix all critical issues from pilot feedback
5. Build + submit production binaries

# Vinie Release-Day Runbook (iOS + Android)

Use this on launch day to execute safely and consistently.

## 0) Owners + Roles (fill before launch)

- Release captain:
- iOS owner:
- Android owner:
- Backend/Firebase owner:
- Support owner:

## 1) Pre-Launch Go/No-Go (T-24h)

All must be **PASS** before proceeding:

- [ ] `.env` is configured with production Firebase values.
- [ ] Firestore rules deployed from `firestore.rules`.
- [ ] Firestore indexes deployed from `firestore.indexes.json`.
- [ ] Privacy policy URL is live.
- [ ] Terms URL is live.
- [ ] Support email/page is live and monitored.
- [ ] Demo/test account works for store review.
- [ ] iOS and Android preview builds tested on physical devices.
- [ ] Critical flows pass: login/signup, invite/join, deactivate/reactivate, VIN scan/manual lookup, support form, account deletion.

If any item fails, stop and fix before release.

## 2) Version + Build Prep (T-12h)

### 2.1 Confirm app version

- In `app.json`, confirm `expo.version` is correct release version.

### 2.2 Install/update tools

```bash
npm install
npx tsc --noEmit
```

### 2.3 Login + verify EAS

```bash
eas login
eas whoami
```

## 3) Firebase Deployment (T-6h)

```bash
firebase deploy --only firestore:rules
firebase deploy --only firestore:indexes
```

Post-deploy checks:

- [ ] Admin can create invite
- [ ] Salesperson can accept invite and login
- [ ] Deactivation blocks access

## 4) Production Build Commands (T-4h)

### 4.1 iOS production build

```bash
eas build --platform ios --profile production
```

### 4.2 Android production build

```bash
eas build --platform android --profile production
```

Record build links:

- iOS build URL:
- Android build URL:

## 5) Store Submission (T-2h)

### 5.1 App Store Connect

- Ensure listing fields are complete using `docs/STORE_LISTING_TEMPLATE.md`.
- Confirm screenshots and app privacy details are uploaded.

Submit:

```bash
eas submit --platform ios --profile production
```

### 5.2 Google Play Console

- Ensure store listing/data safety/content rating are complete.
- Upload screenshots and feature graphic.

Submit:

```bash
eas submit --platform android --profile production
```

Record submission IDs:

- iOS submission:
- Android submission:

## 6) Post-Submission Monitoring (T+0 to T+24h)

Every 2–4 hours check:

- [ ] Store processing/review status
- [ ] Support inbox for user issues
- [ ] Firebase Auth error rates
- [ ] Firestore permission-denied spikes
- [ ] App crash reports (if Sentry/Crashlytics enabled)

If critical issue appears, pause rollout and execute rollback/hotfix section.

## 7) Rollback / Hotfix Procedure

### 7.1 Server-side emergency controls (fastest)

- Set affected dealership to `past_due` or disable memberships in Firestore as temporary mitigation.
- If needed, temporarily disable new invites while investigating.

### 7.2 App hotfix release

1. Patch issue
2. Re-run checks:

```bash
npx tsc --noEmit
```

3. Build + submit again:

```bash
eas build --platform ios --profile production
eas submit --platform ios --profile production

eas build --platform android --profile production
eas submit --platform android --profile production
```

4. Update support status message with ETA.

## 8) Launch Comms Checklist

- [ ] Internal launch message sent (team + stakeholders)
- [ ] Pilot dealerships notified with onboarding steps
- [ ] Support contact and response SLA shared
- [ ] Known limitations documented

## 9) Day-1 Success Metrics

Track in first 24 hours:

- Number of successful dealership logins
- Number of invited users activated
- VIN scans completed
- Support tickets by category
- Crash-free sessions

## 10) Launch Day Sign-Off

- Release captain sign-off:
- iOS owner sign-off:
- Android owner sign-off:
- Backend owner sign-off:
- Support owner sign-off:

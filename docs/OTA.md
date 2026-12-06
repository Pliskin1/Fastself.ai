# OTA updates (EAS Update, D-31, T38)

An OTA update sends new JavaScript and assets to installed builds without a store release.

| | |
|---|---|
| Project | `@pliskin1s-team/fastselfai` |
| Channels | `preview` (test builds), `production` (store builds), set per profile in `apps/mobile/eas.json` |
| Runtime version | `appVersion`: an update reaches only builds with the same `version` (now 1.1.0) |
| Gets nothing | iOS 1.0.0 (no `expo-updates`), local `pnpm ios` / `pnpm android` and local Xcode builds (no channel) |

## 1. What may never go OTA
- Any native change: a native library, a permission, a config plugin, an SDK upgrade, native keys in `app.config.ts`
  (icon, splash, entitlements, `infoPlist`). Raise `version` and make a new build.
- A change of the app's purpose, or a feature that store review has not seen the nature of.
- JavaScript that needs a function or migration which is not deployed yet. Deploy first, publish second.

If in doubt, build.

## 2. Before every publish
`eas update` bundles the files on your disk, committed or not. Publish only from a clean, current `main` with green CI.

```
git switch main && git pull && git status      # must say clean
pnpm install
cd apps/mobile
```

All commands below run from `apps/mobile`. You need `npx eas-cli@latest login` and publish rights on the project.

## 3. Publish
Test builds:
```
npx eas-cli@latest update --channel preview --environment preview --message "what changed"
```

Store builds, only after the same commit was checked on `preview`:
```
npx eas-cli@latest env:list --environment production      # both EXPO_PUBLIC_SUPABASE_* must be there
npx eas-cli@latest update --channel production --environment production --message "what changed"
```

**Never republish a `preview` update into `production`.** `EXPO_PUBLIC_*` values are written into the bundle when it
is built, and a republish reuses that bundle, so store users would talk to the dev database. Publish the commit again
with `--environment production`.

For a risky change, release in steps:
```
npx eas-cli@latest update --channel production --environment production --rollout-percentage 10 --message "..."
npx eas-cli@latest update:edit                          # pick the update, raise the percentage up to 100
npx eas-cli@latest update:revert-update-rollout         # or undo the rollout
```
Only one rollout can run at a time per branch, platform and runtime version.

## 4. Check on a phone
1. Open the app with a network connection and wait about 15 seconds (it downloads in the background).
2. Close it completely and open it again. Repeat once if needed.
3. Profil, bottom: the footer shows the first 8 characters of the update id, or "ugrađeno u aplikaciju".

The publish output prints an "iOS update ID" and an "Android update ID". Compare with the one for your platform.

## 5. Roll back
List what was published and find the group id:
```
npx eas-cli@latest update:list --branch preview
```

**To an earlier update** (the usual case):
```
npx eas-cli@latest update:republish --group <good-group-id> --message "why"
```
This creates a new update with the old content, so the footer shows a **new** id, not the old one.

**To the bundle inside the build** (when no published update is good):
```
npx eas-cli@latest update:roll-back-to-embedded --channel preview --runtime-version 1.1.0 --message "why"
```
The embedded bundle is as old as the build. It loses every fix published since, so publish a fixed update soon after.

`npx eas-cli@latest update:rollback` does either of the two through questions in the terminal.

For `production`, change the channel name. A republish stays inside its own channel.

## 6. Drill, 3 December 2026
Channel `preview`, runtime 1.1.0, commit `2f8fda2`, published for iOS and Android, checked on iPhone.

| Step | Time to publish | iOS footer after restart |
|---|---|---|
| Second update on top of the first | 41 s | `01a23c1f` |
| Back to the first update (`update:republish`) | 4 s | `01a23c20` |
| Back to the built-in bundle (`update:roll-back-to-embedded`) | 5 s | "ugrađeno u aplikaciju" |
| Latest `main` published again | 32 s | `01a23c24` |

- A rollback takes seconds to publish. A phone gets it only after it is opened online and restarted, so users who do
  not open the app keep the old version until they do.
- The built-in bundle of the test build did not have that day's asistent fix, so rolling back to it brought the bug back.
- Android: not yet checked (A).

## 7. First production update, 5 December 2026
Commit `3a82679`, runtime 1.1.0, iOS and Android; the app code is the same as in the store builds (`25d3aaf`).
It was published with `--environment production` and took 40 s. `env:list` showed all four `EXPO_PUBLIC_*` variables.

| Platform | Update id starts with | Checked |
|---|---|---|
| iOS (TestFlight 1.1.0 (2)) | `01a24682` | footer shows it (D) |
| Android (Play internal 1.1.0 (4)) | `01a24682` | footer shows it (A) |

Who gets it: every build on the `production` channel, which includes TestFlight and Play testing tracks, not only the
public store versions.

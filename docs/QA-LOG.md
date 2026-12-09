# QA log

One block per bug. Severity: **S1** crash, data loss, wrong fasting rule or time, an allergen shown as allowed, a
review blocker. **S2** wrong behaviour with a workaround. **S3** visual or text.
S1 blocks the release. S2 is fixed or written up in the review notes. S3 is fixed if there is time.

## Template
```
### QA-NNN  S1|S2|S3  short title
- Build: 1.0.0 (N), TestFlight / dev build / Simulator
- Device: iPhone model, iOS version, text size, Reduce Motion on/off, language
- Steps:
  1.
  2.
- Expected:
- Actual:
- Evidence: screenshot or screen recording path
- Area: core | ui | db | sync | auth | ai | notif | store
- Status: open | fixing (branch) | fixed in build N | won't fix (why)
```

## Device matrix results (fill in on Fri, TESTING §8)
| check | iPhone (iOS 26.5) | Simulator 17 Pro Max | Android smoke (Galaxy S25 SM-S931B, Android 17) |
|---|---|---|---|
| fresh install, onboarding, guest | TestFlight 1.1.0 (2): ok (5 Dec) | | |
| Danas on a fast day, a Ramadan day (dev clock), a free day | ok on today, a fast day; Ramadan and free day not checked (TestFlight has no dev clock) | | |
| Kalendar month swipe, selected day, report | ok | | |
| Plan 7/30, meal plan, shopping list | 7/30 ok; meal plan and shopping list are switched off in this build (`flags.mealPlan`) | | |
| Tajmer start, kill app, notification at goal, stop | 12:12 started Sat 5 Dec ~20:05, app swiped away, phone restarted; "Post je završen" arrived on its own on Sun 6 Dec morning, without opening the app at 08:08 (due ~08:05) | | Play 1.1.0 (4): 12:12 started 20:32, app swiped away, phone restarted 20:33; "Post je završen" due 08:32 arrived only when the app was opened at 11:31 (QA-001); stop at 11:47 shows "Post je završen: 15 h 15 min." |
| Šta da jedem: ours, AI with consent, AI offline fallback | ok: ours, AI, offline fallback | | |
| Apple sign in (iOS), email OTP, sync iPhone ↔ Android | Apple with Hide My Email ok (4 Dec), email ok; sync iPhone ↔ Android not checked | | |
| Export JSON, delete account, Apple revoke confirmed | export and account delete ok; Apple revoke ok (4 Dec) | | |
| Notifications: evening, sehur, iftar, IF end | evening reminder arrived Sat ~20:00 on time and opened the app; IF end arrived after a restart (see Tajmer row); sehur, iftar not seen | | window close 19:30 on time with the app swiped away; after a restart window open 08:00 arrived 08:12 without opening the app; IF end late (QA-001); evening, sehur, iftar not seen in this run |
| Largest Dynamic Type, VoiceOver pass, Reduce Motion | ok: largest text, VoiceOver, Reduce Motion | | |
| Airplane mode: everything except AI, sync, auth | ok | | |
| Dark sky at night, dusk, day (dev clock) | not checked (TestFlight has no dev clock) | | |

## Bugs

### QA-001  S2  IF end notification held back after a phone restart until the app is opened (Android only)
- Build: 1.1.0 (4), Play internal testing, prod backend
- Device: Galaxy S25 (SM-S931B), Android 17, battery setting for fastself "Optimized" (default)
- Steps:
  1. Tajmer, 12:12, Započni post at 20:32 (4 Dec); Podsjetnik shows 08:32.
  2. Swipe the app out of recents, restart the phone (20:33), do not open the app.
- Expected: "Post je završen" around 08:32 (a few minutes late is fine, PLATFORMS §4: no exact alarms).
- Actual: the plan reminder "Prozor za jelo je otvoren" (due 08:00) arrived 08:12 on its own; "Post je završen"
  arrived at 11:31, the moment the app was opened, 3 h late.
- Evidence: Android notification history, Tajmer screenshot (4–5 Dec, on A's phone)
- iOS: not affected. On the iPhone (iOS 26.5) the same steps gave "Post je završen" at 08:08 without opening the app (D, 6 Dec).
- Area: notif
- Status: open. Workaround: open the app once after a restart, or set fastself's battery to "Unrestricted". A fix with
  exact alarms (`SCHEDULE_EXACT_ALARM`) changes PLATFORMS §4 and the Play permission declaration: decide with D and
  the mentors first.

### QA-002  S2  Keyboard covers the code field and Dodaj on Porodica (Android)
- Build: dev build from main `40c124a` (`expo run:android`)
- Device: Android emulator (sdk_gphone64_x86_64), Android 17 (API 37), 1080×2400, default text size, Gboard
- Steps:
  1. Profil, Porodica, scroll until "Dodaj člana" is in the lower half of the screen.
  2. Tap "Kod ili link" and paste or type a code.
- Expected: the screen moves up so the field and Dodaj stay above the keyboard.
- Actual: the screen does not move. The keyboard covers the field and Dodaj, so the pasted code cannot be seen, and a
  tap where Dodaj was lands on the keyboard and adds letters to the code.
- Likely cause: `KeyboardScreen` gives `KeyboardAvoidingView` no `behavior` on Android and relies on the window
  resizing, which did not happen here. Other screens on `KeyboardScreen` may do the same; not checked.
- Evidence: emulator screenshots, 9 Dec (A)
- Area: ui
- Status: open. Workaround: close the keyboard with Back, then tap Dodaj.

### QA-003  S3  Screen text shows through the toast (Android)
- Build, device: as QA-002
- Steps:
  1. Porodica, add a code for a member who is already in the list.
- Expected: the toast "Kod za Mama već postoji. Zamijenili smo ga novim." reads cleanly.
- Actual: the toast's fill is translucent, so the card text under it ("Kod je snimak ovih podešavanja…") shows through
  and mixes with the toast text (screenshot 0.7 s after the tap, after the fade-in).
- Evidence: emulator screenshot, 9 Dec (A)
- Area: ui (`Toast` on `GlassCard`, Android fallback)
- Status: open

### QA-004  S3  Hijri month name breaks inside the word on Danas (Android)
- Build, device: as QA-002
- Steps:
  1. Danas on 9 Dec 2026 (30. džumadel-uhra).
- Expected: the month name on one line, or a break at the hyphen.
- Actual: "džumadel-uhr" on one line and "a" alone on the next, in the Hijri circle under the dial.
- iOS: not checked.
- Evidence: emulator screenshot, 9 Dec (A)
- Area: ui
- Status: open

### QA-005  S3  Lejletul-kadr ring on the Ramadan card is one day after the date it names
- Build, device: as QA-002
- Steps:
  1. Ramadan on, `fastself://dev?date=2027-03-08&tab=danas`, scroll to the Ramadan card.
- Expected: the ring marks the same day as the line under it, the evening of day 26 (DOMAIN.md, core `qadr` = start + 25).
- Actual: the line says "Lejletul-kadr: Petak, 5. mart" (day 26), the ring is on the 27th dot (6 Mar).
- Cause: `SituationCards.tsx` sets the ring with a fixed `i === 26` instead of comparing the dot's day with `ram.qadr`.
- Evidence: emulator screenshot, 9 Dec (A)
- Area: ui
- Status: open

# App Store Connect metadata (paste as is; limits checked)

Paste each field into App Store Connect. The App Review contact and the demo password are typed there, not kept in git.
Version 1.1.0 adds Sign in with Apple and Google (T37) and AI meal suggestions (T29).

## English (U.S.), primary
- **Name** (30): `fastself.ai`
- **Subtitle** (30): `Orthodox, Ramadan & IF times` (28)
- **Promotional text** (170): `Orthodox fasting, Ramadan and intermittent fasting on one dial. What you can eat today, when the fast starts and ends. No account needed, no ads.`
- **Keywords** (100): `post,ramazan,ramadan,iftar,sehur,vaktija,pravoslavni,kalendar,isprekidani,fasting,prayer,slava,IF` (97)
- **Description** (4000):
```
fastself.ai shows the rules and times of your fast for every day, in Montenegrin.

ORTHODOX FASTING
Wednesdays, Fridays and the four great fasts by the Julian calendar. Every day shows its level (water, oil, fish,
no meat) and why. Set the strictest level you keep and your patron saint day (slava).

RAMADAN AND VOLUNTARY FASTS
Fajr and maghrib for your city in Montenegro, a sehur reminder and an iftar countdown. Voluntary fasts: Mondays and
Thursdays, the white days, Arafat, Ashura and six days of Shawwal. Adjust the method, minutes and the start of Ramadan.

INTERMITTENT FASTING
12:12, 14:10 or 16:8 with a timer that keeps running when the app is closed. It works together with a religious fast:
the fast decides what you eat, the window decides when.

WHAT YOU CAN EAT TODAY
Every day lists what is allowed and what is not, by your fast and your own allergy list, with the reason.

MEAL IDEAS
Recipes that fit today's fast from our own list, also offline. If you allow it, AI suggestions too: the app sends only
the foods you may not eat that day, the meal and the ingredients you pick, and checks every suggestion against your
fast and allergies before you see it.

PRIVATE BY DEFAULT
Works without an account. Your data stays on your phone. An optional account (email, Google, or Sign in with Apple
on iPhone) syncs between your devices, on servers in the EU, and you can delete it in the app at any time.

fastself.ai is not a medical app. If you have a health condition, talk to your doctor before fasting.
```
- **What's New**: `Sign in with Apple or Google. Meal ideas for today's fast, with optional AI suggestions checked against your fast and allergies.`
- **Support URL**: `https://pliskin1.github.io/fastself-site/support`
- **Privacy Policy URL**: `https://pliskin1.github.io/fastself-site/privacy`
- **Copyright**: `2026 fastself.ai`

## Croatian localisation (closest to Montenegrin; D-24)
- **Subtitle**: `Pravila i vremena posta` (23)
- **Promotional text**: `Pravoslavni post, Ramazan i isprekidani post na jednom satu. Šta se danas jede, kad počinje i kad se završava post, bez naloga i bez reklama.` (141)
- **Keywords**: same as English.
- **Description**:
```
fastself.ai za svaki dan pokazuje pravila i vremena tvog posta.

PRAVOSLAVNI POST
Srijede, petci i četiri velika posta po julijanskom kalendaru. Svaki dan ima svoju mjeru (voda, ulje, riba, bez mesa)
i objašnjenje zašto. Izaberi najstrožu mjeru koju držiš i svoju krsnu slavu.

RAMAZAN I DOBROVOLJNI POSTOVI
Zora i akšam za tvoj grad, podsjetnik za sehur i odbrojavanje do iftara. Dobrovoljni postovi: ponedjeljak i četvrtak,
bijeli dani, Arefat, Ašura i šest dana ševvala. Podesi metodu, minute i početak Ramazana.

ISPREKIDANI POST
12:12, 14:10 ili 16:8, sa tajmerom koji radi i kad je aplikacija zatvorena. Ide uz vjerski post: post određuje šta
jedeš, prozor određuje kada.

ŠTA SE DANAS JEDE
Svaki dan pokazuje šta može, a šta ne, po tvom postu i tvojim alergijama, uz objašnjenje zašto.

IDEJE ZA JELO
Recepti iz naše liste koji odgovaraju današnjem postu, i bez interneta. Ako dozvoliš, i AI prijedlozi: aplikacija
šalje samo namirnice koje danas ne smiješ, obrok i sastojke koje izabereš, a svaki prijedlog provjerava prema tvom
postu i alergijama prije nego što ga vidiš.

PRIVATNOST
Radi bez naloga. Podaci ostaju na telefonu. Nalog je opcion (email, Google ili, na iPhoneu, prijava uz Apple),
sinhronizuje uređaje preko servera u EU i brišeš ga u aplikaciji kad hoćeš.

fastself.ai nije medicinska aplikacija. Ako imaš zdravstveno stanje, posavjetuj se sa ljekarom prije posta.
```
- **What's New**: `Prijava uz Apple ili Google. Ideje za jelo za današnji post, uz AI prijedloge po želji, provjerene prema tvom postu i alergijama.`

## App information
- Version: `1.1.0` (must match `version` in `apps/mobile/app.config.ts`).
- Category: Lifestyle (primary), Health & Fitness (secondary).
- Age rating: answer the questionnaire honestly. Health or wellness topics: yes. Medical or treatment information: none.
  No violence, no user-generated content. Accept the rating that comes out.
- Content rights: no third-party content.
- App Review contact: D enters his own name, phone and email in App Store Connect (not kept in git).
- Sign-in required: yes. Username `review@fastself.ai`; A types the password into App Store Connect (it is not kept in
  git). The app also works as a guest, but sync and account deletion need the login.

## Review notes (paste into App Review Information → Notes)
```
fastself.ai shows daily fasting rules and times for Orthodox fasting, Ramadan and intermittent fasting.
"fastself.ai" is the brand and domain name.

First launch: tap "Počni", pick any practice under "Šta pratiš?", then tap "Nastavi" on each step ("Razumijem,
nastavi" on the safety step). On the last step tap "Nastavi bez naloga" to use the app as a guest.
No login is required: all features work as a guest. An account is optional and only syncs practices, allergies and
fasting history between devices.

Sign in: Profil → Prijavi se ili napravi nalog. Options: Sign in with Apple, Google ("Nastavi uz Google"), or email
and password under "ili emailom". On iPhone, Sign in with Apple is always shown together with Google (guideline 4.8).
Demo account: review@fastself.ai, password in the sign-in fields above (email and password, mode "Prijava").
To delete an account: Profil → Obriši nalog (on the account card and in the Privatnost group). This deletes the
account and all server data immediately; for an account made with Sign in with Apple it also revokes the Apple token.
To test deletion, please create a new account (it takes a few seconds and needs no email confirmation), so that the
demo account stays available.

AI meal suggestions (optional): Danas → Šta da jedem → AI prijedlog. Before the first request the app asks for
consent ("Dozvoli") and lists exactly what is sent. Our server sends Cloudflare Workers AI only the food categories
forbidden that day, the user's own avoid words, the meal, the chosen ingredients and the language: no name, email,
account id, religion, location or health answers. Every AI recipe is validated against the day's fasting rule and the
user's allergies on the server and on the device; recipes that fail are not shown. Turn AI off: Profil → AI prijedlozi
jela. Without consent, the built-in recipes ("Naši recepti") work offline.

Terms of use: Profil → Uslovi korišćenja. Privacy policy: Profil → Politika privatnosti.
Rating: Profil → Ocijeni aplikaciju (anonymous feedback to the team, not an App Store rating).
Location is asked once, on a button tap, to pick the nearest city for prayer times. Coordinates are not stored or sent.
The app is not a medical app and contains no health claims. Interface language: Montenegrin.
```
If "Confirm email" is turned on in fastself-prod, change "needs no email confirmation" above before submitting.

## App Privacy and Play Data safety for 1.1.0 (enter by hand)
Both forms must match `docs/legal/privacy.md` of 10 Dec 2026. Changes against 1.0 are marked **new**.
The policy of 10 Dec adds points 8 and 9 (T46 fasting data from our server, T45 family code). Neither changes the
answers below: the download request holds no user data, and the family code goes from person to person through an
app the user picks and never reaches our server, so nothing new is collected.

App Store Connect → App Privacy:
| Data type | Collected | Linked to user | Tracking | Purpose |
|---|---|---|---|---|
| Contact Info: Email Address | yes (every sign-in method) | yes | no | App Functionality |
| Contact Info: Name | **new**: yes (Google sends it with every Google sign-in; stored, never used) | yes | no | App Functionality |
| Identifiers: User ID | yes (account) | yes | no | App Functionality |
| Identifiers: Device ID | **new**: yes (one-way hash of the install id for the daily AI limit, kept 30 days; random Expo update id) | no | no | App Functionality |
| Health & Fitness: Health (allergies), Fitness (fasting history) | yes, only with sync consent | yes | no | App Functionality |
| Sensitive Info (religious practice) | yes, only with sync consent | yes | no | App Functionality |
| User Content: Other User Content | yes: error reports and ratings; **new**: AI requests (forbidden food categories, avoid words, chosen ingredients), only with AI consent | no | no | App Functionality |
| Location: Coarse Location | yes, only with sync consent (the chosen city; GPS coordinates are never sent) | yes | no | App Functionality |
| Diagnostics | no | | | |
The Google profile picture is stored only as a web address with the account. If App Store Connect's definitions are
read to cover it, declare Photos or Videos, linked, App Functionality. No tracking, no ATT prompt.

Play Console → App content → Data safety:
- Data collected: Personal info → Email address, Name (**new**, Google sign-in), User IDs; Health and fitness → Health
  info, Fitness info; Personal info → Religious or philosophical beliefs; Location → Approximate location (city), and
  Precise location as long as the Android build still declares `ACCESS_FINE_LOCATION` (it does until D's
  `blockedPermissions` change ships); App activity → Other user-generated content (reports, ratings, **new**: AI
  requests); Device or other IDs (**new**: hashed install id, Expo update id).
- For each: collected, not shared (Supabase, Cloudflare and Expo act as service providers), purpose App functionality
  (Device or other IDs also Fraud prevention, security and compliance: the daily AI limit), optional for everything
  except Device or other IDs.
- Encrypted in transit: yes. Users can request deletion: yes (in the app, and the support page
  `https://pliskin1.github.io/fastself-site/support#brisanje-naloga`).

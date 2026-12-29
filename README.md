# PasteWin

Ephemeral paste sharing for notes and code — built for the **Vercel Hobby** free tier with **Google Firestore** as the database.

Create a paste, pick an expiration (burn after read, 10 minutes, 1 hour, 1 day, or 1 week), optionally lock it with a 4-character alphanumeric passcode, and share a link at `/p/[id]`.

## Stack

- **Next.js** (App Router, TypeScript)
- **Firebase Admin** → Firestore (server-only; client rules deny all)
- **Tailwind CSS v4** with dual Light/Dark themes
- Typography: **Fraunces** (display), **Plus Jakarta Sans** (UI), **JetBrains Mono** (editor / passcode)

## Features

| Feature | Behavior |
| --- | --- |
| Share links | `/p/[id]` with one-click copy |
| Default expiry | **1 week** if the user never picks an option |
| Burn after read | Firestore **transaction** retrieves + deletes atomically |
| Passcodes | Optional `[A-Za-z0-9]{4}`; salted `scrypt` hash only — never raw |
| Unlock gate | Clean passcode UI; in-memory rate limit per paste + IP |
| Missing pastes | Calm “**No such paste exists**” state |

### Firestore document shape (`pastes/{id}`)

| Field | Type |
| --- | --- |
| `content` | string |
| `title` | string \| null |
| `createdAt` | timestamp |
| `expiresAt` | timestamp \| null (`null` for burn-after-read) |
| `burnAfterRead` | boolean |
| `readCount` | number |
| `passcodeHash` | string \| null |
| `passcodeSalt` | string \| null |

## Local setup

### 1. Install

```bash
npm install
cp .env.example .env.local
```

### 2. Create a Firebase project

1. Open [Firebase Console](https://console.firebase.google.com/) → create a project (Spark / free plan is enough).
2. Build → **Firestore Database** → create database (start in **production** mode).
3. Project settings → **Service accounts** → Generate new private key.
4. Fill `.env.local`:

```env
FIREBASE_PROJECT_ID=...
FIREBASE_CLIENT_EMAIL=...
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
```

On Vercel, paste the same values as environment variables. Keep the `\n` escapes inside the private key string.

### 3. Lock down Firestore rules

Deploy the included rules so the client SDK cannot read or write:

```bash
firebase deploy --only firestore:rules
```

Or paste `firestore.rules` in the Firebase console:

```
allow read, write: if false;
```

All access goes through `/api/pastes*` using the Admin SDK.

### 4. TTL policy on `expiresAt` (recommended)

PasteWin **rejects expired pastes on read** and deletes them opportunistically. For automatic garbage collection on the free tier, configure a Firestore TTL policy:

1. Google Cloud Console → **Firestore** → **Data** → select the `pastes` collection (or use **TTL** under Firestore settings).
2. Create a TTL field policy on **`expiresAt`**.
3. Documents whose `expiresAt` is in the past are eligible for deletion (usually within 24–72 hours).
4. Burn-after-read pastes use `expiresAt: null` and are deleted immediately in a transaction on first successful view — TTL is not required for those.

CLI alternative (requires `gcloud`):

```bash
gcloud firestore fields ttls update expiresAt \
  --collection-group=pastes \
  --enable-ttl \
  --project=YOUR_PROJECT_ID
```

### 5. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## API

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/api/pastes` | Create a paste |
| `GET` | `/api/pastes/[id]` | Metadata only (detects passcode / expiry) |
| `POST` | `/api/pastes/[id]/reveal` | Reveal unprotected paste (burns if needed) |
| `POST` | `/api/pastes/[id]/unlock` | Unlock with passcode; burns if needed |

Passcode brute-force attempts are rate-limited in memory (~8 tries / 15 minutes per paste + IP). Limits reset when a serverless instance recycles — good enough for Hobby; use Redis/Upstash if you need cross-instance limits later.

## Deploy on Vercel (Hobby)

1. Push this repo to GitHub/GitLab/Bitbucket (or import the folder in the Vercel dashboard).
2. [vercel.com/new](https://vercel.com/new) → import the project → Framework: **Next.js**.
3. Add environment variables:

   - `FIREBASE_PROJECT_ID`
   - `FIREBASE_CLIENT_EMAIL`
   - `FIREBASE_PRIVATE_KEY`
   - `NEXT_PUBLIC_SITE_URL` (optional but recommended, e.g. `https://pastewin.vercel.app`)

4. Deploy. Set Node.js to **20.x** (or 22.x) in Project Settings → General if prompted.
5. Confirm Firestore rules remain deny-all for clients and that the TTL field is enabled.

### Free-tier tips

- Keep pastes under **100,000 characters** (enforced in the API).
- Prefer short expirations and burn-after-read for sensitive content.
- Hobby serverless functions are short-lived; `scrypt` cost is tuned for 4-character passcodes (`N=16384`).

## Scripts

```bash
npm run dev      # local development
npm run build    # production build
npm run start    # serve the production build
npm run lint     # ESLint
```

## Theme

- **Light** — ColorHunt [5D866C / C2A68C / E6D8C3 / F5F5F0](https://colorhunt.co/palette/5d866cc2a68ce6d8c3f5f5f0)
- **Dark** — ColorHunt [0A0C09 / 1B1F1A / 2D3F0E / 8CB31D](https://colorhunt.co/palette/0a0c091b1f1a2d3f0e8cb31d)

The theme toggle persists in `localStorage` (`pastewin-theme`) and defaults to the system preference with a pre-hydration script to avoid flash.

## License

MIT — use it, fork it, paste on.

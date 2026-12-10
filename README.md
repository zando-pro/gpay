# Z and O Pay

A UPI payments **demo** Progressive Web App built for an academic / portfolio project.
It follows the screen structure and interaction patterns of popular Indian UPI apps
(Material Design 3, chat-style payments, NPCI-style UPI PIN pad) under its own brand.

> **Demo only – no real money.** There is no backend, no bank or NPCI connection and no SMS.
> Every balance, payment and reward is simulated in the browser (localStorage).
> A "Demo – no real money" badge is shown in the header, on the PIN pad, on success screens and on shared receipts.

## Features

| Area | What you get |
| --- | --- |
| Opens straight on Home | No setup screens: on first open a ready-made profile (name, phone, SBI primary account plus Kotak, Canara and IOB, UPI PIN **1234**) is created. Edit `DEFAULT_PROFILE` in [`lib/brand.ts`](lib/brand.ts) to change it. PINs are stored as salted SHA-256 hashes |
| Home | Avatar, search, notifications, *Pay anyone* grid, pending requests, People & Businesses rows, Bills & recharges, offers carousel, *Manage your money*, floating **Scan any QR** pill, pull-to-refresh, skeleton loaders |
| Scan & My QR | Live camera scanner for `upi://pay?pa=…&pn=…&am=…` URIs, gallery upload, flashlight toggle (if supported), "Try sample QR", tab toggle to **My QR** with share + download |
| Pay flow | Contact chat with sent/received bubbles and date separators → amount screen (note, bank-account chip) → UPI PIN pad → 1.5s processing → animated success with 12-digit UPI transaction ID, sound and vibration |
| Failures | Wrong PIN (3 attempts, then locked until reset), insufficient balance, declined (amount over ₹1,00,000, or pay `decline@zoaxis`) |
| Requests | Request money from a contact (the contact "responds" in about 9 seconds); incoming requests show **Pay / Decline** |
| Balance | PIN-protected balance check with count-up animation |
| History | Month groups, All / Sent / Received / Failed filters, search, receipt with status timeline and **Share receipt** (PNG via html-to-image) |
| Bills | Mobile recharge with mock operator auto-detect and plans; electricity, DTH, FASTag, credit card and rent forms with confirmation screens |
| Rewards | Scratch cards with a real canvas scratch-off; cashback is credited to the primary account |
| Profile | Bank accounts (add / remove / set primary), change & forgot UPI PIN, dark mode (light / dark / system), language (English / தமிழ் / हिन्दी), notifications, privacy (export / clear data), reset app |
| Notifications | In-app list + heads-up "You received ₹___" banner; a random contact pays you every 3 minutes (toggleable, or "Simulate a payment now") |
| PWA | Installable, standalone display, app icons + maskable icon, splash via manifest colours, offline fallback page, service worker (production builds only) |

Seed data: 15 contacts, 8 merchants, 30 transactions across the last 3 months, ₹25,000 starting balance,
8 scratch cards and 2 pending requests.

## Tech stack

Next.js 14 (App Router) · TypeScript · Tailwind CSS · shadcn/ui-style components (Radix) · lucide-react ·
Framer Motion · Zustand (persisted) · qrcode.react · html5-qrcode · html-to-image · sonner ·
`@ducanh2912/next-pwa` (the maintained, App-Router-compatible fork of `next-pwa`).

## Project structure

```
app/          routes (each screen) + layout, template (page transitions), manifest
components/   ui/ (shadcn-style primitives), layout/, home/, pay/, scan/, bank/, history/, rewards/, brand/, common/
store/        Zustand store (persisted to localStorage) + hydration hook
lib/          brand config, formatting (en-IN), UPI parsing, PIN hashing, i18n, sounds, ids
data/         seed contacts, merchants, banks, bills/plans, offers, seed generator
types/        shared TypeScript types
scripts/      icon generator (SVG → PNG)
public/icons  generated PWA icons
```

**Renaming the app:** change `name` / `shortName` in [`lib/brand.ts`](lib/brand.ts) – the manifest, titles and UI all read from it.

## 1. Run locally

```bash
npm install
npm run dev
# open http://localhost:3000
```

Production build (also enables the service worker):

```bash
npm run build
npm start
```

Regenerate icons after changing the logo: `npm run icons`.

**Demo tips**
- UPI PIN: **1234** (shown on the PIN pad until you change it in Profile → Change UPI PIN).
- Adding a bank account: debit-card check accepts any 6 digits + any valid MM/YY.
- See a declined payment: pay more than ₹1,00,000, or pay the UPI ID `decline@zoaxis`.
- See insufficient balance: pay more than your balance.
- Lock the PIN: enter a wrong UPI PIN 3 times, then use Profile → Forgot UPI PIN.
- Camera scanning requires HTTPS (or `localhost`). On a desktop without a camera, use **Try sample QR** or upload a QR image.

## 2. Push to GitHub

```bash
git add .
git commit -m "Z and O Pay demo"
git push origin main
```

## 3. Deploy to Vercel

1. Go to **vercel.com → Add New… → Project**.
2. **Import** the GitHub repository.
3. Framework preset: **Next.js** (auto-detected). Leave build settings at their defaults.
4. Click **Deploy**.

Or from the CLI:

```bash
npm i -g vercel
vercel --prod
```

Vercel serves the app over HTTPS, so the camera QR scanner works on phones. The app sends
`Permissions-Policy: camera=(self)`, and the web manifest (`/manifest.webmanifest`), icons (`/icons/*`) and service worker
(`/sw.js`) are served from the deployment root. Open the site on Android Chrome and choose **Install app**, or on iOS Safari choose **Add to Home Screen**.

## Disclaimer

This project is not affiliated with, endorsed by, or connected to Google, NPCI, any bank, biller or telecom operator.
Operator, biller and bank names are used only as mock labels. Bank logos in `public/banks/` are trademarks of their respective banks, sourced from Wikimedia Commons / Wikipedia and shown only to identify each bank in this non-commercial demo. Do not enter real card details or real UPI PINs.

# Loving is Pupsible

Stage 1 is a mobile-first Angular preview for dog owners in Ibadan, Nigeria. Use the app in `web/`. The original static prototype remains in the repository root for reference.

## Run locally

Use Node 24 LTS and pnpm 11.25.0. From the repository root run

```sh
pnpm install --frozen-lockfile
pnpm start
```

Open http://localhost:4200. For a static build, run `pnpm build` and serve `web/dist/web/browser` with an SPA fallback to `index.html`. The root Vercel config sets the output directory and rewrite. Do not point a pilot audience at this demo build.

## Try a walkthrough

- Browse the fictional profiles anonymously. Ibadan is the default. Clear the location filter to see other cities.
- Choose **Sign in → Tola → Continue as demo user** for a pending request from Ada and a conversation with Eni. To try sending a new request, choose Sky. Sign out through the avatar and switch to Kemi in the same tab to accept it and reply.
- Alternatively create two accounts with fictional emails. Confirm adult status, accept the preview terms and simulate email verification. Add a photo, breed, sex, birth date, city and declarations for each dog, then publish. Use mature dogs of opposite sexes with open availability to test requests.
- Report a profile or message. Sign out and choose the Moderator demo account to review the report, hide a listing or suspend an account.
- Settings lets you reset this tab, including any new demo profiles and photos.

## Boundaries

The store in `web/src/app/core/` is a synchronous, tab-local simulator. Session storage survives reloads in the same tab. It is shared by every demo account in the tab. Browser storage limits apply. Images are decoded, resized and re-encoded locally. All supplied dog photos are AI-generated, and example owners and dogs are fictional.

Use test information only. Passwords are discarded. Sign-in, Google, verification, reset and deletion simulate UI flows. No Firebase project, API, database, remote uploads, credentials, payments or email are involved. Route guards and role checks only demonstrate interface behavior. They provide no security boundary. Replace the demo store and account picker before connecting real data. Implement server authorization, validation, moderation, audit, rate limits and data retention before any live pilot.

Only P0 screens are covered. Evidence is owner-reported. The provisional 18-month minimum plus owner maturity declaration is for demonstrating the request flow and needs veterinary review. A listing never implies medical clearance. The location catalogue is illustrative. Terms and privacy copy need review and a real support channel. Document review, payments and litter tracking remain P1.

## Checks

```sh
pnpm test
pnpm build
pnpm --dir web exec playwright install chromium
pnpm e2e
```

To use an installed Chromium instead, set `CHROMIUM_PATH` to its executable. Playwright starts a temporary development server on port 4210.

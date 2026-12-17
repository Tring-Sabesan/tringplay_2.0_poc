# TringPlay 2.0

Multi-tenant, white-label OTT frontend. One Next.js codebase serves many clients; each client is a JSON file. See `AGENTS.md` (Next.js version warning: read `node_modules/next/dist/docs/` before using Next APIs).

## Hard constraints (never violate)

- Frontend only. **No custom backend**: no Express/NestJS, API gateway, microservices, database, or middleware backend.
- **No Route Handlers** (`app/api/**`, `route.ts`) and no `next/server` imports. ESLint enforces the import ban.
- The browser calls external provider APIs/SDKs directly, only through provider adapters.
- **Authorization is the provider's job.** With no backend, entitlement and playback access must be enforced by the provider (signed/tokenised playback URLs, provider-side entitlement checks, DRM). Frontend feature flags and lock icons are UX only, never access control. Never claim otherwise.
- All env vars are `NEXT_PUBLIC_*` and public. Never add secrets, private keys or tokens to code, JSON or env files.
- Do not add dependencies without a clear need. Do not rewrite or delete working code without inspecting it first.
- Do not build pages, screens or features unless the task asks for them. Foundation work stays architecture-only.

## Stack

Next.js App Router (Cache Components on) · React · TypeScript strict · Tailwind v4 · shadcn/ui · TanStack Query · Zustand · Zod · Lucide. Package manager: pnpm (Turborepo).

## Commands

- `pnpm dev` · `pnpm build` · `pnpm typecheck` · `pnpm lint` · `pnpm format:check`
- `pnpm check` runs typecheck, lint and format check. Run `pnpm build && pnpm check` before finishing any change (typecheck needs the build first for generated Next types).
- `pnpm build:client <id>` validates, generates the registry, runs `next build`, then checks the output (enabled modules present, all other modules and other clients' brands absent) and writes `config/generated/reports/<id>.json`. `pnpm validate:config [id]`, `pnpm generate:registries [id]` and `pnpm analyze:bundle <id>` run the steps alone. `pnpm dev` / `pnpm build` generate the registry for `NEXT_PUBLIC_CLIENT_ID` (default `client-a`) first. Re-run `generate:registries` after switching clients. Empty-`client.json` clients (client-c) are placeholders and are skipped. `generate:client` is still a stub.

## Layout and dependency direction

pnpm + Turborepo monorepo. Structure is fixed; do not deviate from it without asking.

```
apps/web/src/app   routing only: (auth)/ login register forgot-password, (main)/ home movies series details watch search profile settings
apps/admin         placeholder
packages/          core · components · ui · features · providers · hooks · helpers · utilities · constants · schemas · types   (@tringplay/<name>)
clients/<id>/      client.json · features.json · providers.json · theme.json · navigation.json
config/            schemas · defaults · environments · generated (git-ignored, written by scripts)
scripts/           validate-config.ts · generate-registries.ts · build-client.ts (stub) · generate-client.ts (stub)
tests/
```

Dependency direction: `apps → features → components → ui → hooks → core (client, config, providers, services, api, auth, subscription, playback) → helpers/utilities/constants/schemas/types`. Lower layers never import higher ones. Features never import other features. Only `packages/providers` knows a specific third-party provider (`media/{jwplayer,streamamg,custom}`, `authentication/{inplayer,cleeng,custom}`, `payment/`).

`apps/web/src/app/api/` exists as an empty folder only. **Never add `route.ts` there** (no Route Handlers).

## Multi-client rules

- Client behaviour comes from `clients/<id>/*.json`, validated by schemas in `packages/schemas`. Never write `if (clientId === "x")`; add a feature flag, section, token or provider option instead.
- A feature missing from `features.json` is disabled; unknown feature keys fail validation. Sections and nav items are gated by `enabled`, `order` and optional `feature` (use `getVisibleSections` / `getNavItems`).
- Sign-in methods come from `client.json` `auth.methods` (`AUTH_METHODS` in constants; default `["password"]`). A Google-only client has no password forms and `/register` redirects to `/login`. The auth provider adapter implements `signInWithSocial` (see `AuthProvider`).
- `providers.json` picks one adapter type per category (media, authentication, subscription, payment). Allowed values live in `PROVIDER_TYPES`.
- **Build-time exclusion**: a disabled feature or unselected provider must not be in that client's bundle; hiding it at runtime does not count. `scripts/generate-registries.ts` writes `config/generated/registry.ts` (git-ignored) with static imports of only that client's JSON, enabled features and selected providers. The app reads its config and modules only through `@generated/registry` (`loadClientConfig`, `loadEnabledModules`); never import `@clients/<id>/*` or a feature/provider package directly from app code. Every feature/provider module exports a unique `MODULE_ID` (`tp-module:<path>`) so `scripts/analyze-bundle.ts` can prove presence/absence.
- **Details pages** (`/details/<kind>/<slug>`, kinds video/live/podcast): `client.json` `details` sets `back` and, per kind, `layout` (`sidebar`|`stacked`|`backdrop`|`cinematic`|`split`; backdrop = content image as page background, no poster/banner; split = blurred strip with the image as a framed card beside the info, then facts and a related rail; audio falls back to the cinematic look), `relatedTitle` and an ordered `blocks` list (`poster`, `banner`, `info`, `watch`, `actions`, `description`, `facts`, `related`; each with `enabled`/`order`/optional `feature`). All of it has defaults. Resolve with `getDetailsView(config, kind)`; `watch` is the only playback link (a plain link to the separate player page, no player on the details page); `actions` holds Share and Remind me; `banner` is an opt-in wide alternative to `poster`. Block types live in `DETAIL_BLOCKS` (constants): add a block there, in the schema's renderer switch (`packages/components/details/content-details.tsx`) and here. Blocks are shared UI, so only feature-gated _modules_ are excluded from a bundle, not unused blocks. Long descriptions (3 lines; not titles) are clamped by `ExpandableText`; only when text is really cut off a "More" button opens the full text in a native `<dialog>` (bottom sheet on phones, centred card on larger screens).
- **Ads / promos** (home page): a section of `type: "ad"` in `client.json` `sections`. Position = where it sits in the list (or `order`); `enabled: false` hides it, deleting the entry removes it, `feature` gates it. `layout` is `banner` (full-width image, text over it) or `card` (image beside text; `imageSide`); `size` is `sm`|`md`|`lg`, optional `aspectRatio` (e.g. `"21/9"`) fixes the shape from `sm` up. Fields: `image`, `imagePosition`, `sponsor` (disclosure tag, default "Ad"), `heading`, `body`, `cta`, `href` (in-app path, or https that opens in a new tab with `rel="sponsored"`); `title` is only the internal name and accessible label. Rendered by `AdSection` (`packages/components/ads`); keep them sparse (about one per 3 sections). Promos link out only; no tracking or ad-server code.
- **Page transitions:** every navigation animates. Each route group has a `template.tsx` that wraps its pages in `PageTransition` (templates remount per navigation, layouts do not), and the root layout wraps everything in `GroupTransition`, keyed by the active route group, for moves between `(main)`, `(auth)` and `(player)`. Never add per-page `<ViewTransition>` wrappers; a new route group needs its own `template.tsx`. `Link transitionTypes` picks the motion (`nav-forward`/`nav-back` slide); untyped navigations (menu, footer, `router.push`) get the default fade (`NAV_TRANSITION` + `globals.css`). Reduced motion turns it off.
- **Watch page** (`/watch/<kind>/<slug>`, the only place with a player; its own `(player)` route group, so no site header or footer): `client.json` `player` sets `autoplay`, `backLabel`, `relatedTitle` and ordered `blocks` under the full-screen player (none by default; `info`, `description`, `related`; `enabled`/`order`/`feature`). Resolve with `getPlayerView`. `PlayerStage` fetches the playback source in the browser from the client's media provider (`MediaProvider.getPlayback`), so signed URLs are fresh and **who may watch is the provider's decision**; the page never grants access. It plays through a native `<video>`/`<audio>` element; HLS outside Safari needs hls.js, add it with the first real adapter that returns HLS. "Autoplay next" (Settings) moves to the first related item when playback ends. Captions and quality settings are not wired yet.
- **Component looks (one template)**: every client renders the same components; `client.json` `ui` picks each component's look by keyword, like `hero.layout` does for the hero. Keys and keywords are in `UI_STYLES` (constants): `header` (`classic`|`tabs`|`pills`|`bold`: taller bar, uppercase spaced nav with a primary-coloured active item), `card` (`classic`|`play`|`glass`|`soft`|`panel`: a bordered card panel with a corner play button), `rail` (`classic`|`edge`|`roomy`), `heading` (`classic`|`inline`), `top10` (`overlay`|`tag`), `footer` (`classic`|`filled`), `hero` (`classic`|`playful`: tint, rounded bottom corners, bouncy buttons; the layout stays `hero.layout`), `background` (`classic`|`aurora`: soft glows from theme colours); omitted = classic/overlay. The root layout writes them as `data-ui-<component>` on `<html>` and `globals.css` defines a `<component>-<keyword>:` Tailwind variant for each (e.g. `card-glass:`), used next to the default classes. They mix freely. Add a look: keyword in `UI_STYLES`, the `@custom-variant`, the classes, and this line. Hero looks are `hero.layout` (`cinematic`|`fade-left`|`thumbnails`|`peek`; `hero-fade-left.tsx`, `hero-thumbnails.tsx`, `hero-peek.tsx`, button/title styles in `LOOK` in `hero-parts.tsx`). client-a uses the defaults, client-b `tabs`/`play`/`edge`/`inline`/`tag` + hero `thumbnails`, client-c (the kids look) `pills`/`soft`/`roomy`/`inline`/`tag`/`filled` + hero `playful` + background `aurora` + hero layout `peek` (artwork shown whole in a rounded card with neighbours peeking, no gradient; height follows content). client-d (sport OTT, "ArenaPlay") uses `bold`/`panel`/`edge`/`classic`/`overlay`/`filled`, hero layout `fade-left`, a lime-on-black theme, and since the second pass `bold` header, `panel` cards and `split` details.
- **Hero** (home): `client.json` `hero` drives a reusable slider (`Hero` in `packages/components/hero`; it takes the `hero` object as a prop and reads no client config, so any template can use it). Options, all optional: `layout` (`cinematic`|`fade-left`|`thumbnails`|`peek`), `transition` (`fade`|`slide`), `height` (`sm`|`md`|`lg`|`screen`), `align` (`left`|`center`), `autoplay`, `autoplayMs` (default 7000), `loop`, `pauseOnHover`, `arrows`, `indicators` (`bars`|`dots`|`none`), plus `image` and `slides`. Swipe and arrow keys always work; the visitor's Settings toggle and reduced motion can still turn autoplay off. The autoplay clock is `useHeroCarousel`; indicators are only visuals. Add a layout in `VARIANTS` (`hero.tsx`) and the schema.
- **Feature modules** (`packages/features/<folder>`, loaded with `loadFeature(key)` in `apps/web/src/lib/load-feature.ts`; a page or slot renders only when the feature is on):
  - `search` (`/search`, header `searchSlot`; matches in the browser over `toContentSummaries(catalog, { text: true })`), `notifications` (header bell; live-now items plus reminders set with "Remind me"), `continueWatching` (home rail + `ProgressTracker` on the watch page, which listens for media events in the capture phase and never touches the player), `recommendations` (home rail from this device's history; renders nothing without history).
  - Their state lives in `packages/hooks` stores (`useWatchProgressStore`, `useNotificationsStore`), saved in this browser only; read them with `useHydrated(store)`. Features never import each other, so they share state through these stores.
  - `subscriptions` and `purchases` share the `/purchases` page (Plans, then Purchases; `/subscriptions` redirects to `#plans`; the header bag icon opens it, Settings does not repeat them) and call `SubscriptionProvider` / `PaymentProvider` from `types/providers.ts` through `createProvider("subscription" | "payment")`. A client with no such provider in `providers.json`, or a stub adapter, shows "not available yet". Subscription adapters export `createSubscriptionAdapter` from the same module as the vendor's authentication adapter; payment adapters live in `providers/payment/<type>`. Entitlement stays with the provider.
  - **Locked titles**: `client.json` rail and podcast items take `locked: true` and an optional `price: { amount, currency }`. Cards show a lock (`LockBadge`), the details Watch button reads "Unlock to watch", and the watch page covers the player with `AccessGate` (subscriptions feature; "Buy this title" comes from purchases' `BuyTitle` through its `buySlot`). A viewer passes with an active subscription or a purchase whose `productId` is `<kind>/<slug>`. **This is UX only**: a real client's media provider must refuse playback without entitlement. A locked title in a client without the subscriptions feature shows the lock but no paywall.
  - Dev-only demo adapters, like `media/custom`: `authentication/custom` also exports `createSubscriptionAdapter` (localStorage subscription, two demo plans) and `payment/custom` (localStorage purchases, no catalog; takes `hint` from the page). Both refuse to run when `NEXT_PUBLIC_APP_ENV=production`. Never ship a client to production with `subscription: "custom"` or `payment: "custom"`.
- **Motion thumbnails**: `client.json` `motionThumbnails` is a pool of short clips under `apps/web/public` (`.mp4`/`.webm`). Every `video` title gets one of them (`pickPreview(pool, slug)`, same clip every time), carried as `preview` on catalog content, summaries and collection entries, and passed to `ContentCard`. `MotionPreview` plays it muted and looping over the poster while the card is hovered or focused, only on devices that can hover and when reduced motion is off; nothing downloads until the first hover. Keep clips to a few MB. Live and podcast cards stay still.
- `client.json` `brand.logo` (optional, e.g. `/clients/<id>/logo.svg` in `apps/web/public`) replaces the default header mark and name.
- Adding a client: new `clients/<id>/` folder (5 JSON files: client, features, providers, theme, navigation) + assets in `apps/web/public/clients/<id>/`.
- Adding a config field: update the Zod schema, `demo.json`, and docs together.
- Feature keys and provider types live in `packages/constants`; add there first.
- Theme `theme.json`: `colors` (core tokens plus optional `sky`/`coral`/`sun`/`mint` accents, usable as `bg-sky` etc.), `radius` (drives `rounded-*`: lg = radius, xl = 1.4x, 2xl = 1.8x) and `fonts` (`body`/`heading`: `jakarta`|`nunito`|`fredoka`, `THEME_FONTS`; loaded in the root layout without preload, so only a client that uses one downloads it). Headings use the heading font.
- Theme: only CSS variables (`apps/web/src/app/globals.css`, per-client `theme.json`). Components use token classes (`bg-primary`), never hard-coded colors, spacing or radii.

## Provider rules

- UI and modules depend on `types/providers.ts` and `types/domain.ts`, never on an SDK or provider response shape.
- An adapter exports `createAdapter`, normalizes responses into domain types, validates with Zod, throws `ProviderError`. Register it in `providers/registry.ts`.
- Stubs throw `NotImplementedError`; do not fake data to make a screen work.
  - The exceptions are two **dev-only demo adapters**: `providers/media/custom` (hands every title a public sample clip; no entitlement check; refuses to run when `NEXT_PUBLIC_APP_ENV=production`) and `providers/authentication/custom` (accounts in localStorage, sample login `demo@example.com` / `demo1234`) used so the auth screens can be exercised before a real adapter exists. It refuses to run when `NEXT_PUBLIC_APP_ENV=production`. Never ship a client to production with `authentication: "custom"` or `media: "custom"` until each is a real adapter.

## Code conventions

- No `any` (lint error). Use `unknown` and narrow or parse with Zod. Derive types from schemas with `z.infer`.
- ESLint runs once from the repo root over `apps/`, `packages/` and `clients/`. Aliases: `@/` (apps/web/src), `@tringplay/*` (packages), `@clients/*` (clients).
- Use the `@/` alias; no `../` imports. Imports are auto-sorted: run `pnpm lint:fix`.
- Files and folders `kebab-case`; components/types `PascalCase`; constants `UPPER_SNAKE_CASE`; hooks `useX`; stores `useXStore` with `XState` + `XActions`; schemas `xSchema`.
- Server Components by default; `"use client"` only for state, effects, browser APIs or context. Named exports; default export only for Next.js special files.
- Server/provider data goes in TanStack Query (keys from `QUERY_KEYS`); UI/session state in Zustand. Do not copy query data into stores. Stores hold state and simple setters, no business logic.
- Errors: throw `AppError` subclasses from `lib/errors.ts`, normalize with `toAppError`, never swallow. Only `console.warn`/`console.error`.
- New env var: add to `.env.example` and `lib/env.ts` together, referenced literally as `process.env.NEXT_PUBLIC_X`.
- Do not edit `components/ui/*` generated code beyond what is needed; add primitives with `npx shadcn@latest add`.

## Working style

- Inspect before changing. Prefer editing existing files over creating new ones.
- Keep `ARCHITECTURE.md`, `PROJECT_STRUCTURE.md` and `DEVELOPMENT_GUIDELINES.md` in sync when you change a rule or structure.
- Report what was verified (check, build) and what was not.

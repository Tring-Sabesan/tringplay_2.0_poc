# TringPlay 2.0 — Templates and looks

The app has **one template**. Every client renders the same components, and each client picks the look of each component by **keyword** in `clients/<id>/template.json`. Keywords mix freely. A key that is left out uses the first keyword of its list (the classic look).

Source of truth: `UI_STYLES` and `DETAIL_LAYOUTS` in `packages/constants/index.ts`, `HERO_LAYOUTS` in `packages/schemas/client-config.ts`, and the `@custom-variant` lines in `apps/web/src/app/globals.css`.

## 1. Component looks (`template.json` → `components.<name>.variant`)

| Key          | Keyword   | What it looks like                                                                                                                                                                               |
| ------------ | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `header`     | `classic` | 56px bar with a bottom border. Plain-text nav, thin underline on the active item. Rounded pill search field.                                                                                     |
|              | `tabs`    | No border. Bolder nav labels, thick primary underline on the active tab. Square-cornered grey search box.                                                                                        |
|              | `pills`   | Bar fades from solid to translucent. Nav items are rounded pills, the active one filled.                                                                                                         |
|              | `bold`    | 64px bar, divider between logo and nav. Small uppercase, widely spaced nav labels. Active item is primary-coloured with an underline.                                                            |
| `card`       | `classic` | Rounded poster, slight zoom on hover.                                                                                                                                                            |
|              | `play`    | Sharper corners. On hover a shade appears and a round primary play button rises in at the bottom-left.                                                                                           |
|              | `glass`   | More rounded. On hover the poster grows with a large shadow, dims, and shows a centred frosted play button.                                                                                      |
|              | `soft`    | Very rounded with a soft shadow. On hover the poster lifts and shows a yellow play button. Titles use the heading font.                                                                          |
|              | `panel`   | Card sits in a bordered panel with the poster inset and the text inside. On hover the border turns primary, the panel lightens and a small play button slides in. The card itself does not move. |
| `rail`       | `classic` | Normal gap, round arrow buttons in the header.                                                                                                                                                   |
|              | `edge`    | No header arrows; arrow buttons appear at the row edges.                                                                                                                                         |
|              | `roomy`   | Wider gaps and padding so a hovering poster is not clipped.                                                                                                                                      |
| `heading`    | `classic` | Title left, "See all" right.                                                                                                                                                                     |
|              | `inline`  | Title with "See all" and the arrows beside it.                                                                                                                                                   |
| `top10`      | `overlay` | Large rank number on the poster.                                                                                                                                                                 |
|              | `tag`     | "Top 10 #n" tag on the card.                                                                                                                                                                     |
| `footer`     | `classic` | Transparent, top border.                                                                                                                                                                         |
|              | `filled`  | Filled panel.                                                                                                                                                                                    |
| `hero`       | `classic` | Plain hero buttons and title.                                                                                                                                                                    |
|              | `playful` | Sky and coral colour glows, rounded bottom corners, bouncy rounded buttons, title shadow. Styling only; the layout stays `hero.layout`.                                                          |
| `background` | `classic` | Flat theme background.                                                                                                                                                                           |
|              | `aurora`  | Soft glows from the theme colours behind the page.                                                                                                                                               |

**Button radius** (`components.buttons.radius`, default `soft`): `square` (0), `soft` (6px), `rounded` (12px) or `pill` (fully round). One value sets the corner radius of every button in the app (hero, details, forms, settings, plans, filters, carousel arrows); toggles, avatars and slide dots are not buttons for this purpose. Buttons opt in with the `tp-btn` class.

How it is wired: the root layout writes each value as `data-ui-<component>` on `<html>`. `globals.css` defines a `<component>-<keyword>:` Tailwind variant for each (for example `card-glass:`), used next to the default classes. To add a look: add the keyword to `UI_STYLES`, add the `@custom-variant`, add the classes, and document it in `CLAUDE.md`.

## 2. Hero layouts (`hero.layout`)

| Layout       | Description                                                                                                                                                                                                                            |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `cinematic`  | Full-bleed image with a left-to-right gradient. Text top-left, indicators and arrows bottom-right.                                                                                                                                     |
| `fade-left`  | Artwork fades in from the right. Text and dots vertically centred on the left, tall edge arrows on hover.                                                                                                                              |
| `thumbnails` | Full-bleed image, text bottom-left, a row of slide thumbnails bottom-right that doubles as the picker.                                                                                                                                 |
| `peek`       | The current slide's whole artwork in a large rounded card, no gradient. Previous and next slides peek in at the sides (click to jump). Text on the artwork bottom-left, arrows at mid-height on each side. Height follows the content. |

Options on every layout: `transition` (`fade` | `slide`), `height` (`sm` | `md` | `lg` | `screen`), `align` (`left` | `center`), `indicators` (`bars` | `dots` | `none`), `arrows`, `autoplay`, `autoplayMs` (default 7000), `loop`, `pauseOnHover`. Swipe and arrow keys always work; the visitor's Settings toggle and reduced motion can turn autoplay off.

## 3. Details-page layouts (`details.<kind>.layout`)

Set separately for `video`, `live` and `podcast`.

| Layout      | Description                                                                                                                                                                               |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `sidebar`   | Main column plus a related list beside it on wide screens.                                                                                                                                |
| `stacked`   | One column.                                                                                                                                                                               |
| `backdrop`  | The content image is the page background behind the leading blocks.                                                                                                                       |
| `cinematic` | Tall full-bleed hero holds info, buttons and description. Facts follow; related becomes a poster rail. Audio shows cover art beside the info.                                             |
| `split`     | Blurred backdrop strip with the image as a framed card on the left and info, buttons, description and facts on the right. A related rail follows. Audio falls back to the cinematic look. |

Blocks (ordered, each with `enabled` / `order` / optional `feature`): `poster`, `banner`, `info`, `watch`, `actions`, `description`, `facts`, `related`, `epg`.

## 4. Other switchable pieces

- **Fonts** (`theme.json` → `fonts.body` / `fonts.heading`): `jakarta`, `nunito`, `fredoka`. Loaded without preload, so only a client that uses one downloads it.
- **Theme** (`theme.json`): core colour tokens, optional accents `sky` / `coral` / `sun` / `mint`, and `radius` (drives `rounded-*`: lg = radius, xl = 1.4x, 2xl = 1.8x).
- **Ads** (section `type: "ad"`): layout `banner` or `card`, size `sm` | `md` | `lg`, optional `aspectRatio`.
- **Auth methods** (`auth.methods`): `password` and/or `google`.
- **Section types**: `channels`, `top10`, `rail`, `collection`, `schedule`, `podcast-square`, `topics`, `ad`, `series`.

## 5. What each client picks

|                | client-a (CineGrid) | client-b (BlueReel) | client-c (StarWave Kids)         | client-d (ArenaPlay)   |
| -------------- | ------------------- | ------------------- | -------------------------------- | ---------------------- |
| header         | classic             | tabs                | pills                            | bold                   |
| card           | classic             | play                | soft                             | panel                  |
| rail           | classic             | edge                | roomy                            | edge                   |
| heading        | classic             | inline              | inline                           | classic                |
| top10          | overlay             | tag                 | tag                              | overlay                |
| footer         | classic             | filled              | filled                           | filled                 |
| hero look      | classic             | classic             | playful                          | classic                |
| background     | classic             | classic             | aurora                           | classic                |
| hero layout    | cinematic           | thumbnails          | peek                             | fade-left              |
| details layout | cinematic           | cinematic           | cinematic                        | split                  |
| theme          | default             | blue, Jakarta       | indigo + coral, Nunito / Fredoka | lime on black, Jakarta |

client-a has no `ui` block, so it uses every default.

## 6. Switching a client

1. Edit `clients/<id>/template.json` (`components`, `details_page`) and `theme.json`.
2. `pnpm validate:config <id>` checks the keywords against the schemas.
3. `NEXT_PUBLIC_CLIENT_ID=<id>` in `.env.local` plus a `pnpm dev` restart shows it. `pnpm build:client <id>` builds it and checks that other clients' brands are absent from the bundle.

## 7. See every look live

Run `pnpm dev` and open `/design-showcase`. It renders every keyword and layout above with the real components, lets you switch theme, font, radius and device width, expand or compare previews, and shows each client's full home page. Dev only: it returns 404 in production builds.

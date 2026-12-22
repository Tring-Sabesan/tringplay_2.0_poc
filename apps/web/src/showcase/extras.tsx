import type { ClientSummary, ThemeOption } from "./types";
import type { CSSProperties } from "react";

const FONT_NAME: Record<string, string> = {
  jakarta: "Plus Jakarta Sans",
  nunito: "Nunito",
  fredoka: "Fredoka",
};

const CORE = [
  "background",
  "card",
  "secondary",
  "primary",
  "foreground",
  "muted-foreground",
  "destructive",
  "warning",
];
const ACCENTS = ["sky", "coral", "sun", "mint"];
const RADII = ["0.25rem", "0.5rem", "0.75rem", "0.95rem", "1.25rem"];

function Swatch({ name, value }: Readonly<{ name: string; value: string }>) {
  return (
    <div className="flex items-center gap-2 text-[11px] text-zinc-400">
      <span
        className="size-5 shrink-0 rounded-full ring-1 ring-white/15"
        style={{ background: value }}
      />
      <span className="truncate">{name}</span>
      <span className="ml-auto font-mono text-zinc-600">{value}</span>
    </div>
  );
}

/** Tokens, font families, radius scale and accents, read from each client's theme.json. */
export function ThemeExtras({
  themes,
  fonts,
}: Readonly<{ themes: ThemeOption[]; fonts: readonly string[] }>) {
  return (
    <div className="mb-10 grid gap-10">
      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {themes.map((t) => (
          <div key={t.id} className="rounded-2xl bg-zinc-900/60 p-5">
            <div className="flex items-baseline justify-between">
              <h3 className="text-sm font-semibold text-zinc-100">{t.label}</h3>
              <span className="font-mono text-[11px] text-zinc-600">{t.id}</span>
            </div>
            <div className="mt-4 grid gap-2">
              {CORE.filter((k) => t.colors[k]).map((k) => (
                <Swatch key={k} name={k} value={t.colors[k] as string} />
              ))}
            </div>
            <p className="mt-4 text-[10px] font-semibold tracking-widest text-zinc-500 uppercase">
              Accents
            </p>
            <div className="mt-2 grid gap-2">
              {ACCENTS.some((k) => t.colors[k]) ? (
                ACCENTS.filter((k) => t.colors[k]).map((k) => (
                  <Swatch key={k} name={k} value={t.colors[k] as string} />
                ))
              ) : (
                <p className="text-[11px] text-zinc-600">Uses the default accents.</p>
              )}
            </div>
            <p className="mt-4 text-[11px] text-zinc-500">
              {FONT_NAME[t.fonts.body] ?? t.fonts.body} /{" "}
              {FONT_NAME[t.fonts.heading] ?? t.fonts.heading}
              <span className="text-zinc-700"> · </span>radius {t.radius}
            </p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {fonts.map((f) => (
          <div
            key={f}
            className="rounded-2xl bg-zinc-900/60 p-6"
            style={{ fontFamily: `var(--font-${f}), system-ui, sans-serif` }}
          >
            <p className="font-mono text-[11px] text-zinc-500">
              theme.json → fonts: &quot;{f}&quot;
            </p>
            <p className="mt-3 text-3xl font-bold tracking-tight text-zinc-50">
              {FONT_NAME[f] ?? f}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-zinc-400">
              Stream live matches, new releases and the stories behind them. The quick brown fox
              jumps over the lazy dog.
            </p>
            <p className="mt-3 text-xs tracking-widest text-zinc-500 uppercase">
              Aa Bb Cc 0123456789
            </p>
          </div>
        ))}
      </div>

      <div>
        <p className="mb-3 text-[11px] font-semibold tracking-widest text-zinc-500 uppercase">
          Radius · rounded-lg = radius, xl = 1.4x, 2xl = 1.8x
        </p>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">
          {RADII.map((r) => (
            <div
              key={r}
              style={{ "--radius": r } as CSSProperties}
              className="rounded-2xl bg-zinc-900/60 p-4"
            >
              <div className="flex items-end gap-2">
                <div className="size-12 rounded-lg bg-violet-400/80" />
                <div className="size-12 rounded-xl bg-violet-400/60" />
                <div className="size-12 rounded-2xl bg-violet-400/40" />
              </div>
              <p className="mt-3 font-mono text-[11px] text-zinc-500">{r}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const ROWS: { label: string; get: (c: ClientSummary) => string }[] = [
  { label: "Header", get: (c) => c.ui.header ?? "" },
  { label: "Card", get: (c) => c.ui.card ?? "" },
  { label: "Rail", get: (c) => c.ui.rail ?? "" },
  { label: "Heading", get: (c) => c.ui.heading ?? "" },
  { label: "Top 10", get: (c) => c.ui.top10 ?? "" },
  { label: "Footer", get: (c) => c.ui.footer ?? "" },
  { label: "Hero style", get: (c) => c.ui.hero ?? "" },
  { label: "Background", get: (c) => c.ui.background ?? "" },
  { label: "Hero layout", get: (c) => c.heroLayout },
  {
    label: "Details layout",
    get: (c) =>
      c.details.video === c.details.live && c.details.live === c.details.podcast
        ? c.details.video
        : `${c.details.video} / ${c.details.live} / ${c.details.podcast}`,
  },
  {
    label: "Fonts",
    get: (c) =>
      `${FONT_NAME[c.fonts.body] ?? c.fonts.body} / ${FONT_NAME[c.fonts.heading] ?? c.fonts.heading}`,
  },
  { label: "Radius", get: (c) => c.radius },
];

/** The actual configuration of each sample client, side by side. */
export function ComparisonTable({ clients }: Readonly<{ clients: ClientSummary[] }>) {
  return (
    <div className="mb-10 overflow-x-auto rounded-2xl bg-zinc-900/60">
      <table className="w-full min-w-[720px] table-fixed text-left text-sm">
        <thead>
          <tr>
            <th className="w-40 p-5 text-[11px] font-semibold tracking-widest text-zinc-500 uppercase">
              Setting
            </th>
            {clients.map((c) => (
              <th key={c.id} className="p-5 align-top">
                <div className="text-sm font-semibold text-zinc-50">{c.name}</div>
                <div className="font-mono text-[11px] font-normal text-zinc-600">{c.id}</div>
                <div className="mt-2 flex gap-1">
                  {["background", "card", "primary", "foreground"].map((k) =>
                    c.colors[k] ? (
                      <span
                        key={k}
                        className="size-4 rounded-full ring-1 ring-white/15"
                        style={{ background: c.colors[k] }}
                      />
                    ) : null,
                  )}
                </div>
                <div className="mt-2 text-[11px] font-normal text-zinc-500">{c.themeLabel}</div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ROWS.map((row, i) => (
            <tr key={row.label} className={i % 2 === 0 ? "bg-white/[0.02]" : ""}>
              <td className="px-5 py-3 text-xs text-zinc-500">{row.label}</td>
              {clients.map((c) => (
                <td key={c.id} className="px-5 py-3 font-mono text-xs text-zinc-200">
                  {row.get(c)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

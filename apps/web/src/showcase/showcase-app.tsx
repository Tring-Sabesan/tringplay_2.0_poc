"use client";

import { cn } from "@tringplay/utilities";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Columns2,
  Copy,
  LayoutGrid,
  Maximize2,
  Monitor,
  Rows3,
  Search,
  Smartphone,
  Tablet,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

import { ComparisonTable, ThemeExtras } from "./extras";
import { PreviewFrame } from "./preview-frame";

import type {
  ClientSummary,
  PreviewGroup,
  PreviewSpec,
  ShowcaseSettings,
  ThemeOption,
  WidthPreset,
} from "./types";

const RADIUS_CHOICES = ["theme", "0rem", "0.25rem", "0.5rem", "0.75rem", "1rem", "1.5rem"];
const MAX_COMPARE = 3;

/** How the sidebar groups the categories. A group not listed here falls under "More". */
const NAV: { title: string; ids: string[] }[] = [
  {
    title: "Components",
    ids: ["header", "cards", "rails", "headings", "top10", "footer", "hero-look", "background"],
  },
  { title: "Layouts", ids: ["hero-layouts", "details-layouts"] },
  { title: "Brands", ids: ["themes", "clients"] },
];

const PRESETS: { id: WidthPreset; label: string; icon: typeof Monitor }[] = [
  { id: "fluid", label: "Desktop", icon: Monitor },
  { id: "tablet", label: "Tablet", icon: Tablet },
  { id: "mobile", label: "Mobile", icon: Smartphone },
];

const GRID: Record<number, string> = {
  1: "grid-cols-1",
  2: "grid-cols-1 xl:grid-cols-2",
  3: "grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3",
};

const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-amber-400";
const ICON_BUTTON = cn(
  "flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-white/10 hover:text-zinc-50 disabled:cursor-not-allowed disabled:opacity-30",
  FOCUS,
);

const shortName = (title: string) => title.split(" – ")[1] ?? title;

function Select({
  label,
  value,
  onChange,
  children,
}: Readonly<{
  label: string;
  value: string;
  onChange: (v: string) => void;
  children: React.ReactNode;
}>) {
  return (
    <label className="flex items-center gap-2 text-xs text-zinc-400">
      {label}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          "h-8 cursor-pointer rounded-lg bg-white/5 px-2 text-xs text-zinc-100 transition-colors hover:bg-white/10 [&>option]:bg-zinc-900",
          FOCUS,
        )}
      >
        {children}
      </select>
    </label>
  );
}

function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: Readonly<{
  label: string;
  value: T;
  options: readonly { id: T; label: string; icon: typeof Monitor }[];
  onChange: (v: T) => void;
}>) {
  return (
    <div className="flex rounded-lg bg-white/5 p-0.5" role="group" aria-label={label}>
      {options.map(({ id, label: text, icon: Icon }) => (
        <button
          key={id}
          type="button"
          onClick={() => onChange(id)}
          aria-pressed={value === id}
          aria-label={text}
          title={text}
          className={cn(
            "flex h-7 w-9 cursor-pointer items-center justify-center rounded-md transition-colors",
            value === id ? "bg-white/15 text-zinc-50" : "text-zinc-500 hover:text-zinc-200",
            FOCUS,
          )}
        >
          <Icon className="size-3.5" />
        </button>
      ))}
    </div>
  );
}

function CopyKeyword({ keyword }: Readonly<{ keyword: string }>) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(t);
  }, [copied]);
  return (
    <button
      type="button"
      onClick={() => void navigator.clipboard.writeText(keyword).then(() => setCopied(true))}
      title="Copy"
      className={cn(
        "flex max-w-full cursor-pointer items-center gap-1.5 rounded-md bg-white/5 px-2 py-1 font-mono text-[11px] text-zinc-400 transition-colors hover:bg-white/10 hover:text-zinc-100",
        FOCUS,
      )}
    >
      <span className="truncate">{keyword}</span>
      {copied ? (
        <Check className="size-3 shrink-0 text-emerald-400" />
      ) : (
        <Copy className="size-3 shrink-0" />
      )}
    </button>
  );
}

function Tile({
  spec,
  settings,
  preset,
  compared,
  compareFull,
  onExpand,
  onCompare,
}: Readonly<{
  spec: PreviewSpec;
  settings: ShowcaseSettings;
  preset: WidthPreset;
  compared: boolean;
  compareFull: boolean;
  onExpand: () => void;
  onCompare: () => void;
}>) {
  return (
    <article
      className={cn(
        "flex min-w-0 flex-col overflow-hidden rounded-2xl bg-white/[0.03] ring-1 transition-shadow",
        compared ? "ring-amber-400/70" : "ring-white/10 hover:ring-white/25",
      )}
    >
      <div className="bg-black">
        <PreviewFrame spec={spec} settings={settings} preset={preset} />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center gap-2">
          <h3 className="mr-auto truncate text-[15px] font-semibold text-zinc-50">
            {shortName(spec.title)}
          </h3>
          <button
            type="button"
            onClick={onCompare}
            disabled={!compared && compareFull}
            aria-pressed={compared}
            aria-label={compared ? "Remove from compare" : "Add to compare"}
            title={compared ? "Remove from compare" : "Add to compare"}
            className={cn(
              ICON_BUTTON,
              compared && "bg-amber-400 text-zinc-950 hover:bg-amber-300 hover:text-zinc-950",
            )}
          >
            {compared ? <Check className="size-4" /> : <Columns2 className="size-4" />}
          </button>
          <button
            type="button"
            onClick={onExpand}
            aria-label="Open full screen"
            title="Open full screen"
            className={ICON_BUTTON}
          >
            <Maximize2 className="size-4" />
          </button>
        </div>
        <p className="text-[13px] leading-relaxed text-zinc-400">{spec.description}</p>
        <div className="mt-auto flex pt-1">
          <CopyKeyword keyword={spec.keyword} />
        </div>
      </div>
    </article>
  );
}

function Overlay({
  specs,
  settings,
  preset,
  onPreset,
  onClose,
  onStep,
}: Readonly<{
  specs: PreviewSpec[];
  settings: ShowcaseSettings;
  preset: WidthPreset;
  onPreset: (p: WidthPreset) => void;
  onClose: () => void;
  /** Move to the previous or next preview of the category; only for a single preview. */
  onStep?: (by: 1 | -1) => void;
}>) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") onStep?.(-1);
      if (e.key === "ArrowRight") onStep?.(1);
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose, onStep]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-zinc-950" role="dialog" aria-modal="true">
      <div className="flex h-14 shrink-0 items-center gap-4 px-5">
        <h2 className="truncate text-sm font-semibold text-zinc-50">
          {specs.length > 1 ? `Comparing ${specs.length} previews` : specs[0]?.title}
        </h2>
        <div className="ml-auto flex items-center gap-3">
          {onStep && (
            <div className="flex">
              <button
                type="button"
                onClick={() => onStep(-1)}
                aria-label="Previous"
                title="Previous (←)"
                className={ICON_BUTTON}
              >
                <ChevronLeft className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => onStep(1)}
                aria-label="Next"
                title="Next (→)"
                className={ICON_BUTTON}
              >
                <ChevronRight className="size-4" />
              </button>
            </div>
          )}
          <Segmented label="Preview width" value={preset} options={PRESETS} onChange={onPreset} />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            title="Close (Esc)"
            className={ICON_BUTTON}
          >
            <X className="size-4" />
          </button>
        </div>
      </div>
      <div
        className="grid min-h-0 flex-1 gap-4 px-5 pb-5"
        style={{ gridTemplateColumns: `repeat(${specs.length}, minmax(0, 1fr))` }}
      >
        {specs.map((spec) => (
          <div key={spec.id} className="flex min-h-0 min-w-0 flex-col">
            <div className="mb-2 flex items-baseline gap-2">
              <span className="text-xs font-semibold text-zinc-200">{spec.title}</span>
              <code className="text-[11px] text-amber-300/80">{spec.keyword}</code>
            </div>
            <div
              key={spec.id}
              className={cn(
                "min-h-0 flex-1 overflow-hidden rounded-xl bg-black ring-1 ring-white/5",
                spec.auto && "flex items-start",
              )}
            >
              <PreviewFrame spec={spec} settings={settings} preset={preset} fill={!spec.auto} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ShowcaseApp({
  groups,
  themes,
  clients,
  fonts,
}: Readonly<{
  groups: PreviewGroup[];
  themes: ThemeOption[];
  clients: ClientSummary[];
  fonts: readonly string[];
}>) {
  const [settings, setSettings] = useState<ShowcaseSettings>({
    theme: themes[0]?.id ?? "",
    font: "theme",
    radius: "theme",
  });
  const [preset, setPreset] = useState<WidthPreset>("fluid");
  const [stacked, setStacked] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(groups.map((g) => [g.id, g.stackedByDefault])),
  );
  const [expanded, setExpanded] = useState<PreviewSpec[] | null>(null);
  const [compare, setCompare] = useState<PreviewSpec[]>([]);
  const [active, setActive] = useState(groups[0]?.id ?? "");
  const [query, setQuery] = useState("");
  const scroller = useRef<HTMLElement>(null);

  const total = useMemo(() => groups.reduce((n, g) => n + g.specs.length, 0), [groups]);
  const group = groups.find((g) => g.id === active) ?? groups[0];

  // The open category is kept in the address, so a reload or a shared link lands on it.
  useEffect(() => {
    const read = () => {
      const id = window.location.hash.slice(1);
      if (groups.some((g) => g.id === id)) setActive(id);
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [groups]);

  const open = (id: string) => {
    setActive(id);
    window.history.replaceState(window.history.state, "", `#${id}`);
    scroller.current?.scrollTo({ top: 0 });
  };

  const toggleCompare = (spec: PreviewSpec) =>
    setCompare((list) =>
      list.some((s) => s.id === spec.id)
        ? list.filter((s) => s.id !== spec.id)
        : list.length < MAX_COMPARE
          ? [...list, spec]
          : list,
    );

  if (!group) return null;

  const matches = (g: PreviewGroup) => {
    const q = query.trim().toLowerCase();
    return !q || [g.title, ...g.specs.map((s) => s.title)].some((t) => t.toLowerCase().includes(q));
  };
  const listed = new Set(NAV.flatMap((n) => n.ids));
  const nav = [
    ...NAV.map((n) => ({
      title: n.title,
      items: n.ids.flatMap((id) => groups.filter((g) => g.id === id && matches(g))),
    })),
    { title: "More", items: groups.filter((g) => !listed.has(g.id) && matches(g)) },
  ].filter((n) => n.items.length > 0);

  const isStacked = stacked[group.id] ?? false;
  const locked = group.specs.length > 0 && group.specs.every((s) => s.lockTheme);
  const step =
    expanded?.length === 1
      ? (by: 1 | -1) =>
          setExpanded((current) => {
            const i = group.specs.findIndex((s) => s.id === current?.[0]?.id);
            const next = group.specs[(i + by + group.specs.length) % group.specs.length];
            return next ? [next] : current;
          })
      : undefined;

  return (
    <div className="flex h-dvh flex-col bg-zinc-950 text-zinc-100 antialiased selection:bg-amber-400/30 md:flex-row">
      <aside className="flex shrink-0 flex-col gap-3 border-white/10 max-md:border-b md:w-56 md:border-r">
        <div className="px-4 pt-4">
          <p className="text-sm font-semibold tracking-tight">Design showcase</p>
          <p className="text-xs text-zinc-500">{total} live previews</p>
        </div>
        <label className="relative mx-3 block">
          <Search className="pointer-events-none absolute top-2 left-2.5 size-3.5 text-zinc-500" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Find a component"
            aria-label="Find a component"
            className={cn(
              "h-8 w-full rounded-lg bg-white/5 pr-2 pl-8 text-xs text-zinc-100 placeholder:text-zinc-500",
              FOCUS,
            )}
          />
        </label>
        <nav
          aria-label="Categories"
          className="flex min-h-0 gap-1 px-3 pb-3 max-md:overflow-x-auto md:flex-1 md:flex-col md:gap-5 md:overflow-y-auto"
        >
          {nav.length === 0 && <p className="px-2 text-xs text-zinc-500">No matches.</p>}
          {nav.map((n) => (
            <div key={n.title} className="flex gap-1 md:flex-col md:gap-0.5">
              <p className="px-2 pb-1 text-[11px] font-medium text-zinc-500 max-md:hidden">
                {n.title}
              </p>
              {n.items.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => open(g.id)}
                  aria-current={group.id === g.id ? "page" : undefined}
                  className={cn(
                    "flex shrink-0 cursor-pointer items-center justify-between gap-3 rounded-lg px-2.5 py-1.5 text-left text-[13px] transition-colors",
                    group.id === g.id
                      ? "bg-amber-400/15 font-medium text-amber-200"
                      : "text-zinc-400 hover:bg-white/5 hover:text-zinc-100",
                    FOCUS,
                  )}
                >
                  {g.title}
                  <span className="text-[11px] tabular-nums opacity-60">{g.specs.length}</span>
                </button>
              ))}
            </div>
          ))}
        </nav>
      </aside>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <div className="flex min-h-14 shrink-0 flex-wrap items-center gap-x-5 gap-y-2 border-b border-white/10 px-6 py-2.5">
          {locked ? (
            <p className="mr-auto text-xs text-zinc-500">
              These previews use their own theme, font and radius.
            </p>
          ) : (
            <div className="mr-auto flex flex-wrap items-center gap-x-5 gap-y-2">
              <div className="flex items-center gap-1.5" role="group" aria-label="Theme">
                {themes.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSettings((s) => ({ ...s, theme: t.id }))}
                    aria-pressed={settings.theme === t.id}
                    aria-label={`Theme: ${t.label}`}
                    title={t.label}
                    className={cn(
                      "size-6 cursor-pointer rounded-full ring-offset-2 ring-offset-zinc-950 transition-transform hover:scale-110",
                      settings.theme === t.id ? "ring-2 ring-zinc-100" : "ring-1 ring-white/20",
                      FOCUS,
                    )}
                    style={{
                      background: `linear-gradient(135deg, ${t.colors.primary} 50%, ${t.colors.background} 50%)`,
                    }}
                  />
                ))}
                <span className="ml-1.5 text-xs text-zinc-300">
                  {themes.find((t) => t.id === settings.theme)?.label}
                </span>
              </div>
              <Select
                label="Font"
                value={settings.font}
                onChange={(font) =>
                  setSettings((s) => ({ ...s, font: font as ShowcaseSettings["font"] }))
                }
              >
                <option value="theme">Theme default</option>
                {fonts.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </Select>
              <Select
                label="Radius"
                value={settings.radius}
                onChange={(radius) => setSettings((s) => ({ ...s, radius }))}
              >
                {RADIUS_CHOICES.map((r) => (
                  <option key={r} value={r}>
                    {r === "theme" ? "Theme default" : r}
                  </option>
                ))}
              </Select>
            </div>
          )}
          <Segmented label="Preview width" value={preset} options={PRESETS} onChange={setPreset} />
          <Segmented
            label="Arrangement"
            value={isStacked ? "list" : "grid"}
            options={[
              { id: "grid", label: "Grid", icon: LayoutGrid },
              { id: "list", label: "One per row", icon: Rows3 },
            ]}
            onChange={(v) => setStacked((m) => ({ ...m, [group.id]: v === "list" }))}
          />
        </div>

        <main ref={scroller} className="min-h-0 flex-1 overflow-y-auto px-6 pt-6 pb-28">
          <div className="mx-auto max-w-[1600px]">
            <header className="mb-6">
              <h1 className="text-2xl font-semibold tracking-tight text-zinc-50">{group.title}</h1>
              <p className="mt-1 max-w-2xl text-sm leading-relaxed text-zinc-400">{group.blurb}</p>
              <p className="mt-2 font-mono text-[11px] text-zinc-500">{group.config}</p>
            </header>

            {group.id === "themes" && <ThemeExtras themes={themes} fonts={fonts} />}
            {group.id === "clients" && <ComparisonTable clients={clients} />}

            <div className={cn("grid items-stretch gap-5", isStacked ? GRID[1] : GRID[group.cols])}>
              {group.specs.map((spec) => (
                <Tile
                  key={spec.id}
                  spec={spec}
                  settings={settings}
                  preset={preset}
                  compared={compare.some((s) => s.id === spec.id)}
                  compareFull={compare.length >= MAX_COMPARE}
                  onExpand={() => setExpanded([spec])}
                  onCompare={() => toggleCompare(spec)}
                />
              ))}
            </div>

            {group.unsupported.length > 0 && (
              <div className="mt-8 rounded-xl bg-amber-400/5 p-5">
                <p className="text-xs font-semibold text-amber-300">Unsupported: not in the code</p>
                <ul className="mt-2 grid gap-1 text-xs text-zinc-400">
                  {group.unsupported.map((u) => (
                    <li key={u.keyword}>
                      {u.title} <code className="text-zinc-500">({u.keyword})</code>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </main>
      </div>

      {compare.length > 0 && (
        <div className="fixed inset-x-0 bottom-5 z-40 flex justify-center px-4">
          <div className="flex items-center gap-3 rounded-full bg-zinc-100 py-2 pr-2 pl-5 text-zinc-950 shadow-2xl shadow-black/60">
            <span className="text-xs font-semibold">Compare</span>
            <div className="flex gap-1.5">
              {compare.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => toggleCompare(s)}
                  title="Remove"
                  className="flex cursor-pointer items-center gap-1 rounded-full bg-zinc-200 px-2.5 py-1 text-[11px] transition-colors hover:bg-zinc-300"
                >
                  {s.title}
                  <X className="size-3" />
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setCompare([])}
              className="cursor-pointer text-[11px] text-zinc-500 transition-colors hover:text-zinc-900"
            >
              Clear
            </button>
            <button
              type="button"
              disabled={compare.length < 2}
              onClick={() => setExpanded(compare)}
              className="cursor-pointer rounded-full bg-zinc-950 px-4 py-2 text-xs font-semibold text-zinc-50 transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {compare.length < 2 ? "Pick 2–3" : `View ${compare.length} side by side`}
            </button>
          </div>
        </div>
      )}

      {expanded && (
        <Overlay
          specs={expanded}
          settings={settings}
          preset={preset}
          onPreset={setPreset}
          onClose={() => setExpanded(null)}
          onStep={step}
        />
      )}
    </div>
  );
}

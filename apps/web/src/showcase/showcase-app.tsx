"use client";

import { cn } from "@tringplay/utilities";
import {
  Check,
  Columns2,
  Maximize2,
  Monitor,
  Moon,
  Rows3,
  Smartphone,
  Sun,
  Tablet,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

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

const PRESETS: { id: WidthPreset; label: string; icon: typeof Monitor }[] = [
  { id: "fluid", label: "Desktop", icon: Monitor },
  { id: "tablet", label: "Tablet", icon: Tablet },
  { id: "mobile", label: "Mobile", icon: Smartphone },
];

const GRID: Record<number, string> = {
  1: "grid-cols-1",
  2: "grid-cols-1 xl:grid-cols-2",
  3: "grid-cols-1 md:grid-cols-2 2xl:grid-cols-3",
};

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
    <label className="flex items-center gap-2 text-[11px] text-zinc-500">
      {label}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="cursor-pointer rounded-md bg-zinc-900 px-2 py-1.5 text-xs text-zinc-100 transition-colors outline-none hover:bg-zinc-800 focus-visible:ring-2 focus-visible:ring-violet-400"
      >
        {children}
      </select>
    </label>
  );
}

function PresetToggle({
  value,
  onChange,
}: Readonly<{ value: WidthPreset; onChange: (p: WidthPreset) => void }>) {
  return (
    <div className="flex rounded-md bg-zinc-900 p-0.5" role="group" aria-label="Preview width">
      {PRESETS.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          type="button"
          onClick={() => onChange(id)}
          aria-pressed={value === id}
          title={label}
          className={cn(
            "flex cursor-pointer items-center gap-1.5 rounded px-2.5 py-1.5 text-xs transition-colors",
            value === id ? "bg-zinc-700 text-zinc-50" : "text-zinc-500 hover:text-zinc-200",
          )}
        >
          <Icon className="size-3.5" />
          <span className="max-lg:hidden">{label}</span>
        </button>
      ))}
    </div>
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
    <article className="group/tile min-w-0">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold tracking-tight text-zinc-50">{spec.title}</h3>
          <code className="text-[11px] text-violet-300/80">{spec.keyword}</code>
        </div>
        <div className="flex shrink-0 gap-1 opacity-70 transition-opacity group-hover/tile:opacity-100">
          <button
            type="button"
            onClick={onCompare}
            disabled={!compared && compareFull}
            aria-pressed={compared}
            title={compared ? "Remove from compare" : "Add to compare"}
            className={cn(
              "flex size-8 cursor-pointer items-center justify-center rounded-md transition-colors disabled:cursor-not-allowed disabled:opacity-30",
              compared
                ? "bg-violet-400 text-zinc-950"
                : "bg-zinc-900 text-zinc-400 hover:text-zinc-100",
            )}
          >
            {compared ? <Check className="size-4" /> : <Columns2 className="size-4" />}
          </button>
          <button
            type="button"
            onClick={onExpand}
            title="Expand"
            className="flex size-8 cursor-pointer items-center justify-center rounded-md bg-zinc-900 text-zinc-400 transition-colors hover:text-zinc-100"
          >
            <Maximize2 className="size-4" />
          </button>
        </div>
      </div>
      <p className="mb-3 min-h-8 text-xs leading-relaxed text-zinc-500">{spec.description}</p>
      <div className="overflow-hidden rounded-xl bg-black shadow-2xl ring-1 shadow-black/50 ring-white/5 transition-shadow group-hover/tile:ring-white/10">
        <PreviewFrame spec={spec} settings={settings} preset={preset} />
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
}: Readonly<{
  specs: PreviewSpec[];
  settings: ShowcaseSettings;
  preset: WidthPreset;
  onPreset: (p: WidthPreset) => void;
  onClose: () => void;
}>) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-zinc-950" role="dialog" aria-modal="true">
      <div className="flex h-14 shrink-0 items-center gap-4 px-5">
        <h2 className="truncate text-sm font-semibold text-zinc-50">
          {specs.length > 1 ? `Comparing ${specs.length} previews` : specs[0]?.title}
        </h2>
        <div className="ml-auto flex items-center gap-3">
          <PresetToggle value={preset} onChange={onPreset} />
          <button
            type="button"
            onClick={onClose}
            title="Close (Esc)"
            className="flex size-8 cursor-pointer items-center justify-center rounded-md bg-zinc-900 text-zinc-400 transition-colors hover:text-zinc-100"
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
              <code className="text-[11px] text-violet-300/80">{spec.keyword}</code>
            </div>
            <div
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

  const total = useMemo(() => groups.reduce((n, g) => n + g.specs.length, 0), [groups]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-35% 0px -60% 0px" },
    );
    for (const g of groups) {
      const el = document.getElementById(g.id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, [groups]);

  const goTo = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

  const toggleCompare = (spec: PreviewSpec) =>
    setCompare((list) =>
      list.some((s) => s.id === spec.id)
        ? list.filter((s) => s.id !== spec.id)
        : list.length < MAX_COMPARE
          ? [...list, spec]
          : list,
    );

  const themeLocked = (spec: PreviewSpec) => spec.lockTheme;

  return (
    <div className="min-h-dvh scroll-smooth bg-zinc-950 text-zinc-100 antialiased selection:bg-violet-400/30">
      <header className="sticky top-0 z-40 bg-zinc-950/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1760px] flex-wrap items-center gap-x-6 gap-y-3 px-6 py-3">
          <div className="mr-auto">
            <p className="text-sm font-semibold tracking-tight">TringPlay 2.0</p>
            <p className="text-[11px] text-zinc-500">Design showcase</p>
          </div>
          <Select
            label="Theme"
            value={settings.theme}
            onChange={(theme) => setSettings((s) => ({ ...s, theme }))}
          >
            {themes.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </Select>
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
          <PresetToggle value={preset} onChange={setPreset} />
          <div
            className="flex rounded-md bg-zinc-900 p-0.5"
            role="group"
            aria-label="Colour scheme"
          >
            <button
              type="button"
              aria-pressed
              className="flex cursor-default items-center gap-1.5 rounded bg-zinc-700 px-2.5 py-1.5 text-xs text-zinc-50"
            >
              <Moon className="size-3.5" />
              Dark
            </button>
            <button
              type="button"
              disabled
              title="Not supported: the design tokens define one dark palette and no light one."
              className="flex cursor-not-allowed items-center gap-1.5 rounded px-2.5 py-1.5 text-xs text-zinc-600"
            >
              <Sun className="size-3.5" />
              Light
            </button>
          </div>
        </div>
        <nav
          aria-label="Sections"
          className="mx-auto flex max-w-[1760px] [scrollbar-width:none] gap-1 overflow-x-auto px-5 pb-2"
        >
          {groups.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => goTo(g.id)}
              className={cn(
                "shrink-0 cursor-pointer rounded-full px-3.5 py-1.5 text-xs transition-colors",
                active === g.id ? "bg-zinc-100 text-zinc-950" : "text-zinc-500 hover:text-zinc-200",
              )}
            >
              {g.title}
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-[1760px] px-6 pb-40">
        <section className="py-20">
          <p className="text-xs font-semibold tracking-[0.2em] text-violet-300/80 uppercase">
            Design system
          </p>
          <h1 className="mt-4 max-w-3xl text-5xl font-bold tracking-tight text-balance text-zinc-50">
            Every look TringPlay can ship, side by side.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-zinc-400">
            {total} live previews of the real components, rendered from the same keywords and
            schemas the clients use. Change the theme, font, radius or device width above, expand
            any tile, or tick a few to compare them.
          </p>
        </section>

        {groups.map((g) => {
          const isStacked = stacked[g.id] ?? false;
          return (
            <section key={g.id} id={g.id} className="scroll-mt-32 py-12">
              <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div className="max-w-2xl">
                  <p className="font-mono text-[11px] text-zinc-600">{g.config}</p>
                  <h2 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-50">
                    {g.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-500">{g.blurb}</p>
                </div>
                <div className="flex rounded-md bg-zinc-900 p-0.5" role="group" aria-label="Layout">
                  {[
                    { stackedValue: false, label: "Side by side", icon: Columns2 },
                    { stackedValue: true, label: "Stacked", icon: Rows3 },
                  ].map(({ stackedValue, label, icon: Icon }) => (
                    <button
                      key={label}
                      type="button"
                      onClick={() => setStacked((m) => ({ ...m, [g.id]: stackedValue }))}
                      aria-pressed={isStacked === stackedValue}
                      className={cn(
                        "flex cursor-pointer items-center gap-1.5 rounded px-3 py-1.5 text-xs transition-colors",
                        isStacked === stackedValue
                          ? "bg-zinc-700 text-zinc-50"
                          : "text-zinc-500 hover:text-zinc-200",
                      )}
                    >
                      <Icon className="size-3.5" />
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {g.id === "themes" && <ThemeExtras themes={themes} fonts={fonts} />}
              {g.id === "clients" && <ComparisonTable clients={clients} />}

              <div className={cn("grid gap-x-8 gap-y-14", isStacked ? GRID[1] : GRID[g.cols])}>
                {g.specs.map((spec) => (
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

              {g.unsupported.length > 0 && (
                <div className="mt-10 rounded-xl bg-amber-400/5 p-5">
                  <p className="text-xs font-semibold text-amber-300">
                    Unsupported — not in the code
                  </p>
                  <ul className="mt-2 grid gap-1 text-xs text-zinc-500">
                    {g.unsupported.map((u) => (
                      <li key={u.keyword}>
                        {u.title} <code className="text-zinc-600">({u.keyword})</code>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {g.specs.some(themeLocked) && g.id !== "themes" && (
                <p className="mt-6 text-[11px] text-zinc-600">
                  These previews keep their own theme, so the theme, font and radius controls do not
                  apply.
                </p>
              )}
            </section>
          );
        })}
      </main>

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
        />
      )}
    </div>
  );
}

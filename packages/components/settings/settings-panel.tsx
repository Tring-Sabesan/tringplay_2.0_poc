"use client";

import { type SettingsSection, type VideoQuality } from "@tringplay/constants";
import { useSettingsStore } from "@tringplay/hooks";
import Link from "next/link";
import { useSyncExternalStore } from "react";

import { Segmented, SettingRow, Switch } from "./setting-controls";

const QUALITY_OPTIONS: readonly { value: VideoQuality; label: string }[] = [
  { value: "auto", label: "Auto" },
  { value: "data-saver", label: "Data saver" },
  { value: "high", label: "High" },
];

/** false on the server and during hydration, true afterwards. Saved settings load in the same pass. */
function useIsClient() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

function Card({ title, children }: Readonly<{ title: string; children: React.ReactNode }>) {
  return (
    <section aria-label={title} className="rounded-xl border border-border bg-card px-5 sm:px-6">
      <h2 className="border-b border-border py-4 text-xs font-bold tracking-widest text-muted-foreground uppercase">
        {title}
      </h2>
      <div className="divide-y divide-border">{children}</div>
    </section>
  );
}

function PlaybackSection() {
  const { autoplayNext, captions, quality, setSetting } = useSettingsStore();
  return (
    <Card title="Playback">
      <SettingRow title="Autoplay next video" description="Start the next story when one finishes.">
        {({ labelId }) => (
          <Switch
            labelId={labelId}
            checked={autoplayNext}
            onChange={(v) => setSetting("autoplayNext", v)}
          />
        )}
      </SettingRow>
      <SettingRow title="Captions" description="Show captions by default when a video has them.">
        {({ labelId }) => (
          <Switch
            labelId={labelId}
            checked={captions}
            onChange={(v) => setSetting("captions", v)}
          />
        )}
      </SettingRow>
      <SettingRow title="Video quality" description="Data saver uses less mobile data.">
        {({ labelId }) => (
          <Segmented
            labelId={labelId}
            value={quality}
            options={QUALITY_OPTIONS}
            onChange={(v) => setSetting("quality", v)}
          />
        )}
      </SettingRow>
    </Card>
  );
}

function DisplaySection() {
  const { autoplayHero, setSetting } = useSettingsStore();
  return (
    <Card title="Display">
      <SettingRow
        title="Autoplay featured carousel"
        description="Move through the featured stories on the home page automatically."
      >
        {({ labelId }) => (
          <Switch
            labelId={labelId}
            checked={autoplayHero}
            onChange={(v) => setSetting("autoplayHero", v)}
          />
        )}
      </SettingRow>
    </Card>
  );
}

function AccountSection() {
  return (
    <Card title="Account">
      <SettingRow title="Profile" description="See the account you are signed in with.">
        {() => (
          <Link
            href="/profile"
            className="tp-btn shrink-0 rounded-lg border border-border px-3.5 py-2 text-xs font-semibold hover:bg-secondary"
          >
            View profile
          </Link>
        )}
      </SettingRow>
    </Card>
  );
}

const SECTIONS: Record<SettingsSection, () => React.ReactNode> = {
  playback: PlaybackSection,
  display: DisplaySection,
  account: AccountSection,
};

/** Viewer settings. `sections` (from client.json) picks which cards show, and in what order. */
export function SettingsPanel({ sections }: Readonly<{ sections: readonly SettingsSection[] }>) {
  const ready = useIsClient();
  const reset = useSettingsStore((s) => s.reset);
  return (
    <div
      aria-busy={!ready}
      className={ready ? "grid gap-5 transition-opacity" : "grid gap-5 opacity-0"}
    >
      {sections.map((id) => {
        const Section = SECTIONS[id];
        return <Section key={id} />;
      })}
      <div className="flex items-center justify-between gap-4 text-[13px] text-muted-foreground">
        <p>Saved on this device only.</p>
        <button
          type="button"
          onClick={reset}
          className="tp-btn cursor-pointer rounded-lg border border-border px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-secondary"
        >
          Reset to defaults
        </button>
      </div>
    </div>
  );
}

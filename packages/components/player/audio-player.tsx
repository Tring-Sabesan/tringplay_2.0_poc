"use client";

import { cn } from "@tringplay/utilities";
import { Pause, Play, RotateCcw, RotateCw, Volume2, VolumeX } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const RATES = [1, 1.25, 1.5, 2, 0.75] as const;

function clock(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const s = Math.floor(sec);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = String(s % 60).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${r}` : `${m}:${r}`;
}

type AudioPlayerProps = {
  src: string;
  title: string;
  /** The show / series the episode belongs to. */
  subtitle?: string;
  image: string;
  autoplay: boolean;
  onEnded?: () => void;
};

/**
 * Podcast player: blurred artwork backdrop, a large cover, one big play button, skip back/forward,
 * a seek bar with elapsed and remaining time, playback speed and mute. It drives a plain `<audio>`
 * element, so the media provider's URL is used as given.
 */
export function AudioPlayer({
  src,
  title,
  subtitle,
  image,
  autoplay,
  onEnded,
}: Readonly<AudioPlayerProps>) {
  const ref = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [muted, setMuted] = useState(false);
  const [rateIndex, setRateIndex] = useState(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (ref.current) ref.current.playbackRate = RATES[rateIndex] ?? 1;
  }, [rateIndex]);

  const toggle = () => {
    const a = ref.current;
    if (!a) return;
    if (a.paused) void a.play().catch(() => setPlaying(false));
    else a.pause();
  };
  const skip = (by: number) => {
    const a = ref.current;
    if (!a) return;
    a.currentTime = Math.min(Math.max(0, a.currentTime + by), a.duration || a.currentTime + by);
  };
  const pct = duration > 0 ? (time / duration) * 100 : 0;
  const rate = RATES[rateIndex] ?? 1;

  const round =
    "tp-btn grid cursor-pointer place-items-center rounded-full text-foreground transition-colors hover:bg-foreground/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

  return (
    <div className="relative isolate grid size-full place-items-center overflow-hidden p-5 sm:p-8">
      <Image
        src={image}
        alt=""
        fill
        sizes="100vw"
        className="-z-20 scale-125 object-cover opacity-40 blur-3xl"
      />
      <div className="absolute inset-0 -z-10 bg-linear-to-b from-background/40 via-background/70 to-background" />

      <div className="grid w-full max-w-md justify-items-center gap-7">
        <div className="relative aspect-square w-full max-w-72 overflow-hidden rounded-3xl bg-secondary shadow-2xl ring-1 shadow-black/60 ring-foreground/10 sm:max-w-80">
          <Image
            src={image}
            alt=""
            fill
            priority
            sizes="320px"
            className={cn(
              "object-cover transition-transform duration-[1400ms] ease-out",
              playing ? "scale-105" : "scale-100",
            )}
          />
        </div>

        <div className="w-full text-center">
          {subtitle && (
            <p className="text-[11px] font-semibold tracking-[0.2em] text-primary uppercase">
              {subtitle}
            </p>
          )}
          <h2 className="mt-1.5 text-xl leading-tight font-extrabold tracking-tight text-balance sm:text-2xl">
            {title}
          </h2>
        </div>

        <div className="grid w-full gap-1.5">
          <input
            type="range"
            min={0}
            max={duration || 0}
            step={0.1}
            value={Math.min(time, duration || 0)}
            disabled={!ready}
            onChange={(e) => {
              const a = ref.current;
              if (a) a.currentTime = Number(e.target.value);
              setTime(Number(e.target.value));
            }}
            aria-label="Seek"
            aria-valuetext={`${clock(time)} of ${clock(duration)}`}
            style={{
              background: `linear-gradient(to right, var(--primary) ${pct}%, color-mix(in oklab, var(--foreground) 18%, transparent) ${pct}%)`,
            }}
            className="h-1.5 w-full cursor-pointer appearance-none rounded-full disabled:cursor-default [&::-moz-range-thumb]:size-3.5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-foreground [&::-webkit-slider-thumb]:size-3.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-foreground [&::-webkit-slider-thumb]:shadow-md"
          />
          <div className="flex justify-between text-xs text-muted-foreground tabular-nums">
            <span>{clock(time)}</span>
            <span>-{clock(Math.max(0, duration - time))}</span>
          </div>
        </div>

        <div className="flex items-center justify-center gap-3 sm:gap-5">
          <button
            type="button"
            onClick={() => setRateIndex((i) => (i + 1) % RATES.length)}
            aria-label={`Playback speed ${rate}x. Change speed`}
            className={cn(round, "h-10 min-w-12 px-2 text-sm font-bold tabular-nums")}
          >
            {rate}x
          </button>
          <button
            type="button"
            onClick={() => skip(-15)}
            aria-label="Back 15 seconds"
            className={cn(round, "relative size-11")}
          >
            <RotateCcw className="size-6" />
            <span className="absolute text-[9px] font-extrabold">15</span>
          </button>
          <button
            type="button"
            onClick={toggle}
            aria-label={playing ? "Pause" : "Play"}
            className="tp-btn grid size-16 cursor-pointer place-items-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-black/40 transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-95 sm:size-[72px]"
          >
            {playing ? (
              <Pause className="size-7 fill-current" />
            ) : (
              <Play className="size-7 translate-x-0.5 fill-current" />
            )}
          </button>
          <button
            type="button"
            onClick={() => skip(30)}
            aria-label="Forward 30 seconds"
            className={cn(round, "relative size-11")}
          >
            <RotateCw className="size-6" />
            <span className="absolute text-[9px] font-extrabold">30</span>
          </button>
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? "Unmute" : "Mute"}
            aria-pressed={muted}
            className={cn(round, "size-10")}
          >
            {muted ? <VolumeX className="size-5" /> : <Volume2 className="size-5" />}
          </button>
        </div>
      </div>

      <audio
        ref={ref}
        src={src}
        autoPlay={autoplay}
        muted={muted}
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => {
          setDuration(e.currentTarget.duration);
          setReady(true);
        }}
        onDurationChange={(e) => setDuration(e.currentTarget.duration)}
        onEnded={onEnded}
        aria-label={`Play ${title}`}
      />
    </div>
  );
}

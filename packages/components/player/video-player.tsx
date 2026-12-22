"use client";

import { cn } from "@tringplay/utilities";
import {
  Maximize,
  Minimize,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

const RATES = [1, 1.25, 1.5, 2, 0.75] as const;
/** Controls fade out this long after the last pointer move while playing. */
const IDLE_MS = 2800;

function clock(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const s = Math.floor(sec);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = String(s % 60).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${r}` : `${m}:${r}`;
}

type VideoPlayerProps = {
  src: string;
  title: string;
  poster: string;
  autoplay: boolean;
  /** A live stream: no seek bar or skipping, a LIVE tag instead of the time. */
  live?: boolean;
  onEnded?: () => void;
};

/**
 * Video player on a plain `<video>`: tap or click to play and pause, a big play button while paused,
 * and a control bar (seek with a buffered track, elapsed / remaining time, skip back 10 / forward 10,
 * volume, speed, fullscreen) that hides while playing. Keys: space/K play, left/right seek,
 * M mute, F fullscreen. The provider's URL is used as given.
 */
export function VideoPlayer({
  src,
  title,
  poster,
  autoplay,
  live,
  onEnded,
}: Readonly<VideoPlayerProps>) {
  const box = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const idle = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [buffered, setBuffered] = useState(0);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [rateIndex, setRateIndex] = useState(0);
  const [full, setFull] = useState(false);
  const [shown, setShown] = useState(true);
  const [waiting, setWaiting] = useState(false);

  const wake = useCallback(() => {
    setShown(true);
    if (idle.current) clearTimeout(idle.current);
    idle.current = setTimeout(() => setShown(false), IDLE_MS);
  }, []);

  useEffect(() => () => void (idle.current && clearTimeout(idle.current)), []);
  useEffect(() => {
    if (video.current) video.current.playbackRate = RATES[rateIndex] ?? 1;
  }, [rateIndex]);
  useEffect(() => {
    const on = () => setFull(document.fullscreenElement === box.current);
    document.addEventListener("fullscreenchange", on);
    return () => document.removeEventListener("fullscreenchange", on);
  }, []);

  const toggle = () => {
    const v = video.current;
    if (!v) return;
    if (v.paused) void v.play().catch(() => setPlaying(false));
    else v.pause();
  };
  const skip = (by: number) => {
    const v = video.current;
    if (!v || live) return;
    v.currentTime = Math.min(Math.max(0, v.currentTime + by), v.duration || v.currentTime + by);
  };
  const toggleFull = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void box.current?.requestFullscreen?.();
  };

  // Keys work wherever focus is on the page (the watch page is just the player), except on the
  // controls themselves, which keep their own space / enter / arrow behaviour.
  useEffect(() => {
    const on = (e: globalThis.KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if ((e.target as HTMLElement | null)?.closest("button, input, textarea, select, a, dialog")) {
        return;
      }
      const v = video.current;
      if (!v) return;
      if (e.key === " " || e.key === "k") {
        if (v.paused) void v.play().catch(() => setPlaying(false));
        else v.pause();
      } else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        if (live) return;
        const by = e.key === "ArrowLeft" ? -10 : 10;
        v.currentTime = Math.min(Math.max(0, v.currentTime + by), v.duration || v.currentTime + by);
      } else if (e.key === "m") setMuted((m) => !m);
      else if (e.key === "f") {
        if (document.fullscreenElement) void document.exitFullscreen();
        else void box.current?.requestFullscreen?.();
      } else return;
      e.preventDefault();
      wake();
    };
    document.addEventListener("keydown", on);
    return () => document.removeEventListener("keydown", on);
  }, [live, wake]);

  const pct = duration > 0 ? (time / duration) * 100 : 0;
  const bufPct = duration > 0 ? (buffered / duration) * 100 : 0;
  const rate = RATES[rateIndex] ?? 1;
  const visible = shown || !playing;

  const icon =
    "tp-btn grid size-10 cursor-pointer place-items-center rounded-full text-white transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

  return (
    <div
      ref={box}
      role="group"
      aria-label={`${title} player`}
      onPointerMove={wake}
      onPointerDown={wake}
      onFocus={wake}
      className={cn(
        "group/player relative size-full overflow-hidden bg-black text-white",
        !visible && playing && "cursor-none",
      )}
    >
      <video
        ref={video}
        playsInline
        autoPlay={autoplay}
        poster={poster}
        src={src}
        muted={muted}
        onClick={toggle}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onWaiting={() => setWaiting(true)}
        onPlaying={() => setWaiting(false)}
        onCanPlay={() => setWaiting(false)}
        onTimeUpdate={(e) => {
          const v = e.currentTarget;
          setTime(v.currentTime);
          setBuffered(v.buffered.length > 0 ? v.buffered.end(v.buffered.length - 1) : 0);
        }}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onDurationChange={(e) => setDuration(e.currentTarget.duration)}
        onVolumeChange={(e) => setVolume(e.currentTarget.volume)}
        onEnded={onEnded}
        className="size-full bg-black object-contain"
        aria-label={`Play ${title}`}
      />

      {waiting && playing && (
        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <span className="size-12 animate-spin rounded-full border-4 border-white/25 border-t-primary" />
        </div>
      )}

      {!playing && (
        <button
          type="button"
          onClick={toggle}
          aria-label="Play"
          className="tp-btn absolute top-1/2 left-1/2 grid size-20 -translate-1/2 cursor-pointer place-items-center rounded-full bg-primary text-primary-foreground shadow-2xl shadow-black/50 transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-95 sm:size-24"
        >
          <Play className="size-9 translate-x-0.5 fill-current sm:size-10" />
        </button>
      )}

      <div
        className={cn(
          "absolute inset-x-0 bottom-0 bg-linear-to-t from-black/85 via-black/45 to-transparent px-[clamp(12px,3vw,44px)] pt-16 pb-3 transition-opacity duration-300 sm:pb-4",
          visible ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      >
        {!live && (
          <div className="relative mb-1 flex h-5 items-center">
            <div className="pointer-events-none absolute inset-x-0 h-1 rounded-full bg-white/20">
              <div
                className="absolute inset-y-0 left-0 rounded-full bg-white/30"
                style={{ width: `${bufPct}%` }}
              />
              <div
                className="absolute inset-y-0 left-0 rounded-full bg-primary"
                style={{ width: `${pct}%` }}
              />
              <span
                className="absolute top-1/2 size-3.5 -translate-1/2 rounded-full bg-white shadow-md"
                style={{ left: `${pct}%` }}
              />
            </div>
            <input
              type="range"
              min={0}
              max={duration || 0}
              step={0.1}
              value={Math.min(time, duration || 0)}
              disabled={!duration}
              onChange={(e) => {
                const v = video.current;
                if (v) v.currentTime = Number(e.target.value);
                setTime(Number(e.target.value));
              }}
              aria-label="Seek"
              aria-valuetext={`${clock(time)} of ${clock(duration)}`}
              className="relative h-5 w-full cursor-pointer appearance-none bg-transparent opacity-0 disabled:cursor-default"
            />
          </div>
        )}

        <div className="flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={toggle}
            aria-label={playing ? "Pause" : "Play"}
            className={icon}
          >
            {playing ? (
              <Pause className="size-5 fill-current" />
            ) : (
              <Play className="size-5 fill-current" />
            )}
          </button>
          {!live && (
            <>
              <button
                type="button"
                onClick={() => skip(-10)}
                aria-label="Back 10 seconds"
                className={cn(icon, "relative max-sm:hidden")}
              >
                <RotateCcw className="size-5" />
                <span className="absolute text-[8px] font-extrabold">10</span>
              </button>
              <button
                type="button"
                onClick={() => skip(10)}
                aria-label="Forward 10 seconds"
                className={cn(icon, "relative max-sm:hidden")}
              >
                <RotateCw className="size-5" />
                <span className="absolute text-[8px] font-extrabold">10</span>
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? "Unmute" : "Mute"}
            aria-pressed={muted}
            className={icon}
          >
            {muted || volume === 0 ? (
              <VolumeX className="size-5" />
            ) : (
              <Volume2 className="size-5" />
            )}
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={muted ? 0 : volume}
            onChange={(e) => {
              const v = video.current;
              const next = Number(e.target.value);
              if (v) v.volume = next;
              setMuted(next === 0);
            }}
            aria-label="Volume"
            className="h-1 w-20 cursor-pointer appearance-none rounded-full bg-white/25 accent-white max-sm:hidden [&::-moz-range-thumb]:size-3 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-white [&::-webkit-slider-thumb]:size-3 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white"
          />
          {live ? (
            <span className="ml-2 inline-flex items-center gap-1.5 text-xs font-bold tracking-wider uppercase">
              <span className="size-2 rounded-full bg-destructive" />
              Live
            </span>
          ) : (
            <span className="ml-2 text-xs tabular-nums sm:text-sm">
              {clock(time)} <span className="text-white/60">/ {clock(duration)}</span>
            </span>
          )}
          <span className="flex-1" />
          {!live && (
            <button
              type="button"
              onClick={() => setRateIndex((i) => (i + 1) % RATES.length)}
              aria-label={`Playback speed ${rate}x. Change speed`}
              className={cn(icon, "w-auto min-w-10 px-2 text-sm font-bold tabular-nums")}
            >
              {rate}x
            </button>
          )}
          <button
            type="button"
            onClick={toggleFull}
            aria-label={full ? "Exit full screen" : "Full screen"}
            className={icon}
          >
            {full ? <Minimize className="size-5" /> : <Maximize className="size-5" />}
          </button>
        </div>
      </div>
    </div>
  );
}

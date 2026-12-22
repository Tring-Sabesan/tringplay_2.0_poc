"use client";

import { cn } from "@tringplay/utilities";
import { useEffect, useRef, useState } from "react";

/** Only pointer devices that can hover, and only when the viewer has not asked for less motion. */
const CAN_PLAY = "(hover: hover) and (prefers-reduced-motion: no-preference)";

/**
 * A muted, looping clip that plays over a card's poster while the card is hovered or has keyboard
 * focus. Place it inside a `Thumb` (it fills it) and inside an element with the `group` class.
 * Nothing is downloaded until the first hover, and the clip is removed again on leave.
 */
export function MotionPreview({ src }: Readonly<{ src: string }>) {
  const marker = useRef<HTMLSpanElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [active, setActive] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const card = marker.current?.closest(".group");
    if (!card) return;
    const enter = () => setActive(window.matchMedia(CAN_PLAY).matches);
    const leave = () => {
      setActive(false);
      setPlaying(false);
    };
    card.addEventListener("pointerenter", enter);
    card.addEventListener("pointerleave", leave);
    card.addEventListener("focusin", enter);
    card.addEventListener("focusout", leave);
    return () => {
      card.removeEventListener("pointerenter", enter);
      card.removeEventListener("pointerleave", leave);
      card.removeEventListener("focusin", enter);
      card.removeEventListener("focusout", leave);
    };
  }, []);

  useEffect(() => {
    if (!active) return;
    video.current?.play().catch((error: unknown) => {
      // Autoplay can be refused; the still poster simply stays.
      console.warn("Motion thumbnail did not start", error);
    });
  }, [active]);

  return (
    <>
      <span ref={marker} hidden />
      {active && (
        <video
          ref={video}
          src={src}
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
          tabIndex={-1}
          onPlaying={() => setPlaying(true)}
          className={cn(
            "pointer-events-none absolute inset-0 size-full object-cover transition-opacity duration-300 motion-reduce:transition-none",
            playing ? "opacity-100" : "opacity-0",
          )}
        />
      )}
    </>
  );
}

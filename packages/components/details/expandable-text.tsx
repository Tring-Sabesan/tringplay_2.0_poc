"use client";

import { X } from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState } from "react";

const CLAMP = { 2: "line-clamp-2", 3: "line-clamp-3", 4: "line-clamp-4" } as const;

type ExpandableTextProps = {
  text: string;
  /** Lines shown before the text is cut and "More" appears. */
  lines: keyof typeof CLAMP;
  className?: string;
  /** Heading of the dialog, e.g. the content title. */
  heading: string;
};

/**
 * Text that stops after a few lines. Only when it is really cut off, a "More" button opens the full
 * text in a native modal dialog: a bottom sheet on phones, a centred card on larger screens.
 * The native <dialog> gives focus trapping, Escape to close and an inert page behind it.
 */
export function ExpandableText({
  text,
  lines,
  className = "",
  heading,
}: Readonly<ExpandableTextProps>) {
  const textRef = useRef<HTMLParagraphElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [cutOff, setCutOff] = useState(false);

  // Show "More" only when the clamp really hides something; re-check when the width changes.
  useEffect(() => {
    const el = textRef.current;
    if (!el) return;
    const measure = () => setCutOff(el.scrollHeight > el.clientHeight + 4);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [text, lines]);

  const open = useCallback(() => {
    dialogRef.current?.showModal();
    document.documentElement.style.overflow = "hidden";
  }, []);
  const close = useCallback(() => dialogRef.current?.close(), []);
  const unlock = useCallback(() => {
    document.documentElement.style.overflow = "";
  }, []);
  // Leaving the page while the dialog is open must not leave scrolling locked.
  useEffect(() => unlock, [unlock]);

  return (
    <>
      <div className="min-w-0">
        <p ref={textRef} className={`${CLAMP[lines]} ${className}`}>
          {text}
        </p>
        {cutOff && (
          <button
            type="button"
            onClick={open}
            aria-haspopup="dialog"
            className="mt-1.5 cursor-pointer text-sm font-semibold text-primary hover:underline"
          >
            More
          </button>
        )}
      </div>
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClose={unlock}
        onClick={(e) => {
          // A click on the dimmed backdrop lands on the dialog element itself.
          if (e.target === dialogRef.current) close();
        }}
        className="m-0 mt-auto max-h-[85dvh] w-full max-w-none overflow-y-auto overscroll-contain rounded-t-2xl border border-border bg-card p-0 text-card-foreground backdrop:bg-black/70 sm:m-auto sm:max-w-xl sm:rounded-xl"
      >
        <div className="p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <h2 id={titleId} className="text-xl leading-tight font-extrabold tracking-tight">
              {heading}
            </h2>
            <button
              type="button"
              onClick={close}
              aria-label="Close"
              className="tp-btn -mt-1 -mr-2 grid size-9 shrink-0 cursor-pointer place-items-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground"
            >
              <X className="size-5" />
            </button>
          </div>
          <p className="mt-4 text-sm leading-relaxed whitespace-pre-line text-foreground/80">
            {text}
          </p>
        </div>
      </dialog>
    </>
  );
}

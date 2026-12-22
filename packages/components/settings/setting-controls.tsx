"use client";

import { cn } from "@tringplay/utilities";
import { useId, type ReactNode } from "react";

type RowProps = {
  title: string;
  description: string;
  children: (ids: { labelId: string }) => ReactNode;
};

/** One setting: label + help text on the left, the control on the right. */
export function SettingRow({ title, description, children }: Readonly<RowProps>) {
  const labelId = useId();
  return (
    <div className="flex items-center justify-between gap-6 py-4 max-sm:flex-col max-sm:items-start max-sm:gap-3">
      <div className="min-w-0">
        <p id={labelId} className="text-sm font-semibold">
          {title}
        </p>
        <p className="mt-0.5 text-[13px] text-muted-foreground">{description}</p>
      </div>
      {children({ labelId })}
    </div>
  );
}

type SwitchProps = { checked: boolean; onChange: (checked: boolean) => void; labelId: string };

export function Switch({ checked, onChange, labelId }: Readonly<SwitchProps>) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-labelledby={labelId}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative h-6 w-11 shrink-0 cursor-pointer rounded-full border border-border transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-0",
        checked ? "bg-primary" : "bg-secondary",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "absolute top-0.5 left-0.5 size-[18px] rounded-full bg-foreground transition-transform",
          checked && "translate-x-5 bg-primary-foreground",
        )}
      />
    </button>
  );
}

type SegmentedProps<T extends string> = {
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
  labelId: string;
};

/** Native radios (keyboard arrows work for free) styled as a segmented control. */
export function Segmented<T extends string>({
  value,
  options,
  onChange,
  labelId,
}: Readonly<SegmentedProps<T>>) {
  const name = useId();
  return (
    <div
      role="radiogroup"
      aria-labelledby={labelId}
      className="inline-flex shrink-0 rounded-lg border border-border bg-secondary p-0.5"
    >
      {options.map((o) => (
        <label key={o.value} className="cursor-pointer">
          <input
            type="radio"
            name={name}
            value={o.value}
            checked={value === o.value}
            onChange={() => onChange(o.value)}
            className="peer sr-only"
          />
          <span className="block rounded-md px-3 py-1.5 text-xs font-semibold text-muted-foreground transition-colors peer-checked:bg-primary peer-checked:text-primary-foreground peer-focus-visible:ring-2 peer-focus-visible:ring-ring">
            {o.label}
          </span>
        </label>
      ))}
    </div>
  );
}

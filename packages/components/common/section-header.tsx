import { ChevronLeft, ChevronRight } from "lucide-react";

import { RoundButton } from "./round-button";

type SectionHeaderProps = {
  title: string;
  subtitle?: string;
  live?: boolean;
  onPrev?: () => void;
  onNext?: () => void;
};

export function SectionHeader({
  title,
  subtitle,
  live,
  onPrev,
  onNext,
}: Readonly<SectionHeaderProps>) {
  return (
    <div className="mb-3.5 flex items-end justify-between gap-4 heading-inline:flex-wrap heading-inline:items-baseline heading-inline:justify-start heading-inline:gap-x-3 heading-inline:gap-y-0">
      <div className="heading-inline:contents">
        <h2 className="flex items-center gap-2 text-[19px] font-extrabold tracking-tight heading-inline:order-1 heading-inline:text-[21px] heading-inline:font-bold heading-inline:tracking-normal">
          {live && (
            <span
              aria-hidden="true"
              className="size-[7px] animate-live-pulse rounded-full bg-destructive"
            />
          )}
          {title}
          {live && (
            <span className="rounded-sm border border-border bg-card px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-muted-foreground uppercase">
              Live
            </span>
          )}
        </h2>
        {subtitle && (
          <p className="mt-1 text-xs text-muted-foreground heading-inline:order-3 heading-inline:mt-0.5 heading-inline:basis-full">
            {subtitle}
          </p>
        )}
      </div>
      <div className="flex items-center gap-2 heading-inline:contents">
        <a
          href="#"
          className="mr-1.5 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground max-sm:hidden heading-inline:order-2 heading-inline:mr-0 heading-inline:text-[13px] heading-inline:font-semibold heading-inline:text-primary heading-inline:hover:text-primary/80"
        >
          See all <ChevronRight className="size-3.5" />
        </a>
        {onPrev && onNext && (
          <>
            <RoundButton onClick={onPrev} label={`Scroll ${title} left`}>
              <ChevronLeft className="size-3.5" />
            </RoundButton>
            <RoundButton onClick={onNext} label={`Scroll ${title} right`}>
              <ChevronRight className="size-3.5" />
            </RoundButton>
          </>
        )}
      </div>
    </div>
  );
}

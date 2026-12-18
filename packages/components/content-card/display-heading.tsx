/** Large section title with its text on the right, shared by the `mosaic`, `list` and `wave` displays. */
export function DisplayHeading({
  title,
  subtitle,
}: Readonly<{ title: string; subtitle?: string }>) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
      <h2 className="text-[clamp(28px,4vw,44px)] leading-none font-extrabold tracking-tight">
        {title}
      </h2>
      {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
    </div>
  );
}

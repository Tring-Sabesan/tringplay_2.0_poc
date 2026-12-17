export function Meta({
  category,
  time,
  badge,
}: Readonly<{
  category: string;
  time: string;
  badge?: "breaking" | "developing";
}>) {
  return (
    <div className="mt-2.5 mb-1 flex flex-wrap items-center gap-1.5 text-[10px]">
      {badge === "developing" && (
        <span className="inline-flex items-center gap-1 font-extrabold tracking-wider text-warning uppercase">
          <span className="size-[5px] rounded-full bg-current" />
          Developing
        </span>
      )}
      <span className="font-extrabold tracking-wider text-primary uppercase">{category}</span>
      <span className="text-muted-foreground">{time}</span>
    </div>
  );
}

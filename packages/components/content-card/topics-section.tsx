import { SectionHeader } from "@tringplay/components/common";
import type { SectionOf } from "@tringplay/schemas";

export function TopicsSection({ section }: Readonly<{ section: SectionOf<"topics"> }>) {
  return (
    <section className="py-7">
      <div className="mx-auto max-w-[1440px] px-[clamp(16px,3vw,44px)]">
        <SectionHeader title={section.title} />
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-8">
          {section.items.map((t) => (
            <a
              key={t.name}
              href="#"
              className="flex min-h-16 flex-col justify-end rounded-lg border border-transparent bg-linear-to-br from-secondary to-card px-3.5 py-3 hover:border-border hover:bg-secondary"
            >
              <span className="text-[13px] font-bold">{t.name}</span>
              <span className="text-[10px] text-muted-foreground">{t.sub}</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

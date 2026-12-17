import { Play } from "lucide-react";
import Link from "next/link";

import type { ClientConfig } from "@tringplay/schemas";

export function Footer({ client }: Readonly<{ client: ClientConfig["client"] }>) {
  const { brand, footer, hero, sections, id } = client;
  return (
    <footer className="mt-8 border-t border-border pt-10 pb-7 footer-filled:border-transparent footer-filled:bg-card">
      <div className="mx-auto max-w-[1440px] px-[clamp(16px,3vw,44px)]">
        <div className="flex flex-wrap justify-between gap-10">
          <div>
            <a
              href="#"
              className="inline-flex items-center gap-2 text-[17px] font-extrabold tracking-tight"
            >
              <span className="grid size-[22px] place-items-center rounded-[5px] bg-primary text-primary-foreground">
                <Play className="size-3.5 fill-current" />
              </span>
              {brand.name}
            </a>
            <p className="mt-2.5 max-w-[30ch] text-xs text-muted-foreground">{brand.tagline}</p>
          </div>
          <div className="flex flex-wrap gap-8 sm:gap-14">
            {footer.columns.map((c) => (
              <div key={c.title}>
                <h4 className="mb-3 text-[10px] font-extrabold tracking-widest uppercase">
                  {c.title}
                </h4>
                <ul className="grid gap-2">
                  {c.links.map((l) => {
                    const { label, href } =
                      typeof l === "string" ? { label: l, href: undefined } : l;
                    const cls = "text-xs text-muted-foreground hover:text-foreground";
                    return (
                      <li key={label}>
                        {href ? (
                          <Link href={href} className={cls}>
                            {label}
                          </Link>
                        ) : (
                          <a href="#" className={cls}>
                            {label}
                          </a>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-9 flex flex-wrap justify-between gap-4 border-t border-border pt-[18px] text-[10px] text-muted-foreground">
          <span>© 2026 {brand.name}. Powered by TringPlay 2.0</span>
          <span>
            Config “{id}” · {sections.length} sections · hero {hero.layout} · {hero.slides.length}{" "}
            slides
          </span>
        </div>
      </div>
    </footer>
  );
}

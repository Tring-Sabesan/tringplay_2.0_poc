import type { LegalDoc } from "@tringplay/schemas";

const slug = (heading: string) =>
  heading
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

/** Renders a legal page (privacy policy, terms of use) from the client's JSON. */
export function LegalDocument({ doc }: Readonly<{ doc: LegalDoc }>) {
  return (
    <div className="mx-auto grid max-w-[1100px] gap-10 px-[clamp(16px,3vw,44px)] py-10 pb-16 lg:grid-cols-[220px_minmax(0,1fr)]">
      <nav aria-label="On this page" className="max-lg:hidden">
        <ul className="sticky top-20 grid gap-2.5 border-l border-border pl-4 text-[13px]">
          {doc.sections.map((s) => (
            <li key={s.heading}>
              <a
                href={`#${slug(s.heading)}`}
                className="text-muted-foreground hover:text-foreground"
              >
                {s.heading}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <article className="max-w-[68ch] min-w-0">
        <h1 className="text-[clamp(26px,3.4vw,38px)] leading-tight font-extrabold tracking-tight">
          {doc.title}
        </h1>
        <p className="mt-2 text-[13px] text-muted-foreground">Last updated {doc.updated}</p>
        {doc.intro && <p className="mt-6 text-[15px] leading-relaxed">{doc.intro}</p>}
        {doc.sections.map((s) => (
          <section key={s.heading} id={slug(s.heading)} className="mt-9 scroll-mt-20">
            <h2 className="mb-3 text-lg font-bold tracking-tight">{s.heading}</h2>
            <div className="grid gap-3 text-[15px] leading-relaxed text-muted-foreground">
              {s.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </section>
        ))}
      </article>
    </div>
  );
}

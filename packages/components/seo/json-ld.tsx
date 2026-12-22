import type { JsonLdNode } from "@tringplay/core";

/**
 * Structured data (schema.org) as `<script type="application/ld+json">`. Rendered on the server, so
 * it is in the first HTML response. `<` is escaped so a title can never close the script tag.
 */
export function JsonLd({ data }: Readonly<{ data: JsonLdNode | readonly JsonLdNode[] }>) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

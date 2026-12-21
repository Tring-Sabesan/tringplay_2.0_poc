import { CollectionGrid } from "@tringplay/components/collection";
import { JsonLd } from "@tringplay/components/seo";
import {
  breadcrumbLd,
  collectionLd,
  findNavPage,
  getContentCatalog,
  getNavCollection,
  loadClientConfig,
} from "@tringplay/core";
import { notFound } from "next/navigation";

import { pageMetadata } from "@/lib/seo";

import type { Metadata } from "next";

type Params = Promise<{ slug: string }>;

/**
 * Header links without a page of their own (anything not /home, /series, ...) land here and list
 * content per the nav item's `content` filter. Real routes win over this one.
 */
export function generateStaticParams() {
  const slugs = loadClientConfig()
    .navigation.items.map((i) => i.href.slice(1))
    .filter((s) => s && !s.includes("/"));
  // Cache Components needs at least one result; a slug that matches no nav item 404s.
  return (slugs.length > 0 ? slugs : ["none"]).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const item = findNavPage(loadClientConfig(), (await params).slug);
  return item ? pageMetadata({ path: item.href, title: item.label }) : {};
}

export default async function NavPage({ params }: Readonly<{ params: Params }>) {
  const config = loadClientConfig();
  const item = findNavPage(config, (await params).slug);
  if (!item) notFound();
  const items = getNavCollection(getContentCatalog(config), item);
  return (
    <>
      <JsonLd
        data={[
          collectionLd(
            config,
            { name: item.label, path: item.href },
            items.map((c) => ({
              name: c.title,
              path: `/details/${c.kind}/${c.slug}`,
              image: c.image,
            })),
          ),
          breadcrumbLd(config, [
            { name: config.client.brand.name, path: "/home" },
            { name: item.label, path: item.href },
          ]),
        ]}
      />
      <CollectionGrid title={item.label} items={items} tiles={config.client.ui.card === "tile"} />
    </>
  );
}

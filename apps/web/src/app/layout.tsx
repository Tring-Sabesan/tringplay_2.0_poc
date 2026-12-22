import { SettingsHydrator } from "@tringplay/components/settings";
import { buildThemeCss, getSiteUrl, loadClientConfig } from "@tringplay/core";
import { Fredoka, Nunito, Plus_Jakarta_Sans } from "next/font/google";

import { GroupTransition } from "./group-transition";

import type { Metadata } from "next";

import "./globals.css";

const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"] });
// Alternative theme fonts (theme.json `fonts`). Not preloaded: the browser only downloads one a client uses.
const nunito = Nunito({ variable: "--font-nunito", subsets: ["latin"], preload: false });
const fredoka = Fredoka({ variable: "--font-fredoka", subsets: ["latin"], preload: false });

const config = loadClientConfig();
const { ui } = config.client;

/**
 * Site-wide defaults from the client's `seo` JSON. Pages refine them with `pageMetadata` (lib/seo).
 * `metadataBase` is the client's own domain, so relative URLs (icons, images) resolve per client.
 */
export function generateMetadata(): Metadata {
  const { brand, seo } = config.client;
  const template = seo.titleTemplate ?? `%s | ${brand.name}`;
  return {
    metadataBase: new URL(getSiteUrl(config)),
    applicationName: brand.name,
    title: { default: `${brand.name}: ${brand.tagline}`, template },
    description: seo.description ?? brand.tagline,
    verification: {
      google: seo.verification.google,
      other: seo.verification.bing ? { "msvalidate.01": seo.verification.bing } : undefined,
    },
  };
}

export default function RootLayout({ children }: Readonly<LayoutProps<"/">>) {
  return (
    <html
      lang={config.client.seo.language}
      className={`${jakarta.variable} ${nunito.variable} ${fredoka.variable}`}
      data-client={config.client.id}
      data-ui-header={ui.header}
      data-ui-card={ui.card}
      data-ui-rail={ui.rail}
      data-ui-heading={ui.heading}
      data-ui-top10={ui.top10}
      data-ui-footer={ui.footer}
      data-ui-hero={ui.hero}
      data-ui-background={ui.background}
      data-ui-button-radius={ui.buttonRadius}
    >
      <head>
        <style
          id="client-theme"
          dangerouslySetInnerHTML={{ __html: buildThemeCss(config.theme) }}
        />
      </head>
      <body className="min-h-dvh">
        <SettingsHydrator />
        <GroupTransition>{children}</GroupTransition>
      </body>
    </html>
  );
}

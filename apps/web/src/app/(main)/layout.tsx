import { Footer } from "@tringplay/components/footer";
import { Header } from "@tringplay/components/header";
import {
  getContentCatalog,
  getNavItems,
  loadClientConfig,
  loadEnabledModules,
  toContentSummaries,
} from "@tringplay/core";

import { loadFeature } from "@/lib/load-feature";

export default async function MainLayout({ children }: Readonly<LayoutProps<"/">>) {
  const config = loadClientConfig();
  const { client } = config;
  const modules = await loadEnabledModules();
  const [auth, search, notifications, purchases] = await Promise.all([
    loadFeature("authentication"),
    loadFeature("search"),
    loadFeature("notifications"),
    loadFeature("purchases"),
  ]);
  // Only live and upcoming items can produce a notification.
  const onAir = notifications
    ? toContentSummaries(getContentCatalog(config)).filter((c) => c.live)
    : [];
  // Titles the header heart can list; it shows only the ones this viewer saved.
  const favourites = toContentSummaries(getContentCatalog(config)).map(
    ({ kind, slug, title, subtitle }) => ({ kind, slug, title, subtitle }),
  );
  return (
    <>
      {client.visibility.header && (
        <Header
          favourites={favourites}
          brandName={client.brand.name}
          logo={client.brand.logo}
          nav={getNavItems(config)}
          userInitials={client.user.initials}
          accountSlot={auth ? <auth.HeaderAccount /> : undefined}
          searchSlot={search ? <search.SearchBox /> : undefined}
          notificationsSlot={
            notifications ? <notifications.NotificationBell items={onAir} /> : undefined
          }
          purchasesSlot={purchases ? <purchases.PurchasesLink /> : undefined}
        />
      )}
      <main data-modules={modules.join(",")}>{children}</main>
      {client.visibility.footer && <Footer client={client} />}
    </>
  );
}

import { loadClientConfig } from "@tringplay/core";
import { Play } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export default function AuthLayout({ children }: Readonly<LayoutProps<"/">>) {
  const { client } = loadClientConfig();
  return (
    <div className="grid min-h-dvh grid-rows-[auto_1fr] bg-[radial-gradient(ellipse_at_top,color-mix(in_oklab,var(--primary)_14%,transparent),transparent_60%)]">
      <header className="mx-auto w-full max-w-[1440px] px-[clamp(16px,3vw,44px)] py-5">
        <Link
          href="/home"
          aria-label={client.brand.logo ? client.brand.name : undefined}
          className="inline-flex items-center gap-2 text-[17px] font-extrabold tracking-tight"
        >
          {client.brand.logo ? (
            <Image
              src={client.brand.logo}
              alt=""
              width={164}
              height={40}
              priority
              className="h-8 w-auto"
            />
          ) : (
            <>
              <span className="grid size-[22px] place-items-center rounded-[5px] bg-primary text-primary-foreground">
                <Play className="size-3.5 fill-current" />
              </span>
              {client.brand.name}
            </>
          )}
        </Link>
      </header>
      <main className="grid place-items-center px-4 pt-2 pb-12">{children}</main>
    </div>
  );
}

import { ShoppingBag } from "lucide-react";
import Link from "next/link";

/** Header icon that opens the Plans & purchases page. */
export function PurchasesLink({ href = "/purchases" }: Readonly<{ href?: string }>) {
  return (
    <Link
      href={href}
      aria-label="Purchases"
      className="grid place-items-center p-1.5 text-muted-foreground hover:text-foreground"
    >
      <ShoppingBag className="size-4" />
    </Link>
  );
}

import type { ReactNode } from "react";

export function RoundButton({
  onClick,
  label,
  children,
}: Readonly<{
  onClick: () => void;
  label: string;
  children: ReactNode;
}>) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="tp-btn grid size-[30px] cursor-pointer place-items-center rounded-full border border-border bg-foreground/5 hover:bg-foreground/10 rail-edge:hidden heading-inline:order-4 heading-inline:first-of-type:ml-auto"
    >
      {children}
    </button>
  );
}

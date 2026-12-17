import { PLACEHOLDER_IMAGE } from "@tringplay/constants";
import { cn } from "@tringplay/utilities";
import Image from "next/image";

import type { ReactNode } from "react";

type ThumbProps = {
  /** Card image. Falls back to the shared placeholder when missing. */
  src?: string;
  children?: ReactNode;
  className?: string;
  sizes?: string;
};

export function Thumb({
  src,
  children,
  className,
  sizes = "(min-width: 1024px) 20vw, 72vw",
}: Readonly<ThumbProps>) {
  return (
    <div
      className={cn(
        "relative aspect-video overflow-hidden rounded-lg bg-linear-to-br from-secondary to-card card-play:rounded-md card-glass:rounded-xl card-glass:transition-[transform,box-shadow] card-glass:duration-300 card-glass:group-hover:scale-[1.06] card-glass:group-hover:shadow-2xl card-glass:group-hover:shadow-black/60 card-soft:rounded-xl card-soft:shadow-lg card-soft:shadow-black/30 card-soft:transition-[transform,box-shadow] card-soft:duration-300 card-soft:ease-out card-soft:group-hover:-translate-y-1.5 card-soft:group-hover:shadow-xl card-soft:group-hover:shadow-black/45 card-panel:rounded-lg",
        className,
      )}
    >
      <Image
        src={src ?? PLACEHOLDER_IMAGE}
        alt=""
        fill
        sizes={sizes}
        className="object-cover transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transition-none card-play:group-hover:scale-[1.03]"
      />
      {children}
    </div>
  );
}

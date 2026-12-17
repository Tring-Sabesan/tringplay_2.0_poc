import { Eye } from "lucide-react";

import { Badge } from "@tringplay/components/common";

import { ContentCard } from "./content-card";

type ChannelCardProps = {
  href?: string;
  image?: string;
  code: string;
  name: string;
  show: string;
  slot: string;
  watching: string;
  progress: number;
};

export function ChannelCard({
  href,
  image,
  code,
  name,
  show,
  slot,
  watching,
  progress,
}: Readonly<ChannelCardProps>) {
  return (
    <ContentCard
      href={href}
      image={image}
      thumbClassName="border border-border"
      title={show}
      eyebrow={
        <div className="mt-2.5 mb-1 flex justify-between gap-2 text-[10px] text-muted-foreground">
          <span>{name}</span>
          <span>{slot}</span>
        </div>
      }
      overlay={
        <>
          <span className="absolute top-2 left-2 rounded-sm bg-background/60 px-[7px] py-[3px] text-[10px] font-extrabold">
            {code}
          </span>
          <span className="absolute top-2 right-2">
            <Badge kind="live" />
          </span>
          <span className="absolute bottom-3 left-2 inline-flex items-center gap-1.5 text-[10px] font-semibold">
            <Eye className="size-3" />
            {watching} watching
          </span>
          <span className="absolute inset-x-0 bottom-0 h-[3px] bg-foreground/15">
            <span className="block h-full bg-destructive" style={{ width: `${progress * 100}%` }} />
          </span>
        </>
      }
    />
  );
}

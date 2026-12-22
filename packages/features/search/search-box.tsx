"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import type { FormEvent } from "react";

/** Header search: a field on wider screens that opens /search, an icon link on phones. */
export function SearchBox() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    router.push(q ? `/search?q=${encodeURIComponent(q)}` : "/search");
  };

  return (
    <>
      <form
        role="search"
        onSubmit={onSubmit}
        className="flex w-[230px] items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-muted-foreground max-sm:hidden header-bold:border-transparent header-bold:bg-secondary max-xl:header-bold:w-36 header-floating:hidden"
      >
        <Search className="size-3.5 shrink-0" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search titles, shows, channels"
          aria-label="Search"
          className="w-full border-0 bg-transparent text-xs text-foreground outline-0"
        />
      </form>
      <Link
        href="/search"
        aria-label="Search"
        className="grid place-items-center p-1.5 text-muted-foreground hover:text-foreground sm:hidden header-floating:size-9 header-floating:rounded-full header-floating:bg-secondary header-floating:text-foreground header-floating:sm:grid"
      >
        <Search className="size-4" />
      </Link>
    </>
  );
}

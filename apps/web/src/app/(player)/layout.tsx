/** The video player is its own page: no site header or footer, just the player on black. */
export default function PlayerLayout({ children }: Readonly<LayoutProps<"/">>) {
  return <main className="min-h-dvh bg-black text-white">{children}</main>;
}

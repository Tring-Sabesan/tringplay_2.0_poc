/**
 * Every look, hero layout, details layout and theme, rendered by the real TringPlay components. The page is
 * its own entry (/showcase.html) so the components' stylesheet cannot clash with Studio's.
 */
export default function DesignShowcasePage() {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <iframe title="TringPlay design showcase" src="/showcase.html" className="size-full flex-1 border-0 bg-black" />
    </div>
  )
}

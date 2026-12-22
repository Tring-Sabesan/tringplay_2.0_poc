import { useEffect, useRef, useState } from 'react'

/**
 * Lays its child out at the real device width, then scales it down to fit the space
 * available. The page inside keeps its true breakpoints (a 1100 px preview shows the
 * desktop header and menu) instead of reflowing into a narrower layout when the
 * builder's side panels take room.
 */
export function FitFrame({ width, className, children }: { width: number; className?: string; children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  const [avail, setAvail] = useState({ w: width, h: 0 })
  useEffect(() => {
    const el = box.current
    if (!el) return
    const measure = () => setAvail({ w: el.clientWidth, h: el.clientHeight })
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const scale = Math.min(1, avail.w / width)
  return (
    <div ref={box} className="relative h-full w-full overflow-hidden">
      <div
        className={`absolute top-0 left-0 ${className ?? ''}`}
        style={{
          width,
          height: scale ? avail.h / scale : '100%',
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
          marginLeft: Math.max(0, (avail.w - width * scale) / 2)
        }}
      >
        {children}
      </div>
    </div>
  )
}

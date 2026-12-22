import { useState, type MouseEvent as ReactMouseEvent } from 'react'

export function useResizable(initial: number, min: number, max: number, side: 'left' | 'right') {
  const [width, setWidth] = useState(initial)
  const [dragging, setDragging] = useState(false)
  const onMouseDown = (e: ReactMouseEvent) => {
    e.preventDefault()
    const x0 = e.clientX, w0 = width
    setDragging(true)
    const move = (ev: MouseEvent) => setWidth(Math.min(max, Math.max(min, w0 + (side === 'left' ? ev.clientX - x0 : x0 - ev.clientX))))
    const up = () => { setDragging(false); window.removeEventListener('mousemove', move); window.removeEventListener('mouseup', up) }
    window.addEventListener('mousemove', move); window.addEventListener('mouseup', up)
  }
  return { width, dragging, onMouseDown }
}

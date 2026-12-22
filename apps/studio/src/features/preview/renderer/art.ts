/** Procedural cinematic artwork (SVG data URIs) so previews look like a real OTT catalogue with no network assets. */
const PALETTES: [string, string, string][] = [
  ['#ff9a5a', '#c2336b', '#1d0b2e'], ['#3ee0ff', '#7a3cff', '#0a0620'], ['#9fb8ff', '#3b4fd6', '#050a24'], ['#ffd27a', '#e0612d', '#2b0f0a'],
  ['#8fe3a7', '#1f8a6b', '#04150f'], ['#ff7ad9', '#5a2bd9', '#0d0620'], ['#ffe08a', '#d9482b', '#1a0707'], ['#7ad7ff', '#2b6cd9', '#06142a'],
]
const rnd = (seed: number) => { let s = seed * 9301 + 49297; return () => ((s = (s * 9301 + 49297) % 233280) / 233280) }
const cache = new Map<string, string>()

function ridge(r: () => number, y: number, amp: number, fill: string, steps = 14) {
  let d = `M0 225 L0 ${y}`
  for (let i = 1; i <= steps; i++) d += ` L${(400 / steps) * i} ${(y + (r() - 0.5) * amp).toFixed(1)}`
  return `<path d="${d} L400 225Z" fill="${fill}"/>`
}
function skyline(r: () => number, base: number, fill: string, glow: string) {
  let out = '', x = 0
  while (x < 400) { const w = 10 + r() * 22, h = 30 + r() * 90; out += `<rect x="${x.toFixed(0)}" y="${(base - h).toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" fill="${fill}"/>`; if (r() > 0.4) out += `<rect x="${(x + 3).toFixed(0)}" y="${(base - h + 6).toFixed(0)}" width="2" height="2" fill="${glow}" opacity=".8"/>`; x += w + 1 }
  return out
}

function scene(i: number): string {
  const [c1, c2, c3] = PALETTES[i % PALETTES.length]
  const r = rnd(i + 3), kind = i % 6
  const stars = Array.from({ length: 40 }, () => `<circle cx="${(r() * 400).toFixed(0)}" cy="${(r() * 120).toFixed(0)}" r="${(r() * 1.1 + 0.3).toFixed(1)}" fill="#fff" opacity="${(r() * 0.6 + 0.2).toFixed(2)}"/>`).join('')
  let body = ''
  if (kind === 0) body = `<circle cx="${150 + r() * 100}" cy="120" r="46" fill="${c1}" opacity=".95"/>${ridge(r, 150, 40, c2, 10)}${ridge(r, 175, 30, c3, 12)}`
  else if (kind === 1) body = `${stars}<circle cx="300" cy="70" r="26" fill="${c1}" opacity=".9"/>${skyline(r, 200, c3, c1)}<rect y="200" width="400" height="25" fill="${c3}"/><rect y="200" width="400" height="1.5" fill="${c1}" opacity=".7"/>`
  else if (kind === 2) body = `${stars}<circle cx="${120 + r() * 160}" cy="75" r="34" fill="#f5f3ff" opacity=".92"/><rect y="150" width="400" height="75" fill="${c3}"/>${Array.from({ length: 9 }, (_, k) => `<rect x="${150 + r() * 100}" y="${158 + k * 7}" width="${40 + r() * 80}" height="1.4" fill="#f5f3ff" opacity="${(0.5 - k * 0.04).toFixed(2)}"/>`).join('')}`
  else if (kind === 3) body = `<circle cx="${80 + r() * 240}" cy="95" r="52" fill="${c1}"/>${ridge(r, 160, 28, c2, 8)}${ridge(r, 190, 24, c3, 9)}`
  else if (kind === 4) body = `${stars}<circle cx="320" cy="60" r="20" fill="#e8fff0" opacity=".85"/>${Array.from({ length: 22 }, () => { const x = r() * 400, h = 50 + r() * 90, w = 16 + r() * 16; return `<polygon points="${x},${(225 - h).toFixed(0)} ${x - w / 2},225 ${x + w / 2},225" fill="${r() > 0.5 ? c2 : c3}"/>` }).join('')}`
  else body = `${stars}<circle cx="${220 + r() * 100}" cy="110" r="64" fill="${c2}"/><ellipse cx="${250}" cy="110" rx="100" ry="14" fill="none" stroke="${c1}" stroke-width="3" opacity=".8" transform="rotate(-18 250 110)"/>${ridge(r, 205, 12, c3, 8)}`
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 225" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c3}"/><stop offset=".62" stop-color="${c2}"/><stop offset="1" stop-color="${c1}"/></linearGradient><radialGradient id="v" cx=".5" cy=".45" r=".8"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient></defs><rect width="400" height="225" fill="url(#s)"/>${body}<rect width="400" height="225" fill="url(#v)"/></svg>`
}

/** CSS `background` value for the i-th piece of artwork. */
export function art(i: number): string {
  const k = `a${i % 24}`
  let v = cache.get(k)
  if (!v) { v = `center / cover no-repeat url("data:image/svg+xml,${encodeURIComponent(scene(i % 24))}")`; cache.set(k, v) }
  return v
}

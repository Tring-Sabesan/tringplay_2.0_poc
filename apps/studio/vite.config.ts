import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { readFile } from 'node:fs/promises'
import { defineConfig, type Plugin } from 'vite'
import { fileURLToPath, URL } from 'node:url'

const here = (p: string) => fileURLToPath(new URL(p, import.meta.url))
const WEB = here('../web')
const ROOT = here('../..')
const SHIMS = here('./showcase-host/shims')

/**
 * Studio lives in the same monorepo as the web app, so it imports the real `@tringplay/*` packages and
 * the web app's showcase directly (no copy). The components were written for Next.js, so the few `next/*`
 * modules and the generated client registry are replaced by small browser versions.
 */
const tringplayPackages = ['components', 'constants', 'core', 'helpers', 'hooks', 'schemas', 'types', 'utilities']

/**
 * Dev only. Some ad blockers and privacy shields cancel requests for `index.ts` (an MPEG-stream rule),
 * which blanks every preview. The shared packages are barrels named `index.ts`, so in dev they are served
 * under another file name (`__index.ts`) and read from the real file. Builds are unaffected.
 */
function renameIndexTs(): Plugin {
  const INDEX = /[\\/]index\.tsx?$/
  const RENAMED = /[\\/]__index\.tsx?$/
  return {
    name: 'tringplay-rename-index-ts',
    apply: 'serve',
    enforce: 'pre',
    async resolveId(source, importer, options) {
      // The dependency scan reads files from disk and never calls `load`, so it must see the real names.
      if ((options as { scan?: boolean }).scan) return null
      const resolved = await this.resolve(source, importer, { ...options, skipSelf: true })
      if (!resolved || resolved.external || resolved.id.includes('node_modules') || !INDEX.test(resolved.id)) return resolved
      return { ...resolved, id: resolved.id.replace(/index(\.tsx?)$/, '__index$1') }
    },
    async load(id) {
      if (!RENAMED.test(id)) return null
      const real = id.replace(/__index(\.tsx?)$/, 'index$1')
      this.addWatchFile(real)
      return readFile(real, 'utf8')
    },
  }
}

export default defineConfig({
  server: { fs: { allow: [ROOT] } },
  plugins: [renameIndexTs(), react(), tailwindcss()],
  resolve: {
    alias: [
      { find: '@', replacement: here('./src') },
      ...tringplayPackages.map((name) => ({ find: new RegExp(`^@tringplay/${name}(?=/|$)`), replacement: `${ROOT}/packages/${name}` })),
      { find: '@showcase', replacement: `${WEB}/src/showcase` },
      { find: '@generated/registry', replacement: `${SHIMS}/registry.ts` },
      { find: /^next\/link$/, replacement: `${SHIMS}/next-link.tsx` },
      { find: /^next\/image$/, replacement: `${SHIMS}/next-image.tsx` },
      { find: /^next\/navigation$/, replacement: `${SHIMS}/next-navigation.ts` },
    ],
  },
  build: {
    rollupOptions: {
      input: {
        main: here('./index.html'),
        showcase: here('./showcase.html'),
        preview: here('./preview.html'),
      },
    },
  },
})

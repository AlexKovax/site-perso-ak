// Prerender des routes au build : chaque route reçoit un HTML statique (contenu rendu + balises head
// correctes) au lieu d'un index.html identique pour toutes les pages. Google n'a pas à exécuter le JS
// pour lire le titre, la description, le canonical et le H1.
//
//   npm run build  →  vite build  →  node scripts/prerender.mjs
//
// Écrit dist/index.html (route /) et dist/<route>.html (ex. dist/contenus.html).
// netlify.toml réécrit chaque route vers son fichier (pretty_urls = false : les URLs restent sans slash final).
import { build } from 'vite'
import { fileURLToPath } from 'node:url'
import fs from 'node:fs'
import path from 'node:path'
import { ROUTES, headFor, OG_IMAGE, SITE_NAME } from '../src/seo.js'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const dist = path.join(root, 'dist')
const ssrOut = path.join(root, '.ssr')

if (!fs.existsSync(path.join(dist, 'index.html'))) {
  console.error('dist/index.html absent : lancez `vite build` avant le prerender')
  process.exit(1)
}

// 1. Build SSR de l'entrée serveur (hors de dist/, ignoré par Netlify)
await build({
  root,
  logLevel: 'warn',
  build: { ssr: 'src/entry-server.jsx', outDir: ssrOut, emptyOutDir: true, minify: false },
})
const { render } = await import(path.join(ssrOut, 'entry-server.js'))

// 2. Pour chaque route : HTML rendu + head dédié
const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8')
const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')

function setTag(html, pattern, replacement) {
  return pattern.test(html) ? html.replace(pattern, replacement) : html.replace('</head>', `    ${replacement}\n  </head>`)
}

function applyHead(html, route) {
  const head = headFor(route)
  const title = escapeHtml(head.title)
  const desc = escapeHtml(head.description)
  const canonical = escapeHtml(head.canonical)
  let out = html
  out = out.replace(/<title>.*?<\/title>/, `<title>${title}</title>`)
  out = setTag(out, /<meta name="description"[^>]*>/, `<meta name="description" content="${desc}" />`)
  out = setTag(out, /<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${canonical}" />`)
  out = setTag(out, /<meta property="og:url"[^>]*>/, `<meta property="og:url" content="${canonical}" />`)
  out = setTag(out, /<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${title}" />`)
  out = setTag(out, /<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${desc}" />`)
  out = setTag(out, /<meta property="og:image"[^>]*>/, `<meta property="og:image" content="${OG_IMAGE}" />`)
  out = setTag(out, /<meta name="twitter:title"[^>]*>/, `<meta name="twitter:title" content="${title}" />`)
  out = setTag(out, /<meta name="twitter:description"[^>]*>/, `<meta name="twitter:description" content="${desc}" />`)
  out = setTag(out, /<meta property="og:site_name"[^>]*>/, `<meta property="og:site_name" content="${SITE_NAME}" />`)
  return out
}

let written = 0
for (const route of ROUTES) {
  const url = route.path
  const rendered = render(url)
  if (!rendered.includes('<h1')) console.warn(`⚠ ${url} : aucun <h1> dans le HTML rendu`)
  let html = template.replace('<div id="root"></div>', `<div id="root">${rendered}</div>`)
  html = applyHead(html, route)
  const target = route.path === '/' ? path.join(dist, 'index.html') : path.join(dist, `${route.path.replace(/^\//, '')}.html`)
  fs.writeFileSync(target, html)
  written++
  console.log(`✓ ${url} → ${path.relative(root, target)}`)
}
console.log(`${written} routes prerendues`)

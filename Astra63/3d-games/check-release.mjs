import { existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { createServer } from 'node:http'
import { dirname, join, posix } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('.', import.meta.url))
const games = [
  ['01', 'Orbit Rally',     '#ffb263'],
  ['02', 'Xeno Siege',      '#cf9aff'],
  ['03', 'Skybound',        '#66efdc'],
  ['04', 'Neon Walk',       '#ff91ca'],
  ['05', 'Prairie Freight', '#ffdf75'],
  ['06', 'Second Hand',     '#82d5ff'],
]
const template = readFileSync(join(root, 'work/download.html'), 'utf8')

function* scan(dir, prefix = '') {
  for (const entry of readdirSync(join(dir, prefix), { withFileTypes: true })) {
    const path = prefix + entry.name
    if (entry.isDirectory()) yield* scan(dir, path + '/')
    else if (entry.isFile()) yield path
    else throw new Error(`Unsupported entry ${path}`)
  }
}

// Use the same bytes for the estimate and the release while the games evolve.
const source = join(root, 'public')
const files = new Map()
for (const path of scan(source)) {
  if (path.startsWith('games/') && !games.some(([id]) => path.startsWith(`games/${id}/`))) {
    throw new Error(`Unregistered game file ${path}`)
  }
  files.set(path, readFileSync(join(source, path)))
}

const missing = new Set()
function checkEntry(entry) {
  const html = files.get(entry)?.toString()
  if (!html) {
    missing.add(entry)
    return
  }
  for (const [, url] of html.matchAll(/<(?:script|img|link|source|audio|video)\b[^>]*?\s(?:src|href)=["']([^"']+)["']/gi)) {
    if (/^(?:[a-z]+:|\/\/|#)/i.test(url)) continue
    const asset = decodeURIComponent(url.split(/[?#]/)[0])
    const key = posix.resolve('/', posix.dirname(entry), asset).slice(1)
    if (!files.get(key)?.length) missing.add(key)
  }
  return html
}

function estimate(bytes) {
  const kb = Math.ceil(bytes / 1000)
  return kb < 1000 ? `${kb} KB` : `${(Math.ceil(bytes / 10000) / 100).toFixed(2)} MB`
}

const index = checkEntry('index.html')
const report = []
for (const [id, title, color] of games) {
  const folder = `games/${id}/`
  const entry = folder + 'index.html'
  const html = checkEntry(entry)
  if (!html) {
    report.push({ id, title, download: 'Missing build' })
    continue
  }
  // The only HTML entry is the warning. Load the original document on consent.
  const loader = folder + 'arcade-entry.js'
  if (files.has(loader)) throw new Error(`Reserved filename ${loader}`)
  files.set(loader, Buffer.from(`startArcadeGame(${JSON.stringify(html)})\n`))
  let bytes = 0
  for (const [path, data] of files) {
    if (path.startsWith(folder) && path !== entry) bytes += data.length
  }
  const size = estimate(bytes)
  report.push({ id, title, bytes, download: size })
  const fields = { id, title, color, size }
  files.set(entry, Buffer.from(template.replace(/{{(\w+)}}/g, (_, key) => fields[key])))
  checkEntry(entry)
}

// Each card uses the same estimate as its consent page, without requesting any game files.
if (index) {
  let home = index
  for (const { id, download } of report) {
    const path = `games/${id}/index.html`
    const field = new RegExp(`<span data-size="${id}">[^<]*</span>`)
    if (!home.includes(`href="${path}"`) || !field.test(home)) {
      throw new Error(`Missing game card or download estimate for ${id}`)
    }
    home = home.replace(field, `<span data-size="${id}">${download}</span>`)
  }
  files.set('index.html', Buffer.from(home))
}

let total = 0
let largest = ''
for (const [path, data] of files) {
  total += data.length
  if (data.length > (files.get(largest)?.length ?? 0)) largest = path
}
const largestBytes = files.get(largest)?.length ?? 0
if (process.argv.includes('--json')) {
  const digest = createHash('sha256')
  for (const path of [...files.keys()].sort()) {
    const data = files.get(path)
    digest.update(JSON.stringify([path, data.length]) + '\n').update(data)
  }
  console.log(JSON.stringify({
    games: report, total, size: estimate(total), files: files.size,
    largest, largestBytes, sha256: digest.digest('hex'), missing: [...missing]
  }))
} else {
  console.table(report)
  console.log(`Total ${total} bytes in ${files.size} files. Largest file ${largest} (${largestBytes} bytes).`)
}
if (missing.size) {
  console.error('Missing or empty files', [...missing])
  process.exitCode = 1
}

if (process.argv.includes('--build') && !missing.size) {
  const output = join(root, 'dist')
  if (existsSync(output)) {
    if (lstatSync(output).isSymbolicLink()) throw new Error('Expected a plain output directory')
    for (const path of scan(output)) {
      if (!files.has(path)) throw new Error(`Unexpected file in output directory: ${path}`)
    }
  }
  for (const [path, data] of files) {
    const target = join(output, path)
    mkdirSync(dirname(target), { recursive: true })
    writeFileSync(target, data)
  }
  // Keep the development menu in sync with the packaged estimates, too.
  const home = files.get('index.html')
  if (home.toString() !== index) writeFileSync(join(source, 'index.html'), home)
  console.log(`Wrote ${output}`)
}

// Serve only packaged files. Some WebGL assets require an HTTP origin.
if (process.argv.includes('--preview')) {
  const mime = {
    '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript',
    '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.avif': 'image/avif',
    '.woff': 'font/woff', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8',
  }
  const server = createServer((request, response) => {
    const path = request.url.split('?')[0].slice(1)
    const key = !path || path.endsWith('/') ? path + 'index.html' : path
    const data = files.get(key)
    if (!data) return response.writeHead(404).end()
    response.writeHead(200, {
      'Content-Type': mime[posix.extname(key)] ?? 'application/octet-stream',
      'Content-Length': data.length,
      'Cache-Control': 'no-store',
    })
    response.end(data)
  })
  server.listen(0, '127.0.0.1', () => {
    const url = `http://127.0.0.1:${server.address().port}/`
    console.log('Arcade preview', url)
    for (const { id, title, bytes } of report) if (bytes) console.log(title, `${url}games/${id}/`)
    console.log('Press Ctrl+C to stop.')
  })
}

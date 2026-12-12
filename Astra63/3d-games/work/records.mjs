// Keep the selected frames at their captured resolution. Raw sessions stay local.
import { createHash } from 'node:crypto'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, posix } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = dirname(fileURLToPath(import.meta.url))
const catalog = join(root, 'records', 'media.json')
const media = existsSync(catalog) ? JSON.parse(readFileSync(catalog, 'utf8')) : {}
const packing = process.argv.includes('--pack')
const checked = new Set()
const hash = data => createHash('sha256').update(data).digest('hex')

export function portable(name) {
  return 'records/' + name.replace(/\.png$/, '.webp')
}

export function capture(name, inspect) {
  if (!/^0[1-5]\/[\w./-]+\.(png|wav|mp3|ogg)$/.test(name) || name.includes('..')) throw Error(name)
  if (checked.has(name)) return media[name]
  const source = join(root, name)
  const output = join(root, portable(name))
  const input = existsSync(source) ? inspect(source) : null
  if (packing && input && !media[name]) {
    mkdirSync(dirname(output), { recursive:true })
    if (name.endsWith('.png')) {
      const render = spawnSync('magick', [source, '-strip', '-quality', '82', output], { windowsHide:true })
      if (render.status !== 0) throw render.error || Error(render.stderr.toString())
    } else {
      writeFileSync(output, readFileSync(source))
    }
    media[name] = { ...input, packed: hash(readFileSync(output)) }
  }
  const saved = media[name]
  if (!saved) throw Error('Missing review media for ' + name + '. Run node work/track-progress.mjs --pack')
  if (input && input.sha !== saved.sha) throw Error('Original capture changed: ' + name)
  if (hash(readFileSync(output)) !== saved.packed) throw Error('Review media changed: ' + name)
  checked.add(name)
  return saved
}

export function finishRecords(ids) {
  if (!packing) return
  writeFileSync(catalog, JSON.stringify(media, null, 2) + '\n')
  for (const id of ids) {
    const original = join(root, id, 'RESULT.md')
    if (!existsSync(original)) continue
    const folder = 'records/' + id
    // Retain the full notes. Identify local test files without publishing dead links.
    const notes = readFileSync(original, 'utf8').replace(/\[([^\]\n]*)\]\(([^)\s]+)\)/g, (link, title, target) => {
      if (target.startsWith('#') || /^https?:/.test(target)) return link
      const [file, anchor] = target.split('#')
      const name = posix.join(id, file)
      const dest = media[name] ? portable(name) : name
      if (!media[name] && !/^(?:\.\.\/public\/|0[1-5]\/(?:src\/|art\/|progress\/turns\.jsonl$|[^/]+\.(?:m?js|html|webp)$)|PROGRESS\.md$)/.test(name)) {
        return title + ' (`' + file + '`)'
      }
      return '[' + title + '](' + posix.relative(folder, dest) + (anchor ? '#' + anchor : '') + ')'
    })
    writeFileSync(join(root, folder, 'RESULT.md'), notes.replace(/\r\n/g, '\n').replace(/[ \t]+$/gm, '').trimEnd() + '\n')
  }
}

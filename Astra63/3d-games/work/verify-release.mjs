// Optional browser check for the packaged arcade. Uses local Chrome and playwright-core.
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const { chromium } = createRequire(import.meta.url)('playwright-core')
const work = dirname(fileURLToPath(import.meta.url))
const root = dirname(work)
const dist = join(root, 'dist')
const record = process.argv.includes('--record')
const args = ['check-release.mjs', '--json', '--preview']
if (process.argv.includes('--build')) args.push('--build')
const server = spawn(process.execPath, args, { cwd: root, windowsHide: true, stdio: ['ignore','pipe','inherit'] })
const desktop = { width:1280, height:720 }
const phone = { width:390, height:844 }
const portraits = new Map()
let browser, warning

async function capture(page) {
  const session = await page.context().newCDPSession(page)
  try {
    const shot = await session.send('Page.captureScreenshot',{ format:'webp', quality:94 })
    return Buffer.from(shot.data,'base64')
  } finally {
    await session.detach()
  }
}

function ready() {
  return new Promise((resolve,reject) => {
    let output = ''
    const timer = setTimeout(() => reject(Error('Preview did not start')), 20000)
    server.on('error', reject)
    server.on('exit', () => { clearTimeout(timer); reject(Error('Preview stopped')) })
    server.stdout.on('data', chunk => {
      output += chunk
      const url = output.match(/Arcade preview (http:\/\/127\.0\.0\.1:\d+\/)/)?.[1]
      if (url) {
        clearTimeout(timer)
        try { resolve({ url, report: JSON.parse(output.split('\n')[0]) }) }
        catch (error) { reject(error) }
      }
    })
  })
}

async function compareBuild(url, report) {
  const files = readdirSync(dist,{ recursive:true, withFileTypes:true }).filter(x => !x.isDirectory())
  assert.equal(files.length, report.files, 'Rebuild the output directory')
  const bytes = new Map()
  for (const entry of files) {
    assert.ok(entry.isFile())
    const path = join(entry.parentPath,entry.name)
    const key = relative(dist,path).split(sep).join('/')
    const response = await fetch(url + key)
    assert.equal(response.status,200,key)
    const data = readFileSync(path)
    assert.ok(data.equals(Buffer.from(await response.arrayBuffer())), 'Rebuild ' + key)
    bytes.set(key,data.length)
  }
  assert.equal([...bytes.values()].reduce((a,b) => a+b,0),report.total)
  for (const game of report.games) {
    const dir = 'games/' + game.id + '/'
    const payload = [...bytes].filter(([k]) => k.startsWith(dir) && k !== dir+'index.html')
    assert.equal(payload.reduce((n,[,size]) => n + size, 0),game.bytes)
  }
  assert.equal((await fetch(url + 'work/PROGRESS.md')).status,404)
  console.log('Byte comparison passed',report.files,'files,',report.total,'bytes')
}

async function play(url, games, viewport, touch) {
  const page = await browser.newPage({ viewport, hasTouch:touch, isMobile:touch, deviceScaleFactor:1 })
  const click = target => touch ? target.tap() : target.click()
  const errors = [], requests = []
  page.setDefaultTimeout(12000)
  page.on('request',r => requests.push(r.url()))
  page.on('requestfailed',r => errors.push(r.url()))
  page.on('response',r => { if (!r.ok()) errors.push(r.url()) })
  page.on('pageerror',e => errors.push(e.message))
  page.on('console',m => { if (m.type()==='error') errors.push(m.text()) })
  await page.goto(url,{ waitUntil:'networkidle' })
  const cards = page.locator('a.card')
  const expected = games.map(g => g.id+' '+g.title)
  assert.deepEqual(await cards.locator('h2').allTextContents(),expected)
  assert.deepEqual(await cards.locator('[data-size]').allTextContents(),games.map(g => g.download))
  assert.ok(await cards.evaluateAll(list => list.every(card => {
    const image = card.querySelector('img')
    const action = card.querySelector('p')
    return image.complete && image.naturalWidth > 0 && action.innerText.toLowerCase().includes('play')
      && action.scrollWidth <= action.clientWidth
  })))
  for (const [i, { id,title,download }] of games.entries()) {
    if (i) {
      requests.length = 0
      await page.goto(url,{ waitUntil:'load' })
    }
    assert.ok(requests.every(s => s.startsWith(url) && !s.includes('/games/')))
    const folder = url+'games/'+id+'/'
    const entry = folder+'index.html'
    const warningOnly = s => s === entry || s.startsWith(url+'assets/')
    const card = cards.nth(i)
    assert.equal(await card.evaluate(a => a.href),entry)
    requests.length = 0
    await click(card)
    await page.waitForURL(entry)
    assert.equal(await page.locator('h1').innerText(),title)
    assert.equal(await page.locator('strong').innerText(),download)
    assert.equal(await page.locator('iframe,canvas').count(),0)
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth === innerWidth))
    assert.ok(requests.every(warningOnly))
    if (record && !touch && id==='01') warning = await capture(page)
    await click(page.getByRole('link',{ name:'Back to arcade' }))
    await page.waitForURL(url+'index.html')
    await card.waitFor()
    assert.ok(requests.every(s => s===entry || !s.includes('/games/')))
    requests.length = 0
    if (touch) await card.locator('p').tap()
    else await card.press('Enter')
    await page.waitForURL(entry)
    assert.equal(await page.locator('strong').innerText(),download)
    assert.ok(requests.every(warningOnly))
    const count = requests.length
    await click(page.getByRole('button',{ name:'Continue and load game' }))
    await page.waitForFunction(() => document.querySelector('iframe') && !document.querySelector('main'))
    const frame = page.frameLocator('iframe')
    const start = frame.locator(id==='03' ? '#play' : id==='05' ? '#order' : '#start')
    try {
      await click(start)
    } catch (err) {
      const message = await frame.locator('body').innerText({timeout:1200}).catch(() => '')
      throw new Error([id+' failed to start',message.slice(-420),...errors].join('\n'),{cause:err})
    }
    const canvas = frame.locator('canvas:visible').first()
    await canvas.waitFor()
    // Second Hand also renders the tower on its menu. Confirm entry into room one.
    if (id==='06') {
      await frame.locator('#hud').waitFor({ state:'visible' })
      await frame.locator('.gear').first().waitFor({ state:'visible' })
      assert.equal(await frame.locator('#cover').isVisible(),false)
    }
    await page.waitForTimeout(1250)
    assert.ok(await canvas.evaluate(c => c.width>300 && c.height>=200 && c.getBoundingClientRect().height>=200),id)
    if (record && touch) portraits.set(id,await capture(page))
    const payload = requests.slice(count)
    assert.equal(payload.filter(s => s === folder+'arcade-entry.js').length,1)
    assert.ok(payload.every(s => s.startsWith(folder) || s.startsWith(url+'assets/')))
    assert.deepEqual(errors,[])
    console.log(viewport.width,id,title,download,'OK')
  }
  await page.close()
}

// Keep deliberate connection failures separate from the normal startup checks.
async function verifyRetry(url, games) {
  const page = await browser.newPage({ viewport:desktop })
  const requests = []
  page.setDefaultTimeout(12000)
  page.on('request', request => requests.push(request.url()))
  for (const { id, title, download } of games) {
    const folder = url + 'games/' + id + '/'
    const loader = folder + 'arcade-entry.js'
    const payload = () => requests.filter(s => s !== folder && !s.startsWith(url + 'assets/'))
    await page.goto(folder)
    requests.length = 0
    await page.route(loader,route => route.abort('connectionfailed'),{ times:1 })
    await page.getByRole('button',{ name:'Continue and load game' }).press('Enter')
    const retry = page.getByRole('button',{ name:'Try again' })
    await retry.waitFor()
    assert.match(await page.getByRole('alert').innerText(), /Could not load/)
    assert.equal(await page.locator('iframe,canvas').count(),0)
    assert.deepEqual(payload(),[loader],id)
    await retry.press('Enter')
    await page.waitForFunction(() => document.querySelector('iframe') && !document.querySelector('main'))
    assert.equal(await page.locator('iframe').count(),1)
    assert.equal(await page.locator('iframe').getAttribute('title'),title)
    assert.equal(payload().filter(s => s === loader).length,2)
    assert.ok(payload().every(s => s.startsWith(folder)))
    requests.length = 0
    await page.reload({waitUntil:'networkidle'})
    assert.equal(await page.locator('iframe,canvas').count(),0)
    assert.equal(await page.locator('strong').innerText(),download)
    assert.deepEqual(payload(),[],id + ' requires fresh consent after reload')
    console.log(id,'retry and fresh confirmation OK')
  }
  await page.close()
}

try {
  const { url, report } = await ready()
  assert.deepEqual(report.missing,[])
  assert.deepEqual(report.games.map(g => g.id),['01','02','03','04','05','06'])
  await compareBuild(url,report)
  browser = await chromium.launch({ channel:'chrome', headless:true })
  await play(url,report.games,desktop,false)
  await play(url,report.games,phone,true)
  await verifyRetry(url,report.games)
  if (record) {
    assert.equal(portraits.size,report.games.length)
    const result = {
      sha256:report.sha256, files:report.files, total:report.total,
      verifiedAt:new Date().toISOString(), chrome:browser.version(),
      desktop, phone, games:report.games.map(g => g.id), cardDownloads:true, retryAndReload:true,
      portraits:[...portraits.keys()].map(id => 'portrait-' + id + '.webp')
    }
    for (const [id,image] of portraits) writeFileSync(join(work,'portrait-' + id + '.webp'), image)
    writeFileSync(join(work,'download.webp'),warning)
    writeFileSync(join(work,'release-check.json'),JSON.stringify(result,null,2)+'\n')
  }
} finally {
  server.kill()
  await browser?.close()
}

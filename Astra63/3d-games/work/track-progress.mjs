// Rebuild the shared report from original screenshots and append-only per-game notes.
import { createHash } from 'node:crypto'
import { spawnSync } from 'node:child_process'
import { existsSync, lstatSync, readFileSync, realpathSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { inflateSync, crc32 } from 'node:zlib'
import { capture as record, finishRecords, portable } from './records.mjs'

const root = realpathSync(dirname(fileURLToPath(import.meta.url)))
const destination = join(root, 'PROGRESS.md')
const marker = '<!-- Astra Arcade / track-progress.mjs -->'
const checkOnly = process.argv.includes('--check')
const games = [
  ['01', 'Orbit Rally', '외계 행성 오프로드 레이싱'],
  ['02', 'Xeno Siege', '우주 해병과 외계 생명체의 대결'],
  ['03', 'Skybound', '복셀로 만든 판타지 부유섬 탐험'],
  ['04', 'Neon Walk', '네온사인이 켜진 밤골목 산책'],
  ['05', 'Prairie Freight', '1900년 무렵 미국의 증기철도 화물 운송'],
  ['06', 'Second Hand', '과거의 자신과 함께 시계탑을 재가동하는 시간 복제 퍼즐']
]
function requireValue(test, reason) {
  if (!test) throw new Error(reason)
}
function clean(value) {
  return String(value ?? '').replace(/\s+/g, ' ').trim()
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/[\\|\[\]*_]/g, '\\$&')
}
function readSource(path) {
  requireValue(lstatSync(path).isFile() && realpathSync(path) === path, 'Unexpected file path ' + path)
  return readFileSync(path)
}
function imageInfo(path) {
  const png = readSource(path)
  requireValue(png.length > 64 && png.toString('hex', 0, 8) === '89504e470d0a1a0a'
    && png.toString('ascii', 12, 16) === 'IHDR', 'Not a PNG ' + path)
  const w = png.readUInt32BE(16), h = png.readUInt32BE(20)
  requireValue(w > 0 && h > 0 && w*h <= 34e6, 'Unexpected resolution ' + path)
  let last = false
  const chunks = []
  for (let p = 8; p + 12 <= png.length;) {
    const length = png.readUInt32BE(p), tag = png.toString('ascii', p+4, p+8)
    requireValue(p+12+length <= png.length, 'Incomplete PNG ' + path)
    requireValue(crc32(png.subarray(p+4, p+8+length)) === png.readUInt32BE(p+8+length),
      'Broken ' + tag + ' checksum in ' + path)
    if (tag === 'IDAT') chunks.push(png.subarray(p+8, p+8+length))
    p += 12+length
    if (tag === 'IEND') { last = true; break }
  }
  requireValue(last && chunks.length, 'Incomplete PNG ' + path)
  const data = inflateSync(Buffer.concat(chunks), { maxOutputLength: 280000000 })
  requireValue(data.length >= h, 'Missing image data ' + path)
  // Verify complete scanlines from standard non-interlaced browser captures.
  const channels = ({0:1,2:3,3:1,4:2,6:4})[png[25]]
  if (png[28] === 0 && channels) {
    const stride = 1 + Math.ceil(w * channels * png[24] / 8)
    requireValue(data.length === h*stride, 'Incomplete scanlines ' + path)
    for (let i=0; i<h; i++) requireValue(data[i*stride] <= 4, 'Invalid scanline in ' + path)
  }
  return { size: w + '×' + h, sha: createHash('sha256').update(png).digest('hex') }
}
// Earlier turns kept additional views in RESULT.md, before the optional detail field.
const scenes = JSON.parse(readSource(join(root, 'scene-links.json')))
const prior = JSON.parse(readSource(join(root, '2026-12-12', 'baseline.json')))
const dateLabel = date => date.slice(5).replace('-', '/')
const bytes = n => n.toLocaleString('en-US') + '바이트'
const difference = n => (n > 0 ? '+' : '') + bytes(n)
function readScene(id, path) {
  requireValue(typeof path === 'string' && /^(?:[\w.-]+\/)*[\w.-]+\.png$/i.test(path)
    && !path.split('/').some(s => s === '..' || s === '.'), id + ' invalid scene path')
  const name = id + '/' + path
  return { ...record(name, imageInfo), path: portable(name), original: name }
}
function comparison(id, round, left, right) {
  requireValue(left.size === right.size, id + ' mismatched comparison sizes at round ' + round)
  requireValue(left.sha !== right.sha, id + ' identical comparison images at round ' + round)
  return [left.path, right.path]
}
function collect([id, name, type]) {
  const base = prior.games.find(g => g.id === id) ?? (id === '06' ? {title:name, last:0, bytes:0} : null)
  requireValue(base?.title === name, id + ' missing baseline')
  const notes = join(root, id, 'progress', 'turns.jsonl')
  const lines = existsSync(notes) ? readSource(notes).toString('utf8').split(/\r?\n/) : []
  const rounds = []
  const seen = new Set()
  for (let line of lines) {
    line = line.trim()
    if (!line) continue
    const item = JSON.parse(line)
    const round = Number(item.round)
    requireValue(Number.isInteger(round) && round > 0 && !rounds.some(r => r.round === round),
      id + ' repeated or invalid round ' + item.round)
    const time = String(item.time ?? '').trim()
    requireValue(/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time), id + ' invalid time ' + time)
    const date = item.date || (round <= base.last ? prior.date : '2026-12-13')
    requireValue(/^\d{4}-\d{2}-\d{2}$/.test(date) &&
      new Date(date).toISOString().slice(0,10) === date, id + ' invalid date ' + date)
    requireValue(round <= base.last ? date === prior.date : date > prior.date, id + ' wrong session date')
    for (const key of ['change', 'test', 'next']) {
      requireValue(typeof item[key] === 'string', id + ' missing ' + key)
    }
    const capture = item.image
    requireValue(typeof capture === 'string' && (!capture || /^\d{3,}\.png$/i.test(capture)), id + ' unexpected image name')
    const info = capture ? readScene(id, 'progress/' + capture) : { path: '' }
    const extra = item.detail || scenes[id]?.[round]
    const scene = extra ? readScene(id, extra) : info
    const detail = scene.sha !== info.sha ? scene.path : ''
    const match = scenes.pairs?.[id]?.[round]
    const before = match?.before || item.before
    let pair
    if (before) {
      const left = readScene(id, before)
      // A supplementary view can be a different scene from the matched comparison.
      const after = match?.after || item.after || extra
      const right = after === extra ? scene : after === 'progress/' + capture ? info : readScene(id, after)
      pair = comparison(id, round, left, right)
    }
    const sound = item.audio || scenes.audio?.[id]?.[round]
    let audio = ''
    if (sound) {
      requireValue(typeof sound === 'string' && (sound === '.cache/promo/sfx.wav' ||
        /^(?:[\w-]+\/)*[\w-]+\.(?:mp3|wav|ogg)$/i.test(sound)), id + ' invalid audio path')
      record(id + '/' + sound, file => {
        const clip = readSource(file)
        requireValue(clip.length > 0, id + ' empty audio')
        return {sha: createHash('sha256').update(clip).digest('hex')}
      })
      audio = portable(id + '/' + sound)
    }
    const duplicate = !!capture && seen.has(info.sha)
    if (capture) seen.add(info.sha)
    const subject = clean(scenes.subjects?.[id]?.[round] || item.subject)
    const sameInput = match?.sameInput || item.sameInput
    rounds.push({round, date, time, ...info, duplicate, detail, pair, sameInput, audio, subject, change: clean(item.change), test: clean(item.test),
      next: clean(item.next)})
  }
  rounds.sort((a,b) => a.round-b.round)
  if (checkOnly) {
    for (const [index,r] of rounds.entries()) {
      requireValue(index+1 === r.round, id + ' missing round before ' + r.round)
      requireValue(r.path, id + ' missing screenshot for round ' + r.round)
    }
  }
  // A single turn may have matched captures of several different maps.
  const materials = scenes.materials?.[id] || []
  const targets = new Set()
  for (const {round, label, key, before, after} of materials) {
    const shot = rounds.find(r => r.round === round)
    requireValue(shot?.path && label && !targets.has(round + '/' + (key || '')), id + ' invalid material view')
    targets.add(round + '/' + (key || ''))
    if (!key) {
      requireValue(shot.pair && !before && !after, id + ' missing main comparison at round ' + round)
      continue
    }
    requireValue(/^[a-z0-9]+$/.test(key), id + ' invalid material key')
    const pair = comparison(id, round, readScene(id, before), readScene(id, after))
    requireValue(pair.some((path, side) => path !== shot.pair?.[side]), id + ' repeated comparison at round ' + round)
    shot.views ??= []
    shot.views.push({key, label, pair})
  }
  return { id, name, type, base, materials, rounds, shots: rounds.filter(r => r.path) }
}

const status = games.map(collect)
finishRecords(status.map(g => g.id))
if (checkOnly) {
  // Every available original and every portable copy was checked individually above.
  const old = status.flatMap(g => g.shots.filter(s => s.round <= g.base.last))
  if (old.every(s => existsSync(join(root,s.original)))) {
    const digest = createHash('sha256')
    for (const shot of old) digest.update(readSource(join(root,shot.original)))
    requireValue(digest.digest('hex') === prior.shotsSHA256, 'Previous session captures changed')
  }
}
// Use the estimates that the release script actually inserts into the warning pages.
const preview = spawnSync(process.execPath, [join(root, '..', 'check-release.mjs'), '--json'],
  { encoding: 'utf8', windowsHide: true })
requireValue(preview.stdout && !preview.error, preview.stderr || preview.error?.message || 'Release check did not run')
const release = JSON.parse(preview.stdout)
requireValue(preview.status === 0 || release.missing.length, 'Release check failed')
const checkPath = join(root,'release-check.json')
const verified = existsSync(checkPath) ? JSON.parse(readSource(checkPath)) : null
for (const game of status) {
  const entry = release.games.find(g => g.id === game.id)
  requireValue(entry?.title === game.name, 'Game list mismatch for ' + game.id)
  game.download = entry.bytes ? entry.download : '빌드 대기'
  game.byteDelta = entry.bytes ? entry.bytes - game.base.bytes : null
}
const allShots = status.flatMap(g => g.shots)
const extraShots = allShots.filter(r => r.date > prior.date)
const repeated = allShots.filter(r => r.duplicate).length
const pairCount = allShots.reduce((n, r) => n + Number(Boolean(r.pair)) + (r.views?.length || 0), 0)
const materialLinks = status.flatMap(g => g.materials.filter(m => !m.menuOnly).map(({round, key, label}) =>
  '[' + g.id + ' · ' + label + '](REVIEW.html#' + g.id + '-' + round + '-detail' + (key ? '-' + key : '') + ')'))
const doc = [marker, '# Astra Arcade · 게임별 플레이 기록', '',
  '첫 다섯 게임은 2026년 12월 12일 18시 56분부터 23시 56분까지, 12월 13일 1시 22분부터 3시 12분까지 개선하고 검증했습니다. 그 뒤 다섯 게임을 한 차례씩 더 개선해 홍보 영상을 촬영하고, 여섯 번째 게임 Second Hand를 별도로 제작했습니다. 시각은 각 제작 대화의 한국 시각 기록을 따릅니다.', '',
  '**' + allShots.length + '회 플레이 기록** · 전후 비교 ' + pairCount +
    '쌍 · 별도 장면 ' + allShots.filter(r => r.detail).length + '장 · 플레이 녹음 ' + allShots.filter(r => r.audio).length + '개', '',
  ...(existsSync(join(root,'overview.webp')) ? ['![게임별 플레이 화면과 다운로드 예상 용량](overview.webp)', ''] : []),
  '[최신 화면 한눈에 보기](REVIEW.html#all) · [첫 회차와 최신 회차 비교하기](REVIEW.html#01-1-latest)', '',
  ...(existsSync(join(root,'changes.webp')) ? ['[마지막 회차에서 달라진 장면](changes.webp)', ''] : []),
  ...(existsSync(join(root,'promo/README.md')) ? ['[홍보 영상 편집 기록과 장면별 출처](promo/README.md)', ''] : []),
  '게임과 두 회차를 고른 다음 중앙선을 움직이면 전후 차이를 볼 수 있습니다.' +
    (repeated ? ' 전체 ' + allShots.length + '회 중 ' + repeated + '건은 고정된 시점의 화면이 앞선 회차와 같습니다. 해당 회차의 별도 장면과 검사 기록에서 변경 사항을 확인하세요.' : ''), '',
  '## 12월 13일 추가 개선 · ' + extraShots.length + '회', '',
  '### 홍보 영상에 담은 다섯 게임', '',
  '각 게임을 한 차례씩 개선한 뒤 게임당 세 컷을 촬영했습니다. 실제 플레이 검사는 조작 화면을 포함합니다. 영상은 조작부를 숨기고 장면에 따라 촬영 전용 카메라를 사용했습니다.', '',
  '- **01 · Orbit Rally**　[계측 게이트 그림자](REVIEW.html#01-39-detail)의 깜빡임을 줄였습니다. 768×432의 도로 단독 검사에서 원거리 밝기 차가 10을 넘은 표본은 692건에서 37건으로 줄었습니다.',
  '- **02 · Xeno Siege**　세로 화면에서 [우림의 경고 원](REVIEW.html#02-36-detail)과 조작부가 겹친 표본이 16.85%에서 0.13%로, [모성](REVIEW.html#02-36-detail-portrait)에서는 14.24%에서 0.02%로 줄었습니다. 전환 직후에는 겹침이 일부 남아 있습니다.',
  '- **03 · Skybound**　이륙 직후 [아기 구름고래를 부르면](REVIEW.html#03-34-detail) 활공 시간이 길어집니다. 실시간으로 조향해 고리를 통과한 뒤 착륙하고, 재접속 후에도 보상이 남는지 확인했습니다.',
  '- **04 · Neon Walk**　[밤배 위의 꽃불](REVIEW.html#04-35-detail)은 위치에 따라 소리가 들리는 방향과 시점이 달라집니다. [부두의 소리 듣기](04/sound/canal035.mp3)',
  '- **05 · Prairie Freight**　[동륜과 연결봉](REVIEW.html#05-32-detail)에 황동 급유구와 강철 마개를 추가했습니다. 닦인 금속과 기름막이 빛을 다르게 반사합니다. 강변에서 화면 밖 지형을 덜 그려 평균 삼각형 수가 12.38% 줄었습니다.', '',
  ...(status[5].shots.length ? ['**06 · Second Hand**　영상에는 마지막 카드만 등장합니다. [첫 플레이와 검증 결과](#game-06)는 아래에서 별도로 확인할 수 있습니다.', ''] : []),
  '### 촬영 전 개선 기록', '',
  '[12월 12일 종료 화면](2026-12-12/overview.webp) · [이전 합본의 검증 기록](2026-12-12/release-check.json) · [이전 용량 경고](2026-12-12/download.webp)', '',
  '### 텍스처 개선 전후', '',
  ...(materialLinks.length ? [materialLinks.join('　/　'), ''] : []),
  '- **01 · Orbit Rally**　[아치 아래 같은 지점](REVIEW.html#01-38-detail-road)에서 자갈과 사암 퇴적층을 비교할 수 있습니다. 모래가 타이어에 눌린 자리와 옆으로 밀려 쌓인 자리를 구분했습니다. [고속 구간](01/review/round-038/verified/race-332.png)을 포함한 3.2km 완주 평균은 PC와 터치 모의 화면 모두 59.9fps였습니다.',
  '- **02 · Xeno Siege**　[우림의 뿌리와 이끼](REVIEW.html#02-35-detail), [모성의 알주머니](REVIEW.html#02-33-detail-eggs), [모성의 위험 표시](REVIEW.html#02-34-detail)를 비교하세요. 568×320 창에서 옆으로 이동할 때 우림 지면의 큰 밝기 변화가 54.1% 줄었습니다.',
  '- **05 · Prairie Freight**　[실린더와 급유관](05/evidence/27-dusk.png)에서 기름 자국과 광택을, [운전실](05/evidence/31-receiver.png)에서 황동 손잡이와 격자 발판의 마모를 확인할 수 있습니다. 배경 배치는 유지했습니다.', '',
  '### 탐험과 산책', '',
  '- **03 · Skybound**　[비행선에 모인 동료](03/evidence/032/voyage-crew.png)와 함께 [활공](03/evidence/033/escort-grove.png)해 아홉 목적지에 착륙했습니다. 단독 비행과 동료 비행은 하강 시간이 다릅니다. [호출음 듣기](03/evidence/033/rally.wav)',
  '- **04 · Neon Walk**　[우산을 쓴 여우](04/survey/crossing032/crosswalk.png), [잉어 깃발](04/survey/koi033/koi.png), [연못과 청개구리](04/survey/fountain034/pour.png)를 골목에 배치했습니다. [연못 앞을 걸을 때의 소리](04/sound/water034.mp3)에서 좌우 방향 변화를 들을 수 있습니다.', '',
  '### 홍보 영상 촬영 전 확인한 사항', '',
  '- 01의 768×432 고속 주행에서는 밝기 차가 10을 넘는 근거리 표본이 직전 회차의 42건에서 44건으로 늘었습니다. 02의 세로 화면에서는 하단 버튼이 매복 경고 원 안쪽 일부와 겹칩니다.',
  '- 05의 개조 열차를 강변에서 확대했을 때 RTX 4060에서 55.99~58.99fps가 나왔습니다. 기본 편성으로 한 바퀴 달린 평균은 59.93fps였습니다.',
  '- 휴대전화 실기기, Safari와 Firefox, Cloudflare에서 실제로 전송되는 데이터량은 이번 로컬 검사에 포함하지 않았습니다.', '',
  '### 게임별 결과', '',
  '| 게임 | 누적 | 추가 | 최신 화면 | 추가 작업 전후 | 예상 다운로드 | 용량 변화 |',
  '| --- | ---: | ---: | --- | --- | ---: | ---: |']
for (const g of status) {
  const last = g.shots.at(-1)
  const count = g.shots.filter(s => s.round > g.base.last).length
  doc.push('| [' + g.id + ' · ' + g.name + '](#game-' + g.id + ') | ' + g.rounds.length + ' | ' + count +
    ' | ' + (last ? '[' + dateLabel(last.date) + ' ' + last.time + '](' + last.path + ')' : '첫 촬영 대기') +
    ' | ' + (count && g.base.last ? '[' + g.base.last + '회 → ' + last.round + '회](REVIEW.html#' + g.id + '-' + g.base.last + '-latest)' : count ? '신규 게임' : '—') +
    ' | ' + g.download + ' | ' + (g.byteDelta == null ? '—' : difference(g.byteDelta)) + ' |')
}
for (const g of status) {
  const recent = g.shots.filter(s => s.round > g.base.last)
  if (!recent.length) continue
  doc.push('', '**' + g.name + '**', '')
  for (const r of recent) {
    doc.push('- [' + r.round + '회 · ' + r.time + '](' + (r.detail || r.path) + ')　' + r.change +
      (r.pair ? ' [전후 비교](REVIEW.html#' + g.id + '-' + r.round + '-detail)' : '') +
      (r.views || []).map(v => ' [' + v.label + ' 비교](REVIEW.html#' + g.id + '-' + r.round + '-detail-' + v.key + ')').join('') +
      (r.audio ? ' [녹음](' + r.audio + ')' : ''))
  }
}
if (release.missing.length) {
  doc.push('', '**합본 검사 미완료**　누락되거나 비어 있는 파일은 ' + release.missing.map(clean).join(', ') + '입니다.')
} else {
  doc.push('', '**합본 크기**　공통 페이지를 포함해 ' + release.files + '개 파일, 총 ' + bytes(release.total) +
    '입니다. 12월 12일 합본(' + bytes(prior.total) + ') 대비 ' + difference(release.total - prior.total) +
    '입니다. 가장 큰 파일은 `' + release.largest + '`(' + bytes(release.largestBytes) + ')입니다.', '',
    '예상 다운로드는 이 기록을 갱신할 때 게임별 데이터 경고 화면에 표시할 값입니다. 게임 파일의 압축 전 크기를 올림해 표시하며, 네트워크 전송량은 압축과 캐시에 따라 달라집니다. 플레이 기록과 녹음은 배포에서 제외합니다.')
}
if (verified?.sha256 === release.sha256 && !release.missing.length) {
  const time = new Date(verified.verifiedAt).toLocaleString('ko-KR', {
    timeZone:'Asia/Seoul', month:'long', day:'numeric', hourCycle:'h23', hour:'2-digit', minute:'2-digit', second:'2-digit'
  })
  const size = ({width,height}) => width + '×' + height
  doc.push('', '## 합본 검증 · ' + time + ' KST', '',
    '로컬 미리보기에서 가져온 ' + verified.files + '개 파일은 모두 배포 폴더의 파일과 바이트 단위로 일치했습니다. ' +
    'Chrome ' + clean(verified.chrome) + '에서 PC 화면(' + size(verified.desktop) + ')과 터치 에뮬레이션 화면(' + size(verified.phone) + ')으로 게임 ' + verified.games.length + '개를 실행했습니다.', '',
    ...(verified.cardDownloads ? ['- 홈의 게임 카드 여섯 개를 각각 열고, PLAY 옆에 표시한 예상 다운로드 용량이 확인 화면과 일치하는지 검사했습니다.'] : []),
    '- 게임 주소를 직접 열면 예상 다운로드 용량이 표시됩니다. 확인 전에 돌아갔을 때 게임 본편 요청은 없었습니다.',
    ...(verified.retryAndReload ? ['- 각 게임에서 첫 다운로드를 일부러 끊었습니다. 키보드로 다시 시도하자 게임이 한 번만 열렸고, 새로고침하면 용량을 다시 확인하기 전까지 본편 요청이 없었습니다.'] : []),
    '- 확인 후 각 게임의 시작 조작을 거쳐 플레이 화면이 표시됐습니다. 이 검사는 브라우저 에뮬레이션으로 진행했으며 실기기 성능은 기종에 따라 달라집니다.', '',
    '[용량 경고 화면](download.webp) · [검사 결과와 SHA-256](release-check.json) · [검사 도구](verify-release.mjs)')
  if (verified.portraits) {
    const previews = status.map(g => {
      const path = 'portrait-' + g.id + '.webp'
      requireValue(verified.portraits.includes(path) && readSource(join(root,path)).length > 0, 'Missing ' + path)
      return '![' + g.name + ' 세로 화면](' + path + ')'
    })
    doc.push('', '### 합본에서 게임을 시작한 직후의 세로 화면', '',
      '| ' + status.map(g => g.name).join(' | ') + ' |', '| ' + status.map(() => '---').join(' | ') + ' |',
      '| ' + previews.join(' | ') + ' |')
  }
}
const pairs = status.filter(g => g.shots.some(r => r.pair))
const caption = r => r.round + '회' + (r.subject ? ' ' + r.subject : '')
if (pairs.length) {
  doc.push('', '## 장면과 재질 전후 비교', '',
    '20시 40분부터 경주차와 증기기관차의 곡면을 매끄럽게 잇고 부품이 맞닿는 경계를 또렷하게 다듬었습니다. 21시 13분부터 경주차의 물리 기반 렌더링(PBR)과 배경 조명을 집중 점검했습니다. 증기철도는 배경 배치를 유지하고 기름이 밴 구동축, 마찰로 닳은 강철과 연통의 그을음을 구분했습니다.', '',
    '회차를 선택하면 왼쪽에 수정 전, 오른쪽에 수정 후 화면이 열립니다. 2배 또는 4배로 확대한 다음 사진을 끌면 양쪽이 함께 이동합니다. 카메라 연출까지 달라진 장면은 같은 조작을 한 시점으로 비교했습니다.', '')
  for (const g of pairs) {
    const links = g.shots.filter(r => r.pair).flatMap(r => {
      const target = '](REVIEW.html#' + g.id + '-' + r.round + '-detail'
      const label = g.materials.find(m => !m.key && m.round === r.round)?.label
      return ['[' + (r.views && label ? r.round + '회 ' + label : caption(r)) + target + ')',
        ...(r.views || []).map(v => '[' + r.round + '회 ' + v.label + target + '-' + v.key + ')')]
    })
    doc.push('- **' + g.name + '**　' + links.join(' · '))
  }
}
for (const g of status) {
  const clips = g.shots.filter(r => r.audio)
  if (clips.length) doc.push('', '## ' + g.name + ' · 플레이 녹음', '',
    clips.map(r => '[' + caption(r) + '](' + r.audio + ')').join(' · '))
}
doc.push('', '## 회차별 화면과 실행 결과')
for (const g of status) {
  doc.push('', '<a id="game-' + g.id + '"></a>', '', '### ' + g.id + ' · ' + g.name, '', g.type, '')
  if (!g.rounds.length) doc.push('첫 플레이 기록을 기다리고 있습니다.', '')
  for (const r of g.rounds) {
    doc.push('#### ' + r.round + '회 · ' + dateLabel(r.date) + ' ' + r.time, '', r.change, '')
    if (r.path) {
      doc.push('![' + g.name + ' ' + r.round + '회 플레이 화면](' + r.path + ')', '',
        '[화면 ' + r.size + '](' + r.path + ')' + (r.detail ? ' · [변경 장면 보기](' + r.detail + ')' : '') +
        (r.pair ? ' · [' + (r.sameInput ? '같은 조작 시점 비교' : '같은 구도에서 비교') + '](REVIEW.html#' + g.id + '-' + r.round + '-detail) · [수정 전](' + r.pair[0] + ') · [수정 후](' + r.pair[1] + ')' : '') +
        (r.audio ? ' · [플레이 녹음 듣기](' + r.audio + ')' : '') +
        (r.duplicate ? ' · 이전 회차와 같은 이미지입니다.' : ''), '')
      for (const v of r.views || []) doc.push('[' + v.label + ' 비교](REVIEW.html#' + g.id + '-' + r.round + '-detail-' + v.key +
        ') · [수정 전](' + v.pair[0] + ') · [수정 후](' + v.pair[1] + ')', '')
    } else doc.push('이 회차에는 확인 가능한 화면이 없습니다.', '')
    doc.push('**실행 확인**　' + r.test, '')
    if (r.next) doc.push('**다음 점검**　' + r.next, '')
  }
  const result = 'records/' + g.id + '/RESULT.md'
  if (existsSync(join(root, result))) doc.push('[' + g.name + ' 조작법 및 검증 메모](' + result + ')', '')
}
doc.push('---', '', '이 문서는 각 게임의 progress/turns.jsonl과 플레이 화면을 읽어 [기록 도구](track-progress.mjs)로 갱신합니다. Git에는 원본 해상도의 WebP와 선택한 녹음을 보관합니다. 촬영한 PC에서는 [원본 PNG로 비교](REVIEW.html?originals)할 수 있습니다. 게임별 보고서에서 링크 없이 경로만 표시한 시험 자료는 해당 PC에 남아 있습니다.', '')
// Store only display fields. The comparison works offline from a file URL.
const viewPath = join(root, 'review-data.js')
const viewMarker = '// Astra Arcade / generated by track-progress.mjs'
const viewRows = status.map(({id, name, type, download, byteDelta, base, shots, materials}) => ({
  id, name, type, download, byteDelta, base: base.last,
  materials: materials.map(({round, key, label, menuOnly}) => ({round, key, label, menuOnly})),
  shots: shots.map(({round, date, time, path, detail, pair, views, sameInput, audio, subject, change, test, next}) =>
    ({round, date, time, path, detail, pair, views, sameInput, audio, subject: plain(subject), change: plain(change), test: plain(test), next: plain(next)}))
}))
function plain(value) {
  return value.replace(/\\([\\|\[\]*_])/g, '$1')
    .replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&')
}
const viewData = viewMarker + '\nconst reviewGames = ' +
  JSON.stringify(viewRows, null, 2).replaceAll('<','\\u003c') + '\n'
const previousData = existsSync(viewPath) ? readSource(viewPath).toString('utf8') : ''
requireValue(!previousData || previousData.startsWith(viewMarker), 'Unrecognised review data')
if (checkOnly) requireValue(viewData === previousData, 'Comparison needs updating')
else if (viewData !== previousData) writeFileSync(viewPath, viewData, {encoding:'utf8', flag: previousData ? 'w' : 'wx'})
const updated = doc.join('\n').replace(/\]\((0[1-6]\/[\w./-]+\.(?:png|mp3|wav|ogg))\)/g,
  (_, name) => '](' + portable(name) + ')')
const original = existsSync(destination) ? readSource(destination).toString('utf8') : ''
requireValue(!original || original.startsWith(marker), 'Existing report is not managed by this script')
if (checkOnly) requireValue(updated === original, 'Report needs updating')
else if (updated !== original) writeFileSync(destination, updated, {encoding:'utf8', flag: original ? 'w' : 'wx'})
for (const g of status) {
  const r = g.rounds.at(-1)
  console.log(g.id, g.rounds.length, 'turns,', g.shots.length, 'screens,', r?.time ?? '-', r?.path ?? '-', r?.size ?? '-')
}

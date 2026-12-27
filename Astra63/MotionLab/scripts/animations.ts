import { enableNodeExport } from './node-export'
import { entries, schools, themes, themeTotals, themeList, displayEntry, totals, pairCount, type Entry } from '../src/catalog'
import { exportGlb } from '../src/export'
import { modelsIn } from '../src/generators'
import { createRequire } from 'node:module'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import { zipSync, unzipSync, strToU8 } from 'fflate'

const {version}=JSON.parse(readFileSync('package.json','utf8'))
const validator=createRequire(import.meta.url)('gltf-validator')
enableNodeExport()

// A file has one bind pose, one costume and one equipment set. Keep even
// unarmed classes distinct so their hands, helmets and floor contact match.
const byFile=new Map<string,Entry[]>()
const records=entries.map(source=>{
  const clip=displayEntry(source)
  const {code,id,modelKey,title,en,theme:sourceTheme,group,weapon,duration,loop,markers,tags,cues,shots,shared}=clip
  const theme:keyof typeof themes=shared?'shared':sourceTheme
  const fixture=clip.prop?.id
  const family=!fixture || fixture===group ? group : fixture.startsWith(group+'-') ? fixture : group+'-'+fixture
  const folder=theme[0].toUpperCase()+theme.slice(1)
  const stem=family+(weapon==='none'||weapon===group?'':'-'+weapon)
  const path=folder+'/'+stem.replace(/([a-z])([A-Z])/g,'$1-$2').toLowerCase()+
    (clip.partner?.radio?'-radio':'')+(clip.partner?'-pair':'')+'.glb'
  assert.match(path,/^(Fantasy|Modern|Shared|Romance|Life|Apocalypse)\/[a-z0-9-]+\.glb$/)
  const list=byFile.get(path)??[]
  list.push(clip)
  byFile.set(path,list)
  const seconds=(t:number)=>+(duration*t).toFixed(6)
  return {code,id,modelKey,title,en,theme,sourceTheme,sharedKind:shared?.kind,sharedWith:shared?.themes,mannequin:clip.mannequin,
    group,label:schools[group].label,weapon,duration,loop,path,tags,
    actors:clip.partner?2:1,partner:clip.partner?.role,sharedProp:clip.partner?.radio?'FieldRadio':undefined,
    prop:fixture,propRoot:clip.prop?.create().name,propNodes:clip.prop?.tracks.map(t=>t.name),
    markers:markers.map(m=>({time:seconds(m.at),label:m.label})),
    effects:cues?.map(({at,end,...cue})=>({...cue,time:seconds(at),end:seconds(end)})),
    shots:shots?.map(s=>({start:seconds(s.start),release:seconds(s.release),end:seconds(s.end)}))}
})

const files:Record<string,Uint8Array>={}
let keys=0,bytes=0
for(const [name,clips] of byFile) {
  const data=new Uint8Array(await exportGlb(clips))
  const {issues}=await validator.validateBytes(data)
  assert.equal(issues.numErrors+issues.numWarnings,0,name+JSON.stringify(issues.messages))
  const length=new DataView(data.buffer).getUint32(12,true)
  const json=JSON.parse(new TextDecoder().decode(data.subarray(20,20+length)))
  assert.equal(json.animations.length,clips.length,name)
  assert.deepEqual(json.scenes[json.scene].extras.generatorModels,modelsIn(clips),name)
  assert.equal(json.skins.length,clips[0].partner?2:1,name)
  for(const skin of json.skins) assert.equal(skin.joints.length,19,name)
  for (const [i,motion] of clips.entries()){
    const animation=json.animations[i]
    assert.equal(animation.name,motion.id)
    assert.equal(animation.extras.modelKey,motion.modelKey,motion.id)
    assert.equal(animation.extras.mannequin,motion.mannequin,motion.id)
    const input=json.accessors[animation.samplers[0].input]
    assert.ok(Math.abs(input.max[0]-motion.duration)<.00001)
    keys+=input.count
  }
  files[name]=data
  bytes+=data.length
}

const csv=(values:(string|number)[])=>values.map(s=>'"'+String(s).replaceAll('"','""')+'"').join(',')
files['motions.csv']=strToU8('\uFEFF'+[
  csv(['코드','테마','분류','한글 이름','영문 이름','애니메이션 ID','길이(초)','유형','장비','파일','인원','상대 역할','공유 소품','원본 테마','사용 테마','생성 모델 키']),
  ...records.map(m=>csv([m.code,themes[m.theme],m.label,m.title,m.en,m.id,m.duration,
    m.loop?'반복':'단발',m.weapon,m.path,m.actors,m.partner??'',m.sharedProp??m.prop??'',themes[m.sourceTheme],
    m.sharedWith?.map(k=>themes[k]).join(' · ')??themes[m.sourceTheme],m.modelKey])),
].join('\r\n'))
files['motions.json']=strToU8(JSON.stringify({version,units:'meters',up:'+Y',forward:'+Z',
  timeUnit:'seconds',baseSampleRate:60,totals:themeTotals,sourceTotals:totals,pairCount,generatorModels:modelsIn(entries),clips:records},null,2))
files['README.txt']=strToU8([
  'MotionLab '+version,
  '',
  themeList.map(k=>themes[k]+' '+themeTotals[k]+'종').join(' · '),
  '공용 모션은 Shared 폴더에 한 번만 수록하며 회색 마네킹을 사용합니다.',
  '웹에서 원본 캐릭터를 선택하면 해당 모습으로 개별 GLB를 저장할 수 있습니다.',
  '2인 동작 '+pairCount+'종은 두 인물이 같은 시간축을 사용합니다.',
  '먼저 motions.csv에서 카드 번호 또는 이름을 찾아 파일과 애니메이션 ID를 확인하세요.',
  '한 GLB에 같은 캐릭터와 장비를 쓰는 동작이 여러 개 들어 있습니다.',
  '파일을 불러온 뒤 애니메이션 ID로 동작을 선택하세요. 웹 도감에서는 하나씩 별도로 저장할 수 있습니다.',
  '',
  '거리 단위는 m이고 위쪽은 +Y, 캐릭터 정면은 +Z입니다.',
  '한 사람당 관절 19개의 리그에 초당 60회 기준으로 IK 결과를 기록했습니다.',
  '2인 파일은 이름이 -pair.glb로 끝납니다. 한 애니메이션에서 두 리그가 같은 시간축을 씁니다.',
  '상대역 관절은 partner_로 시작합니다. 상대 위치를 유지하려면 두 루트를 함께 배치하세요.',
  'Blender에서는 RangerRig와 PartnerRig에 같은 이름의 동작을 선택하고 시작 프레임을 맞추세요.',
  'W032의 압박은 부상자 조끼의 셰이프 키에, W068의 무전기 위치는 FieldRadio에 함께 기록됩니다.',
  '두 역할과 연동되는 소품이나 셰이프 키도 같은 시간축에서 재생하세요.',
  'W129~W160에는 상자, 바퀴 들것, 차량 또는 문과 해치가 포함됩니다.',
  'motions.json에서 propRoot는 소품의 기준 노드이며 propNodes는 함께 재생할 노드 목록입니다.',
  '빠른 타격, 활시위, 지면 접촉에는 일부 중간 키가 추가됩니다.',
  '이동 루프는 제자리 재생용입니다. 단발 동작에는 골반 이동이 포함될 수 있습니다.',
  '다른 캐릭터에 적용하려면 리타기팅이 필요합니다.',
  'motions.json은 구간 표시, 시각 효과 발생 시점, 활 발사 시점을 초 단위로 제공합니다.',
  '무대, 조명, 파티클과 브라우저 셰이더는 GLB에 포함되지 않습니다.',
].join('\r\n'))
if(process.argv.includes('--qa')){
  const root='.qa/modern/animation-check/'
  for(const [name,data] of Object.entries(files)){
    assert.match(name,/^((Fantasy|Modern|Shared|Romance|Life|Apocalypse)\/[a-z0-9-]+\.glb|motions\.(csv|json)|README\.txt)$/)
    mkdirSync(dirname(root+name),{recursive:true})
    writeFileSync(root+name,data)
  }
  console.log({root,...totals,glbs:byFile.size,keys,bytes})
} else {
  const members=Object.fromEntries(Object.entries(files).map(([name,data])=>
    [name,[data,{mtime:new Date(2026,0,1)}] as [Uint8Array,{mtime:Date}]]))
  const zip=zipSync(members,{level:6})
  const filename='MotionLab-v'+version+'-animations.zip'
  writeFileSync(filename,zip)
  const check=unzipSync(readFileSync(filename))
  for(const [name,data] of Object.entries(files)) assert.ok(Buffer.from(data).equals(check[name]),name)
  console.log({filename,...totals,glbs:byFile.size,keys,bytes,packed:zip.length,
    sha256:createHash('sha256').update(zip).digest('hex')})
}

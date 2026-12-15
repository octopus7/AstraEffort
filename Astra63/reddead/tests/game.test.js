import test from 'node:test'
import assert from 'node:assert/strict'
import {
  angle, blocked, conversation, dir, distance, finishTalk, mount, nearby,
  objectives, opening, restore, saveData, startChase, surface, topics, updateSim
} from '../src/game.js'
import { river } from '../src/land.js'

const dt = 1 / 60
const goalKeys = s => objectives(s).slice(2)

function advance(s, seconds, input = {}, blocks = []) {
  for (let i = 0; i < Math.round(seconds / dt); i++) {
    const event = updateSim(s, input, blocks, dt)
    if (event) return event
  }
}

// Place a character at a topic for dialogue tests only. Pursuit tests below
// use the real controls throughout, including turning, braking and water drag.
function visit(s, key) {
  const [x,z] = topics[key]
  Object.assign(s, {x,z})
  if (s.mounted) Object.assign(s, {horseX:x, horseZ:z})
  assert.equal(nearby(s), key)
  const lines = conversation(s,key)
  assert.ok(lines.length && lines.every(line => line.trim().length))
  return {lines, event:finishTalk(s,key)}
}

function pursue(s, route, run) {
  const paths = {
    bridge: [[17,-72],[30,-31],[30,27],[20,56],[3,78]],
    ford: [[-20,-62],[-35,-25],[-36,0],[-36,21],[-20,66]]
  }
  const waypoints = [[-6,-145],[5,-103],...paths[route],[0,96]]
  let i = 0
  // A proportional controller follows the trail, without modifying position.
  for (let frame = 0; frame < 80 / dt; frame++) {
    if (i < waypoints.length - 1 && distance(s,waypoints[i]) < 4) i++
    const error = angle(s.yaw, dir(s,waypoints[i]))
    const steer = Math.max(-1, Math.min(1, 3 * error))
    const event = updateSim(s,{forward:1, steer, run},[],dt)
    assert.ok(Number.isFinite(s.speed + s.x + s.z + s.stamina + s.danger))
    if (event) return event
  }
  assert.fail('Pursuit timed out on ' + route)
}

test('the creek opens with two leads and ink can be investigated immediately', () => {
  const s = opening()
  assert.equal(nearby(s),'ink')
  assert.deepEqual(goalKeys(s),['ink','law'])
  assert.equal(visit(s,'ink').event,'done')
  assert.ok(s.ink)
  assert.ok(goalKeys(s).includes('tracks'))
  assert.ok(goalKeys(s).includes('law'))
})

test('ink first and sheriff first change dialogue without losing either investigation', () => {
  const a = opening(), b = opening()
  const inkFirst = visit(a,'ink')
  const lawFirst = visit(b,'law')
  const lawLater = visit(a,'law')
  const inkLater = visit(b,'ink')
  assert.notDeepEqual(inkFirst.lines,inkLater.lines)
  assert.notDeepEqual(lawFirst.lines,lawLater.lines)
  for (const s of [a,b]) {
    assert.ok(s.law && s.ink)
    assert.deepEqual(goalKeys(s),['tracks'])
    assert.equal(visit(s,'tracks').event,'done')
    assert.deepEqual(goalKeys(s),['cloth'])
    visit(s,'cloth')
    assert.deepEqual(goalKeys(s),['proof'])
  }
})

test('stable, cloth and proof react to the evidence found before meeting them', () => {
  const a = opening(), b = opening()
  visit(a,'stable')
  assert.notDeepEqual(visit(a,'tracks').lines,visit(b,'tracks').lines)
  const c = opening()
  assert.notDeepEqual(visit(b,'cloth').lines,visit(c,'cloth').lines)
  visit(b,'law')
  const original = visit(b,'proof'), copy = visit(c,'proof')
  assert.notDeepEqual(original.lines,copy.lines)
  for (const result of [original,copy]) assert.equal(result.event,'book')
  for (const s of [b,c]) {
    assert.ok(s.proof)
    assert.equal(s.phase,'read')
    assert.deepEqual(goalKeys(s),['proof'])
    assert.equal(visit(s,'proof').event,'ride')
    assert.equal(s.phase,'chase')
    assert.ok(s.mounted)
    assert.deepEqual(goalKeys(s),['fork'])
  }
})

test('rain fades the hoofprints progressively but leaves cloth and the mill accessible', () => {
  const s = opening()
  const [x,z] = topics.tracks
  Object.assign(s,{x,z,time:s.rainAt-1})
  advance(s,.5)
  assert.equal(s.wet,0)
  assert.equal(s.fade,0)
  assert.equal(nearby(s),'tracks')
  advance(s,9)
  assert.ok(s.wet>0 && s.wet<1)
  assert.ok(s.fade>0 && s.fade<1)
  assert.equal(nearby(s),'tracks')
  const previous = s.fade
  advance(s,10)
  assert.equal(s.wet,1)
  assert.ok(s.fade>previous && s.fade<1)
  advance(s,25)
  assert.equal(s.fade,1)
  assert.equal(nearby(s),undefined)
  assert.deepEqual(goalKeys(s),['cloth'])
  visit(s,'cloth')
  assert.equal(visit(s,'proof').event,'book')
  assert.equal(s.tracks,false)
})

test('the cloth or approach to the sawmill starts rain even on a quick ride', () => {
  const s = opening()
  visit(s,'cloth')
  advance(s,14)
  assert.equal(s.wet,1)
  const fast = {...opening(), z:-112}
  advance(fast,.25)
  assert.ok(fast.wet>0)
  assert.deepEqual(goalKeys(fast),['proof'])
})

test('surface sounds distinguish bridge, water, dry trail, mud and grass', () => {
  const s = opening()
  const at = (x,z,wet=0) => surface({...s,x,z,wet})
  assert.equal(at(30,0,1),'wood')
  assert.equal(at(-36,river(-36)),'water')
  assert.equal(at(0,125),'gravel')
  assert.equal(at(0,125,1),'mud')
  assert.equal(at(76,132),'grass')
})

test('speed ramps up, brakes through a stop, reverses and drains or restores stamina', () => {
  const s = {...opening(),x:0,z:170,yaw:0}
  advance(s,.25,{forward:1,run:true})
  assert.ok(s.speed>0 && s.speed<4)
  advance(s,4,{forward:1,run:true})
  assert.ok(s.speed>8 && s.stamina<1)
  const spent = s.stamina
  advance(s,2,{forward:-1})
  assert.ok(s.speed<0)
  advance(s,5)
  assert.equal(s.speed,0)
  assert.ok(s.stamina>spent && s.stamina<=1)
  assert.equal(s.horseX,s.x)
  assert.equal(s.horseZ,s.z)
  assert.equal(s.horseYaw,s.yaw)
  assert.ok(s.travel>0)
})

test('walking, trotting and galloping have distinct speeds and shallow water slows the horse', () => {
  const ride = (controls, changes={}) => {
    const s = {...opening(),x:0,z:154,yaw:0,...changes}
    advance(s,3,{forward:1,...controls})
    return s.speed
  }
  const walk=ride({slow:true}), trot=ride({}), gallop=ride({run:true})
  assert.ok(walk<trot && trot<gallop)
  assert.ok(ride({run:true},{x:-36,z:0,yaw:Math.PI/2}) < gallop)
  assert.ok(ride({run:true},{mounted:false}) < trot)
})

test('dismount, whistle, close-range remount and mounted movement keep rider and horse in sync', () => {
  const s = {...opening(),x:0,z:150,yaw:0}
  advance(s,.25)
  assert.equal(mount(s,[]),true)
  assert.equal(s.mounted,false)
  const horse = [s.horseX,s.horseZ]
  advance(s,3,{forward:1})
  assert.deepEqual([s.horseX,s.horseZ],horse)
  assert.equal(mount(s,[]),false)
  s.call=true
  advance(s,3)
  assert.equal(s.call,false)
  assert.ok(distance(s,[s.horseX,s.horseZ])<3)
  assert.equal(mount(s,[]),true)
  assert.ok(s.mounted)
  assert.deepEqual([s.x,s.z,s.yaw],[s.horseX,s.horseZ,s.horseYaw])
})

test('solid walls and world bounds stop travel and an obstructed dismount is refused', () => {
  const s = {...opening(),x:0,z:125,yaw:0}
  const walls = [[-5,118,5,120,4]]
  advance(s,4,{forward:1,run:true},walls)
  assert.ok(s.z>=120 && s.z<122)
  assert.ok(!blocked(s.x,s.z,walls,.5))
  assert.ok(blocked(0,119,walls))
  for (const [x,z] of [[-150,0],[150,0],[0,-230],[0,200]]) assert.ok(blocked(x,z,[]))
  assert.equal(mount(s,[[-5,110,5,130,4]]),false)
  assert.equal(s.mounted,true)
})

test('checkpoint restore preserves progress while clearing transient motion and tolerating invalid data', () => {
  const s = opening()
  visit(s,'law')
  visit(s,'cloth')
  advance(s,5,{forward:1,steer:.1})
  s.call=true
  const saved = saveData(s)
  assert.notEqual(s.speed,0)
  assert.deepEqual(restore(saved),{...s,speed:0,turn:0,call:false})
  for (const raw of [undefined,null,'','{','{}','null','{"phase":"end"}',
    JSON.stringify({...s,version:999}), JSON.stringify({...s,x:null}), JSON.stringify({...s,phase:'bad'})]) {
    assert.deepEqual(restore(raw),opening())
  }
})

test('the chase blocks dismount and dialogue, with a grace window then capture and retry', () => {
  const s = opening()
  visit(s,'proof')
  const readState = restore(saveData(s))
  assert.equal(visit(readState,'proof').event,'ride')
  assert.equal(mount(readState,[]),false)
  assert.equal(nearby({...readState,x:topics.proof[0],z:topics.proof[1]}),undefined)
  const checkpoint = saveData(readState)
  advance(readState,2)
  assert.equal(readState.danger,0)
  assert.equal(advance(readState,30),'caught')
  const retry = restore(checkpoint)
  assert.equal(retry.danger,0)
  assert.equal(retry.chaseTime,0)
  assert.equal(retry.route,null)
  assert.ok(retry.proof && retry.mounted)
  assert.equal(pursue(retry,'bridge',true),'escape')
})

test('at the same moderate pace the exposed bridge is riskier than the sheltered ford', () => {
  const a = opening(), b = opening()
  startChase(a)
  startChase(b)
  assert.equal(pursue(a,'bridge',false),'caught')
  assert.equal(pursue(b,'ford',false),'escape')
  assert.equal(a.route,'bridge')
  assert.equal(b.route,'ford')
})

for (const route of ['bridge','ford']) for (const ending of ['law','print']) {
  test(route+' chase permits '+ending+' ending, reload and postscript exploration', () => {
    const s = opening()
    visit(s,route==='bridge' ? 'ink' : 'law')
    visit(s,'proof')
    visit(s,'proof')
    assert.equal(pursue(s,route,true),'escape')
    assert.equal(s.route,route)
    assert.equal(s.phase,'choose')
    assert.equal(s.danger,0)
    assert.deepEqual(goalKeys(s),['law','print'])
    const arrived=restore(saveData(s))
    assert.equal(visit(arrived,ending).event,'end')
    const morning = restore(saveData(arrived))
    assert.equal(morning.phase,'end')
    assert.equal(morning.ending,ending)
    assert.equal(morning.mounted,false)
    assert.equal(morning.wet,0)
    assert.deepEqual(goalKeys(morning),[ending==='print'?'witness':'print'])
    const before = morning.travel
    advance(morning,2,{forward:1})
    assert.ok(morning.travel>before)
    assert.equal(morning.wet,0)
    for (const person of ['witness','stable','print','law']) {
      const after = visit(morning,person)
      assert.notDeepEqual(after.lines,conversation(opening(),person))
      const destination=ending==='law'?'print':'witness'
      assert.equal(after.event,person===destination?'epilogue':'done')
      assert.equal(morning.ending,ending)
      assert.equal(morning.phase,'end')
    }
  })
}

// All inputs, playback, contacts and elevators share a fixed 60 Hz clock.
// Archives contain only completed traversals and their departure ticks.
export const SPAN = 600, STEP = 31, RIDE = 42, HIGH = 1.45, RELEASE = 180
export const letters = 'abc'
export const dirs = [[1,0],[0,1],[-1,0],[0,-1]]
const channel = char => 'abcABC123'.indexOf(char) % 3
const at = (x,z) => x + z * 16

export function buildLevel(spec) {
  const {rows, locks = ''} = spec
  const nodes = [], bridges = [], byId = new Map(), inputs = [[],[],[]]
  const width = Math.max(...rows.map(r => r.length))
  for (const [z,row] of rows.entries()) for (const [x,ch] of [...row].entries()) {
    if ('.uvwUVW'.includes(ch)) continue
    const key = at(x,z)
    const type = 'abc'.includes(ch) ? 'lever' : 'ABC'.includes(ch) ? 'plate' :
      '123'.includes(ch) ? 'lift' : ({g:'gear',o:'socket',s:'start'})[ch]
    const node = {key,x:x*2-width+1,z:z*2-rows.length+1,col:x,row:z,ch,type,net:channel(ch),edges:[],y:0}
    if (type==='lever'||type==='plate') inputs[node.net].push(key)
    nodes.push(node)
    byId.set(key,node)
  }
  const start = nodes.find(n=>n.ch==='s'), exit = nodes.find(n=>n.ch==='o')
  const gears = nodes.filter(n=>n.ch==='g')
  for (const n of nodes) for (let dir=0;dir<2;dir++) {
    const [dx,dz]=dirs[dir]
    const read = k => rows[n.row+dz*k]?.[n.col+dx*k]
    const marks=dir?'UVW':'uvw', mark=read(1)
    const net=mark?marks.indexOf(mark):-1
    let len=1
    if (net!==-1) while(read(len)===mark) len++
    const other=byId.get(at(n.col+dx*len,n.row+dz*len))
    if (!other) continue
    const crossing=net<0 ? null : {a:n,b:other,len,net,dir}
    if (crossing) bridges.push(crossing)
    n.edges[dir]={to:other,len,crossing,dir}
    other.edges[dir+2]={to:n,len,crossing,dir:dir+2}
  }
  // Low and high galleries meet only through a lift.
  const low = new Set([start])
  for (const n of low) for(const e of n.edges) if(e && e.to.type!=='lift') low.add(e.to)
  for (const n of nodes) if(!low.has(n) && n.type!=='lift') n.y=HIGH
  return { ...spec,nodes,start,exit,gears,bridges,byId,inputs,requires:[...locks].map(channel) }
}

const smooth = k => k*k*(3-2*k)
export function pose(level, track, tick) {
  let last
  for (const s of track) {
    // A zero-dwell visit still occupies a tile for its arrival tick.
    if (tick<=s[0]) break
    last=s
  }
  const [t,from,to,duration,y0,y1] = last || [0,level.start.key,level.start.key,1,0,0]
  const a=level.byId.get(from), b=level.byId.get(to)
  const moving=!!last && tick<t+duration, riding=moving && a===b
  const q=moving?(tick-t)/duration:1, p=riding?smooth(q):q
  const node=moving?null:b
  return {node,x:a.x+(b.x-a.x)*p,z:a.z+(b.z-a.z)*p,y:y0+(y1-y0)*p,from:a,to:b,
    moving,riding,pulling:node?.type==='lever',walk:moving&&!riding,phase:(tick-t)*Math.PI/14,
    angle:a===b?.34:Math.atan2(b.x-a.x,b.z-a.z)}
}

// Shortest reachable path. Waiting at a closed edge is permitted and visible.
// Take an open detour first, even if the closed route would have been faster.
export function route(level,from,dest,powered) {
  if(!from||!dest||dest===from) return []
  const seen=new Map([[from,{cost:0,path:[]}]]), open=new Set([from])
  while(open.size) {
    let cur, min=Infinity
    for(const n of open) if (seen.get(n).cost<min) {min=seen.get(n).cost;cur=n}
    const path=seen.get(cur).path
    if(cur===dest) return path
    open.delete(cur)
    for(const e of cur.edges) if(e) {
      const net=e.crossing?.net ?? (cur.type==='lift' && e.to.y ? cur.net:-1)
      const cost=min+e.len+(net>=0&&!powered[net]?100:0)
      if(cost<(seen.get(e.to)?.cost??Infinity)) {
        seen.set(e.to,{cost,path:[...path,e]})
        open.add(e.to)
      }
    }
  }
  return []
}

export function checkArchive(level,archive) {
  if(!Array.isArray(archive)||archive.length>3) return false
  return archive.every(track=>{
    if(!Array.isArray(track)||!track.length||track.length>24) return false
    let cur=level.start, y=0, end=0
    for(const s of track) {
      if(!Array.isArray(s)||s.length!==6||!s.every(Number.isFinite)) return false
      const [tick,from,to,len,lo,hi]=s, target=level.byId.get(to)
      if(!target||from!==cur.key||tick<end||!Number.isInteger(tick)||lo!==y||tick+len>SPAN) return false
      if(cur===target) {
        if(cur.type!=='lift'||len!==RIDE||hi!==HIGH-lo) return false
      } else {
        const e=cur.edges.find(e=>e?.to===target)
        if(!e||len!==e.len*STEP||hi!==lo||(target.type!=='lift'&&target.y!==hi)) return false
      }
      y=hi
      end=tick+len
      cur=target
    }
    return true
  })
}

export class Clockwork {
  constructor(level,archive=[],event=()=>{}) {
    this.level=level
    this.archive=checkArchive(level,archive)?archive:[]
    this.event=event
    this.reset(false)
  }
  reset(recording=false) {
    this.t=0; this.track=[]; this.recording=recording; this.running=false
    this.destination=null; this.buffer=-1; this.held=-1; this.wait=-1
    this.timers=new Map(); this.bag=new Set(); this.won=false
    this.power=[false,false,false]
    this.refresh()
  }
  sync() {
    if(this.won) return
    this.reset()
    this.event('sync')
  }
  undo() {
    if(this.won) return
    const cancel=this.recording
    if(!cancel) this.archive.pop()
    this.reset()
    this.event(cancel?'cancel':'undo')
  }
  record() {
    if(this.won) return
    if(!this.recording) {
      if(this.archive.length>=3) return this.event('full')
      this.reset(true)
      this.event('arm')
    } else this.seal()
  }
  seal() {
    const track=this.track.filter(([t,,,d])=>t+d<=Math.min(this.t,SPAN))
    if(track.length) this.archive.push(track)
    this.reset()
    this.event(track.length?'saved':'empty')
  }
  go(target) {
    if(this.won||!target) return
    this.buffer=this.held=-1
    this.destination=target
    this.running=true
    this.wait=-1
  }
  press(dir) {
    if(this.won) return
    this.destination=null; this.buffer=dir; this.held=dir
    this.running=true
  }
  release(dir) {if(this.held===dir) this.held=-1}
  get time() {return this.recording?this.t:this.t%SPAN}
  get complete() {return this.bag.size===this.level.gears.length}
  get unlocked() {return this.level.requires.every(n=>this.power[n])}
  refresh() {
    this.player=pose(this.level,this.track,this.t)
    this.echoes=this.archive.map(track=>pose(this.level,track,this.time))
    this.actors=[this.player,...this.echoes]
    this.occupied=new Set(this.actors.map(p=>p.node?.key))
    for(const n of this.level.nodes) if(n.type==='plate' && this.occupied.has(n.key)) this.timers.set(n.key,this.t+RELEASE)
    this.power=this.level.inputs.map((keys,i)=>{
      const on=keys.length>0 && keys.every(k=>this.occupied.has(k)||this.timers.get(k)>this.t)
      if(on&&!this.power[i]) this.event('on',i)
      return on
    })
  }
  step() {
    if(this.won || !this.running) return
    const {player:p,level}=this
    const n=p.node
    if(n) {
      let edge
      if(n===this.destination) this.destination=null
      if(this.destination) edge=route(level,n,this.destination,this.power)[0]
      else {
        const dir=this.buffer>=0?this.buffer:this.held
        edge=n.edges[dir]
        this.buffer=-1
      }
      this.wait=-1
      if(edge) {
        const net=edge.crossing?.net
        if(net>=0&&!this.power[net]) this.wait=net
        else if(n.type==='lift'&&p.y!==edge.to.y) {
          if(edge.to.y>0&&!this.power[n.net]) this.wait=n.net
          else {
            this.track.push([this.t,n.key,n.key,RIDE,p.y,edge.to.y])
            this.event('ride')
            if(!this.destination) this.buffer=edge.dir
          }
        } else {
          this.track.push([this.t,n.key,edge.to.key,edge.len*STEP,p.y,p.y])
          this.event('step',edge.len)
        }
        if(this.wait!==-1&&!this.destination) this.buffer=edge.dir
      }
    }
    this.t++
    // A live take is not time-limited. Retain its latest segment for posing.
    if(!this.recording && this.track.length>3) this.track.shift()
    this.refresh()
    if(this.recording && this.t>=SPAN) {this.seal();return}
    if(!this.recording && this.t%SPAN===0 && this.archive.length) this.event('loop')
    const here=this.player.node
    if(here && here===this.destination) this.destination=null
    if(here && !this.recording) {
      if(here.type==='gear'&&!this.bag.has(here.key)) {
        this.bag.add(here.key)
        this.event('gear')
      }
      if(here===level.exit&&this.complete&&this.unlocked) {
        this.won=true; this.running=false; this.event('win')
      }
    }
  }
}

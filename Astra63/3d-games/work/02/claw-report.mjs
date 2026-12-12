// Compare the same attack on both flanks. Check all displayed countdowns
// against elapsed browser frames and the real damage frame, not a timer mock.
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const [round]=process.argv.slice(2)
const stats={runs:0,alerts:0,stillDamage:0,dashSafe:0,guideSafe:0,pulseSafe:0,covered:0,rows:[]}
for(const device of ['desktop','phone','small','tall','wide','mini'])for(const side of ['right','left']){
  const file=round+'-verified-'+device+'-'+side
  const {errors,runs,width,height}=JSON.parse(readFileSync('evidence/'+file+'/report.json','utf8'))
  assert.deepEqual(errors,[])
  const u=Math.max(.64,Math.min(width/1280,height/720))
  const action=side==='right'?'<< DASH LEFT':'DASH RIGHT >>'
  const result={device,side,action,hp:{},sources:0,crosshairOnSource:0}
  assert.deepEqual(runs.map(r=>r.type),['hold','dash','pulse','guide'])
  for(const r of runs){
    stats.runs++
    assert.equal(r.command,action)
    assert.equal(r.pre,runs[0].pre)
    result.hp[r.type]=[r.pre,r.post]
    if(r.type==='hold'){
      const hit=r.frames.find(f=>f.i>r.start&&f.hp<r.pre)
      assert.equal(hit.i-r.start,10)
      assert.equal(r.post,r.pre-12)
      stats.stillDamage++
    }else{
      assert.equal(r.post,r.pre)
      stats[r.type+'Safe']++
      assert(!r.frames[r.start+4].foe)
    }
    const n=r.type==='hold'?10:4
    for(let i=0;i<n;i++){
      const f=r.frames[r.start+i]
      assert.equal(f.foe,'RAPTOR')
      assert.equal(f.cue,action)
      assert.equal(f.eta,((Math.ceil((.59-.065*i)*10))/10).toFixed(1)+'s')
      assert.equal(f.marks.length,1)
      const m=f.marks[0],centre=[(m[1][0]+m[4][0])/2,m[1][1]]
      assert(m.length===6&&m[1][0]<m[4][0]&&m[0][0]<m[1][0]&&m[5][0]>m[4][0])
      assert(centre[0]>0&&centre[0]<width&&centre[1]>0&&centre[1]<height)
      assert(f.icons.length>0)
      const [a,b,t]=f.rects.filter(t=>[f.foe,f.cue,f.eta].includes(t.s))
      assert(a.x-a.w/2>=0&&a.x+a.w/2<b.x-b.w/2&&b.x+b.w/2<t.x-t.w&&t.x<width)
      result.sources++;stats.alerts++
      if(f.cursor&&Math.hypot(f.cursor[0]-centre[0],f.cursor[1]-centre[1])<.01)result.crosshairOnSource++
      for(const [x,y] of f.icons){
        assert(x>=20*u&&x<=width-20*u&&y>=20*u&&y<=height-20*u)
        if(f.cursor&&Math.abs(f.cursor[0]-x)<39*u&&Math.abs(f.cursor[1]-y)<39*u)stats.covered++
      }
    }
  }
  stats.rows.push(result)
}
assert.equal(stats.covered,0)
writeFileSync('evidence/'+round+'-comparison.json',JSON.stringify(stats,null,2)+'\n',{flag:'wx'})
console.table(stats.rows.map(({hp,...r})=>r))
console.log({...stats,rows:undefined})

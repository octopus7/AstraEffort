import assert from 'node:assert/strict'
import {Clockwork,checkArchive,route,SPAN,STEP,HIGH} from '../src/engine.js'
import {levels} from '../src/levels.js'
import {solutions,target} from './paths.mjs'
const failures=[]
assert.equal(levels.length,20)
assert.equal(levels.length,solutions.length)
for(const [i,l] of levels.entries()) {
  try {
    assert(l.start&&l.exit&&l.gears.length)
    for(const n of l.nodes) if(n!==l.start) assert(route(l,l.start,n,[true,true,true]).length,'isolated '+n.ch)
    const game=new Clockwork(l)
    const marks=[]
    const use=seq=>{
      for(const k of seq) {
        const dest=target(l,k)
        assert(dest,'invalid target '+k)
        game.go(dest)
        for(let i=0;i<SPAN*3 && game.player.node!==dest&&!game.won;++i) game.step()
        assert.equal(game.player.node?.key,dest.key,'cannot reach '+k+' at '+game.player.node?.ch+' waiting '+game.wait+' tick '+game.t)
      }
      marks.push((game.t/60).toFixed(2))
    }
    for(const run of solutions[i].slice(0,-1)) {
      game.record()
      use(run)
      assert(game.recording)
      const size=game.archive.length
      game.record()
      assert.equal(game.archive.length,size+1)
      assert(checkArchive(l,game.archive))
    }
    // Real save/reload boundary, not a reference to a prebuilt ghost.
    const restored=new Clockwork(l,JSON.parse(JSON.stringify(game.archive)))
    assert.deepEqual(restored.archive,game.archive)
    game.archive=restored.archive
    use(solutions[i].at(-1))
    for(let i=0;i<SPAN*2 && !game.won;++i) game.step()
    assert(game.won,'socket locked at '+game.t)
    assert(game.complete&&game.unlocked)
    assert.equal(game.player.node,l.exit)
    console.log('OK',String(i+1).padStart(2,'0'),l.name,'| seconds',marks.join(', '),'| won', (game.t/60).toFixed(2))
  }catch(error){failures.push([i+1,error.message])}
}
assert.deepEqual(failures,[])
const g=new Clockwork(levels[1])
g.record()
for(let t=0;t<SPAN;t++) g.step()
assert.equal(g.t,0)
g.go(target(g.level,'a'))
for(let t=0;t<SPAN;t++) g.step()
assert(!g.recording&&g.archive.length===1&&!g.running)
g.go(target(g.level,'g'))
for(let t=0;t<SPAN;t++) g.step()
assert.equal(g.echoes[0].node,g.level.start)
assert(g.complete)
g.sync()
assert(!g.complete&&!g.running&&g.archive.length===1)
g.undo()
assert(!g.archive.length)
g.record();g.go(target(g.level,'a'))
for(let t=0;t<STEP-1;t++) g.step()
g.record()
assert(!g.archive.length)
assert(!checkArchive(g.level,[[[0,999,999,STEP,HIGH,HIGH]]]))
g.press(0);g.release(0)
for(let t=0;t<=STEP;t++)g.step()
assert.equal(g.player.x,g.level.start.x+2)
console.log('20/20 solved. Input, frozen start, auto seal, loop, sync, undo and archive checks passed.')
// Exercise the independent buffered direction handler without the game's
// tap-to-walk command. A short pause between tiles checks the relay margins.
for(const pause of [0,4,9]) {
  let rooms=0
  for(const [i,level] of levels.entries()) {
    const game=new Clockwork(level)
    function wait(ticks) {
      for(let j=0;j<ticks;j++)game.step()
    }
    const input=run=>{
      for(const k of run) {
        const goal=target(level,k)
        let steps=0
        while(game.player.node!==goal && !game.won) {
          assert(++steps<=28,'route did not settle in '+level.name)
          const node=game.player.node
          const edge=route(level,node,goal,game.power)[0]
          assert(edge,'missing step in '+level.name)
          game.press(edge.dir)
          game.release(edge.dir)
          for(let j=0;j<SPAN*2 && game.player.node!==edge.to;j++) game.step()
          assert.equal(game.player.node?.key,edge.to.key,'stalled in '+level.name+' at '+k+' with '+pause+' idle ticks')
          wait(pause)
        }
      }
    }
    for(const take of solutions[i].slice(0,-1)){
      game.record();input(take)
      assert(game.recording,'record expired in '+level.name)
      game.record()
    }
    input(solutions[i].at(-1))
    wait(SPAN*2)
    assert(game.won,'keyboard solution did not finish '+level.name)
    rooms++
  }
  console.log('Direction-only',pause,'idle ticks per tile',rooms+'/20')
}

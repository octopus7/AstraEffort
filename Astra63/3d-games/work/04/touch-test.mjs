import {openGame} from './browser.mjs'
const {page:p,close}=await openGame(true)
try{
  await p.evaluate(()=>{
    for(let t of ['pointermove','pointerdown','pointerup','pointercancel','click'])addEventListener(t,e=>console.warn(t,e.target.id,e.pointerType,e.pointerId,e.clientX,e.clientY))
  })
  await p.locator('#start').tap()
  await p.waitForTimeout(500)
  const session=await p.context().newCDPSession(p)
  const dispatch=(type,pts)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:pts})
  await dispatch('touchStart',[{x:92,y:614,id:1}])
  await dispatch('touchMove',[{x:93,y:558,id:1}])
  await p.waitForTimeout(735)
  await p.screenshot({path:'touch.png'})
  await dispatch('touchEnd',[])
  await dispatch('touchStart',[{x:295,y:409,id:2}])
  await dispatch('touchMove',[{x:250,y:419,id:2}])
  await dispatch('touchEnd',[])
  await p.waitForTimeout(300)
  await p.locator('#sound').tap()
  await p.waitForTimeout(140)
  console.log(await p.evaluate(()=>({moved:walkTest.travel,yaw:walkTest.p.yaw,muted:walkTest.audio.muted,steps:walkTest.audio.count,playing:walkTest.playing,cls:document.body.className})))
}finally{await close()}

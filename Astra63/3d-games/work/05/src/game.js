import {depots} from './line.js'
import {Prairie} from './scene.js'
import {Chart} from './chart.js'
import {Freight,whistlePay} from './freight.js'
import {RailwayAudio} from './sound.js'
import {icon,fillIcons} from './icons.js'
import {railroadOffice} from './office.js'
import {dispatch} from './dispatch.js'
const el=id=>document.getElementById(id)
const action=el('order'),atlas=el('atlas'),guide=el('guide')
const saveKey='prairie-freight.game.v1'
fillIcons()
async function start(){
  await Promise.all([document.fonts.load('800 20px Besley'),document.fonts.load('600 17px Barlow')])
  const f=new Freight(),audio=new RailwayAudio()
  let sound=true
  try{
    const saved=JSON.parse(localStorage.getItem(saveKey))
    f.restore(saved?.freight);sound=saved?.sound!==false
  }catch{}
  const stage=async text=>{
    el('loadingMsg').textContent=text
    await new Promise(done=>requestAnimationFrame(()=>setTimeout(done,0)))
  }
  await stage(f.phase==='empty'?'Building the rail line…':'Restoring your shipment…')
  const world=new Prairie(el('world'),f)
  await stage('Raising steam…')
  await world.renderer.compileAsync(world.scene,world.camera)
  await stage('Opening the line…')
  const mini=new Chart(el('minimap')),big=new Chart(el('bigmap'),true)
  const bids=Array.from(el('offers').children)
  for(const btn of bids){
    btn.innerHTML='<span class="selectDot"></span><span class="buyerName"></span><span class="bidAmount"></span><span class="bidTime"></span><strong></strong>'
    btn.onclick=()=>choose(+btn.dataset.hops)
  }
  let lastRender='',rate=1,paused=false,timer,lastSave=0,clockTick=-1
  const save=()=>{
    try{localStorage.setItem(saveKey,JSON.stringify({freight:f,sound}))}catch{}
  }
  const office=railroadOffice(f,()=>{world.keys.clear();audio.play('map')},()=>{
    audio.play('cash');save();render()
  })
  const show=(msg,time=2400)=>{
    clearTimeout(timer)
    el('notice').textContent=msg
    el('notice').classList.add('show')
    timer=setTimeout(()=>el('notice').classList.remove('show'),time)
  }
  function play(event){
    if(event==='whistle')world.blow()
    if(event==='bell'||event==='arrive')world.ring(event==='arrive')
    if(event==='arrive')show('Arrived at '+f.destination.title+' · Unload to collect $'+f.fee)
    if(typeof event==='object'){
      const tip=event.star&&f.stars===3?' · Moonlight Special unlocked':event.bonus?' · Includes $'+event.bonus+' whistle bonus':f.jobs===1?' · Visit the Office for upgrades':''
      if(event.award)show('+$'+event.income+'   •   Red caboose earned!  Press T for the new view.',4600)
      else show((event.star?'★ Railroad star earned!   ':'Delivered!   ')+'+$'+event.income+' at '+f.origin.name+tip,3100)
      audio.play('cash')
    }else audio.play(event)
    save()
  }
  function order(){
    if(paused){pause();return}
    if(f.signal?.open)return whistle()
    const result=f.order()
    if(result)play(result)
    render()
  }
  function choose(hops){
    if(!f.choose(hops))return
    audio.play('map')
    show(hops===2?'Long haul · Pass through '+f.next.name:'Local · Stop at '+f.next.name,1800)
    render();save()
  }
  function render(){
    const pct=f.progress,go=f.phase==='rolling'
    action.querySelector('#progress').style.transform='scaleX('+pct+')'
    el('follow').classList.toggle('active',world.following&&!world.scenic&&!world.riding)
    el('ride').classList.toggle('active',world.riding)
    el('scenic').classList.toggle('active',world.scenic)
    const choosing=f.phase==='empty'
    const signal=f.signal,calling=signal?.open&&!paused
    const tick=Math.floor(f.hour*6+.00001)%144
    if(clockTick!==tick){
      clockTick=tick
      const h=Math.floor(tick/6)
      el('skyIcon').innerHTML=icon(h>=19||h<6?'moon':'sun')
      el('clock').lastElementChild.textContent=(h%12||12)+':'+(tick%6)+'0 '+(h>=12?'PM':'AM')
    }
    if(signal){
      const left=signal.seconds/rate
      const tip=paused?'Paused':(signal.open?'Whistle now · ':'Whistle in ')+(left<3?(Math.ceil(left*10)/10).toFixed(1):Math.ceil(left))+'s'
      if(el('tip').textContent!==tip)el('tip').textContent=tip
    }
    el('whistle').classList.toggle('soon',!!signal&&!paused&&!calling&&signal.seconds<=rate)
    if(go)el('line').lastElementChild.style.left=(100*pct)+'%'
    const eta=Math.ceil((f.duration-f.elapsed)/rate)
    const key=[f.phase,f.units,f.stop,f.hops,f.plan,f.amount,f.upgrades,choosing&&f.available(1),choosing&&f.available(2),eta,paused,rate,sound,f.jobs,f.signals,signal?.bit,calling].join(':')
    if(lastRender===key)return
    lastRender=key
    el('cash').textContent='$'+f.cash.toLocaleString('en-US')
    el('delivered').textContent=f.jobs
    office.update()
    board.ribbon()
    const arrival=f.phase==='arrived'||f.phase==='unloading'
    const sector=go?f.destination.kind:f.station.kind
    el('sector').innerHTML=icon(go?'engine':sector)
    el('station').textContent=go?f.destination.title:f.station.title
    el('status').textContent=(choosing?'Choose buyer':go?'In transit':arrival?'Arrived':f.phase==='ready'?'Ready to roll':'Loading')+'  •  '+(choosing?'No. 5':f.hops===2?'Long haul':'Local')
    el('offers').hidden=!choosing
    el('ticket').hidden=choosing
    el('ride').hidden=!f.caboose
    const mission=el('special')
    mission.hidden=!f.moonlight||(!choosing&&f.hops!==2)
    if(!mission.hidden){
      mission.disabled=!choosing||f.hops===2
      const missed=[0,1].some(i=>!(f.signals&(1<<i))&&f.fraction*f.leg>=f.zone(i).end)
      mission.querySelector('small').textContent=f.hops===1?'Choose long haul to earn a caboose':
        missed?'Board missed · Try another night run':f.signals===3?'Both whistles! Unload for your caboose':
        f.signals===1?'One more whistle for a red caboose':'Whistle at both boards for a red caboose'
    }
    if(choosing)for(const btn of bids){
      const n=+btn.dataset.hops,bid=f.offer(n,rate)
      btn.setAttribute('aria-pressed',String(n===f.hops))
      btn.children[1].textContent=bid.name
      btn.children[2].textContent=bid.units+' '+f.origin.goods
      btn.children[3].textContent=bid.seconds+'s'
      btn.children[4].textContent='+$'+bid.fee
    }
    el('recipient').textContent=arrival?'Depot':f.destination.name
    el('quantity').textContent=f.amount+'/'+f.capacity+' '+f.origin.goods
    el('cargoIcon').innerHTML=icon(f.origin.goods.toLowerCase())
    el('fare').textContent='+$'+f.fee
    el('whistle').classList.toggle('call',!!calling)
    action.classList.toggle('call',!!calling)
    el('signal').hidden=!(go||f.phase==='ready'||arrival)
    if(!el('signal').hidden){
      if(!signal)el('tip').textContent=paused&&go?'Paused':
        f.phase==='ready'?'Whistle bonus +$'+(whistlePay*f.hops):f.bonus?'Bonus +$'+f.bonus:'Boards passed'
      const line=el('line')
      if(!go)line.lastElementChild.style.left=arrival?'100%':'0%'
      for(let i=0;i<2;i++){
        const mark=line.children[i],{start,end}=f.zone(i)
        mark.hidden=i>=f.hops
        mark.style.left=100*start/f.leg+'%'
        mark.style.width=100*(end-start)/f.leg+'%'
        mark.className=(f.signals&(1<<i))?'won':f.fraction*f.leg>=end?'past':''
      }
    }
    const [label,symbol]={
      empty:f.units?['Load '+f.origin.goods.toLowerCase(),'package']:['Waiting for stock','package'],
      loading:['Loading…','package'],ready:['Depart for '+f.destination.name,'engine'],
      rolling:calling?['Whistle  +$'+whistlePay,'whistle']:['En route  ·  '+eta+'s','engine'],
      arrived:['Unload & collect','unload'],unloading:['Unloading…','unload']
    }[f.phase]
    action.disabled=!paused&&!calling&&(!['empty','ready','arrived'].includes(f.phase)||f.units===0)
    el('action').textContent=paused?'Resume':label
    el('actionIcon').innerHTML=icon(paused?'engine':symbol)
    action.querySelector('kbd').hidden=action.disabled
    el('audio').innerHTML=icon(sound?'sound':'mute')
    el('pause').classList.toggle('on',paused)
    document.querySelectorAll('[data-rate]').forEach(btn=>btn.classList.toggle('on',!paused&&+btn.dataset.rate===rate))
  }
  function pause(){
    paused=!paused;render()
    show(paused?'Paused · Press P to resume':'Running at '+rate+'×',1300)
  }
  function whistle(){
    if(paused)return
    world.blow()
    if(sound)audio.play('whistle')
    if(f.soundWhistle()){
      show('Good whistle!   +$'+whistlePay+' on delivery',1800)
      save();render()
    }
  }
  function toggleSound(){
    sound=!sound;audio.enable(sound);save();render()
    if(sound)audio.play('bell')
    show(sound?'Sound on':'Sound off',1100)
  }
  const unlock=()=>{if(sound&&!audio.enabled)audio.enable()}
  document.addEventListener('pointerdown',unlock,{capture:true})
  const follow=()=>{world.track();render();if(atlas.open)atlas.close();show('Following No. 5',1200)}
  function scenic(){
    if(world.scenic)return follow()
    world.panorama();render();show('Scenic view · F to return to No. 5',1650)
  }
  function ride(){
    if(!f.caboose)return
    if(world.riding)return follow()
    world.ride();render();show('Caboose view · F to return to No. 5',1650)
  }
  function visit(index){
    world.visit(index);render();audio.play('map')
    if(atlas.open)atlas.close()
    const dest=depots[index],req=depots[(index+3)%4]
    show(dest.title+' · Ships '+dest.goods.toLowerCase()+' · Needs '+req.goods.toLowerCase()+' & '+depots[(index+2)%4].goods.toLowerCase())
  }
  function select(e) {
    audio.play('map')
    const map=atlas.open?big:mini
    map.select(e,visit,(x,z)=>{world.panTo(x,z);render();atlas.close()})
  }
  mini.el.onclick=big.el.onclick=select
  const board=dispatch(f,visit,schedule,whistle)
  function schedule(hops){
    if(!f.schedule(hops))return
    audio.play('map');render();save();drawMap()
  }
  function drawMap(){
    big.update(world.loco,world.view,f)
    board.update(rate,paused)
  }
  function mapToggle(){
    if(atlas.open)atlas.close()
    else {drawMap();world.keys.clear();atlas.showModal();audio.play('map')}
  }
  function help(){
    if(guide.open)guide.close()
    else {world.keys.clear();guide.showModal()}
  }
  el('mapToggle').onclick=el('mapMobile').onclick=el('mapPlan').onclick=mapToggle
  el('return').onclick=el('focus').onclick=el('follow').onclick=follow
  el('scenic').onclick=scenic
  el('special').onclick=()=>choose(2)
  el('ride').onclick=ride
  el('help').onclick=help;el('whistle').onclick=whistle
  el('audio').onclick=toggleSound;el('pause').onclick=pause
  action.onclick=order
  document.querySelectorAll('.close').forEach(btn=>btn.onclick=()=>btn.closest('dialog').close())
  document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d&&e.offsetX<0)d.close()}))
  document.querySelectorAll('[data-rate]').forEach(btn=>btn.onclick=()=>{rate=+btn.dataset.rate;paused=false;render()})
  addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey)return
    unlock()
    if(e.repeat)return
    const k=e.code
    if(guide.open){if(k==='KeyH')help();return}
    if(office.dialog.open){if(k==='KeyO')office.toggle();return}
    if(k==='KeyM')mapToggle()
    else if(k==='KeyF')follow()
    else if(/^Digit[1-4]$/.test(k))visit(+k.at(-1)-1)
    else if(atlas.open&&k==='KeyC')schedule(f.phase==='empty'?3-f.hops:f.plan===1?2:1)
    else if(atlas.open&&k==='KeyB')whistle()
    else if(atlas.open&&k==='KeyP')pause()
    else if(!atlas.open){
      if(k==='Space'){e.preventDefault();order()}
      else if(k==='KeyO')office.toggle()
      else if(k==='KeyC')choose(3-f.hops)
      else if(k==='KeyR')scenic()
      else if(k==='KeyT')ride()
      else if(k==='KeyB')whistle()
      else if(k==='KeyP')pause()
      else if(k==='KeyH')help()
      else if(k==='KeyV')toggleSound()
      else world.keys.add(k)
    }
  })
  addEventListener('keyup',e=>world.keys.delete(e.code))
  addEventListener('blur',()=>world.keys.clear())
  addEventListener('pagehide',save)
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){world.keys.clear();save();audio.enable(false)}
    else if(audio.ctx&&sound)audio.enable(true)
  })
  let last=performance.now(),mapAt=-1
  function draw(now) {
    const dt=Math.min(.25,Math.max(.001,(now-last)/1000));last=now
    const simDt=paused||guide.open||office.dialog.open||document.hidden?0:dt*rate
    const before=f.s
    const event=f.step(simDt)
    if(f.hops===2&&f.phase==='rolling'){
      const via=f.midway
      if(before<via&&f.s>=via){show('Passing '+f.next.name+' · Next stop '+f.destination.name,2100);world.ring();audio.play('bell')}
    }
    if(event)play(event)
    if(now-lastSave>1800){save();lastSave=now}
    world.draw(dt,simDt)
    const {loco,view}=world
    const dist=Math.hypot(view.x-loco.x,view.z-loco.z)
    let region='farm',nearest=Infinity
    for(const d of depots){
      const score=Math.hypot(view.x-d.x,view.z-d.z)
      if(score<nearest){nearest=score;region=d.kind}
    }
    audio.update(simDt?f.speed:0,dist,region,dt,world.train.express.pump.hit)
    if(now>mapAt+70){
      if(atlas.open)drawMap()
      mini.update(loco,view,f);mapAt=now
    }
    render()
    requestAnimationFrame(draw)
  }
  last=performance.now()
  draw(last)
  el('loading').remove()
}
start().catch(error=>{
  console.error(error)
  el('loadingMsg').textContent='Unable to start. Check that WebGL 2 is enabled and reload.'
})

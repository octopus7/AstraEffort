import {depots} from './line.js'
import {icon} from './icons.js'
import {whistlePay} from './freight.js'

const el=id=>document.getElementById(id)
function text(node,value){if(node.textContent!==value)node.textContent=value}
export function dispatch(f,visit,select,whistle){
  const stops=depots.map((d,i)=>{
    const btn=document.createElement('button')
    btn.title='View '+d.title+' ('+(i+1)+')'
    btn.innerHTML='<b>'+icon(d.kind)+(i+1)+' · '+d.title+'</b><span></span><small></small>'
    btn.onclick=()=>visit(i)
    el('stops').append(btn)
    return btn
  })
  const routes=[1,2].map(hops=>{
    const btn=document.createElement('button')
    btn.innerHTML='<i></i><b></b><strong></strong><small></small>'
    btn.onclick=()=>select(hops)
    el('routes').append(btn)
    return btn
  })
  const signal=el('mapSignal')
  signal.onclick=whistle
  const goods=el('tripGoods'),mini=el('mapPlan')
  function ribbon(){
    mini.hidden=f.phase==='empty'
    mini.classList.toggle('planned',!!f.plan)
    el('mapMobile').classList.toggle('planned',!!f.plan)
    if(!mini.hidden)text(mini.firstElementChild,f.plan?'Next load to '+depots[(f.buyer+f.plan)%4].name:'Plan from '+f.destination.name)
  }
  function update(rate,paused){
    const now=f.phase==='empty',loading=f.phase==='loading',moving=f.phase==='rolling',arrival=f.phase==='arrived'||f.phase==='unloading'
    const origin=now?f.origin:f.destination,selection=now?f.hops:f.plan
    const eta=Math.ceil((f.duration-(moving?f.elapsed:0))/rate)
    const state=now?'At the depot':loading?'Loading':moving?'En route · '+eta+'s':arrival?(f.phase==='arrived'?'Arrived':'Unloading'):'Ready · '+eta+'s'
    text(el('runState'),paused?'Paused':state)
    text(el('itinerary'),f.origin.name+' → '+f.destination.name)
    text(goods.firstElementChild,(now?f.units:f.batch)+' '+f.origin.goods+(now?' offered':''))
    text(goods.lastElementChild,'+$'+f.fee)
    const board=f.signal,call=board?.open&&!paused
    signal.disabled=!call
    signal.hidden=now
    const tip=call?'Whistle +$'+whistlePay:board&&!paused?'Whistle in '+(Math.ceil(board.seconds/rate*10)/10)+'s':
      paused?'Paused':arrival?'Unload to collect':moving?'Boards passed':'Bonus up to $'+(whistlePay*f.hops)
    text(signal.children[1],tip)
    text(el('boardTitle'),now?'Choose buyer':'Plan next load')
    text(el('shipper'),'From '+origin.name)
    text(el('planHint'),now?'Choose a buyer, then load at the station.':selection?'Plan saved. Select again to clear.':'Estimates at unloading. Pick the next buyer.')
    for(let i=0;i<4;i++){
      const d=depots[i],btn=stops[i]
      btn.classList.toggle('receiving',i===f.buyer)
      btn.classList.toggle('next',!!f.plan&&i===(f.buyer+f.plan)%4)
      text(btn.children[1],Math.floor(f.stock[i])+' '+d.goods)
      text(btn.children[2],'Needs '+Math.floor(f.want[i])+' '+depots[(i+3)%4].goods.toLowerCase()+' + '+Math.floor(f.extra[i])+' '+depots[(i+2)%4].goods.toLowerCase())
    }
    for(let i=0;i<2;i++){
      const bid=f.forecast(i+1,rate),btn=routes[i]
      if(btn.getAttribute('aria-pressed')!==String(selection===i+1))btn.setAttribute('aria-pressed',String(selection===i+1))
      text(btn.children[1],bid.name)
      text(btn.children[2],(now?'+$':'~$')+bid.fee)
      text(btn.children[3],(i?'Long haul':'Local')+' · '+bid.units+' '+origin.goods+' · '+bid.seconds+'s')
    }
  }
  return {update,ribbon}
}

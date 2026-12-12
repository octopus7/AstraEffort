import {investments,milestones} from './freight.js'
import {icon} from './icons.js'

const el=id=>document.getElementById(id)
const dollars=n=>'$'+n.toLocaleString('en-US')

export function railroadOffice(f,opened,bought){
  const dialog=el('office'),list=el('shop')
  const buttons=investments.map(item=>{
    const row=document.createElement('div')
    row.className='asset'
    row.innerHTML='<span class="badge">'+icon(item.icon)+'</span><div><h3>'+item.title+'</h3><small>'+item.effect+'</small></div>'
    const buy=document.createElement('button')
    buy.dataset.buy=item.id
    buy.onclick=()=>{
      if(!f.buy(item.id))return
      draw(item.title+' installed.')
      bought(item)
    }
    row.append(buy)
    list.append(row)
    return buy
  })
  function draw(message=''){
    el('worth').textContent=dollars(f.value)
    el('funds').textContent=dollars(f.cash)
    el('invested').textContent=dollars(f.investment)
    el('trips').textContent=f.jobs.toLocaleString('en-US')
    const stars=f.stars
    for(const [i,star] of [...el('stars').children].entries())star.classList.toggle('lit',i<stars)
    el('stars').setAttribute('aria-label',stars+' of 3 railroad stars')
    el('nextStar').textContent=stars<3?'Next star at '+dollars(milestones[stars]):'All three railroad stars earned'
    const last=milestones[stars-1]||0
    const progress=stars===3?1:(f.value-last)/(milestones[stars]-last)
    el('starFill').style.transform='scaleX('+progress+')'
    for(const [i,btn] of buttons.entries()){
      const item=investments[i],owned=!!(f.upgrades&item.bit)
      btn.disabled=owned||f.cash<item.cost||f.phase!=='empty'
      btn.classList.toggle('owned',owned)
      btn.textContent=owned?'✓ Installed':'Buy '+dollars(item.cost)
      btn.setAttribute('aria-label',item.title+' · '+btn.textContent)
    }
    const next=investments.find(item=>!(f.upgrades&item.bit))
    const note=f.caboose?'Red caboose earned! Press T or tap the caboose for a rear view.':
      f.stars===3?'Moonlight Special · Start a long haul from 7 PM to 6 AM and whistle at both boards to earn a red caboose.':
      !next?'Earn three stars to unlock the Moonlight Special.':f.phase!=='empty'?'Finish this delivery before buying upgrades.':
      next.cost>f.cash?'Earn '+dollars(next.cost-f.cash)+' more for the '+next.title.toLowerCase()+'.':'Choose an upgrade to put your earnings to work.'
    el('officeNote').textContent=message||note
  }
  function toggle(){
    if(dialog.open){dialog.close();return}
    opened();draw()
    dialog.showModal()
  }
  el('ledger').onclick=toggle
  function update(){
    const available=f.phase==='empty'&&investments.some(item=>!(f.upgrades&item.bit)&&f.cash>=item.cost)
    el('ledger').classList.toggle('opportunity',available)
    el('ledger').title='Railroad Office (O) · '+dollars(f.value)+' company value'+(available?' · Upgrade available':'')
    el('rating').textContent='★'.repeat(f.stars)
  }
  return {dialog,toggle,update}
}

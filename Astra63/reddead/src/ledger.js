import './ledger.css'
import { river, ways, seeded } from './land.js'

// The survey and the world share one set of coordinates. North is -Z.
const px = x => Math.round(222 + x * 1.14)
const py = z => Math.round(263 + z * 1.14)
const point = ([x, z]) => px(x) + ',' + py(z)
const path = (d, attrs = '') => `<path d="${d}" ${attrs}/>`
const svg = (w,h,body) => `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${body}</svg>`
const repeat = (n,fn) => Array.from({length:n},(_,i)=>fn(i)).join('')
const pencil = 'fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round"'

function mountains(x, y, size, seed){
  const rand = seeded(seed)
  const peaks = [[0,28],[14,17],[25,20],[49,3],[53,6],[59,5],[74,14],[80,11],[100,29]]
  let hatch = ''
  for(let i=1;i<peaks.length;i++){
    const [u,v]=peaks[i-1], [r,s]=peaks[i]
    for(let xx=u;xx<r;xx+=1+rand()*.7){
      const yy=v+(s-v)*(xx-u)/(r-u)
      const h=(28-yy)*(.1+rand()*.8)*(s>v?1:.43)
      hatch+=path(`M${xx.toFixed(1)} ${yy.toFixed(1)}l${(h*.56).toFixed(1)} ${h.toFixed(1)}`)
    }
  }
  return `<g transform="translate(${x} ${y}) scale(${size})" ${pencil}>
    ${path('M'+peaks.map(p=>p.join(',')).join('L'))}
    <g stroke-width=".58">${hatch}</g></g>`
}
function pine(x,y,scale) {
  return `<g transform="translate(${x} ${y}) scale(${scale})" ${pencil}>
    ${path('M0 0V-18M-3 -10L0 -17 3 -11M-5 -6L0 -13 5 -6M-6 -3L0 -10 6 -3M-4 -3L0 -7 4 -3M-2 -2L0 -5 2 -2')}</g>`
}
function stand(x,y,n,seed) {
  const rand=seeded(seed)
  return repeat(n,i=>pine(Math.round(x+i*7),Math.round(y+rand()*12),(.48+.53*rand()).toFixed(2)))
}
function mapArt(s){
  const road=ways.map(line=>path('M'+line.map(point).join('L'))).join('')
  const water='M'+Array.from({length:101},(_,i)=>point([(i-50)*4,river((i-50)*4)])).join('L')
  const marker=(x,z,x2,y2,label,color='#422f24')=>{
    const left=x2<px(x), anchor=left?'end':'start'
    return `<g fill="${color}">
      ${path(`M${point([x,z])}L${x2+(left?6:-6)} ${y2-6}`,`stroke="${color}" stroke-width="1.3"`)}
      <circle cx="${px(x)}" cy="${py(z)}" r="3.8"/>
      <text x="${x2}" y="${y2}" text-anchor="${anchor}">${label}</text></g>`
  }
  const nowX=px(s.x||0), nowY=py(s.z||0)
  return svg(444,505,`
    <g opacity=".62">
      ${mountains(7,31,1.34,1)}${mountains(77,52,.94,2)}${mountains(293,95,1.55,3)}
      ${mountains(-8,356,1.28,6)}${mountains(321,314,1.38,7)}
      ${stand(45,99,14,3)}${stand(316,155,12,5)}${stand(29,230,10,6)}${stand(116,272,7,7)}
      ${stand(303,294,14,11)}${stand(76,344,9,12)}${stand(367,440,9,15)}
    </g>
    <g ${pencil} stroke="#316469">
      ${path(water,'stroke="#396965" stroke-width="12" opacity=".36"')}
      ${[-6,-3,3,6].map(v=>path(water,`stroke="#234845" stroke-width="0.8" opacity="${Math.abs(v)===6?1:.55}" transform="translate(0 ${v})"`)).join('')}
      ${path('M0 0Q-16 -37 -7 -54T-16 -102T-14 -175T-11 -281',`transform="translate(213 262)" stroke="#335955" stroke-width="4" opacity=".52"`)}
    </g>
    <g fill="none" stroke="#783e24" stroke-width="3" stroke-linejoin="round">${road}</g>
    <g fill="none" stroke="#f5e3b5" stroke-width="1.3" stroke-dasharray="4 2">${road}</g>
    <g ${pencil}>${path('M254 -1V505M258 -1V505','stroke-width="1.4"')}
      ${repeat(76,i=>path(`M252 ${i*6.7}h8`))}
      ${path('M250 237V289M262 237V289','stroke-width="2.8"')}</g>
    <g fill="currentColor">
      ${repeat(5,i=>`<rect x="202" y="${375+i*15}" width="10" height="12"/><rect x="231" y="${374+i*16}" width="13" height="10"/>`)}
      ${path('M192 51h26v11h-26zM198 44h13v6h-13z')}
    </g>
    <g transform="translate(378 56)" ${pencil}>
      <circle r="25"/><circle r="21" stroke-dasharray="1 3"/>
      ${repeat(8,i=>`<g transform="rotate(${i*45}) scale(${i%2?.6:1})">${path('M-5 0L0 -32L5 0')}${path('M-5 0L0 -32V0Z','fill="currentColor"')}</g>`)}
      <text y="-35" text-anchor="middle" fill="currentColor" stroke="none">N</text>
    </g>
    ${marker(-5,-175,168,86,'폐제재소')}
    ${marker(-36,0,146,302,'버드나무 여울')}
    ${marker(30,0,302,242,'철교')}
    ${marker(-7,120,160,413,'보안관 사무소')}
    ${marker(7,106,296,388,'마구간')}
    ${marker(7,146,296,447,'인쇄소')}
    ${s.witness||s.ending?marker(-6,143,164,451,'우물가의 메이'):''}
    ${s.tracks?marker(-9,-32,307,199,'편자 자국','#802921'):''}
    ${s.cloth?marker(-21.7,-62,131,184,'찢긴 천','#802921'):''}
    ${s.ink?marker(1,3,299,281,'붉은 잉크','#802921'):''}
    <g transform="translate(${nowX} ${nowY})">
      <circle r="11" stroke="#8e2319" stroke-width="2" fill="#f6db99"/>
      <circle r="6" fill="#a93022"/>
      ${path('M0 -15V-9M0 9V15M-15 0H-9M9 0H15','stroke="#8e2319" stroke-width="2"')}
    </g>
    <text x="14" y="487" style="font:italic 20px Georgia">Mercy Creek</text>
    <circle cx="334" cy="481" r="5" fill="#a93022"/><text x="346" y="487" style="font-size:16px">현재 위치</text>
  `)
}
function sketch(){
  return svg(410,100,`
    <g opacity=".8">
      ${mountains(35,5,1.35,72)}${mountains(121,16,1.1,63)}${mountains(245,12,1,74)}
      ${stand(54,46,10,91)}${stand(159,56,11,83)}${stand(300,48,10,38)}
    </g>
    <g ${pencil}>
      ${path('M20 58Q92 49 145 66T293 61T392 64M14 75Q76 57 133 74T281 72T398 76M88 93Q145 74 209 92M294 90Q313 86 366 88')}
      ${repeat(25,i=>path(`M${i*14+32} ${68+Math.round(Math.sin(i*.54)*5+i%4*2)}l-19 5`))}
      ${path('M234 57V38L251 26L266 38H311V61M266 38V57M251 26H295L311 38M280 26V11H287V26M283 10Q301 -1 316 8T355 8M242 56V42H252V58')}
      ${repeat(9,i=>path(`M${233+i*2} ${38-1.3*i}l16 0`))}
      ${repeat(6,i=>path('M266 '+(40+i*3)+'h43'))}
      <g transform="translate(267 59)"><circle r="17" fill="#dbbd83"/><circle r="14"/>
      ${repeat(14,i=>path('M0 -3V-16',`transform="rotate(${i*360/14})"`))}</g>
      ${pine(44,69,3.1)}${pine(29,68,2.3)}${pine(367,65,2.8)}${pine(348,66,1.8)}
    </g>`)
}
function seal(){
  return svg(100,100,`<g ${pencil} transform="translate(50 50)">
    <circle r="46" stroke-width="3"/><circle r="40" stroke-width="4" stroke-dasharray="1.5 4"/>
    <circle r="33" stroke-width="1.5"/>
    ${path('M0 -31 L7 -9 30 -9 12 4 19 26 0 13 -19 26 -12 4 -30 -9 -7 -9Z','fill="currentColor"')}
    <circle r="9" fill="#ddc388" stroke="none"/>
    <text text-anchor="middle" y="4" font-size="12" font-weight="bold" stroke="none" fill="currentColor">M</text>
  </g>`)
}
function sign(title){
  const ink = svg(200,77,`
    <g ${pencil}>
      ${path('M8 38C43 55 85 -9 51 9C32 19 21 43 61 29C77 23 23 38 18 54C15 70 51 53 60 45M66 50L66 48M42 24C68 2 97 13 87 60Q104 43 130 7C144 -9 147 13 118 34C96 50 102 61 118 46C129 34 120 33 111 42Q102 56 123 40Q115 57 130 44C160 16 166 -5 146 20C130 39 123 65 158 36C164 25 145 36 147 45C149 54 159 50 191 25','stroke-width="2.2"')}
      ${path('M22 67Q105 44 186 60M41 69Q135 52 162 65','stroke-width="1.5"')}
    </g>`)
  return `<div class="ld-sign"><span>${title}</span>
    <div aria-label="E. Vale 서명">${ink}</div></div>`
}
function notes(s){
  const entries = [
    s.ink && '마른 개울에 물이 돈다. 붉은 자국을 손끝으로 비벼 보니 잉크 냄새가 났다.',
    s.stable && '마구간 주인 말로는 토비가 빌린 말의 왼쪽 뒷편자가 깨졌다.',
    s.tracks && '왼쪽에 홈이 난 발굽 자국이 북쪽으로 이어진다.',
    s.witness && !s.proof && !s.law && '메이가 제재소 수문이 열렸다고 했다.',
    s.cloth && '울타리의 천에도 그 붉은 잉크가 묻었다. 북쪽에서 물레가 돈다.',
    s.law && !s.proof && '토비를 넘기면 48달러 빚을 지워 준단다. 말의 압류표를 뗄 수 있다.',
    s.proof && '토비가 내민 교정쇄. 물도 급료도 회사로 흘러갔다. 보안관은 왜 입을 다물었을까?'
  ].filter(Boolean)
  return `<span class="ld-fine">A LETTER CARRIER’S FIELD BOOK</span>
    <h2>넬의 수첩</h2>
    <div class="ld-art">${sketch()}</div>
    <div class="ld-notes">
    ${entries.length ? entries.map(entry=>`<p>${entry}</p>`).join('') :
      '<p>밤새 비 한 방울 안 왔는데 개울에서 물소리가 난다. 말도 무언가 맡은 모양이다.</p><p>북쪽 둑에 내려가 볼까. 남쪽 마을에서는 벌써 종이 울린다.</p>'}
    </div>
    <div class="ld-debt">${s.ending==='law'?'빚 청산 · 인쇄소 봉쇄':s.ending==='print'?'호외 발행 · 남은 빚 $48':'마구간에 갚을 돈　$48'}</div>`
}
function contract(s){
  return `<div class="ld-framed">
    <span class="ld-fine">★　MERCY CREEK COUNTY　★</span>
    <h2>SHERIFF’S OFFICE</h2>
    <div class="ld-sub"><b>제 48 호</b>　1894년 늦여름　<b>${s.law?'원본':'보관용 사본'}</b></div>
    <h3>인쇄공 인도 의뢰서</h3>
    <p>철도 노동자의 급료를 훔친 혐의로 인쇄공 토비를 수배한다. 신병을 확보하는 즉시 보안관 사무소로 인도할 것.</p>
    <p>${s.law?'우편 기수 넬이 그를 데려올 경우, 마구간에 진 빚 전액을 본관이 대신 갚는다.':'토비를 데려오는 우편 기수에게는 아래 금액을 수고비로 지급할 것을 약속한다.'}</p>
    <div class="ld-price">FORTY-EIGHT DOLLARS <strong>$48</strong></div>
    <div class="ld-seal">${seal()}</div>
    ${sign('보안관 서명')}
    </div>`
}
function proof(){
  return `<div class="ld-proof">
    <span class="ld-fine">EST. 1886   ❖   THE INDEPENDENT WEEKLY</span>
    <h2>The Mercy Press</h2>
    <div class="ld-sub"><b>호외</b>　　　　머시 크리크　　　　<b>교정쇄</b></div>
    <h3>누가 물을 훔쳤나</h3>
    <p>철도회사는 농가의 수로를 막고 기관차 급수탑으로 물길을 돌렸다. 농부들에게 돌아갈 물은 한 방울도 남지 않았다.</p>
    <p>장부에는 급료를 지급했다고 적혀 있다. 회사가 숨긴 전표는 달랐다.</p>
    <div class="ld-receipt">급료 전액을 수로 공사비로 전용함</div>
    ${sign('전표 승인자')}
    </div>`
}

let grain
function fibres(){
  if(grain) return grain
  const c=document.createElement('canvas')
  c.width=c.height=280
  const ctx=c.getContext('2d')
  const rand=seeded(431), pixels=ctx.createImageData(280,280)
  for(let n=0;n<pixels.data.length;n+=4) {
    pixels.data[n]=65; pixels.data[n+1]=39; pixels.data[n+2]=13
    pixels.data[n+3]=rand()**4*55
  }
  ctx.putImageData(pixels,0,0)
  ctx.strokeStyle='rgba(85,52,19,.10)'
  for(let i=0;i<680;i++){
    ctx.beginPath()
    ctx.lineWidth=rand()
    const x=rand()*280,y=rand()*280
    ctx.moveTo(x,y)
    ctx.lineTo(x+rand()*10-5,y+rand()*4-2)
    ctx.stroke()
  }
  grain='url('+c.toDataURL()+')'
  return grain
}

let active
export function closeLedger(){
  if(!active) return
  active.events.abort()
  active.overlay.remove()
  active.previous?.focus?.({preventScroll:true})
  active=null
}
export function openLedger(state, onClose){
  closeLedger()
  const overlay=document.createElement('section')
  const previous=document.activeElement
  const events=new AbortController()
  const config={signal:events.signal}
  active={overlay,events,previous}
  overlay.id='mc-ledger'
  overlay.setAttribute('role','dialog')
  overlay.setAttribute('aria-modal','true')
  overlay.setAttribute('aria-label','넬의 여행 기록')
  overlay.style.setProperty('--fibre',fibres())
  const hasPaper=!!(state.law||state.proof)
  let isMap=state.page==='map'||!hasPaper, compared=false, tabFocus=false
  overlay.innerHTML=`<div class="ld-desk">
    <header>
      <div class="ld-logo">MERCY CREEK <small>✦　1894</small></div>
      <button data-action="map">지도와 수첩</button>
      ${hasPaper?'<button data-action="papers">의뢰서'+(state.proof?'와 교정쇄':'')+'</button>':''}
      <button data-action="close">덮기 <kbd>Esc</kbd></button>
    </header>
    <div class="ld-binding">
      <div class="ld-spread" aria-live="polite"></div>
    </div>
    <footer></footer>
  </div>`
  document.body.appendChild(overlay)
  const get=selector=>overlay.querySelector(selector)
  const spread=get('.ld-spread')
  const fit=()=>overlay.style.setProperty('--fit',Math.min(innerWidth/1080,innerHeight/728,1.6))
  function updateBar(){
    spread.classList.toggle('ld-compare',compared)
    get('footer').innerHTML = isMap || !state.proof
      ? `<span>${hasPaper?'<kbd>←</kbd> <kbd>→</kbd>　쪽 넘기기':'여정에서 발견한 단서를 이곳에 적는다.'}</span>`
      : compared
        ? '<span>두 서명 모두 E. 베일이다. 보안관은 돈의 행방을 알고 있었다.</span><button data-action="compare">표시 지우기</button>'
        : '<button data-action="compare"><kbd>Space</kbd>　두 서명 대조하기</button>'
  }
  function render(){
    overlay.querySelectorAll('header [data-action]:not([data-action=close])').forEach(btn=>{
      btn.setAttribute('aria-pressed',String(btn.dataset.action===(isMap?'map':'papers')))
    })
    const left=isMap?`<div class="ld-map">${mapArt(state)}</div>`:contract(state)
    const right=!isMap&&state.proof?proof():notes(state)
    spread.innerHTML=`<article>${left}</article><article>${right}</article>`
    updateBar()
  }
  function select(action){
    if(action==='close'){
      closeLedger()
      onClose?.()
    } else if(action==='compare'){
      if(!isMap&&state.proof){
        compared=!compared
        updateBar()
        get('footer button')?.focus({preventScroll:true})
      }
    } else if(hasPaper && isMap!==(action==='map')){
      isMap=action==='map'
      compared=false
      render()
      get('button[data-action='+action+']')?.focus({preventScroll:true})
    }
  }
  overlay.addEventListener('click',e=>{
    const button=e.target.closest('button')
    if(button) select(button.dataset.action)
    else if(e.target.closest('.ld-sign')) select('compare')
  },config)
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey) return
    e.stopImmediatePropagation()
    e.preventDefault()
    if(e.repeat) return
    if(e.code==='Escape') select('close')
    if(e.code==='Enter'||e.code==='NumpadEnter') {
      select(tabFocus ? document.activeElement?.dataset.action || 'close' : 'close')
      tabFocus=false
    }
    if(e.code==='KeyM') select('map')
    if(e.code==='ArrowLeft'||e.code==='ArrowRight') select(isMap?'papers':'map')
    if(e.code==='Space') {
      select(tabFocus ? document.activeElement?.dataset.action || 'compare' : 'compare')
      tabFocus=false
    }
    if(e.code==='Tab'){
      tabFocus=true
      const buttons=[...overlay.querySelectorAll('button')]
      const i=buttons.indexOf(document.activeElement)+(e.shiftKey?-1:1)
      buttons[(i+buttons.length)%buttons.length].focus()
    }
  },{...config,capture:true})
  window.addEventListener('resize',fit,config)
  fit()
  render()
  get('button[aria-pressed=true]').focus({preventScroll:true})
}

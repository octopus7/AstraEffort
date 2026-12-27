import {wave} from '../pose'
import type {Motion,V} from '../types'
import {Actor,add,arch,blend,curve,path,ramp,squat,walk} from './action'
import {place,socket,work} from './scene'
import * as gear from './campProps'
import {bellows,tinder} from './campFieldcraft'
import {seal,burner} from './campRations'
import {englishOverrides} from './lang'

const firewood=work('camp',['firewood','땔감 안고 걷기',englishOverrides.A051,1.76,true,.677,40,
  [[0,'왼발 디딤'],[.28,'하중 받기'],[.5,'오른발 디딤'],[.707,'고쳐 안기']],['나무','운반','걷기']],
  {CampBundle:gear.woodpile},t=>{
    const sway=wave(t),rise=wave(t*2,-.03),lift=arch(t,.52,.694,.92)
    const actor=new Actor({feet:walk(t,.477,.132,.155),x:.055*sway,y:.843-.025*rise-.018*lift,
      lean:8+2.7*rise-6*lift,turn:7*wave(t,.237),bank:-4*sway,look:8+4*rise+14*lift,
      scan:11*wave(t,-.125),tilt:5*wave(t)})
    const bundle=place(actor.world([0,.04+.011*wave(2*t,-.13)+.054*lift,.327-.014*lift]),
      [2*rise-8*lift,8*wave(t,.152),-5*wave(t,-.068)])
    for(const s of [-1,1])actor.hand(s>0?'L':'R',socket(bundle,
      [s*gear.sling[0],gear.sling[1],gear.sling[2]]),[.29*s,-1,.15])
    return {actor,nodes:{CampBundle:bundle}}
  },{pitch:12,focus:[0,.917,.088]})

const pry=curve([0,0],[.233,0],[.342,14],[.399,3],[.467,12],[.514,22],[.661,121],[.749,110],[.792,115],[1,115])
const ration=work('camp',['ration','통조림 뚜껑 따기',englishOverrides.A054,2.94,false,.692,38,
  [[0,'깡통 들기'],[.233,'고리 잡기'],[.342,'당기기'],[.661,'뚜껑 열기'],[.865,'내용물 확인']],['통조림','비상식량','고리']],
  {RationTin:gear.rationTin,RationLid:gear.canLid},t=>{
    const up=ramp(t,.015,.246),pull=arch(t,.223,.532,.665),pop=arch(t,.533,.689,.827)
    const actor=new Actor({x:.044-.06*pull,y:.887-.04*pull,z:.03*pull,
      lean:10+8*pull-11*pop,look:41+6*pull-19*pop,turn:9-16*pull+11*pop,
      tilt:7*arch(t,.59,.82,.96),scan:-7+11*pull})
    const pitch=-6+8*pull-7*pop+2*ramp(t,.82,1)
    const can=place(actor.world([.014-.05*pull,-.172+.181*up-.034*pull-.04*pop,.302+.024*pop]),[pitch,0,0])
    const lid=place(socket(can,gear.canHinge),[pitch+pry(t),0,0])
    actor.hand('L',socket(can,gear.canGrip),[.75,-1,-.3])
    const reach=arch(t,.015,.233,.656,.874)
    const clear=.043*arch(t,.047,.156,.233)+.076*arch(t,.656,.735,.874)
    const ring=socket(lid,add(gear.tabGrip,[0,clear,0]))
    actor.hand('R',blend(actor.world([-.278,-.24+.489*up,.25]),ring,reach),[-1.1,.053,-.58])
    return {actor,nodes:{RationTin:can,RationLid:lid}}
  },{pitch:19,focus:[0,.989,.104]})

// Lift the lidded pot clear of the raised stove ring before translating it.
// Grip clearance is measured on both handles at the same time.
const source:V=[-.317,gear.stoveTop,.554],landing:V=[.343,.482,.597]
const movePot=path([0,source],[.212,source],[.357,[-.317,.842,.551]],[.51,[0,.896,.411]],
  [.662,[.343,.771,.597]],[.783,landing],[1,landing])
const unload=work('camp',['unload','화로에서 냄비 내리기',englishOverrides.A055,4.15,false,.512,26,
  [[0,'몸 낮추기'],[.205,'양손 잡기'],[.357,'들어 올리기'],[.51,'옮기기'],[.783,'내려놓기'],[.921,'손 떼기']],
  ['화로','냄비','양손','운반']],{
    SoupStove:gear.stove(source[0],source[2]),
    LowCrate:gear.chest(landing[0],landing[2],landing[1],.509,.376),HotPot:gear.coveredPot
  },t=>{
    const weight=ramp(t,.304,.722),load=arch(t,0,.203,.368),lower=arch(t,.54,.773,.824,1)
    const actor=new Actor({feet:{...squat,ankleL:[.276,.08,-.062],ankleR:[-.276,.08,-.04],poleL:[.82,.48,.56]},
      x:-.184+.405*weight,y:.798-.104*load-.176*lower,z:.028+.032*load+.021*lower,
      lean:18+18*load+26*lower,turn:-17+35*weight,look:44-13*arch(t,.255,.497,.69),
      bank:2-5*weight,scan:-5+11*weight})
    const pot=place(movePot(t),[0,7*arch(t,.27,.54,.718),-4*arch(t,.25,.391,.664)])
    const hold=arch(t,.018,.194,.816,.978)
    for(const s of [-1,1]){
      const grip=socket(pot,[s*gear.potHandle[0],gear.potHandle[1],0])
      actor.hand(s===1?'L':'R',blend(actor.world([s*.327,-.179,.208]),grip,hold),[.87*s,-.83,-.39])
    }
    return {actor,nodes:{HotPot:pot}}
  },{pitch:18,focus:[0,.855,.217]})

const seatTop=.412
const doze=work('camp',['doze','보급 상자에 앉아 졸기',englishOverrides.A056,6.8,false,.737,57,
  [[0,'자리 확인'],[.234,'손 짚기'],[.278,'앉기'],[.496,'긴장 풀기'],[.726,'꾸벅 졸기'],[.819,'화들짝 깨기']],
  ['휴식','졸음','피로','착석']],{SupplySeat:gear.chest(0,-.313,seatTop,.644,.438)},t=>{
    const sit=ramp(t,.026,.268),settle=ramp(t,.303,.518),reach=arch(t,.144,.234,.285,.459)
    const blink=arch(t,.58,.724,.786),startle=arch(t,.756,.816,.912),nod=ramp(t,.851,.99)
    const actor=new Actor({feet:{ankleL:[.227,.08,.198],ankleR:[-.226,.08,.132],
        footL:[0,19,0],footR:[0,-18,0],poleL:[.481,.49,.803],poleR:[-.49,.46,.811]},
      x:.027*wave(t*2)*settle,y:.876-(.876-seatTop-.102)*sit,z:.114-.357*sit,
      lean:9+18*reach+8*settle+19*blink-14*startle+16*nod,
      turn:18*arch(t,0,.087,.283)+6*wave(t*2)*settle,tilt:10*blink-8*startle+13*nod,
      look:24-9*settle+47*blink-28*startle+36*nod,scan:26*arch(t,0,.086,.258)-21*startle})
    for(const s of [-1,1]){
      const rest:V=[s*.227,.631-.046*blink-.026*nod,(s>0?.164:.133)+.048*blink+.038*nod]
      const start=actor.world([s*.334,-.318,.134])
      const brace:V=[s*.252,seatTop+.044,-.249]
      const palm=blend(blend(start,rest,settle),brace,reach)
      actor.hand(s===1?'L':'R',add(palm,[s*.067*startle,.115*startle,.034*startle]),[s*.83,-.62,-.81])
    }
    return {actor,nodes:{}}
  },{pitch:12,focus:[0,.805,-.087]})

const camp:Motion[]=[bellows,tinder,firewood,seal,burner,ration,unload,doze]
export default camp

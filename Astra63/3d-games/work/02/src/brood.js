import {Parts,group} from './geometry.js'
import {shell} from './armor.js'

const night=0x180c2b, tissue=0x4b123f, fang=0xffe1b6
const both=[-1,1]
export const colors={
  s:[0x7133ad,0xb660ed,0x45216b,'+#ff2284','+#ffecab'],
  r:[0xc62250,0xff6230,0x6a1738,'+#ff6925','+#ffff8e'],
  b:[0x583788,0xef8034,0x312151,'+#ff9b0a','+#ffffad'],
  h:[0x4845ae,0x3fcde5,0x282060,'+#31f7ff','+#fdfff6'],
  q:[0x932b91,0xf566d5,0x4c125d,'+#ff1c98','+#ffdaac'],
  x:[0x472480,0x9d4cde,0x291539,'+#ff3814','+#ffdd64']
}

function horn(b,base,mid,tip,w,color,edge){
  b.link('spire',color,base,tip,w,w*.83)
  b.fang(edge,mid,tip,w*.57,w*.45)
}
function eye(b,k,x,y,z,diam,hot,glow){
  const angle=k*.36
  b.rock(night,k*x,y,z,diam*1.38,diam*.81,diam*.69,0,k*.2,angle)
  b.ball(hot,k*x,y,z+.115,diam,diam*.44,diam*.32,0,k*.27,angle)
  b.ball(glow,k*(x-.014),y+.016,z+.164,diam*.68,diam*.232,diam*.165,0,k*.29,angle)
  b.rock(night,k*x,y+.026,z+.192,diam*.093,diam*.312,diam*.065)
}
function jaws(b,skull,kind,core){
  const jaw=group(skull,0,-.157,.169)
  const j=new Parts(jaw)
  b.rock(night,0,-.064,.295,.963,.791,.472,.082)
  b.rock(tissue,0,-.1,.453,.679,.478,.167)
  j.rock(night,0,-.161,.141,.854,.341,.622,-.12)
  j.rock(0x75153e,0,-.081,.271,.664,.133,.416)
  j.rock(core,0,-.086,.415,.341,.079,.158)
  for(const k of both){
    for(let i=0;i<3;i++){
      const x=k*(.067+i*.112),z=.564-.012*i*i
      b.fang(fang,[x,.101,z],[x*.87,-.052-i*.047,z+.062],.125)
      j.fang(fang,[x,-.112,z-.152],[x*.84,.043-i*.013,z-.117],.09)
    }
    if(kind==='b'||kind==='x'){
      horn(j,[k*.357,-.203,.18],[k*.446,.026,.312],[k*.52,.419,.507],.223,fang,0xffac59)
    }else{
      b.fang(0x971c65,[k*.446,.15,.187],[k*.621,-.176,.429],.29)
      b.fang(fang,[k*.608,-.145,.398],[k*.318,-.514,.666],.166)
    }
  }
  j.finish()
  return jaw
}
function skullPlates(b,kind,main,crest,shade,core,glow){
  const heavy=kind==='b'||kind==='x'
  b.rock(shade,0,.215,.006,1.32,1.129,1.019,.096)
  if(kind==='x'||kind==='h'){
    const wing=kind==='h'
    b.rock(night,0,.316,.414,1.126,.781,.367)
    b.ball(core,0,.308,.578,wing?.673:.931,.357,.185)
    b.ball(glow,0,.31,.671,wing?.414:.719,.164,.081)
    b.rock(night,0,.31,.714,.091,.29,.05)
    for(const k of both){
      b.fang(main,[k*.13,.536,.439],[k*.951,.902,.028],.292)
      b.fang(crest,[k*.378,.634,.316],[k*.951,.902,.028],.158)
    }
  }else for(const k of both){
    eye(b,k,.309,.251,.447,heavy?.432:.448,core,glow)
    if(!heavy){
      b.ball(core,k*.49,.468,.389,.131,.108,.123)
      b.ball(core,k*.568,.392,.321,.08,.09,.097)
    }
  }
  if(heavy){
    shell(b,[0,0,0],[
      [.338,.627,.474,0,.032,-.018],[.444,.737,.566,0,-.015,-.069],
      [.527,.732,.57,0,-.022,-.056],[.779,.555,.432,0,-.097,-.087],
      [.842,.376,.312,0,-.119]
    ],[night,crest,main,crest],.56,10)
    for(const k of both){
      b.fang(main,[k*.428,.425,.087],[k*.778,.812,-.622],.467)
      b.fang(crest,[k*.508,.431,.149],[k*1.064,.31,.683],.306)
    }
    if(kind==='b')b.fang(fang,[0,.559,.427],[0,.984,.997],.242)
    else b.fang(core,[0,.439,.55],[0,.789,.292],.132)
  }else if(kind==='r'){
    // Tall, swept crest and swept cheek plates on the low runner.
    b.fang(main,[0,.38,.268],[0,1.174,-1.297],.6,.236)
    b.fang(crest,[0,.544,.344],[0,1.22,-1.208],.262,.129)
    for(const k of both){
      b.fang(main,[k*.349,.426,.079],[k*.923,.782,-1.195],.397)
      b.fang(crest,[k*.362,.451,.241],[k*1.052,.523,-1.201],.189)
    }
  }else{
    b.put('wedge',main,0,.588,.142,.94,.53,.945,.269)
    b.put('wedge',crest,0,.623,.391,.344,.461,.619,.331)
    for(const k of both){
      b.fang(main,[k*.226,.43,.053],[k*.96,1.102,-.827],.5)
      b.fang(crest,[k*.512,.771,-.24],[k*.96,1.102,-.827],.196)
      b.fang(main,[k*.403,.413,.093],[k*.973,.701,-.727],.353)
      b.fang(crest,[k*.561,.416,.18],[k*1.14,.592,-.719],.141)
    }
  }
}
function wisp(trunk,main,crest,shade,core){
  const wings=[]
  for(const k of both){
    for(let i=0;i<2;i++){
      const node=group(trunk,k*.343,.258-i*.28,-.194-i*.073),wing=new Parts(node)
      const span=i?1.24:1.82
      wing.fang(shade,[0,.011,0],[k*span,.5,-1.209],.582,.273)
      wing.fang(crest,[k*.051,.092,.073],[k*span,.56,-1.22],.202,.182)
      wing.fang(core,[k*.225,.039,.149],[k*span*.92,.478,-1.1],.095,.116)
      wing.fang(main,[0,-.064,-.12],[k*span*.64,.127,-1.521],.431,.283)
      wing.fang(core,[0,-.072,-.302],[k*span*.63,.086,-1.541],.133)
      wing.finish()
      wings.push({node,k,i})
    }
    const hook=new Parts(trunk).fang(shade,[k*.343,-.083,0],[k*.532,-.67,.152],.163)
    horn(hook,
      [k*.531,-.643,.108],[k*.518,-.751,.298],[k*.348,-.89,.521],.126,crest,main)
    hook.finish()
  }
  return wings
}
function royalCrown(b,kind,main,crest,shade,core){
  for(const k of both){
    if(kind==='q'){
      for(let i=0;i<4;i++){
        const x=.423+i*.458,y=1.474-i*.259
        const a=[k*.34,.164,-.358],tip=[k*x,y,-.936+i*.092]
        b.fang(shade,a,tip,.561,.356)
        b.fang(main,[k*.495,.359,-.197],tip,.413,.286)
        b.fang(core,[k*(.39+i*.137),.469,-.186],[tip[0]*.924,y*.91,-.598],.122,.08)
      }
      b.ball(core,k*.679,.323,.071,.269,.418,.279)
    }else{
      b.rock(shade,k*.832,.295,-.195,1.122,1.032,1.16)
      b.fang(main,[k*.83,.472,-.127],[k*1.913,1.12,-.818],.649)
      b.fang(crest,[k*.935,.618,-.036],[k*1.812,1.105,-.685],.242)
      b.fang(core,[k*.995,.311,.281],[k*1.772,.84,-.416],.173)
      b.fang(shade,[k*.633,.368,.251],[k*1.539,.431,.755],.462)
    }
  }
}
export function bodyOf(root,kind){
  const [main,crest,shade,core,glow]=colors[kind]
  const trunk=group(root),skull=group(trunk,0,0,.47)
  const b=new Parts(trunk),head=new Parts(skull)
  const heavy=kind==='b'||kind==='x',runner=kind==='r',air=kind==='h'
  const girth=heavy?1.82:runner?1.04:1.34
  b.rock(night,0,-.079,-.201,girth,1.015,1.992)
  for(let i=0;i<3;i++){
    const w=girth*(1-.128*i),z=-.137-i*.416
    b.rock(i?shade:main,0,.166-i*.041,z,w,.963-i*.152,.924,-.17)
    b.rock(main,0,.271-i*.074,z,w*.987,.736-i*.139,.842,-.08)
    for(const k of both){
      b.rock(core,k*(w*.455),.122-i*.065,z,.131,.204,.217)
      b.fang(main,[k*w*.34,.226,z],[k*w*.68,.701-i*.123,z-.616],.325)
    }
  }
  if(!air){
    b.fang(shade,[0,0,-.833],[0,.328,-1.924],.668)
    b.fang(crest,[0,.28,-1.72],[0,runner?1.391:.729,-2.184],.278)
  }
  if(kind==='b')for(const k of both){
    b.rock(shade,k*.821,.28,.143,.886,.979,1.175)
    b.rock(main,k*.825,.387,.124,.906,.856,1.19)
    b.fang(crest,[k*.901,.615,.155],[k*1.31,.99,-.544],.396)
    b.rock(crest,k*.904,.371,.564,.683,.18,.341)
  }
  if(kind==='q'||kind==='x')royalCrown(b,kind,main,crest,shade,core)
  if(runner)for(const k of both){
    b.fang(crest,[k*.573,.433,-.331],[k*1.662,.5,-1.473],.3,.157)
    b.fang(main,[k*.599,.315,-.087],[k*1.756,.337,-1.307],.454,.253)
  }
  b.finish()
  skullPlates(head,kind,main,crest,shade,core,glow)
  const jaw=jaws(head,skull,kind,core)
  head.finish()
  skull.scale.setScalar(heavy?1.068:runner?.883:air?.802:1)
  const wings=air?wisp(trunk,main,crest,shade,core):[]
  return {trunk,skull,jaw,wings}
}

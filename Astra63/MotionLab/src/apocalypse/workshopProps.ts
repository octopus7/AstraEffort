import {type Build, type Kit, tar, tire, iron, steel, tin, bark, oak, pine, brass, ivory, red, orange, blue} from './kit'
import type {V} from '../types'

// Station bodies are rigid batches. A separate mesh is only needed for each
// independently animated piece, not for every strip of tape or bolt head.
const sides=[-1,1]
function bolt(b:Kit,x:number,y:number,z:number,sign:number,r=.012){
  b.rod([x,y,z],[x,y,z+.009*sign],r,steel,6)
  b.box(x,y,z+.009*sign,r*1.37,.003,.0015,tar)
}
function stave(b:Kit,x:number,y:number,z:number,w:number,h:number,d:number,colour=oak){
  b.box(x,y,z,w,h,d,colour,.006,bark)
  for(const s of sides){
    const face=z+s*(d/2+.0008)
    b.box(x,y,face,w-.012,h-.007,.002,colour,.001)
    for(const [start,level,length] of [[-.31,.17,.32],[.2,-.25,.43],[.27,.23,.14],[-.19,-.11,.35]]){
      b.box(x+w*s*start,y+h*level,face+s*.0015,w*length,.003,.0015,start>0?bark:pine)
    }
  }
}
function bench(b:Kit,x:number,y:number,z:number,w:number,d:number){
  const a=w/2-.047,k=d/2-.046
  for(const s of sides){
    for(const e of sides){
      b.box(x+s*a,(y-.07)/2,z+e*k,.063,y-.07,.065,blue,.006)
      b.box(x+s*a,.026,z+e*k,.078,.052,.078,tire,.007)
      b.box(x+s*a,y-.151,z+e*k,.07,.159,.072,iron,.005)
      bolt(b,x+s*a,y-.117,z+e*(k+.036),e)
    }
    b.box(x+s*a,.203,z,.044,.067,d-.094,iron)
    b.box(x,y-.117,z+s*k,w-.058,.076,.042,blue,.005)
    b.box(x,y-.035,z+s*d*.25,w,.07,d/2-.005,oak,.007,bark)
    b.box(x,y-.037,z+s*(d/2+.001),w-.035,.028,.004,pine)
  }
  b.box(x,.216,z,w-.055,.038,.082,iron)
}

export const bendLinks=['BendA','BendB','BendC','BendD','BendE','BendF'] as const
export const linkLength=.012
export const press={
  BenchVise:(b:Kit)=>{
    const z=.695
    // A cast bench vise with four foot bolts, a lead screw and sliding cross pin.
    b.box(0,.036,z,.47,.072,.409,tire,.026)
    b.box(0,.084,z,.405,.032,.367,iron,.013)
    b.lathe([0,.088,z],[0,.603,z],[[0,0,iron],[0,.166,blue],[.2,.117,blue],[.86,.107,blue],
      [.931,.149,iron],[1,.149,steel],[1,0,steel]],12)
    for(const y of [.16,.483])b.ring([0,y,z],[0,y+.035,z],.14,.035,iron)
    b.box(0,.606,z,.416,.057,.465,steel,.023,iron)
    b.rod([0,.626,z],[0,.662,z],.172,tire,16)
    b.box(0,.686,z,.271,.058,.366,red,.012)
    b.box(0,.744,z,.126,.101,.466,iron,.009)
    for(const s of sides){
      for(const e of sides)b.rod([s*.168,.1,z+e*.15],[s*.168,.115,z+e*.15],.016,brass,6)
      b.box(0,.816,z+s*.106,.24,.119,.139,red,.012)
      b.box(0,.868,z+s*.084,.412,.058,.12,red,.009)
      b.box(0,.889,z+s*.035,.418,.058,.058,iron,.004)
      b.box(0,.898,z+s*.014,.418,.04,.018,steel,.004)
      for(const x of [-.17,.17])bolt(b,x,.872,z+s*.144,s)
    }
    b.box(0,.857,z,.337,.122,.01,steel)
    b.rod([0,.746,.374],[0,.746,.563],.047,steel,12)
    b.rod([0,.746,.357],[0,.746,.431],.063,iron,12)
    b.rod([0,.746,.355],[0,.746,.368],.049,brass,8)
    b.rod([-.218,.701,.395],[.169,.781,.395],.015,tin,10)
    for(const [x,y] of [[-.21,.703],[.16,.779]])b.rod([x-.015,y-.003,.395],[x+.015,y+.003,.395],.031,orange,10)
  },
  ...Object.fromEntries(bendLinks.map(name=>[name,(b:Kit)=>{
    b.box(0,linkLength/2,0,.337,linkLength+.0018,.01,steel)
  }])),
  SteelSheet:(b:Kit)=>{
    b.box(0,.184,0,.337,.37,.01,steel,.002,tin)
    for(const s of sides){
      b.box(0,.327,s*.0056,.33,.046,.002,orange)
      b.box(0,.108,s*.0056,.33,.011,.002,tin)
      for(let i=-3;i<=3;i++){
        const x=i*.043
        b.face([[x-.014,.35],[x+.005,.35],[x+.017,.304],[x-.002,.304]],s*.007,.002,tire)
      }
      for(const x of [-.134,.134])b.rod([x,.064,s*.005],[x,.064,s*.0064],.011,tar,10)
    }
  },
} satisfies Record<string,Build>

export const grinder={
  StoneStand:(b:Kit)=>{
    b.box(0,.022,.55,.426,.044,.457,iron,.023)
    b.box(0,.206,.55,.274,.331,.29,blue,.026)
    b.box(0,.118,.55,.293,.033,.307,iron,.01)
    b.box(0,.373,.55,.358,.052,.358,tire,.015)
    for(const s of sides){
      b.profile([[.37,.38],[.73,.38],[.607,.675],[.492,.675]],s*.108,.045,blue,iron)
      b.rod([s*.067,.66,.55],[s*.142,.66,.55],.068,iron,14)
      b.rod([s*.139,.66,.55],[s*.153,.66,.55],.041,steel,8)
      b.rod([s*.154,.66,.55],[s*.16,.66,.55],.021,brass,6)
      for(const e of sides)b.rod([s*.17,.044,.55+e*.182],[s*.17,.055,.55+e*.182],.014,tin,6)
      for(let i=0;i<4;i++)b.box(0,.18+i*.033,.55+s*.146,.16,.012,.006,tire)
    }
  },
  WetStone:(b:Kit)=>{
    b.lathe([-.064,0,0],[.064,0,0],[[0,0,iron],[0,.078,blue],[.11,.143,steel],
      [.11,.217,tin],[.19,.227,0xaba496],[.81,.227,tin],[.89,.217,steel],[.89,.143,blue],[1,.078,iron],[1,0,iron]],48)
    for(const s of sides){
      b.ring([s*.058,0,0],[s*.052,0,0],.193,.013,iron,28)
      for(let i=0;i<7;i++){
        const a=i*2*Math.PI/7,y=.159*Math.cos(a),z=.159*Math.sin(a)
        b.rod([s*.05,y,z],[s*.056,y,z],.012,i?brass:red,8)
      }
      b.box(s*.055,.199,0,.005,.033,.024,red)
    }
  },
  SalvagedBlade:(b:Kit)=>{
    b.profile([[0,0],[.014,.01],[.087,.015],[.087,-.004],[.014,-.006]],.018,.333,steel,tin)
    b.box(.018,.0002,.005,.335,.001,.01,tin)
    b.face([[.181,-.004],[.239,.008],[.246,.02],[.181,.014]],.059,.055,steel,tin)
    b.rod([-.153,.008,.056],[-.311,.008,.056],.024,bark)
    for(const x of [-.153,-.18,-.282,-.311])b.rod([x,.008,.056],[x+.011,.008,.056],.027,brass)
    b.rod([-.153,.007,.016],[-.153,.007,.101],.013,iron)
    b.box(.105,.009,.073,.086,.019,.037,red,.008)
  },
} satisfies Record<string,Build>
export const joinery={
  Sawhorse:(b:Kit)=>{
    bench(b,.229,.812,.57,.641,.378)
    // Thin gap through the overhang lets the saw run past the end of the bench.
    for(const [left,right] of [[-.526,-.202],[-.19,.604]]){
      b.box((left+right)/2,.84,.586,right-left,.056,.166,pine,.002,oak)
      b.box((left+right)/2,.869,.598,(right-left)*.84,.002,.004,oak)
      b.box((left+right)/2,.869,.536,(right-left)*.58,.002,.003,oak)
    }
    for(const x of [-.212,-.18])b.box(x,.869,.586,.006,.002,.166,tar)
    b.profile([[.31,.692],[.369,.692],[.369,.901],[.567,.901],[.567,.94],[.31,.94]],.436,.04,red)
    b.rod([.436,.828,.54],[.436,.99,.54],.011,steel)
    b.rod([.436,.869,.54],[.436,.882,.54],.026,tire)
    b.rod([.376,.981,.54],[.497,.981,.54],.009,iron)
  },
  RipSaw:(b:Kit)=>{
    b.profile([[.077,.006],[.673,.006],[.682,.063],[.101,.122]],0,.006,steel,tin)
    b.profile([[.078,.005],[.673,.005],[.675,.018],[.08,.018]],0,.007,tin)
    for(let i=0;i<33;i++){
      const z=.078+i*.018
      b.profile([[z,.008],[z+.015,-.009],[z+.018,.008]],0,.006,iron,tin)
    }
    b.profile([[.038,.015],[.117,.015],[.127,.119],[.051,.143]],0,.031,red,bark)
    b.pipe(.019,orange,[0,.118,.071],[0,.146,-.032],[0,.122,-.05],[0,.009,.004],[0,.042,.085])
    b.rod([0,.024,-.004],[0,.127,-.048],.023,bark)
    for(const y of [.04,.093])b.rod([-.017,y,.092],[.017,y,.092],.011,brass,6)
  },
} satisfies Record<string,Build>

export const crate={
  Case:(b:Kit)=>{
    const z=.89
    for(const s of sides){
      for(const e of sides){
        b.box(s*.296,.677,z+e*.167,.07,1.354,.07,bark,.005)
        b.box(s*.296,.065,z+e*.167,.08,.13,.08,iron,.004)
      }
      b.box(s*.309,.718,z,.057,1.213,.32,oak,.005,bark)
      for(let i=0;i<7;i++)stave(b,0,.205+i*.175,z+s*.19,.594,.171,.042,i%2===0?oak:0xb4784c)
      for(const x of [-.251,.251]){
        b.box(x,.712,z+s*.217,.043,1.24,.019,iron)
        for(const y of [.183,.698,1.12,1.295])bolt(b,x,y,z+s*.226,s)
      }
      for(const y of [.346,.967])b.box(s*.342,y,z,.014,.027,.3,pine)
    }
    for(const y of [.127,.595,1.342])b.box(0,y,z,.696,.047,.444,tire,.009)
    b.box(0,1.37,z,.661,.025,.419,oak,.006,bark)
    stave(b,0,1.19,.633,.722,.172,.062,pine)
    for(const x of [.142,.261,-.261])bolt(b,x,1.183,.601,-1)
    b.box(0,.416,.674,.262,.122,.018,blue,.003)
    for(const x of [-.061,.061]){
      b.face([[x-.038,.414],[x,.451],[x+.038,.414],[x+.011,.414],[x+.011,.381],
        [x-.011,.381],[x-.011,.414]],.663,.006,ivory)
    }
  },
  CaseNail:(b:Kit)=>{
    b.rod([0,0,0],[0,0,.13],.007,steel)
    b.rod([0,0,0],[0,0,.009],.021,brass,10)
  },
  ClawHammer:(b:Kit)=>{
    b.rod([0,-.337,0],[0,0,0],.018,pine)
    b.rod([0,-.344,0],[0,-.172,0],.024,tire)
    for(const y of [-.342,-.181,-.164])b.rod([0,y,0],[0,y+.009,0],.026,red)
    b.box(0,0,0,.058,.069,.073,iron,.011)
    b.lathe([0,0,.032],[0,0,.079],[[0,0,steel],[0,.022,iron],[.5,.018,steel],[.64,.028,steel],
      [.89,.028,tin],[1,.023,tin],[1,0,tin]],12)
    for(const s of sides)b.profile([[-.025,.027],[-.079,.023],[-.119,-.016],[-.122,-.043],
      [-.07,-.018],[-.025,-.022]],s*.016,.022,steel,iron)
    b.rod([-.032,0,0],[.032,0,0],.012,brass,8)
  },
} satisfies Record<string,Build>

export const plumbing={
  PipeStand:(b:Kit)=>{
    const x=.066
    b.box(.16,.036,.57,.552,.072,.381,tire,.024)
    b.box(.16,.072,.57,.498,.029,.348,steel,.016)
    for(const [h,r] of [[x,.065],[.303,.048]]){
      b.rod([h,.074,.595],[h,1.128,.595],r,blue,16)
      b.rod([h,.074,.595],[h,.118,.595],r*1.61,iron,12)
      for(const y of [.126,.537,.791,1.02]){
        b.rod([h,y,.595],[h,y+.054,.595],r*1.19,tire,12)
        b.rod([h,y+.012,.595],[h,y+.018,.595],r*1.2,orange,12)
      }
      b.rod([h,1.102,.595],[h,1.23,.595],r+.02,iron,12)
      b.rod([h,1.16,.595],[h,1.16,.471],r+.013,iron,12)
    }
    b.rod([.066,.594,.595],[.303,.594,.595],.036,blue,12)
    b.rod([x,1.16,.479],[x,1.16,.388],.037,steel)
    b.rod([x,1.16,.389],[x,1.16,.383],.029,tar)
    b.rod([.303,1.16,.466],[.303,1.16,.384],.024,brass)
    b.ring([.303,1.16,.389],[.303,1.16,.423],.108,.023,red,20)
    for(let i=0;i<3;i++){
      const a=i*Math.PI*2/3
      b.rod([.303,1.16,.406],[.303+.1*Math.sin(a),1.16+.1*Math.cos(a),.406],.013,red)
    }
  },
  Coupling:(b:Kit)=>{
    // Six flats with an index stripe that shows the change in clocking.
    b.rod([0,0,-.046],[0,0,.042],.081,brass,6)
    b.rod([0,0,-.052],[0,0,-.042],.052,steel,12)
    b.box(0,.059,-.047,.013,.02,.003,red)
  },
  Spanner:(b:Kit)=>{
    b.face([[-.399,-.031],[-.421,-.017],[-.422,.022],[-.401,.033],[-.133,.037],
      [-.081,.072],[-.072,-.067],[-.14,-.043]],0,.039,red,iron)
    b.face([[-.159,-.022],[-.095,-.105],[.051,-.105],[.066,-.071],[-.057,-.071],
      [-.082,0],[-.058,.071],[.066,.071],[.054,.105],[-.095,.105],[-.159,.022]],0,.053,steel,iron)
    b.rod([-.401,0,0],[-.233,0,0],.034,tire)
    for(let i=0;i<3;i++)b.rod([-.385+i*.068,0,0],[-.377+i*.068,0,0],.036,orange)
    b.box(-.109,0,0,.034,.091,.064,iron,.004)
    for(let i=0;i<5;i++)b.box(-.109,-.032+.016*i,0,.047,.009,.07,brass,.004)
  },
} satisfies Record<string,Build>
export const inflator={
  PumpAndWheel:(b:Kit)=>{
    b.box(-.037,.026,.346,.303,.052,.164,iron,.024)
    b.rod([-.037,.035,.346],[-.037,.596,.346],.053,red,12)
    for(const y of [.052,.542])b.rod([-.037,y,.346],[-.037,y+.053,.346],.061,tire,12)
    for(const y of [.164,.195,.463])b.rod([-.037,y,.346],[-.037,y+.016,.346],.055,brass,12)
    b.rod([-.037,.511,.346],[-.037,.511,.437],.079,tire,20)
    b.rod([-.037,.511,.437],[-.037,.511,.447],.071,ivory,20)
    for(let i=0;i<=10;i++){
      const a=(i/10-.5)*Math.PI*1.46
      b.rod([-.037+.052*Math.sin(a),.511+.052*Math.cos(a),.448],
        [-.037+.065*Math.sin(a),.511+.065*Math.cos(a),.448],.003,i>7?red:iron,6)
    }
    // A hose runs clear of both boots to the valve on the near quadrant.
    b.pipe(.012,tire,[-.037,.084,.346],[.076,.085,.372],[.136,.118,.494],
      [.176,.196,.508],[.236,.219,.518],[.298,.214,.519],[.373,.177,.522])
    b.rod([.353,.17,.523],[.468,.17,.523],.017,brass)
    const ax=.468,y=.329,z=.523
    b.lathe([ax-.071,y,z],[ax+.071,y,z],[[0,.236,tire],[0,.292,tar],[.13,.326,tire],
      [.87,.326,tar],[1,.292,tire],[1,.236,tire],[0,.236,tire]],32)
    b.ring([ax-.068,y,z],[ax+.068,y,z],.242,.025,steel,32)
    b.rod([ax-.083,y,z],[ax+.083,y,z],.076,iron,16)
    b.rod([ax-.095,y,z],[ax+.095,y,z],.027,brass,10)
    for(let i=0;i<32;i++){
      const a=i*Math.PI/16,d=Math.sin(a),h=Math.cos(a)
      if(i%4===0)b.rod([ax,y,z],[ax,y+.232*h,z+.232*d],.025,steel,8,.017)
      for(const s of sides){
        const v=a+.041*s
        b.rod([ax+s*.004,y+.32*h,z+.32*d],[ax+s*.057,y+.32*Math.cos(v),z+.32*Math.sin(v)],.009,tar,6)
      }
    }
    for(const s of sides){
      b.ring([ax+s*.069,y,z],[ax+s*.072,y,z],.266,.009,ivory,32)
      b.box(ax,.028,z+s*.176,.236,.056,.1,oak,.013)
      b.box(ax,.038,z+s*.187,.182,.034,.092,orange,.008)
    }
  },
  Plunger:(b:Kit)=>{
    b.rod([0,-.572,0],[0,-.009,0],.019,steel,12)
    b.rod([0,-.05,0],[0,0,0],.031,brass)
    b.rod([-.217,0,0],[.217,0,0],.024,oak)
    for(const s of sides){
      b.rod([s*.065,0,0],[s*.212,0,0],.031,tire)
      b.rod([s*.208,0,0],[s*.226,0,0],.033,orange)
    }
  },
  PressureNeedle:(b:Kit)=>{
    b.face([[-.008,-.012],[.008,-.012],[0,.056]],0,.003,red)
    b.rod([0,0,-.005],[0,0,.006],.01,tire)
  },
} satisfies Record<string,Build>

export const brace={
  DrillJig:(b:Kit)=>{
    bench(b,.003,.716,.523,.618,.331)
    // Two supports leave an air gap below the drilling line.
    for(const x of [.232,-.217])b.box(x,.733,.523,.086,.034,.18,bark,.004)
    stave(b,.022,.8,.523,.576,.1,.19,pine)
    for(const x of [.232,-.217]){
      b.profile([[.32,.633],[.488,.633],[.488,.672],[.375,.672],[.375,.874],
        [.508,.874],[.508,.906],[.32,.906]],x,.039,iron)
      b.rod([x,.845,.479],[x,.953,.479],.01,steel)
      b.rod([x,.85,.479],[x,.863,.479],.024,tire)
      b.rod([x-.038,.936,.479],[x+.038,.936,.479],.008,brass)
    }
    for(const x of [-.116,.055,.139])b.rod([x,.8499,.523],[x,.8505,.523],.016,bark,12)
  },
  BoreMark:(b:Kit)=>{
    b.rod([0,-.003,0],[0,0,0],.016,bark,12)
    b.rod([0,0,0],[0,.0003,0],.012,tar,12)
  },
  BraceBit:(b:Kit)=>{
    b.rod([0,0,0],[0,.154,0],.011,steel)
    for(let i=0;i<20;i++){
      const at=(j:number):V=>[.012*Math.sin(j*Math.PI/3),.014+j*.006,.012*Math.cos(j*Math.PI/3)]
      b.rod(at(i),at(i+1),.005,tin,6)
    }
    b.rod([0,.124,0],[0,.213,0],.033,iron,12)
    b.rod([0,.146,0],[0,.185,0],.036,brass,12)
    b.pipe(.017,steel,[0,.19,0],[0,.218,0],[.137,.218,0],[.137,.415,0],[0,.415,0],[0,.485,0])
    b.rod([.137,.235,0],[.137,.398,0],.027,oak)
    for(const y of [.23,.388])b.rod([.137,y,0],[.137,y+.016,0],.03,red)
  },
  BraceCap:(b:Kit)=>{
    b.rod([0,-.046,0],[0,-.016,0],.043,brass,14)
    b.lathe([0,-.018,0],[0,.016,0],[[0,0,bark],[0,.054,red],[.3,.063,red],
      [.76,.051,oak],[1,.024,bark],[1,0,bark]],14)
  },
} satisfies Record<string,Build>

export const barricade={
  Brackets:(b:Kit)=>{
    for(const s of sides){
      const x=s*.478
      b.box(x,.034,.688,.21,.068,.478,iron,.017)
      b.box(x,.851,.688,.113,1.58,.099,blue,.008)
      b.box(x,1.616,.688,.14,.081,.137,tire,.011)
      b.box(x,1.651,.688,.142,.037,.14,orange,.009)
      b.box(x,.111,.58,.149,.192,.167,oak,.01,bark)
      b.box(x,.215,.58,.161,.02,.178,tire,.006)
      b.box(x,.359,.688,.121,.069,.107,tire,.005)
      b.profile([[.506,1.106],[.655,1.106],[.655,1.303],[.621,1.303],
        [.621,1.143],[.537,1.143],[.537,1.204],[.506,1.204]],x,.102,iron,steel)
      b.box(x,1.201,.521,.11,.024,.043,orange,.005)
      for(const y of [.448,1.075,1.375])bolt(b,x,y,.638,-1,.016)
    }
    stave(b,0,.502,.72,1.061,.196,.064,bark)
    stave(b,0,.719,.72,1.061,.19,.064,oak)
  },
  Crossbar:(b:Kit)=>{
    stave(b,0,0,0,1.243,.186,.064,pine)
    for(const s of sides){
      b.box(.595*s,0,0,.065,.2,.076,tire,.005)
      b.box(.596*s,0,0,.044,.204,.078,orange,.005)
      const x=.238*s
      b.box(x,0,-.036,.201,.065,.009,iron,.004)
      b.pipe(.015,steel,[x-.076,0,-.04],[x-.076,0,-.113],[x+.076,0,-.113],[x+.076,0,-.04])
      b.rod([x-.062,0,-.113],[x+.062,0,-.113],.019,tire)
      for(const e of sides)bolt(b,x+.089*e,0,-.04,-1,.007)
      b.box(0,0,s*.033,.185,.123,.005,tire,.002)
      for(let i=-1;i<=1;i++){
        const a=i*.051
        b.face([[a-.029,-.045],[a-.004,-.045],[a+.029,.045],[a+.004,.045]],s*.037,.004,brass)
      }
    }
  },
} satisfies Record<string,Build>

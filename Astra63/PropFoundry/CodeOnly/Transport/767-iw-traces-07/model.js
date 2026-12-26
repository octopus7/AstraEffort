import * as THREE from 'three';

export const view=[1,.43,.64];

export function createProp(){
  const root=new THREE.Group();
  root.name='Burnt remains of a town carriage';
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1);
  const {sin,cos,PI}=Math,TAU=PI*2;
  let seed=713805;
  const random=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
  const range=(a,b)=>a+(b-a)*random();
  const pick=a=>a[Math.floor(random()*a.length)];
  const color=c=>new THREE.Color(c);
  const plus=(a,b,s)=>a.clone().addScaledVector(b,s);
  const batches=[];
  function batch(name,roughness,metalness=0,wood=false,double=false){
    const b={name,roughness,metalness,wood,double,p:[],uv:[],c:[]};
    batches.push(b);
    return b;
  }
  const char=batch('Fire checked oak',.96,0,true);
  const paint=batch('Scorched oxblood coach enamel',.73,0,true);
  const steel=batch('Blued axle and flaked iron tyres',.57,.56);
  const brass=batch('Smoke dulled brass trim',.47,.66);
  const hide=batch('Blistered leather and canopy cloth',.88,0,true,true);
  const ash=batch('White ash and carbonized splinters',.99);
  const glass=batch('Clouded amber coach lamp glass',.32,.11);
  const black=0x302928,grey=0x595251,coal=0x443738,iron=0x42474b,metal=0x626466;
  const red=0x963a28,deep=0x6b2c21,gold=0xbb8747,brassDark=0x8b5c32;
  const timber=()=>pick([0x634738,0x8d542f,0x674536,0x694435,0x4a3631]);
  const smoke=()=>pick([0x3a3030,0x524b48,0x353034,0x3e3331,0x655956]);
  const vertex=(p,c,u=0,w=0)=>({p,c,u,w});
  function tri(b,a,d,e){
    const n=d.p.clone().sub(a.p).cross(e.p.clone().sub(a.p));
    if(n.lengthSq()<1e-14)return;
    const end=Math.abs((d.u-a.u)*(e.w-a.w)-(d.w-a.w)*(e.u-a.u))<1e-10;
    const x=Math.abs(n.x),y=Math.abs(n.y),z=Math.abs(n.z);
    for(const s of [a,d,e]){
      b.p.push(...s.p.toArray());
      if(end)b.uv.push((x>Math.max(y,z)?s.p.z:s.p.x)/.97,(y>=Math.max(x,z)?s.p.z:s.p.y)/.39);
      else b.uv.push(s.u,s.w);
      b.c.push(...s.c.toArray());
    }
  }
  function quad(b,a,d,e,f){
    tri(b,a,d,e);tri(b,a,e,f);
  }
  function close(b,list,reverse=false){
    const s=reverse?list.slice().reverse():list;
    for(let j=2;j<s.length;j++)tri(b,s[0],s[j-1],s[j]);
  }
  function bridge(b,a,d){
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length;
      quad(b,a[i],a[j],d[j],d[i]);
    }
  }
  function axes(a,d,first){
    const n=d.clone().sub(a),length=n.length();
    n.normalize();
    const u=first?first.clone().addScaledVector(n,-n.dot(first)).normalize():
      (Math.abs(n.y)>.89?Z:Y).clone().cross(n).normalize();
    return [n,u,n.clone().cross(u),length];
  }

  // Tapered, chamfered timbers. Displace individual fibres at a torn end.
  function beam(b,a,d,width,depth,base,tip=base,fracture=0,first=null,taper=1){
    const [n,u,w,len]=axes(a,d,first);
    const W=width/2,H=depth/2,r=Math.min(W,H)*.32;
    const contour=[[-W+r,-H],[W-r,-H],[W,-H+r],[W,H-r],[W-r,H],[-W+r,H],[-W,H-r],[-W,-H+r]];
    const ofs=random(),off=random();
    function ring(t,k,c,broken){
      return contour.map(([x,y],i)=>{
        const split=broken?fracture*range(-.44,.67):0;
        const p=plus(plus(plus(a,n,len*t+split),u,x*k),w,y*k);
        const tint=color(c).multiplyScalar(b.wood?range(.83,1.16):1);
        return vertex(p,tint,ofs+(t*len+split)/.97,off+(x+y)/.39);
      });
    }
    const start=ring(0,1,base,false),end=ring(1,taper,tip,true);
    if(fracture){
      const t=Math.max(.27,1-fracture*1.57/len);
      const shoulder=ring(t,(1+taper)*.5,smoke(),false);
      bridge(b,start,shoulder);bridge(b,shoulder,end);
      // Long pointed carbon splinters, rooted inside the broken cross-section.
      for(let i=0;i<3;i++){
        const x=range(-W,W)*.77,y=range(-H,H)*.77;
        const p=plus(plus(plus(d,n,-fracture*.52),u,x),w,y);
        const f=vertex(plus(plus(d,n,fracture*range(.4,1.26)),u,x*.78),color(pick([0x945b38,0xaaa399,0x514340])),1,.5);
        const o=vertex(plus(p,u,-W*.25),color(black),0,0);
        const m=vertex(plus(p,u,W*.27),color(coal),0,1);
        const h=vertex(plus(p,w,H*.43),color(grey),.1,.5);
        tri(char,o,m,f);tri(char,m,h,f);tri(char,h,o,f);
      }
    }else bridge(b,start,end);
    close(b,start,true);close(b,end);
  }
  function rod(b,a,d,r,shade,r2=r,N=10){
    const [axis,u,w,len]=axes(a,d);
    const circle=(p,k,t)=>Array.from({length:N},(_,i)=>{
      const angle=TAU*i/N;
      return vertex(plus(plus(p,u,k*cos(angle)),w,k*sin(angle)),color(shade),t,i/N);
    });
    const start=circle(a,r,0),end=circle(d,r2,len);
    bridge(b,start,end);close(b,start,true);close(b,end);
  }
  function rivet(a,axis,r,c=gold,b=brass){
    rod(b,a,plus(a,axis,r*.52),r,c,r*.76,7);
  }

  // Each wheel has a turned hub, a shrunk iron tyre and individual felloes.
  // The near front one has lost the bottom of its rim and folded inwards.
  const hubPoints=[];
  for(const back of [true,false])for(const sign of [-1,1]){
    const broken=!back&&sign===1;
    const angle=broken?.378:0;
    const axle=V(cos(angle),sin(angle),0),upright=V(-sin(angle),cos(angle),0);
    const R=back?.65:.488;
    const limit=broken?2.394:PI;
    const center=V(sign*(broken?.858:.844),broken?-R*cos(limit)*cos(angle)+.044*sin(angle):R,back?-1.008:.926);
    hubPoints.push(center);
    const coord=(t,r,x=0)=>plus(plus(plus(center,axle,x),upright,r*cos(t)),Z,r*sin(t));
    const out=axle.clone().multiplyScalar(sign);
    const pieces=back?14:12;
    function rim(b,start,finish,ro,ri,w,shade,count,scorch){
      const round=Math.min(.0085,(ro-ri)*.3);
      const profile=[[-w,ri+round],[-w,ro-round],[-w+round,ro],[w-round,ro],
        [w,ro-round],[w,ri+round],[w-round,ri],[-w+round,ri]];
      let prev;
      for(let k=0;k<=count;k++){
        const t=start+(finish-start)*k/count;
        const tone=color(shade).lerp(color(0x29262a),scorch*Math.max(0,cos(t+.21)));
        const section=profile.map(([x,r])=>vertex(coord(t,r,x),tone,t*R*.97,(x+r)*3.2));
        if(prev)for(let j=0;j<8;j++){
          const h=(j+1)%8;
          quad(b,prev[j],section[j],section[h],prev[h]);
        }
        if(limit!==PI&&k===0)close(b,section);
        if(limit!==PI&&k===count)close(b,section,true);
        prev=section;
      }
    }
    rim(steel,-limit,limit,R,R-.024,.045,0x514b45,back?56:44,.4);
    rim(steel,-limit,limit,R-.014,R-.023,.047,0x80664e,back?56:44,.66);
    for(let i=0;i<pieces;i++){
      const a=-PI+TAU*i/pieces,t=a+PI/pieces;
      if(Math.abs(t)>limit)continue;
      const lost=(broken&&i===5)||(back&&sign===1&&i===8);
      if(!lost){
        const left=Math.max(-limit,a+.003),right=Math.min(limit,a+TAU/pieces-.003);
        rim(char,left,right,R-.023,R-.094,.039,pick([0x975234,0x824328,0x6d3c29]),4,.98);
        rivet(coord(t,R-.057,sign*.039),out,.012,0x907348,steel);
      }
      const snapped=lost||(broken&&[4,7].includes(i))||(back&&sign===1&&i===6);
      const end=snapped?R*range(.41,.67):R-.08;
      beam(char,coord(t,.077,sign*.02),coord(t,end),.052,.068,
        pick([0x74442d,0x88422c,0x86472b]),cos(t)>.31?smoke():timber(),snapped?.059:0,axle,.62);
      if(snapped&&!lost)beam(char,coord(t,R-.085),coord(t,R-.16),.039,.04,black,grey,.044,axle);
    }
    const at=x=>plus(center,out,x);
    rod(char,at(-.126),at(.127),.116,0x6d3928,.105,16);
    for(const position of [-.083,.064,.118])
      rod(steel,at(position-.016),at(position+.014),.12,iron,.119,14);
    rod(brass,at(.129),at(.153),.091,brassDark,.079,14);
    rod(steel,at(.153),at(.18),.054,metal,.047,6);
    rivet(at(.18),out,.028,0x96744a);
  }

  for(let i=0;i<4;i+=2){
    const a=hubPoints[i],d=hubPoints[i+1];
    rod(steel,a,d,.057,iron,.057,10);
    const point=t=>a.clone().lerp(d,t);
    for(const k of [.17,.81]){
      rod(steel,point(k-.036),point(k+.036),.088,metal,.09,10);
      const p=point(k);
      // Laminated spring leaves are progressively shorter towards the axle.
      for(let layer=0;layer<3;layer++){
        const extent=.473-.087*layer;
        const pt=t=>p.clone().add(V(0,.078-.022*layer+.129*t*t,t*extent));
        for(let j=0;j<6;j++)beam(steel,pt(j/3-1),pt((j+1)/3-1),.063,.022,layer===0?metal:iron);
      }
      for(const dir of [-1,1]){
        const q=plus(p,Z,.473*dir);
        rod(steel,plus(q,Y,.194),plus(q,Y,.29),.033,iron);
        rivet(plus(plus(q,Y,.208),X,.032),X,.027,brassDark);
      }
    }
  }

  // After the axle failed the body settled forward and to the right.
  const P=(x,y,z)=>V(x,.82-.104*z-.045*x+y,z);
  const frame=(b,a,d,w,h,c,tip=c,k=0,axis=null,t=1)=>beam(b,P(...a),P(...d),w,h,c,tip,k,axis,t);
  for(const s of [-1,1]){
    const x=s*.503;
    frame(char,[x,-.072,-1.559],[x,-.072,1.306],.136,.145,timber(),coal);
    frame(steel,[x+.062*s,-.128,-1.554],[x+.062*s,-.128,1.237],.035,.057,iron);
    const dir=V(s,0,0);
    for(const z of [-1.445,-.63,.212,.438,1.14])rivet(P(x+s*.083,-.129,z),dir,.018,metal,steel);
    // The hanging step is twisted down on the near side.
    for(const z of [-.511,-.091]){
      frame(steel,[x,-.071,z],[.783*s,-.367,z+.031*s],.046,.047,iron);
    }
    frame(char,[.8*s,-.38,-.645],[.8*s,-.38,.072],.264,.053,coal,smoke(),s===1?.071:0);
    frame(steel,[.931*s,-.36,-.644],[.931*s,-.36,.045],.018,.03,metal);
  }
  for(const z of [-1.504,-.305,.668,1.188])
    frame(char,[-.68,-.064,z],[.68,-.064,z],.15,.115,timber());
  for(let j=0;j<10;j++){
    const x=(j-4.5)*.129;
    const broken=[0,4,5,7,8].includes(j);
    frame(char,[x,.021,-1.564],[x,.021,broken?range(-.144,1.07):1.29],.125,.067,timber(),smoke(),broken?.112:0);
    if(broken)frame(char,[x,.021,1.286],[x,.021,1.17],.125,.064,grey,black,.068);
  }
  // Broken shafts, iron trace eyes and the pivoting singletree.
  for(const s of [-1,1]){
    const a=P(s*.404,-.126,.863);
    const end=V(s*.402,s===1?.138:.321,s===1?2.318:1.861);
    beam(char,a,end,.092,.106,timber(),smoke(),.127,X,.6);
    for(const k of [.175,.31,.69]){
      const p=a.clone().lerp(end,k),d=a.clone().lerp(end,k+.039);
      beam(steel,p,d,.094-.018*k,.113-.022*k,metal,iron,0,X);
      rivet(plus(p,Y,.05),Y,.019,brassDark);
    }
  }
  frame(steel,[-.538,-.079,1.262],[.538,-.079,1.262],.062,.079,iron);
  frame(char,[-.492,.038,1.354],[.487,.038,1.354],.061,.065,timber(),black,.055);
  rod(steel,P(0,-.102,1.28),P(0,.108,1.347),.034,metal);
  rivet(P(0,.107,1.347),Y,.033);

  // Rear passenger shell, burned down to its pillars and window framing.
  for(let j=0;j<8;j++){
    const x=(j-3.5)*.162;
    const high=j===0||j===7?1.333:range(.648,1.185);
    frame(paint,[x,.04,-1.529],[x*.97,high,-1.622],.156,.058,deep,smoke(),.108,X);
  }
  for(const h of [.134,.513]){
    frame(paint,[-.666,h,-1.593],[.666,h,-1.593],.069,.076,deep,coal);
    frame(brass,[-.622,h+.018,-1.631],[.629,h+.018,-1.631],.009,.012,brassDark);
  }
  for(const s of [-1,1]){
    const x=.632*s;
    const out=V(s,0,0);
    // Lower side panels with raised mouldings and traces of carriage lining.
    for(const [lo,hi] of [[-1.554,-.747],[.031,.451]]){
      const remaining=s===1&&lo>0;
      for(let k=0;k<4;k++){
        const y=.138+k*.141;
        const stop=remaining&&k>1?range(.163,.34):hi;
        frame(paint,[x,y,lo],[x,y,stop],.069,.144,k===0?deep:red,
          remaining||k===3?coal:deep,remaining&&k>1?.073:0);
      }
      for(const y of [.089,.526]){
        if(remaining&&y>.4)continue;
        frame(paint,[x+s*.043,y,lo],[x+s*.043,y,hi],.048,.063,deep,red);
        frame(brass,[x+s*.068,y+.007,lo+.046],[x+s*.068,y+.007,hi-.033],.006,.012,gold,brassDark);
      }
      for(const z of [lo+.037,hi-.037]){
        frame(paint,[x+s*.044,.098,z],[x+s*.044,.537,z],.049,.055,deep,coal,0,X);
        for(const h of [.134,.481])rivet(P(x+s*.069,h,z),out,.016);
      }
    }
    const raised=s===-1?1.474:1.284;
    frame(char,[x,.395,-1.519],[s*.634,raised,-1.634],.098,.096,deep,black,.079,X);
    frame(char,[x,.514,-.757],[s*.642,s===-1?1.39:1.051,-.739],.077,.076,coal,grey,.123,X);
    frame(char,[x,.356,.037],[s*.629,s===-1?1.162:.704,.063],.076,.081,deep,grey,.136,X);
    frame(char,[x,.61,-1.534],[x,.61,-.692],.093,.061,smoke(),grey,.047);
    if(s<0){
      frame(char,[x,1.461,-1.666],[x,1.382,-.287],.104,.089,black,grey,.153);
      frame(steel,[x,1.406,-1.481],[x,1.336,-.476],.028,.022,iron);
    }else{
      frame(char,[x,1.245,-1.651],[.57,1.123,-1.11],.096,.089,coal,grey,.159);
    }
  }
  // A hanging door. Its outer stile has fallen away from the upper hinge.
  function door(x,y,z){
    const t=(z+.746)/.765;
    const side=x>0?1:-1;
    return P(x+side*(.046+t*(x>0?.203:.018)),y-(x>0?.194*t:0),z);
  }
  for(const s of [-1,1]){
    const x=.624*s;
    const D=(z,y,offset=0)=>door(x+s*offset,y,z);
    for(let j=0;j<4;j++){
      const z=-.657+j*.181;
      const burnt=j===2&&s===1;
      beam(paint,D(z,.072),D(z,burnt?.382:.564),.177,.047,j===0?deep:red,
        burnt?black:deep,burnt?.115:0,Z);
    }
    for(const z of [-.715,-.033]){
      const top=s>0? (z<-.5?.87:.711):.96;
      beam(paint,D(z,.039,.023),D(z,top,.023),.067,.063,deep,coal,.094,X);
      if(z<-.5)for(const h of [.114,.482]){
        beam(steel,D(-.779,h,.036),D(-.62,h,.036),.048,.05,iron);
        rivet(D(-.71,h,.061),V(s,0,0),.019);
      }
    }
    for(const y of [.064,.546]){
      beam(paint,D(-.739,y,.023),D(.005,y,.023),.06,.067,deep,red);
      beam(brass,D(-.678,y,.055),D(-.066,y,.055),.009,.011,brassDark,gold);
    }
    beam(paint,D(-.692,.234,.031),D(-.039,.234,.031),.027,.238,red,deep);
    for(const y of [.122,.35])
      beam(brass,D(-.637,y,.051),D(-.094,y,.051),.008,.011,gold,brassDark);
    for(const z of [-.637,-.094])
      beam(brass,D(z,.122,.051),D(z,.35,.051),.008,.011,gold,brassDark,0,X);
    rod(brass,D(-.115,.456,.021),D(-.115,.456,.109),.026,gold,.032);
    rod(brass,D(-.115,.456,.109),D(-.217,.456,.109),.023,gold,.013);
  }

  // Tilted bows with shreds of the canopy caught on the charred roof rail.
  const bows=[
    [-1.63,1.472,1.258],[-1.326,1.467,1.164],[-1.002,1.412,.991],[-.712,1.395,.815]
  ];
  function roof(i,t){
    const [z,a,d]=bows[i];
    return P(t*1.303-.652,a*(1-t)+d*t+.104*sin(t*PI),z+.047*sin(t*PI));
  }
  for(let i=0;i<bows.length;i++){
    const n=i<2?8:i===2?6:3;
    for(let j=0;j<n;j++)
      beam(steel,roof(i,j/8),roof(i,(j+1)/8),.043,.041,i<2?iron:metal);
  }
  for(let j=0;j<13;j++){
    const t=j/13;
    const count=j>8?1:j>4?2:3;
    const last=range(-.061,.162);
    for(let i=0;i<count;i++){
      const corner=(k,side)=>{
        const p=roof(k,t+side/13);p.y+=.018;
        if(k===count){p.z+=last+range(-.081,.102);p.y-=range(.035,.167);}
        return vertex(p,color(k===count?smoke():0x453c3a),t+side/13,k*.4);
      };
      quad(hide,corner(i,0),corner(i+1,0),corner(i+1,1),corner(i,1));
    }
  }

  // Rear bench and the high driver's perch, open to show the burned boards.
  for(const z of [-1.281,.586]){
    for(const s of [-1,1]){
      frame(char,[s*.492,.042,z],[s*.492,.462,z],.086,.079,timber(),black);
      frame(char,[s*.492,.071,z+.268],[s*.492,.391,z],.059,.057,coal);
    }
    for(const delta of [-.135,0,.136])
      frame(char,[-.581,.436,z+delta],[.59,.436,z+delta],.138,.071,timber(),grey,delta>0?.082:0);
    frame(hide,[-.588,.493,z],[.569,.493,z],.391,.101,0x5b3629,black,.041);
    for(const s of [-1,1]){
      frame(steel,[s*.553,.459,z+.147],[s*.553,.654,z+.081],.038,.035,iron);
      frame(steel,[s*.553,.659,z+.089],[s*.553,.668,z-.183],.043,.048,metal);
    }
  }
  for(let i=0;i<7;i++){
    const x=(i-3)*.169;
    const h=[.897,.817,.86,.731,.569,.668,.798][i];
    frame(paint,[x,.447,.422],[x,h,.34],.16,.065,deep,smoke(),.075,X);
  }
  frame(char,[-.602,.61,.348],[.592,.61,.348],.057,.074,coal,smoke());
  frame(paint,[-.601,.125,1.244],[.611,.125,1.244],.061,.177,red,deep);
  frame(brass,[-.542,.132,1.278],[.565,.132,1.278],.011,.014,gold);
  // The rim of the splash board has broken away on one side.
  for(let j=0;j<8;j++){
    const x=(j-3.5)*.14,h=.29+.175*cos((j-1.45)*.58);
    frame(char,[x,.178,1.234],[x,h+.095,1.301],.136,.047,coal,grey,.071,X);
  }
  for(const s of [-1,1]){
    const base=P(s*.682,.534,.572);
    beam(steel,P(s*.51,.436,.577),base,.037,.039,metal);
    const axis=V(s*(s===1?.115:.39),1,.056).normalize();
    const at=h=>plus(base,axis,h);
    rod(brass,at(-.011),at(.047),.053,brassDark,.092,8);
    if(s===1)rod(glass,at(.047),at(.198),.073,0xa46b32,.083,8);
    rod(brass,at(.194),at(.226),.114,s===1?gold:brassDark,.07,8);
    rod(steel,at(.226),at(.261),.064,iron,.046,8);
    rivet(at(.262),axis,.028);
    for(let j=0;j<4;j++){
      const t=j*PI/2;
      const dir=V(cos(t),0,sin(t));
      rod(steel,plus(at(.045),dir,.072),plus(at(.201),dir,.086),.008,metal,.009,5);
    }
  }

  // Carbonised timbers that dropped through the seats onto the chassis.
  const debris=[
    [[-.574,.723,-1.41],[.58,.136,-.308]],[[.525,.548,-1.137],[-.51,.152,-.035]],
    [[-.604,1.318,-.688],[.45,.422,-1.273]],[[.079,.094,1.14],[.566,.432,.147]],
    [[.37,.124,-.65],[-.53,.526,.04]]
  ];
  for(const [a,d] of debris)frame(char,a,d,.067,.046,black,smoke(),.135);
  for(let i=0;i<29;i++){
    const x=range(-.559,.554),z=range(-1.36,1.244);
    frame(ash,[x,.062,z],[x+range(-.079,.076),.078,z+range(.073,.244)],.035,.023,
      pick([0x89837c,0x6d6155,0x393537]),grey);
  }

  // Fire climbed from the footwell to the canopy. A fractured crust forms
  // above the scorch line, with paler ash on the upward-facing surfaces.
  const embers=batch('Cooling amber cinders',.84);
  const saturate=x=>Math.max(0,Math.min(1,x));
  for(const part of [char,paint,hide]){
    for(let i=0;i<part.p.length;i+=9){
      const A=V().fromArray(part.p,i),B=V().fromArray(part.p,i+3),C=V().fromArray(part.p,i+6);
      const n=B.clone().sub(A).cross(C.clone().sub(A));
      const area=n.length()*.5;
      n.normalize();
      let strength=0;
      for(let j=0;j<3;j++){
        const p=[A,B,C][j];
        const {x,y,z}=p;
        const wave=sin(z*8+x*3)+.63*cos(y*17-z*6)+.46*sin(z*19-y*11-x*7);
        const fire=saturate((y-.75)*1.61+.21*wave+.14*cos(z*5)+(part===paint?-.11:0));
        strength+=fire/3;
        const tone=color().fromArray(part.c,i+j*3);
        const powder=saturate(.52*wave+.42*n.y-.31);
        const crust=color(0x201e21).lerp(color(0xb1a89a),powder*.53);
        tone.lerp(crust,fire*.91);
        tone.toArray(part.c,i+j*3);
      }
      if(strength<.59||area<.003||random()>.346)continue;
      // Traces of the last embers follow checks in the wood grain.
      const center=A.clone().add(B).add(C).multiplyScalar(1/3).addScaledVector(n,.0017);
      let line=B.clone().sub(A);
      if(line.length()<C.distanceTo(B))line=C.clone().sub(B);
      const length=line.length();
      line.normalize();
      const across=n.clone().cross(line);
      const count=Math.min(5,Math.ceil(length/.148));
      const hot=random()>.35;
      for(let j=0;j<count;j++){
        const q=plus(plus(center,line,range(-.17,.17)*length),across,range(-.11,.11)*area/length);
        const a=plus(q,line,-range(.011,.036)),d=plus(q,line,range(.009,.028));
        const w=range(.002,.006);
        const c=hot?color(pick([0xf56b20,0xb13912,0xff9b31])):color(0xaaa297);
        const edge=hot?color(0x842913):color(0x685f5c);
        quad(hot?embers:ash,vertex(a,edge,0,.5),vertex(plus(q,across,-w),c,.5,0),
          vertex(d,edge,1,.5),vertex(plus(q,across,w),c,.5,1));
      }
    }
  }
  function charTexture(){
    const canvas=document.createElement('canvas');
    canvas.width=768;canvas.height=384;
    const ctx=canvas.getContext('2d');
    const pix=ctx.createImageData(768,384);
    for(let y=0;y<384;y++)for(let x=0;x<768;x++){
      const a=x*TAU/768,b=y*TAU/384;
      const fibers=sin(b*26+sin(a*3+b*2))+.62*sin(b*51+cos(a));
      const burn=sin(2*a+sin(b))+cos(3*b+cos(2*a))+.45*cos(a*11-b*6);
      const shade=222+13*fibers+14*burn+range(-13,13);
      const i=(y*768+x)*4;
      pix.data[i]=shade;
      pix.data[i+1]=shade-3;
      pix.data[i+2]=shade-6;
      pix.data[i+3]=255;
    }
    ctx.putImageData(pix,0,0);
    for(let i=0;i<1230;i++){
      const x=range(-20,768),y=range(-4,384),l=range(4,92);
      ctx.strokeStyle=random()<.5?'rgba(33,18,15,.36)':'rgba(255,233,202,.42)';
      ctx.lineWidth=range(.38,2);
      ctx.beginPath();ctx.moveTo(x,y);
      ctx.lineTo(x+l*.48,y+range(-2,2));ctx.lineTo(x+l,y+range(-2,2));ctx.stroke();
    }
    for(let i=0;i<156;i++){
      const x=random()*768,y=random()*384;
      const l=range(28,144);
      ctx.beginPath();ctx.moveTo(x,y);
      ctx.lineTo(x+l*.54,y+1);ctx.lineTo(x+l,y-1);
      ctx.moveTo(x+l*.53,y+1);ctx.lineTo(x+l*.55,y+range(4,21));
      ctx.lineTo(x+l*.65,y+range(15,25));
      ctx.strokeStyle='rgba(25,19,17,.73)';
      ctx.lineWidth=range(1.3,3.2);ctx.stroke();
    }
    for(let i=0;i<360;i++){
      const x=range(-20,768),y=range(-16,384),w=range(11,36),h=range(4,14);
      ctx.beginPath();
      ctx.moveTo(x,y);ctx.lineTo(x+w*.7,y+1);ctx.lineTo(x+w,y+h*.37);
      ctx.lineTo(x+w*.9,y+h);ctx.lineTo(x+.12*w,y+h*.95);ctx.closePath();
      ctx.fillStyle=random()>.5?'rgba(39,32,30,.21)':'rgba(251,245,228,.14)';ctx.fill();
      ctx.strokeStyle='rgba(18,16,17,.38)';ctx.lineWidth=range(1,2.5);ctx.stroke();
    }
    const texture=new THREE.CanvasTexture(canvas);
    texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
    texture.name='Scorched grain and fractured paint';
    texture.colorSpace=THREE.SRGBColorSpace;
    return texture;
  }
  const map=typeof document==='undefined'?null:charTexture();
  for(const b of batches){
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));
    geo.computeVertexNormals();
    const material=new THREE.MeshStandardMaterial({name:b.name,map:b.wood?map:null,vertexColors:true,
      roughness:b.roughness,metalness:b.metalness,side:b.double?THREE.DoubleSide:THREE.FrontSide});
    if(b===embers)material.emissive.setHex(0x973006);
    const mesh=new THREE.Mesh(geo,material);
    mesh.name=b.name;
    root.add(mesh);
  }
  const bounds=new THREE.Box3().setFromObject(root,true);
  const center=bounds.getCenter(V());
  for(const m of root.children)m.geometry.translate(-center.x,-bounds.min.y,-center.z);
  return root;
}

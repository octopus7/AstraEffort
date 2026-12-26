import * as THREE from 'three';

// 부서진 방패. Upright round shield resting on the surviving lower iron rim.
// Local X/Y are measured from the boss. +Z is the painted side.
export const view=[.415,.283,1];
const {PI,sin,cos,abs,pow,sqrt,min,max}=Math, tau=2*PI;
const V=(x,y,z)=>new THREE.Vector3(x,y+.464,z);
const lerp=(a,b,t)=>a+(b-a)*t;
const tone=(col,k=1)=>new THREE.Color(col).multiplyScalar(k);

export function createProp(){
  const group=new THREE.Group();group.name='부서진 방패';
  const batches=[];
  function batch(name,roughness,metalness=0){
    const b={name,roughness,metalness,xyz:[],rgb:[],uv:[],idx:[]};batches.push(b);return b;
  }
  const boards=batch('Split ash planks and exposed end grain',.87);
  const paint=batch('Chipped blue-green paint and ochre white stripe',.82);
  const metal=batch('Forged blue steel with polished wear',.51,.62);
  const brass=batch('Old brass washers and rivets',.49,.61);
  const hide=batch('Oiled chestnut leather',.81);
  function patch(b,w,h,fn,col){
    const n=b.xyz.length/3;
    for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
      const u=i/w,v=j/h,p=fn(u,v);
      const c=typeof col==='function'?col(u,v,p):tone(col);
      b.xyz.push(p.x,p.y,p.z);b.rgb.push(c.r,c.g,c.b);b.uv.push(u,v);
      if(i*j){
        const q=n+j*(w+1)+i;b.idx.push(q-w-2,q-w-1,q,q-w-2,q,q-1);
      }
    }
  }
  let seed=471;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  const dome=(x,y)=>.025-.25*(x*x+y*y);
  const z=(x,y,side)=>dome(x,y)+side*.022;
  const panel=(x,y,side=1,d=0)=>V(x,y,z(x,y,side)+side*d);
  const radial=(a,r,side=1,d=0)=>panel(r*cos(a),r*sin(a),side,d);
  const faces=['#2d6565','#357877','#306769','#397777','#2c696b','#286168','#367073','#32676d','#2f7174','#397976','#296562'];
  const bounds=[-.44,-.37,-.286,-.2,-.117,-.035,.046,.132,.217,.301,.378,.44];
  // Each board broke along its own grain. End heights include thin projecting splinters.
  const tops={
    6:[.426,.41,.29,.37,.33,.346,.29,.258,.336,.264,.256],
    7:[.241,.211,.247,.153,.194,.173,.139,.178,.147,.139,.094],
    8:[.083,.136,.067,.081,.043,.016,.075,.05,.106,.076,.078],
    9:[.076,.069,.095,.064,.13,.102,.159,.128,.175,.129,.145],
    10:[.14,.19,.124,.115,.094,.129,.074,.093,.066,.023,.018]
  };
  const bottoms={
    2:[-.298,-.23,-.249,-.18,-.252,-.275,-.251,-.29,-.26,-.311,-.285],
    3:[-.28,-.25,-.301,-.223,-.304,-.324,-.375,-.32,-.394,-.379,-.411]
  };
  const data=[];
  for(let i=0;i<11;i++){
    const lo=bounds[i]+.0017,hi=bounds[i+1]-.0017;
    function limits(u){
      const x=lerp(lo,hi,u),y=sqrt(max(0,.44**2-x*x)),q=min(9,Math.floor(10*u)),t=10*u-q;
      return [bottoms[i]?max(-y,lerp(bottoms[i][q],bottoms[i][q+1],t)):-y,
        tops[i]?min(y,lerp(tops[i][q],tops[i][q+1],t)):y];
    }
    const facePt=(u,v,side,inside)=>{
      const x=lerp(lo,hi,u)+(.5-u)*.005*inside;
      const [bottom,top]=limits(u);
      const y=lerp(bottom,top,v)+(.5-v)*.009*inside;
      return panel(x,y,side,inside?0:-.0043);
    };
    data.push({lo,hi,limits});
    for(const side of [1,-1]){
      const front=side===1;
      patch(front?paint:boards,10,11,(u,v)=>facePt(u,v,side,1),(u,v,p)=>{
        const gain=.96+.08*sin(24*u+.68*sin(v*9+i))+.055*sin(5*u+7*v+i)+.029*cos(3*i+22*v);
        return tone(front?faces[i]:'#99603b',gain*(.83+.28*v));
      });
      for(const e of [0,1]){
        const broken=e?tops[i]:bottoms[i];
        patch(boards,10,1,(u,v)=>facePt(u,e,side,v),(u,v)=>tone(broken?'#da9755':'#ac6935',.88+.27*cos(u*31)+v*.12));
        patch(boards,1,8,(u,v)=>facePt(e,v,side,u),(u,v)=>tone('#ad6b34',.8+.27*u+.11*sin(14*v)));
      }
    }
    for(const e of [0,1]){
      patch(boards,10,1,(u,v)=>facePt(u,e,v*2-1,0),(u,v)=>tone('#b97743',.7+.2*sin(63*u+i)+.21*v));
      patch(boards,1,8,(u,v)=>facePt(e,v,u*2-1,0),'#74401f');
    }
    // Dry-brushed remnants of a pale diagonal band above and below the boss.
    for(const [off,w] of [[-.089,.012],[0,.121],[.089,.012]]){
      const stripe=(u,v)=>{
        const x=lerp(lo+.0026,hi-.0026,u);
        const [bottom,top]=limits(u);
        const edge=.002*sin(99*x+i)+.0015*cos(121*x-i);
        const y=max(bottom+.005,min(top-.005,-x*.538+off+(v-.5)*w+edge));
        return panel(x,y,1,.0008);
      };
      patch(paint,10,w>.02?4:1,stripe,(u,v,p)=>tone('#e7d5a4',.84+.08*sin(14*u+3*v)+.063*cos(i*34)+.041*sin(7*i+u)));
    }
    for(const side of [1,-1]){
      for(let k=0;k<13;k++){
        const u=.065+.87*random(),x=lerp(lo,hi,u);
        const [bottom,top]=limits(u);
        const y0=lerp(bottom+.017,top-.018,random()*.84),length=min(top-y0-.013,.047+.14*random());
        const w=.0008+.0024*random();
        if(length<.012)continue;
        const under=abs(y0+length*.5+.538*x)<.063;
        const shade=side<0?(k%2?'#b67740':'#6e432c'):(k%5===0?'#cb8a4c':under?'#ac9f75':(k%2?'#255859':'#4c8381'));
        patch(side>0?paint:boards,1,6,(a,b)=>{
          const X=x+.0016*sin(8*b+i)+w*(a-.5)*sin(PI*b);
          return panel(X,y0+length*b,side,.00155);
        },shade);
      }
    }
  }
  // Exposed split fibres run into the surviving paint.
  for(const [set,sign] of [[tops,1],[bottoms,-1]]){
    for(const str of Object.keys(set)){
      const i=Number(str),{lo,hi,limits}=data[i];
      for(const k of [1,3,5,7,9]){
        const t=k/10,x=lerp(lo,hi,t),y=limits(t)[sign===1?1:0];
        const length=.034+random()*.096;
        for(const side of [1,-1]){
          patch(boards,2,5,(u,v)=>{
            const X=x+.002*sin(i+9*v)+(.01+.003*cos(i))*(u-.5)*(1-v);
            return panel(X,y-sign*(.003+v*length),side,.0019+(1-v)*.003*sin(u*PI));
          },(u,v)=>tone(u===.5?'#ebba71':'#a26638',.91+.16*v));
        }
      }
    }
  }
  function tear(x,y,s,dx,dy,w){
    const tip=panel(x+dx,y+dy,1,.012);
    const a=panel(x-w,y,1,-.006),b=panel(x+w,y,1,-.01),c=panel(x,y+s*.023,-1,-.018);
    for(const [A,B,col] of [[a,b,'#e5ae61'],[b,c,'#b07941'],[c,a,'#c88946']]){
      patch(boards,1,1,(u,v)=>v?tip:u?A:B,col);
    }
  }
  tear(.067,.30,1,.004,.109,.007);
  tear(.151,.169,1,.015,.109,.008);
  tear(.244,.064,1,-.013,.126,.008);
  tear(.314,.061,1,-.012,.062,.006);
  tear(.363,.119,1,.021,.092,.006);
  tear(-.233,-.218,-1,-.012,-.113,.008);
  tear(-.181,-.269,-1,.004,-.088,.007);

  // Forged U-channel curls away from the boards at the two major breaks.
  const rimProfile=[
    [.396,.004,'#343b3c'],[.402,.014,'#95978b'],[.413,.017,'#525f63'],
    [.445,.016,'#737c78'],[.455,.013,'#a6a697'],[.464,.004,'#687578'],
    [.464,-.048,'#485557'],[.457,-.056,'#6d7774'],[.417,-.056,'#566469'],
    [.407,-.049,'#393e3e'],[.403,-.044,'#484e4b'],[.396,.004,'#3d4140']
  ];
  const lengths=[[1.465,2.52,.024,0],[2.526,3.957,0,.014],[4.395,5.496,.026,0],[5.501,6.536,0,.035]];
  function rimPt(t,part,row) {
    const [start,end,l,r]=part,[R,D]=rimProfile[row];
    const bend=l*pow(1-t,18)+r*pow(t,18);
    const I=row===11?0:row;
    let angle=lerp(start,end,t)+bend*.67*sin(I*1.82);
    if(abs(angle-1.5*PI)<.003)angle=1.5*PI;
    const dent=.011*max(0,1-abs(angle-2.8)/.099)+.007*max(0,1-abs(angle-5.24)/.072);
    const radius=R-dent+.57*bend;
    const d=D+bend+.0015*sin(18*angle);
    return radial(angle,radius,1,d);
  }
  for(const part of lengths){
    const n=38;
    for(let j=0;j<rimProfile.length-1;j++){
      patch(metal,n,1,(u,v)=>rimPt(u,part,j+v),
        (u,v)=>tone(rimProfile[j][2],.87+u*.1+.137*sin(17*u+part[0])+.067*cos(34*u+2*v)));
    }
    for(const e of [0,1]){
      const mid=rimPt(e,part,3).lerp(rimPt(e,part,7),.5);
      patch(metal,11,1,(u,v)=>v?mid:rimPt(e,part,Math.round(u*11)),'#a19e88');
    }
    patch(brass,n,2,(u,v)=>{
      const p=rimPt(u,part,2).lerp(rimPt(u,part,3),.008+.133*v);
      p.z+=.0007+.0009*sin(PI*v);return p;
    },(u,v)=>tone('#b59355',.86+.14*sin(8*u)+.13*v));
    for(let j=0;j<5;j++){
      const start=.092+.181*j;
      const width=.004+.006*random();
      patch(metal,2,4,(u,v)=>{
        const t=start+.043*v+width*(u-.5)*sin(PI*v);
        const p=rimPt(t,part,2).lerp(rimPt(t,part,3),.18+.82*v);
        p.z+=.001;return p;
      },(u,v)=>tone(u===.5?'#a7afae':'#515959',.85+.2*v));
    }
  }
  function rivet(x,y,side,offset,sz,material=brass) {
    const rows=[[1,0,'#806641'],[1,.27,'#c58c41'],[.76,.49,'#dbac5d'],[.69,.72,'#f2c67b'],[0,.93,'#d9ae65']];
    patch(material,10,4,(u,v)=>{
      const [r,d]=rows[Math.round(v*4)];
      return panel(x+sz*r*cos(tau*u),y+sz*r*sin(tau*u),side,offset+d*sz);
    },(u,v)=>tone(material===brass?rows[Math.round(v*4)][2]:'#818985',.87+.17*v));
  }
  for(const part of lengths){
    const count=5;
    for(let i=0;i<count;i++){
      const a=lerp(part[0]+.096,part[1]-.097,i/(count-1)),x=.431*cos(a),y=.431*sin(a);
      rivet(x,y,1,.014,.014);
      rivet(x,y,-1,.01,.009,metal);
    }
  }
  // Low domed boss, its top-right shoulder caved by the same blow that split the wood.
  const boss=[
    [.155,.0,'#313939'],[.158,.008,'#888f8b'],[.149,.016,'#606969'],[.123,.021,'#4f5c61'],
    [.116,.025,'#b3afa0'],[.108,.022,'#384749'],[.106,.027,'#707d81'],
    [.104,.043,'#758287'],[.094,.064,'#818e90'],[.076,.081,'#8d9999'],
    [.049,.093,'#97a5a4'],[.026,.098,'#a1aba8'],[0,.099,'#9ea7a3']
  ];
  for(const [a,b] of [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,12]]){
    patch(metal,48,b-a,(u,v)=>{
      const [r,d]=boss[a+Math.round(v*(b-a))],ang=tau*u;
      const dent=.021*Math.exp(-((ang-.81)**2)*23)*Math.exp(-((r-.082)**2)*1260);
      return radial(ang,r,1,d-dent);
    },(u,v)=>tone(boss[a+Math.round((b-a)*v)][2],.92+.085*sin(tau*u*3)+.043*cos(tau*u*11)));
  }
  for(let i=0;i<8;i++) {
    const a=tau*(i+.4)/8;rivet(.135*cos(a),.135*sin(a),1,.017,.0128);
  }
  // Long impact scratches expose bright wood, with a dark kerf and raised chips.
  function gash(x,y,dx,dy,w) {
    const length=Math.hypot(dx,dy);
    patch(boards,4,13,(u,v)=>{
      const f=pow(sin(PI*v),.67),side=w*(u-.5)*f+.002*sin(14*v);
      const X=x+dx*v-side*dy/length,Y=y+dy*v+side*dx/length;
      return panel(X,Y,1,.002+.0019*f*(u===.25?1:.02));
    },(u,v)=>tone(['#976436','#dbac64','#493025','#764020','#c78c4e'][Math.round(4*u)],.9+.11*v));
  }
  gash(-.353,.089,.229,.197,.024);gash(-.329,.073,.093,.085,.011);
  gash(.117,-.266,.181,.214,.022);gash(.214,-.207,.125,.142,.011);
  gash(.073,.297,.048,-.141,.012);gash(-.304,-.117,.107,.047,.015);
  for(let i=0;i<4;i++){
    const a=.72+.064*i;
    patch(metal,2,5,(u,v)=>{
      const ang=a+.045*(u-.5)*sin(PI*v)+.026*v;
      const j=7+Math.floor(v*3),t=v*3-Math.floor(v*3);
      const r=lerp(boss[j][0],boss[j+1][0],t);
      const dent=.021*Math.exp(-((ang-.81)**2)*23)*Math.exp(-((r-.082)**2)*1260);
      return radial(ang,r,1,lerp(boss[j][1],boss[j+1][1],t)-dent+.0027);
    },(u,v)=>tone(u===.5?'#434a47':'#e1d4ad',.79+.19*v));
  }
  // Back-side cross battens and a thick handle fixed with two leather keepers.
  for(const sign of [-1,1]){
    const y=.191*sign,x0=-.342,x1=sign>0?.112:.344;
    const path=[[0,0],[0,.019],[.11,.025],[.89,.025],[1,.019],[1,0],[0,0]];
    const point=(u,j)=>{
      const [h,d]=path[j];return panel(lerp(x0,x1,u),y+.053*(h-.5),-1,d);
    };
    for(let j=0;j<6;j++)patch(boards,16,1,(u,v)=>point(u,j+v),(u,v)=>tone('#935636',.91+.17*sin(14*u+2*v)));
    for(const u of [0,1])patch(boards,6,1,(s,t)=>t?point(u,3).lerp(point(u,0),.5):point(u,Math.round(s*6)),'#c68043');
    for(let x=x0+.029;x<x1-.01;x+=.117)rivet(x,y,-1,.023,.011,metal);
    patch(hide,10,8,(u,v)=>{
      const x=.095*(u-.5),Y=y+.097*(v-.5);
      return panel(x,Y,-1,.031+.043*cos(PI*(u-.5))**5);
    },(u,v)=>tone('#683628',.94+.13*sin(6*v)));
    for(const x of [-.037,.037])rivet(x,y,-1,.031,.009);
  }
  patch(boards,16,24,(u,v)=>{
    const r=.022+.006*cos(v*PI*6);
    return V(r*cos(tau*u),.452*(v-.5),-.051-.056*sin(PI*v)+r*sin(tau*u));
  },(u,v)=>tone('#b67442',.88+.13*cos(tau*u*5+2*v)));
  for(const side of [-1,1]){
    const radii=[.028,.025,.012,0];
    patch(boards,16,3,(u,v)=>{
      const r=radii[Math.round(v*3)];
      return V(r*cos(tau*u),side*(.226+.006*v),-.051+r*sin(tau*u));
    },(u,v)=>tone('#c6894f',.96+.11*sin(PI*v)));
  }
  for(let j=0;j<12;j++)patch(hide,16,3,(u,v)=>{
    const t=.231+.044*(j+v)+.019*sin(u*tau);
    const r=.025+.006*cos(t*PI*6)+.002*sin(PI*v);
    return V(r*cos(tau*u),.452*(t-.5),-.051-.056*sin(PI*t)+r*sin(tau*u));
  },(u,v)=>tone('#76452b',.76+.25*sin(v*PI)));
  for(const b of batches){
    const g=new THREE.BufferGeometry();
    for(const [name,ar,n] of [['position',b.xyz,3],['color',b.rgb,3],['uv',b.uv,2]])g.setAttribute(name,new THREE.Float32BufferAttribute(ar,n));
    g.setIndex(b.idx);g.computeVertexNormals();
    const mat=new THREE.MeshStandardMaterial({name:b.name,roughness:b.roughness,metalness:b.metalness,side:THREE.DoubleSide,vertexColors:true});
    const mesh=new THREE.Mesh(g,mat);mesh.name=b.name;group.add(mesh);
  }
  return group;
}

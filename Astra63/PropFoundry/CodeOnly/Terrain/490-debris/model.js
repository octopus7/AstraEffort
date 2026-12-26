import * as THREE from 'three';

// 무너진 벽돌 잔해 • 260 × 128 × 86 mm hand-pressed brick.
// Pivot at floor level under the collapse, tumble direction +Z.
export const view=[.43,.63,1];

export function createProp() {
  const root=new THREE.Group();root.name='무너진 벽돌 잔해';
  const {cos,sin,abs,PI}=Math;
  let seed=971324;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const range=(a,b)=>a+rand()*(b-a),pick=a=>a[Math.floor(rand()*a.length)];
  const v=(x,y,z)=>new THREE.Vector3(x,y,z);
  const tint=(c,k=1)=>new THREE.Color(c).multiplyScalar(k);
  const mix=THREE.MathUtils.lerp;
  const red=['#aa5032','#b8502e','#974633','#c26742','#a4452d','#ca6c39','#bd5a3d','#924635'];
  const chalk=['#af9c84','#a7937e','#b6a58d','#bab09f'];
  const make=(name,roughness)=>({name,roughness,p:[],n:[],c:[],uv:[]});
  const fired=make('Iron-rich fired clay',.9),splits=make('Fresh fractured terracotta',1);
  const lime=make('Old shell-lime joints and plaster',.98);
  // Piece transforms preserve the contact of detached bricks as they roll.
  function frame(x,y,z,twist=0,roll=0,pitch=0,parent=null) {
    const rot=new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch,twist,roll,'YZX'));
    const o=v(x,y,z);
    return p=>{
      const q=p.clone().applyQuaternion(rot).add(o);
      return parent?parent(q):q;
    };
  }
  function triangle(m,a,b,d,col,q=[1,1,1],side=null) {
    const n=b.clone().sub(a).cross(d.clone().sub(a));
    if(n.lengthSq()<1e-15) return;
    n.normalize();
    if(side && n.dot(side)<0) {
      [b,d]=[d,b]; n.negate(); q=[q[0],q[2],q[1]];
    }
    const up=abs(n.y)>.65,front=abs(n.z)>abs(n.x);
    [a,b,d].forEach((p,i)=>{
      m.p.push(p.x,p.y,p.z);m.n.push(n.x,n.y,n.z);
      const k=q[i];
      m.c.push(col.r*k,col.g*k,col.b*k);m.uv.push((up||front?p.x:p.z)*3,(up?p.z:p.y)*3);
    });
  }
  function quad(m,a,b,c,d,color,q,dir) {
    triangle(m,a,b,c,color,[q[0],q[1],q[2]],dir);
    triangle(m,c,d,a,color,[q[2],q[3],q[0]],dir);
  }
  // Normalized arrises, clockwise in the horizontal plane. A few chipped
  // stations carry through the bevel to give each brick its own worn edge.
  const outline=[
    [-.88,-1],[-.53,-1],[-.29,-1],[-.08,-1],[.22,-1],[.51,-1],[.88,-1],
    [.97,-.931],[1,-.764],[1,-.42],[1,-.04],[1,.33],[1,.754],[.97,.922],
    [.88,1],[.56,1],[.28,1],[.065,1],[-.25,1],[-.49,1],[-.88,1],
    [-.97,.915],[-1,.752],[-1,.306],[-1,-.064],[-1,-.37],[-1,-.771],[-.97,-.926]
  ];
  const H=.086,W=.128;
  function brick(F,L=.26,cut=0,frog=true,seat=false,base=pick(red),plaster=false) {
    const hw=L/2,hd=W/2;
    const shade=range(.74,.919),c=tint(base,shade),crush=tint('#ce7046',range(.77,.94));
    const bites=[pick([1,2,3,4,5]),pick([15,16,17,18,19]),pick([9,10,11,24,25])];
    const faceIndex=pick([2,3,5,15,18]);
    const damaged=range(.68,.95);
    const points=outline.map(([s,t],i)=>{
      const nick=bites.includes(i);
      const thin=i===faceIndex||i===faceIndex+1;
      const broken=cut && s*cut>.84;
      const irregular=broken?range(-.014,.009):range(-.0018,.0014);
      const x=hw*s+(broken?cut*irregular:irregular);
      const z=hd*t+range(-.0011,.0017);
      const under=range(.006,.01)+(thin?.008:0),wear=range(.006,.011)+(nick?.015:0);
      const skew=broken?range(-.011,.013):range(-.0013,.0013);
      const bb=range(-.001,.001),tt=range(-.0015,.001);
      const rings=[
        v(x-s*under,bb,z-t*under),
        v(x,under,z),
        v(x+skew,H-wear,z+range(-.001,.001)),
        v(x+skew-s*wear,H+tt,z-t*wear)
      ];
      if(frog) {
        // Pressed hollow, with a warm highlight and a cool oxidized lip.
        rings.push(v(hw*s*.644,H+.0002,hd*t*.527),
          v(hw*s*.594,H-.0032,hd*t*.458),v(hw*s*.538,H-.0146,hd*t*.384),
          v(hw*s*.484,H-.0177,hd*t*.334));
      }
      const value=range(.937,1.059);
      return {rings,tones:[.65,.83,1.01,1.19,1.08,.79,.54,.61].map((k,j)=>
        k*value*(j===2&&nick?1.02:1)*(j===1&&thin?damaged:1)),broken,nick};
    });
    const bottom=F(v(0,0,0)),up=F(v(0,1,0)).sub(bottom);
    const low=seat?Math.min(...points.flatMap(p=>p.rings.map(r=>F(r).y))):0;
    const P=p=>F(p).sub(v(0,low,0));
    const center=P(v(0,H*.5,0)),deep=P(v(0,frog?H-.017:H,0));
    const selected=plaster?pick([15,16,17]):0;
    for(let i=0;i<points.length;i++) {
      const a=points[i],b=points[(i+1)%points.length];
      const split=a.broken&&b.broken;
      const A=a.rings.map(P),B=b.rings.map(P);
      for(let j=0;j<A.length-1;j++) {
        const broken=split || (a.nick&&j===2);
        const col=broken?crush:c;
        const out=A[j].clone().sub(center);
        if(j===3)out.copy(up);
        if(j>3)out.multiplyScalar(-1).addScaledVector(up,.06);
        const signal=broken?range(.84,1.15):range(.974,1.026);
        const q=[a.tones[j],b.tones[j],b.tones[j+1],a.tones[j+1]].map(x=>signal*x);
        quad(broken?splits:fired,A[j],B[j],B[j+1],A[j+1],col,q,out);
      }
      triangle(fired,A.at(-1),B.at(-1),deep,c,[a.tones.at(-1),b.tones.at(-1),frog?.54:1.01],up);
      triangle(fired,A[0],B[0],P(v(0,0,0)),c,[.71,.71,.57],up.clone().negate());
      if(plaster && i>=selected && i<selected+3) {
        const off=F(v(0,0,.002)).sub(bottom);
        const heights=cut ? (cut<0?[.03,.17,.59,.36]:[.27,.31,.119,.043]) : [.078,.4,.21,.033];
        const k=A[1].clone().lerp(A[2],heights[i-selected]*range(.81,1.17)).add(off);
        const l=B[1].clone().lerp(B[2],heights[i-selected+1]*range(.81,1.17)).add(off);
        quad(lime,A[1].clone().add(off),B[1].clone().add(off),l,k,
          tint('#ac9981'),[.72,.79,.97,1],off);
      }
    }
  }

  function mortar(F,L,H,W){
    const shape=[[-.92,-1],[.025,-1],[.928,-1],[1,-.867],[1,.821],
                 [.88,1],[.41,1],[-.195,1],[-.93,1],[-1,.78],[-1,-.88]];
    const ring=shape.map(([s,t])=>{
      const x=s*L*.5,z=t*W*.5;
      return [F(v(x*.96,0,z*.987)),F(v(x,.004,z+range(-.003,.002))),
        F(v(x*.94,H-.003,z+range(-.004,.002))),F(v(x*.93,H,z*.96))];
    });
    const mid=F(v(0,H*.5,0)),col=tint(pick(chalk));
    for(let i=0;i<ring.length;i++) {
      const a=ring[i],b=ring[(i+1)%ring.length];
      const dir=a[1].clone().sub(mid);
      for(let j=0;j<3;j++) quad(lime,a[j],b[j],b[j+1],a[j+1],col,[.74,.9,1.04,.94],dir);
      for(const j of [0,3]) {
        const c=F(v(0,j?H:0,0));triangle(lime,a[j],b[j],c,col,[.87,.93,1],c.clone().sub(mid));
      }
    }
  }
  // A remnant has fallen back on its snapped corner. A few lime beds still
  // hold; other bricks slid forward and rolled onto their stretcher faces.
  const bonded=frame(-.086,.073,-.139,.106,.082,-.655);
  function course(y,left,lengths,cuts,beds) {
    let x=left;
    for(let i=0;i<lengths.length;i++) {
      const L=lengths[i];
      brick(frame(x+L*.5,y,0,range(-.014,.014),0,0,bonded),L,cuts[i],false,false,pick(red),i===1);
      if(i)mortar(frame(x-.006,y-.003,0,0,0,0,bonded),.023,H+.009,.116);
      x+=L+.012;
    }
    if(beds)mortar(frame((beds[0]+beds[1])*.5,y+H-.004,0,0,0,0,bonded),
      beds[1]-beds[0],.021,.114);
  }
  course(0,-.391,[.173,.26,.26,.103],[-1,0,0,1],[-.354,.353]);
  course(.098,-.348,[.26,.26,.185],[0,0,1],[-.206,.268]);
  course(.196,-.205,[.26,.208],[0,1],[-.117,.09]);
  brick(frame(-.005,.294,.001,0,.004,0,bonded),.213,1,false,false,'#ae5638',true);

  const loose=(x,y,z,yaw,roll,pitch,length,cut,frog,base,paint)=>{
    brick(frame(x,y,z,yaw,roll,pitch),length,cut,frog,y===0,base,paint);
  };
  loose(-.48,0,-.03,-.63,-.285,.062,.218,-1,false,'#a94c31');
  loose(-.492,0,.131,.56,.054,.02,.26,0,true,'#ba603d',true);
  loose(-.215,0,.111,-.11,.07,.02,.26,0,true,'#944933');
  loose(.07,0,.108,.24,.036,-.04,.26,0,true,'#bb4c31');
  loose(.348,0,-.077,-.48,-.143,1.52,.26,0,true,'#b7613a');
  loose(.351,0,.132,-.645,.132,.06,.233,1,false,'#b74d2c');
  loose(.567,0,.029,.62,.033,.065,.17,1,false,'#cb7449');
  loose(.036,0,.31,.33,-.08,.037,.185,-1,false,'#c2774c');
  loose(-.268,0,.334,-.42,.023,-1.555,.243,1,false,'#a9422a',true);
  loose(-.536,0,.361,.844,.085,.081,.125,-1,false,'#ba6542');
  loose(.437,0,.369,.441,.09,.041,.147,-1,false,'#ae5339');

  // These bridge the lower layer at two points. Different pitches keep the
  // press marks and discoloured end faces visible around the whole collapse.
  loose(-.405,.131,.009,.75,.468,-.028,.26,0,true,'#bc623b');
  loose(-.147,.127,.025,-.24,-.19,-.39,.26,0,true,'#bd6b3b');
  loose(.104,.099,.114,-.38,.062,.028,.23,1,false,'#9f432b');
  loose(.31,.174,-.003,-.755,-.47,-.156,.26,0,true,'#b35435',true);
  loose(-.116,.133,-.357,.095,-.28,.35,.199,-1,false,'#aa5230');
  loose(-.369,0,-.295,.27,.123,.04,.18,1,false,'#ab4831');
  loose(.197,0,-.335,-.227,-.133,-.027,.218,1,false,'#b05337');
  loose(-.123,0,-.345,.062,.062,.156,.249,1,false,'#a25334');
  loose(-.143,0,-.016,.02,.046,.013,.232,-1,false,'#8d422c');
  loose(.096,0,-.018,-.169,-.06,.017,.215,1,false,'#82432d');
  loose(.20,.094,-.019,-.386,.061,.156,.133,1,false,'#be6639');
  loose(-.241,.096,.091,-.136,.035,.153,.116,-1,false,'#9d482e');
  loose(-.082,.094,.145,.284,.106,-.24,.152,1,false,'#9c4931');
  loose(-.009,.201,-.037,.388,-.09,-.127,.206,-1,false,'#b8542f');

  // Angular spalls are small solid bodies. Edge facets use hotter fracture
  // colours; mixed-in broken mortar is dull and chalky.
  function spall(x,y,z,r,binder=false) {
    const n=5+Math.floor(rand()*3);
    const b=binder?lime:splits, col=tint(pick(binder?chalk:red),range(.93,1.09));
    const a0=range(0,PI),flat=range(.51,1),h=r*range(.39,1.13);
    const F=frame(x,y,z,a0);
    const center=F(v(0,h*.38,0)),top=F(v(r*.18,h,-r*.09));
    const edge=Array.from({length:n},(_,i)=>{
      const a=(i+range(-.24,.24))*2*PI/n,len=r*range(.64,1.12),rx=len*cos(a),rz=flat*len*sin(a);
      return [F(v(rx*.86,0,rz*.86)),F(v(rx,h*range(.18,.58),rz)),F(v(rx*.7,h*range(.6,.89),rz*.72))];
    });
    for(let i=0;i<n;i++){
      const p=edge[i],q=edge[(i+1)%n],d=p[1].clone().sub(center);
      quad(b,p[0],q[0],q[1],p[1],col,[.51,.61,.82,.84],d);
      quad(b,p[1],q[1],q[2],p[2],col,[.8,.85,1.14,1.19],d);
      triangle(b,p[2],q[2],top,col,[1,1.21,1.25],v(0,1,0));
      triangle(b,p[0],q[0],F(v(0,0,0)),col,[.63,.7,.68],v(0,-1,0));
    }
  }
  for(const [x,z,r,t,n] of [
    [-.57,-.13,.062,0,6],[-.398,.268,.05,1,4],[-.324,.22,.043,0,4],
    [-.185,.226,.076,1,5],[-.095,.255,.041,0,3],[.16,.294,.066,1,4],
    [.25,.365,.052,0,5],[.523,.243,.074,1,5],[.582,-.137,.081,0,5],
    [.335,-.268,.05,1,4],[.021,-.4,.067,0,4],[-.486,-.375,.05,0,4]
  ]){
    spall(x,0,z,r,!!t);
    for(let i=0;i<n;i++){
      const a=range(-PI,PI),offset=r*range(1.1,2.6);
      spall(x+cos(a)*offset,0,z+sin(a)*offset,range(.008,r*.42),rand()>.49);
    }
  }
  spall(-.278,.101,.036,.058,true);spall(.111,.168,.099,.06,true);
  spall(.361,.094,.14,.066,false);spall(-.189,.216,-.03,.043,false);
  spall(.131,0,-.157,.091,true);spall(.206,0,-.163,.074,false);
  spall(-.094,0,-.20,.108,false);spall(-.267,0,-.201,.092,true);
  spall(-.057,0,.22,.069,false);spall(-.098,0,.335,.035,true);
  spall(.226,0,.243,.057,false);spall(.275,0,.26,.034,true);
  spall(.027,.279,-.106,.038,true);spall(.056,.277,-.089,.019,true);

  for(const batch of [fired,splits,lime]) {
    const g=new THREE.BufferGeometry();
    for(const [name,values,n] of [['position',batch.p,3],['normal',batch.n,3],['color',batch.c,3],['uv',batch.uv,2]])
      g.setAttribute(name,new THREE.Float32BufferAttribute(values,n));
    const material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:batch.roughness});
    material.name=batch.name;
    const mesh=new THREE.Mesh(g,material);mesh.name=batch.name;root.add(mesh);
  }
  return root;
}

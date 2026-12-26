import * as THREE from 'three';

// 등받이 나무 의자. Seat at 45 cm. The four splayed feet meet y = 0.
export const view = [.61,.47,1];

export function createProp() {
  const chair=new THREE.Group();
  chair.name='등받이 나무 의자';
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const {sin,cos,abs,min,max,pow,sqrt,exp,PI}=Math, tau=2*PI;
  const lerp=(a,b,t)=>a+(b-a)*t;
  const mix=(a,b,t)=>new THREE.Color(a).lerp(new THREE.Color(b),max(0,min(1,t)));
  const lit=(a,s)=>new THREE.Color(a).multiplyScalar(s);
  let seed=90845;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);

  // A small tile of lengthwise wood grain. Annual rings split around the
  // darker centres of three pin knots. The same tile is cut differently
  // for every piece of timber, with U along the grain.
  function grain() {
    const w=512,h=384, data=new Uint8Array(w*h*4);
    const knots=[[.218,.14,.052,.043],[.676,.527,.048,.055],[.415,.821,.079,.054]];
    for(let j=0;j<h;j++) for(let i=0;i<w;i++) {
      const u=i/w,v=j/h;
      let a=v+.013*sin(tau*(u+v))+.005*sin(tau*(3*u+4*v))+.002*sin(tau*(7*u+14*v));
      let shade=1;
      for(const [x,y,r,s] of knots) {
        const du=(u-x)/r,dv=(v-y)/s,q=du*du+dv*dv;
        if(q>16) continue;
        const f=exp(-.81*q),d=sqrt(q)+.035*sin(18*(v+u));
        a+=.061*Math.tanh(3*dv)*f;
        shade*=1-.45*exp(-q*17)-.23*exp(-pow((d-.47)*10,2))+.075*f*cos(22*d);
      }
      const broad=sin(tau*(9*a+u)+.33*sin(tau*4*v));
      const r=tau*(32*a+.33*sin(tau*(4*a+u)));
      const line=.21*pow(max(0,sin(r)),9)*(.55+.45*sin(tau*(3*u+7*v)));
      const fine=.069*pow(max(0,cos(3*r+sin(9*tau*v))),6);
      const q=shade*(.836+.068*broad+.033*cos(15*tau*a)+.023*sin(r)-line-fine);
      const offset=(j*w+i)*4;
      data[offset]=255*q;
      data[offset+1]=255*pow(q,1.28);
      data[offset+2]=255*pow(q,1.5);
      data[offset+3]=255;
    }
    const map=new THREE.DataTexture(data,w,h,THREE.RGBAFormat);
    map.name='Cut ash • flowing fibres and pin knots';
    map.wrapS=map.wrapT=THREE.RepeatWrapping;
    map.magFilter=THREE.LinearFilter;
    map.minFilter=THREE.LinearMipmapLinearFilter;
    map.generateMipmaps=true;
    map.needsUpdate=true;
    return map;
  }
  const map=grain(), parts=[];
  function material(name,roughness) {
    const b={p:[],c:[],uv:[],f:[],material:new THREE.MeshStandardMaterial({
      name,roughness,vertexColors:true,map
    })};
    parts.push(b);
    return b;
  }
  const walnut=material('Oil-rubbed walnut • legs and frame',.61);
  const ash=material('Honey ash • seat and steam-bent top rail',.54);
  const peg=material('Walnut pegs and turned stretchers',.63);
  function vertex(b,p,c,u,v) {
    const C=new THREE.Color(c);
    b.p.push(p.x,p.y,p.z);
    b.c.push(C.r,C.g,C.b);
    b.uv.push(u,v);
    return b.p.length/3-1;
  }
  function face(b,a,c,d,flip) {
    if(flip) b.f.push(a,d,c);
    else b.f.push(a,c,d);
  }
  // Sweep a rounded rectangular section. The inner and outer corner
  // strips have separate shades to bring out worn, light-catching edges.
  function timber(b,shape,tint,steps,run,span,bu=.25,bv=.25,end=.008) {
    const section=[];
    for(let k=0;k<4;k++) {
      const u=k===0||k===3?1:-1,v=k<2?1:-1;
      for(let j=0;j<=3;j++) {
        const q=PI*(k+j/3)*.5;
        section.push([u*(1-bu)+cos(q)*bu,v*(1-bv)+sin(q)*bv]);
      }
    }
    const stations=[[0,.855],[end*.36,.956],[end,1]];
    for(let i=1;i<steps;i++) stations.push([lerp(end,1-end,i/steps),1]);
    stations.push([1-end,1],[1-end*.36,.956],[1,.855]);
    const baseU=random(),baseV=random();
    const col=(t,u,v)=>typeof tint==='function'?tint(t,u,v):tint;
    for(let j=0;j<section.length;j++) {
      const a=section[j],c=section[(j+1)%section.length],bevel=j%4!==3;
      const across=abs(c[0]-a[0])>abs(c[1]-a[1]);
      const A=shape(.4,...a),B=shape(.401,...a),C=shape(.4,...c);
      const flip=B.clone().sub(A).cross(C.clone().sub(A)).dot(A.clone().sub(shape(.4,0,0)))<0;
      let last;
      for(const [t,r] of stations) {
        const row=[a,c].map(([u,v])=>{
          const worn=bevel?.146:.009;
          const color=lit(mix(col(t,u,v),0xf0ae5c,worn),.83+.17*r);
          return vertex(b,shape(t,r*u,r*v),color,baseU+t*run,baseV+(across?u:v)*span*.5);
        });
        if(last) {
          face(b,last[0],row[0],row[1],flip);
          face(b,last[0],row[1],last[1],flip);
        }
        last=row;
      }
    }
    for(const t of [0,1]) {
      const p=shape(t,0,0),out=p.clone().sub(shape(t?.998:.002,0,0));
      const center=vertex(b,p,lit(col(t,0,0),.77),baseU,baseV);
      const ring=section.map(([u,v])=>vertex(b,shape(t,u*.855,v*.855),
        lit(col(t,u,v),.87),baseU+.11*u,baseV+.19*v));
      const A=shape(t,...section[0]),C=shape(t,...section[1]);
      const flip=A.sub(p).cross(C.sub(p)).dot(out)<0;
      for(let j=0;j<ring.length;j++) face(b,center,ring[j],ring[(j+1)%ring.length],flip);
    }
  }
  function dowel(from,to,r,tint,profile) {
    const axis=to.clone().sub(from),length=axis.length();
    const U=axis.clone().normalize();
    const V1=(abs(U.y)>.9?V(1,0,0):V(0,1,0)).cross(U).normalize(),W=V1.clone().cross(U).normalize();
    const n=12;
    const uv=random();
    const rings=profile||[[0,.97,.6],[.52,1,1],[.89,.88,1.24],[1,.74,1.04],[1,.001,.91]];
    for(let k=1;k<rings.length;k++) {
      const [t1,r1,c1]=rings[k-1],[t2,r2,c2]=rings[k];
      const pt=(j,t,s,c)=>{
        const a=tau*j/n;
        const p=from.clone().addScaledVector(axis,t).addScaledVector(V1,r*s*cos(a)).addScaledVector(W,r*s*sin(a));
        return vertex(peg,p,lit(tint,c),uv+t*length*1.6,.21*j/n);
      };
      const a=[],b=[];
      for(let j=0;j<n;j++) {a.push(pt(j,t1,r1,c1));b.push(pt(j,t2,r2,c2));}
      for(let j=0;j<n;j++) {
        const q=(j+1)%n;
        peg.f.push(a[j],b[j],b[q],a[j],b[q],a[q]);
      }
    }
  }
  const backZ=y=>-.167-.088*Math.max(0,(y-.42)/.5)+.013*sin(PI*(y-.42)/.5);
  const legX=(y,back)=>back?.18+.023*pow((y-.39)/.53,2):.187+.024*pow(max(0,1-y/.4),1.4);
  const legZ=(y,back)=>back?(y<.41?-.167-.035*pow(1-y/.41,2):backZ(y)):.174+.024*pow(max(0,1-y/.42),1.75);
  function legPosition(y,sign,back) {return V(sign*legX(y,back),y,legZ(y,back));}
  const walnutTone=0x8f492a;
  for(const back of [false,true]) for(const sign of [-1,1]) {
    const height=back?.912:.425;
    timber(walnut,(t,u,v)=>{
      const y=t*height;
      const half=.021+.007*min(1,y/.345)+.003*exp(-pow((y-.028)/.029,2))-.003*max(0,(y-.459)/.41);
      const p=legPosition(y,sign,back);
      return p.add(V(half*u,0,half*v));
    },(t,u,v)=>{
      const y=height*t;
      return lit(walnutTone,.79+.12*u+.09*v+.14*sin(t*PI)-.23*exp(-pow((y-.407)/.064,2))-.19*exp(-y/.042));
    },back?18:10,height*1.6,.154,.26,.26,back?.006:.013);
    for(const y of back?[.372,.525,.834]:[.37]) {
      const p=legPosition(y,sign,back);
      dowel(p.clone().add(V(sign*.023,0,0)),p.clone().add(V(sign*.03,0,0)),.0077,0xca8a4a);
      if(!back) dowel(p.clone().add(V(0,0,.025)),p.clone().add(V(0,0,.031)),.008,0xc78745);
    }
  }
  // A pair of side rails and two scalloped aprons are mortised into the legs.
  for(const side of [-1,1]) {
    const front=side===1;
    const f=t=>.345+.024*sin(PI*t);
    timber(walnut,(t,u,v)=>V(.347*(t-.5),lerp(f(t),.424,(u+1)*.5),
      (front?.173:-.166)+v*.016), (t,u,v)=>lit(0x8c4726,.83-.19*u+.06*v),11,.63,.144);
    timber(walnut,(t,u,v)=>V(side*lerp(.179,.187,t)+.015*v,
      lerp(f(t),.424,(u+1)*.5),.326*(t-.5)),(t,u)=>lit(0x8c4826,.84-.16*u),11,.64,.14);
  }
  // Three turned stretchers and a shinier, well-used front foot rail.
  const turning=[[0,.86,.69],[.055,.91,.76],[.087,1.08,1],[.113,1.08,1.21],[.127,.92,.87],
    [.32,.83,.96],[.52,.8,1.03],[.68,.83,.96],[.873,.92,.87],[.887,1.08,1.21],
    [.913,1.08,1],[.945,.91,.76],[1,.86,.69]];
  for(const side of [-1,1]) {
    dowel(legPosition(.184,side,true),legPosition(.184,side,false),.0165,0x9e572d,turning);
  }
  for(const back of [true,false]) {
    const h=back?.153:.137;
    dowel(legPosition(h,-1,back),legPosition(h,1,back),back?.016:.019,back?0x98512c:0xb06939,turning);
    for(const sign of [-1,1]) {
      const p=legPosition(h,sign,back);
      dowel(p.clone().add(V(0,0,back?-.022:.022)),p.clone().add(V(0,0,back?-.026:.026)),.009,0x65351e);
    }
  }
  // The saddle is planed as one shallow curve across four joined planks.
  const wood=[0xae602e,0xbf743a,0xc38248,0xd38643,0xc27339];
  const hAt=(x,z)=>.459-.0145*exp(-pow(x/.141,2)-pow((z+.026)/.165,2))+.0018*z;
  for(let board=0;board<5;board++) {
    const zmin=board?-.137+(board-1)*.094:-.20,zmax=board?zmin+.0935:-.1375;
    timber(ash,(t,u,v)=>{
      const corner=max(0,(abs(2*t-1)-.807)/.193);
      const round=board===4?.043*(1-sqrt(max(0,1-corner*corner))):0;
      const z=lerp(zmin,zmax-round,(u+1)*.5);
      const rear=max(0,(-z-.105)/.032);
      const width=board?.228+.011*z-.02*rear*rear:.154;
      const x=(t*2-1)*width;
      return V(x,lerp(.421,hAt(x,z),(v+1)*.5),z);
    },(t,u,v)=>lit(wood[board],.905+.1*v+.03*sin(7*t+u)-.039*u),board===4?30:16,.817,.265,.132,.32,.018);
    if(board===1||board===4) {
      const z=board===4?.175:-.093;
      for(const sign of [-1,1]) {
        const x=.183*sign,h=hAt(x,z);
        dowel(V(x,h-.003,z),V(x,h+.0006,z),.0073,0x794120);
      }
    }
  }
  // Steamed, gently fanned back slats, tenoned into a lower bridge.
  timber(walnut,(t,u,v)=>V(.331*(t-.5),.522+.024*u+.006*sin(PI*t),backZ(.522)+.015*v),
    0x98552b,8,.58,.13);
  for(const index of [-1,0,1]) {
    timber(ash,(t,u,v)=>{
      const y=lerp(.54,index?.791:.802,t);
      const x=index*(.088+.012*t+.004*sin(t*PI));
      const half=(index?.024:.033)*(.76+.31*pow(cos(PI*t),2));
      return V(x+half*u,y,backZ(y)+.011*v+.005*sin(t*PI)-.002*t*t);
    },(t,u,v)=>lit(index?0xad5e2d:0xb96c32,.64+.33*sin(t*PI)+.052*u+.07*v),10,.571,.118,.23,.36);
  }

  // The heart is a through-cut in the swept top board, including a
  // round-over on both rims and shaded wood inside the opening.
  const rail=new THREE.Shape();
  rail.moveTo(-.187,.765);
  rail.bezierCurveTo(-.101,.765,-.084,.787,0,.787);
  rail.bezierCurveTo(.084,.787,.101,.765,.187,.765);
  rail.lineTo(.187,.895);
  rail.bezierCurveTo(.105,.876,.089,.938,0,.938);
  rail.bezierCurveTo(-.089,.938,-.105,.876,-.187,.895);
  rail.closePath();
  const heart=new THREE.Path();
  heart.moveTo(0,.824);
  heart.bezierCurveTo(-.011,.843,-.041,.854,-.041,.875);
  heart.bezierCurveTo(-.041,.9,-.013,.909,0,.888);
  heart.bezierCurveTo(.013,.909,.041,.9,.041,.875);
  heart.bezierCurveTo(.041,.854,.011,.843,0,.824);
  heart.closePath();
  rail.holes.push(heart);
  const cap=new THREE.ExtrudeGeometry(rail,{depth:.027,bevelThickness:.004,bevelSize:.0037,bevelSegments:3,curveSegments:9});
  const attr=cap.getAttribute('position');
  const first=ash.p.length/3;
  for(let i=0;i<attr.count;i++) {
    const x=attr.getX(i),y=attr.getY(i),z=attr.getZ(i)-.0135;
    const edge=abs(z)<.0172;
    const inward=abs(x)<.05&&y>.808&&y<.911&&edge;
    const c=lit(inward?0x723d24:edge?0xe29a53:0xb96830,.99+.44*(y-.84));
    const planeZ=backZ(.847)-.248*(y-.847);
    vertex(ash,V(x,y,planeZ+z),c,(x+.2)*2.23,(y-.753)*2.47);
    ash.f.push(first+i);
  }
  cap.dispose();
  for(const b of parts) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    g.setIndex(b.f);
    g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,b.material);
    mesh.name=b.material.name;
    chair.add(mesh);
  }
  return chair;
}

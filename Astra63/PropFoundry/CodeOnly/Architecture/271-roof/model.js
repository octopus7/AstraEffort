import * as THREE from 'three';

// 초가 끝 처마 | 4 m X span, 4 m horizontal run. Repeat at 4 m on X.
// The front drip edge is at +Z. The slope rises 30° toward -Z.
// Origin at floor centre. Seat the lowest rafter ends at the eaves height.
export const view = [.635,.415,1];

export function createProp() {
  const g=new THREE.Group();
  g.name='초가 끝 처마';
  const {sin,cos,PI,abs,min,max}=Math;
  const tau=2*PI, slope=Math.tan(PI/6);
  const mix=(a,b,t)=>a+(b-a)*t;
  let seed=132114;
  const rnd=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  const color=(c,w=1)=>new THREE.Color(c).multiplyScalar(w);
  const wash=(a,b,t)=>color(a).lerp(color(b),t);
  const V=p=>new THREE.Vector3(...p);
  const materials=[];
  function batch(name,map=null,roughness=.8) {
    const material=new THREE.MeshStandardMaterial({name,map,roughness,vertexColors:true,side:THREE.DoubleSide});
    const b={material,p:[],c:[],uv:[],tri:[]};
    materials.push(b);
    return b;
  }
  function patch(b,n,m,f) {
    for(let i=0;i<=n;i++) for(let j=0;j<=m;j++) {
      const u=i/n,v=j/m;
      const [p,c,s=u,t=v]=f(u,v,i,j);
      const k=b.p.length/3;
      b.p.push(...p); b.c.push(c.r,c.g,c.b); b.uv.push(s,t);
      if(i&&j) b.tri.push(k-m-2,k-1,k,k-m-2,k,k-m-1);
    }
  }
  // All brushwork is generated in this module. V follows the grain of the
  // timbers or the direction of the water-shedding stalks.
  function brush(kind) {
    const c=document.createElement('canvas');
    c.width=c.height=512;
    const ctx=c.getContext('2d');
    const straw=kind==='straw', end=kind==='ends', grain=kind==='grain';
    ctx.fillStyle=straw?'#eacfa0':end?'#e5bc84':'#e2c397';
    ctx.fillRect(0,0,512,512);
    ctx.lineCap='round';
    function mark(x,y,w,h,bend,tilt,shade) {
      ctx.lineWidth=w;
      ctx.strokeStyle=shade;
      ctx.beginPath();
      ctx.moveTo(x,y);
      ctx.bezierCurveTo(x+bend,y+h*.32,x+tilt-bend*.7,y+h*.71,x+tilt,y+h);
      ctx.stroke();
    }
    if(straw||grain) {
      const count=straw?220:76;
      for(let i=0;i<count;i++) {
        const x=rnd()*512,y=rnd()*740-350,w=straw?3+9*rnd():12+33*rnd();
        const bend=(rnd()-.5)*(straw?33:41),tilt=(rnd()-.5)*(straw?29:15);
        const h=137+rnd()*490;
        const shade=straw?['#e9bd72','#f8dca5','#ffe3ac','#fce2a5','#fff3ce','#cfa76e'][i%6]:
          ['#f2d7aa','#e8bb83','#bc8a63','#f1c391','#d5aa87'][i%5];
        for(const offset of [-512,0,512]) {
          mark(x+offset,y,w*1.21,h,bend,tilt,straw?'#9e683c99':'#9262397a');
          mark(x+offset,y,w,h,bend,tilt,shade);
          mark(x+offset+w*.29,y,w*.18,h,bend,tilt,'#fff4cc85');
        }
      }
      for(let i=0;i<(straw?320:190);i++) {
        const x=rnd()*512,y=rnd()*590-80;
        mark(x,y,rnd()*2+.75,22+rnd()*127,5*rnd()-2.5,rnd()*8-4,i%3?'#75442152':'#fff8d3bc');
      }
    } else {
      for(let i=0;i<1320;i++) {
        const x=rnd()*512,y=rnd()*512,r=1.6+rnd()*4.7;
        ctx.fillStyle=['#fff0ae','#ae723d','#cb9555','#f2cb82','#fbe29a'][i%5];
        ctx.beginPath();ctx.ellipse(x,y,r,r*.75,0,0,tau);ctx.fill();
        if(i%3===0) {
          ctx.fillStyle='#77451e92';
          ctx.beginPath();ctx.ellipse(x,y,r*.47,r*.4,0,0,tau);ctx.fill();
        }
      }
    }
    const tex=new THREE.CanvasTexture(c);
    tex.name='Hand brushed '+kind;
    tex.colorSpace=THREE.SRGBColorSpace;
    tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
    tex.anisotropy=2;
    return tex;
  }
  const hay=batch('Rice straw | weathered golden lengths',brush('straw'));
  const stubble=batch('Pressed reed bundle ends',brush('ends'));
  const oak=batch('Adzed oak | rafters and battens',brush('grain'));
  const detail=batch('Loose straws and hewn end grain');
  const jute=batch('Twisted rice rope | binding and knots');
  const roof=(x,t,h=0)=>[x,.206+slope*t+h,2-t];
  // Continuous low frequency changes are periodic across the 4 m span.
  function edge(i,x) {
    return i*.8+(i===0?.078:0)+.015*sin(x*PI*5+i*1.7)+.011*cos(x*PI*9-i)
      +.006*sin(x*PI*17+i*4)+.012*sin(x*PI*2+i*.6);
  }
  const finish=(i,x)=>i===4?4:edge(i+1,x)+.057;
  const shape=(x,t)=>.012*sin(PI*x*8+.3*sin(t*7))+.012*cos(PI*x*3+t)+.008*sin(PI*x*16-.84*t);
  function top(i,x,t) {
    const v=(t-edge(i,x))/(finish(i,x)-edge(i,x));
    return .276+.082*(1-v)+.021*sin(PI*v)+shape(x,t)+.013*sin(t*2.3);
  }
  const strawTint=(i,x,t)=>.827+.111*sin(x*PI*4.5+i*1.39)+.074*cos(PI*x*12+.55*sin(t*6));
  // Five overlapping lifts. The recessed edge of each lift tucks into the one below.
  const cols=96;
  for(let i=0;i<5;i++) {
    patch(hay,cols,6,(u,v)=>{
      const x=4*u-2, t=mix(edge(i,x),finish(i,x),v);
      const c=wash(0xe4c7a4,0x84532e,.044+.23*v+.65*v**5);
      const s=3.94*u+i*.73+.018*sin(8*x+t*3)+.013*sin(i+v*3);
      return [roof(x,t,top(i,x,t)),c.multiplyScalar(strawTint(i,x,t)),s,(v*.96+.02)];
    });
    const lip=i===0?
      [[.089,-.015,0x462516],[.018,.012,0x643c24],[0,.058,0xa86932],
       [-.002,.185,0xde9757],[0,.292,0xe9b870],[.007,.329,0xe5c697],[0,.358,0xf2dba2]]:
      [[.022,.224,0x55311b],[.001,.271,0x815029],[-.012,.321,0xd0965c],[0,.358,0xe4bf7f]];
    patch(stubble,cols,lip.length-1,(u,v,k,j)=>{
      const x=u*4-2, e=edge(i,x), [off,h,c]=lip[j];
      const rise=h+(top(i,x,e)-.358)*(i===0?v:1);
      return [roof(x,e+off,rise),color(c,strawTint(i,x,e)),x*5,h*4.8];
    });
    for(const s of [-1,1]) {
      patch(hay,8,4,(u,v)=>{
        const x=2*s, t=mix(edge(i,x),finish(i,x),u);
        const h=mix(.002,top(i,x,t),v);
        return [roof(x,t,h),wash(0x754526,0xeeb479,v),h*2.4,t*1.08];
      });
    }
    // Selected loose stalks extend over the cut face, in small groups.
    for(let k=0;k<36;k++) {
      const root=-1.943+k*.1105+rnd()*.041;
      for(let j=0;j<3;j++) {
        const x0=root+.011*j, l=.08+.26*rnd(), drop=.016+.062*rnd();
        const slant=.055*(rnd()-.5), w=.002+rnd()*.006;
        const tint=[0xc38743,0xcd9853,0xd7b675,0xae7830,0xe6bb79][(k+2*j)%5];
        patch(detail,3,1,(u,v,h)=>{
          const x=x0+slant*u+(v-.5)*w*(1-abs(u-.42)*1.15);
          const e=edge(i,x),t=e+[-.018,0,l*.41,l][h];
          const y=top(i,x,t)+[-drop,.007,.005,-.007][h];
          return [roof(x,t,y),color(tint,h===0?.77:1)];
        });
      }
    }
  }
  patch(stubble,48,2,(u,v)=>{
    const x=4*u-2;
    return [roof(x,4,mix(0,top(4,x,4),v)),wash(0x774a2a,0xeeb461,v),u*16,v];
  });
  patch(hay,1,1,(u,v)=>[roof(4*u-2,4*v),color(0x684128),u*4,v*4]);
  // Individual wisps emerging from the compressed front face.
  for(let i=0;i<145;i++) {
    const x0=-1.966+i*.0272+rnd()*.011;
    const t0=edge(0,x0), w=.004+rnd()*.012, lean=.03*(rnd()-.5);
    const end=rnd()*.212, start=end+.054+rnd()*.062;
    const tint=[0xb37632,0xd2a059,0x8d5429,0xeabe70][i%4];
    patch(detail,2,1,(u,v,j)=>{
      const x=x0+lean*u+w*(v-.5)*(.23+sin(PI*u)*1.2);
      return [roof(x,t0+[.009,-.023,-.018][j],mix(start,end,u)),
        color(tint,.56+end*1.9)];
    });
  }

  // Octagonal bevels on all exposed beam corners. Support timbers are local
  // to the roof, including the wane, joints and rafter pegs below the fringe.
  function timber(alongX,a,b,c,w,h,y,tone,bevel=.012) {
    const W=w/2,H=h/2,r=min(bevel,W*.42,H*.42);
    const section=[[-W+r,H],[W-r,H],[W,H-r],[W,-H+r],[W-r,-H],[-W+r,-H],[-W,-H+r],[-W,H-r]];
    const at=(u,j,shrink=0)=>{
      const [rw,rh]=section[j%8];
      const q=rw*(1-shrink), f=rh*(1-shrink), d=mix(a,b,u);
      return alongX?roof(d,c+q,y+f):roof(c+q,d,y+f);
    };
    for(let j=0;j<8;j++) {
      patch(oak,1,1,(u,v,k,l)=>{
        const shade=[1.06,1.04,.84,.71,.64,.66,.87,.99][j];
        return [at(u,j+l),color(tone,shade),v*.51+(c+.3),u*(b-a)*.54+j*.24];
      });
    }
    for(const i of [0,1]) {
      patch(detail,8,2,(u,v,j,k)=>{
        const shades=[.82,1.07,.9,.96];
        return [at(i,j,v*.998),color(tone,shades[k])];
      });
    }
  }
  // A board on the underside of the thatch and a dark fascia.
  for(let i=0;i<12;i++) timber(true,-2,2,.214+.326*i,.32,.052,-.024,
    [0xc8894a,0xb97742,0x9c683d][i%3],.009);
  timber(true,-2,2,.111,.103,.133,-.078,0xab6336);
  function tube(b,fn,n,m,r,tint,twist=0) {
    const frames=[];
    let up=new THREE.Vector3(1,0,0);
    for(let i=0;i<=n;i++) {
      const u=i/n, dir=V(fn(min(1,u+.0004))).sub(V(fn(max(0,u-.0004)))).normalize();
      if(abs(up.dot(dir))>.97) up.set(0,1,0);
      const right=dir.clone().cross(up).normalize();
      up=right.clone().cross(dir).normalize();
      frames.push([V(fn(u)),right,up]);
    }
    patch(b,n,m,(u,v,i)=>{
      const [p,x,y]=frames[i], a=v*tau, t=twist===0?1:sin(a*2+twist*tau*u);
      const radius=r*(1+t*.067);
      const xyz=p.clone().addScaledVector(x,radius*cos(a)).addScaledVector(y,radius*sin(a));
      return [xyz.toArray(),color(tint,.87+.175*t)];
    });
  }
  const lashing=0x86542e, hempLight=0xc39452;
  const tieAt=(i,x)=>i*.8+(i===0?.264:.185)+.013*sin(2*PI*x+.6*i)+.009*cos(PI*x*4+i);
  for(let i=0;i<5;i++) {
    tube(jute,u=>{
      const x=4*u-2,t=tieAt(i,x);
      return roof(x,t,top(i,x,t)+.011);
    },88,6,.015,lashing,31);
  }
  for(let k=0;k<8;k++) {
    const x=-1.75+.5*k;
    const h=.168,a=.021,tone=[0xb4713d,0x9a552d,0xab6537,0xc67f48][k%4];
    timber(false,a,4,x,.164,h,-.206-slope*a+h/2,tone,.019);
    // Rounded end-grain checks and small wooden pins on the projecting tail.
    const pin=(u,r,d=0)=>[x+cos(tau*u)*r,h*.53+sin(tau*u)*r*.94,2-a+d];
    for(const r of [.043,.057])
      tube(detail,u=>pin(.052+u*.88,r+.0017*sin(u*17),.0006),13,4,.00185,0x73402c);
    patch(detail,9,3,(u,v)=>[pin(u,.022*(1-.995*v),.009*sin(PI*v*.52)),
      wash(0x552f23,0xe29d5b,v)]);
  }
  for(let k=0;k<4;k++) {
    const x=-1.5+k;
    // Standing ropes lie over the horizontal cords and follow the five courses.
    const path=[];
    const front=edge(0,x);
    path.push(roof(x,.115,-.155),roof(x,.024,-.14),roof(x,.021,.045),
      roof(x,front-.028,.313),roof(x,front,.37+shape(x,front)));
    for(let i=0;i<5;i++) {
      const start=edge(i,x),end=i===4?4:edge(i+1,x)-.032;
      const tie=tieAt(i,x)-start;
      for(const d of [.045,tie-.058,tie,tie+.055,.324,.43,.56,end-start]) {
        const t=start+d;
        path.push(roof(x,t,top(i,x,t)+(d===tie?.042:.018)));
      }
      if(i!==4) {
        const t=edge(i+1,x);
        path.push(roof(x,t-.017,top(i+1,x,t)-.014),roof(x,t,top(i+1,x,t)+.019));
      }
    }
    function sampled(u) {
      const t=u*(path.length-1), i=min(Math.floor(t),path.length-2);
      return path[i].map((p,j)=>mix(p,path[i+1][j],t-i));
    }
    tube(jute,sampled,path.length-1,7,.018,0xab7338,25);
    for(let i=0;i<5;i++) {
      const t=tieAt(i,x),h=top(i,x,t);
      tube(jute,u=>{
        const a=u*tau*1.94;
        return roof(x+.029*cos(a),t+.073*(u-.5),h+.032+.031*sin(a));
      },18,5,.009,hempLight);
    }
  }
  for(const b of materials) {
    // Trim the circular rope ends flush with both mating module planes.
    for(let i=0;i<b.p.length;i+=3) {
      b.p[i]=max(-2,min(2,b.p[i]));
      b.p[i+2]=max(-2,min(2,b.p[i+2]));
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    geo.setIndex(b.tri);
    geo.computeVertexNormals();
    const part=new THREE.Mesh(geo,b.material);
    part.name=b.material.name;
    g.add(part);
  }
  return g;
}

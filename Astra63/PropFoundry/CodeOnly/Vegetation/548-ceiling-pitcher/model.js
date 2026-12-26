import * as THREE from 'three';

// 천장 식충식물 | roof attachment at the origin. The inverted traps develop
// from curling pendant runners and open towards the floor of the cave.
export const view=[.445,-.295,1];
const {sin,cos,PI,pow,abs,sqrt}=Math, TAU=2*PI;
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const C=(hex,f=1)=>new THREE.Color(hex).multiplyScalar(f);
const mix=(a,b,t)=>a.clone().lerp(b,t);
const X=V(1,0,0),Y=V(0,1,0);

export function createProp() {
  let seed=548144;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const between=(a,b)=>a+random()*(b-a);
  const root=new THREE.Group();root.name='천장 식충식물';

  // Indexed surfaces share a material batch and carry weights from the
  // supporting organ. A loaded pitcher moves less than its thin fringe.
  function batch(name,roughness,emissive=0) {
    const coords=[],uv=[],colors=[],indices=[],wind=[];
    function sheet(cols,rows,fn,closed=false) {
      const n=closed?cols:cols+1,offset=wind.length;
      for(let j=0;j<=rows;j++) {
        for(let i=0;i<n;i++) {
          const [pt,col,w]=fn(i/cols,j/rows,i,j);
          coords.push(pt.x,Math.min(0,pt.y),pt.z);
          uv.push(i/cols,j/rows);
          colors.push(col.r,col.g,col.b);
          wind.push(Math.min(1,Math.max(0,w)));
          if(j>0&&(i>0||closed)) {
            const b=offset+j*n+i,a=offset+j*n+(i+n-1)%n;
            indices.push(a-n,b-n,b,a-n,b,a);
          }
        }
      }
    }
    function finish() {
      const geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));
      geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
      geo.setAttribute('windWeight',new THREE.Float32BufferAttribute(wind,1));
      geo.setIndex(indices);geo.computeVertexNormals();
      const material=new THREE.MeshStandardMaterial({roughness,vertexColors:true,side:THREE.DoubleSide,emissive});
      material.name=name;
      const mesh=new THREE.Mesh(geo,material);mesh.name=name;
      root.add(mesh);
    }
    return {sheet,finish};
  }
  const leaves=batch('Petrol jade • fluted bracts and vines',.68);
  const pitcher=batch('Wine and tangerine • waxy pitcher skin',.47);
  const fang=batch('Warm ivory • hooked peristome teeth',.36);
  const nectar=batch('Glow nectar • luminous chartreuse',.24,0x526e11);

  function tube(mat,path,radii,palette,w0,w1,n=7) {
    const major=path.at(-1).clone().sub(path[0]).normalize();
    let u=abs(major.x)>.81?Y:X;
    const frames=path.map((p,i)=>{
      const t=path[Math.min(path.length-1,i+1)].clone().sub(path[Math.max(0,i-1)]).normalize();
      const v=t.clone().cross(u).normalize();
      u=v.clone().cross(t).normalize();
      return [u,v];
    });
    mat.sheet(n,path.length-1,(s,t,i,j)=>{
      const a=TAU*s, [a1,a2]=frames[j];
      const pt=path[j].clone().addScaledVector(a1,radii[j]*cos(a)).addScaledVector(a2,radii[j]*sin(a));
      const shade=.9+.12*cos(a+.4*t)+.09*sin(3*a+1.4*t);
      const hue=Array.isArray(palette)?palette[j]:palette;
      return [pt,C(hue,shade),w0+(w1-w0)*t];
    },true);
  }
  function bead(mat,p,r,col,w,scale=1) {
    mat.sheet(6,3,(u,t)=>{
      const a=TAU*u,k=r*(.015+.985*sin(t*PI));
      return [p.clone().add(V(k*cos(a),-r*scale*cos(PI*t),k*sin(a))),C(col,.63+.48*t),w];
    },true);
  }
  function spline(points,n) {
    const curve=new THREE.CatmullRomCurve3(points.map(p=>V(...p)));
    return curve.getPoints(n);
  }

  // The central keel and both shoulders have different curvature. As the
  // tip rolls down the blade twists, lifting one edge above the other.
  function leaf(path,across,width,w0,w1,base,mid,tip,veined=true) {
    const phase=between(0,TAU);
    const sections=path.map((p,i)=>{
      const t=i/(path.length-1);
      const tangent=path[Math.min(path.length-1,i+1)].clone().sub(path[Math.max(i-1,0)]).normalize();
      const b=tangent.clone().cross(across).normalize();
      const a=b.clone().cross(tangent).normalize();
      const h=width*pow(Math.max(.0001,sin(t*PI)),.81)*(1.28-.52*t);
      const spin=.17*sin(t*5+phase)+t*t*.44;
      a.applyAxisAngle(tangent,spin);b.applyAxisAngle(tangent,spin);
      return {p,t,h,a,b,tangent};
    });
    leaves.sheet(veined?6:4,path.length-1,(u,t,i,j)=>{
      const {p,h,a,b,tangent}=sections[j];
      const q=veined?[-1,-.75,-.045,0,.045,.75,1][i]:u*2-1,edge=abs(q);
      const ripple=.09*sin(j*2.5+phase+q)+.08*cos(9*t+phase);
      const point=p.clone().addScaledVector(a,q*h*(1+ripple))
        .addScaledVector(b,h*(.28*edge+.15*sin(t*8+phase)*q-.12*cos(t*5)*edge*edge-(i===3&&veined?.058:0)))
        .addScaledVector(tangent,h*.23*edge);
      const col=mix(C(base),C(mid),Math.min(1,t*1.9));
      col.lerp(C(tip),pow(t,2.4)).multiplyScalar((edge===1?1.15:edge===0?.97:.83)*(q<0?.93:1.05));
      if(veined&&i===3) col.lerp(C(0xe3dc5d),.42+.42*t);
      return [point,col,w0+(w1-w0)*t];
    });
  }

  // Radial holdfast and the two tiers of evergreen leaves.
  tube(leaves,[V(0,0,0),V(0,-.053,0),V(.008,-.117,0),V(-.018,-.164,.013)],
    [.127,.147,.081,.022],[0x21413e,0x356444,0x2b694b,0x31846c],0,.08,14);
  for(let i=0;i<8;i++) {
    const a=i*TAU/8+.14;
    const d=V(cos(a),0,sin(a)),s=V(-sin(a),0,cos(a));
    const p=[V(0,-.061,0),d.clone().multiplyScalar(.149).add(V(0,-.049,0)),
      d.clone().multiplyScalar(.223).addScaledVector(s,.034).add(V(0,-.021,0)),
      d.clone().multiplyScalar(.297).addScaledVector(s,.112)];
    tube(leaves,p,[.053,.041,.019,.004],[0x294335,0x37644e,0x658556,0x95885c],0,.01);
  }
  for(let i=0;i<15;i++) {
    const inner=i>8, a=inner?(i-9)*TAU/6+.54:i*TAU/9+.11;
    const along=V(cos(a),0,sin(a)),cross=V(-sin(a),0,cos(a));
    const reach=inner?between(.24,.41):between(.43,.7);
    const drop=inner?between(.31,.52):between(.15,.37);
    const curl=between(-.19,.19);
    const path=Array.from({length:10},(_,j)=>{
      const t=j/9;
      const r=.048+reach*(.94*t+.22*sin(t*PI));
      return along.clone().multiplyScalar(r).addScaledVector(cross,curl*t*t)
        .add(V(0,-.062-.038*sin(t*PI)-drop*t*t+(inner?-.05:.018)*sin(t*TAU),0));
    });
    leaf(path,cross,inner?.085:.11,0,between(.57,.91),0x103039,
      inner?(i%2?0x236e60:0x266e55):(i%2?0x31865a:0x387d57),inner?0x83bf59:0xb9d753);
  }

  // Coordinates for a descending jug. Each ring tilts farther forwards until
  // the opening is visible from beneath; the basal wings follow its curve.
  const body=[
    [0,0,-12,.023,.023,0x305347],
    [.075,-.019,-10,.075,.063,0x536353],
    [.152,-.036,-4,.141,.124,0x37335a],
    [.243,-.031,7,.202,.182,0x5c2458],
    [.342,-.007,18,.232,.211,0x93224f],
    [.432,.03,32,.229,.203,0xb63149],
    [.498,.092,46,.215,.187,0xc8403f],
    [.552,.161,57,.209,.176,0xce4540],
    [.597,.235,62,.224,.188,0xef5b3d],
    [.62,.293,65,.247,.211,0xcf3942]
  ];
  function trap(origin,yaw,size,roll,bud) {
    const transform=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,yaw,roll,'YXZ'));
    const toWorld=p=>p.multiplyScalar(size).applyQuaternion(transform).add(origin);
    const w0=.135+.16*size,w1=.48+.23*size;
    const weight=t=>w0+t*(w1-w0);
    function jug(ring,a,push=0) {
      const [down,z,angle,rx,ry]=body[ring], tilt=angle*PI/180;
      const lobe=.013*cos(8*a+.37*ring)+.021*sin(a*3-.29*ring);
      const dx=(rx*(1+lobe)+push)*cos(a),b=(ry*(1+lobe)+push)*sin(a);
      return V(dx,-down+sin(tilt)*b,z+cos(tilt)*b);
    }
    pitcher.sheet(24,body.length-1,(t,f,i,j)=>{
      const a=t*TAU,shade=.91+.13*cos(8*a+j*.37)+.1*sin(5*a+j*.16);
      const col=C(body[j][5],shade);
      if(i%3===0) col.lerp(C(0xffb547),.07+.11*f);
      if(bud) col.lerp(C(0x7c325d),.21);
      return [toWorld(jug(j,a)),col,weight(f)];
    },true);
    // Narrow frilled wings, two on the throat and one keel along the back.
    for(const [theta,front] of [[.61,true],[PI-.61,true],[1.5*PI,false]]) {
      pitcher.sheet(2,14,(t,f,i,j)=>{
        const k=2.2+6.64*f,lo=Math.floor(k);
        const a=theta+.05*sin(f*5)+.045*t*sin(13*f)+(theta>PI*.5?-1:1)*.204*(t-.6);
        const rise=sin(f*PI)*(front?.043:.028)*t*(j%2?.85:1.48);
        const pt=mix(jug(lo,a,rise-.006),jug(lo+1,a,rise-.006),k-lo);
        pt.y+=rise*.67;
        const shade=mix(C(front?0x8b1a45:0x442742),C(front?0xffb64c:0xeb7a46),pow(t,1.55));
        return [toWorld(pt),shade,weight(k/9)+t*.04];
      });
    }
    for(let i=0;i<(bud?3:6);i++) {
      const a=TAU*i/(bud?3:6)+.29;
      const path=Array.from({length:6},(_,j)=>{
        const t=j/5,k=t*3.6,lo=Math.floor(k);
        const theta=a+.17*sin(t*3);
        const offset=sqrt(sin(t*PI))*.043-.005+t*t*.037;
        return toWorld(mix(jug(lo,theta,offset),jug(lo+1,theta,offset),k-lo));
      });
      leaf(path,V(-sin(a),0,cos(a)).applyQuaternion(transform),size*.076,w0,weight(.4)+.11,
        0x194d47,0x34835f,0xb9c54d,false);
    }
    const angle=65*PI/180;
    const mouth=V(0,-.62,.293),normal=V(0,-cos(angle),sin(angle)),up=V(0,sin(angle),cos(angle));
    const squash=bud?.86:.94;
    function opening(a,r,depth=0) {
      const distort=1+.016*sin(3*a+.5)+.012*cos(5*a);
      return mouth.clone().addScaledVector(X,cos(a)*r*.242*distort)
        .addScaledVector(up,sin(a)*r*.206*distort*squash)
        .addScaledVector(normal,depth+.01*cos(2*a)*r);
    }
    // The waxy, rolled lip carries strong radial costae and a pale inner rail.
    const rim=[[.909,-.042,0x6b153d],[1.09,-.031,0xad1540],[1.153,-.003,0xe4344e],
      [1.126,.026,0xff6953],[1.037,.047,0xffbc60],[.934,.044,0xff8541],
      [.855,.025,0xdc3133],[.843,.008,0x7f1e3a]];
    pitcher.sheet(60,rim.length-1,(t,f,i,j)=>{
      const a=t*TAU,[r,d,col]=rim[j];
      const ridge=sin(f*PI)*(i%2?.005:-.0034);
      const p=opening(a,r+ridge*1.4,d+ridge);
      const tint=C(col,i%2?1.13:.65);
      if(i%6===2) tint.lerp(C(0x8f103b),.54);
      return [toWorld(p),tint,w1];
    },true);
    const throat=[[.87,.013,0x9b293c],[.81,-.009,0x87234a],[.702,-.056,0x641837],
      [.566,-.087,0x381532],[.397,-.117,0x231b3b],[.19,-.132,0x142138],[0,-.135,0x121e30]];
    pitcher.sheet(30,throat.length-1,(t,f,i,j)=>{
      const [r,d,col]=throat[j],a=TAU*t;
      const pt=opening(a,r,d+.004*sin(9*a)*sin(f*PI)*r);
      const tint=C(col,.87+.16*cos(10*a+1.3*f));
      return [toWorld(pt),tint,w1-.06*f];
    },true);
    // Hooked teeth, rooted in the peristome and curving into the trap.
    const n=bud?12:16;
    for(let i=0;i<n;i++) {
      const a=(i+.5+.091*cos(3*i))*TAU/n;
      const length=(i%2===0?.375:.228)*between(.78,1.26)*(1+.36*Math.max(0,sin(a)));
      const path=[opening(a,.949,.027),opening(a,.867,.055),
        opening(a+.021,.81-length*.34,.071),opening(a+.052,.88-length,.032)];
      const r=size*(i%2===0?.021:.016)*between(.9,1.09);
      tube(fang,path.map(toWorld),[r*.95,r,r*.66,.00055*size],
        [0xb56332,0xe8b45c,0xffe89d,0xfff8d4],w1,w1+.04,6);
    }
    // Reflexed lower lid with a midrib and a scalloped, nectar-bearing edge.
    function lid(q,t) {
      const wide=.02+.172*pow(sin(t*PI),.72)*(.81+.4*t);
      const closed=bud?.27:1;
      const y=-.192-(.186*t+.017*sin(t*PI))*closed+(1-closed)*.103*t;
      const z=-.021+.284*t-.1*t*t+.052*sin(PI*t);
      return mouth.clone().addScaledVector(up,y+wide*.22*q*q)
        .addScaledVector(normal,z-.061*q*q*sin(t*PI)+.019*cos(q*PI*3)*sin(t*PI))
        .addScaledVector(X,wide*q*(1+.06*sin(t*21))-.022*t*t);
    }
    pitcher.sheet(10,10,(u,t,i,j)=>{
      const q=u*2-1;
      const color=mix(C(0x78173c),C(0xda3248),t);
      color.lerp(C(0xffbc54),pow(abs(q),7));
      if(i===5) color.lerp(C(0xff8145),.45);
      if(j===10) color.lerp(C(0xffbe66),.66);
      return [toWorld(lid(q,t)),color,w1+.28*t];
    });
    for(const s of [-1,1]) {
      for(let i=0;i<(bud?2:4);i++) {
        const t=.34+i*.147;
        const p=lid(.56*s,t).addScaledVector(normal,.003);
        bead(nectar,toWorld(p),size*(i===1?.013:.008),0xd4f75a,w1+.28*t);
      }
    }
    // Pearls of lure sap cling to the inner wall and the two cheek ridges.
    for(let i=0;i<(bud?3:6);i++) {
      const a=.76*PI+i*.218+(i>2?.57:0);
      const r=.628+.052*cos(i*4.63);
      const pt=opening(a,r,-.075+.011*cos(i*4.63));
      bead(nectar,toWorld(pt),size*between(.007,.014),i%2?0x87e864:0xe1fa60,w1-.02,1.16);
    }
    for(let j=0;j<(bud?4:9);j++) {
      const a=.44+TAU*j/(bud?4:9),k=j%3+3;
      const pt=jug(k,a,-.0045);
      bead(nectar,toWorld(pt),size*between(.008,.014),0xc7f462,weight(k/9),1.14);
    }
    for(const s of [-1,1]) {
      const a=s===1?-.36:PI+.34, base=toWorld(opening(a,1.06,.037));
      const len=(s<0?.068:.114)*size;
      const drop=base.clone().add(V(.004*s,-len,.021));
      const path=[base,mix(base,drop,.2).add(V(0,0,.011*size)),mix(base,drop,.68),mix(base,drop,.86),drop];
      tube(nectar,path,[.013*size,.011*size,.005*size,.014*size,.001*size],
        [0xffe643,0xd9ef46,0x9fdb38,0xc4fa4e,0xecfb6b],w1,w1+.09,7);
    }
  }

  const traps=[
    [[.055,-.49,.086],-.032,1,.081,false,[[-.08,-.17,.021],[-.123,-.29,.027],[.007,-.401,.092]]],
    [[-.427,-.316,-.039],-.491,.737,-.11,false,[[-.18,-.103,-.041],[-.341,-.136,-.068],[-.432,-.208,-.077]]],
    [[.416,-.25,-.108],1.35,.61,.138,true,[[.146,-.089,-.048],[.322,-.095,-.116],[.405,-.156,-.108]]]
  ];
  for(const [end,yaw,size,roll,bud,control] of traps) {
    const stem=spline([[0,-.056,0],...control,end],12);
    stem.push(V(...end).add(V(0,-.041*size,-.009*size)));
    const radii=stem.map((p,i)=>size*(.033+.008*cos(i*.6)-.004*pow(i/12,5)));
    tube(leaves,stem,radii,stem.map((_,i)=>i<4?0x1e5449:i<10?0x2d7953:0x427948),0,.135+.16*size,9);
    for(let j=0;j<3;j++) {
      const k=5+j*2;
      const s=j%2?1:-1;
      const p=stem[k];
      const dir=V(.12*s*size,.057*size,.04*size);
      tube(leaves,[p,p.clone().addScaledVector(dir,.51),p.clone().add(dir)],
        [.018*size,.015*size,.001],[0x1a5345,0x62934b,0xd6d069],.21*k/12,.33,5);
    }
    trap(V(...end),yaw,size,roll,bud);
  }
  // The search tendrils coil back upon themselves between the larger traps.
  for(const s of [-1,1]) {
    const length=s>0?1.012:.592;
    const x=s>0?.452:-.739;
    const path=spline([[0,-.069,-.13],[x*.51,-.158,-.19],[x*(s>0?.61:.792),-.289,-.13],
      [x*(s>0?.78:.909),-length*.64,-.093],[x-.074*s,-length+.104,.021],
      [x-.066*s,-length+.03,.072],[x-.012*s,-length,.09],[x+.05*s,-length+.024,.108],
      [x+.079*s,-length+.081,.117],[x+.049*s,-length+.132,.107],
      [x-.004*s,-length+.13,.09],[x-.029*s,-length+.096,.072]],36);
    tube(leaves,path,path.map((_,i)=>.019*(1-.85*i/36)),
      path.map((_,i)=>i<9?0x266449:i<19?0x58974c:0xa9cc4d),0,.94,6);
  }
  leaves.finish();pitcher.finish();fang.finish();nectar.finish();
  return root;
}

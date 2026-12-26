import * as THREE from 'three';

// 낮은 축대 모서리. Join the two 0.6 m wide end faces at (-2,0,0) and
// (0,0,-2). The origin is the intersection of the wall axes at grade.
// Three bonded stone courses and one projecting coping course, 1 m overall.
export const view = [0.94, 0.80, 1.12];

export function createProp() {
  const root = new THREE.Group();
  root.name = '낮은 축대 모서리';
  let seed = 2912911;
  const random = () => (seed = Math.imul(seed,1664525)+1013904223 >>> 0)/4294967296;
  const range = (a,b) => a+(b-a)*random();
  const V = (x,y,z) => new THREE.Vector3(x,y,z);
  const col = (c,t=1) => new THREE.Color(c).multiplyScalar(t);
  const pick = a => a[Math.floor(random()*a.length)];

  // Broken angular washes and sparse, paired light/dark flecks in the stone.
  function limestone(){
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 512;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#f3f2ef';
    ctx.fillRect(0,0,512,512);
    function wash(x,y,rx,ry,color) {
      const phase=range(0,6.28), pts=[];
      for (let i=0;i<9;i++){
        const a=phase+i*2*Math.PI/9, t=range(.55,1.2);
        const dx=Math.cos(a)*rx*t;
        pts.push([dx,Math.sin(a)*ry*t+.18*dx]);
      }
      for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){
        const u=x+j*512, v=y+k*512;
        if(u+rx*1.3<0 || u-rx*1.3>512 || v+ry*1.3+rx*.25<0 || v-ry*1.3-rx*.25>512)continue;
        ctx.beginPath();
        pts.forEach(([a,b])=>ctx.lineTo(u+a,v+b));
        ctx.closePath();
        ctx.fillStyle=color;
        ctx.fill();
      }
    }
    for(let i=0;i<800;i++){
      const r=range(6,65);
      wash(range(0,512),range(0,512),r,range(.16,.8)*r,
        pick(['#ffeabf14','#766a5810','#65707511','#ffffff61','#ffffff74']));
    }
    for(let i=0;i<900;i++){
      const x=range(0,512), y=range(0,512), r=range(.5,4);
      wash(x,y+r*.5,r,r*.42,'#ffffff75');
      wash(x,y,r,r*.55,'#62594c28');
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
    texture.colorSpace=THREE.SRGBColorSpace;
    texture.name='Painted mineral blooms and tool pits';
    return texture;
  }
  function batch(name,params={}) {
    const p=[], c=[], uv=[];
    const ab=V(), ac=V(), n=V();
    let u=0, v=0;
    return {
      offset(){ u=random(); v=random(); },
      face(a,b,d,ca,cb=ca,cd=ca) {
        n.crossVectors(ab.subVectors(b,a),ac.subVectors(d,a));
        const top=Math.abs(n.y)>Math.max(Math.abs(n.x),Math.abs(n.z));
        for (const t of [a,b,d]){
          p.push(t.x,t.y,t.z);
          uv.push(u+(top || Math.abs(n.z)>Math.abs(n.x)?t.x:t.z)*.88,v+(top?t.z:t.y)*.88);
        }
        c.push(ca.r,ca.g,ca.b,cb.r,cb.g,cb.b,cd.r,cd.g,cd.b);
      },
      finish(){
        const g=new THREE.BufferGeometry();
        g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
        g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
        g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
        g.computeVertexNormals();
        const mesh=new THREE.Mesh(g,new THREE.MeshStandardMaterial({name,vertexColors:true,roughness:.94,...params}));
        mesh.name=name;
        root.add(mesh);
      }
    };
  }
  const rock=batch('Weathered, hand dressed limestone',{map:limestone()});
  const moss=batch('Sage and chartreuse wall moss',{side:THREE.DoubleSide});
  function panel(a,b,c,d,ca,cb=ca,cc=ca,cd=ca){
    rock.face(a,b,c,ca,cb,cc);
    rock.face(a,c,d,ca,cc,cd);
  }
  // Continuous recessed bedding. Use a single L outline to keep both ends flush.
  const e=.238, core=[[-1.94,-e],[-e,-e],[-e,-1.94],[e,-1.94],[e,e],[-1.94,e]];
  const bed=col('#625f55');
  const lo=core.map(([x,z])=>V(x,0,z)), hi=core.map(([x,z])=>V(x,.943,z));
  for(let i=0;i<6;i++){
    const j=(i+1)%6;
    panel(lo[i],hi[i],hi[j],lo[j],bed);
  }
  for (const [i,j,k] of [[0,1,4],[0,4,5],[1,2,3],[1,3,4]]) {
    rock.face(lo[i],lo[j],lo[k],bed);
    rock.face(hi[i],hi[k],hi[j],bed);
  }

  const stones=['#918a7f','#9a9284','#a59a87','#8f9093','#b09c81','#938574','#a1a09b','#85827d'];
  const caps=['#afa697','#afa590','#b5aa96','#aba18c'];
  function block(alongZ, start, end, y0, y1, cap) {
    const w=(end-start)*.5, mid=(end+start)*.5;
    const h=cap?.3:range(.269,.285);
    const color=col(pick(cap?caps:stones),range(.99,1.065));
    const bevel=cap?.021:.027;
    const bottom=y0===0?0:y0+.003, top=y1-.002;
    const variation=cap?.003:.007;
    const outline=[];
    const corners = Array.from({length:4},()=>range(.022,.056));
    for(let s=0;s<4;s++){
      const half=s%2?h:w, len=2*half, count=Math.max(3,Math.round(len/.129));
      for(let i=0;i<=count;i++){
        const t=i===0?corners[s]:i===count?len-corners[(s+1)%4]:len*(i+range(-.22,.22))/count;
        const a=t-half;
        let x=[a,w,-a,-w][s], z=[-h,a,h,-a][s];
        const dx=s===1?1:s===3?-1:0, dz=s===0?-1:s===2?1:0;
        const cut=range(0,.006), chip=random()<.12?range(.009,.031):0;
        const limit=i===0?corners[s]*.7:i===count?corners[(s+1)%4]*.7:bevel*2;
        const upper=Math.min(limit,range(.7,1.21)*bevel+chip);
        const lower=Math.min(limit,range(.74,1.18)*bevel);
        const bottomY=y0===0?0:bottom+range(0,variation);
        const topY=cap?1-range(0,.004):top-range(0,variation);
        const tone=range(.94,1.06);
        function point(inset,y,lum) {
          const rx=s===3 && start===-2 ? -w : x-dx*(cut+inset), rz=z-dz*(cut+inset);
          const pos=alongZ?V(-rz,y,mid+rx):V(mid+rx,y,rz);
          const age=.72+.28*Math.min(1,y/.26);
          return {pos,c:color.clone().multiplyScalar(lum*age*tone)};
        }
        outline.push([
          point(lower,bottomY,.61), point(lower*.25,bottomY+lower*.37,.78),
          point(0,bottomY+lower,.92),
          point(range(0,.004),topY-upper,1.025),
          point(upper*.24,topY-upper*.34,1.105),
          point(upper,topY,1.045)
        ]);
      }
    }
    rock.offset();
    const base=alongZ?V(0,bottom,mid):V(mid,bottom,0);
    const crown=alongZ?V(0,top,mid):V(mid,top,0);
    for(let i=0;i<outline.length;i++){
      const a=outline[i], b=outline[(i+1)%outline.length];
      for(let j=0;j<5;j++){
        const A=a[j], B=a[j+1], C=b[j+1], D=b[j];
        panel(A.pos,B.pos,C.pos,D.pos,A.c,B.c,C.c,D.c);
      }
      rock.face(base,a[0].pos,b[0].pos,color.clone().multiplyScalar(.6),a[0].c,b[0].c);
      rock.face(crown,b[5].pos,a[5].pos,color,b[5].c,a[5].c);
    }
  }
  const courses=[
    [0,.279,[-2,-1.14,-.41,.28],[-2,-1.47,-.82,-.288]],
    [.279,.565,[-2,-1.26,-.89,-.288],[-2,-1.02,-.34,.28]],
    [.565,.84,[-2,-1.53,-.82,-.27,.28],[-2,-1.31,-.68,-.288]],
    [.84,1,[-2,-1.19,-.706,-.306],[-2,-1.52,-.778,-.294,.3]]
  ];
  for(const [a,b,xs,zs] of courses){
    for(const edges of [xs,zs]){
      for(let i=1;i<edges.length;i++){
        block(edges===zs,edges[i-1]+(i>1?.003:0),edges[i]-(i<edges.length-1?.003:0),a,b,b===1);
      }
    }
  }
  // Small cushions grow from open seams, concentrated in damp spots.
  function cushion(origin,r,stems) {
    const c=col(pick(['#677536','#566632','#70813d','#5b692e']));
    const ring=[];
    for(let i=0;i<7;i++){
      const a=2*Math.PI*i/7;
      ring.push(origin.clone().add(V(Math.cos(a)*r,range(-.2,.2)*r,Math.sin(a)*r*.82)));
    }
    const apex=origin.clone().add(V(0,r*.78,0));
    const foot=origin.clone().add(V(0,-r*.72,0));
    const dark=c.clone().multiplyScalar(.59);
    for(let i=0;i<7;i++){
      const a=ring[i], b=ring[(i+1)%7];
      moss.face(apex,b,a,c.clone().multiplyScalar(1.41),c,c);
      moss.face(foot,a,b,dark,c,c);
    }
    if(stems)for(let i=0;i<7;i++){
      const a=i*2.4, d=range(.02,.072), t=range(.036,.072);
      const left=V(-Math.sin(a),0,Math.cos(a)).multiplyScalar(range(.006,.013));
      const tip=origin.clone().add(V(d*Math.cos(a),t,d*Math.sin(a)));
      const m=origin.clone().lerp(tip,.51).add(V(0,.012,0));
      const light=col('#bcc867');
      for (const s of [-1,1]){
        const side=m.clone().addScaledVector(left,s);
        moss.face(origin,side,m,dark,c,c);
        moss.face(m,side,tip,c,c,light);
      }
    }
  }
  function patch(a,b,amount,n=10,tuft=false){
    for(let i=0;i<n;i++){
      const t=i/n, r=amount*(.36+.64*Math.sin(t*Math.PI))*range(.64,1.08);
      const origin=V(...a).lerp(V(...b),t).add(V(range(-.008,.008),range(-.006,.006),range(-.007,.007)));
      cushion(origin,r,tuft && i===Math.floor(n*.5));
    }
  }
  patch([-.306,.991,-.09],[-.306,.991,.27],.039,14,true);
  patch([-.706,.991,-.27],[-.706,.991,-.17],.025,6);
  patch([-.08,.992,-1.52],[.26,.992,-1.52],.033,14,true);
  patch([-.27,.991,-.778],[-.19,.99,-.778],.028,5);
  patch([-1.68,.279,.263],[-1.26,.279,.263],.035,17);
  patch([-.58,.566,.26],[-.18,.564,.26],.035,15);
  patch([.264,.561,-.89],[.264,.561,-.61],.031,13);
  patch([.263,.278,-.27],[.263,.278,.12],.038,16);
  patch([-.268,.562,-1.85],[-.268,.562,-1.51],.032,13);
  patch([-.91,.277,-.269],[-.74,.277,-.269],.035,8);
  rock.finish();
  moss.finish();
  return root;
}

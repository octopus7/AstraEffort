import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.55,.30,1];

// 4 m straight garden fence, copings flush at X = +/- 2 m.
// Z = 0 marks the post centres. Pickets face the street at +Z.
export function createProp(){

  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const mat=(name,color,metalness=0,roughness=.77)=>new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  // Keep each finish in one draw call, including small rivets and mouldings.
  const parts=new Map();
  function add(g,m,x=0,y=0,z=0) {
    g.translate(x,y,z);
    if(!parts.has(m)) parts.set(m,[]);
    parts.get(m).push(g.index?g.toNonIndexed():g);
  }
  function finish(){
    const group=new THREE.Group();
    for(const [m,gs] of parts){
      const mesh=new THREE.Mesh(mergeGeometries(gs),m);
      mesh.name=m.name;
      group.add(mesh);
    }
    return group;
  }
  // Plane-cut arrises, including a triangular mitre at each corner.
  function hewn(w,h,d,r){
    if(!r)return new THREE.BoxGeometry(w,h,d);
    const a=[w/2,h/2,d/2],pos=[],uv=[];
    function face(...p){
      const [v,b,c]=p.map(q=>V(...q));
      if(b.sub(v).cross(c.sub(v)).dot(v)<0)p.reverse();
      for(const i of p.length===4?[0,1,2,0,2,3]:[0,1,2]){
        const [x,y,z]=p[i]; pos.push(x,y,z);
        uv.push(.5+x/w+.04*z/d,.5+y/h+.04*z/d);
      }
    }
    const pt=(i,s)=>a.map((n,k)=>(n-(i===k?0:r))*s[k]);
    const signs=[-1,1];
    for(let i=0;i<3;i++){
      const j=(i+1)%3,k=(i+2)%3;
      for(const t of signs){
        const s=[1,1,1]; s[i]=t;
        const ring=[];
        for(const [u,v] of [[1,1],[1,-1],[-1,-1],[-1,1]]){
          s[j]=u;s[k]=v;ring.push(pt(i,s));
        }
        face(...ring);
        for(const u of signs){
          s[j]=u;s[k]=1; const p=pt(i,s),q=pt(j,s);
          s[k]=-1; face(p,q,pt(j,s),pt(i,s));
          if(i===0)for(const v of signs){s[k]=v;face(pt(0,s),pt(1,s),pt(2,s));}
        }
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.computeVertexNormals();
    return g;
  }
  function box(m,x,y,z,w,h,d,r=.004,rz=0){
    add(hewn(w,h,d,r).rotateZ(rz),m,x,y,z);
  }

  // Eight cuts from the same plank stock. The annual rings deflect around
  // knots. Short, split fibres collect at the damp bottom of each board.
  function timberMap(){
    if(typeof document==='undefined') return null;
    const c=document.createElement('canvas');
    c.width=c.height=1024;
    const ctx=c.getContext('2d');
    let seed=40079;
    function rnd(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;}
    const shade=ctx.createLinearGradient(0,0,0,1024);
    shade.addColorStop(0,'#fffefb');shade.addColorStop(.6,'#efe9df');
    shade.addColorStop(.89,'#d2c4b0');shade.addColorStop(1,'#948477');
    ctx.fillStyle=shade;ctx.fillRect(0,0,1024,1024);
    for(let slab=0;slab<8;slab++){
      ctx.save();ctx.translate(slab*128,0);
      ctx.beginPath();ctx.rect(0,0,128,1024);ctx.clip();
      const knotX=22+81*rnd(),knotY=126+774*rnd(),strength=.55+rnd()*.65;
      for(let i=0;i<133;i++){
        const a=rnd()*157-14,b=rnd()*1134-195,l=56+422*rnd(),q=1.3+7*rnd();
        const drift=rnd()*10-5;
        ctx.beginPath();
        for(let j=0;j<=20;j++){
          const y=b+l*j/20;
          const d=(a-knotX)/22,r=(y-knotY)/62;
          const x=a+3*Math.sin(y/82+slab)+Math.sin(y/22+q)+drift*j/20+
            Math.sign(d)*Math.exp(-d*d-r*r)*21*strength;
          if(!j)ctx.moveTo(x,y);else ctx.lineTo(x,y);
        }
        ctx.lineWidth=rnd()<.18?4+7*rnd():.5+2.2*rnd();
        ctx.strokeStyle=rnd()<.56?'rgba(84,44,20,.127)':'rgba(255,249,213,.29)';
        ctx.stroke();
      }
      for(let j=0;j<5;j++){
        ctx.beginPath();
        ctx.ellipse(knotX,knotY,2+3*j*strength,6+j*6.5*strength,-.08,.21,Math.PI*2);
        ctx.strokeStyle='rgba(92,54,37,.35)';ctx.lineWidth=j===1?5:1.8;ctx.stroke();
      }
      for(let j=0;j<39;j++){
        const x=rnd()*128,y=rnd()<.65?1024:0,len=(rnd()**2)*112+27;
        ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+1+rnd()*5,y);
        ctx.lineTo(x+rnd()*3,y+(y===0?len:-len));
        ctx.fillStyle='rgba(81,52,29,.19)';ctx.fill();
      }
      ctx.restore();
    }
    const texture=new THREE.CanvasTexture(c);
    texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;
    return texture;
  }
  const grain=timberMap();
  function wood(name,col){
    const m=mat(name,col,0,.84);
    m.map=grain;
    return m;
  }
  function plankUV(g,w,h,slab,bottom=-h/2){
    const {position:p,uv}=g.attributes;
    for(let i=0;i<p.count;i++){
      const u=THREE.MathUtils.clamp(p.getX(i)/w+.5,.015,.985);
      const v=THREE.MathUtils.clamp((p.getY(i)-bottom)/h,.008,.992);
      uv.setXY(i,((slab%8)+u)/8,v);
    }
    return g;
  }

  const pi=Math.PI;
  const palings=['#c68d57','#c18551','#daa469','#cb945a','#bd7e47'].map((c,i)=>wood('Weathered cedar '+(i+1),c));
  const rail=wood('Chestnut rails','#885434');
  const paint=wood('Worn carriage green paint','#3f7977');
  const foot=mat('Pitch at the post foot','#424845');
  const rim=mat('Painted cap moulding','#699592',.16,.68);
  const cap=mat('Sheet copper with a green patina','#386866',.4,.53);
  const iron=mat('Cut iron nail heads','#4c4741',.62,.47);
  const rust=mat('Oxide bleed','#7f5034',.19,.82);
  const brass=mat('Brass coach screws','#bb8346',.63,.48);
  function screw(x,y,z,side=1,r=.012){
    add(new THREE.CylinderGeometry(r*1.42,r*1.46,.004,9).rotateX(side*pi/2),rust,x,y,z);
    add(new THREE.CylinderGeometry(r*.81,r,.008,7).rotateX(side*pi/2),iron,x,y,z+side*.004);
  }
  // A deep arris and a small flat on each tip keep the crest readable.
  function paling(x,h,w,z,i){
    const b=.057+.013*Math.cos(i*3.74),l=h-b,t=w/2-.005;
    const shape=new THREE.Shape();
    shape.moveTo(-t,.009);
    shape.lineTo(-t+.009,0);shape.lineTo(t-.009,0);
    shape.lineTo(t,.009);shape.lineTo(t,l-.103);
    shape.lineTo(t-.017,l-.09);shape.lineTo(t-.017,l-.069);
    shape.quadraticCurveTo(t-.011,l-.05,.009,l);
    shape.lineTo(-.009,l);shape.quadraticCurveTo(-t+.011,l-.05,-t+.017,l-.069);
    shape.lineTo(-t+.017,l-.09);shape.lineTo(-t,l-.103);shape.closePath();
    const g=new THREE.ExtrudeGeometry(shape,{depth:.037,bevelThickness:.005,bevelSize:.0045,bevelSegments:1,curveSegments:3});
    const tilt=.009*Math.sin(i*7.125);
    add(plankUV(g,w,l,i,0).rotateZ(tilt),palings[(i*13+Math.floor(i/3))%5],x,b,z);
    for(const y of [.271,.907]){
      const dx=.026*(i%2?1:-1)*(y<.5?1:-1);
      screw(x+dx-(y-b)*Math.sin(tilt),y,z+.042);
    }
  }
  for(let i=0;i<3;i++){
    const x=(i-1)*1.885,h=i===1?1.555:1.488;
    add(plankUV(hewn(.169,h,.169,.009),.169,h,3*i),paint,x,h/2,0);
    box(foot,x,.067,0,.177,.134,.177,.008);
    box(cap,x,.141,0,.184,.031,.184,.005);
    box(rim,x,h-.114,0,.181,.041,.181,.006);
    box(cap,x,h-.036,0,.183,.041,.183,.006);
    box(rim,x,h,0,.23,.055,.23,.008);
    add(new THREE.CylinderGeometry(.023,.158,.093,4,1,false,pi/4),cap,x,h+.071,0);
    box(rim,x,h+.119,0,.044,.022,.044,.005);
    for(const s of [-1,1]){
      for(const y of [.271,.907]){
        box(cap,x,y,s*.089,.078,.078,.014,.006,pi/4);
        add(new THREE.CylinderGeometry(.023,.024,.017,6).rotateX(s*pi/2),brass,x,y,s*.101);
      }
    }
  }
  for(const side of [-1,1]){
    const mid=side*.9425;
    for(const y of [.27,.908]){
      const beam=plankUV(hewn(.12,1.733,.076,.005),.12,1.733,y>.7?5:2);
      add(beam.rotateZ(pi/2),rail,mid,y,-.009);
      for(const s of [-1,1]){
        const x=mid+s*.807;
        box(cap,x,y,-.053,.101,.085,.015,.006);
        screw(x,y,-.062,-1,.017);
      }
    }
    const run=1.55,rise=.49;
    const length=Math.hypot(run,rise);
    const batten=plankUV(hewn(.086,length,.059,.004),.086,length,side+6);
    add(batten.rotateZ(-side*Math.atan2(run,rise)),rail,mid,.588,-.001);
    for(const s of [-1,1])screw(mid+side*s*.74,.588+s*.232,-.032,-1);
    for(let i=0;i<9;i++){
      const n=i+(side===1?9:0);
      const x=mid+(i-4)*.189+.004*Math.sin(n*3.23);
      const h=1.161+.195*((i-4)/4)**2+.021*Math.sin(4.17*n);
      paling(x,h,.147+.008*Math.cos(n*4.58),.034+.002*Math.cos(n*13.22),n);
    }
  }
  // Thin climbing ivy winds up two of the posts, curling round the rails.
  const stem=mat('Woody ivy stems','#646039');
  const leaf=['#436630','#6a853c','#527737','#829349','#385d39'].map((c,i)=>{
    const m=mat('Ivy blade '+(i+1),c,0,.75);
    m.side=THREE.DoubleSide;return m;
  });
  let seed=327665;
  const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  function sprig(p,side,angle,length){
    const rad=length*(.81+.42*rnd());
    const root=V(p.x+.022*Math.sin(angle),p.y-.022*Math.cos(angle),p.z+.018*side);
    const ridge=.08+rnd()*.28;
    function xy(u,v,fold){
      const x=u*rad,y=v*length;
      return V(root.x+x*Math.cos(angle)+y*Math.sin(angle),root.y+x*Math.sin(angle)-y*Math.cos(angle),root.z+side*length*fold);
    }
    const points=[[0,0,0],[-.39,-.13,.07],[-.55,.14,.13],[-.38,.23,.144],
      [-.64,.56,.03],[-.28,.55,.14],[0,1,.08],[.28,.55,.14],[.64,.56,.03],[.38,.23,.144],[.55,.14,.13],[.39,-.13,.07]];
    const a=xy(0,.39,ridge);
    const pos=[],uv=[];
    for(let i=0;i<points.length;i++){
      const b=xy(...points[i]),c=xy(...points[(i+1)%points.length]);
      for(const v of [a,b,c]){pos.push(v.x,v.y,v.z);uv.push(0,0);}
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.computeVertexNormals();
    add(g,leaf[Math.floor(leaf.length*rnd())]);
    add(new THREE.TubeGeometry(new THREE.LineCurve3(p,root),1,.003,4),stem);
  }
  function trail(points,side,count){
    const curve=new THREE.CatmullRomCurve3(points.map(p=>V(...p)));
    add(new THREE.TubeGeometry(curve,count*2,.006,5),stem);
    for(let i=0;i<count;i++){
      const t=(i+.08)/count;
      const r=(.071+.049*rnd())*(1-t*.47);
      const p=curve.getPointAt(t);
      const angle=(i%2?1:-1)*(.53+.86*rnd());
      sprig(p,side,angle,r);
      if(i%3===0)sprig(p,side,-angle-.65,.83*r);
    }
  }
  trail([[-1.82,.13,.12],[-1.73,.43,.137],[-1.88,.77,.14],[-1.79,.97,.128],
    [-1.91,1.15,.125],[-1.834,1.41,.115]],1,26);
  trail([[-1.83,.765,.137],[-1.65,.925,.107],[-1.48,.906,.132],[-1.266,.71,.104],
    [-1.046,.692,.127],[-.792,.801,.1]],1,21);
  trail([[-1.735,.38,.14],[-1.547,.513,.113],[-1.353,.309,.129],[-1.117,.248,.107]],1,12);
  trail([[1.775,.174,.119],[1.871,.496,.133],[1.715,.629,.11],[1.52,.468,.113],
    [1.336,.542,.092]],1,17);
  trail([[-1.87,.224,-.114],[-1.787,.412,-.124],[-1.896,.567,-.129],[-1.768,.893,-.12],
    [-1.66,1.039,-.102],[-1.429,.955,-.088]],-1,17);
  trail([[1.839,.127,-.117],[1.727,.382,-.093],[1.505,.281,-.108],[1.293,.348,-.11]],-1,13);
  return finish();
}

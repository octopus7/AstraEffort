import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// 깨진 박공. Four metre bearing at y=0, +Z faces out.
// The chipped wall is .38 m thick, with a .68 m drip edge on both facades.
export const view=[.42,.34,1];
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const C=c=>new THREE.Color(c);
const tau=Math.PI*2;

function wash(rand){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=512;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#eae7e4';ctx.fillRect(0,0,512,512);
  for(let j=0;j<3;j++)for(let i=0;i<[420,1100,1800][j];i++){
    const x=rand()*512,y=rand()*512,r=(rand()*.85+.15)*[54,12,2.6][j];
    const h=r*(rand()*.62+.19), shade=rand()>.47;
    ctx.fillStyle=shade?'rgba(255,255,255,.26)':'rgba(105,83,64,'+[.048,.076,.19][j]+')';
    ctx.beginPath();
    for(let k=0;k<=8;k++){
      const a=k*tau/8;
      ctx.lineTo(x+Math.cos(a)*r*(.5+rand()*.62),y+Math.sin(a)*h);
    }
    ctx.fill();
  }
  const tex=new THREE.CanvasTexture(canvas);
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  tex.colorSpace=THREE.SRGBColorSpace;
  return tex;
}
function shrink(loop,r){
  return loop.map((p,i)=>{
    const a=loop[(i+loop.length-1)%loop.length],b=loop[(i+1)%loop.length];
    const d=p.clone().sub(a),e=b.clone().sub(p);
    const limit=.37*Math.min(d.length(),e.length());
    d.normalize();e.normalize();
    const offset=new THREE.Vector2(-d.y-e.y,d.x+e.x).multiplyScalar(r/Math.max(.12,1+d.dot(e)));
    return p.clone().add(offset.clampLength(0,limit));
  });
}
export function createProp(){
  let seed=221;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const root=new THREE.Group();
  const chalk=new THREE.MeshStandardMaterial({name:'Pitted limestone, lime mortar and fired coping',map:wash(rand),vertexColors:true,roughness:.96});
  const verdure=new THREE.MeshStandardMaterial({name:'Ivy, trailing stems and tufted moss',vertexColors:true,roughness:.77,side:THREE.DoubleSide});
  const rock=[],ivy=[];
  function collect(g,arr,c){
    if(!g.attributes.color){
      const rgb=new Float32Array(g.attributes.position.count*3);
      for(let i=0;i<rgb.length;i+=3)c.toArray(rgb,i);
      g.setAttribute('color',new THREE.BufferAttribute(rgb,3));
    }
    arr.push(g.index?g.toNonIndexed():g);
  }
  function face(arr,v,colors){
    const g=new THREE.BufferGeometry(),xyz=[],uv=[],rgb=[];
    v.forEach((p,i)=>{
      xyz.push(p.x,p.y,p.z);colors[i].toArray(rgb,i*3);
      uv.push((p.x+p.z*.73)*1.36,(p.y+p.z*.52)*1.36);
    });
    g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.computeVertexNormals();
    arr.push(g);
  }
  // Hand-cut coursing. Each stone has its own broken arrises and bevel tint.
  function block(poly,depth,color,r=.02,joint=.005,offset=0){
    let ring=poly.map(p=>new THREE.Vector2(...p));
    if(THREE.ShapeUtils.isClockWise(ring))ring.reverse();
    ring=shrink(ring,joint);
    const eased=shrink(ring,r);
    const profile=[[eased,-depth,1],[ring,-depth+r,.85],[ring,depth-r,.86],[eased,depth,1]];
    const verts=[],colors=[],c=C(color);
    const shade=ring.map(p=>.91+rand()*.15+Math.min(p.y,.3)*.14);
    for(const [outline,z,f] of profile){
      verts.push(outline.map(p=>V(p.x,p.y,z+offset)));
      colors.push(outline.map((p,i)=>c.clone().multiplyScalar(f*shade[i])));
    }
    const v=[],rgb=[];
    function put(j,i){v.push(verts[j][i]);rgb.push(colors[j][i])}
    for(let j=0;j<3;j++)for(let i=0;i<ring.length;i++){
      const k=(i+1)%ring.length;
      put(j,i);put(j,k);put(j+1,k);put(j,i);put(j+1,k);put(j+1,i);
    }
    for(const [a,b,d] of THREE.ShapeUtils.triangulateShape(eased,[])){
      put(3,a);put(3,b);put(3,d);put(0,d);put(0,b);put(0,a);
    }
    face(rock,v,rgb);
  }
  function masonry(points,tint,cracks=[]){
    const palette=['#b4ab96','#c4b393','#b7aa91','#c4b89f','#a29a83','#cabc9c','#aaa28f'];
    const col=tint||palette[Math.floor(rand()*palette.length)];
    block(points,.164,'#746556',.003,0);
    const depth=.181+rand()*.024;
    block(points,depth,col,.012+rand()*.012,.004);
    for(const line of cracks)for(const side of [-1,1]){
      const vertex=(j,mult)=>{
        const [x,y]=line[j],f=(1-j/(line.length-1))*.009+.00075;
        return V(x+f*mult,y,side*(depth+.0009));
      };
      for(let k=1;k<line.length;k++)for(let j=-1;j<=0;j++){
        const a=vertex(k-1,j),b=vertex(k-1,j+1),c=vertex(k,j+1),d=vertex(k,j);
        const v=[a,b,c,a,c,d],tint=C(j===-1?'#6e5946':'#fff0cb');
        face(rock,side===1?v:v.reverse(),v.map(()=>tint));
      }
    }
  }
  function beam(x1,x2,h1,h2,d,col,r=.013,j=.003){
    block([[x1,h1],[x2,h1],[x2,h2],[x1,h2]],d,col,r,j);
  }
  // Stepped tie course, interrupted joints on each side.
  const footing=[-2,-1.24,-.48,.37,1.42,2];
  for(let i=1;i<footing.length;i++)
    beam(footing[i-1],footing[i],0,.078,.315,i%2?'#c5b496':'#b4ac97',.014,0);
  beam(-1.943,1.943,.076,.222,.244,'#8c826e');
  for(let i=0;i<21;i++){
    const x=(i-10)*.18;
    beam(x-.055,x+.055,.095,.221,.284,i%3?'#c1b294':'#af9f87');
  }
  for(const [l,r] of [[-2,-1.08],[-1.08,-.27],[-.27,.55],[.55,1.35],[1.35,2]])
    beam(l,r,.208,.296,.321,'#cfb994',.018);
  const edge=y=>(1.92-y)/.84;
  // The oculus sits on a complete springing stone. The east slope is sheared away.
  masonry([[-edge(.296),.296],[-1.29,.296],[-1.27,.545],[-edge(.545),.545]]);
  masonry([[-1.29,.296],[-.67,.296],[-.68,.545],[-1.27,.545]],null,[
    [[-1.016,.31],[-1.025,.38],[-.989,.418],[-1.021,.445],[-1.005,.532]],
    [[-.989,.418],[-.95,.44],[-.934,.433],[-.904,.46]]]);
  masonry([[-.67,.296],[.13,.296],[.14,.545],[-.68,.545]]);
  masonry([[.13,.296],[.76,.296],[.72,.497],[.608,.545],[.14,.545]],null,[
    [[.645,.513],[.584,.448],[.606,.414],[.54,.374],[.553,.303]]]);
  masonry([[.76,.296],[1.24,.296],[1.29,.414],[1.155,.399],[1.063,.451],[.954,.375],[.921,.53],[.72,.497]]);
  masonry([[1.24,.296],[edge(.296),.296],[edge(.545),.545],[1.435,.545],[1.38,.497],[1.29,.414]]);
  masonry([[1.435,.545],[edge(.545),.545],[1.505,.656],[1.365,.694],[1.406,.634]]);
  const a=.235*Math.sqrt(3);
  masonry([[-edge(.545),.545],[-.935,.545],[-.94,.78],[-edge(.78),.78]]);
  masonry([[-.935,.545],[0,.545],[-.235,1.015-a],[-a,.78],[-.94,.78]],null,[
    [[-.438,.756],[-.483,.723],[-.477,.68],[-.53,.676],[-.594,.592]]]);
  masonry([[0,.545],[.608,.545],[.584,.639],[.666,.661],[.577,.75],[.505,.72],[.477,.78],[a,.78],[.235,1.015-a]]);
  masonry([[-edge(.78),.78],[-.744,.78],[-.72,1.015],[-edge(1.015),1.015]]);
  masonry([[-.744,.78],[-a,.78],[-.47,1.015],[-.72,1.015]]);
  masonry([[-edge(1.015),1.015],[-.47,1.015],[-a,1.25],[-edge(1.25),1.25]],null,[
    [[-.792,1.03],[-.771,1.073],[-.794,1.124],[-.757,1.158],[-.741,1.222]],
    [[-.794,1.124],[-.83,1.119],[-.88,1.148]]]);
  masonry([[-edge(1.25),1.25],[-a,1.25],[-.235,1.015+a],[0,1.485],[-edge(1.485),1.485]]);
  masonry([[-edge(1.485),1.485],[.111,1.485],[.088,1.74],[-edge(1.74),1.74]]);
  masonry([[.111,1.485],[.209,1.44],[.321,1.48],[.26,1.547],[.349,1.626],[edge(1.74),1.74],[.088,1.74]]);
  masonry([[-edge(1.74),1.74],[edge(1.74),1.74],[0,1.92]]);
  const arc=(t,r)=>[r*Math.cos(t*tau/12),1.015+r*Math.sin(t*tau/12)];
  for(let i=0;i<12;i++){
    const r=.291+rand()*.007;
    const poly=i===0?[arc(0,r),arc(0,.47),[.453,1.086],[.376,1.134],[.4,1.18],arc(1,.417),arc(1,r)]:
      [arc(i,r),arc(i,.47),arc(i+1,.47),arc(i+1,r)];
    block(poly,.2,'#736354',.009,0);
    block(poly,i===2||i===3?.264:.236+rand()*.012,['#cbb18b','#d4bf9a','#e0c99e','#e0c99e','#bcae98'][i%5],.017);
  }
  // Cornice and its projecting rows of muted red clay roof coping.
  for(const s of [-1,1]){
    const band=(poly,d,c,r=.014)=>block(poly.map(([x,h])=>[s*x,1.92-.84*x+h]),d,c,r,.0035);
    const strips=s===-1?[0,.451,.943,1.394,1.75,1.97]:[0,.314];
    for(let i=1;i<strips.length;i++){
      const l=strips[i-1],b=strips[i];
      band([[l,0],[b,0],[b,.153],[l,.153]],.254,i%2?'#dbcca9':'#c8b693',.02);
    }
    if(s===1){
      band([[.314,0],[.37,0],[.36,.079],[.415,.105],[.366,.153],[.314,.153]],.254,'#c9b697');
      band([[1.385,.048],[1.51,0],[1.97,0],[1.97,.153],[1.474,.153],[1.493,.081]],.254,'#dbcca9');
    }
    const tiles=s===-1?[0,.284,.601,.942,1.252,1.585,1.984]:[0,.284];
    for(let i=1;i<tiles.length;i++){
      const l=tiles[i-1],b=tiles[i];
      band([[l,.151],[b,.151],[b,.295],[l,.295]],.332,['#9d593e','#b8613c','#c1774b','#b56547'][i%4],.018);
    }
    if(s===1){
      band([[.284,.151],[.366,.151],[.439,.196],[.354,.223],[.38,.295],[.284,.295]],.33,'#95553c');
      band([[1.489,.151],[1.984,.151],[1.984,.295],[1.537,.295],[1.574,.227]],.332,'#b36443');
    }
  }
  block([[-.166,2.074],[0,2.214],[.165,2.074],[.2,2.155],[.043,2.286],[-.046,2.286],[-.2,2.155]],.34,'#9d5338',.017,0);

  function tuft(x,y,z,w,h,d){
    const g=new THREE.IcosahedronGeometry(1,0);
    h*=.7;
    g.scale(w,h,d);g.rotateZ(.19*rand()-.09);g.translate(x,y,z);
    collect(g,ivy,C(rand()<.45?'#8e9f3f':'#73843a').multiplyScalar(.83+rand()*.42));
  }
  function moss(x,y,z,w){
    for(let i=0;i<10;i++){
      const r=.024+rand()*.054;
      const tx=x+(rand()-.5)*w;
      tuft(tx,y+rand()*.012,z+.018*rand(),r,r*.63,r*.86);
      tuft(tx+r*.52,y+.014,z-.019,r*.72,r*.6,r*.7);
      tuft(tx+r*.77,y+.005,z+.028,r*.38,r*.44,r*.5);
    }
  }
  function leaf(p,size,angle,s){
    const positions=[[0,0,.08],[-.25,.155,-.035],[-.51,.126,-.035],[-.393,-.15,0],[-.53,-.447,-.06],[-.203,-.415,.025],[.018,-.98,.04],[.206,-.441,0],[.465,-.41,-.048],[.35,-.118,0],[.415,.097,0],[.226,.132,-.014]];
    const axis=V(0,0,1);
    const place=([x,y,z])=>V(x,y,z*s).multiplyScalar(size).applyAxisAngle(axis,angle).add(p);
    const center=place([0,-.285,.166]),col=C(['#618c35','#93ac3a','#447c3e','#82a735'][Math.floor(rand()*4)]);
    const v=[],colors=[];
    for(let i=0;i<positions.length;i++){
      v.push(center,place(positions[i]),place(positions[(i+1)%positions.length]));
      const f=.64+rand()*.47;
      colors.push(col.clone().multiplyScalar(1.21),col.clone().multiplyScalar(f),col.clone().multiplyScalar(f));
    }
    face(ivy,v,colors);
  }
  function vine(ps,s,size){
    const path=new THREE.CatmullRomCurve3(ps.map(([x,y,z])=>V(x,y,z*s)));
    collect(new THREE.TubeGeometry(path,22,.011,6,false),ivy,C('#586132'));
    for(let i=0;i<size;i++){
      const p=path.getPointAt(i/size);
      p.z+=s*.013;
      leaf(p,(.12+rand()*.096)*(1-i*.48/size),(i%2?1:-1)*(.4+rand()*.85),s);
    }
  }
  for(const s of [-1,1]){
    moss(.458,.302,.292*s,.54);
    moss(-1.274,.31,.281*s,.42);
    moss(-.62,.551,.2*s,.23);
    moss(.29,1.487,.175*s,.19);
    vine([[.295,1.53,.185],[.25,1.396,.267],[.406,1.15,.282],[.389,.897,.276],[.573,.662,.288],[.525,.336,.322],[.686,.235,.337]],s,15);
    if(s===1)vine([[.351,1.26,.267],[.217,1.263,.284],[.125,1.134,.279],[.162,.928,.28]],s,6);
    vine([[-1.491,.965,.314],[-1.43,.838,.353],[-1.277,.702,.322],[-1.291,.525,.235],[-1.38,.319,.341],[-1.341,.167,.348]],s,10);
  }
  for(let j=0;j<24;j++){
    const x=-1.68+rand()*.32;
    tuft(x,2.2+x*.84,(rand()-.5)*.66,.083,.055,.083);
  }
  for(const [arr,m] of [[rock,chalk],[ivy,verdure]]){
    const part=new THREE.Mesh(mergeGeometries(arr),m);
    part.name=m.name;root.add(part);
  }
  return root;
}

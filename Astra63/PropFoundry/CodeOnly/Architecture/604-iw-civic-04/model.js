import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Harbour exchange pediment. Drop on the parapet at sill datum y=0.
// One centred 4 m bay along X, 0.58 m deep, 30 degree rakes. +Z faces the street.
export const view=[.35,.32,1];

function bloom(){
  if(typeof document==='undefined')return null;
  const n=384,c=document.createElement('canvas');
  c.width=c.height=n;
  const ctx=c.getContext('2d'), f=ctx.createImageData(n,n);
  let s=6044;
  const r=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
  const noise=Float32Array.from({length:65536},()=>r()-.5);
  function field(x,y){
    const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j;
    const at=(a,b)=>noise[(a&255)+(b&255)*256];
    return ((1-u)*at(i,j)+u*at(i+1,j))*(1-v)+((1-u)*at(i,j+1)+u*at(i+1,j+1))*v;
  }
  for(let y=0,k=0;y<n;y++)for(let x=0;x<n;x++){
    const v=field(x/59,y/43),t=r();
    const l=235+v*26+field(x/11+v,y/9)*17+(t-.5)*21-(t<.014?61:0);
    f.data[k++]=l;f.data[k++]=l-v*8;f.data[k++]=l-v*18;f.data[k++]=255;
  }
  ctx.putImageData(f,0,0);
  const map=new THREE.CanvasTexture(c);
  map.name='Soft lime bloom and quarry pores';map.colorSpace=THREE.SRGBColorSpace;
  map.wrapS=map.wrapT=THREE.RepeatWrapping;map.anisotropy=4;
  return map;
}

export function createProp(){
  const root=new THREE.Group();root.name='Port exchange triangular pediment';
  const grain=bloom(),parts=new Map(),pi=Math.PI;
  function mat(name,color,roughness=.83,metalness=0){
    return new THREE.MeshStandardMaterial({name,color,roughness,metalness,
      map:metalness===0?grain:null,bumpMap:metalness===0?grain:null,bumpScale:.0013});
  }
  const limestone=mat('Pale dressed limestone','#d7c6a5');
  const highlight=mat('Fine carved limestone','#edddba');
  const ochre=mat('Shaded stone moulding','#b89e7d');
  const granite=mat('Warm granite bearing course','#998f80');
  const lime=mat('Warm lime pointing','#c3ac91');
  const clays=['#a7543c','#b75d44','#9a4d39','#aa533b'].map((col,i)=>mat('Pressed red brick '+(i+1),col));
  const cap=mat('Verdigris copper flashing','#3d7772',.55,.45);
  const seam=mat('Weathered folded copper edges','#588e7d',.52,.48);
  const bronze=mat('Dark recessed bronze','#5a412a',.61,.51);
  const gold=mat('Rubbed gilding on bronze','#cf9145',.39,.62);
  const medal=mat('Deep green fired enamel','#15454a',.34,.17);
  function put(g,m){
    if(!parts.has(m))parts.set(m,[]);
    parts.get(m).push(g.index?g.toNonIndexed():g);
  }
  function relief(shape,z1,z2,b=.003){
    return new THREE.ExtrudeGeometry(shape,{depth:z2-z1-2*b,bevelEnabled:b>0,
      bevelThickness:b,bevelSize:b,bevelSegments:1,curveSegments:6}).translate(0,0,z1+b);
  }
  const poly=points=>new THREE.Shape(points.map(([x,y])=>new THREE.Vector2(x,y)));
  function block(x,y,z,w,h,d,m,b=.003,r=0){
    const a=w/2-b,f=h/2-b;
    const g=relief(poly([[-a,-f],[a,-f],[a,f],[-a,f]]),-d/2,d/2,b);
    put(g.rotateZ(r).translate(x,y,z),m);
  }
  function disc(x,y,z,r,thick,m,n=48){
    put(new THREE.CylinderGeometry(r,r,thick,n).rotateX(pi/2).translate(x,y,z),m);
  }
  function torus(x,y,z,r,t,m,n=48){
    put(new THREE.TorusGeometry(r,t,8,n).translate(x,y,z),m);
  }
  function ball(x,y,z,r,m){
    put(new THREE.SphereGeometry(r,10,6).translate(x,y,z),m);
  }

  // Returned cornice, with individual square dentils above the bearing.
  function ledge(w,y0,y1,back,front,m,b){
    block(0,(y0+y1)/2,(back+front)/2,w,y1-y0,front-back,m,b);
  }
  ledge(3.84,0,.056,-.236,.202,granite,.006);
  ledge(3.865,.055,.085,-.241,.211,limestone,.005);
  ledge(3.768,.084,.189,-.231,.135,ochre,.005);
  for(let j=-12;j<=12;j++)block(j*.15,.135,.17,.086,.096,.084,limestone,.004);
  for(const side of [-1,1])for(let j=0;j<3;j++)
    block(side*1.903,.135,.078-.122*j,.068,.096,.072,limestone,.004);
  ledge(3.913,.183,.208,-.245,.223,highlight,.004);
  ledge(3.947,.207,.249,-.25,.243,ochre,.006);
  ledge(4,.248,.291,-.27,.27,limestone,.006);
  ledge(3.943,.29,.312,-.243,.235,highlight,.004);

  // Through-bonded brick tympanum. Trim the final brick of each course to both rakes.
  const slope=Math.tan(pi/6),apex=1.245;
  const top=x=>apex+.057-Math.abs(x)*slope;
  const run=(top(0)-.29)/slope;
  put(relief(poly([[-run,.29],[run,.29],[0,top(0)]]),-.207,.038,0),lime);
  function clip(P,side){
    const H=p=>apex+.047-slope*side*p[0]-p[1],out=[];
    for(let i=0;i<P.length;i++){
      const a=P[i],b=P[(i+1)%P.length],d=H(a),e=H(b);
      if(d>0)out.push(a);
      if((d>0)!==(e>0)){
        const t=d/(d-e);out.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]);
      }
    }
    return out;
  }
  for(let j=0;j<8;j++)for(let i=-8;i<8;i++){
    const x=(i+.5*(j%2))*.25+.008,y=.309+j*.125;
    const p=clip(clip([[x,y],[x+.234,y],[x+.234,y+.109],[x,y+.109]],1),-1);
    if(p.length>=3&&Math.abs(THREE.ShapeUtils.area(p.map(([a,b])=>new THREE.Vector2(a,b))))>.001){
      const f=(37*i*i+53*j+i*j+80)%7;
      put(relief(poly(p),-.222-f*.00055,.058+f*.00075,.003),clays[[0,1,2,0,3,1,0][f]]);
    }
  }

  // The two inclined cornices are mitred together as a single continuous section.
  function band(a,b,half,back,front,m,v=.0025){
    const r=Math.min(half-v,(apex+a-.293)/slope);
    const t=Math.min(half-v,(apex+b-.293)/slope);
    const shape=poly([[-r,apex+a-slope*r],[0,apex+a],[r,apex+a-slope*r],
      [t,apex+b-slope*t],[0,apex+b],[-t,apex+b-slope*t]]);
    put(relief(shape,back,front,v),m);
  }
  band(0,.026,1.92,-.243,.098,highlight);
  band(.026,.062,1.935,-.25,.119,limestone);
  band(.062,.079,1.96,-.246,.108,ochre);
  band(.079,.151,1.96,-.244,.135,granite);
  for(const side of [-1,1])for(let i=0;i<14;i++){
    const x=.068+i*.13;
    block(side*x,apex+.116-x*slope,.154,.075,.063,.058,limestone,.003,-side*pi/6);
  }
  band(.15,.174,1.963,-.253,.193,highlight);
  band(.174,.211,1.971,-.257,.209,ochre,.004);
  band(.211,.25,1.984,-.264,.237,limestone,.004);
  band(.25,.265,1.99,-.272,.25,highlight);
  band(.265,.279,1.997,-.282,.28,bronze);
  band(.279,.297,2,-.29,.29,cap);
  for(let i=-3;i<=3;i++){
    const x=.577*i;
    block(x,apex+.3-Math.abs(x)*slope,0,.022,.022,.577,seam,.004,-Math.sign(x)*pi/6);
  }
  disc(0,apex+.297,0,.025,.58,seam,16);

  // Stone archivolt and enamelled maritime roundel.
  const h=.716;
  disc(0,h,.088,.377,.076,ochre,64);
  disc(0,h,.12,.363,.049,limestone,64);
  torus(0,h,.146,.348,.018,highlight,64);
  disc(0,h,.151,.333,.021,bronze,64);
  disc(0,h,.166,.316,.018,medal,64);
  torus(0,h,.175,.318,.009,gold,64);
  for(let i=0;i<12;i++){
    const angle=pi/12+pi*i/6;
    ball(.284*Math.cos(angle),h+.284*Math.sin(angle),.174,.0095,gold);
  }
  const anchor=new THREE.Shape();
  anchor.moveTo(-.014,.163);anchor.lineTo(.014,.163);anchor.lineTo(.017,-.166);
  anchor.quadraticCurveTo(.088,-.153,.144,-.091);
  anchor.lineTo(.11,-.08);anchor.lineTo(.204,-.044);anchor.lineTo(.191,-.143);
  anchor.lineTo(.168,-.119);anchor.quadraticCurveTo(.119,-.19,.024,-.212);
  anchor.lineTo(0,-.236);anchor.lineTo(-.024,-.212);
  anchor.quadraticCurveTo(-.119,-.19,-.168,-.119);anchor.lineTo(-.191,-.143);
  anchor.lineTo(-.204,-.044);anchor.lineTo(-.11,-.08);anchor.lineTo(-.144,-.091);
  anchor.quadraticCurveTo(-.088,-.153,-.017,-.166);anchor.closePath();
  put(relief(anchor,.175,.214,.0045).translate(0,h,0),gold);
  torus(0,h+.204,.197,.041,.0115,gold,24);
  block(0,h+.115,.211,.261,.028,.028,gold,.005);
  for(const side of [-1,1])ball(side*.131,h+.115,.212,.018,gold);

  // Hand-carved, folded laurel sprigs resting against the brick spandrels.
  function leaf(x,y,side,angle,L,W){
    const position=[],uv=[];
    const p=(t,w,z)=>[side*(x+L*t*Math.cos(angle)-w*W*Math.sin(angle)),
      y+L*t*Math.sin(angle)+w*W*Math.cos(angle),z];
    function tri(a,b,c){
      for(const q of side===1?[a,b,c]:[a,c,b]){
        position.push(...q);uv.push(q[0]+q[2],q[1]-q[2]);
      }
    }
    const rings=[];
    for(let i=0;i<=6;i++){
      const t=i/6,b=Math.sin(pi*t),a=.075+.021*b;
      rings.push([p(t,-b,a),p(t,0,a+.026*b),p(t,b,a),p(t,0,.075-.018*b)]);
    }
    for(let i=0;i<6;i++)for(let k=0;k<4;k++){
      const a=rings[i],b=rings[i+1],j=(k+1)%4;
      if(i>0)tri(a[k],b[k],a[j]);
      if(i<5)tri(a[j],b[k],b[j]);
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(position,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
    put(geo,limestone);
  }
  for(const side of [-1,1]){
    const branch=t=>new THREE.Vector3(side*(.289+.95*t),.505-.083*Math.sin(pi*t)-.035*t,.081);
    const stem=Array.from({length:11},(_,i)=>branch(i/10));
    put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(stem),22,.012,7,false),ochre);
    for(let k=0;k<6;k++){
      const p=branch(.067+.141*k),x=Math.abs(p.x),f=1-k*.073;
      leaf(x,p.y,side,.98-k*.054,.217*f,.045*f);
      leaf(x+.024,p.y,side,-.52+k*.026,.172*f,.036*f);
      if(k%2===0)ball(side*(x+.057),p.y+.006,.101,.018,highlight);
    }
    leaf(1.062,.444,side,.193,.197,.033);
  }
  for(const [m,list] of parts){
    const mesh=new THREE.Mesh(mergeGeometries(list,false),m);
    mesh.name=m.name;root.add(mesh);
  }
  return root;
}

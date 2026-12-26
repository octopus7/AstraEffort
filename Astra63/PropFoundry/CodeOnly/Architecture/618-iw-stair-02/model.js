import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Quarter landing for two 1.50 m wide flights, centered on XZ.
// Set feet on the lower floor (Y=0). The first flight arrives from -X at
// X=-.75, Y=1.50. The next leaves toward -Z at Z=-.75, Y=1.50.
export const view=[-.675,.64,-1];

export function createProp(){
  const root=new THREE.Group();
  root.name='Oak quarter landing with returned handrail';
  const tau=2*Math.PI;
  let state=618;
  const random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  function plankTexture(){
    if(typeof document==='undefined')return null;
    const canvas=document.createElement('canvas');
    const w=928,h=768;
    canvas.width=w;canvas.height=h;
    const c=canvas.getContext('2d'),img=c.createImageData(w,h);
    for(let i=0;i<w;i++){
      const u=i/w;
      const curvature=.011*Math.sin(7*u)+.005*Math.sin(24*u)+.0023*Math.cos(49*u);
      for(let j=0;j<h;j++){
        const v=j/h;
        const k1=(u-.34)**2+6*(v-.26)**2,k2=(u-.71)**2+6*(v-.83)**2;
        const growth=v+curvature+.005*Math.sin(15*u+13*v)+.011*Math.sin(22*v+4*u)
          +1.09*(v-.26)/(1+172*k1)+1.17*(v-.83)/(1+206*k2);
        const wave=62*growth+.76*Math.sin(69*growth+5*u)+.079*Math.cos(195*growth-6*u);
        let a=6*Math.sin(wave*tau)+4*Math.sin(1.65*wave)+7*Math.sin(97*growth);
        a-=23*Math.exp(-205*((wave%1)-.5)**2);
        a-=69*Math.exp(-1294*k1)+79*Math.exp(-1667*k2);
        a+=random()*15-7;
        const index=(j*w+i)*4;
        img.data[index]=236+a;
        img.data[index+1]=225+1.2*a;
        img.data[index+2]=210+1.37*a;
        img.data[index+3]=255;
      }
    }
    c.putImageData(img,0,0);
    for(let i=0;i<5900;i++){
      const x=w*random(),y=h*random();
      c.beginPath();c.moveTo(x,y);c.lineTo(x+random()*16+1,y+random()-.5);
      c.strokeStyle=i%4?'rgba(87,46,20,.14)':'rgba(255,252,223,.41)';
      c.lineWidth=.48+random();c.stroke();
    }
    const map=new THREE.CanvasTexture(canvas);
    map.colorSpace=THREE.SRGBColorSpace;map.wrapS=map.wrapT=THREE.RepeatWrapping;
    map.anisotropy=4;
    return map;
  }
  const grain=plankTexture();
  function material(name,color,roughness=.54,map=grain,metalness=0){
    return new THREE.MeshStandardMaterial({name,color,map,roughness,metalness});
  }
  const boards=[0xcd8c52,0xe1a465,0xd29255,0xd69b61,0xc98950]
    .map((color,i)=>material('Rubbed oak floorboard '+(i+1),color,.49));
  const frame=material('Sawn, fumed oak joists',0x895132,.59);
  const timber=material('Chestnut support posts',0x9f613b,.57);
  const under=material('Dark oak quirk moulding',0x6b3a23);
  const rail=material('Waxed walnut handrail',0xb06432,.34);
  const wear=material('Exposed amber edge grain',0xe3994b,.39);
  const paint=material('Bottle green newels',0x235c55,.52);
  const bead=material('Worn verdigris paint',0x41786a,.48);
  const spindle=material('Turned and painted ash balusters',0xffffff,.51);
  spindle.vertexColors=true;
  const shadow=material('Recesses in the painted mouldings',0x163d3e);
  const steel=material('Blackened iron shoes and washers',0x42454a,.48,null,.52);
  const bolt=material('Worn bronze bolt heads',0xc68d43,.42,null,.56);
  const batches=new Map();
  function save(g,m,x,y,z,rx=0,ry=0,rz=0){
    g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z);
    if(!batches.has(m))batches.set(m,[]);
    batches.get(m).push(g.index?g.toNonIndexed():g);
  }
  // Long stock carries the grain continuously over eased edges and return faces.
  function box(m,x,y,z,w,h,d,r=.006,rx=0,ry=0,rz=0,offset=null){
    const g=new RoundedBoxGeometry(w,h,d,1,Math.min(r,.47*w,.47*h,.47*d));
    if(m.map){
      const {position:p,uv}=g.attributes;
      const alongX=w>=h&&w>=d,alongY=!alongX&&h>=d;
      const origin=offset===null?.15+.7*random():offset;
      const start=.5+(1-Math.max(w,h,d)/1.5)*.6*(random()-.5);
      for(let i=0;i<p.count;i++){
        const a=p.getX(i),b=p.getY(i),c=p.getZ(i);
        const u=alongX?a:alongY?b:c;
        const v=alongX?c-.43*b:a+(alongY?.64*c:.51*b);
        uv.setXY(i,start+.65*u,origin+.65*v);
      }
    }
    save(g,m,x,y,z,rx,ry,rz);
  }
  function turned(m,x,y,z,profile,n=16){
    const g=new THREE.LatheGeometry(profile.map(([r,l])=>new THREE.Vector2(r,l)),n);
    const tint=[];
    for(let i=0;i<g.attributes.position.count;i++){
      const [r,l,col]=profile[i%profile.length];
      const p=g.attributes.position;
      g.attributes.uv.setXY(i,.115+l,.43+p.getX(i)+.66*p.getZ(i));
      if(m.vertexColors){
        const color=(col||paint).color;
        tint.push(color.r,color.g,color.b);
      }
    }
    if(m.vertexColors)g.setAttribute('color',new THREE.Float32BufferAttribute(tint,3));
    save(g,m,x,y,z);
  }
  function pin(x,y,z,dx,dz,r){
    const side=dx===0?Math.PI*.5:0;
    const rot=dx===0?0:Math.PI*.5;
    save(new THREE.CylinderGeometry(r,r,.0032,12),steel,x+dx*.0005,y,z+dz*.0005,side,0,rot);
    save(new THREE.CylinderGeometry(.6*r,.6*r,.0048,6),bolt,x+dx*.00335,y,z+dz*.00335,side,0,rot);
  }
  const signs=[-1,1],c=.674;
  // Four mortised posts, their shoes and eight knee braces. Both open sides
  // finish at the same joist line as the sides carrying the balustrade.
  for(const sx of signs)for(const sz of signs){
    const x=c*sx,z=c*sz;
    box(timber,x,.695,z,.132,1.344,.132,.011);
    box(steel,x,.0175,z,.15,.035,.15);
    box(steel,x,.080,z,.141,.109,.141,.004);
    box(frame,x,.147,z,.136,.024,.136);
    box(under,x,1.249,z,.146,.044,.146);
    box(timber,x,1.214,z,.138,.033,.138);
    pin(x+.0702*sx,.09,z,sx,0,.021);
    pin(x,.09,z+.0702*sz,0,sz,.021);
    pin(x+.067*sx,.894,z,sx,0,.019);
    pin(x,.894,z+.067*sz,0,sz,.019);
    box(timber,x-.245*sx,1.082,z,.556,.102,.09,.007,0,0,-sx*Math.PI/4);
    box(timber,x,1.082,z-.245*sz,.09,.102,.556,.007,sz*Math.PI/4);
  }
  for(const s of signs){
    box(frame,0,1.362,c*s,1.488,.184,.138,.006);
    box(frame,c*s,1.362,0,.138,.184,1.212,.006);
    box(under,0,1.293,c*s,1.498,.03,.148,.004);
    box(under,c*s,1.293,0,.148,.03,1.201,.004);
    box(timber,0,1.434,c*s,1.496,.038,.146,.005);
    box(timber,c*s,1.434,0,.146,.038,1.204,.005);
    for(const t of signs){
      pin(c*t,1.354,.744*s,0,s,.028);
      pin(.744*s,1.354,c*t,s,0,.028);
    }
  }
  for(const x of [-.326,0,.326])box(frame,x,1.389,0,.081,.129,1.21);
  box(under,0,1.454,0,1.49,.005,1.49,.001);
  for(let i=0;i<9;i++){
    const z=(i-4)/6;
    box(boards[[2,3,1,4,0,2,1,3,0][i]],0,1.477,z,1.5,.046,.1649,.0038,0,0,0,(i+.5)/9);
    for(const s of signs){
      save(new THREE.CylinderGeometry(.008,.008,.002,10),under,.664*s,1.49915,z);
    }
  }
  const stock=[
    [.024,0],[.024,.073],[.027,.076,bead],[.027,.084,bead],[.021,.088],
    [.019,.111],[.024,.128],[.031,.151,bead],[.03,.168,bead],[.024,.187],
    [.019,.211],[.019,.228,shadow],[.024,.232,bead],[.024,.24,bead],[.019,.246],
    [.016,.421],[.018,.532],[.025,.585],[.027,.598,bead],[.026,.611,bead],
    [.018,.625],[.016,.646,shadow],[.023,.672],[.025,.677,bead],[.025,.69,bead],
    [.022,.693],[.022,.766]
  ];
  for(let dir=0;dir<2;dir++){
    function section(m,y,w,h,r){
      if(dir===0)box(m,0,y,c,1.345,h,w,r);
      else box(m,c,y,0,w,h,1.345,r);
    }
    section(shadow,1.56,.075,.051,.005);
    section(bead,1.59,.086,.024,.005);
    section(paint,2.37,.075,.067,.006);
    section(bead,2.391,.094,.022,.006);
    section(under,2.41,.103,.018,.005);
    section(rail,2.432,.116,.041,.015);
    section(wear,2.412,.112,.005,.002);
    for(let i=1;i<=8;i++){
      const a=c*(2*i/9-1);
      turned(spindle,dir===0?a:c,1.594,dir===0?c:a,stock,12);
    }
  }
  const finial=[
    [0,0],[.05,0],[.055,.008],[.054,.016],[.036,.025],[.034,.038],
    [.046,.046],[.055,.063],[.055,.082],[.046,.10],[.026,.113],[.011,.119],[0,.12]
  ];
  for(const [x,z] of [[c,c],[-c,c],[c,-c]]){
    box(paint,x,1.987,z,.121,.974,.121,.009);
    box(shadow,x,1.518,z,.15,.036,.15);
    box(paint,x,1.599,z,.141,.146,.141);
    box(bead,x,1.674,z,.149,.027,.149);
    box(shadow,x,1.699,z,.13,.023,.13);
    box(shadow,x,2.286,z,.129,.025,.129);
    box(bead,x,2.307,z,.145,.023,.145);
    box(paint,x,2.385,z,.137,.135,.137);
    box(under,x,2.455,z,.146,.028,.146);
    box(rail,x,2.481,z,.151,.035,.151,.009);
    box(wear,x,2.497,z,.139,.008,.139,.004);
    turned(rail,x,2.5,z,finial,18);
    save(new THREE.CylinderGeometry(.054,.056,.009,20),bolt,x,2.514,z);
    pin(x-.061,2.176,z,-1,0,.017);
    pin(x,2.176,z-.061,0,-1,.017);
  }
  for(const [m,batch] of batches){
    const mesh=new THREE.Mesh(mergeGeometries(batch),m);
    mesh.name=m.name;
    root.add(mesh);
  }
  return root;
}

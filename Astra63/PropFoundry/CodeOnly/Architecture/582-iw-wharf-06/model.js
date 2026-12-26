import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.64,.39,1];

export function createProp(){
  const prop = new THREE.Group(), batches = new Map();
  prop.name = 'Warehouse vehicle buffer timbers';
  let seed=937;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const paint = (name, color, metalness=.44, roughness=.54) =>
    new THREE.MeshStandardMaterial({name, color, metalness, roughness});
  const vec = (x,y,z) => new THREE.Vector3(x,y,z);
  const yAxis = vec(0,1,0), xAxis = vec(1,0,0);
  const align = (axis,direction) => new THREE.Quaternion().setFromUnitVectors(axis,direction);
  function part(mat,g,x,y,z,q) {
    if (q) g.applyQuaternion(q);
    g.translate(x,y,z);
    if (!batches.has(mat)) batches.set(mat,[]);
    batches.get(mat).push(g.index ? g.toNonIndexed() : g);
  }
  function finish(){
    for(const [mat,shapes] of batches){
      const mesh = new THREE.Mesh(mergeGeometries(shapes).translate(0,0,-.0232875),mat);
      mesh.name = mat.name;
      prop.add(mesh);
    }
    return prop;
  }
  // Flat rolled faces, narrow chamfers and clipped corners. Each bevel uses 44 triangles.
  function block(w,h,d,b){
    if(!b) return new THREE.BoxGeometry(w,h,d);
    const dims=[w/2,h/2,d/2], points=[], uv=[];
    b=Math.min(b, ...dims.map(t=>t*.95));
    const corner=(f,s)=>vec(...dims.map((a,i)=>s[i]*(a-(i===f?0:b))));
    const signs=[-1,1];
    function face(a,c,e,f){
      const n=c.clone().sub(a).cross(e.clone().sub(a));
      const verts=f?[a,c,e,a,e,f]:[a,c,e];
      if(n.dot(a)<0) verts.reverse();
      for(const v of verts){
        points.push(v.x,v.y,v.z);
        const u=Math.abs(n.x),v2=Math.abs(n.y),w=Math.abs(n.z);
        if(u>v2 && u>w) uv.push(v.z,v.y);
        else if(v2>w) uv.push(v.x,v.z);
        else uv.push(v.x,v.y);
      }
    }
    for(let i=0;i<3;i++) {
      const j=(i+1)%3,k=(i+2)%3;
      for(const s of signs){
        const p=(u,v)=>{const t=[]; t[i]=s; t[j]=u; t[k]=v; return corner(i,t)};
        face(p(-1,-1),p(1,-1),p(1,1),p(-1,1));
        for(const t of signs){
          const l=[s,t,-1],r=[s,t,1]; l[i]=r[i]=s; l[j]=r[j]=t; l[k]=-1; r[k]=1;
          face(corner(i,l),corner(j,l),corner(j,r),corner(i,r));
        }
      }
    }
    for(const x of signs)for(const y of signs)for(const z of signs){
      const s=[x,y,z];
      face(corner(0,s),corner(1,s),corner(2,s));
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.computeVertexNormals();
    return g;
  }
  const box=(m,x,y,z,w,h,d,b=0)=>part(m,block(w,h,d,b),x,y,z);
  function beam(m,a,b,h,d,ch=0){
    const v=vec(...b).sub(vec(...a)), p=vec(...a).addScaledVector(v,.5);
    part(m,block(v.length(),h,d,ch),p.x,p.y,p.z,align(xAxis,v.normalize()));
  }
  function rod(m,a,b,r,n=12,r2=r){
    const v=vec(...b).sub(vec(...a)), p=vec(...a).addScaledVector(v,.5);
    part(m,new THREE.CylinderGeometry(r2,r,v.length(),n),p.x,p.y,p.z,align(yAxis,v.normalize()));
  }
  function stud(m,x,y,z,r,s=1){
    const g=new THREE.SphereGeometry(r,8,2,0,2*Math.PI,0,Math.PI/2);
    g.scale(1,.63,1).rotateX(Math.PI*s/2);
    part(m,g,x,y,z);
  }

  // The upper two thirds hold the split grain. The swatch below is reserved
  // for the concentric growth rings exposed on the ends of the timbers.
  function sawnOak(){
    if(typeof document==='undefined') return null;
    let state=937;
    const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
    const canvas=document.createElement('canvas');
    canvas.width=1536; canvas.height=768;
    const c=canvas.getContext('2d');
    c.fillStyle='#be814a';c.fillRect(0,0,1536,768);
    const knots=[[212,174,60,19],[746,338,90,25],[1212,241,53,17],[990,80,52,17]];
    for(let i=0;i<630;i++){
      let y=rand()*558-22, phase=rand()*12;
      const start=rand()*1790-280, span=72+rand()*970;
      c.strokeStyle=rand()<.42?'#ffd490':'#602e1b';
      c.globalAlpha=.048+rand()*.19;
      c.lineWidth=i<88?rand()*25+4:rand()*2.8+.35;
      c.beginPath();
      for(let j=0;j<=72;j++){
        const x=start+span*j/72;
        let v=y+Math.sin(x*.025+phase)*1.1+Math.sin(x*.009+y*.026)*5+Math.sin(x*.042-y*.01)*1.5;
        for(const [kx,ky,rx,ry] of knots)
          v+=Math.sign(y-ky)*ry*1.08*Math.exp(-((x-kx)**2/(rx*rx)+(y-ky)**2/(ry*ry*5)));
        c.lineTo(x,v);
      }
      c.stroke();
    }
    for(const [x,y,w,h] of knots){
      c.save();c.translate(x,y);c.rotate(.057);
      for(let i=12;i>=1;i--){
        c.globalAlpha=.23;c.strokeStyle=i%3?'#672914':'#ffe8a2';
        c.beginPath();c.ellipse(0,0,w*i/15,h*i/13,0,0,Math.PI*2);
        c.lineWidth=2;c.stroke();
      }
      c.fillStyle='#592e1b';c.globalAlpha=.72;
      c.beginPath();c.ellipse(0,0,w*.29,h*.35,0,0,Math.PI*2);c.fill();c.restore();
    }
    // Sun-bleached pressure scars, checking and tangential saw cuts.
    for(let i=0;i<1200;i++){
      const x=rand()*1536,y=rand()*512,d=rand();
      c.globalAlpha=.13+rand()*.31;
      c.fillStyle=rand()>.5?'#fada99':'#5c2e18';
      c.fillRect(x,y,2+d*d*64,.45+rand()*.91);
    }
    c.globalAlpha=1;c.fillStyle='#b47945';c.fillRect(0,512,256,256);
    c.beginPath();c.rect(0,512,256,256);c.clip();
    for(let i=1;i<=53;i++){
      c.beginPath();c.globalAlpha=.3;c.lineWidth=1+rand()*2;
      c.strokeStyle=i%2?'#efbd82':'#814425';
      for(let j=0;j<=100;j++){
        const a=Math.PI*2*j/100,r=i*4.6+Math.cos(5*a)*2.1+Math.sin(a*3+i*.061)*3;
        c.lineTo(107+Math.sin(a)*r,643+Math.cos(a)*r*.93);
      }
      c.stroke();
    }
    for(const a of [.3,2.15,3.7,5.61]){
      c.strokeStyle='#482b19';c.globalAlpha=.77;c.lineWidth=1.9;
      c.beginPath();
      for(let r=44+rand()*45;r<189;r+=7)c.lineTo(107+r*Math.cos(a),643+r*Math.sin(a)+rand()*3);
      c.stroke();
    }
    const map=new THREE.CanvasTexture(canvas);
    map.name='Sawn grain and heartwood atlas';map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
    return map;
  }
  function timber(m,x,y,z,length,h,d,b,q=null,offset=.03){
    const g=block(length,h,d,b);
    const {position:p,normal:n,uv:uv}=g.attributes;
    for(let i=0;i<p.count;i++){
      const u=p.getX(i),v=p.getY(i),w=p.getZ(i);
      if(Math.abs(n.getX(i))>.69) {
        uv.setXY(i,(128+w/d*241)/1536,(128+v/h*241)/768);
      } else {
        const t=Math.abs(n.getZ(i))>=Math.abs(n.getY(i))?v:-w;
        uv.setXY(i,offset+(u+length*.5)*.231,(512+t*490)/768);
      }
    }
    part(m,g,x,y,z,q);
  }

  // X = +/-2 m square cuts. Street datum y=0, wharf at 1.20 m; place the
  // flat anchor plates against the loading face (z=-.336 m). +Z faces traffic.
  const grain=sawnOak(),signs=[-1,1];
  const wale=paint('Seasoned oak wale',0xc08950,.04,.73);
  const blocks=paint('Light impact heartwood',0xe1ad72,.04,.69);
  const packing=paint('Creosoted packing timber',0x805438,.05,.75);
  if(grain){
    for(const [m,c] of [[wale,0xead4b9],[blocks,0xfffcea],[packing,0x9b816e]]){
      m.color.set(c);m.map=grain;
    }
  }
  const iron=paint('Bottle green mounting iron',0x255052,.51,.52);
  const edge=paint('Worn rolled steel edges',0x4c7d78,.47,.51);
  const dark=paint('Black iron sockets',0x2b3637,.61,.59);
  const steel=paint('Weathered zinc bolts',0xadb5a5,.69,.41);
  const collar=paint('Oxide red end straps',0x9e432e,.42,.57);
  const copper=paint('Burnished brass nuts',0xd39853,.66,.37);
  const cream=paint('Faded warm ivory stripes',0xe6c78f,.16,.69);
  const scuff=paint('Exposed pale wood fibres',0xe6ad67,.05,.72);
  const split=paint('Deep compression checks',0x6d3b22,.04,.84);
  const vertical=new THREE.Quaternion().setFromAxisAngle(vec(0,0,1),Math.PI/2);
  function nut(x,y,z,r,mat=copper){
    rod(dark,[x,y,z-.002],[x,y,z+r*.24],r,14);
    rod(mat,[x,y,z+r*.24],[x,y,z+r*.75],r*.704,6);
    stud(steel,x,y,z+r*.75,r*.31);
  }
  // Heavy horizontal wear timber with a narrower backing strip.
  timber(wale,0,.881,-.071,4,.435,.274,.027);
  timber(packing,0,.881,-.239,3.958,.296,.066,.013);
  for(const s of signs) {
    // Drilled angle shoes supporting the beam carry the vehicle thrust back
    // to the wharf face. The open gussets remain visible from below.
    for(const a of [.49,1.22,1.837]){
      const x=s*a,large=a===1.22;
      const low=large?.264:.451;
      box(iron,x,(low+1.166)*.5,-.292,large?.467:.268,1.166-low,.040,.009);
      box(edge,x,1.137,-.263,large?.48:.28,.042,.026,.004);
      box(iron,x,.638,-.102,large?.42:.213,.055,.351,.007);
      const shape=new THREE.Shape([[.269,.628],[.269,low+.025],[.223,low+.025],
        [-.039,.586],[-.039,.628]].map(p=>new THREE.Vector2(...p)));
      shape.closePath();
      const hole=new THREE.Path();
      hole.absarc(.196,large?.524:.582,large?.057:.024,0,Math.PI*2,true);
      shape.holes.push(hole);
      for(const t of signs) {
        const dx=(large?.153:.067)*t;
        const g=new THREE.ExtrudeGeometry(shape,{depth:.032,curveSegments:8,
          bevelEnabled:true,bevelSegments:1,bevelThickness:.003,bevelSize:.003});
        part(edge,g.rotateY(Math.PI/2),x+dx-.016,0,0);
        nut(x+t*(large?.196:.105),low+.053,-.272,.018,steel);
      }
      nut(x,low+.055,-.272,.027,steel);
      nut(x,1.139,-.249,.021,steel);
      for(const y of [low+.055,1.139]){
        rod(dark,[x,y,-.3126],[x,y,-.311],.032,12);
        rod(steel,[x,y,-.313],[x,y,-.312],.017,6);
      }
    }
    const x=s*1.22;
    // Replaceable standing knuckles protect the wale from wagon hubs.
    timber(blocks,x,.768,.189,.828,.384,.246,.029,vertical,s<0?.177:.612);
    timber(blocks,x,.772,.333,.54,.29,.052,.013,vertical,s<0?.62:.14);
    timber(packing,x,.505,-.084,.30,.301,.296,.012,vertical,.424);
    box(iron,x,.356,.025,.435,.056,.525,.009);
    for(const y of [.427,1.115]) {
      box(iron,x,y,.163,.42,.114,.235,.012);
      box(edge,x,y,.284,.415,.101,.026,.006);
      for(const t of signs){
        // Short ears let the unshod centre of the block project past the iron.
        box(iron,x+.169*t,y,.298,.085,.115,.019,.005);
        nut(x+.169*t,y,.306,.021);
      }
      for(const t of signs){
        rod(dark,[x+t*.206,y,.15],[x+t*.22,y,.15],.032,12);
        rod(copper,[x+t*.217,y,.15],[x+t*.233,y,.15],.024,6);
      }
    }
    box(iron,x,1.16,.121,.413,.055,.327,.009);
    box(edge,x,1.178,.111,.334,.024,.226,.004);
    for(const t of signs)rod(steel,[x+t*.116,1.19,.108],[x+t*.116,1.198,.108],.023,6);
    // Pinked lines on the pressure faces show dents and lifted splinters.
    for(let k=0;k<18;k++){
      const u=x+(rand()-.5)*.245, v=.538+rand()*.393;
      const l=.012+rand()*.081;
      beam(k%3===0?split:scuff,[u,v,.3592],[u+.009*rand(),v+l,.3592],.001+rand()*.005,.00075);
    }
    for(const k of [0,1]){
      const u=x+(k===0?-.089:.089);
      nut(u,.451,.312,.023,steel);
      nut(-u,1.083,.312,.023,steel);
    }
    // Flat bar bands wrap the beam. Separate heel and crown lips reveal
    // the sectional construction on a low or elevated approach.
    for(const a of [.49,1.837]){
      const u=s*a, outer=a>1, w=outer?.251:.115;
      box(outer?collar:iron,u,.881,-.074,w,.473,.325,.012);
      for(const t of signs) {
        box(outer?dark:edge,u+t*(w/2-.009),.881,-.073,.019,.48,.332,.005);
        nut(u,.881+t*.142,.089,.033);
        rod(dark,[u,1.112,t*.073-.064],[u,1.135,t*.073-.064],.025,8);
        rod(steel,[u,1.132,t*.073-.064],[u,1.149,t*.073-.064],.018,6);
      }
      if(outer){
        for(const t of signs){
          beam(cream,[u-.093,.803+t*.051,.09],[u+.093,.927+t*.051,.09],.042,.005,.001);
        }
      }
    }
  }
  for(let i=0;i<37;i++){
    const x=rand()*1.91-.962, y=.777+.204*rand(),w=.017+rand()*.107;
    beam(i%3===0?split:scuff,[x,y,.0662],[x+w,y+(rand()-.5)*.012,.0662],.001+rand()*.004,.001);
  }
  return finish();
}

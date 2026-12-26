import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// 4 m along X by 4 m horizontally on Z. The roof falls at 30 degrees toward
// +Z. Lower edge of the eave at Y=0. Stack bays at (0, 4*tan(30°), -4).
// Corrugations run downslope. Adjacent bays meet on a crest at X=+/-2.
export const view=[.64,.625,1];

export function createProp() {
  const roof=new THREE.Group();
  roof.name='Galvanized corrugated roof bay';
  const V=THREE.Vector3, A=Math.PI/6;
  const C=Math.cos(A), S=Math.sin(A), T=S/C;
  const height=2*T+.288/C;
  const period=.125, frequency=Math.PI*2/period, amplitude=.024;
  const rows=[-1.894,-1.335,-.735,-.063,.594,1.312,1.89];
  const fixings=[];
  for(let i=1;i<32;i+=2)fixings.push(-2+period*i);
  fixings.push(-1,0,1);

  // A single sheet atlas. Galvanizing blooms, thin oxides in the valleys,
  // water marks and the narrow rust washes all follow the actual joints.
  function galvanizing() {
    if(typeof document==='undefined')return null;
    const c=document.createElement('canvas');
    const size=1536, unit=size/4;
    c.width=size;c.height=size;
    const g=c.getContext('2d');
    let seed=1893;
    function rnd(){
      seed=(Math.imul(1664525,seed)+1013904223)>>>0;
      return seed/4294967296;
    }
    const tones=['#899eaa','#90a5ad','#79939f','#93a4ab',
      '#839ba7','#8a9ba2','#8298a7','#839da6',
      '#8197a4','#8ba3ae','#899da7','#91a1a5'];
    for(let k=0;k<12;k++) {
      const x=k%4*unit,y=Math.floor(k/4)*512;
      g.fillStyle=tones[k];g.fillRect(x,y,unit,512);
      g.fillStyle='#4154584c';g.fillRect(x,y,unit,13);
      const wash=g.createLinearGradient(0,y,0,y+512);
      wash.addColorStop(0,'#3e443965'); wash.addColorStop(.165,'#c3d5d509');
      wash.addColorStop(.764,'#edf1ee14'); wash.addColorStop(1,'#c2986c38');
      g.fillStyle=wash; g.fillRect(x,y,unit,512);
      for(let j=0;j<200;j++) {
        const u=x+unit*rnd(), v=y+rnd()*280;
        const h=55+rnd()*244;
        const streak=g.createLinearGradient(0,v,0,v+h);
        streak.addColorStop(0,'#cbd5d501');
        streak.addColorStop(.52,rnd()<.7?'#e7f2ec25':'#30464b1a');
        streak.addColorStop(1,'#e7eff100');
        g.fillStyle=streak;g.fillRect(u,v,.5+rnd()*7,h);
      }
    }
    for(let i=0;i<32;i++) {
      const x=i*48;
      const coat=g.createLinearGradient(x,0,x+48,0);
      coat.addColorStop(0,'#e6f1f21d');coat.addColorStop(.37,'#46575d0c');
      coat.addColorStop(.5,'#32404b7a');coat.addColorStop(.61,'#434f5620');
      coat.addColorStop(1,'#dce9e81d');
      g.fillStyle=coat; g.fillRect(x,0,48,size);
    }
    for(let j=0;j<44000;j++) {
      const u=rnd()*size,v=rnd()*size,r=1+rnd()*5;
      g.beginPath();g.moveTo(u-r,v-.6*r);g.lineTo(u+r,v-r);
      g.lineTo(u+.5*r,v+r);g.lineTo(u-r,v+r*.3);g.closePath();
      g.fillStyle=rnd()<.5?'#f4ffff1e':'#38525418';g.fill();
    }
    function stain(x,y,w,h,intensity) {
      g.globalAlpha=intensity;
      const wash=g.createLinearGradient(0,y,0,y+h);
      wash.addColorStop(0,'#8f4931c0');wash.addColorStop(.41,'#bd774665');wash.addColorStop(1,'#c5885800');
      g.fillStyle=wash;
      g.beginPath();g.moveTo(x-w,y);g.lineTo(x+w,y);g.lineTo(x+w*.25,y+h);g.lineTo(x-w*.4,y+h);g.fill();
      for(let k=0;k<33;k++) {
        g.fillStyle=k%3?'#974a2a88':'#cf85456d';
        g.fillRect(x+((rnd()+rnd())-1)*w*2,y+Math.pow(rnd(),5)*h*.84,1+rnd()*4,.6+rnd()*3);
      }
      g.globalAlpha=1;
    }
    for(const y of [0,512,1024,1535]){
      for(let i=0;i<32;i++) {
        if(rnd()<.75) stain(i*48+24+rnd()*13-7,y-8,5+rnd()*21,24+115*rnd(),.29+rnd()*.62);
      }
      for(let k=0;k<900;k++) {
        g.fillStyle=k%4?'#ae643d69':'#77512d98';
        g.fillRect(rnd()*size,y-rnd()*7,2+rnd()*10,rnd()*9);
      }
    }
    for(const z of rows) for(const x of fixings) {
      const u=(x+2)*unit,v=(z+2)*unit;
      if(rnd()<.49) stain(u,v,4+rnd()*11,20+rnd()*141,.4+rnd()*.56);
      const ring=g.createRadialGradient(u,v,4,u,v,16);
      ring.addColorStop(0,'#5935229c');ring.addColorStop(1,'#77341b00');
      g.fillStyle=ring;g.fillRect(u-16,v-16,32,32);
    }
    for(const u of [0,384,768,1152,1535]){
      g.fillStyle='#503e353b';g.fillRect(u-11,0,22,size);
      for(let k=0;k<13;k++) stain(u-10+rnd()*20,rnd()*size,3+rnd()*5,18+rnd()*128,.75);
    }
    const t=new THREE.CanvasTexture(c);
    t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
    return t;
  }

  function mat(name,color,roughness=.56,metalness=.25,map=null){
    return new THREE.MeshStandardMaterial({name,color,roughness,metalness,map});
  }
  const zincMap=galvanizing();
  const zinc=mat('Spangled weathered zinc',zincMap?'#e0e8ee':'#8299a7',.57,.42,zincMap);
  const inside=mat('Unexposed sheet iron','#53666b',.66,.3);
  const sideLap=mat('Raised side overlaps','#779398',.48,.42);
  const sheared=mat('Oxide at sheared edges','#a26647',.68,.33);
  const edge=mat('Polished zinc edges','#a0b6b7',.47,.53);
  const iron=mat('Oiled iron straps','#37494c',.54,.46);
  const green=mat('Deep green girder paint','#285555',.54,.32);
  const worn=mat('Faded girder arrises','#547a76',.46,.37);
  const brass=mat('Weathered bolt heads','#c79052',.48,.55);
  const steel=mat('Galvanized screw heads','#9bafac',.44,.58);
  const tar=mat('Pitch washers','#403939',.81,.03);
  const timber=mat('Oiled fir purlins','#995d37',.8,.01);
  const wood=mat('Sawn larch','#b77b4d',.78,.02);
  const primer=mat('Red oxide primer','#a65537',.63,.31);
  const batches=new Map();

  function put(g,m) {
    if(!batches.has(m))batches.set(m,[]);
    batches.get(m).push(g.index?g.toNonIndexed():g);
  }
  function point(x,v,z) {return [x,height-z*T+v/C,z];}
  function rod(m,p,q,r,n=8){
    const a=new V(...p),b=new V(...q);
    const g=new THREE.CylinderGeometry(r,r,a.distanceTo(b),n);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),b.clone().sub(a).normalize()));
    g.translate(...a.lerp(b,.5).toArray());put(g,m);
  }
  // Structural steel and timber are cut plumb at each end of the module.
  function rail(m,x,v,z,w,h,d,r=0) {
    const g=r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d);
    const p=g.attributes.position;
    for(let i=0;i<p.count;i++){
      p.setXYZ(i,...point(p.getX(i)+x,p.getY(i)+v,p.getZ(i)+z));
    }
    g.computeVertexNormals(); put(g,m);
  }

  // Two real faces with rolled wave normals, plus the thin visible cut edges.
  // The higher plate overlaps the lower one and lifts off slightly at its tail.
  const arrays=new Map();
  function quad(m,q,n,uv) {
    if(!arrays.has(m))arrays.set(m,{position:[],normal:[],uv:[]});
    const a=arrays.get(m);
    for(const i of [0,1,2,0,2,3]){
      a.position.push(...q[i]);
      a.normal.push(...(Array.isArray(n[0])?n[i]:n));
      a.uv.push(...(uv?uv[i]:[(q[i][0]+2)/4,(2-q[i][2])/4]));
    }
  }
  function sheetY(x,z,row){
    const t=(z+2-row*4/3)*.75;
    return amplitude*Math.cos(frequency*x)+.013*t;
  }
  function sheet(x0,x1,row,segments,lap=false) {
    const z0=-2+row*4/3;
    const z1=row===2?2:z0+4/3+.031;
    const d=lap?.006:.009;
    function section(x) {
      const h0=sheetY(x,z0,row)+(lap?.006:0);
      const h1=sheetY(x,z1,row)+(lap?.006:0);
      const slope=-frequency*amplitude*Math.sin(frequency*x);
      const normal=new V(-slope/C,1,T-.013*.75/C).normalize();
      return {
        near:point(x,h1,z1), far:point(x,h0,z0),
        lowerNear:point(x,h1-d,z1),lowerFar:point(x,h0-d,z0),
        up:normal.toArray(),down:normal.negate().toArray()
      };
    }
    for(let j=0;j<segments;j++){
      const a=section(x0+(x1-x0)*j/segments), b=section(x0+(x1-x0)*(j+1)/segments);
      quad(lap?sideLap:zinc,[a.far,a.near,b.near,b.far],[a.up,a.up,b.up,b.up]);
      if(!lap) quad(inside,[a.lowerNear,a.lowerFar,b.lowerFar,b.lowerNear],[a.down,a.down,b.down,b.down]);
      quad(lap?edge:sheared,[a.near,a.lowerNear,b.lowerNear,b.near],[0,0,1]);
      quad(edge,[a.lowerFar,a.far,b.far,b.lowerFar],[0,0,-1]);
      if(!j) quad(inside,[a.far,a.lowerFar,a.lowerNear,a.near],[-1,0,0]);
      if(j===segments-1) quad(lap?edge:inside,[b.near,b.lowerNear,b.lowerFar,b.far],[1,0,0]);
    }
  }
  for(let row=0;row<3;row++) {
    for(let panel=-2;panel<2;panel++) sheet(panel,panel+1,row,96);
    for(let k=-1;k<=1;k++) sheet(k-.03125,k+.03125,row,6,true);
  }
  for(const [m,a] of arrays) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(a.position,3));
    g.setAttribute('normal',new THREE.Float32BufferAttribute(a.normal,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(a.uv,2));
    put(g,m);
  }

  // Hook bolts are placed over the crests and carried into each cross purlin.
  for(let k=0;k<rows.length;k++) {
    const z=rows[k],row=Math.floor((z+2)*.75);
    rail(k%2?wood:timber,0,-.066,z,3.936,.077,.128,.005);
    rail(iron,0,-.108,z,3.862,.014,.121,.003);
    for(let i=0;i<fixings.length;i++) {
      const x=fixings[i];
      const p=point(x,sheetY(x,z,row)+(i>=16?.006:0),z);
      const at=t=>[x,p[1]+t*C,p[2]+t*S];
      rod(tar,at(-.008),at(.0065),.025,8);
      rod((i+3*k)%5===0||i>=16?brass:steel,at(.006),at(.023),.0165,6);
    }
  }

  // Built-up longitudinals and the edge angles around the supporting timbers.
  for(const x of [-1.913,-1,0,1,1.913]) {
    rail(green,x,-.198,0,.046,.158,3.894,.005);
    rail(worn,x,-.122,0,.159,.024,3.887,.004);
    rail(iron,x,-.262,0,.161,.027,3.893,.004);
    for(let k=0;k<rows.length;k++) {
      const z=rows[k];
      rail(primer,x,-.118,z,.172,.024,.06,.003);
      rod(brass,point(x,-.274,z),point(x,-.286,z),.024,6);
    }
  }
  for(const sign of [-1,1]){
    rail(green,1.981*sign,-.155,0,.03,.212,3.924,.004);
    rail(worn,1.974*sign,-.054,0,.051,.026,3.92,.004);
    rail(iron,1.975*sign,-.259,0,.047,.029,3.932,.003);
    for(const z of rows){
      rod(brass,point(sign*1.982,-.156,z),point(sign*2,-.156,z),.023,6);
    }
    // The eave fastenings stand clear of the open corrugations.
    rail(green,0,-.159,sign*1.951,3.98,.229,.046,.004);
    rail(worn,0,-.272,sign*1.968,4,.032,.064);
    rail(primer,0,-.059,sign*1.967,3.994,.029,.054,.003);
    rail(wood,0,-.148,sign*1.976,3.948,.109,.008);
    for(const x of [-1.912,-1,0,1,1.912]) {
      rail(iron,x,-.154,sign*1.979,.134,.226,.029,.007);
      for(const v of [-.101,-.206]) {
        const end=point(x,v,sign*2);
        rod(brass,[x,end[1],sign*1.987],end,.023,6);
      }
    }
  }
  for(const [m,list] of batches) {
    const part=new THREE.Mesh(mergeGeometries(list),m);
    part.name=m.name;roof.add(part);
  }
  return roof;
}

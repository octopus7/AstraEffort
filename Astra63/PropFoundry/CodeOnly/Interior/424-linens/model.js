import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// 나무 베틀 • freestanding two-beam tapestry loom. Weaver sits on the +Z side.
// Both trestles meet the floor at Y=0. The working width is 86 cm.
export const view = [.48,.27,1];
const {sin,cos,PI}=Math;
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const axis=V(1,0,0);
const up=V(0,1,0);
const face=V(0,0,1);
const P=(x,y,d=0)=>V(x,y,.105-.126*y+d);

function paint(w,h,draw) {
  const canvas=document.createElement('canvas');
  canvas.width=w;
  canvas.height=h;
  const p=canvas.getContext('2d');
  draw(p,w,h);
  const map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace;
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.anisotropy=8;
  return map;
}
function grain(rand) {
  return paint(768,384,(p,w,h)=>{
    const g=p.createLinearGradient(0,0,0,h);
    for(let i=0;i<=8;i++)g.addColorStop(i/8,i%2?'#fcdfad':'#c69a79');
    p.fillStyle=g;
    p.fillRect(0,0,w,h);
    for(let i=0;i<650;i++) {
      const x=rand()*1100-360,y=rand()*384, l=rand()**2*490+18;
      const delta=sin(y*.17)*1.8;
      p.fillStyle=i%3===0?'#ffedc744':'#7433182a';
      p.beginPath();
      p.moveTo(x,y);
      p.bezierCurveTo(x+l*.22,y-delta,x+l*.63,y+delta*4+rand()*6,x+l,y+delta);
      p.quadraticCurveTo(x+l*.32,y+delta+rand()**4*8,x,y);
      p.fill();
    }
    for(let i=0;i<10;i++) {
      const x=rand()*w,y=rand()*h;
      for(let j=0;j<6;j++) {
        p.beginPath();
        p.ellipse(x-j*2,y,4+j*j*2,1.7+j*1.44,.03,0,PI*2);
        p.strokeStyle=j===0?'#622f2089':'#81382448';
        p.lineWidth=1.35;
        p.stroke();
      }
    }
    for(let i=0;i<2900;i++) {
      p.fillStyle=i%2?'#6a322819':'#fffbd842';
      p.fillRect(rand()*w,rand()*h,rand()*27,rand()*1.4);
    }
  });
}

// A stepped, two-color diamond twill. Every pick is snapped to the woven grid.
function twill(rand) {
  return paint(768,1024,(p,w,h)=>{
    const colors=['#176575','#eca348','#f6ddac','#a13b2a','#153b53','#328e91','#dc6741'];
    const grid=4;
    function pattern(x,y) {
      const r=Math.abs((y+2)%128-64);
      const edge=Math.abs(x-95.5);
      const a=Math.abs(x%64-31.5);
      if(edge>93)return 4;
      if(edge>91)return 2;
      if(edge>88)return 3;
      if(edge>86)return 1;
      if(r>=62)return 1;
      if(r>=60)return 4;
      if(r>=58)return 2;
      if(r>=48)return Math.abs(x%16-7.5)+Math.abs(r-53)<4.9?1:3;
      if(r>=46)return 2;
      if(r>=43)return 4;
      if(r>=40)return 5;
      if(r>=38)return 2;
      const d=a+r*.83;
      if(d<4.5)return 4;
      if(d<9)return 2;
      if(d<15)return 6;
      if(d<18.5)return 3;
      if(d<21)return 1;
      if(d<24)return 4;
      if(d<26)return 2;
      if(d>49)return 5;
      if(d>46)return 1;
      if(d>43)return 4;
      return 0;
    }
    for(let y=0;y<h/grid;y++) for(let x=0;x<w/grid;x++) {
      p.fillStyle=colors[pattern(x,y)];
      p.fillRect(x*grid,y*grid,grid,grid);
      p.fillStyle=rand()>.5?'#35151d18':'#ffffe71c';
      p.fillRect(x*grid,y*grid,grid,grid);
    }
    for(let y=0;y<h;y+=4) {
      p.fillStyle='#411c2440';
      p.fillRect(0,y,w,1.06);
      p.fillStyle='#ffebbc44';
      p.fillRect(0,y+1,w,.85);
      for(let x=0;x<w;x+=8) {
        p.fillStyle='#ffffdd47';
        p.fillRect(x+(y%8===0?4:0),y+1,1.5,2.1);
      }
    }
    for(let i=0;i<12000;i++) {
      p.fillStyle=i%2?'#ffefc02b':'#35111c1a';
      p.fillRect(rand()*w,rand()*h,rand()*12,rand()*1.1);
    }
  });
}

export function createProp() {
  let seed=739;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const root=new THREE.Group();
  root.name='나무 베틀';
  const wood=grain(rand), cloth=twill(rand);
  const bins=new Map();
  function material(name,color,roughness,metalness=0,map=null) {
    const mat=new THREE.MeshStandardMaterial({name,color,roughness,metalness,map,vertexColors:true});
    bins.set(mat,[]);
    return mat;
  }
  const oak=material('Quarter-sawn oak • waxed trestles','#be7541',.56,0,wood);
  const aged=material('Dark, oil-stained elm • beams and pegs','#895032',.55,0,wood);
  const boxwood=material('Blond boxwood • polished wear surfaces','#f8b667',.44,0,wood);
  const metal=material('Blacksmith’s iron • blued fittings','#38454a',.43,.57);
  const brass=material('Worn brass bushings','#d79649',.36,.64);
  const linen=material('Cream linen warp','#ecd3a5',.88);
  const flax=material('Twisted flax tie cords','#c69560',.81);
  const red=material('Madder-dyed wool','#cc5130',.89);
  const blue=material('Indigo yarn','#146475',.82);
  const woven=material('Wool tapestry • diamond twill and selvage stripes','#ffffff',.88,0,cloth);
  const textile=paint(256,128,(p,w,h)=>{
    p.fillStyle='#f6e4c1';
    p.fillRect(0,0,w,h);
    for(let i=0;i<126;i++) {
      p.fillStyle=i%2?'#67433134':'#fffff076';
      p.fillRect(i*2,0,1+rand(),h);
    }
  });
  const roll=material('Spun wool • wound warp beam','#efddb8',.88,0,textile);
  function add(mat,g) {
    if(!g.hasAttribute('color'))g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*3).fill(1),3));
    bins.get(mat).push(g.index ? g.toNonIndexed() : g);
  }
  function builder(mat) {
    const pos=[],rgb=[],uv=[],idx=[];
    const point=(p,u,v,level=1)=>{
      pos.push(p.x,p.y,p.z); rgb.push(level,level,level); uv.push(u,v);
      return pos.length/3-1;
    };
    const quad=(a,b,c,d)=>idx.push(a,b,d,b,c,d);
    function end() {
      const g=new THREE.BufferGeometry();
      for(const [k,vs,n] of [['position',pos,3],['color',rgb,3],['uv',uv,2]])
        g.setAttribute(k,new THREE.Float32BufferAttribute(vs,n));
      g.setIndex(idx);
      g.computeVertexNormals();
      add(mat,g);
    }
    return {point,quad,idx,end};
  }
  // Extrude an octagonal section along the grain, with small polished end chamfers.
  function timber(a,b,w,d,mat=oak,normal=face,bevel=.009) {
    const along=b.clone().sub(a).normalize();
    const side=normal.clone().cross(along).normalize();
    const front=along.clone().cross(side);
    const l=a.distanceTo(b);
    const f=Math.min(bevel,w*.24,d*.24,l*.16);
    const out=builder(mat);
    const phase=rand();
    const rows=[];
    const levels=[[0,.68,.63],[f,0,1.15],[l-f,0,1],[l,.68,.72]];
    for(const [x,inset,gain] of levels) {
      const u=w*.5-inset*f, v=d*.5-inset*f;
      const r=f*(1-inset*.65);
      const border=[[-u+r,-v],[-u,-v+r],[-u,v-r],[-u+r,v],[u-r,v],[u,v-r],[u,-v+r],[u-r,-v]];
      const ids=[];
      for(let i=0;i<=8;i++) {
        const [y,z]=border[i%8];
        const p=a.clone().addScaledVector(along,x).addScaledVector(side,y).addScaledVector(front,z);
        ids.push(out.point(p,phase+x*1.43,phase+i/8,gain*(.95+y/w*.15+z/d*.08)));
        if(rows.length&&i) {
          const prev=rows[rows.length-1];
          out.quad(prev[i-1],ids[i-1],ids[i],prev[i]);
        }
      }
      rows.push(ids);
    }
    for(let i=1;i<7;i++)out.idx.push(rows[0][0],rows[0][i],rows[0][i+1],rows[3][0],rows[3][i+1],rows[3][i]);
    out.end();
  }
  // Turned parts are specified in an axial section. Profiles run from -X to +X.
  function turned(p,dir,shape,mat,n=16,repeats=1) {
    const q=new THREE.Quaternion().setFromUnitVectors(axis,dir.clone().normalize());
    const out=builder(mat);
    const first=shape[0][0], length=shape[shape.length-1][0]-first;
    const phase=rand();
    for(let j=0;j<shape.length;j++) {
      const [x,r,shade=1]=shape[j];
      for(let i=0;i<=n;i++) {
        const t=i*2*PI/n;
        const pt=V(x,r*sin(t),r*cos(t)).applyQuaternion(q).add(p);
        const k=out.point(pt,phase+repeats*(x-first)/length,i/n,shade*(.94+.06*sin(t)));
        if(j&&i) {
          if(r) out.idx.push(k-n-2,k-1,k);
          if(shape[j-1][1])out.idx.push(k-n-2,k,k-n-1);
        }
      }
    }
    out.end();
  }
  function pin(p,dir,l,r,mat,n=12) {
    const f=Math.min(r*.23,l*.24);
    turned(p,dir,[[0,0,.74],[0,r-f],[f,r,1.15],[l-f,r],[l,r-f,.91],[l,0,.72]],mat,n);
  }
  function rod(a,b,r,mat,n=12) {
    pin(a,b.clone().sub(a),a.distanceTo(b),r,mat,n);
  }
  function cord(points,r,mat=linen,segments=10,sides=5) {
    const curve=new THREE.CatmullRomCurve3(points);
    add(mat,new THREE.TubeGeometry(curve,segments,r,sides,false));
  }
  // Broad feet, sloping stiles and triangular mortised braces.
  const ex=.545, left=V(-1,0,0);
  for(const side of [-1,1]) {
    const x=side*ex, out=V(side,0,0);
    timber(V(x,.064,-.455),V(x,.064,.455),.133,.128,oak,up,.018);
    timber(P(x,.073),P(x,1.868),.119,.133,oak,face,.014);
    timber(V(x,.106,-.385),P(x,1.212,-.033),.088,.097,aged,axis,.011);
    timber(V(x,.098,.382),P(x,.548,.039),.078,.094,oak,axis,.012);
    timber(P(x,1.754),P(x,1.78),.14,.149,aged,face,.006);
    timber(P(x,1.86),P(x,1.895),.103,.114,boxwood,face,.006);
    for(const [y,z] of [[.064,.31],[.064,-.355],[.153,.204],[.51,.105],[1.176,-.062],[1.817,-.13]]) {
      pin(V(x+side*.042,y,z),out,.028,.016,aged,10);
    }
    for(const z of [-.439,.439]) {
      const dir=V(0,0,Math.sign(z));
      pin(V(x,.065,z),dir,.025,.025,aged,10);
      pin(V(x,.065,z+Math.sign(z)*.022),dir,.008,.013,boxwood,9);
    }
    for(const y of [.19,1.816]) {
      pin(P(x,y,.06),face,.019,.018,aged);
      pin(P(x,y,.075),face,.007,.009,boxwood,9);
    }
    for(const y of [.735,1.516]) {
      pin(P(x,y,.052),face,.034,.018,aged);
    }
  }
  timber(P(-.544,1.811),P(.544,1.811),.074,.082,aged);
  timber(P(-.546,.182),P(.546,.182),.076,.076,aged);
  timber(V(-.537,.106,-.349),V(.537,.106,-.349),.081,.078,oak);

  const upper=1.611, lower=.399;
  for(const y of [lower,upper]) {
    turned(P(0,y),axis,[[-.679,0],[-.679,.032],[-.667,.045],[-.654,.046],[-.645,.04],
      [-.485,.04],[-.481,.064],[-.468,.069],[.468,.069],[.481,.064],[.485,.04],
      [.645,.04],[.659,.038],[.659,0]],aged,24);
    for(const side of [-1,1]) {
      const dir=V(side,0,0);
      turned(P(.434*side,y),dir,[[0,.06],[0,.083],[.006,.09],[.022,.09],
        [.029,.08],[.032,.064]],boxwood,20);
      turned(P(.598*side,y),dir,[[0,.031],[.004,.066],[.016,.068],[.024,.059],
        [.026,.032]],metal,18);
      pin(P(side*.621,y),dir,.015,.05,brass,16);
    }
  }
  turned(P(0,upper),axis,[[-.431,.067],[-.43,.079],[-.409,.091],[-.382,.095],[-.224,.092],
    [.027,.094],[.156,.092],[.392,.094],[.414,.09],[.43,.079],[.43,.067]],roll,24,1.07);

  // Cloth wraps the lower beam, then comes off tangent to the working surface.
  const clothWidth=.856;
  const fell=.968;
  {
    const out=builder(woven);
    const rows=[];
    const sections=[];
    for(let j=0;j<=22;j++) {
      const a=2*PI*(j/22-1);
      sections.push([lower+.105*sin(a),P(0,lower).z+.105*cos(a),.105*a]);
    }
    for(let j=1;j<=9;j++) {
      const y=lower+(fell-lower)*j/9;
      sections.push([y,P(0,y,.106).z,y-lower]);
    }
    for(const [y,z,dist] of sections) {
      const row=[];
      for(let i=0;i<=32;i++) {
        const u=i/32, x=clothWidth*(u-.5);
        const wav=.0018*sin(u*38+y*.8)+.0011*cos(u*57+y*2);
        const shade=.965+.042*sin(u*29)+.018*cos(74*u)-.073*(i===0||i===32);
        row.push(out.point(V(x,y+(y===fell?wav:0),z+wav),u,.56+dist/1.118,shade));
        if(rows.length&&i) {
          const prev=rows[rows.length-1];
          out.quad(prev[i-1],prev[i],row[i],row[i-1]);
        }
      }
      rows.push(row);
    }
    out.end();
    woven.side=THREE.DoubleSide;
    for(const s of [-1,1]) {
      const dir=V(s,0,0);
      pin(P(s*.414,lower),dir,.016,.103,red,24);
      pin(P(s*.428,lower),dir,.003,.093,linen,20);
    }
  }

  // Individual front and back warp ends pass on opposite sides of the shed rod.
  const count=69;
  for(let i=0;i<count;i++) {
    const x=clothWidth*(i/(count-1)-.5);
    const a=i%2===0;
    const pts=[P(x,fell-.005,.106),P(x,1.048,a ? .128 : .079),
      P(x,1.295,a ? .129 : .066),P(x,1.399,a ? .102 : .115),P(x,upper,.093)];
    cord(pts,a ? .00382 : .0033, i%7===1?flax:linen,7,4);
  }
  for(const y of [1.311,1.401]) {
    const z=y===1.311?.101:.095;
    rod(P(-.498,y,z),P(.498,y,z),.0135,boxwood,12);
    for(const side of [-1,1]) {
      pin(P(side*.442,y,z),V(side,0,0),.031,.018,aged,10);
      cord([P(side*.448,y,z+.009),P(side*.463,y+.014,z),P(side*.499,y+.008,.037),
        P(side*.537,y,.038)],.0048,flax,7,5);
    }
  }
  // A floating heddle rod and paired cord heddles collect alternate threads.
  rod(P(-.51,1.218,.176),P(.51,1.218,.176),.019,aged,14);
  for(let i=0;i<count;i+=4) {
    const x=clothWidth*(i/(count-1)-.5);
    cord([P(x-.004,1.218,.127),P(x-.003,1.24,.175),P(x,1.221,.198),
      P(x+.004,1.196,.178),P(x+.005,1.214,.126)],.0026,linen,8,4);
  }
  for(const side of [-1,1]) {
    const x=side*.467;
    cord([P(x,1.218,.177),P(x,1.36,.16),P(side*.502,1.493,.098),P(side*.545,1.518,.071)],
      .0053,flax,10,5);
    pin(P(side*.474,1.218,.176),V(side,0,0),.034,.024,boxwood,12);
  }

  // The ratchet has a shallow ramp and a square stop on each tooth.
  function ratchet(y,sign) {
    const origin=P(.646,y);
    const out=builder(metal);
    const contour=[[.012,.079],[.068,.095],[.087,.095],[.09,.08]];
    const teeth=11;
    const section=[[-.013,.04,.65],[-.013,1,1],[-.009,1.04,1.17],[.009,1.04,.78],
      [.013,1,.98],[.013,.04,.61]];
    const rows=[];
    for (const [d,s,shade] of section) {
      const ids=[];
      for(let i=0;i<=4*teeth;i++) {
        const [f,r]=contour[i%4];
        const a=2*PI*sign*(Math.floor(i/4)+f*teeth)/teeth;
        const radius=s>.1 ? r*s : s;
        const p=origin.clone().add(V(d,radius*sin(a),radius*cos(a)));
        ids.push(out.point(p,.5+d*25,i/(4*teeth),shade));
        if(i&&rows.length) {
          const prev=rows[rows.length-1];
          if(sign>0)out.quad(prev[i-1],ids[i-1],ids[i],prev[i]);
          else out.quad(prev[i-1],prev[i],ids[i],ids[i-1]);
        }
      }
      rows.push(ids);
    }
    out.end();
    pin(P(.658,y),axis,.026,.061,brass,18);
    pin(P(.672,y),axis,.047,.041,aged,16);
    pin(P(.715,y),axis,.013,.022,brass,12);
    const lock=P(.636,y-.144*sign,.034);
    timber(lock,origin.clone().add(V(-.003,-.026*sign,.086)),.029,.019,metal,axis,.005);
    pin(lock.clone().add(V(-.045,0,0)),axis,.066,.016,brass,12);
    pin(lock.clone().add(V(.018,0,0)),axis,.009,.009,metal,10);
    pin(P(-.672,y),left,.015,.042,brass,16);
    pin(P(-.684,y),left,.019,.026,aged,10);
  }
  ratchet(upper,1);
  ratchet(lower,-1);
  // Cross handle for tensioning the warp and a take-up crank on the cloth beam.
  for(let i=0;i<4;i++) {
    const a=i*PI/2+.44;
    const dir=V(0,sin(a),cos(a));
    turned(P(.696,upper),dir,[[.022,.014],[.078,.012],[.09,.019],[.098,.021],
      [.118,.02],[.125,.016],[.128,0]],boxwood,12);
  }
  const crank=P(.691,lower).add(V(0,-.13,.122));
  timber(P(.691,lower),crank,.046,.026,aged,axis,.007);
  pin(crank.clone().add(V(-.016,0,0)),axis,.052,.029,brass);
  turned(crank,axis,[[.03,.012],[.042,.023],[.055,.023],[.069,.018],[.116,.022],
    [.131,.027],[.143,.026],[.151,.019],[.154,0]],boxwood,14);
  for(const x of [-ex,ex]) {
    for(const y of [upper,lower]) {
      for(const sign of [-1,1]) {
        const a=y+sign*.058;
        timber(P(x-.062,a,.068),P(x+.062,a,.068),.022,.011,metal,face,.004);
        for(const s of [-1,1])pin(P(x+s*.042,a,.071),face,.007,.007,brass,8);
      }
    }
  }

  // Small boat shuttle suspended from the beater; the red weft still feeds into
  // the topmost pick. A narrow open frame surrounds the wound wooden bobbin.
  const q=P(-.432,.925,.183);
  const long=V(-.197,.973,-.116).normalize(), short=V(.98,.198,0).normalize();
  const S=(s,t=0,d=0)=>q.clone().addScaledVector(long,s).addScaledVector(short,t).addScaledVector(face,d);
  for(const side of [-1,1]) {
    timber(S(-.111,side*.036),S(.111,side*.036),.014,.026,boxwood,face,.004);
    const dir=long.clone().multiplyScalar(side);
    turned(q,dir,[[.088,.021],[.097,.04],[.108,.042],[.127,.036],
      [.148,.024],[.168,.012],[.172,.006],[.173,0]],oak,12);
    pin(S(.12*side,0,.027),face,.011,.012,aged,10);
  }
  rod(S(-.112),S(.112),.011,aged,10);
  turned(q,long,[[-.077,.009],[-.068,.019],[-.059,.026],[-.022,.027],
    [.023,.026],[.058,.024],[.071,.016],[.08,.009]],red,16);
  for(const side of [-1,1])pin(S(.073*side),long.clone().multiplyScalar(side),.009,.024,boxwood);
  const wind=[];
  for(let i=0;i<=92;i++) {
    const a=i*PI/4;
    wind.push(S(-.054+i*.00115,.0266*cos(a),.0266*sin(a)));
  }
  cord(wind,.0019,red,94,4);
  cord([S(.116,0,.032),P(-.484,1.166,.188),P(-.482,1.237,.189),
    P(-.497,1.217,.159),S(.123,0,-.021)],.0041,flax,16,5);
  cord([S(-.012,.017,.023),P(-.368,.874,.162),P(-.317,.894,.13),P(-.311,.968,.108)],
    .0029,red,16,5);
  rod(P(-.428,fell,.106),P(.425,fell,.106),.004,red,8);

  // The wool comb is hung by a cord through its handle on a projecting peg.
  pin(P(ex,1.122,.058),face,.092,.014,aged);
  pin(P(ex,1.122,.146),face,.012,.022,boxwood);
  cord([P(.525,1.022,.119),P(.531,1.127,.12),P(.55,1.138,.122),
    P(.563,1.109,.118),P(.544,1.023,.113)],.0043,blue,10,5);
  const C=(x,y,d=0)=>P(.54+x+(y-.98)*.119,y,.106+d);
  timber(C(0,1.047),C(0,.892),.047,.037,boxwood,face,.009);
  pin(C(0,1.022,.011),face,.012,.009,aged,9);
  timber(C(-.072,.905),C(.072,.887),.047,.037,oak,face,.009);
  for(let i=-4;i<=4;i++) {
    const y=.881-i*.0019;
    const end=C(.015*i-.005,y-.087);
    turned(C(.015*i,y),end.clone().sub(C(.015*i,y)),[[0,.006],[.04,.0054],[.077,.004],[.085,.001],[.086,0]],boxwood,7);
  }
  for(const [mat,geos] of bins) if(geos.length) {
    const mesh=new THREE.Mesh(mergeGeometries(geos),mat);
    mesh.name=mat.name;
    root.add(mesh);
  }
  return root;
}

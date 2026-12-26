import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Side-tipping V skip, locked one notch off centre. Wheel treads at y=0,
// centres z=±.324 m, with the flanges inside a 600 mm clear gauge.
export const view=[1.23,.395,1];
export function createProp(){
  const wagon=new THREE.Group(),groups=new Map(),V=THREE.Vector3;
  wagon.name='Side tipping mine skip';
  const pivot=.977, tilt=.52, pi=Math.PI;
  const M=(name,color,metalness=.43,roughness=.55,map=null)=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,map});
  function wornSheet(){
    if(typeof document==='undefined')return null;
    const c=document.createElement('canvas');c.width=1024;c.height=1536;
    const g=c.getContext('2d');let seed=43426;
    const r=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    const grad=g.createLinearGradient(0,0,0,c.height);
    for(const [p,n] of [[0,199],[.04,242],[.27,226],[.39,198],[.5,167],[.68,221],[.92,250],[1,205]])
      grad.addColorStop(p,'rgb('+n+','+(n-6)+','+(n-8)+')');
    g.fillStyle=grad;g.fillRect(0,0,c.width,c.height);
    for(let i=0;i<180;i++){
      const x=r()*1024,y=r()*1536,radius=14+r()*143;
      const f=g.createRadialGradient(x,y,1,x,y,radius);
      const v=r()<.5?'75,59,54':'255,239,222';
      f.addColorStop(0,'rgba('+v+',.13)');f.addColorStop(1,'rgba('+v+',0)');
      g.fillStyle=f;g.fillRect(x-radius,y-radius,radius*2,radius*2);
    }
    for(let i=0;i<940;i++){
      const x=r()*1024,y=r()*1536,d=r()-.5,h=7+r()**4*157;
      g.beginPath();g.moveTo(x,y);
      g.lineTo(x+d*h*.5-r()*3,y+h*.5);
      g.lineTo(x+d*h,y+h);g.lineTo(x+d*h*.42+1,y+h*.43);
      g.lineTo(x+1+r(),y);
      g.fillStyle=r()<.5?'rgba(46,29,24,.13)':'rgba(255,244,217,.32)';g.fill();
    }
    for(let i=0;i<2300;i++){
      const x=r()*1024,y=r()*1536;
      g.fillStyle=r()<.5?'rgba(73,49,31,.32)':'rgba(255,245,215,.58)';
      g.fillRect(x,y,.8+2*r()**3,1+4*r()**3);
    }
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
    t.anisotropy=4;t.name='Dragged ore scuffs on rolled iron';return t;
  }
  const scuffs=wornSheet();
  const shell=M('Red oxide skip enamel','#d35c35',.31,.56,scuffs),
    inside=M('Abraded inner steel','#936857',.54,.65,scuffs),
    plate=M('Vermilion end cheeks','#b6472b',.33),
    band=M('Folded hopper strapping','#8d3826',.47),
    trim=M('Sun faded strap edges','#d67645',.32),
    grey=M('Forged rim iron','#505d61',.59,.48),
    lower=M('Darkened wheel castings','#3f5056',.62,.61),
    tread=M('Polished wheel treads','#9aa4a7',.77,.31),
    dark=M('Oil blackened iron','#30393d',.5),
    green=M('Petroleum green underframe','#245453',.42),
    highlight=M('Worn enamel edges','#53817c',.43),
    bronze=M('Turned bronze bearings','#bf8a45',.63,.4),
    nut=M('Bright steel bolt heads','#949692',.64,.42),
    hand=M('Varnished ash grip','#d88a40',.06,.57);

  // Until the end plates are fitted the helper coordinates are hopper-local.
  let moving=true;
  function put(m,g){
    if(moving)g.rotateX(tilt).translate(0,pivot,0);
    if(!groups.has(m))groups.set(m,[]);
    groups.get(m).push(g.index?g.toNonIndexed():g);
  }
  function box(m,x,y,z,w,h,d,b=0,a=0){
    const g=b?new RoundedBoxGeometry(w,h,d,1,b):new THREE.BoxGeometry(w,h,d);
    put(m,g.rotateX(a).translate(x,y,z));
  }
  function rod(m,p,q,r,n=12,b=r){
    const d=new V(...q).sub(new V(...p)),u=new V(...p).addScaledVector(d,.5);
    put(m,new THREE.CylinderGeometry(b,r,d.length(),n)
      .applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),d.normalize())).translate(...u));
  }
  function beam(m,x,a,b,w,h,bevel=.006){
    const dy=b[0]-a[0],dz=b[1]-a[1];
    box(m,x,(a[0]+b[0])*.5,(a[1]+b[1])*.5,w,Math.hypot(dy,dz),h,bevel,Math.atan2(dz,dy));
  }
  function link(m,pts,r,n=20){
    put(m,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new V(...p))),n,r,8));
  }
  function panel(m,data,uv){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(data.flat(),3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv.flat(),2));g.computeVertexNormals();
    put(m,g);
  }
  const section=[];
  // Rolling radius 244 mm and tangent straight cheeks. Each point stores
  // height, transverse distance and the angle of the outward normal.
  const bend=1.11;
  const arc=t=>[-.175-.244*Math.cos(t),.244*Math.sin(t),t];
  const [ky,kz]=arc(bend), lip=.399;
  const width=kz+(lip-ky)/Math.tan(bend);
  section.push([lip,-width,-bend]);
  for(let i=0;i<=14;i++)section.push(arc(-bend+2*bend*i/14));
  section.push([lip,width,bend]);
  function surface(x,i,off){
    const [y,z,a]=section[i];
    return [x,y-off*Math.cos(a),z+off*Math.sin(a)];
  }
  const lengths=[0];
  for(let i=1;i<section.length;i++)lengths.push(lengths[i-1]+Math.hypot(section[i][0]-section[i-1][0],section[i][1]-section[i-1][1]));
  // Sweep a rolled strip between the two lips, with separate outer / inner
  // finishes. The end cheek plates close the ends of the shell.
  function strip(x,w,inset,depth,a,b,c){
    const l=x-w*.5,r=x+w*.5,o=inset+depth;
    for(let i=0;i<section.length-1;i++){
      const j=i+1,v=lengths[i]/lengths.at(-1),t=lengths[j]/lengths.at(-1);
      function quad(m,A,B,C,D){
        panel(m,[A,B,C,C,D,A],[[0,v],[1,v],[1,t],[1,t],[0,t],[0,v]]);
      }
      quad(a,surface(l,i,o),surface(r,i,o),surface(r,j,o),surface(l,j,o));
      quad(b,surface(r,i,inset),surface(l,i,inset),surface(l,j,inset),surface(r,j,inset));
      quad(c,surface(l,i,inset),surface(l,i,o),surface(l,j,o),surface(l,j,inset));
      quad(c,surface(r,i,o),surface(r,i,inset),surface(r,j,inset),surface(r,j,o));
    }
  }
  strip(0,1.466,-.016,.016,shell,inside,plate);
  for(const s of [-1,1]){
    for(const x of [-.692,-.332,.332,.692]){
      if(s===1)strip(x,.056,0,.012,band,plate,trim);
      for(let i=0;i<4;i++){
        const a=.114+i*.228,y=ky+(lip-ky)*a,z=(kz+(width-kz)*a)*s;
        const offset=t=>[x,y-Math.cos(bend)*t,z+s*Math.sin(bend)*t];
        rod(i===3?trim:grey,offset(.01),offset(.022),.014,8,.011);
      }
    }
    const z=width*s;
    box(band,0,lip-.018,z,1.508,.068,.047,.009,s*.04);
    box(grey,0,lip+.017,z+s*.006,1.54,.037,.078,.011);
    box(nut,0,lip+.033,z+s*.011,1.512,.011,.043,.004);
    for(let j=-4;j<=4;j++){
      const x=.169*j;
      rod(trim,[x,lip-.025,z+s*.021],[x,lip-.025,z+s*.035],.013,8,.01);
    }
    // Riveted end plates, with pressed diagonal ribs behind the trunnion.
    const shape=new THREE.Shape(section.map(([y,z])=>new THREE.Vector2(z,y)));
    shape.closePath();
    const g=new THREE.ExtrudeGeometry(shape,{depth:.021,bevelEnabled:true,bevelSize:.003,bevelThickness:.004,bevelSegments:1});
    put(plate,g.rotateY(pi*.5).translate(s*.734-.0105,0,0));
    box(grey,s*.737,lip+.014,0,.062,.041,2*width+.047,.009);
    box(trim,s*.752,lip-.024,0,.018,.048,2*width,.005);
    box(band,s*.716,lip-.027,0,.019,.06,2*width-.081,.004);
    rod(band,[s*.727,0,0],[s*.709,0,0],.086,24,.077);
    rod(grey,[s*.71,0,0],[s*.7,0,0],.044,12,.042);
    for(let j=-3;j<=3;j++){
      const z=j*.137;
      rod(trim,[s*.712,lip-.028,z],[s*.699,lip-.028,z],.012,8,.01);
    }
    for(const t of [-1,1]){
      beam(band,s*.716,[ky+.017,t*(kz-.028)],[lip-.04,t*(width-.051)],.013,.033,.004);
      beam(band,s*.754,[.024,t*.039],[.366,t*.444],.028,.062);
      beam(trim,s*.766,[.063,t*.08],[.339,t*.402],.012,.019,.004);
      beam(band,s*.752,[ky,t*kz],[lip-.03,t*(width-.017)],.02,.051);
      for(let j=0;j<5;j++){
        const f=j/5+.1,y=ky+(lip-ky)*f,z=t*(kz+(width-kz)*f-.013);
        rod(trim,[s*.759,y,z],[s*.772,y,z],.013,8,.01);
      }
      for(let j=0;j<3;j++){
        const y=lip-.022,z=t*(.078+j*.17);
        rod(grey,[s*.759,y,z],[s*.77,y,z],.012,8);
      }
    }
    rod(band,[s*.746,0,0],[s*.77,0,0],.146,28,.135);
    rod(grey,[s*.765,0,0],[s*.818,0,0],.092,24);
    // The perforated quadrant travels with the skip.
    const sector=new THREE.Shape(),r=.336,ri=.263,alpha=1.185;
    for(let i=0;i<=26;i++){
      const a=-alpha+i*alpha/13;
      if(i===0)sector.moveTo(Math.sin(a)*r,-Math.cos(a)*r);
      else sector.lineTo(Math.sin(a)*r,-Math.cos(a)*r);
    }
    for(let i=26;i>=0;i--){
      const a=-alpha+i*alpha/13;
      sector.lineTo(Math.sin(a)*ri,-Math.cos(a)*ri);
    }
    sector.closePath();
    for(let j=-4;j<=4;j++){
      const a=j*.26,hole=new THREE.Path();
      hole.absarc(Math.sin(a)*.299,-Math.cos(a)*.299,.02,0,pi*2,true);
      sector.holes.push(hole);
    }
    put(grey,new THREE.ExtrudeGeometry(sector,{depth:.018,bevelEnabled:false,curveSegments:5}).rotateY(pi*.5).translate(s*.782-.009,0,0));
    for(const t of [-1,1])beam(band,s*.767,[-.063,.025*t],[-.267,.116*t],.022,.049);
  }

  // The upright bearing yokes, locking pin and chassis stay level.
  moving=false;
  for(const s of [-1,1]){
    box(green,0,.401,s*.326,1.778,.102,.123,.011);
    box(highlight,0,.453,s*.326,1.753,.017,.143,.004);
    box(dark,0,.355,s*.326,1.765,.022,.141,.005);
    for(let j=-3;j<=3;j++)rod(j%2===0?grey:nut,[j*.233,.402,s*.384],[j*.233,.402,s*.401],.016,8,.014);
    const X=.837*s;
    box(green,X,.404,0,.135,.122,.849,.011);
    box(dark,s*.896,.4,0,.043,.117,.82,.007);
    for(const k of [-1,1]){
      const z=.319*k;
      box(green,X,.475,z,.159,.064,.155,.008);
      beam(green,X,[.465,z],[pivot,0],.085,.095,.01);
      beam(highlight,s*.88,[.498,z*.934],[pivot,0],.014,.036,.004);
      rod(bronze,[s*.91,.4,z],[s*.935,.4,z],.023,6,.02);
      rod(grey,[s*.91,.475,z],[s*.93,.475,z],.019,8);
    }
    rod(green,[s*.797,pivot,0],[s*.897,pivot,0],.113,24,.104);
    rod(dark,[s*.889,pivot,0],[s*.916,pivot,0],.085,24);
    rod(bronze,[s*.915,pivot,0],[s*.943,pivot,0],.066,20,.064);
    rod(grey,[s*.94,pivot,0],[s*.961,pivot,0],.045,6);
    rod(nut,[s*.957,pivot,0],[s*.967,pivot,0],.02);
    box(green,X,pivot-.299,0,.093,.062,.423,.008);
    box(highlight,s*.883,pivot-.299,0,.013,.023,.401,.004);
    rod(grey,[s*.769,pivot-.299,0],[s*.923,pivot-.299,0],.019);
    rod(bronze,[s*.882,pivot-.299,0],[s*.926,pivot-.299,0],.043,12);
    rod(lower,[s*.92,pivot-.299,0],[s*.957,pivot-.299,0],.033,10);
    const release=t=>[s*.949,pivot-.299+t*.09,t*.298];
    rod(dark,release(0),release(1),.017);
    rod(hand,release(.57),release(1.04),.026,12,.024);
    rod(bronze,release(1.02),release(1.09),.026);
    // Forged draw loops and removable drop pins.
    box(grey,s*.925,.401,0,.146,.099,.159,.012);
    link(dark,[[s*.971,.396,-.054],[s*1.092,.396,-.047],[s*1.122,.396,0],[s*1.092,.396,.047],[s*.971,.396,.054]],.019);
    rod(bronze,[s*.948,.33,0],[s*.948,.472,0],.024,10);
    rod(nut,[s*.948,.462,0],[s*.948,.481,0],.033,10);
  }

  for(const x of [-.516,.516]){
    const y=.159;
    rod(dark,[x,y,-.414],[x,y,.414],.036,16);
    box(lower,x,.401,0,.146,.101,.6,.01);
    for(const s of [-1,1]){
      box(green,x,.257,s*.215,.117,.209,.098,.008);
      box(grey,x,y,s*.216,.17,.113,.105,.011);
      for(const t of [-1,1])beam(green,x+t*.051,[.205,s*.223],[.35,s*.305],.019,.031,.004);
      function lathe(m,profile){
        const g=new THREE.LatheGeometry(profile.map(([r,z])=>new THREE.Vector2(r,z)),28);
        put(m,g.rotateX(s*pi*.5).translate(x,y,0));
      }
      lathe(lower,[[.034,.284],[.17,.274],[.18,.277],[.18,.289],[.158,.297],[.156,.362],
        [.148,.374],[.129,.374],[.121,.361],[.067,.349],[.057,.375],[.033,.375],[.034,.284]]);
      lathe(tread,[[.159,.297],[.159,.36],[.155,.369],[.15,.37],[.151,.297],[.159,.297]]);
      lathe(grey,[[.064,.347],[.116,.36],[.11,.365],[.064,.354],[.064,.347]]);
      for(let j=0;j<6;j++){
        const a=j*pi/3,dx=x+.09*Math.sin(a),h=y+.09*Math.cos(a);
        rod(dark,[dx,h,.354*s],[dx,h,.362*s],.017,8,.015);
      }
      rod(dark,[x,y,s*.365],[x,y,s*.391],.061,16,.053);
      rod(bronze,[x,y,s*.386],[x,y,s*.404],.045,12,.042);
      rod(grey,[x,y,s*.405],[x,y,s*.42],.032,6);
    }
  }
  for(const [m,geos] of groups){
    const mesh=new THREE.Mesh(mergeGeometries(geos),m);mesh.name=m.name;wagon.add(mesh);
  }
  return wagon;
}

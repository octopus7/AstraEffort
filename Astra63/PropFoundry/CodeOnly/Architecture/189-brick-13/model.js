import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Four metre bay along X, four metre horizontal run along -Z. Eave at Z=+2,
// ridge cut at Z=-2. The next uphill bay goes up 4*tan(30 deg), back 4 m.
// The foot of the eave fascia is Y=0. The lantern has a clear opening below it.
export const view = [.76,.72,1];

export function createProp() {
  const result=new THREE.Group();
  result.name='Opening roof lantern on Welsh slate';
  const V=THREE.Vector3, pi=Math.PI;
  const A=pi/6, C=Math.cos(A), S=Math.sin(A), T=S/C;
  const end=2/C, depth=.288, elevation=2*T+depth/C;
  const bins=new Map();
  function finish(name,color,roughness=.60,metalness=.15,map=null){
    return new THREE.MeshStandardMaterial({name,color,roughness,metalness,map});
  }

  // Mottled sky and fine rolling marks in the blue pressed panes.
  function rolledGlass() {
    if(typeof document==='undefined') return null;
    let seed=1904;
    function rnd() {
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      return seed/4294967296;
    }
    const c=document.createElement('canvas');
    c.width=1024; c.height=512;
    const ctx=c.getContext('2d');
    const grad=ctx.createLinearGradient(0,0,0,512);
    for(const [k,color] of [[0,'#a5cccf'],[.31,'#82b6c3'],[.62,'#6a9fac'],[.93,'#477780'],[1,'#396369']]) grad.addColorStop(k,color);
    ctx.fillStyle=grad; ctx.fillRect(0,0,1024,512);
    for(const [u,w,opacity] of [[147,70,.13],[226,12,.10],[505,201,.16],[724,30,.16],[952,57,.115],[1135,96,.08]]) {
      ctx.beginPath(); ctx.moveTo(u,-5); ctx.lineTo(u+w,-5);
      ctx.lineTo(u+w-214,519); ctx.lineTo(u-214,519); ctx.closePath();
      ctx.fillStyle='rgba(238,255,249,'+opacity+')'; ctx.fill();
    }
    for(let k=0;k<420;k++) {
      const x=rnd()*1024;
      ctx.lineWidth=.2+rnd()*3;
      ctx.beginPath(); ctx.moveTo(x,-10);
      ctx.bezierCurveTo(x-5+rnd()*10,167,x-6+rnd()*12,360,x,515);
      ctx.strokeStyle=k%3?'#eafdf811':'#0e545b0e'; ctx.stroke();
    }
    for(let k=0;k<17000;k++) {
      ctx.fillStyle=k%2?'#e2f2e81a':'#1c415114';
      ctx.fillRect(1024*rnd(),512*rnd(),2*rnd()+.1,2*rnd()+.1);
    }
    const map=new THREE.CanvasTexture(c);
    map.colorSpace=THREE.SRGBColorSpace;
    map.anisotropy=4;
    return map;
  }
  const sky=rolledGlass();
  const glass=finish('Rolled blue roof glass',sky?'#ffffff':'#82b9c2',.23,.28,sky);
  const sashGlass=finish('Glazing in the open sash',sky?'#e3f5ef':'#6ca2b3',.19,.32,sky);
  const endGlass=finish('Aquamarine end lights','#72a0a8',.28,.29);
  const paint=finish('Brunswick green iron','#255052',.46,.34);
  const patina=finish('Worn green glazing bars','#487474',.52,.28);
  const seal=finish('Oiled glazing putty','#c8c3a5',.78,.01);
  const black=finish('Tarred felt and shadows','#26393b',.86,.02);
  const bronze=finish('Rolled copper flashing','#ae613d',.45,.46);
  const folded=finish('Burnished copper hems','#d08654',.38,.48);
  const brass=finish('Cast brass fasteners','#dab06c',.34,.59);
  const zinc=finish('Lead valleys','#5d767a',.58,.48);
  const slate=['#475669','#526577','#465969','#51606b','#4d5d70'].map((c,i)=>finish('Split blue slate '+(i+1),c,.79,.012));
  const oak=finish('Heart oak rafters','#91512c',.78,.01);
  const pine=finish('Sawn roof boards','#ad764a',.83,.01);
  const light=finish('Roof board grain','#c28a56',.86,.01);
  const metal=finish('Iron tie rods','#354444',.51,.54);

  // Work in orthogonal coordinates on the pitch, then stand the assembly up.
  function put(g,m,x=0,y=0,z=0) {
    g.translate(x,y,z);
    g.rotateX(A).translate(0,elevation,0);
    if(!bins.has(m)) bins.set(m,[]);
    bins.get(m).push(g.index?g.toNonIndexed():g);
  }
  function member(m,x,y,z,w,h,d,bevel=0,pitch=0) {
    const g=bevel?new RoundedBoxGeometry(w,h,d,1,bevel):new THREE.BoxGeometry(w,h,d);
    if(pitch)g.rotateX(pitch);
    put(g,m,x,y,z);
  }
  // Plumb-cut the ends of the roof at +/-2 m, including the timber below.
  function slab(m,x,y,start,stop,w,h,cut=0,r=0) {
    const g=r?new RoundedBoxGeometry(w,h,stop-start,1,r):new THREE.BoxGeometry(w,h,stop-start);
    const p=g.attributes.position;
    if(cut) {
      for(let i=0;i<p.count;i++) {
        const t=p.getZ(i)/(stop-start)+.5;
        const k=cut===2?1:cut===1?t:1-t;
        p.setZ(i,p.getZ(i)-(p.getY(i)+y)*T*k);
      }
      g.computeVertexNormals();
    }
    put(g,m,x,y,(start+stop)/2);
  }
  function rod(m,p,q,r,n=10) {
    const u=new V(...p), v=new V(...q);
    const g=new THREE.CylinderGeometry(r,r,u.distanceTo(v),n);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),v.clone().sub(u).normalize()));
    put(g,m,...u.lerp(v,.5).toArray());
  }

  const opening=1.039;
  for(const sign of [-1,1]) {
    // Side trimmers, continuous common rafters and standing lead gutters.
    slab(oak,1.925*sign,-.157,-end+.107,end-.107,.118,.252,2,.009);
    slab(oak,1.522*sign,-.148,-end+.107,end-.107,.116,.238,2,.008);
    slab(pine,1.732*sign,-.061,-opening,opening,.492,.064);
    slab(paint,sign*1.982,-.117,-end+.103,end-.103,.032,.18,2,.004);
    slab(patina,sign*1.983,-.209,-end+.103,end-.103,.033,.031,2,.004);
    for(let k=-3;k<=3;k++) {
      rod(brass,[sign*1.988,-.108,k*.625],[sign*2,-.108,k*.625],.021,6);
    }
    slab(black,1.732*sign,-.024,-opening,opening,.535,.015);
    slab(zinc,1.732*sign,.004,-opening-.008,opening+.008,.535,.043);
    member(patina,1.893*sign,.04,0,.041,.066,2.132,.008);
    // Fascias, nailers and the ends of the principal bay.
    const [lo,hi]=sign===1?[opening,end]:[-end,-opening];
    slab(black,0,-.034,lo+.032,hi-.032,3.99,.038,sign);
    slab(paint,0,-.156,sign===1?end-.137:-end+.021,sign===1?end-.021:-end+.137,4,.264,2);
    slab(bronze,0,.005,sign===1?end-.059:-end,sign===1?end:-end+.059,4,.099,2,.005);
    slab(patina,0,-.274,sign===1?end-.11:-end,sign===1?end:-end+.11,4,.028,2);
    for(let j=0;j<6;j++) {
      const u=opening+j*(end-opening)/6;
      const v=u+(end-opening)/6-(j===5?.074:.003);
      slab(j%3===0?light:pine,0,-.079,sign===1?u:-v,sign===1?v:-u,3.77,.054,j===5?sign:0);
    }
    for(let j=-2;j<=2;j++) {
      slab(oak,j*.51,-.169,lo+.105,hi-.105,.096,.171,sign,.007);
    }
    // Staggered slate courses with a distinct chipped edge at each tail.
    for(let row=0;row<5;row++) {
      const z0=opening+row*(end-opening-.026)/5;
      const z1=opening+(row+1)*(end-opening-.026)/5;
      for(let k=0;k<10+row%2;k++) {
        const x0=Math.max(-2,-2+k*.4-row%2*.2);
        const x1=Math.min(2,-2+(k+1)*.4-row%2*.2);
        const index=(k*7+row*3+Math.floor(k*row/3)+(sign+1))%5;
        const t=.042+(k*11+row*17)%4*.002;
        const g=new THREE.BoxGeometry(x1-x0-.005,t,z1-z0-.0015);
        const pos=g.attributes.position;
        for(let i=0;i<pos.count;i++) {
          const z=pos.getZ(i);
          if(z>0) pos.setX(i,pos.getX(i)*.969);
          if(pos.getY(i)>0)pos.setY(i,pos.getY(i)+z*.039);
        }
        g.computeVertexNormals();
        put(g,slate[index],(x0+x1)/2,t/2-.022,sign*(z1+z0)/2);
      }
    }
    // Upstand and counterflashing stepped over the slates.
    member(bronze,0,.045,sign*1.135,3.452,.042,.241,.008);
    member(folded,0,.066,sign*1.25,3.457,.041,.042,.009);
    member(paint,0,.073,sign*1.084,3.218,.211,.102,.009);
    member(bronze,0,.107,sign*1.146,3.338,.094,.039,.008);
    member(folded,0,.158,sign*1.15,3.359,.027,.061,.005);
    member(bronze,sign*1.655,.048,0,.167,.043,2.441,.008);
    member(folded,sign*1.742,.072,0,.033,.045,2.462,.007);
    member(paint,sign*1.555,.058,0,.125,.24,2.17,.008);
    member(oak,0,-.14,sign*1.066,3.014,.212,.123,.009);
    member(bronze,sign*1.629,.096,0,.031,.122,2.237,.006);
  }
  // A narrow cover on the joint with the neighbouring bay.
  for(const side of [-1,1]) {
    slab(zinc,side*1.959,.025,-end,end,.082,.045,2,.005);
    slab(patina,side*1.981,.065,-end,end,.036,.059,2,.004);
    for(let j=-3;j<=3;j++) {
      rod(brass,[side*1.945,.043,j*.616],[side*1.945,.059,j*.616],.018,6);
    }
  }
  // Field bolts and edging along the plumb face.
  for(const s of [-1,1]) {
    const z=2*s, y=elevation-2*s*T;
    function fascia(x,v,offset) {
      const yy=y+v-elevation, zz=z-s*offset;
      return [x,C*yy+S*zz,-S*yy+C*zz];
    }
    for(let j=-3;j<=3;j++){
      for(const v of [-.135,-.237]) {
        rod(patina,fascia(j*.598,v,.032),fascia(j*.598,v,.009),.031,10);
        rod(brass,fascia(j*.598,v,.016),fascia(j*.598,v,.001),.019,6);
      }
    }
    for(const v of [-.286,-.087]) rod(patina,fascia(-1.996,v,.012),fascia(1.996,v,.012),.012,8);
  }

  const half=1.106, rise=.882, top=1.071;
  const B=Math.atan2(rise,half), len=Math.hypot(rise,half);
  const span=.514;
  // Each long light is laid from the ridge down. A hinged pair on the south
  // face is propped open on two brass stays.
  function onPane(sign,b,x,u,off=0) {
    return [x,top-u*Math.sin(b)+off*Math.cos(b),sign*(u*Math.cos(b)+off*Math.sin(b))];
  }
  function bar(m,sign,b,x,u,off,width,height,length,r=0) {
    member(m,...onPane(sign,b,x,u,off),width,height,length,r,sign*b);
  }
  for(const sign of [-1,1]) {
    for(let k=0;k<6;k++) {
      const x=(k-2.5)*span;
      const open=sign===1&&(k===2||k===3);
      const b=open?B-.223:B;
      const g=new THREE.BoxGeometry(span-.036,.023,len-.06);
      const uv=g.attributes.uv;
      for(let i=0;i<uv.count;i++) {
        uv.setXY(i,(k+uv.getX(i))/6,sign===1?uv.getY(i):1-uv.getY(i));
      }
      g.rotateX(sign*b);
      put(g,open?sashGlass:glass,...onPane(sign,b,x,len*.5,.018));
      bar(seal,sign,b,x,len*.514,.028,span,.012,.041);
      bar(patina,sign,b,x,len*.514,.048,span,.025,.027);
      bar(paint,sign,b,x,len-.024,.033,span,.061,.063,.005);
      if(open) {
        for(const side of [-1,1]){
          bar(paint,sign,b,x+side*(span/2-.013),len*.5,.037,.032,.072,len,.005);
        }
        bar(bronze,sign,b,x,len-.008,.056,span,.044,.037,.004);
        for(const xx of [x-.131,x+.131]){
          rod(brass,[xx-.063,top+.068,.072],[xx+.063,top+.068,.072],.028);
          bar(bronze,sign,b,xx,.145,.059,.064,.022,.209,.005);
          rod(brass,onPane(sign,b,xx,.21,.067),onPane(sign,b,xx,.21,.084),.012,8);
        }
        const xStay=x+Math.sign(x)*.169;
        const p=onPane(sign,B,xStay,len-.038,.021);
        const q=onPane(sign,b,xStay,len-.17,-.018);
        rod(brass,p,q,.017);
        for(const v of [p,q]) rod(bronze,[v[0]-.034,v[1],v[2]],[v[0]+.034,v[1],v[2]],.034);
      }
    }
    for(let k=0;k<=6;k++) {
      const x=(k-3)*span;
      bar(paint,sign,B,x,len/2,-.015,.062,.118,len+.08,.007);
      bar(seal,sign,B,x,len/2,.038,.074,.015,len);
      bar(patina,sign,B,x,len/2,.058,.054,.038,len+.038,.005);
      for(const u of [.141,len*.514,len-.085]) {
        rod(brass,onPane(sign,B,x,u,.07),onPane(sign,B,x,u,.09),.015,6);
      }
      bar(paint,sign,B,x,len-.049,-.053,.091,.116,.159,.008);
    }
    // Glazed triangular end lights and cast end frames.
    const tri=new THREE.Shape();
    tri.moveTo(-half,.17); tri.lineTo(0,top); tri.lineTo(half,.17); tri.closePath();
    const g=new THREE.ExtrudeGeometry(tri,{depth:.024,bevelEnabled:false});
    g.rotateY(pi/2);
    put(g,endGlass,sign*1.531-.012,0,0);
    member(patina,sign*1.562,.178,0,.119,.075,2.336,.007);
    for(const z of [-.53,0,.53]) {
      const h=rise*(1-Math.abs(z)/half);
      member(paint,sign*1.557,.172+h/2,z,.073,h,.047,.006);
    }
    member(patina,sign*1.561,.516,0,.06,.037,1.414,.004);
    rod(bronze,[sign*1.573,.517,0],[sign*1.602,.517,0],.068,12);
    rod(brass,[sign*1.602,.517,0],[sign*1.622,.517,0],.038,8);
    for(let s of [-1,1]) bar(paint,s,B,sign*1.583,len/2,.016,.069,.093,len+.13,.006);
  }
  member(paint,0,top-.039,0,3.272,.125,.138,.012);
  rod(bronze,[-1.68,top+.056,0],[1.68,top+.056,0],.086,20);
  for(let k=-3;k<=3;k++) {
    const x=k*span;
    rod(folded,[x-.019,top+.056,0],[x+.019,top+.056,0],.093,16);
    // Internal ties and king bolts can be seen through the open ventilator.
    if(k%2===0) {
      rod(metal,[x,.076,-1.055],[x,.076,1.055],.016);
      rod(metal,[x,.065,0],[x,top-.089,0],.018);
      rod(brass,[x,.039,0],[x,.124,0],.038,6);
    }
  }
  for(const side of [-1,1]) {
    rod(folded,[side*1.636,top+.056,0],[side*1.694,top+.056,0],.105,16);
    rod(brass,[side*1.689,top+.056,0],[side*1.727,top+.056,0],.061,8);
  }

  for(const [m,geos] of bins) {
    const piece=new THREE.Mesh(mergeGeometries(geos),m);
    piece.name=m.name; result.add(piece);
  }
  return result;
}

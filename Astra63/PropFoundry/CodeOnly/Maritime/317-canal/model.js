import * as THREE from 'three';

// 물레방아 수차. The axle runs along Z. The unmounted wheel rests on
// its lowest paddle, with no mill housing, water or bearings attached.
export const view = [.83,.365,1];
const V = (x,y,z)=>new THREE.Vector3(x,y,z);
const Z = V(0,0,1);
const radial = a=>V(Math.cos(a),Math.sin(a),0);
const spin = a=>V(-Math.sin(a),Math.cos(a),0);
const offset = (p,d,r)=>p.clone().addScaledVector(d,r);
const pt = (angle,r,z)=>offset(V(0,0,z),radial(angle),r);
const C=(rgb,s=1)=>new THREE.Color(rgb).multiplyScalar(s);
const TAU = Math.PI*2;

function stream(seed) {
  return () => {
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  };
}

// Shallow tool marks, fibres pulled round the knots and a few end checks.
function oak() {
  const random=stream(24627);
  const canvas=document.createElement('canvas');
  canvas.width=1024; canvas.height=768;
  const g=canvas.getContext('2d');
  g.fillStyle='#e8d8bc'; g.fillRect(0,0,1024,768);
  const knots=[[93,87,12],[430,295,22],[261,540,11],[698,658,23],[844,183,14],[731,447,8],[94,729,9]];
  function warped(x,y){
    let h=y + Math.sin(y*.035+x*.009)*3+Math.sin(y*.044-x*.014)*2;
    for(const [cx,cy,r] of knots){
      const dx=(x-cx)/(r*4),dy=(y-cy)/(r*1.8);
      h+=r*Math.tanh(dy*5.2)*Math.exp(-dx*dx-.53*dy*dy);
    }
    return h;
  }
  for(let i=0;i<323;i++){
    const y=random()*786-9;
    const x0=i<88 ? 0 : random()*960;
    const length=i<88 ? 1030 : 23+random()*356;
    const h=i<88 ? 6+random()*23 : 1+random()*4;
    const p=[];
    for(let j=0;j<=38;j++){
      const x=x0+length*j/38, v=warped(x,y);
      const w=h*Math.sin(j/38*Math.PI)*(.97+random()*.2);
      p.push([x,v,v+w]);
    }
    g.beginPath();
    for(const [x,v] of p) g.lineTo(x,v);
    for(const [x,,v] of p.reverse()) g.lineTo(x,v);
    g.globalAlpha=i<88 ? .098 : .12+random()*.23;
    g.fillStyle=i%3 ? '#93502b' : '#fffae9';g.fill();
  }
  for(const [x,y,r] of knots) {
    for(let i=5;i>0;i--){
      g.beginPath(); g.ellipse(x,y,r*i*.58,r*i*.235,-.056,0,TAU);
      g.globalAlpha=i===1?.64:.28;
      g.fillStyle=i%2 ? '#693218' : '#f9b672';g.fill();
    }
  }
  for(let i=0;i<54;i++) {
    const y=random()*768, s=i%2?1:-1, x=i%2?0:1024;
    const d=(47+random()*176)*s;
    g.beginPath();g.moveTo(x,y);
    g.lineTo(x+d*.53,y+4);g.lineTo(x+d*.6,y+1);
    g.lineTo(x+d,y+3);g.lineTo(x+d*.61,y+3.4);
    g.lineTo(x+d*.53,y+7);g.lineTo(x,y+5);
    g.globalAlpha=.31;g.fillStyle='#522b1e';g.fill();
  }
  const t=new THREE.CanvasTexture(canvas);
  t.name='Split oak • long grain, saw marks and knots';
  t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;
  t.colorSpace=THREE.SRGBColorSpace;
  return t;
}

class Surface {
  constructor(name,settings) {
    this.material = new THREE.MeshStandardMaterial({name,vertexColors:true,...settings});
    this.p=[];this.n=[];this.c=[];this.uv=[];
  }
  face(points,out,col,coords) {
    const n=points[1].clone().sub(points[0]).cross(points[2].clone().sub(points[0]));
    if(n.lengthSq()<1e-18) return;
    n.normalize();
    const flip=n.dot(out)<0;
    if(flip) n.negate();
    const order=points.length===3 ? [0,1,2] : [0,1,2,0,2,3];
    for(const i of flip?order.reverse():order) {
      const p=points[i], tint=col.isColor?col:col[i];
      this.p.push(p.x,p.y,p.z);this.n.push(n.x,n.y,n.z);
      this.c.push(tint.r,tint.g,tint.b);
      this.uv.push(...coords[i]);
    }
  }
  commit(group,base) {
    const geo=new THREE.BufferGeometry();
    for(const [tag,array,size] of [['position',this.p,3],['normal',this.n,3],['color',this.c,3],['uv',this.uv,2]]) {
      geo.setAttribute(tag,new THREE.Float32BufferAttribute(array,size));
    }
    geo.translate(0,-base,0);
    const mesh=new THREE.Mesh(geo,this.material);
    mesh.name=this.material.name;
    group.add(mesh);
  }
}

export function createProp() {
  const wheel=new THREE.Group();wheel.name='Canal waterwheel';
  const random=stream(53108);
  const wood=new Surface('Quarter sawn oak • wheel, spokes and floats',{roughness:.76,map:oak()});
  const iron=new Surface('Water-blackened forged iron • plates and hoops',{roughness:.55,metalness:.6});
  const steel=new Surface('Burnished square nails and bolt heads',{roughness:.43,metalness:.65});
  const oakHeart=0x9c5a31, pale=0xe3a35d, dark=0x764433, band=0x485359, cap=0x9c8e72;

  // Bevelled square sections swept along the spoke or around the curved
  // felloe. Face UVs always run down the fibre, including around a bend.
  function sweep(surface,rows,base,grain=.74,weather=false) {
    const shift=random();
    const levels=rows.map(({o,u,v,a,b,e,t,f=1})=>{
      const w=Math.max(0,a-e),h=Math.max(0,b-e);
      const outline=[[a,h],[w,b],[-w,b],[-a,h],[-a,-h],[-w,-b],[w,-b],[a,-h]];
      return {o,t,f,points:outline.map(([x,y])=>offset(offset(o,u,x),v,y))};
    });
    for(let j=0;j<levels.length-1;j++){
      const l=levels[j],r=levels[j+1];
      const mid=l.o.clone().lerp(r.o,.5);
      for(let i=0;i<8;i++){
        const k=(i+1)%8;
        const a=l.points[i], b=l.points[k], c=r.points[k], d=r.points[i];
        const out=a.clone().lerp(c,.5).sub(mid);
        const tint=C(base,(i%2 ? .94 : 1.13)*(.96+.073*random()));
        const s=tint.clone().multiplyScalar(l.f), t=tint.clone().multiplyScalar(r.f);
        const worn = (c,corner)=>weather && [0,1,6,7].includes(corner)
          ? c.clone().lerp(C(0x78764f),.51) : c;
        const v=shift+Math.floor(i/2)*.25+(i%2 ? .023 : 0);
        const vv=v+(i%2 ? .227 : .023);
        surface.face([a,b,c,d],out,[worn(s,i),worn(s,k),worn(t,k),worn(t,i)],
          [[l.t*grain,v],[l.t*grain,vv],[r.t*grain,vv],[r.t*grain,v]]);
      }
    }
    for(const j of [0,levels.length-1]){
      const {o,points,f}=levels[j];
      const end=o.clone().sub(levels[j===0?1:j-1].o);
      for(let i=0;i<8;i++){
        const a=i*TAU/8,b=a+TAU/8;
        surface.face([o,points[i],points[(i+1)%8]],end,C(base,f*.81),
          [[.46,shift],[.46+.18*Math.cos(a),shift+.15*Math.sin(a)],[.46+.18*Math.cos(b),shift+.15*Math.sin(b)]]);
      }
    }
  }
  function beam(surface,o,d,u,v,length,w,h,bevel,col,taper=1,wear=.84,weather=false){
    const cut=Math.min(bevel,length*.13);
    const rows=[[0,.56,wear],[cut,0,.98],[length-cut,0,1],[length,.56,wear]].map(([x,inset,f])=>{
      const t=x/length,scale=1+(taper-1)*t;
      return {o:offset(o,d,x-length*.5),u,v,a:w*.5*scale-inset*bevel,b:h*.5-inset*bevel,
        e:bevel*(1-inset),t,f};
    });
    sweep(surface,rows,col,Math.min(1,length*1.55),weather);
  }

  function arc(surface,start,end,radius,breadth,depth,z,edge,steps,col){
    const rows=[];
    for(let j=-1;j<=steps+1;j++){
      const bevel=j<0||j>steps;
      const inset=bevel ? edge*.6 : 0;
      const cut=edge/radius;
      const t=bevel ? (j<0 ? start : end) : start+cut+(end-start-2*cut)*j/steps;
      rows.push({o:pt(t,radius,z),u:radial(t),v:Z,a:breadth*.5-inset,b:depth*.5-inset,
        e:edge-inset,t:(t-start)/(end-start),f:bevel?.76:1});
    }
    sweep(surface,rows,col,1);
  }
  // Axial profiles are (distance out from the centre, radius, patina).
  // A zero radius closes a machined cap without degenerate triangles.
  function turned(surface,center,sign,profile,num,base,rot=0){
    const shift=random();
    const inv=1/Math.max(.001,Math.abs(profile.at(-1)[0]-profile[0][0]));
    const ringPoint=(angle,z,r)=>offset(offset(center,Z,sign*z),radial(angle),r);
    for(let i=0;i<num;i++) {
      const a=rot+i*TAU/num, b=a+TAU/num;
      const tint=C(base,.92+.14*random());
      for(let j=1;j<profile.length;j++) {
        const [z0,r0,q=1]=profile[j-1], [z1,r1,p=1]=profile[j];
        const out=offset(radial((a+b)*.5).multiplyScalar(z1-z0),Z,sign*(r0-r1));
        const x=ringPoint(a,z0,r0),y=ringPoint(b,z0,r0),z=ringPoint(b,z1,r1),w=ringPoint(a,z1,r1);
        const u=(z0-profile[0][0])*inv,uu=(z1-profile[0][0])*inv, v=shift+i/num,vv=v+1/num;
        const ca=tint.clone().multiplyScalar(q),cb=tint.clone().multiplyScalar(p);
        if(!r0) surface.face([x,z,w],out,[ca,cb,cb],[[u,v],[uu,vv],[uu,v]]);
        else if(!r1) surface.face([x,y,z],out,[ca,ca,cb],[[u,v],[u,vv],[uu,v]]);
        else {
          const uv=Math.abs(z0-z1)<.0001 ? [[.15,v],[.15,vv],[.44,vv],[.44,v]] : [[u,v],[u,vv],[uu,vv],[uu,v]];
          surface.face([x,y,z,w],out,[ca,ca,cb,cb],uv);
        }
      }
    }
  }
  function bolt(pos,s,r,angle,c=cap) {
    turned(steel,pos,s,[[0,r,.6],[r*.39,r],[r*.59,r*.73,1.13],[r*.59,0,.95]],6,c,angle);
  }

  // Through-shaft, the paired cheeks and projecting journal irons.
  turned(wood,V(0,0,0),1,[[-.76,.169,.8],[-.65,.185],[-.32,.213],[.32,.213],[.65,.185],[.76,.169,.8]],
    12,oakHeart,TAU/24);
  for(const sign of [1,-1]){
    const origin=V(0,0,0);
    turned(wood,origin,sign,[[.255,.17],[.266,.302,.74],[.299,.349],[.344,.379],[.51,.379],[.544,.351,1.13],[.554,.163]],
      16,0xab6937,TAU/32);
    turned(iron,origin,sign,[[.299,.344,.7],[.308,.365],[.33,.377],[.37,.389],[.374,.374]],24,band);
    turned(iron,origin,sign,[[.496,.367],[.511,.389],[.536,.379],[.536,.34],[.56,.334],[.576,.309,1.18],
      [.576,.238],[.569,.221],[.545,.215]],24,band);
    for(let j=0;j<8;j++){
      const t=j*TAU/8;
      bolt(pt(t,.276,.573*sign),sign,.031,t);
    }
    turned(iron,origin,sign,[[.551,.196],[.577,.22],[.609,.22],[.62,.208,1.25],[.62,.184]],16,0x62645d);
    turned(iron,origin,sign,[[.676,.17],[.69,.189],[.744,.185],[.761,.166,1.22],[.761,.122],[.75,.105]],16,band);
    turned(steel,origin,sign,[[.753,.127],[.77,.135],[.816,.129],[.833,.111],[.833,0,.82]],12,0x8d7253);
    beam(iron,V(0,0,.867*sign),Z,radial(.17),spin(.17),.088,.148,.148,.012,0x3b3d45);
  }

  const step=TAU/8;
  for(const sign of [1,-1]){
    const z=sign*.458;
    for(let i=0;i<8;i++){
      const angle=i*step, a=angle-step*.5;
      const u=radial(angle),v=spin(angle);
      const beamColor=[0xb3723c,0xc58345,0xcd904c,0xb87c49][(i+(sign>0?0:1))%4];
      beam(wood,pt(angle,.865,z),u,v,Z,1.126,.204,.146,.018,beamColor,.75,.76);
      // The spoke has a shouldered tenon where it enters the felloe.
      beam(wood,pt(angle,1.303,z),u,v,Z,.149,.227,.167,.014,oakHeart,1.29);
      arc(wood,a+.003,a+step-.003,1.511,.296,.18,z,.019,7,[0xa56438,0x9d5932,0xa86536][i%3]);
      arc(iron,a+.001,a+step-.001,1.386,.052,.026,sign*.55,.0055,7,band);
      // Hand-forged fishplate bridging the adjoining rim segments.
      beam(iron,pt(a,1.524,.557*sign),radial(a),spin(a),Z,.221,.108,.027,.006,band,.91);
      for(const rr of [1.463,1.586]) bolt(pt(a,rr,.568*sign),sign,.027,a);
      // A shorter clamp at the foot and a wider shoe across the spoke head.
      beam(iron,pt(angle,.475,.46*sign),u,v,Z,.072,.21,.157,.011,band);
      beam(iron,pt(angle,1.328,.547*sign),u,v,Z,.318,.105,.038,.006,0x495158,1.29);
      for(const rr of [1.247,1.43]) bolt(pt(angle,rr,.565*sign),sign,.029,angle);
    }
  }

  // Floats are raked back and housed between the two matching rims.
  // A through-board over the rim and a shorter board inside form each scoop.
  for(let i=0;i<16;i++) {
    const a=(i+.5)*TAU/16, d=a-.22;
    const u=radial(d), v=spin(d);
    const anchor=pt(a,1.651,0);
    const radius=.408+.024*(random()-.5);
    const color=[pale,0xd89554,0xc48849,0xe1a560,0xce904c][i%5];
    beam(wood,offset(anchor,u,radius*.5),Z,u,v,1.157,radius,.099,.013,color,1,.66,true);
    beam(wood,offset(anchor,u,-.121),Z,u,v,.758,.236,.095,.009,0xb07846);
    // Along the water-facing edge, a narrow strip takes the brunt of wear.
    const edge=offset(offset(anchor,u,radius-.026),v,-.057);
    beam(wood,edge,Z,u,v,1.139,.056,.054,.009,0x68533d);
    for(const sign of [-1,1]) {
      const p=offset(offset(anchor,Z,.456*sign),v,.09);
      beam(wood,offset(p,u,.147),u,v,Z,.328,.113,.14,.011,dark,.59);
      const lock=offset(offset(anchor,Z,.568*sign),u,.057);
      beam(iron,lock,u,v,Z,.307,.088,.047,.006,band,.9);
      bolt(offset(offset(lock,u,-.093),Z,.022*sign),sign,.0235,d,0xa38d6f);
      bolt(offset(offset(lock,u,.092),Z,.022*sign),sign,.0235,d,0xa38d6f);
    }
  }
  let lowest=0;
  for(const part of [wood,iron,steel]){
    for(let i=1;i<part.p.length;i+=3) lowest=Math.min(lowest,part.p[i]);
  }
  for(const part of [wood,iron,steel]) part.commit(wheel,lowest);
  return wheel;
}

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.79,.61,1];

// A two-wheel quarry handcart, parked on its two stays. The wheel centres
// sit to the rear of the load so that the shafts rest on their feet.
export function createProp(){
  const root=new THREE.Group(), parts=new Map();
  const mat=(name,color,metalness,roughness,vertexColors=false)=>new THREE.MeshStandardMaterial({name,color,metalness,roughness,vertexColors});
  const deal=[
    mat('Honey fir side boards',0xb77339,.04,.65),
    mat('Reddish heartwood',0xa65b30,.03,.63),
    mat('Sun bleached fir',0xc78448,.03,.61)
  ];
  const grain=mat('Winterwood streaks and scuffs',0xffffff,.04,.72,true);
  const oak=mat('Oiled oak shafts',0x86502d,.03,.59);
  const ash=mat('Polished ash handles',0xd39756,.02,.51);
  const spokes=mat('Golden wheelwright hickory',0xc38241,.05,.58);
  const iron=mat('Wrought iron tires',0x455566,.65,.42);
  const steel=mat('Burnished iron rims',0x89959c,.72,.36);
  const teal=mat('Bottle green carriage hardware',0x22605c,.46,.41);
  const shadow=mat('Greased bearings',0x273839,.48,.52);
  const red=mat('Red lead wheel paint',0x9e412a,.37,.42);
  const brass=mat('Hammered brass caps',0xd49b52,.72,.34);
  const ore=mat('Broken slate quartz and ochre quarry stone',0xffffff,.13,.76,true);
  const tau=Math.PI*2, C=n=>new THREE.Color(n), V=p=>new THREE.Vector3(...p);
  let seed=43719;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const add=(geom,m)=>{
    if(!parts.has(m))parts.set(m,[]);
    parts.get(m).push(geom);
    return geom;
  };
  function panel(size,pos,m,b=.005,rx=0,ry=0,rz=0){
    const g=new RoundedBoxGeometry(...size,1,b);
    g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(...pos);
    return add(g,m);
  }
  function span(a,b,g,m){
    const A=V(a),B=V(b),d=B.clone().sub(A).normalize();
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d));
    g.translate(...A.lerp(B,.5).toArray());
    return add(g,m);
  }
  const beam=(a,b,w,d,m,r=.005)=>span(a,b,new RoundedBoxGeometry(w,V(a).distanceTo(V(b)),d,1,r),m);
  const bar=(a,b,r,m,n=12,r1=r)=>span(a,b,new THREE.CylinderGeometry(r1,r,V(a).distanceTo(V(b)),n),m);
  function geo(points,ix,col,m){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
    if(ix)g.setIndex(ix);
    if(col)g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
    g.computeVertexNormals();return add(g,m);
  }
  const X=-.31,A=-.37,R=.384,W=.564;
  const Y=.553,L=.612,H=.36,B=.393,slope=.20;
  const sideZ=y=>B+(y-Y)*slope;
  const ends=[-1,1];

  // Five floor boards, bed rails, and axle in iron keeps.
  for(let i=-2;i<=2;i++)panel([1.256,.049,.153],[X,Y-.024,i*.155],deal[(i+2)%3]);
  bar([A,R,-.71],[A,R,.71],.035,shadow,16);
  for(const s of ends){
    const z=s*.3;
    panel([1.285,.086,.075],[X,.461,z],oak,.009);
    panel([.198,.054,.116],[A,.412,z],shadow,.012);
    for(const u of [-1,1]){
      panel([.029,.107,.09],[A+.066*u,.46,z],teal);
      bar([A+.066*u,.393,z],[A+.066*u,.413,z],.02,brass,6);
    }
    bar([A,R,s*.237],[A,R,s*.416],.061,teal,16);
    bar([A,R,s*.41],[A,R,s*.437],.053,red,14);
    panel([.08,.092,.836],[X+.51*s,.466,0],teal,.008);
    // Paired lifting shafts, kept apart by a stretcher and foot braces.
    const foot=.492;
    beam([.246,.458,z],[1.139,.606,z],.077,.069,oak,.01);
    beam([.281,.457,z],[.388,.475,z],.082,.078,teal);
    beam([.418,.482,z],[foot,.018,z],.062,.058,teal,.008);
    beam([.487,.084,z],[.802,.552,z],.028,.027,iron,.004);
    beam([.751,.542,z],[.823,.554,z],.083,.079,teal);
    panel([.114,.027,.092],[foot,.0135,z],iron,.005);
    panel([.071,.059,.077],[foot-.005,.052,z],red,.006,0,0,.155);
    for(const [x,y] of [[.421,.483],[.487,.091],[.793,.54],[.32,.466]]){
      bar([x,y,z+s*.018],[x,y,z+s*.045],.014,brass,8,.012);
    }
    const shaft=(a,b,r,m,r1=r)=>bar([a,.606+(a-1.139)*.166,z],[b,.606+(b-1.139)*.166,z],r,m,14,r1);
    shaft(1.05,1.112,.049,teal,.045);
    shaft(1.108,1.135,.047,brass);
    shaft(1.128,1.172,.041,ash,.029);
    shaft(1.169,1.345,.029,ash,.033);
    shaft(1.342,1.364,.034,red,.036);
    shaft(1.364,1.39,.036,oak,.026);
  }
  bar([.471,.156,-.33],[.471,.156,.33],.022,iron);

  // Slatted box. Each higher head board is cut to fit the flared body.
  const lines=[],colors=[];
  const scratch=(p,q,width,color,up)=>{
    const v=V(p).lerp(V(q),.36).addScaledVector(V(up),width);
    lines.push(...p,...q,...v.toArray());
    for(let k=0;k<3;k++)colors.push(...C(color).toArray());
  };
  for(const s of ends){
    for(let i=0;i<3;i++){
      const y=Y+.06+i*.12;
      panel([1.196,.118,.043],[X,y,s*sideZ(y)],deal[[0,1,2][i]],.006,s*Math.atan(slope));
      const board=panel([.049,.116,2*sideZ(y)+.036],[X+s*L,y,0],deal[(i+1)%3],.006);
      // Miter the fore and aft planks to match the splay of the side rails.
      const p=board.attributes.position;
      for(let j=0;j<p.count;j++)p.setZ(j,p.getZ(j)*(1+slope*(p.getY(j)-y)/(sideZ(y)+.018)));
      board.computeVertexNormals();
      for(let j=0;j<14;j++){
        const sx=X-.551+rand()*.85,ex=sx+.034+rand()*.209;
        const sy=y+(rand()-.5)*.087,ey=sy+(rand()-.5)*.008;
        const color=j%3===0?0xe4a861:0x844529;
        const a=[sx,sy,s*(sideZ(sy)+.0226)],b=[ex,ey,s*(sideZ(ey)+.0226)];
        scratch(...(s===1?[a,b]:[b,a]),.0015+.0036*rand(),color,[0,1,s*slope]);
        const z=-.34+.53*rand();
        scratch([X+s*(L+.025),ey,z+s*(.024+rand()*.15)],[X+s*(L+.025),sy,z],.001+.0039*rand(),color,[0,1,0]);
      }
    }
    // Side straps, rolled top ledge and a pinned bottom rail.
    for(const at of [-.535,0,.535]){
      const x=X+at;
      beam([x,Y-.034,s*(B+.025)],[x,Y+H+.013,s*(sideZ(Y+H)+.034)],.061,.028,teal);
      for(let i=0;i<3;i++){
        const y=Y+.06+i*.12,z=s*(sideZ(y)+.039);
        bar([x,y,z],[x,y,z+s*.017],.014,brass,8,.011);
      }
    }
    panel([1.293,.038,.068],[X,Y+H,s*sideZ(Y+H)],teal,.006);
    panel([1.291,.021,.056],[X,Y+H+.019,s*sideZ(Y+H)],steel,.004);
    panel([1.28,.035,.055],[X,Y-.005,s*B],teal);
    panel([.069,.053,.996],[X+s*L,Y+H+.003,0],teal,.007);
    // Hinged lashing rings secure a canvas cover over the rubble in transit.
    const anchor=X+s*(L+.039);
    panel([.034,.076,.15],[anchor,.814,0],iron,.008);
    for(const t of ends)bar([anchor,.814,t*.052],[anchor+s*.022,.814,t*.052],.013,brass,8,.011);
    bar([anchor+s*.022,.814,-.032],[anchor+s*.022,.814,.032],.023,teal);
    const loop=new THREE.TorusGeometry(.048,.009,8,24);
    loop.rotateY(Math.PI/2);
    loop.translate(anchor+s*.026,.766,0);
    add(loop,steel);
    for(const j of ends){
      const x=X+s*(L+.033);
      beam([x,Y-.023,j*.336],[x,Y+H,j*.401],.022,.057,teal);
      for(let i=0;i<3;i++){
        const y=Y+.056+i*.12,z=j*(.35+i*.021);
        bar([x,y,z],[x+s*.023,y,z],.014,brass,8,.011);
      }
      panel([.153,.028,.082],[X+s*.556,Y+H+.026,j*sideZ(Y+H)],iron,.005);
      for(const k of [-.043,.043]){
        const px=X+s*.556+k;
        bar([px,Y+H+.037,j*.465],[px,Y+H+.049,j*.465],.013,brass,8,.011);
      }
    }
  }
  geo(lines,null,colors,grain);

  // Hoop section revolves about the axle. The iron tire has a rolled edge
  // above a segmented wooden felloe and is shrunk flush to the wheel.
  function hoop(z,profile,m,start=0,stop=tau,n=40){
    const pts=[],ix=[],k=profile.length;
    for(let i=0;i<=n;i++){
      const t=start+(stop-start)*i/n;
      for(let j=0;j<k;j++){
        const [r,d]=profile[j];
        pts.push(A+r*Math.cos(t),R+r*Math.sin(t),z+d);
        const a=i*k+j,b=i*k+(j+1)%k;
        if(i)ix.push(a-k,a,b,b,a-k+((j+1)%k-j),a-k);
      }
    }
    if(stop-start<tau-.0001){
      for(let i=1;i<k-1;i++)ix.push(0,i,i+1,n*k,n*k+i+1,n*k+i);
    }
    geo(pts,ix,null,m);
  }
  for(const s of ends){
    const z=s*W;
    hoop(z,[[.356,-.045],[.378,-.045],[.384,-.038],[.384,.038],[.378,.045],[.356,.045]],iron);
    for(const a of ends){
      hoop(z+a*.044,[[.361,-.003],[.374,-.003],[.374,.003],[.361,.003]],steel);
    }
    for(let j=0;j<10;j++){
      const angle=tau*j/10;
      hoop(z,[[.303,-.033],[.309,-.04],[.359,-.04],[.359,.04],[.309,.04],[.303,.033]],
        j%2?spokes:deal[0],angle-.312,angle+.312,5);
      const pt=(r,d=0)=>[A+r*Math.cos(angle),R+r*Math.sin(angle),z+s*d];
      bar(pt(.068),pt(.284),.025,spokes,8,.016);
      bar(pt(.267),pt(.317),.017,deal[0],8,.021);
      bar(pt(.085),pt(.114),.028,red,8,.025);
      bar(pt(.331,.038),pt(.331,.05),.009,iron,8);
    }
    const hub=(lo,hi,r,m,r1=r,n=16)=>bar([A,R,z+s*lo],[A,R,z+s*hi],r,m,n,r1);
    hub(-.104,.087,.082,oak,.086);
    hub(-.095,-.06,.092,teal);
    hub(.036,.081,.094,red);
    hub(.081,.095,.086,iron);
    hub(.095,.12,.068,teal,.057);
    hub(.12,.14,.05,brass,.045,8);
    hub(.14,.157,.029,steel,.027,8);
    for(let k=0;k<5;k++){
      const t=tau*k/5,x=A+.073*Math.cos(t),y=R+.073*Math.sin(t);
      bar([x,y,z+s*.092],[x,y,z+s*.102],.008,steel,7);
    }
  }

  // Individually broken stones. Broad irregular bedding planes and chipped
  // corners catch the light. A few carry an ochre or quartz band.
  const palette=[0x637586,0x8a8a7f,0x667780,0x525f71,0x9c8066,0x737d83,0x78848a,0x8c9396];
  const rubble=[],tints=[];
  function stone(x,y,z,rx,ry,rz,base){
    const n=5+Math.floor(rand()*3),a=rand()*tau,lean=(rand()-.5)*.66,tilt=(rand()-.5)*.59;
    const hue=C(base).multiplyScalar(.80+.37*rand());
    const ring=Array.from({length:n},(_,j)=>[a+tau*(j+rand()*.39)/n,.74+.26*rand()]);
    const seam=rand()<.18;
    const rows=[[-1,.61],[-.55,1],[.48,.97],[.93,.61]].map(([v,k])=>ring.map(([t,r])=>{
      const px=Math.cos(t)*k*r,pz=Math.sin(t)*k*r;
      return [x+rx*(px+.16*v*Math.cos(a)),y+ry*(v+lean*px+tilt*pz+.31*(rand()-.5)),z+rz*(pz+.12*v*Math.sin(a))];
    }));
    function face(p,q,r,bias=1,vein=false){
      const c=hue.clone().multiplyScalar((.86+.23*rand())*bias);
      if(vein)c.lerp(C(0xcfab7d),.61);
      rubble.push(...p,...q,...r);
      for(const v of [p,q,r])tints.push(...c.clone().multiplyScalar(.86+.12*(v[1]-y)/ry).toArray());
    }
    for(let i=0;i<3;i++)for(let j=0;j<n;j++){
      const k=(j+1)%n,p=rows[i][j],q=rows[i+1][j],r=rows[i+1][k],b=rows[i][k];
      face(p,q,r,.76+.14*i,seam&&i===1&&j%2===0);
      face(p,r,b,.8+.13*i);
    }
    for(let j=1;j<n-1;j++){
      face(rows[0][0],rows[0][j],rows[0][j+1],.54);
      face(rows[3][0],rows[3][j+1],rows[3][j],1.11);
    }
  }
  for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++){
    stone(X+i*.224,.688,j*.244,.152,.137,.167,0x48545f);
  }
  for(let i=0;i<6;i++)for(let j=0;j<4;j++){
    const u=(i-2.5)*.191,v=(j-1.5)*.19;
    const y=.957-.156*Math.abs(u)-.22*Math.abs(v)+.044*(rand()-.5);
    stone(X+u+.046*(rand()-.5),y,v+.046*(rand()-.5),.108+.039*rand(),.114+.036*rand(),
      .107+.036*rand(),palette[Math.floor(rand()*palette.length)]);
  }
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    const x=.22*i+.034*(rand()-.5),z=.172*j+.043*(rand()-.5);
    stone(X+x,1.066-.048*(i*i+j*j),z,.107+rand()*.069,.064+rand()*.084,.084+rand()*.054,palette[Math.floor(rand()*palette.length)]);
  }
  geo(rubble,null,tints,ore);

  // Retain one solid mesh for each finish.
  for(const [m,bits] of parts){
    const list=bits.map(src=>{
      const g=src.index?src.toNonIndexed():src;
      g.deleteAttribute('uv');
      return g;
    });
    root.add(new THREE.Mesh(mergeGeometries(list,false),m));
  }
  const bounds=new THREE.Box3().setFromObject(root,true),c=bounds.getCenter(new THREE.Vector3());
  for(const mesh of root.children)mesh.geometry.translate(-c.x,-bounds.min.y,-c.z);
  return root;
}

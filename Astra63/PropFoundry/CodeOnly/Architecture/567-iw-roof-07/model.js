import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.524,.342,1];

// Gabled attic dormer. Set the origin at the sill centre of the 1.60 m square
// opening. Street is +Z. The seat of the 2.04 m wide throat matches the host
// 30 degree roof, y = -.094 - z*tan(30°). Allow 4 m of run behind the sill.
// The 2.56 m wide copper cap and its flashings lap over the host roof.
export function createProp(){
  const root=new THREE.Group();
  root.name='Copper capped attic dormer';
  const bins=new Map();
  function stock(name,color,roughness=.648,metalness=.094){
    const m=new THREE.MeshStandardMaterial({name,color,roughness,metalness});
    bins.set(m,[]);return m;
  }
  const cream=stock('Ivory oil paint',0xe8c998),
    trim=stock('Shaded ivory trim',0xbf9667),
    pine=stock('Dark teal sash enamel',0x255052),
    deep=stock('Recessed teal joinery',0x193b40),
    slate=stock('Awning underside',0x34383d,.72),
    ash=stock('Reclaimed ash boards',0x8c5937,.75),
    terracotta=[0xad5439,0x93462f,0xa8442c,0xa65436,0xb75c40].map((c,i)=>stock('Cedar shingle stain '+(i+1),c,.832,.037)),
    dark=stock('Shadow behind louvres',0x172e33),
    copper=stock('Burnished copper edges',0xb66a3f,.457,.565),
    weather=stock('Oxidised flashing',0x86503a,.542,.453),
    brass=stock('Window furniture brass',0xe2a653,.31,.694),
    greens=[0x487c77,0x478680,0x497b73].map((c,i)=>stock('Copper roof verdigris '+(i+1),c,.563,.36)),
    seam=stock('Folded verdigris seam',0x2e6462,.476,.407);
  const {PI,abs}=Math,sides=[-1,1];
  const V=(...a)=>new THREE.Vector3(...a);
  const slope=Math.tan(PI/6), seat=z=>-.094-slope*z, back=y=>-(y+.094)/slope;
  const roof=x=>2.139-.359*abs(x);
  function part(m,g,x=0,y=0,z=0){
    if(g.index)g=g.toNonIndexed();
    g.translate(x,y,z);bins.get(m).push(g);
  }
  function box(m,x,y,z,w,h,d,r=0,roll=0){
    const g=r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d);
    part(m,g.rotateZ(roll),x,y,z);
  }
  function rod(m,a,b,r,n=9){
    const A=V(...a),B=V(...b),D=B.clone().sub(A);
    const g=new THREE.CylinderGeometry(r,r,D.length(),n);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),D.normalize()));
    const c=A.lerp(B,.5);
    part(m,g,c.x,c.y,c.z);
  }
  function beam(m,a,b,w,d,r=.004){
    const A=V(...a),B=V(...b),D=B.clone().sub(A);
    const g=new RoundedBoxGeometry(w,D.length(),d,1,r);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),D.normalize()));
    const c=A.lerp(B,.5);
    part(m,g,c.x,c.y,c.z);
  }
  // Plane-projected UVs on cut faces, including the seat and valley returns.
  function face(m,poly,out){
    const pts=poly.map(q=>V(...q));
    const n=pts[1].clone().sub(pts[0]).cross(pts[2].clone().sub(pts[0]));
    if(n.dot(V(...out))<0)pts.reverse();
    const p=[],uv=[];
    const U=pts[1].clone().sub(pts[0]).normalize(),W=n.normalize().cross(U);
    for(let i=1;i<pts.length-1;i++){
      for(const q of [pts[0],pts[i],pts[i+1]]){
        p.push(q.x,q.y,q.z);
        uv.push(q.dot(U),q.dot(W));
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.computeVertexNormals();part(m,g);
  }
  // Joined rings in matching order. The edge normals point away from the
  // middle even when the two ends are mitred at different angles.
  function solid(m,A,B){
    const C=new THREE.Vector3();
    for(const p of A.concat(B))C.add(V(...p));
    C.divideScalar(2*A.length);
    const cap=arr=>{
      const q=new THREE.Vector3();
      for(const p of arr)q.add(V(...p));
      face(m,arr,q.divideScalar(arr.length).sub(C).toArray());
    };
    cap(A);cap(B);
    for(let i=0;i<A.length;i++){
      const j=(i+1)%A.length;
      cap([A[i],A[j],B[j],B[i]]);
    }
  }
  function front(m,xy,z,d){
    solid(m,xy.map(([x,y])=>[x,y,z]),xy.map(([x,y])=>[x,y,z+d]));
  }
  // Enclosed attic throat. Oak sheathing is visible from below.
  const core=[[-1.012,1.765],[0,2.123],[1.012,1.765]];
  for(const s of sides){
    const x=s*1.012;
    face(ash,[[x,seat(0),0],[x,1.765,0],[x,1.765,back(1.765)]],[s,0,0]);
    face(slate,[[x,1.765,0],[0,2.123,0],[0,2.123,back(2.123)],[x,1.765,back(1.765)]],[s,1,0]);
  }
  face(ash,[[-1.012,seat(0),0],[-1.012,1.765,back(1.765)],[0,2.123,back(2.123)],[1.012,1.765,back(1.765)],[1.012,seat(0),0]],[0,-1,-slope]);
  face(deep,[[-1.012,seat(0),0],[1.012,seat(0),0],...core.slice().reverse()],[0,0,1]);
  for(let i=-4;i<=4;i++){
    const x=i*.214;
    const z=back(2.084-.356*abs(x));
    rod(ash,[x,seat(-.01),-.01],[x,seat(z),z],.016,6);
  }
  // Course-by-course scalloped cedar cheeks. Trim each shingle against
  // the roof; no buried full rectangular side walls.
  function clip(path,fn){
    const result=[];
    for(let i=0;i<path.length;i++){
      const a=path[i],b=path[(i+1)%path.length],d=fn(...a),e=fn(...b);
      if(d>=0)result.push(a);
      if((d>=0)!==(e>=0)){
        const t=d/(d-e);
        result.push(a.map((v,j)=>v+(b[j]-v)*t));
      }
    }
    return result;
  }
  for(const s of sides){
    const side=s*1.012;
    for(let row=0;row<13;row++){
      const y=-.017+row*.14;
      for(let k=0;k<16;k++){
        const z=-.172-k*.229+(row%2===1?.1145:0);
        let shape=[[z+.112,y+.158],[z+.112,y+.032],[z+.068,y+.004],[z-.054,y+.004],[z-.112,y+.032],[z-.112,y+.158]];
        shape=clip(shape,(a,b)=>b-seat(a));
        shape=clip(shape,(a,b)=>1.761-b);
        shape=clip(shape,a=>-.041-a);
        if(shape.length<3)continue;
        const m=terracotta[(row*17+k*31+row*k*3+(s+1))%5];
        solid(m,shape.map(([a,b])=>[side,b,a]),shape.map(([a,b])=>[side+s*(.034-.113*(b-y)),b,a]));
      }
    }
    // Upstand, fold and apron protect the shingled cheeks and sill.
    const flashing=(offset,h0,h1,start,end,m)=>{
      const wall=x=>[[x,seat(start)+h0,start],[x,seat(start)+h1,start],[x,seat(end)+h1,end],[x,seat(end)+h0,end]];
      solid(m,wall(s*(1.033+offset)),wall(s*(1.062+offset)));
    };
    flashing(0,0,.15,.109,-2.94,weather);
    flashing(.011,.132,.162,.11,-2.937,copper);
    flashing(.008,.005,.027,.115,-3.12,copper);
    const F=(x,d)=>[[s*x,seat(.115)+d,.115],[s*x,seat(-3.172)+d,-3.172],[s*x,seat(-3.172)+d+.017,-3.172],[s*x,seat(.115)+d+.017,.115]];
    solid(weather,F(1.045,.019),F(1.183,.004));
    solid(copper,F(1.178,.004),F(1.193,.006));
    box(deep,s*1.028,.852,.006,.105,1.808,.193,.014);
    box(cream,s*.977,.834,.102,.128,1.707,.116,.014);
    box(trim,s*.964,.837,.173,.041,1.682,.028,.005);
    box(pine,s*.867,.805,.08,.128,1.63,.154,.013);
    // Back framing of the roof seat and a moulded horizontal fascia.
    box(deep,s*1.048,1.716,-1.526,.111,.107,3.201,.014);
    box(cream,s*1.098,1.735,-1.533,.106,.065,3.283,.009);
  }
  box(cream,0,-.037,.118,2.266,.133,.33,.023);
  box(trim,0,-.111,.115,2.158,.068,.238,.013);
  box(copper,0,.023,.134,2.304,.032,.334,.009);
  box(weather,0,.009,.291,2.299,.039,.026,.003);
  box(deep,0,1.628,.103,1.917,.116,.175,.017);
  box(cream,0,1.707,.111,2.208,.097,.231,.013);
  box(trim,0,1.762,.135,2.23,.039,.242,.006);
  front(pine,[[-1.016,1.765],[1.016,1.765],[0,2.127]],0,.142);
  // Paired divided-light casements. Tint each hand-blown sheet separately.
  const glass=new THREE.MeshStandardMaterial({name:'Wavy blue window glass',vertexColors:true,metalness:.287,roughness:.214});
  const pos=[],uv=[],co=[];
  function pane(x0,x1,y0,y1,tint){
    const colors=[0x223443,0x2a495b,0x436778,0x7d9ba3];
    const nodes=[0,.38,.777,1];
    const column=(x,y)=>[x,y,.057];
    for(let j=0;j<3;j++){
      const A=nodes[j],B=nodes[j+1];
      for(const [u,v] of [[0,A],[1,A],[0,B],[0,B],[1,A],[1,B]]){
        const x=x0+u*(x1-x0),y=y0+v*(y1-y0);
        const C=new THREE.Color(colors[v===A?j:j+1]).multiplyScalar(tint*(.95+.05*u));
        pos.push(...column(x,y));uv.push(u,v);co.push(C.r,C.g,C.b);
      }
    }
  }
  for(const s of sides){
    const x=.4*s;
    for(const k of sides){
      box(pine,x+k*.354,.813,.105,.083,1.538,.101,.011);
      box(trim,x+k*.306,.837,.107,.013,1.459,.046,.002);
      const X=x+k*.155;
      pane(X-.151,X+.151,.115,1.048,.84+.056*s+.071*k);
      pane(X-.151,X+.151,1.087,1.515,1.06+.058*k);
    }
    box(pine,x,.805,.097,.046,1.523,.083,.007);
    box(cream,x,.805,.143,.014,1.427,.012);
    for(const [y,h] of [[.085,.09],[1.064,.073],[1.532,.094]]){
      box(pine,x,y,.118,.712,h,.092,.01);
      box(trim,x,y+h*.431,.165,.63,.012,.014,.002);
    }
    for(const y of [.234,1.35]){
      rod(brass,[s*.798,y-.063,.172],[s*.798,y+.064,.172],.017,12);
      for(const h of [-.065,.065])rod(weather,[s*.798,y+h-.008,.172],[s*.798,y+h+.008,.172],.021,10);
      box(copper,s*.762,y,.162,.078,.046,.017,.004);
      rod(brass,[s*.744,y,.162],[s*.744,y,.178],.009,7);
    }
  }
  const g=new THREE.BufferGeometry();
  for(const [key,array,size] of [['position',pos,3],['uv',uv,2],['color',co,3]])g.setAttribute(key,new THREE.Float32BufferAttribute(array,size));
  g.computeVertexNormals();
  const panes=new THREE.Mesh(g,glass);panes.name='Eight lights';root.add(panes);
  box(deep,0,.806,.152,.051,1.536,.049,.006);
  for(const s of sides){
    box(copper,s*.038,.809,.187,.067,.131,.022,.007);
    for(const y of [.762,.855])rod(brass,[s*.04,y,.194],[s*.04,y,.208],.011,7);
  }
  rod(brass,[-.053,.807,.201],[-.053,.807,.238],.023,12);
  beam(brass,[-.055,.807,.232],[.073,.828,.232],.029,.021,.006);

  // Copper roofing: each tray is mitred to the sloping back cut. Stiff
  // folded seams overhang the front return and meet at a roll-top ridge.
  for(const s of sides){
    function tray(a,b,low,high,z,m){
      const ring=x=>[[s*x,roof(x)+low,z],[s*x,roof(x)+high,z],[s*x,roof(x)+high,back(roof(x)+high)],[s*x,roof(x)+low,back(roof(x)+low)]];
      solid(m,ring(a),ring(b));
    }
    tray(0,1.268,-.014,.053,.303,slate);
    tray(0,1.281,.053,.067,.316,greens[s===1?0:1]);
    tray(1.216,1.283,-.041,.054,.315,seam);
    tray(1.267,1.291,-.031,-.012,.331,copper);
    // Standing seams run from ridge down to eave.
    for(let i=0;i<9;i++){
      const z=.31-i*.534;
      const end=Math.min(1.288,(2.202-seat(z-.021))/.359);
      if(end<.04)continue;
      beam(seam,[0,2.223,z],[s*end,roof(end)+.084,z],.039,.031,.006);
      beam(greens[(i+1)%3],[0,2.246,z],[s*end,roof(end)+.107,z],.014,.041,.004);
      if(i>=7)continue;
      for(let k=0;k<3;k++){
        const dz=.081+.087*k+.061*Math.sin(27*i+k*41);
        const L=.252+.096*k+.101*Math.sin(13*i-k);
        const line=(x,v)=>[s*x,roof(x)+.0679,z-dz-v];
        face(greens[2],[line(.013,0),line(.013,.021+.009*k),line(L,.009),line(L*.98,.003)],[s,1,0]);
      }
    }
    // Valley apron on the slope and flashings over the exposed cuts.
    const A=[0,2.218,back(2.206)],B=[s*1.262,roof(1.262)+.083,back(roof(1.262)+.067)];
    rod(seam,A,B,.026,10);
    beam(cream,[0,2.127,.303],[s*1.267,roof(1.267)-.012,.303],.116,.077,.009);
    beam(trim,[0,2.068,.269],[s*1.253,roof(1.253)-.071,.269],.029,.075,.005);
    beam(pine,[0,2.168,.345],[s*1.274,roof(1.274)+.029,.345],.041,.045,.007);
    beam(copper,[0,2.201,.35],[s*1.283,roof(1.283)+.062,.35],.027,.032,.004);
    // Sawn knee brackets fitted between wall and overhanging rafter.
    for(const z of [.151,-.479,-1.254,-1.956,-2.428]){
      const outline=[[s*1.025,1.37],[s*1.102,1.413],[s*1.167,1.549],[s*1.237,1.617],[s*1.237,1.689],[s*1.025,1.708]];
      front(trim,outline,z-.054,.095);
      beam(cream,[s*1.056,1.409,z],[s*1.207,1.64,z],.059,.122,.007);
      box(deep,s*1.144,1.677,z,.222,.061,.169,.009);
      rod(brass,[s*1.066,1.467,z+.056],[s*1.066,1.467,z+.072],.015,8);
    }
  }
  rod(seam,[0,2.213,.341],[0,2.213,-3.985],.048,16);
  rod(copper,[0,2.213,.359],[0,2.213,.391],.048,20);
  // Round ventilator tucked into the pediment.
  rod(dark,[0,1.901,.138],[0,1.901,.173],.113,32);
  for(let k=-2;k<=2;k++) {
    const w=Math.sqrt(.111**2-(k*.036)**2);
    box(seam,0,1.901+k*.036,.187,w*2,.019,.039,.003);
  }
  part(cream,new THREE.TorusGeometry(.114,.016,8,32),0,1.901,.192);
  part(copper,new THREE.TorusGeometry(.132,.008,7,32),0,1.901,.188);

  for(const [material,pieces] of bins){
    if(!pieces.length)continue;
    const mesh=new THREE.Mesh(mergeGeometries(pieces),material);
    mesh.name=material.name;root.add(mesh);
  }
  return root;
}

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Two-sided hanging dispensary sign. The wall plate sits on X = -0.60.
export const view = [.48,.225,1];

export function createProp(){
  const root = new THREE.Group();
  root.name = 'Cross and bowl of Hygieia';
  const groups=new Map(), pi=Math.PI;
  function material(name,color,metalness,roughness) {
    const m=new THREE.MeshStandardMaterial({color,metalness,roughness});
    m.name=name;
    return m;
  }
  const iron=material('Blued wrought iron',0x263f4b,.52,.39);
  const black=material('Midnight iron recesses',0x152e36,.39,.46);
  const verdigris=material('Green patinated steel',0x356862,.48,.45);
  const bronze=material('Oxidized bronze',0x9a572e,.59,.45);
  const brass=material('Aged polished brass',0xdea047,.69,.34);
  const gilt=material('Bright gold leaf',0xffda83,.62,.29);
  const ivory=material('Raised ivory vitreous line',0xffebbc,.13,.29);
  const rim=material('Bottle green casing',0x0e5044,.25,.32);
  const enamel=material('Viridian enamel',0x118857,.19,.225);
  enamel.vertexColors=true;
  const V=(...v)=>new THREE.Vector3(...v);
  function add(g,m,x,y,z,rx=0,ry=0,rz=0){
    if(g.index)g=g.toNonIndexed();
    if(g.attributes.uv)g.deleteAttribute('uv');
    g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);
    if(m===enamel){
      const a=g.attributes.position,colors=[];
      for(let i=0;i<a.count;i++){
        const v=1+.41*a.getY(i)-.15*a.getX(i)+.017*Math.cos(a.getY(i)*91);
        colors.push(v,v,v);
      }
      g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    }
    g.translate(x,y,z);
    if(!groups.has(m))groups.set(m,[]);
    groups.get(m).push(g);
  }
  // Profiles are softly radiused at both the convex and the re-entrant corners.
  function plate(m,corners,x,y,z,d,r,b,ry=0){
    const pts=corners.map(p=>new THREE.Vector2(...p));
    const path=new THREE.Shape();
    for(let i=0;i<pts.length;i++) {
      const c=pts[i],p=pts[(i+pts.length-1)%pts.length],n=pts[(i+1)%pts.length];
      const k=Math.min(c.distanceTo(p)*.44,c.distanceTo(n)*.44,r);
      const s=c.clone().lerp(p,k/c.distanceTo(p)),e=c.clone().lerp(n,k/c.distanceTo(n));
      if(i===0)path.moveTo(s.x,s.y);else path.lineTo(s.x,s.y);
      path.quadraticCurveTo(c.x,c.y,e.x,e.y);
    }
    path.closePath();
    const g=new THREE.ExtrudeGeometry(path,{depth:d,curveSegments:3,bevelEnabled:b>0,
      bevelThickness:b,bevelSize:b,bevelSegments:1});
    add(g.translate(0,0,-d/2),m,x,y,z,0,ry);
  }
  function spin(m,x,y,z,profile,n=20,axis='x'){
    const g=new THREE.LatheGeometry(profile.map(([v,r])=>new THREE.Vector2(r,v)),n);
    add(g,m,x,y,z,axis==='z'?pi/2:0,0,axis==='x'?-pi/2:0);
  }
  function ball(m,x,y,z,r,h=r,d=r,rz=0) {
    add(new THREE.SphereGeometry(1,12,8).scale(r,h,d),m,x,y,z,0,0,rz);
  }
  function cable(m,points,r,div=16,radial=7){
    const path=new THREE.CatmullRomCurve3(points.map(p=>V(...p)));
    add(new THREE.TubeGeometry(path,div,r,radial,false),m,0,0,0);
  }
  function band(m,points,w,depth){
    const path=new THREE.CatmullRomCurve3(points.map(([x,y])=>V(x,y,0)));
    const poly=[],count=points.length*3;
    for(let i=0;i<=count;i++){
      const v=path.getPoint(i/count),t=path.getTangent(i/count);
      const r=w/2;
      poly.push([v.x-t.y*r,v.y+t.x*r]);
      poly.unshift([v.x+t.y*r,v.y-t.x*r]);
    }
    const shape=new THREE.Shape(poly.map(p=>new THREE.Vector2(...p)));
    add(new THREE.ExtrudeGeometry(shape,{depth,bevelThickness:.002,bevelSize:.002,bevelSegments:1}),m,0,0,-depth/2);
  }
  // The scalloped backplate is wider than the forged straps. Bolts pass through
  // the four lobes, leaving room for a wrench on both sides of the arm.
  const cheek=[[0,.485],[.049,.441],[.05,.397],[.097,.378],[.097,.299],[.069,.277],[.069,-.277],
     [.097,-.299],[.097,-.378],[.05,-.397],[.049,-.441],[0,-.485]];
  const outline=[...cheek,...cheek.slice(1,-1).reverse().map(([a,b])=>[-a,b])];
  for(const [x,d,f,m] of [[-.58,.032,1,iron],[-.56,.01,.926,bronze],[-.551,.009,.865,verdigris]]){
    plate(m,outline.map(([a,b])=>[f*a,f*b]),x,.842,0,d,.018,.004,pi/2);
  }
  for(const h of [.501,1.183])for(const s of [-1,1]){
    spin(black,-.547,h,s*.059,[[0,.023],[.007,.023],[.009,.02],[.009,0]],12);
    spin(brass,-.54,h,s*.059,[[0,.015],[.013,.015],[.017,.012],[.017,0]],6);
  }
  for(const h of [.435,1.249])ball(brass,-.54,h,0,.011,.023,.023);
  // Socket, spindle, stepped end ferrule and acorn.
  spin(iron,-.549,.998,0,[[0,.068],[.046,.068],[.048,.057],[.08,.055],[.105,.034],
       [1.019,.034],[1.026,.046],[1.063,.046],[1.063,0]],24);
  for(const x of [-.496,-.45,.456,.489]){
    const r=x===-.496?.068:x===.489?.056:.043;
    spin(brass,x,.998,0,[[-.013,r-.005],[-.009,r],[.008,r],[.013,r-.005],[.013,.032]]);
  }
  spin(verdigris,.506,.998,0,[[0,.039],[.014,.042],[.04,.041],[.062,.031],[.086,.012],[.094,0]]);
  spin(brass,.514,.998,0,[[0,.046],[.008,.05],[.023,.046],[.026,.04]]);
  // Forged lower brace and returning volute, with a smaller scroll above.
  band(iron,[[-.542,.578],[-.49,.682],[-.418,.771],[-.313,.86],[-.179,.929],[-.041,.966]],.031,.047);
  band(verdigris,[[-.538,.695],[-.531,.797],[-.487,.891],[-.396,.951],[-.296,.966],[-.223,.947],
      [-.2,.906],[-.255,.896],[-.304,.919]],.019,.043);
  ball(brass,-.304,.919,0,.023,.023,.027);
  band(iron,[[-.544,1.171],[-.491,1.226],[-.408,1.23],[-.302,1.187],[-.15,1.101],[.023,1.051],[.238,1.031]],.022,.039);
  band(verdigris,[[-.112,1.033],[-.217,1.065],[-.332,1.13],[-.416,1.153],[-.461,1.118],[-.451,1.08],[-.412,1.077]],.016,.036);
  ball(brass,-.412,1.077,0,.016,.016,.02);
  for(const [x,y] of [[-.49,.682],[-.425,1.23],[-.247,.9]]){
    spin(brass,x,y,0,[[-.03,0],[-.03,.013],[-.026,.016],[.026,.016],[.03,.013],[.03,0]],10,'z');
  }
  spin(bronze,-.545,.598,0,[[0,.049],[.035,.049],[.038,.041],[.038,0]]);
  // Short looped suspension links held by two cast collars.
  const cx=.084,cy=.418;
  for(const s of [-1,1]){
    const x=cx+s*.098;
    spin(verdigris,x,.998,0,[[-.029,.033],[-.029,.046],[-.023,.051],[.023,.051],[.029,.046],[.029,.033]]);
    for(const v of [-.019,.019])spin(brass,x+v,.998,0,[[-.004,.05],[-.004,.054],[.004,.054],[.004,.05]]);
    for(const h of [.852,.943])add(new THREE.TorusGeometry(.027,.0085,8,22),bronze,x,h,0);
    add(new THREE.TorusGeometry(.029,.009,8,26).scale(1,1.677,1),brass,x,.897,0,0,pi/2);
    spin(brass,x,.825,0,[[0,.032],[.012,.032],[.018,.024],[.018,0]],16,'y');
  }
  const shape=(u,r)=>[[-u,r],[u,r],[u,u],[r,u],[r,-u],[u,-u],[u,-r],[-u,-r],[-u,-u],[-r,-u],[-r,u],[-u,u]];
  plate(rim,shape(.157,.412),cx,cy,0,.105,.033,.006);
  plate(verdigris,shape(.158,.413),cx,cy,0,.048,.033,.004);
  for(const sign of [-1,1]){
    for(const [m,u,t,z,d,b] of [[bronze,.158,.413,.054,.019,.004],[brass,.152,.407,.063,.012,.003],
        [rim,.143,.398,.071,.01,.003],[ivory,.126,.381,.078,.007,.0025],
        [enamel,.111,.366,.083,.009,.003]]){
      plate(m,shape(u,t),cx,cy,z*sign,d,.026,b);
    }
    // Raised gold relief on both faces, the bowl, its stem and coiling serpent.
    const rot=sign<0?pi:0;
    const bowl=[[-.094,.01],[.094,.01],[.079,-.022],[.056,-.044],[.015,-.061],[.012,-.096],
      [.053,-.108],[.053,-.12],[-.053,-.12],[-.053,-.108],[-.012,-.096],[-.015,-.061],[-.056,-.044],[-.079,-.022]];
    plate(bronze,bowl,cx,cy,.091*sign,.006,.007,.003,rot);
    plate(gilt,bowl,cx,cy+.005,.096*sign,.006,.006,.002,rot);
    cable(gilt,[[cx-.099,cy+.018,sign*.1],[cx+.099,cy+.018,sign*.1]],.008,2,8);
    for(const side of [-1,1])ball(gilt,cx+side*.099,cy+.018,sign*.1,.008);
    const serpent=[[-.049,-.093],[-.064,-.074],[-.045,-.056],[.031,-.041],[.093,-.021],[.119,.018],[.115,.064],[.079,.102],[.027,.107],[-.011,.088],[-.027,.064]];
    cable(gilt,serpent.map(([x,y])=>[cx+sign*x,cy+y,sign*.111]),.0095,32,8);
    ball(gilt,cx-sign*.026,cy+.059,sign*.112,.015,.022,.012,.27*sign);
    ball(black,cx-sign*.019,cy+.061,sign*.123,.0034);
    ball(gilt,cx-sign*.049,cy-.093,sign*.111,.0095);
    for(let i=0;i<4;i++){
      const a=i*pi/2;
      for(const side of [-1,1]){
        const x=cx+Math.cos(a)*.336+Math.sin(a)*side*.08, y=cy+Math.sin(a)*.336-Math.cos(a)*side*.08;
        ball(rim,x,y,sign*.09,.014,.014,.005);
        ball(brass,x,y,sign*.093,.009,.009,.006);
      }
    }
  }
  for(const [m,g] of groups)root.add(new THREE.Mesh(mergeGeometries(g),m));
  return root;
}

import * as THREE from 'three';

export const view = [-.235,1,.57];

// A graduated double-ended set retained by a stitched, riveted tool wrap.
// Layout dimensions are in millimetres, with Z out of the leather.
export function createProp(){
  const root=new THREE.Group(), set=new THREE.Group();
  root.add(set);
  const tau=2*Math.PI;
  function finish(name,color,metalness,roughness,vertexColors=false){
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness,vertexColors});
  }
  const silver=finish('Draw-filed carbon steel',0xc2ccd0,.79,.32,true);
  const bevel=finish('Honed edge highlights',0xd5dbd6,.83,.26);
  const web=finish('Blue oxide in the forging dies',0x4b626c,.61,.42);
  const ridge=finish('Raised tempered steel',0x8e9da0,.74,.31);
  const grain=finish('Bottle green harness leather',0x1b5552,.05,.58);
  const welt=finish('Dark burnished leather welt',0x48241c,.08,.47);
  const belt=finish('Oiled saddle leather',0xa24923,.08,.45);
  const piping=finish('Buffed hide edges',0xc4773b,.12,.43);
  const thread=finish('Flax saddle stitch',0xecc68d,.01,.83);
  const brass=finish('Aged brass rivets',0xd69a47,.76,.28);
  const patina=finish('Bronze rivet seats',0x784025,.56,.37);
  function put(geo,mat,x=0,y=0,z=0){
    const mesh=new THREE.Mesh(geo,mat);
    mesh.position.set(x,y,z);set.add(mesh);return mesh;
  }
  function press(s,z,h,b,m,x=0,n=5){
    const geo=new THREE.ExtrudeGeometry(s,{
      depth:h-2*b,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,
      bevelSegments:b>1?2:1,curveSegments:n
    });
    if(m===silver){
      // Burnished edges, blue-grey scale in the rough sides, a softer ground face.
      const a=geo.attributes.position,c=[];
      for(let i=0;i<a.count;i++){
        const u=a.getX(i),v=a.getY(i),z0=Math.abs(a.getZ(i)+b-h/2);
        const variation=.04*Math.sin(.41*u-.16*v)+.026*Math.cos(1.07*u+.67*v);
        const k=z0>h/2-.03?.80+variation:z0>h/2-b+.03?1.29:.47+variation;
        c.push(k,k*(1+.018*Math.cos(v*.15)),k*(1+.034*Math.sin(u*.28)));
      }
      geo.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
    }
    return put(geo,m,x,0,z+b);
  }
  function disk(x,y,z,r,h,mat,sides=14){
    const mesh=put(new THREE.CylinderGeometry(r*.9,r,h,sides),mat,x,y,z+h/2);
    mesh.rotation.x=Math.PI/2;return mesh;
  }
  function ring(x,y,z,r,w,m){
    return put(new THREE.TorusGeometry(r,w,5,14),m,x,y,z);
  }
  // Centre X, large and small jaw sizes, jaw centre spacing and stock thickness.
  const tools=[
    [-114,31,28,215,12.4],[-47,27,25,185,11.4],
    [11,23,21,161,10.2],[61,20,18,139,9.8],
    [104,17,15,121,8.6],[141,14,12,104,7.8]
  ];
  for(const [x,large,small,length,t] of tools){
    const r=large,w=r*.299,b=t*.155;
    const s=new THREE.Shape();
    // The two 15 degree jaw profiles are joined by continuous tapered shoulders.
    function jaw(sign,R){
      const c=.966, d=.259, offset=length/2;
      const point=(u,v)=>[sign*R*(c*u+d*v),sign*(offset+R*(c*v-d*u))];
      const curve=(...pts)=>s.bezierCurveTo(...point(...pts.slice(0,2)),...point(...pts.slice(2,4)),...point(...pts.slice(4,6)));
      const neck=sign*(offset-1.49*R);
      if(sign>0) s.moveTo(-w,neck); else s.lineTo(w,neck);
      s.bezierCurveTo(-sign*w,sign*(offset-1.05*R),...point(-.84,-.71),...point(-.96,-.22));
      curve(-1.08,.19,-.91,.65,-.69,.85);
      curve(-.62,.92,-.568,.89,-.568,.79);
      s.lineTo(...point(-.568,-.057));
      curve(-.568,-.174,-.46,-.218,-.35,-.29);
      s.lineTo(...point(-.13,-.42));
      curve(-.05,-.464,.05,-.464,.13,-.42);
      s.lineTo(...point(.35,-.29));
      curve(.46,-.218,.568,-.174,.568,-.057);
      s.lineTo(...point(.568,.87));
      curve(.568,.97,.66,.986,.74,.913);
      curve(1.04,.60,1.11,.05,.901,-.38);
      curve(.77,-.68,.676,-.82,.65,-.944);
      s.quadraticCurveTo(sign*w,sign*(offset-R*1.21),sign*w,neck);
    }
    jaw(1,large);jaw(-1,small);s.closePath();
    press(s,0,t,b,silver,x,5);
    const top=length/2-.74*large, bottom=-length/2+.74*small;
    // Forged I section in the handle. The recessed panel terminates in fishtails.
    function shank(f){
      const p=new THREE.Shape(),a=w*f;
      const lo=bottom+1.56*w,hi=top-1.56*w;
      p.moveTo(-a,lo);p.lineTo(-a,hi);
      p.bezierCurveTo(-a,hi+.87*w,-1.46*a,top-.22*w,-1.1*a,top);
      p.quadraticCurveTo(0,top+.52*w,1.1*a,top);
      p.bezierCurveTo(1.46*a,top-.22*w,a,hi+.87*w,a,hi);
      p.lineTo(a,lo);p.bezierCurveTo(a,lo-.87*w,1.46*a,bottom+.22*w,1.1*a,bottom);
      p.quadraticCurveTo(0,bottom-.52*w,-1.1*a,bottom);
      p.bezierCurveTo(-1.46*a,bottom+.22*w,-a,lo-.87*w,-a,lo);p.closePath();
      return p;
    }
    for(const front of [true,false]){
      press(shank(.742),front?t-.19:-.35,.54,.2,bevel,x,3);
      press(shank(.645),front?t+.19:-.53,.34,.13,web,x,3);
      // A central raised reinforcing rib with a tapered die runout.
      const line=new THREE.Shape(),hw=w*.185;
      line.moveTo(0,top-w*.4);line.quadraticCurveTo(-hw,top-1.45*w,-hw,top-2*w);
      line.lineTo(-hw,bottom+2*w);line.quadraticCurveTo(-hw,bottom+w,0,bottom+.4*w);
      line.quadraticCurveTo(hw,bottom+w,hw,bottom+2*w);line.lineTo(hw,top-2*w);
      line.quadraticCurveTo(hw,top-1.45*w,0,top-w*.4);line.closePath();
      press(line,front?t+.43:-1.06,.63,.26,ridge,x,3);
    }
  }
  function leatherOutline(x,y,r){
    const s=new THREE.Shape();s.moveTo(-x+r,-y);s.lineTo(x-r,-y);
    s.quadraticCurveTo(x,-y,x,-y+r);s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);
    s.lineTo(-x+r,y);s.quadraticCurveTo(-x,y,-x,y-r);s.lineTo(-x,-y+r);
    s.quadraticCurveTo(-x,-y,-x+r,-y);s.closePath();return s;
  }
  // The backer is a doubled leather strip with real hanging eyelets.
  for(const [extent,height,depth,h,b,mat] of [
    [171,34,-7.5,3.8,1,welt],[170.2,33.2,-4.35,3.65,.86,grain]
  ]){
    const outline=leatherOutline(extent,height,11);
    for(const x of [-161,161]){
      const hole=new THREE.Path();hole.absarc(x,20,4.7,0,tau,false);outline.holes.push(hole);
    }
    press(outline,depth,h,b,mat);
  }
  for(const x of [-161,161]){
    ring(x,20,-.58,4.92,1.64,brass);ring(x,20,-7.5,4.92,1.35,brass);
    const sleeve=new THREE.Shape();
    sleeve.absarc(0,0,4.6,0,tau,false);const hole=new THREE.Path();hole.absarc(0,0,3.3,0,tau,false);
    sleeve.holes.push(hole);press(sleeve,-7.52,7.3,.17,patina,0).position.set(x,20,-7.35);
  }
  // A single leather band bows up over each spanner, then pinches down at its rivets.
  const pins=[-155,-80,-18,36,82.5,122.5,159];
  const sections=[[-165,0],[-163,0],[-155,0]];
  for(let n=0;n<tools.length;n++){
    const [x,r,,,t]=tools[n],a=pins[n],b=pins[n+1],w=r*.285;
    const z=t+1.09;
    for(let side of [-1,1]){
      const u=side<0?a+4:b-4,v=x+side*w;
      for(let j=0;j<7;j++){
        const f=side<0?j/6:1-j/6;
        sections.push([u+(v-u)*f, z*f*f*(3-2*f)]);
      }
    }
    sections.push([b,0]);
  }
  sections.push([164,0],[166,0]);
  const cross=[[-14,0],[14,0],[14.7,1],[14.7,3.7],[13.5,5],[-13.5,5],[-14.7,3.7],[-14.7,1]];
  const pts=[],faces=[];
  for(let i=0;i<sections.length;i++){
    const [x,z]=sections[i];
    for(let k=0;k<8;k++){
      const [y,d]=cross[k];pts.push(x,y-5,z+d-.77);
      if(i+1===sections.length)continue;
      const a=i*8+k,b=i*8+(k+1)%8;
      faces.push(a,b,a+8,b,b+8,a+8);
    }
  }
  for(let j=1,o=(sections.length-1)*8;j<7;j++)faces.push(0,j+1,j,o,o+j,o+j+1);
  const strip=new THREE.BufferGeometry();
  strip.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));strip.setIndex(faces);strip.computeVertexNormals();
  put(strip,belt);
  function pipe(points,r,mat){
    const path=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
    put(new THREE.TubeGeometry(path,Math.ceil(points.length*1.18),r,4,false),mat);
  }
  for(const side of [-1,1]){
    pipe(sections.map(([x,z])=>[x,-5+side*13.35,z+4.11]),.61,piping);
    pipe(sections.map(([x,z])=>[x,-5+side*10.3,z+4.11]),.42,welt);
  }
  // Short stitches formed on the same bent profile as the leather.
  const stitchPoints=[],stitchFaces=[];
  function stitch(x,y,z,x2,y2,z2){
    const offset=stitchPoints.length/3;
    for(const [a,b,c] of [[x,y,z],[x2,y2,z2]])
      for(const [p,q] of [[-.63,0],[0,.51],[.63,0],[0,-.5]])stitchPoints.push(a,b+p,c+q);
    for(const i of [0,4,5,5,1,0,1,5,6,6,2,1,2,6,7,7,3,2,3,7,4,4,0,3,0,1,2,0,2,3,4,6,5,4,7,6])stitchFaces.push(i+offset);
  }
  function height(x){
    for(let i=1;i<sections.length;i++)if(x<=sections[i][0]){
      const [a,h1]=sections[i-1],[b,h2]=sections[i];
      return h1+(h2-h1)*(x-a)/(b-a);
    }
    return 0;
  }
  for(const sign of [-1,1])for(let i=-159;i<=157;i+=6){
    stitch(i,-5+sign*10.5,4.5+height(i),i+3.9,-5+sign*10.5+.32,4.5+height(i+3.9));
    stitch(i,sign*29.1,-.7,i+3.9,sign*29.1+.3,-.7);
    stitch(i,sign*29.1,-7.58,i+3.9,sign*29.1+.3,-7.58);
  }
  const sew=new THREE.BufferGeometry();sew.setAttribute('position',new THREE.Float32BufferAttribute(stitchPoints,3));
  sew.setIndex(stitchFaces);sew.computeVertexNormals();put(sew,thread);
  for(const x of pins){
    disk(x,-5,4.22,6.4,1.05,welt);disk(x,-5,5.05,5.3,1.3,patina);
    ring(x,-5,6.21,4.4,.84,brass);
    const dome=put(new THREE.SphereGeometry(3.8,12,6),brass,x,-5,6.16);dome.scale.z=.54;
    disk(x,-5,-8.77,4.8,1.4,patina);ring(x,-5,-8.56,3.6,.7,brass);
  }
  set.scale.setScalar(.001);set.rotation.x=-Math.PI/2;
  const bounds=new THREE.Box3().setFromObject(set,true),c=bounds.getCenter(new THREE.Vector3());
  set.position.set(-c.x,-bounds.min.y,-c.z);return root;
}

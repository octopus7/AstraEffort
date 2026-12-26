import * as THREE from 'three';

export const view = [-1.04, 1.62, .79];

export function createProp() {
  const root = new THREE.Group();
  root.name = 'Double faced iron club hammer';
  // All section drawings are in millimetres, converted to metres on assembly.
  function finish(name,color,metalness,roughness,vertexColors=false) {
    const m=new THREE.MeshStandardMaterial({color,metalness,roughness,vertexColors});
    m.name=name;
    return m;
  }
  const steel = finish('Oil quenched iron and dressed striking faces',0xffffff,.64,.44,true);
  const dark = finish('Black oxide in the stamped recesses',0x29353a,.42,.63);
  const silver = finish('Worn steel edges',0xb4b8b2,.7,.36);
  const ash = finish('Oiled ash with bottle green dipped end',0xffffff,.025,.49,true);
  const end = finish('Cross grain of the wedged ash tenon',0xc18952,.04,.57);
  const leather = finish('Moulded oxhide overstrike guard',0xffffff,.025,.62,true);
  const welt = finish('Dark burnished hide edging',0x572b1d,.05,.55);
  const cord = finish('Waxed flax thread',0xe2b779,.04,.63);
  const hole = finish('Pierced leather',0x331d17,0,.78);
  function add(g,m,x=0,y=0,z=0) {
    g.scale(.001,.001,.001);
    const o=new THREE.Mesh(g,m);
    o.position.set(.001*x,.001*y,.001*z);
    root.add(o);
    return o;
  }
  const v=(x,y,z)=>new THREE.Vector3(x,y,z);
  function strip(p,c,n,m) {
    const g=new THREE.BufferGeometry(), indices=[], last=p.length/3-n;
    for(let j=n;j<=last;j+=n) for(let i=0;i<n;i++) {
      const a=j+i,b=j+(i+1)%n;
      indices.push(a-n,b-n,a, b-n,b,a);
    }
    for(const row of [0,last]) {
      const center=p.length/3;
      for(let k=0;k<3;k++) {
        let sum=0, tone=0;
        for(let i=0;i<n;i++) { sum+=p[3*(row+i)+k]; tone+=c[3*(row+i)+k]; }
        p.push(sum/n);
        c.push(tone/n);
      }
      for(let i=0;i<n;i++) {
        const a=row+i,b=row+(i+1)%n;
        if(row) indices.push(center,a,b);
        else indices.push(center,b,a);
      }
    }
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
    g.setIndex(indices);
    g.computeVertexNormals();
    return add(g,m);
  }
  const cy=32, cz=-149;
  // The forged waist has broad chamfers, a convex cheek and two rubbed
  // narrow lands behind the dressed ends. Each end has its own strike wear.
  {
    const half=[
      [0,32,32,7,0x495762],[14,32,32,7,0x465564],[20,31.8,31.8,7,0x556171],
      [24,30.9,30.9,6.8,0x606e7a],[32,27.1,27.5,6.3,0x455564],
      [39,25.3,25.9,6,0x3c4855],[45,25.5,26,6.3,0x465262],
      [49,26.2,26.6,6.6,0x5e6a73],[55,28.4,28.4,7,0x596572],
      [57,28.7,28.7,7,0x404c59],[58,28.7,28.7,7,0x39454f],
      [58.3,28.8,28.8,7,0x8a969f],[62,29,29,7,0x808e9b],
      [70,29,29,7,0x86919a],[72,28.7,28.7,7,0xaab3b8],
      [74.8,26.1,26.1,6,0xc5cbce],[75.4,25,25,5.6,0x919ea5],
      [75.7,23.5,23.5,5,0x9facb1],[76,10,10,2.1,0xaab2b6]
    ];
    const rows=half.slice(1).reverse().map(([x,...info])=>[-x,...info]).concat(half);
    const p=[], c=[];
    for(const [x,h,w,b,color] of rows){
      const outline=[[h,w-b],[h-b,w],[-h+b,w],[-h,w-b],[-h,-w+b],[-h+b,-w],[h-b,-w],[h,-w+b]];
      for(let i=0;i<8;i++){
        const here=outline[i], a=outline[(i+7)%8], d=outline[(i+1)%8];
        for(const [s,light] of [[-.10,.96],[-.025,1.08],[.025,1.12],[.10,1],[.5,1]]) {
          const to=s<0?a:d, l=Math.abs(s);
          const y=here[0]*(1-l)+to[0]*l, z=here[1]*(1-l)+to[1]*l;
          p.push(x,y+cy,z+cz);
          const oxide=Math.max(0, Math.sin(y*.24+z*.34)*Math.cos(x*.31-z*.18)-.62);
          const tint=new THREE.Color(color).lerp(new THREE.Color(0x996240),oxide*(Math.abs(x)<56?.65:.16));
          tint.multiplyScalar(light*(1+.057*Math.sin(x*.42+z*.56+y*.28)));
          c.push(tint.r,tint.g,tint.b);
        }
      }
    }
    strip(p,c,40,steel);
  }
  // Sunken smith's diamond on the upper cheek.
  function punch(size,depth,y,m) {
    const outline=new THREE.Shape();
    outline.moveTo(-size,0); outline.lineTo(0,size*.81);
    outline.lineTo(size,0); outline.lineTo(0,-size*.81); outline.closePath();
    const g=new THREE.ExtrudeGeometry(outline,{depth,bevelThickness:.1,bevelSize:.18,bevelSegments:1});
    g.rotateX(-Math.PI/2);
    add(g,m,0,y,cz);
  }
  punch(10.2,.15,63.93,silver);
  punch(9.3,.18,64.06,dark);
  punch(6.4,.09,64.25,finish('Forged maker mark',0x576774,.52,.51));
  for(const x of [-2,2]) add(new THREE.CylinderGeometry(1,1.2,.12,12),dark,x,64.46,cz);
  const slope=z=>32-16*Math.min(1,Math.max(0,(z+117)/289));
  // Elliptical handle, shoulder, waist and palm swell. The stripe and paint
  // wear follow the grain even as the section changes towards the butt.
  function oval(rows, count, mat, paint) {
    const p=[],c=[];
    for(let j=1;j<rows.length;j++) {
      const a=rows[j-1], b=rows[j], n=Math.max(1,Math.ceil((b[0]-a[0])/5));
      for(let k=j===1?0:1;k<=n;k++){
        const t=k/n, mix=i=>a[i]+t*(b[i]-a[i]);
        const z=mix(0), rx=mix(1), ry=mix(2);
        const tint=new THREE.Color(a[3]).lerp(new THREE.Color(b[3]),t);
        for(let i=0;i<count;i++){
          const u=i*2*Math.PI/count, x=rx*Math.cos(u), y=ry*Math.sin(u);
          p.push(x,slope(z)+y,z);
          const col=paint(tint.clone(),u,x,y,z);
          c.push(col.r,col.g,col.b);
        }
      }
    }
    return strip(p,c,count,mat);
  }
  const green=0x1f5554, cream=0xe5c58a;
  oval([
    [-184,16.5,11.8,0xb07740],[-183,18.3,13.2,0xc08e51],[-119,18.7,13.2,0x93562e],
    [-115,20.7,15,0x996236],[-106,20.5,14.8,0x9f6334],[-80,19,14,0xa86633],
    [-60,17,13,0xaf7339],[-37,15.6,12.2,0xc48143],[-10,15,12.1,0xd39650],
    [25,15.2,12.4,0xd5924c],[75,16.4,13.2,0xc38343],[113,17.4,13.4,0xb9763c],
    [133,18.4,13.8,0xa76536],[134,18.45,13.85,green],[141,18.9,14.2,green],
    [141.35,18.92,14.25,cream],[144.4,19.1,14.45,cream],[144.7,19.15,14.5,green],
    [159,20.3,15.3,green],[172,21.4,16,0x235c57],[177,21.2,15.8,0x24504d],
    [181,19.9,14.7,0x427369],[183,17.8,12.8,0x754a2a],[183.8,16,11,0x905b33]
  ],80,ash,(tint,u,x,y,z)=>{
    const grain=18*u+1.7*Math.sin(.048*z+u*3)+.33*Math.cos(.11*z+u*6);
    const rings=.105*Math.sin(grain)+.085*Math.cos(u*7+.03*z)+.04*Math.sin(23*u+Math.cos(z*.08));
    const pores=Math.pow(Math.max(0,Math.sin(grain*.5)),7);
    const worn=Math.sin(8*u+.17*z)*Math.sin(15*u-.21*z)+.5*Math.cos(7*u+.4*z);
    if(z>=134 && z<183) {
      tint.lerp(new THREE.Color(0xad7342),THREE.MathUtils.clamp((worn-.84)*1.25,0,1));
      return tint.multiplyScalar(1+.45*rings);
    }
    return tint.multiplyScalar(1+rings-.17*pores);
  });
  const cap = new THREE.CylinderGeometry(1,1,1.8,40);
  cap.rotateX(Math.PI/2);cap.scale(20,14.5,1);
  add(cap,dark,0,cy,-181);
  const woodenPlug = new THREE.CylinderGeometry(1,1,.55,40);
  woodenPlug.rotateX(Math.PI/2);woodenPlug.scale(16.3,11.5,1);
  add(woodenPlug,end,0,cy,-184);
  for(const offset of [-6,6]){
    const g=new THREE.BoxGeometry(2.8,16,1);
    g.rotateZ(-.31);
    add(g,silver,offset,cy,-184.3);
  }
  // Hand-laced leather sleeve, two burnished edge turns and ten punched eyes.
  const hideRows=[
    [-116,20.2,15,0x45251a],[-114,22.3,16.9,0x9f5830],[-112,22.8,17.4,0xb66b3c],
    [-110,22.9,17.5,0x6c321d],[-108,22.6,17.3,0x914629],[-100,22,17,0x8b3e23],
    [-85,21,16.2,0x73341f],[-74,20.2,15.8,0x823e22],[-69,20,15.7,0x64301d],
    [-67,20.1,15.8,0xae6036],[-65,19.8,15.2,0x8b4525],[-64,17.6,13.6,0x5c2d19]
  ];
  oval(hideRows,48,leather,(tint,u,x,y,z)=>tint.multiplyScalar(1+.08*Math.sin(z+u*12)+.08*Math.cos(u*16-z*.19)));
  const line=(points,r,m)=>add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),10,r,7,false),m);
  const height=z=>slope(z)+17.35-(z+110)*.039;
  line([-110,-92,-81,-68].map(z=>v(0,height(z),z)),.62,welt);
  for(let i=0;i<5;i++) for(const sign of [-1,1]){
    const z=-106+i*8.5;
    add(new THREE.CylinderGeometry(1.6,1.6,.8,12),hole,sign*4.6,height(z)-.46,z);
    if(i===4)continue;
    line([v(sign*4.6,height(z)-.05,z),v(sign*3.8,height(z)+.86,z+.99),
      v(0,height(z+4.25)+1.4+.55*sign,z+4.25),v(-sign*3.8,height(z+7.5)+.86,z+7.5),
      v(-sign*4.6,height(z+8.5)-.05,z+8.5)],.71,cord);
  }
  return root;
}

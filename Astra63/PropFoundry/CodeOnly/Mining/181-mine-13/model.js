import * as THREE from 'three';

export const view=[.47,.39,1];

// Double-ended pick. A wide transverse dressing chisel is forged on one end
// of the head, a long square-section point on the other.
export function createProp(){
  const root=new THREE.Group();
  const mat=(name,color,metalness,roughness,vertexColors=false)=>new THREE.MeshStandardMaterial({name,color,metalness,roughness,vertexColors});
  const iron=mat('Tempered steel and hammer scale',0xffffff,.66,.44,true);
  const bright=mat('Honed cutting edges',0xffffff,.74,.31,true);
  const socket=mat('Blued eye and cheeks',0x384957,.65,.44);
  const inset=mat('Blackened punch marks',0x232c33,.46,.63);
  const rust=mat('Red oxide ferrules',0x9f412a,.4,.46);
  const brass=mat('Burnished brass pins',0xd79a49,.71,.35);
  const oak=mat('Quarter sawn hickory',0xffffff,.02,.57,true);
  const butt=mat('Hickory end grain',0xbd8051,.02,.68);
  const hide=mat('Oxhide thong',0x683825,.03,.61);
  const dark=mat('Oiled seams',0x39241e,.04,.69);
  const red=mat('Saddle leather winding',0x974f2d,.03,.62);
  const cord=mat('Waxed flax twine',0xd1a368,.08,.75);
  const ironGray=mat('Ground steel rim',0x879294,.74,.36);
  const tau=Math.PI*2;
  const C=c=>new THREE.Color(c);
  const add=(g,m)=>{
    const t=new THREE.Mesh(g,m);
    root.add(t);
    return t;
  };
  function make(m,points,indices,colors){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
    if(colors) g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    g.setIndex(indices);g.computeVertexNormals();
    return add(g,m);
  }
  function join(ix,a,b,c,d,reverse){
    if(reverse) ix.push(a,c,b,a,d,c); else ix.push(a,b,c,a,c,d);
  }
  function ring(m,x,y,z,rx,rz,h,b=.0015,n=28){
    const profile=[[-h/2,0],[-h/2,1-b/rx],[-h/2+b,1],[h/2-b,1],[h/2,1-b/rx],[h/2,0]];
    const g=new THREE.LatheGeometry(profile.map(([v,r])=>new THREE.Vector2(rx*r,v)),n);
    // A lathe cap collapses one side of each quad onto the axis.
    // Keep the triangular fan and discard the zero-area half.
    const indices=g.index.array,triangles=[],p=g.attributes.position;
    const onAxis=i=>p.getX(i)===0&&p.getZ(i)===0;
    for(let i=0;i<indices.length;i+=3){
      const a=indices[i],b=indices[i+1],c=indices[i+2];
      if(onAxis(a)+onAxis(b)+onAxis(c)<2)triangles.push(a,b,c);
    }
    g.setIndex(triangles);
    g.scale(1,1,rz/rx);g.translate(x,y,z);
    return add(g,m);
  }
  function stud(x,y,z,r,h,m,n=14){
    const g=new THREE.CylinderGeometry(r*.94,r,h,n);
    g.rotateX(Math.PI/2);g.translate(x,y,z);
    return add(g,m);
  }
  // Each section specifies station, centre height, half-height, half-width.
  // The octagonal flats are individually shaded to preserve hammer facets.
  function blade(side,rows,m){
    const profile=[[-.74,-1],[.69,-1],[1,-.59],[1,.59],[.69,1],[-.74,1],[-1,.54],[-1,-.54]];
    const tints=[.77,1.4,1.14,1.56,1,1.11,.65,.91];
    const p=[],ix=[],col=[];
    for(let k=0;k<8;k++){
      const base=p.length/3;
      rows.forEach(([x,y,h,w,c],i)=>{
        for(const a of [k,(k+1)%8]){
          const [py,pz]=profile[a];
          p.push(side*x,y+py*h,pz*w);
          const f=.97+.036*Math.sin(i*2+k);
          col.push(...C(c).multiplyScalar(f*tints[k]*(py<-.7?.9:1)).toArray());
        }
        const v=base+i*2;
        if(i)join(ix,v-2,v-1,v+1,v,side<0);
      });
    }
    // Ground end of the chisel or point.
    const [x,y,h,w,c]=rows.at(-1),cap=p.length/3;
    for(const [dy,dz] of profile){
      p.push(x*side,y+h*dy,w*dz);col.push(...C(c).toArray());
    }
    for(let i=1;i<7;i++)side>0?ix.push(cap,cap+i,cap+i+1):ix.push(cap,cap+i+1,cap+i);
    make(m,p,ix,col);
  }
  const point=[
    [.028,.802,.037,.026,0x374355],[.052,.802,.034,.024,0x515d6a],
    [.077,.801,.029,.021,0x586672],[.124,.796,.026,.018,0x525f6e],
    [.19,.782,.022,.015,0x526171],[.25,.761,.017,.0125,0x4c5c6c],
    [.30,.738,.013,.009,0x657580],[.328,.723,.009,.007,0x818b91]
  ];
  const adze=[
    [.028,.802,.037,.026,0x374355],[.054,.802,.034,.024,0x515d6a],
    [.081,.801,.028,.022,0x5e6875],[.139,.794,.024,.020,0x566675],
    [.19,.782,.022,.022,0x566576],[.228,.767,.019,.026,0x485969],
    [.259,.75,.017,.032,0x525e6f],[.279,.737,.015,.036,0x606c78]
  ];
  blade(-1,point,iron);
  blade(-1,[point.at(-1),[.344,.714,.006,.005,0xadb2ae],[.371,.696,.001,.0011,0xd8d6c7]],bright);
  blade(1,adze,iron);
  blade(1,[adze.at(-1),[.282,.735,.014,.0368,0x9aa6a7],[.299,.722,.006,.04,0xc1c6c0],[.308,.715,.0016,.041,0xd8d6c8]],bright);
  // Fine dressing marks where the face has been reground.
  for(const [s,sections] of [[1,adze],[-1,point]]){
    const a=sections.at(-2),b=sections.at(-1);
    for(const side of [-1,1]){
      const xyz=[],tri=[],tint=[];
      for(const [t,length,depth] of [[.92,.60,.27],[.78,.50,.29],[.69,.24,.36],[.47,.41,.35],[.21,.28,.27]]){
        const v=xyz.length/3;
        for(const [k,u] of [[t,depth],[t-.057,depth-.05],[t-.16,depth-length]]){
          const [x,y,h,w]=a.slice(0,4).map((value,i)=>value+(b[i]-value)*k);
          xyz.push(s*x,y+u*h,side*(w+.00014));
          tint.push(...C(u===depth?0xa0a5a3:0x6d7984).toArray());
        }
        side*s>0?tri.push(v,v+1,v+2):tri.push(v,v+2,v+1);
      }
      make(iron,xyz,tri,tint);
    }
  }

  // Raised reinforced boss and the split, wedged top of the haft.
  ring(socket,0,.801,0,.055,.037,.092,.006,20);
  for(const y of [.759,.843])ring(ironGray,0,y,0,.052,.036,.006,.0012,20);
  ring(inset,0,.847,0,.037,.0265,.004,.0007);
  ring(butt,0,.849,0,.0325,.021,.007,.0013);
  ring(hide,0,.8525,0,.029,.003,.002,.0005,10);
  ring(ironGray,0,.853,0,.014,.002,.002,.0003,10).rotation.y=1.18;
  for(const s of [-1,1]){
    stud(0,.802,.0364*s,.014,.002,socket,8);
    stud(0,.802,.0375*s,.010,.002,inset,8);
    stud(0,.802,.039*s,.0068,.003,brass,8);
    for(const v of [-1,1])stud(.022*v,.801,.034*s,.002,.001,inset,8);
  }
  // Oval section varies along the grain, swelling again at the heel of the grip.
  const shape=[
    [0,.021,.016,.011],[.004,.024,.018,.011],[.016,.025,.019,.011],[.031,.022,.017,.010],
    [.058,.019,.016,.008],[.142,.0185,.0155,.003],[.236,.019,.016,.001],[.323,.020,.0165,0],
    [.52,.021,.0167,-.004],[.615,.022,.017,-.003],[.695,.025,.019,0],
    [.74,.030,.021,0],[.768,.032,.022,0]
  ];
  function shaft(y){
    for(let j=1;j<shape.length;j++){
      const a=shape[j-1],b=shape[j];
      if(y<=b[0]){
        const t=(y-a[0])/(b[0]-a[0]);
        return [1,2,3].map(k=>a[k]+(b[k]-a[k])*t);
      }
    }
    return shape.at(-1).slice(1);
  }
  const p=[],ix=[],col=[],segs=76;
  const sections=[...shape.map(q=>q[0]),...Array.from({length:34},(_,i)=>.245+.0128*i)].sort((a,b)=>a-b);
  sections.forEach((y,i)=>{
    const [rx,rz,x]=shaft(y);
    for(let j=0;j<segs;j++){
      const a=tau*j/segs, swirl=.06*Math.sin(y*17+.7*Math.sin(a*5))+.035*Math.cos(y*32+Math.sin(a));
      const b=a+swirl,ray=Math.sin(11*a+.3*Math.sin(y*20)), fleck=Math.cos(29*a+.15*y);
      p.push(x+rx*Math.sin(b),y,rz*Math.cos(b));
      const c=C(0xbd743e).lerp(C(0xe8ac66),.5+.38*ray+.12*fleck);
      col.push(...c.multiplyScalar((j%7===0?.80:1)*(.87+.13*Math.sin(8*y-1.75))).toArray());
      const v=i*segs+j,w=i*segs+(j+1)%segs;
      if(i)join(ix,v-segs,w-segs,w,v,false);
    }
  });
  make(oak,p,ix,col);
  ring(butt,.011,.001,0,.0215,.016,.002,.0005);

  // Continuous skived leather grip with proud, rounded edges on the spiral.
  function winding(lo,hi,turns,m){
    const pts=[],idx=[],N=turns*24;
    const path=[[-.50,.0015],[-.43,.0033],[-.28,.0037],[.29,.0037],[.44,.0033],[.50,.0015]];
    for(let j=0;j<=N;j++){
      for(let k=0;k<path.length;k++){
        const [f,extra]=path[k],a=tau*turns*j/N;
        const y=lo+(hi-lo)*(j/N+f/turns),[rx,rz,x]=shaft(y);
        pts.push(x+(rx+extra)*Math.sin(a),y,(rz+extra)*Math.cos(a));
        const v=pts.length/3-1;
        if(j&&k)join(idx,v-7,v-1,v,v-6,false);
      }
    }
    make(m,pts,idx);
  }
  winding(.059,.248,11,hide);
  winding(.661,.719,5,red);
  function band(m,y,h,w=.004){
    const [rx,rz,x]=shaft(y);
    ring(m,x,y,0,rx+w,rz+w,h,Math.min(.0016,h*.32),24);
  }
  for(const [a,b] of [[.048,.258],[.654,.727]]){
    band(dark,a+.009,.024,.0024);band(dark,b-.009,.024,.0024);
    band(dark,a,.019,.0042);band(dark,b,.019,.0042);
    for(const h of [a,b]){
      for(let k=-1;k<=1;k++)band(cord,h+.003*k,.0028,.0047);
    }
  }
  band(rust,.739,.023,.005);band(brass,.749,.005,.0055);band(brass,.729,.005,.0053);
  band(rust,.282,.017,.0017);band(rust,.299,.006,.0017);
  band(brass,.032,.006,.002);
  for(const s of [-1,1]){
    stud(.011,.018,.018*s,.007,.004,brass,16);
    stud(.011,.018,.0203*s,.004,.001,inset,16);
  }

  // Flattened leather wrist loop exits through a brass-lined hole in the heel.
  const curve=new THREE.CatmullRomCurve3([
    [.011,.018,.020],[.056,.031,.037],[.084,.086,.044],[.099,.15,.036],
    [.083,.174,.016],[.061,.158,-.002],[.045,.09,-.022],[.039,.037,-.032],[.011,.018,-.020]
  ].map(v=>new THREE.Vector3(...v)));
  add(new THREE.TubeGeometry(curve,46,.0032,7,false),red);
  const center=new THREE.Box3().setFromObject(root,true).getCenter(new THREE.Vector3());
  for(const obj of root.children){obj.position.x-=center.x;obj.position.z-=center.z;}
  return root;
}

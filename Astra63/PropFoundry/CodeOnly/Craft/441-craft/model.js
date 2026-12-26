import * as THREE from 'three';

// 목수의 작업대. A 1.96 x 0.77 m bench with a 0.90 m working surface.
// The origin is on the floor under the top, and the front vise faces +Z.
export const view = [.61,.543,1];

export function createProp() {
  const bench=new THREE.Group();
  bench.name='목수의 작업대';
  let seed=441;
  const random=(a,b)=>a+(b-a)*((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const {PI,sin,cos,abs}=Math, tau=PI*2;
  // Sawed grain flowing around knots, and a second cut across the growth rings.
  function timber(end) {
    const n=end?128:256, pixels=new Uint8Array(n*n*4);
    for(let i=0;i<n*n;i++){
      const x=(i%n)/n,y=Math.floor(i/n)/n;
      const bend=y+.019*sin(tau*(x+2*y))+.006*sin(tau*(x*3+y*5));
      const dx=(x-.427)*3.94,dy=(y-.66)*8.72;
      const spot=Math.exp(-dx*dx-dy*dy);
      const radial=Math.hypot(x-.27,y-.18);
      const ring=end ? 11*radial+.114*sin(x*12+y*7) :
        13*bend+.93*dy*spot+.093*sin(tau*7*y);
      const dark=(.5+.5*sin(tau*ring))**6;
      const growth=(.5+.5*cos(tau*(ring*2.98+.128*cos(tau*x*2))))**4;
      const pore=end?0:.3*spot*(.5+.5*sin(36*Math.hypot(dx,dy)))+Math.pow(spot,31)*.9;
      const tint=234-34*dark-14*growth-84*pore+9*sin(tau*2*bend)+random(-4.5,4.5);
      pixels[4*i]=Math.min(255,tint+4);
      pixels[4*i+1]=Math.min(255,tint);
      pixels[4*i+2]=Math.min(255,tint-6);
      pixels[4*i+3]=255;
    }
    const map=new THREE.DataTexture(pixels,n,n,THREE.RGBAFormat);
    map.name=end?'Cut growth rings':'Flowing oak grain';
    map.colorSpace=THREE.SRGBColorSpace;
    map.wrapS=map.wrapT=THREE.RepeatWrapping;
    map.generateMipmaps=true;
    map.minFilter=THREE.LinearMipmapLinearFilter;
    map.magFilter=THREE.LinearFilter;
    map.needsUpdate=true;
    return map;
  }
  const parts=[];
  function part(name,roughness,metalness=0,map=null,side=THREE.FrontSide) {
    const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness,metalness,map,side});
    mat.name=name;
    const obj={mat,pos:[],c:[],uv:[]};
    parts.push(obj);
    return obj;
  }
  const wood=part('Rubbed oak and maple boards',.69,0,timber(false));
  const end=part('Riven end grain',.82,0,timber(true));
  const iron=part('Hand forged blued iron and steel',.39,.64);
  const copper=part('Turned brass fittings',.35,.63);
  const lacquer=part('Oiled cherry handles',.46);
  const dark=part('Recesses and tool marks',.94);
  const shaving=part('Thin curls of planed maple',.7,0,null,THREE.DoubleSide);
  const palette=new Map();
  const tint=c=>{
    if(!palette.has(c))palette.set(c,new THREE.Color(c));
    return palette.get(c);
  };
  let frame=new THREE.Matrix4(),offset=0;
  function place(x,y,z,rx,ry,rz,fn) {
    const current=frame;
    frame=frame.clone().multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz)).setPosition(x,y,z));
    fn();
    frame=current;
  }
  function tri(m,color,a,b,c) {
    const normal=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2])
      .cross(new THREE.Vector3(c[0]-a[0],c[1]-a[1],c[2]-a[2]));
    if(normal.lengthSq()<1e-20)return;
    normal.normalize();
    const col=tint(color), axis=abs(normal.y)>.69?2:1;
    for(const v of [a,b,c]) {
      const p=new THREE.Vector3(v[0],v[1],v[2]).applyMatrix4(frame);
      m.pos.push(p.x,p.y,p.z);
      const k=v[3]??1;
      m.c.push(col.r*k,col.g*k,col.b*k);
      if(m===end) m.uv.push(.553+v[2]*1.98,.52+v[1]*1.98);
      else m.uv.push(v[0]*.688+offset,v[axis]*1.368+offset*.959);
    }
  }
  function quad(m,col,a,b,c,d) {
    tri(m,col,a,b,c);tri(m,col,c,d,a);
  }
  function join(m,col,lo,hi) {
    for(let i=0;i<lo.length;i++){
      const j=(i+1)%lo.length;
      quad(m,col,lo[i],lo[j],hi[j],hi[i]);
    }
  }
  function cap(m,col,row,mid,bottom) {
    for(let i=0;i<row.length;i++) {
      const j=(i+1)%row.length;
      tri(m,col,mid,row[bottom?j:i],row[bottom?i:j]);
    }
  }
  // Solid timber. All long chamfers follow the grain. The two ends have an
  // independent cross-cut pattern and small bevels which catch the light.
  function beam(m,col,x,y,z,w,h,d,r,axis='x',openTop=false) {
    if(axis==='z') {
      place(x,y,z,0,PI/2,0,()=>beam(m,col,0,0,0,d,h,w,r));
      return;
    }
    if(axis==='y') {
      place(x,y,z,0,0,PI/2,()=>beam(m,col,0,0,0,h,w,d,r));
      return;
    }
    place(x,y,z,0,0,0,()=>{
      offset=random(0,1);
      const a=h/2,b=d/2;
      const ring=(u,i,k)=>[[u,a-i,b-r-i*.46,k*1.05],[u,a-r-i*.46,b-i,k*1.03],
        [u,-a+r+i*.46,b-i,k*.89],[u,-a+i,b-r-i*.46,k*.72],
        [u,-a+i,-b+r+i*.46,k*.72],[u,-a+r+i*.46,-b+i,k*.88],
        [u,a-r-i*.46,-b+i,k],[u,a-i,-b+r+i*.46,k*1.05]];
      const left=ring(-w/2,r,.96),p=ring(r-w/2,0,1.07),q=ring(w/2-r,0,1.07),right=ring(w/2,r,.96);
      const ends=m===wood?end:m;
      cap(ends,col,left,[-w/2,0,0,.83],true);
      join(m,col,left,p);
      for(let i=0;i<(openTop?7:8);i++) {
        const j=(i+1)%8;
        quad(m,col,p[i],p[j],q[j],q[i]);
      }
      join(m,col,q,right);
      cap(ends,col,right,[w/2,0,0,.86],false);
    });
  }
  function turned(m,col,x,y,z,profile,sides=16,axis='y') {
    place(x,y,z,axis==='z'?PI/2:0,0,axis==='x'?-PI/2:0,()=>{
      let last;
      for(const [v,r,k=1] of profile) {
        const row=Array.from({length:sides},(_,i)=>[sin(tau*i/sides)*r,v,cos(tau*i/sides)*r,k]);
        if(last)join(m,col,last,row);
        else cap(m,col,row,[0,v,0,k],true);
        last=row;
      }
      cap(m,col,last,[0,profile.at(-1)[0],0,profile.at(-1)[2]??1],false);
    });
  }
  const steel=0x526270, black=0x313d44, bright=0xb3c0c4, gold=0xe7ac4d;
  const applewood=0x9d4f2c, oak=0xaf6d3b, maple=0xe3a05b, ash=0xeab56a, walnut=0x804323;
  function bolt(x,y,z,r,axis='z',m=iron,c=black) {
    turned(m,c,x,y,z,[[-.004,r],[.001,r*1.17,.83],[.004,r*1.09,1.14],[.005,r*.72]],12,axis);
    turned(m,c,x,y,z,[[.004,r*.64],[.009,r*.68,1.19],[.012,r*.59,1.1]],6,axis);
  }
  function plug(x,y,z,r,axis='z') {
    turned(end,walnut,x,y,z,[[-.005,r],[.001,r,.69],[.0025,r*.94,1.03]],10,axis);
  }

  // Trestles, shouldered tenons, pin joints and an open lower shelf.
  for(const s of [-1,1]){
    const x=s*.685;
    beam(wood,0x874827,x,.051,0,.197,.102,.741,.016,'z');
    beam(wood,oak,x,.721,0,.179,.115,.73,.013,'z');
    beam(wood,0x99562c,x,.249,0,.105,.129,.727,.008,'z');
    for(const t of [-1,1]) {
      const z=t*.265;
      beam(wood,s<0?0x9a5c36:oak,x,.402,z,.145,.696,.15,.012,'y');
      beam(iron,steel,x,.133,z,.153,.05,.158,.003,'y');
      place(x,.133,z+t*.078,0,t===1?0:PI,0,()=>bolt(0,0,0,.013));
      place(x+s*.077,.133,z,0,s*PI/2,0,()=>bolt(0,0,0,.013));
      place(x,.5,z+t*.075,0,t===1?0:PI,0,()=>{
        plug(-.028,.115,0,.013);
        plug(.028,.115,0,.013);
        plug(0,-.231,0,.012);
      });
      place(x,.249,t*.363,0,t===1?0:PI,0,()=>plug(0,0,0,.017));
      const side=s*PI/2;
      place(x+s*.072,.232,z,0,side,0,()=>{
        beam(wood,walnut,0,0,.013,.073,.102,.044,.005,'z');
        beam(wood,0xc98a48,0,0,.038,.021,.098,.012,.002,'y');
      });
    }
    beam(wood,oak,0,.237,s*.266,1.5,.132,.095,.009);
    beam(wood,walnut,0,.707,s*.277,1.374,.13,.094,.009);
  }
  for(let i=0;i<4;i++)beam(wood,i%2===1?oak:0xc68549,0,.321,(i-1.5)*.147,1.223,.038,.144,.004);
  // A few short boards waiting to be planed.
  place(.173,.34,-.015,0,.043,0,()=>{
    beam(wood,0xd0914e,0,.026,.106,.748,.052,.193,.004);
    beam(wood,0xc98e4e,-.06,.026,-.079,.718,.052,.153,.004);
    beam(wood,0xe9b460,-.038,.074,.047,.636,.043,.138,.004);
    beam(wood,0xc7793b,.053,.115,.035,.562,.044,.108,.005);
  });

  // Thick end-capped maple slab, with a row of deeply bored dog holes.
  for(let i=0;i<4;i++){
    const col=[0xc88346,0xe6a961,0xd6914a,0xe1a05b][i];
    const z=(i-1.5)*.193;
    if(i>0)beam(dark,0x713719,0,.844,z-.0965,1.715,.098,.008,.002);
    beam(wood,col,0,.839,z,1.732,.122,.191,.007,'x',i===3);
    if(i!==3)continue;
    place(0,.9,z,0,0,0,()=>{
      const n=10, half=.859;
      for(let j=0;j<n;j++){
        const x=-half+half*(2*j+1)/n;
        const outline=[],edge=[],lip=[],bottom=[];
        for(let k=0;k<16;k++){
          const a=tau*k/16,u=sin(a),v=cos(a),scale=1/Math.max(abs(u),abs(v));
          outline.push([x+u*scale*half/n,0,.0885*v*scale,1.093]);
          edge.push([x+u*.022,0,v*.022,1.084]);
          lip.push([x+u*.018,-.004,v*.018,.53]);
          bottom.push([x+u*.018,-.067,v*.018,.055]);
        }
        join(wood,col,outline,edge);
        join(wood,col,edge,lip);
        join(wood,col,lip,bottom);
        cap(dark,0x2d1c17,bottom,[x,-.067,0,.52],false);
      }
    });
  }
  for(const s of [-1,1]){
    const x=.924*s;
    beam(wood,0xc57c3e,x,.837,0,.112,.126,.773,.01,'z');
    for(const z of [-.288,0,.288]) plug(x,.899,z,.012,'y');
    for(const t of [-1,1])place(x,.837,t*.386,0,t===1?0:PI,0,()=>bolt(0,0,0,.013));
    place(s*.979,.837,0,0,s*PI/2,0,()=>{
      for(const xx of [-.216,.216]) bolt(xx,0,0,.02);
      beam(iron,steel,0,0,.001,.149,.087,.015,.006);
      for(const xx of [-.049,.049])bolt(xx,0,.008,.012,'z',copper,gold);
    });
  }

  // Face vise with twin guide rods, a threaded screw and a sliding tommy bar.
  place(-.498,.733,.386,0,0,0,()=>{
    beam(iron,black,0,-.033,-.042,.334,.133,.086,.008);
    for(const x of [-.139,.139]){
      turned(iron,steel,x,0,0,[[-.044,.021],[.152,.021]],12,'z');
    }
    turned(iron,steel,0,0,0,[[-.08,.03],[.183,.03]],16,'z');
    for(let j=0;j<5;j++){
      turned(iron,bright,0,0,j*.012,[[0,.031],[.005,.038],[.009,.03]],16,'z');
    }
    beam(wood,0xb56a31,0,.017,.108,.432,.268,.096,.014);
    beam(wood,0xebad64,0,.115,.059,.42,.079,.021,.005);
    for(const x of [-.168,.168]){
      bolt(x,.009,.155,.019);
      plug(x,.105,.156,.013);
    }
    turned(iron,black,0,0,0,[[.148,.082],[.159,.086,.75],[.167,.082],[.174,.065],[.185,.06]],20,'z');
    turned(copper,gold,0,0,0,[[.171,.065],[.177,.069],[.182,.066]],20,'z');
    turned(wood,applewood,0,0,0,[[.179,.047],[.192,.056],[.26,.06],[.275,.057],[.284,.042]],12,'z');
    turned(iron,steel,0,0,0,[[.264,.058],[.275,.061],[.29,.052],[.298,.036]],16,'z');
    bolt(0,0,.297,.022,'z',copper,gold);
    place(0,0,.225,0,0,-.45,()=>{
      turned(lacquer,0xc0783c,0,-.03,0,[[-.247,.014],[-.239,.023],[-.227,.028],
        [-.21,.025],[-.203,.017],[.201,.017],[.206,.024],[.22,.029],[.235,.026],[.244,.017]],12);
      for(const s of [-1,1])turned(copper,gold,0,-.03+s*.204,0,[[-.006,.021],[0,.023],[.007,.021]],12);
    });
  });

  // Long-handled joiner's mallet laid on the bench.
  place(-.437,.961,-.063,0,-.36,.102,()=>{
    beam(wood,0xf0b764,0,0,0,.111,.11,.223,.009,'z');
    beam(wood,0x924422,-.158,0,0,.45,.044,.04,.007);
    beam(wood,0x6d4123,.062,.001,0,.006,.034,.012,.0015);
    for(const s of [-1,1]){
      beam(wood,0xcc853d,0,0,s*.097,.113,.112,.011,.002,'z');
    }
  });

  // Open-sided smoothing plane: body, angled cutter, brass adjuster and tote.
  place(.341,.9,.012,0,-.238,0,()=>{
    frame.scale(new THREE.Vector3(1.07,1.07,1.07));
    beam(iron,bright,0,.008,0,.414,.016,.112,.0035);
    beam(iron,black,0,.022,0,.409,.022,.111,.005);
    beam(wood,0x8e4828,0,.036,0,.364,.023,.096,.004);
    for(const s of [-1,1]){
      beam(iron,steel,.014,.039,s*.052,.331,.036,.009,.003);
      beam(iron,steel,.015,.065,s*.052,.126,.046,.009,.003);
      place(.03,.059,s*.057,0,s>0?0:PI,0,()=>bolt(0,0,0,.009,'z',copper,gold));
    }
    turned(lacquer,0x7c3022,-.139,0,0,[[.043,.031],[.055,.036],[.062,.026],[.077,.022],
      [.096,.032],[.113,.038],[.129,.033],[.137,.021],[.14,.01]],14);
    turned(copper,gold,-.139,0,0,[[.053,.034],[.058,.034],[.062,.027]],14);
    turned(copper,gold,-.139,.14,0,[[0,.009],[.003,.008]],10);
    place(.009,.084,0,0,0,-.635,()=>{
      beam(iron,bright,0,.008,0,.018,.154,.079,.002,'y');
      beam(iron,steel,-.015,.022,0,.017,.106,.07,.003,'y');
      beam(copper,0xcc8b3e,-.029,.023,0,.012,.073,.053,.003,'y');
      turned(copper,gold,-.032,.021,0,[[-.021,.014],[-.012,.019],[0,.017]],12,'x');
    });
    turned(copper,gold,.037,.099,0,[[0,.007],[.025,.007],[.027,.016],[.039,.016],[.042,.013]],14,'x');
    beam(lacquer,0x682819,.132,.055,0,.101,.021,.049,.006);
    const handle=[[.152,.054,.031],[.14,.071,.033],[.124,.095,.025],[.119,.128,.021],
      [.129,.161,.023],[.153,.176,.025],[.174,.183,.015],[.179,.192,.005]];
    let prev;
    for(let i=0;i<handle.length;i++) {
      const [x,y,r]=handle[i],before=handle[Math.max(0,i-1)],next=handle[Math.min(i+1,handle.length-1)];
      const a=Math.atan2(next[0]-before[0],next[1]-before[1]);
      const row=Array.from({length:12},(_,k)=>[x+cos(a)*sin(tau*k/12)*r,y-sin(a)*sin(tau*k/12)*r,cos(tau*k/12)*r*.81,.78+.36*i/7]);
      if(prev)join(lacquer,applewood,prev,row);
      else cap(lacquer,applewood,row,[x,y,0],true);
      prev=row;
    }
    cap(lacquer,applewood,prev,[.181,.196,0],false);
  });
  // Fresh curls catch the light in front of the plane.
  for(const [x,z,r,w,angle] of [[-.076,.13,.026,.039,-.3],[.042,.099,.017,.031,.38],
    [-.017,.01,.022,.026,1.2],[-.15,.054,.013,.019,-.63]]){
    place(x,.901+r,z,0,angle,0,()=>{
      let prev;
      for(let i=0;i<=30;i++){
        const t=i/30, b=3.85*PI*t, d=r*(1-.81*t);
        const y=-d*cos(b),xx=d*sin(b),zz=w*(t-.5)*.87;
        const row=[[xx,y,zz-w/2,1-.48*t],[xx,y,zz+w/2,1.3-.55*t]];
        if(prev)quad(shaving,0xf5c778,prev[0],prev[1],row[1],row[0]);
        prev=row;
      }
    });
  }
  // Narrow knife scores and a scattering of freshly cut chips.
  for(const [x,z] of [[-.27,.109],[.54,.131],[.67,-.11],[-.744,.018],[.027,-.18]]){
    for(let i=0;i<4;i++){
      const a=random(-.74,.74),l=random(.014,.069),w=random(.001,.0031);
      const xx=x+random(-.03,.03),zz=z+random(-.04,.04);
      tri(dark,i===1?0xf5bb76:0xb46d34,[xx-w,.9006,zz],[xx+a*l,.9006,zz+l],[xx+w,.9006,zz]);
    }
  }
  for(let i=0;i<10;i++) {
    const p=random(-.19,.036),z=random(-.042,.176),w=random(.009,.019);
    tri(shaving,i%2===0?maple:ash,[p,.901,z],[p+w,.904,z+random(-.018,.018)],[p+w,.901,z+.011]);
  }
  for(const obj of parts){
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(obj.pos,3));
    geometry.setAttribute('color',new THREE.Float32BufferAttribute(obj.c,3));
    geometry.setAttribute('uv',new THREE.Float32BufferAttribute(obj.uv,2));
    geometry.computeVertexNormals();
    const mesh=new THREE.Mesh(geometry,obj.mat);
    mesh.name=obj.mat.name;
    mesh.castShadow=mesh.receiveShadow=true;
    bench.add(mesh);
  }
  return bench;
}

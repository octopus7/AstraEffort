import * as THREE from 'three';

export const view=[.53,.414,1];

export function createProp(){
  // Build in facade-local coordinates, baking the transforms into one mesh per finish.
  const root = new THREE.Group(), buckets = new Map(), pi = Math.PI;
  let base = new THREE.Matrix4();
  const vec = (x,y,z) => new THREE.Vector3(x,y,z);
  function place(x,y,z,a,fn) {
    const saved = base;
    base = saved.clone().multiply(new THREE.Matrix4().makeRotationY(a).setPosition(x,y,z));
    fn(); base = saved;
  }
  function mat(name, color, roughness=.76, metalness=0) {
    return new THREE.MeshStandardMaterial({ name, color, roughness, metalness });
  }
  function add(g,m,x=0,y=0,z=0) {
    if(!buckets.has(m)) buckets.set(m,{p:[],n:[],u:[]});
    const {p,n,u} = buckets.get(m), a = g.attributes;
    g.translate(x,y,z).applyMatrix4(base);
    const project = m.userData.meters;
    for(let i=0; i<(g.index?.count ?? a.position.count); i++) {
      const j = g.index ? g.index.getX(i) : i;
      const X=a.position.getX(j), Y=a.position.getY(j), Z=a.position.getZ(j);
      const nx=a.normal.getX(j), ny=a.normal.getY(j), nz=a.normal.getZ(j);
      p.push(X,Y,Z); n.push(nx,ny,nz);
      if (project) {
        const side = Math.abs(nx)>Math.abs(nz);
        u.push((side ? Z : X)/project[0],(Math.abs(ny)>.94 ? (side?X:Z) : Y)/project[1]);
      } else u.push(a.uv?.getX(j)??0,a.uv?.getY(j)??0);
    }
    g.dispose();
  }
  function finish() {
    for(const [m,{p,n,u}] of buckets) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
      g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));
      g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));
      const mesh = new THREE.Mesh(g,m); mesh.name = m.name;
      root.add(mesh);
    }
    return root;
  }
  function box(m,x,y,z,w,h,d) {
    add(new THREE.BoxGeometry(w,h,d),m,x,y,z);
  }

  function hip(m,x,z,rings) {
    const rows = rings.map(([y,w,d])=>[[-w/2,y,d/2],[w/2,y,d/2],[w/2,y,-d/2],[-w/2,y,-d/2]]);
    const p=[];
    const quad=(a,b,c,d)=>p.push(...a,...b,...c,...a,...c,...d);
    quad(...rows[0].slice().reverse());
    for(let k=1;k<rows.length;k++) {
      const a=rows[k-1],b=rows[k];
      for(let i=0;i<4;i++) { const j=(i+1)%4; quad(a[i],a[j],b[j],b[i]); }
    }
    quad(...rows.at(-1));
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();
    add(g,m,x,0,z);
  }
  root.name = 'Four flues in a single terracotta stack';

  let seed=45922631;
  const rand=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  // Kiln mottling, soot blooms and the fine horizontal ridges of thrown clay.
  function surface(pot) {
    if(typeof document==='undefined')return null;
    const c=document.createElement('canvas'); c.width=512;c.height=512;
    const ctx=c.getContext('2d'),image=ctx.createImageData(512,512);
    const make=n=>{
      const grid=Float32Array.from({length:n*n},()=>rand()-.5);
      return (x,y)=>{
        const u=x*n,v=y*n;
        const i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j;
        const read=(dx,dy)=>grid[(i+dx)%n+((j+dy)%n)*n];
        return (read(0,0)*(1-a)+read(1,0)*a)*(1-b)+(read(0,1)*(1-a)+read(1,1)*a)*b;
      };
    };
    const low=make(6),stain=make(16),granules=make(64),flecks=make(192);
    for(let y=0;y<512;y++){
      const line=(rand()-.5)*(pot?7:3);
      for(let x=0;x<512;x++){
        const u=x/512,v=y/512,p=(x+y*512)*4;
        let val=231+low(u,v)*26+stain(u,v)*19+granules(u,v)*14+flecks(u,v)*22+line+(rand()-.5)*26;
        let smoke=0;
        if(pot) {
          const tail=low(u,v*.38)*.122+stain(u,v*.14)*.165+granules(u,v*.18)*.061;
          smoke=Math.pow(Math.max(0,1-v*5.47+tail*3.33),2)*67+Math.pow(v,7)*23;
          val-=smoke;
        }else{
          if(rand()<.016) val-=rand()*51;
        }
        image.data[p]=val;image.data[p+1]=val+smoke*.23;image.data[p+2]=val+smoke*.38;
        image.data[p+3]=255;
      }
    }
    ctx.putImageData(image,0,0);
    const t=new THREE.CanvasTexture(c);t.wrapS=THREE.RepeatWrapping;
    t.wrapT=pot?THREE.ClampToEdgeWrapping:THREE.RepeatWrapping;
    t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;
  }
  const glaze=surface(true),grain=surface(false);
  function clay(name,color,r=.68) {
    const m=mat(name,color,r);m.map=glaze;return m;
  }
  function masonry(name,color) {
    const m=mat(name,color,.91);m.map=grain;m.userData.meters=[.799,.688];return m;
  }
  const field=[masonry('Russet stock brick',0xa85438),masonry('Sienna stock brick',0xbb6844),
    masonry('Dappled red headers',0x9a4937),masonry('Buff stock brick',0xc4744e),
    masonry('Oxide stretchers',0xaf563b),masonry('Burnt umber headers',0x8f4938)],
    grout=masonry('Lime mortar',0xb7aa97), coping=masonry('Warm stone coping',0xd6bf9c),
    skirt=masonry('Weathered lime flaunching',0xb9aa92), band=masonry('Staffordshire blue brick',0x524f54),
    course=masonry('Dark pressed brick',0x79382c), shadow=masonry('Soot-black interior',0x34292a),
    soot=clay('Smoke-darkened clay',0x693427), buff=clay('Sandy orange fireclay',0xdd7850),
    red=clay('Deep red terracotta',0xbb5432),orange=clay('Burnished ochre clay',0xd2693d),
    rim=clay('Slip-glazed terracotta rims',0xe58554,.49), ox=clay('Iron oxide slip',0x9b432d,.52),
    lead=mat('Oxidised lead flashing',0x546772,.57,.46),bend=mat('Folded lead seams',0x738086,.49,.53);

  // The brick chamfers run around all twelve edges. Tops and bottoms land
  // on a rectangular bed while the exposed faces meet at clipped corners.
  function brick(m,x,y,z,w,h,d,b){
    const a=w*.5,c=d*.5,t=h*.5;
    const rect=Y=>[[-a+b,Y,c-b],[a-b,Y,c-b],[a-b,Y,-c+b],[-a+b,Y,-c+b]];
    const oct=Y=>[[-a+b,Y,c],[a-b,Y,c],[a,Y,c-b],[a,Y,-c+b],[a-b,Y,-c],[-a+b,Y,-c],[-a,Y,-c+b],[-a,Y,c-b]];
    const p=[],quad=(l,r,R,L)=>p.push(...l,...r,...R,...l,...R,...L);
    const a0=rect(-t),a1=oct(-t+b),a2=oct(t-b),a3=rect(t);
    quad(...a0.slice().reverse());quad(...a3);
    for(let j=0;j<4;j++){
      const k=(j+1)%4,i=j*2;
      quad(a0[j],a0[k],a1[i+1],a1[i]);
      p.push(...a0[k],...a1[2*k],...a1[i+1]);
      quad(a2[i],a2[i+1],a3[k],a3[j]);
      p.push(...a2[i+1],...a2[2*k],...a3[k]);
    }
    for(let i=0;i<8;i++) {const j=(i+1)%8;quad(a1[i],a1[j],a2[j],a2[i]);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.computeVertexNormals();add(g,m,x,y,z);
  }
  function bond(row,y,w,d,alternate,override=null){
    const pitch=w/10, h=.081;
    box(grout,0,y,0,w-.016,h+.0001,d-.016);
    function stock() {
      const i=rand();return override||(i<.24?field[0]:i<.47?field[1]:i<.60?field[2]:i<.67?field[3]:i<.94?field[4]:field[5]);
    }
    // Bonded corners. The long side starts with a half bat on alternate courses.
    for(let s of [-1,1]){
      const inset=d/6;
      for(let k=0;k<(alternate?11:10);k++){
        const short=alternate&&(k===0||k===10),step=short?.5:1;
        const x=alternate?(k===0?.25:k===10?9.75:k):k+.5;
        brick(stock(),-w/2+x*pitch,y,s*(d*.5-inset+(rand()-.5)*.005),
          pitch*step-.009,h-.009,d/3-.006,.004);
      }
      brick(stock(),s*(w*.5-pitch*.25),y,0,pitch*.5-.009,h-.009,d/3-.011,.004);
    }
  }
  hip(lead,0,0,[[0,2.38,.819],[.025,2.38,.819],[.083,2.205,.697],[.205,2.205,.697]]);
  hip(bend,0,0,[[.158,2.217,.704],[.191,2.217,.704],[.218,2.163,.673]]);
  for(let s of [-1,1]){
    for(let x of [-.731,-.012,.71]) {
      box(bend,x,.12,s*.353,.023,.117,.019);
      const f=new THREE.BoxGeometry(.025,.011,.097).rotateX(s*.729);
      add(f,bend,x,.053,s*.381);
    }
  }
  for(let i=0;i<11;i++){
    const w=[2.16,2.16,2.16,2.16,2.16,2.16,2.227,2.16,2.16,2.247,2.331][i];
    bond(i,.2425+.081*i,w,.649+(w-2.16)*.84,i%2===0,i===6?course:i===9?band:null);
  }
  brick(band,0,1.119,0,2.359,.059,.826,.006);
  brick(coping,0,1.208,0,2.436,.13,.878,.012);
  hip(skirt,0,0,[[1.265,2.328,.765],[1.286,2.328,.765],[1.341,2.201,.637]]);
  const level=1.316;

  // A radial section can carry a different profile at every angle. Every
  // pot has a true throat, and independent clay, rim and flue surfaces.
  function pot(x,H,build) {
    place(x,level,0,0,()=>{
      function wheel(m,path,n=28,angle=0,sweep=pi*2,flat=false) {
        const p=[],uv=[],ix=[];
        let L=0;
        for(let i=0;i<=n;i++) {
          const a=angle+sweep*i/n;
          const section=typeof path==='function'?path(a):path;L=section.length;
          for(let j=0;j<L;j++){
            let [r,y]=section[j];
            p.push(Math.sin(a)*r,y,Math.cos(a)*r);uv.push(i/n,y/H);
            if(i<n&&j<L-1){
              const v=i*L+j;ix.push(v,v+L,v+1,v+L,v+L+1,v+1);
            }
          }
        }
        let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
        g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);
        if(flat)g=g.toNonIndexed();
        g.computeVertexNormals();
        if(!flat&&sweep===pi*2){
          const normal=g.attributes.normal;
          for(let j=0;j<L;j++){
            const v=vec(0,0,0).fromBufferAttribute(normal,j).add(vec(0,0,0).fromBufferAttribute(normal,L*n+j)).normalize();
            for(let k of [j,L*n+j])normal.setXYZ(k,v.x,v.y,v.z);
          }
        }
        add(g,m);
      }
      function throat(r,h,n=28,f=false){
        const angle=f?pi/n:0;
        wheel(soot,[[r,h],[r-.002,h-.048],[r-.006,h-.136]],n,angle,2*pi,f);
        wheel(shadow,[[r-.006,h-.136],[r-.014,.107]],n,angle,2*pi,f);
        add(new THREE.CylinderGeometry(r-.009,r-.009,.016,n),shadow,0,.107,0);
      }
      function foot(m){
        wheel(skirt,[[.261,.009],[.255,.036],[.224,.073],[.216,.076]],24);
        wheel(m,[[.21,.038],[.226,.061],[.23,.083],[.23,.12],[.22,.129],[.209,.134],[.208,.158]],28);
        wheel(ox,[[.227,.077],[.236,.084],[.236,.101],[.229,.108]],28);
      }
      build(wheel,throat,foot);
    });
  }
  // A rolled tulip pot with a waisted barrel and a broad, turned lip.
  pot(-.81,.886,(wheel,throat,foot)=>{
    foot(orange);
    wheel(orange,[[.206,.134],[.209,.184],[.199,.202],[.192,.212],[.151,.594],[.153,.651],
      [.167,.689],[.171,.723],[.203,.793],[.209,.804],[.216,.847]]);
    wheel(rim,[[.199,.174],[.216,.18],[.217,.195],[.2,.206]]);
    wheel(red,[[.155,.577],[.165,.591],[.166,.614],[.152,.626]]);
    wheel(rim,[[.154,.628],[.18,.634],[.181,.656],[.159,.665]]);
    wheel(rim,[[.198,.789],[.22,.798],[.228,.815],[.228,.855],[.223,.872],[.209,.886],[.178,.886],[.161,.875]]);
    throat(.161,.875);
  });

  // Six-point bishop's crown. Fine fluting twists slightly as the clay
  // narrows. Both the inner wall and the lip follow the raised points.
  pot(-.27,1.282,(wheel,throat,foot)=>{
    foot(red);
    wheel(red,a=>{
      const r=y=>.012*Math.cos(a*12-y*5.5);
      return [[.207,.134],[.213,.174],[.199,.205],[.197+r(.24),.24],[.182+r(.412),.412],
        [.167+r(.593),.593],[.155+r(.769),.769],[.152+r(.857),.857],[.16,.88],[.17,.903]];
    },60);
    wheel(rim,[[.202,.156],[.219,.164],[.222,.183],[.218,.196],[.198,.206]]);
    wheel(ox,[[.15,.864],[.173,.876],[.177,.888],[.17,.896]]);
    wheel(red,[[.157,.888],[.18,.896],[.189,.914],[.188,.938],[.182,.948],[.198,.992],[.2,1.039]],36);
    wheel(rim,[[.194,.971],[.21,.98],[.214,.995],[.21,1.017],[.197,1.026]],36);
    const point=a=>Math.pow((1+Math.cos(a*6))*.5,1.37);
    wheel(red,a=>{
      const f=point(a),r=.202+f*.025,h=1.073+f*.209;
      return [[.197,1.006],[.199,1.033],[r-.005,h-.022],[r,h-.009],[r-.005,h],[r-.027,h]];
    },72);
    wheel(soot,a=>{
      const f=point(a),r=.202+f*.025,h=1.073+f*.209;
      return [[r-.027,h],[r-.04,h-.008],[.159,1.032],[.146,.993]];
    },72);
    throat(.146,.993,36);
  });

  // A clay bonnet carried on eight piers. The arched vent slots are
  // cut right through the wall; the upper dome keeps rain out.
  pot(.27,1.117,(wheel,throat,foot)=>{
    foot(buff);
    wheel(buff,[[.205,.138],[.215,.18],[.212,.203],[.188,.225],[.17,.372],
      [.158,.597],[.162,.646],[.184,.689],[.184,.727]]);
    for(let y of [.277,.573]){
      const r=y<.4?.184:.159;
      wheel(orange,[[r-.003,y-.017],[r+.013,y-.009],[r+.014,y+.01],[r-.002,y+.018]]);
    }
    wheel(ox,[[.165,.649],[.185,.657],[.193,.684],[.187,.701]]);
    wheel(rim,[[.183,.692],[.213,.698],[.22,.715],[.219,.744],[.206,.753],[.131,.752]]);
    throat(.131,.752);
    const jamb=3*pi/64;
    for(let j=0;j<8;j++){
      const a=j*pi/4;
      const path=[[.156,.75],[.204,.75],[.204,.865],[.156,.865]];
      wheel(orange,path,6,a-jamb,2*jamb);
      for(const t of [a-jamb,a+jamb])place(0,0,0,t,()=>{
        box(red,0,.807,.18,.006,.114,.048);
      });
    }
    const arch=a=>{
      const p=(a*4/pi)%1;
      const f=Math.min(1,Math.abs((p-.5)/(.5-jamb*4/pi)));
      return .86+.058*Math.sqrt(1-f*f);
    };
    wheel(orange,a=>[[.156,.953],[.156,arch(a)],[.204,arch(a)],[.204,.957]],128);
    wheel(ox,[[.196,.934],[.222,.937],[.224,.955],[.214,.966]],32);
    wheel(red,[[.216,.952],[.235,.962],[.236,.98],[.228,.992],[.14,1.035],[.068,1.057],
      [.045,1.067],[.041,1.091],[.035,1.106],[.014,1.117],[.001,1.117]],32);
    add(new THREE.CylinderGeometry(.193,.194,.014,32),soot,0,.956,0);
  });

  // The shorter flue has straight-cut octagonal arrises and twin straps.
  pot(.81,.741,(wheel,throat,foot)=>{
    foot(orange);
    const facet=(m,p)=>wheel(m,p,8,pi/8,2*pi,true);
    facet(orange,[[.226,.131],[.225,.176],[.208,.201],[.191,.452],[.192,.624],[.214,.671]]);
    facet(rim,[[.212,.138],[.233,.144],[.234,.173],[.217,.19]]);
    for(const y of [.456,.537]){
      facet(red,[[.189,y-.024],[.208,y-.016],[.211,y+.013],[.204,y+.024],[.187,y+.032]]);
    }
    facet(ox,[[.189,.594],[.214,.599],[.216,.621],[.195,.628]]);
    facet(buff,[[.196,.613],[.224,.63],[.24,.645],[.241,.717],[.232,.732],[.21,.741],[.161,.741],[.148,.728]]);
    throat(.148,.728,8,true);
  });
  return finish();
}

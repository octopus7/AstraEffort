import * as THREE from 'three';

export const view=[.274,.146,1];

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
  function rod(m,a,b,r,n=8,rt=r) {
    const d=vec(...b).sub(vec(...a)), c=vec(...a).lerp(vec(...b),.5);
    const g=new THREE.CylinderGeometry(rt,r,d.length(),n);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(vec(0,1,0),d.normalize()));
    add(g,m,c.x,c.y,c.z);
  }
  function turn(m,x,y,z,profile,n=12) {
    add(new THREE.LatheGeometry(profile.map(([r,h])=>new THREE.Vector2(r,h)),n),m,x,y,z);
  }
  function disk(m,x,y,z,r,d,n=40) {
    add(new THREE.CylinderGeometry(r,r,d,n).rotateX(pi/2),m,x,y,z);
  }
  function poly(m,path,z,d) {
    const s=new THREE.Shape(path.map(([x,y])=>new THREE.Vector2(x,y)));
    add(new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}),m,0,0,z);
  }
  // A sequence of [height, width, depth] rings allows mono-pitched moulding
  // surfaces and flared hip roofs to meet cleanly at their mitres.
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
  function paint(m,w,h,meters,draw) {
    if (typeof document === 'undefined') return m;
    const c=document.createElement('canvas'); c.width=w;c.height=h;
    draw(c.getContext('2d'),w,h);
    const t=new THREE.CanvasTexture(c);
    t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
    t.wrapS=t.wrapT=THREE.RepeatWrapping; m.map=t;m.color.set(0xffffff);
    m.userData.meters=meters;return m;
  }
  let seed=203119;
  const rand=()=>(seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296;
  function courses(name,colors,grout,spacing,units,rows) {
    return paint(mat(name,colors[0]),1024,1024,spacing,(ctx,w,h)=>{
      const bw=w/units,bh=h/rows;
      ctx.fillStyle=grout;ctx.fillRect(0,0,w,h);
      for(let j=0;j<rows;j++) for(let i=-1;i<units;i++){
        let x=bw*(i+(j%2)*.5), y=j*bh;
        ctx.fillStyle=colors[Math.floor(rand()*colors.length)];
        ctx.fillRect(x+1,y+1,bw-2,bh-3);
        ctx.fillStyle='rgba(255,232,187,.21)';ctx.fillRect(x+1,y+1,bw-2,1.6);
        ctx.fillStyle='rgba(43,19,16,.25)';ctx.fillRect(x+1,y+bh-3,bw-2,1.7);
        for(let k=0;k<24;k++) {
          ctx.fillStyle=k%2?'rgba(255,245,223,.055)':'rgba(48,30,20,.055)';
          ctx.fillRect(x+rand()*bw,y+rand()*bh,rand()*bw*.25,rand()*3.5);
        }
      }
    });
  }
  root.name='Mariners’ belfry';
  const red=courses('Terracotta header bond',['#90402d','#a75034','#9d492f','#ad5b3f','#9a432e'],'#be8767',[3.24,3.36],12,28),
    rubble=courses('Ochre sandstone ashlar',['#ba8e63','#c1916c','#bb926b','#c89c77'],'#937155',[3.8,2.4],6,8),
    slate=courses('Riven indigo slate',['#334859','#37495f','#344b5d','#34425c'],'#20334a',[2.8,2.6],12,16),
    baseStone=courses('Quarried granite',['#81776d','#8a7b6e','#817964','#907e6d'],'#65584f',[3.6,1.6],5,4),
    cream=mat('Carved pale sandstone',0xe2c593), shadowStone=mat('Sheltered sandstone',0xad7f53), warm=mat('Honey limestone',0xd0a36e),
    grey=mat('Honed granite',0xa29985), mortar=mat('Recessed joints',0x8a624b),
    teal=mat('Sea green copper',0x36706c,.51,.34), brightTeal=mat('Folded verdigris',0x568d86,.51,.33),
    dark=mat('Wrought iron',0x20303d,.51,.39), blue=mat('Navy clock enamel',0x142939,.36,.18),
    oak=mat('Smoked oak',0x6f4027), hatch=mat('Green painted planks',0x205350), lightHatch=mat('Sunlit green planks',0x28605c),
    recess=mat('Shadowed interiors',0x1b2529), brass=mat('Gilt brass fillets',0xf2b953,.33,.64),
    gold=mat('Pale gold leaf',0xffdf8e,.32,.47), white=mat('Porcelain',0xfff3cf,.39,.14),
    bronze=mat('Polished bell bronze',0xd78b40,.34,.65), darkBronze=mat('Aged bronze',0x895232,.48,.58),
    glass=mat('Bullseye glass',0x34525c,.28,.28);
  function rotateFaces(fn) {
    for(let i=0;i<4;i++)place(0,0,0,i*pi/2,()=>fn(i));
  }
  function band(m,y,w,h) { box(m,0,y,0,w,h,w); }
  // Radially cut voussoirs above a semicircular opening.
  function bow(m,x,y,z,r,t,d,a,b,n=3) {
    let pts=[];
    for(let j=0;j<=n;j++) {
      const u=a+(b-a)*j/n;pts.push([x+(r+t)*Math.cos(u),y+(r+t)*Math.sin(u)]);
    }
    if(r)for(let j=n;j>=0;j--){
      const u=a+(b-a)*j/n;pts.push([x+r*Math.cos(u),y+r*Math.sin(u)]);
    } else pts.push([x,y]);
    poly(m,pts,z,d);
  }
  function blocks(x,y,z,r,t,d,n) {
    bow(mortar,x,y,z,r,t-.026,d-.035,0,pi,2*n);
    for(let j=0;j<n;j++){
      const key=j===(n-1)/2;
      bow(key?cream:j%2?warm:cream,x,y,z+.012,r-(key?.052:0),t+(key?.169:0),d+(key?.084:0),
        j*pi/n+.009,(j+1)*pi/n-.009,2);
    }
  }

  band(baseStone,.536,5.08,1.072);
  hip(grey,0,0,[[0,5.46,5.46],[.271,5.46,5.46],[.448,5.126,5.126]]);
  hip(warm,0,0,[[.91,5.19,5.19],[1.039,5.19,5.19],[1.17,4.885,4.885]]);
  band(rubble,2.619,4.854,3.026);
  band(warm,3.866,5.031,.246);
  band(shadowStone,4.101,5.191,.18);
  hip(cream,0,0,[[4.148,5.309,5.309],[4.287,5.309,5.309],[4.484,4.549,4.549]]);
  band(red,6.34,4.415,3.896);
  band(cream,4.681,4.561,.134);
  band(warm,7.913,4.594,.115);
  hip(shadowStone,0,0,[[8.025,4.58,4.58],[8.307,5.138,5.138],[8.441,5.138,5.138]]);
  band(cream,8.463,5.41,.201);band(teal,8.61,5.49,.117);

  // Rusticated corners with vertical copper rainwater pipes.
  rotateFaces(k=>{
    for(let i=0;i<7;i++){
      const d=i%2?.711:.568;
      box(i%2?warm:cream,2.513-d/2,1.371+i*.37,2.513-d/2,d,.34,d);
    }
    for(let i=0;i<10;i++) {
      const d=i%2?.541:.41;
      box(i%2?warm:cream,2.299-d/2,4.637+i*.352,2.299-d/2,d,.327,d);
    }
    if(k%2){
      for(let s of [-1,1]){
        const x=s*1.612;
        rod(teal,[x,.378,2.646],[x,4.35,2.646],.069);
        rod(teal,[x,4.35,2.646],[x,4.563,2.334],.069);
        rod(teal,[x,4.563,2.334],[x,8.211,2.334],.069);
        rod(teal,[x,8.211,2.334],[x,8.483,2.635],.069);
        rod(teal,[x,.407,2.646],[x,.265,2.984],.079);
        for(let y of [1.475,3.343,4.865,7.842])box(dark,x,y,y>4?2.31:2.534,.187,.087,y>4?.237:.372);
      }
    }
  });

  // Round-headed oak entrance with a fanlight and scalloped hinges.
  for(let i=0;i<3;i++) {
    const d=1.25-i*.301;
    box(grey,0,.084+.168*i,2.447+d/2,2.899-i*.157,.168,d);
    box(warm,0,.142+.168*i,2.47+d,2.914-i*.157,.04,.117);
  }
  function entry() {
    box(recess,0,1.405,2.573,2.188,1.908,.24);
    bow(glass,0,2.37,2.548,0,1.023,.132,0,pi,18);
    blocks(0,2.37,2.391,1.032,.322,.408,13);
    for(let j=-4;j<=4;j++) box(j%2?hatch:lightHatch,j*.217,1.422,2.713,.204,1.806,.085);
    for(let j=1;j<8;j++){
      const a=j*pi/8;
      rod(brass,[0,2.37,2.742],[Math.cos(a),2.37+Math.sin(a),2.742],.022,6);
    }
    bow(brass,0,2.37,2.723,.432,.052,.034,0,pi,16);
    box(dark,0,2.369,2.727,2.077,.104,.168);
    for(let s of [-1,1]){
      for(let j=0;j<5;j++) box(j%2?cream:warm,s*1.194,.695+j*.371,2.651,.317,.356,.318);
      box(cream,s*1.204,2.362,2.682,.496,.151,.457);
      box(dark,s*.962,1.43,2.758,.092,1.832,.093);
      for(let y of [.862,2.004]){
        poly(dark,[[s*.994,y+.081],[s*.39,y+.045],[s*.248,y],[s*.39,y-.045],[s*.994,y-.081]],2.75,.072);
        for(let j=0;j<2;j++)disk(brass,s*(.561+j*.297),y,2.832,.033,.041,8);
      }
    }
    box(dark,0,1.427,2.774,.071,1.843,.077);
    disk(brass,.207,1.407,2.815,.101,.108,12);
    add(new THREE.TorusGeometry(.097,.018,6,16),brass,.207,1.319,2.907);
  }
  entry();
  for(let k=1;k<4;k++)place(0,0,0,k*pi/2,()=>{
    for(let s of [-1,1]){
      const x=s*.595;
      box(recess,x,1.994,2.454,.714,1.305,.082);
      bow(glass,x,2.64,2.417,0,.36,.064,0,pi,9);
      blocks(x,2.64,2.419,.365,.15,.198,7);
      for(let j=0;j<6;j++){
        add(new THREE.BoxGeometry(.674,.128,.124).rotateX(-.315),teal,x,1.476+j*.19,2.533);
      }
      for(let a of [-1,1])box(cream,x+.446*a,2.014,2.52,.152,1.347,.204);
      box(warm,x,2.64,2.532,1.123,.093,.231);
    }
    box(cream,0,1.328,2.553,2.45,.155,.344);
  });
  // Deep-set black and gilt dials with the traditional watchmaker's IIII.
  const dial=paint(mat('Midnight blue vitreous dial',0x142939,.39,.19),768,768,null,(c,w,h)=>{
    c.translate(384,384);c.fillStyle='#142b39';c.fillRect(-384,-384,768,768);
    c.fillStyle=c.strokeStyle='#ebc071';c.textBaseline='middle';c.textAlign='center';
    for(let r of [211,221,332,370]){
      c.lineWidth=r===332?7:3;c.beginPath();c.arc(0,0,r,0,2*pi);c.stroke();
    }
    c.font='bold 90px Georgia, serif';
    for(let j=0;j<60;j++) {
      if(j%5===0) {
        c.fillStyle='#ffedb3';
        c.fillText(['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI'][j/5],0,-274,133);
        c.fillStyle='#ebc071';
      }
      c.fillRect(j%5===0?-5:-2,-369,j%5===0?10:4,j%5===0?37:22);c.rotate(pi/30);
    }
    c.lineWidth=2;
    for(let j=0;j<24;j++) {
      c.beginPath();c.moveTo(-3,0);c.lineTo(0,-192);c.lineTo(3,0);c.stroke();c.rotate(pi/12);
    }
  });
  rotateFaces(()=>place(0,6.316,2.206,0,()=>{
    disk(shadowStone,0,0,.055,1.589,.138,56);
    disk(cream,0,0,.124,1.527,.153,56);
    disk(teal,0,0,.221,1.408,.117,56);
    disk(brass,0,0,.278,1.327,.089,56);
    add(new THREE.CircleGeometry(1.261,64),dial,0,0,.327);
    for(let s of [-1,1]) for(let t of [-1,1]){
      disk(shadowStone,s*1.367,t*1.254,.071,.264,.161,12);
      disk(warm,s*1.367,t*1.254,.155,.211,.075,12);
      disk(teal,s*1.367,t*1.254,.2,.108,.075,8);
    }
    for(const [a,r,z] of [[-.99,.794,.378],[1.134,1.153,.452]]){
      function point(x,y){return [x*Math.cos(a)+y*Math.sin(a),y*Math.cos(a)-x*Math.sin(a)];}
      const outline=[[-.04,-.24],[-.058,r*.45],[-.124,r*.677],[0,r],[.124,r*.677],[.058,r*.45],[.04,-.24]];
      poly(white,outline.map(([x,y])=>point(x,y)),z,.05);
      poly(brass,[[0,r*.473],[-.062,r*.673],[0,r*.867],[.062,r*.673]].map(([x,y])=>point(x,y)),z+.048,.021);
    }
    disk(brass,0,0,.516,.134,.099,18);disk(blue,0,0,.566,.05,.055,12);
  }));
  // Freestanding arcade. The stone spandrels stop at the intrados,
  // leaving a clear opening under each arch all the way through.
  const spring=11.202,radius=1.588;
  rotateFaces(()=>{
    box(rubble,1.947,9.942,1.947,.733,2.593,.733);
    box(cream,1.947,8.835,1.947,.991,.382,.991);
    box(warm,1.947,9.117,1.947,.851,.204,.851);
    box(cream,1.947,10.989,1.947,.89,.198,.89);
    box(warm,1.947,11.162,1.947,1.023,.17,1.023);
    const p=[[-2.32,spring],[-2.32,13.303],[2.32,13.303],[2.32,spring]];
    for(let i=0;i<=30;i++)p.push([radius*Math.cos(i*pi/30),spring+radius*Math.sin(i*pi/30)]);
    poly(red,p,1.656,.652);
    blocks(0,spring,2.266,radius,.362,.244,15);
    for(let s of [-1,1]){
      const x=s*1.952;
      turn(cream,x,9.193,2.312,[[.218,0],[.222,.127],[.155,.211],[.13,1.527],[.166,1.62],[.222,1.701]],10);
      disk(warm,x*.92,12.613,2.338,.237,.175,12);
      disk(teal,x*.92,12.613,2.431,.145,.075,12);
    }
    // Low maintenance rail with capped square newels.
    for(let j=-5;j<=5;j++) {
      const x=j*.316;
      box(dark,x,8.964,2.392,.039,.64,.042);
      if(j%5===0) {
        box(teal,x,9.012,2.392,.118,.717,.121);
        add(new THREE.SphereGeometry(.091,8,5),brass,x,9.399,2.392);
      }
    }
    box(dark,0,8.792,2.392,3.207,.066,.077);
    box(brass,0,9.268,2.392,3.207,.075,.081);
    for(let j=-5;j<=5;j++)box(cream,j*.416,13.169,2.32,.193,.232,.265);
  });
  band(warm,13.342,4.989,.163);
  hip(cream,0,0,[[13.41,4.899,4.899],[13.613,5.321,5.321],[13.719,5.321,5.321]]);
  band(teal,13.786,5.53,.138);
  hip(brightTeal,0,0,[[13.834,5.469,5.469],[14.201,4.208,4.208]]);

  // Two saddle beams carry the axle and oak headstock. The bell has
  // a proper hollow sound bow, raised fillets and a visible clapper.
  for(let s of [-1,1]){
    box(oak,s*1.793,11.321,0,.273,.304,3.647);
    box(dark,s*1.793,11.581,0,.369,.279,.487);
    box(dark,s*.592,11.476,0,.109,.634,.589);
    for(let t of [-1,1])disk(brass,s*.592,11.615,t*.303,.046,.044,8);
    rod(dark,[s*.574,11.167,0],[s*.371,11.408,0],.104,8);
  }
  rod(dark,[-1.886,11.618,0],[1.886,11.618,0],.107,12);
  box(oak,0,11.605,0,2.683,.344,.53);
  turn(darkBronze,0,11.202,0,[[.286,0],[.359,.091],[.21,.138],[.21,.303]],16);
  const bellBase=9.291;
  turn(bronze,0,bellBase,0,[
    [.007,1.773],[.437,1.705],[.609,1.587],[.688,.956],[.74,.59],[.864,.313],[1.084,.118],
    [1.113,.028],[1.298,.013],[1.332,.078],[1.288,.151],[1.086,.321],[.973,.55],
    [.9,.834],[.812,1.473],[.783,1.614],[.719,1.729],[.575,1.84],[.302,1.903],[.007,1.918]
  ],32);
  for(let [y,r,d] of [[.157,1.267,.042],[.319,1.092,.027],[.392,1.058,.019],[1.433,.828,.035],[1.567,.799,.022],[1.645,.755,.034]]){
    add(new THREE.TorusGeometry(r,d,6,32).rotateX(pi/2),brass,0,bellBase+y,0);
  }
  turn(darkBronze,0,bellBase,0,[[.861,1.19],[.837,1.413]],32);
  for(let j=0;j<16;j++)place(0,bellBase,0,pi*j/8,()=>{
    poly(brass,[[0,1.202],[.062,1.297],[0,1.4],[-.062,1.297]],.818,.054);
  });
  rod(dark,[0,9.04,0],[0,11.185,0],.064);
  add(new THREE.SphereGeometry(.198,16,10),darkBronze,0,9.178,0);
  turn(bronze,0,8.895,0,[[.044,0],[.088,.069],[.063,.173]],10);

  // Broached octagonal spire with standing copper arrises.
  const spire=[[14.136,2.435],[14.46,2.052],[14.59,1.824],[17.96,.263],[18.209,.096]];
  for(let j=1;j<spire.length;j++){
    const [y,r]=spire[j-1],[Y,R]=spire[j];
    add(new THREE.CylinderGeometry(R,r,Y-y,8,1,false,pi/8),j===2?teal:slate,0,(y+Y)/2,0);
    for(let n=0;n<8;n++) {
      const t=pi/8+n*pi/4;
      rod(brightTeal,[r*Math.sin(t),y,r*Math.cos(t)],[R*Math.sin(t),Y,R*Math.cos(t)],.039,5);
    }
  }
  rotateFaces(()=>{
    const x=2.201;
    box(warm,x,14.014,x,.548,.506,.548);
    box(cream,x,14.272,x,.647,.121,.647);
    hip(teal,x,x,[[14.33,.624,.624],[14.493,.425,.425],[15.116,.085,.085]]);
    add(new THREE.SphereGeometry(.105,10,6),gold,x,15.141,x);
  });
  turn(brass,0,18.123,0,[[.117,0],[.162,.126],[.101,.263],[.058,.334],[.046,1.496],[.005,1.671]],12);
  add(new THREE.SphereGeometry(.239,16,10),brass,0,18.594,0);
  box(brass,0,19.147,0,2.21,.064,.07);
  poly(gold,[[-1.31,19.147],[-.739,19.363],[-.864,19.147],[-.739,18.931]],-.044,.088);
  poly(brass,[[.561,19.147],[.849,19.42],[1.316,19.42],[1.108,19.147],[1.316,18.874],[.849,18.874]],-.041,.082);

  return finish();
}

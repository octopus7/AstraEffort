import * as THREE from 'three';

export const view=[.47,.33,1];

export function createProp() {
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
    const g=new THREE.CylinderGeometry(r,r,d,n);
    // The large clock bezels are let into the tower wall.
    if(r>1.5)g.setIndex(Array.from(g.index.array.slice(0,n*9)));
    add(g.rotateX(pi/2),m,x,y,z);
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
  let seed=7517;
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

  root.name='Quayside municipal hall';
  const brick=courses('Pressed red facing brick',['#ab563b','#ae5a40','#9d4b37','#a5513c','#994935'],'#ba8165',[3.6,3.2],12,26),
    slate=courses('Lapped blue slates',['#34475a','#3e5364','#405362','#394e60','#354958'],'#283d49',[3.2,2.8],10,14),
    foundation=courses('Coursed granite',['#82786a','#90836f','#8f8171','#9c9080'],'#625a51',[4,2.4],5,6),
    stone=mat('Bath stone',0xd4b487), trim=mat('Chiselled limestone',0xe6ca9e),
    tan=mat('Sandstone reveals',0xb28b60), pale=mat('Weathered sandstone',0xcfa877),
    grey=mat('Granite steps',0xb6a791), iron=mat('Carbon ironwork',0x253b42,.54,.33),
    glas=mat('Wavy drawn glass',0x294451,.24,.29), blue=mat('Upper sash reflections',0x497081,.26,.28),
    green=mat('Verdigris copper',0x39817b,.48,.32), seam=mat('Folded copper seams',0x68a298,.44,.35),
    lead=mat('Lead flashing',0x465863,.46,.34), black=mat('Recesses',0x232a2c),
    gold=mat('Weathered gilt brass',0xdea24b,.34,.62), bright=mat('Fire gilding',0xffc662,.29,.60),
    door=mat('Bottle green enamel',0x174443,.51,.06), raised=mat('Door raised panels',0x34605a),
    terracotta=mat('Red chimney clay',0xb5623e);

  function arc(m,x,y,z,ri,ro,a,b,d,n=10){
    if(m===glas&&!ri){
      add(new THREE.CircleGeometry(ro,n,a,b-a),m,x,y,z+d);
      return;
    }
    const path=[];
    for(let i=0;i<=n;i++){
      const t=a+(b-a)*i/n;path.push([x+ro*Math.cos(t),y+ro*Math.sin(t)]);
    }
    if(ri)for(let i=n;i>=0;i--){
      const t=a+(b-a)*i/n;path.push([x+ri*Math.cos(t),y+ri*Math.sin(t)]);
    } else path.push([x,y]);
    poly(m,path,z,d);
  }
  function arch(x,y,r,z,m,key=false) {
    arc(m,x,y,z,r,r+.19,0,pi,.17,14);
    poly(trim,[[x-.095,y+r-.035],[x+.095,y+r-.035],[x+.16,y+r+.27],[x-.16,y+r+.27]],z+.15,.072);
    if(key) for(let i of [1,2,4,5]){
      arc(stone,x,y,z+.154,r-.026,r+.24,pi*i/6-.073,pi*i/6+.073,.082,1);
    }
  }
  function sash(x,s,w,h,round,showSill=true) {
    const r=w/2, y=s+h;
    box(black,x,s+h*.5,.028,w+.13,h+.10,.07);
    box(glas,x,s+h*.5,.073,w,h,.04);
    box(blue,x,s+h*.77,.101,w-.08,h*.405,.024);
    if(round){
      arc(glas,x,y,.011,0,r,0,pi,.085);
      for(let i=1;i<4;i++){
        const t=i*pi/4;
        const length=r-.021;
        add(new THREE.BoxGeometry(length,.052,.048).rotateZ(t),pale,x+length*.5*Math.cos(t),y+length*.5*Math.sin(t),.128);
      }
      arch(x,y,r,.053,stone);
    }else{
      box(stone,x,y+.12,.094,w+.44,.255,.245);
      box(trim,x,y+.268,.132,w+.57,.066,.30);
    }
    for(let sign of [-1,1]){
      box(round?stone:pale,x+sign*(r+.074),s+h*.5,.097,.156,h+.01,.22);
      box(iron,x+sign*(r-.025),s+h*.5,.118,.068,h,.072);
      if(round) box(trim,x+sign*(r+.084),y,.147,.276,.128,.295);
    }
    box(pale,x,s+h*.5,.132,.07,h,.052);
    for(let j of [.28,.554,1]) box(j===.28?iron:pale,x,s+h*j,.14,w,j===.28?.052:.075,.066);
    if(showSill) {
      box(tan,x,s-.174,.083,w+.19,.22,.18);
      box(trim,x,s-.047,.135,w+.5,.124,.345);
    }
  }

  // Continuous belts close the corners of the two council wings.
  box(brick,0,5.09,0,24,8.32,10);
  box(foundation,0,.55,0,24.23,1.10,10.23);
  box(grey,0,.125,0,24.48,.25,10.48);
  hip(pale,0,0,[[1.04,24.4,10.4],[1.19,24.4,10.4],[1.30,24.08,10.08]]);
  box(tan,0,4.51,0,24.18,.16,10.18);
  box(stone,0,4.675,0,24.36,.217,10.36);
  box(trim,0,4.817,0,24.49,.084,10.49);
  box(stone,0,8.67,0,24.21,.15,10.21);
  hip(trim,0,0,[[8.94,24.23,10.23],[9.15,24.7,10.7],[9.27,24.74,10.74]]);
  box(iron,0,9.31,0,24.83,.115,10.83);
  hip(slate,0,0,[[9.33,24.7,10.7],[11.54,22.02,8.02],[12.06,18.35,4.35]]);
  box(lead,0,12.055,0,18.42,.10,4.43);
  for(const s of [-1,1]) for(const t of [-1,1]) {
    rod(lead,[s*12.34,9.34,t*5.34],[s*11.01,11.54,t*4.01],.062);
    rod(lead,[s*11.01,11.54,t*4.01],[s*9.19,12.06,t*2.19],.062);
    for(let k=0;k<11;k++) {
      const h=k<5?1.52+k*.68:5.12+(k-5)*.627;
      const a=k%2?.41:.57;
      box(k%2?stone:pale,s*(12.068-a/2),h,t*(5.068-a/2),a,.565,a);
    }
  }
  function face(w,bays) {
    for(const x of bays){
      sash(x,1.73,1.43,2.19,false);
      sash(x,5.39,1.55,2.13,true);
      box(pale,x,1.426,.065,1.415,.287,.137);
      box(tan,x,5.101,.055,1.62,.46,.123);
      box(stone,x,5.107,.101,1.398,.277,.125);
      box(iron,x,.666,.125,.98,.421,.077);
      for(let j=-2;j<=2;j++) box(lead,x+j*.176,.659,.176,.052,.381,.042);
    }
    const count=Math.round(w/.6);
    for(let i=0;i<count;i++) box(pale,-w/2+(i+.5)*w/count,8.846,.107,.204,.257,.255);
    for(let sign of [-1,1]){
      const x=sign*(w/2-.71);
      rod(lead,[x,.33,.114],[x,9.18,.114],.067);
      rod(lead,[x,9.15,.114],[x,9.31,.345],.068);
      rod(lead,[x,.37,.114],[x,.235,.313],.065);
      for(const y of [1.34,4.12,5.22,8.1]) box(iron,x,y,.132,.179,.081,.17);
    }
  }
  const windowCenters=[-10.21,-7.39,-4.59,4.59,7.39,10.21];
  place(0,0,5,0,()=>face(24,windowCenters));
  for(let side of [-1,1]) place(12*side,0,0,side*pi/2,()=>face(10,[-2.93,0,2.93]));
  place(0,0,-5,pi,()=>{
    face(24,[...windowCenters,-1.63,1.63]);
  });

  // Coped dormers and two ventilated stacks rise above the slate.
  function dormer(){
    box(lead,0,10.316,-.62,1.47,1.49,1.214);
    box(black,0,10.363,0,1.108,1.166,.12);
    box(blue,0,10.363,.066,.886,1.02,.04);
    for(const s of [-1,1]) box(stone,.561*s,10.353,.039,.143,1.333,.18);
    box(stone,0,9.703,.019,1.42,.139,.243);
    box(pale,0,10.345,.091,.065,1.06,.06);box(pale,0,10.38,.096,.945,.066,.06);
    poly(green,[[-.88,10.947],[.88,10.947],[0,11.53]],-1.55,1.661);
    poly(seam,[[-.86,10.944],[.86,10.944],[0,11.521]],.097,.106);
    poly(iron,[[-.54,11.046],[.54,11.046],[0,11.414]],.193,.043);
    disk(gold,0,11.2,.232,.097,.069,12);
  }
  for(const s of [-1,1]){
    for(const x of [-8.95,-5.69,5.69,8.95])place(x,0,s*5.192,s===1?0:pi,dormer);
    place(12.185*s,0,0,s*pi/2,dormer);
    const x=s*8.38,z=-1.93;
    box(brick,x,12.428,z,1.586,2.02,.827);
    box(tan,x,13.163,z,1.684,.124,.918);box(stone,x,13.425,z,1.809,.216,.991);
    box(lead,x,12.032,z,1.759,.251,1.022);
    for(let j=-1;j<=1;j++) turn(terracotta,x+.49*j,13.515,z,[[.213,0],[.169,.531],[.21,.55],[.21,.655],[.132,.655],[.12,.2]]);
  }
  // Projecting central bay. Grand doors sit above the public stair.
  const cz=3.476;
  box(brick,0,5.26,cz,6.06,10.52,6.08);
  box(foundation,0,.549,cz,6.242,1.098,6.254);
  box(stone,0,1.139,cz,6.44,.216,6.388);
  box(pale,0,4.734,cz,6.346,.28,6.409);
  box(tan,0,9.298,cz,6.314,.227,6.367);
  hip(stone,0,cz,[[9.693,6.176,6.232],[9.888,6.66,6.702],[10.134,6.66,6.702]]);
  hip(green,0,cz,[[10.119,6.771,6.81],[10.201,6.771,6.81],[10.83,5.383,5.383]]);
  for(let i=0;i<6;i++){
    const d=2.645-.345*i;
    box(grey,0,.09+i*.18,6.534+d/2,5.269-i*.102,.18,d);
    box(pale,0,.155+i*.18,6.55+d,5.291-i*.102,.052,.08);
  }
  place(0,0,6.53,0,()=>{
    for(const s of [-1,1]){
      box(stone,2.764*s,6.963,.075,.478,4.332,.312);
      box(trim,2.764*s,8.984,.121,.686,.273,.431);
      box(pale,2.764*s,5.524,.121,.643,.657,.431);
      box(pale,2.723*s,2.974,.043,.567,3.535,.232);
      for(let j=0;j<6;j++)box(stone,2.746*s,1.495+j*.546,.175,.573,.483,.235);
      const x=2.025*s,z=.632;
      box(grey,x,.663,z,.824,1.325,.842);
      box(stone,x,1.273,z,.951,.197,.963);
      turn(trim,x,1.37,z,[[.403,0],[.392,.158],[.316,.234],[.307,.32],[.245,2.935],[.331,3.014],[.334,3.118],[.429,3.22]],14);
      box(stone,x,4.603,z,.883,.201,.89);
    }
    box(black,0,2.228,.063,2.832,2.33,.156);
    for(const s of [-1,1]){
      box(door,s*.637,2.239,.169,1.218,2.317,.115);
      for(const j of [0,1]){
        const y=1.587+j*1.116;
        box(raised,s*.638,y,.238,.917,j?1.108:.69,.071);
        box(door,s*.638,y,.279,.763,j?.958:.528,.04);
      }
      box(gold,s*.164,2.125,.288,.078,.465,.077);
      box(stone,1.471*s,2.235,.154,.24,2.368,.332);
      box(trim,1.482*s,3.385,.179,.398,.177,.389);
    }
    arc(glas,0,3.321,.069,0,1.314,0,pi,.09);
    arch(0,3.321,1.31,.141,trim,true);
    for(let j=1;j<8;j++)rod(gold,[0,3.321,.174],[1.288*Math.cos(pi*j/8),3.321+1.288*Math.sin(pi*j/8),.174],.029,5);
    box(trim,0,3.347,.187,2.675,.103,.267);
    for(let j=-1;j<=1;j++)sash(j*1.516,5.437,1.086,2.548,true);
    box(tan,0,4.797,.557,5.33,.316,1.51);
    box(trim,0,5.032,.559,5.631,.168,1.609);
    box(stone,0,5.222,1.177,5.493,.222,.323);
    for(const x of [-2.502,-.79,.79,2.502]){
      box(pale,x,5.673,1.163,.376,1.015,.355);
      box(trim,x,6.144,1.163,.481,.122,.438);
    }
    for(let j=-7;j<=7;j++){
      if(Math.abs(j)===2||Math.abs(j)===3)continue;
      turn(stone,j*.306,5.311,1.163,[[.109,0],[.088,.16],[.124,.266],[.061,.444],[.079,.591],[.114,.69]],6);
    }
    box(trim,0,6.046,1.145,5.536,.148,.401);
    for(let s of [-1,1]){
      box(stone,s*2.482,5.666,.563,.226,.793,1.165);
      box(trim,s*2.482,6.043,.551,.37,.162,1.131);
    }
    // Broken pediment with a small carved roundel.
    poly(stone,[[-3.245,9.174],[3.245,9.174],[0,10.782]],.126,.391);
    poly(tan,[[-2.733,9.362],[2.733,9.362],[0,10.568]],.513,.05);
    box(trim,0,9.194,.437,6.666,.197,.547);
    for(const s of [-1,1])rod(trim,[0,10.754,.536],[s*3.252,9.196,.536],.115,8);
    disk(trim,0,9.878,.567,.438,.129,24);disk(green,0,9.878,.652,.362,.106,24);
    for(let j=0;j<8;j++){
      const t=2*pi*j/8;
      rod(gold,[0,9.878,.735],[.291*Math.cos(t),9.878+.291*Math.sin(t),.735],.048,6,.021);
    }
    disk(bright,0,9.878,.74,.114,.102,12);
  });
  const dial=paint(mat('Ivory vitreous enamel',0xffe9bb,.38),768,768,null,(c,w,h)=>{
    c.translate(w/2,h/2);c.fillStyle='#ffeab8';c.fillRect(-w/2,-h/2,w,h);
    c.strokeStyle=c.fillStyle='#1d3439';c.textAlign='center';c.textBaseline='middle';
    for(const r of [236,339,372]) {
      c.beginPath();c.arc(0,0,r,0,pi*2);c.lineWidth=r===236?5:8;c.stroke();
    }
    c.font='bold 82px Georgia,serif';
    for(let j=0;j<60;j++) {
      if(j%5===0)c.fillText(['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI'][j/5],0,-284,136);
      c.fillRect(j%5===0?-5:-2,-371,j%5===0?10:4,j%5===0?32:21);c.rotate(pi/30);
    }
    c.strokeStyle='#bc8942';c.beginPath();c.arc(0,0,219,0,pi*2);c.lineWidth=5;c.stroke();
  });
  // The rear dial sits clear of the central roof ridge on a louvered drum.
  box(brick,0,11.397,cz,5.24,1.637,5.24);
  box(tan,0,10.882,cz,5.45,.15,5.45);
  place(0,11.35,cz,0,()=>{
    for(let j=-2;j<=2;j++) {
      box(pale,j*.976,0,2.622,.83,.72,.137);
      box(iron,j*.976,0,2.686,.689,.555,.071);
      for(let i=-1;i<=1;i++)box(lead,j*.976,.146*i,2.74,.696,.065,.097);
    }
  });
  place(0,1.138,0,0,()=>{
  const cy=13.133;
  box(brick,0,cy,cz,5.01,5.374,5.01);
  hip(pale,0,cz,[[10.709,5.681,5.681],[10.865,5.681,5.681],[11.024,5.299,5.299]]);
  box(trim,0,11.073,cz,5.44,.113,5.44);
  for(let k=0;k<4;k++) place(0,cy,cz,k*pi/2,()=>{
    for(let s of [-1,1]){
      box(stone,s*2.304,.086,2.531,.452,4.305,.409);
      box(trim,s*2.304,1.871,2.591,.572,.261,.406);
      box(pale,s*2.304,-1.758,2.591,.56,.551,.406);
      box(trim,s*2.304,-1.497,2.59,.6,.126,.44);
    }
    disk(stone,0,0,2.597,1.97,.244,44);
    disk(tan,0,0,2.734,1.851,.184,44);
    disk(iron,0,0,2.8,1.719,.18,44);
    disk(gold,0,0,2.898,1.611,.083,44);
    add(new THREE.CircleGeometry(1.537,56),dial,0,0,2.947);
    for(const [a,r,z] of [[-.94,.884,2.982],[1.063,1.331,3.047]]){
      const pts=[[-.046,-.268],[-.053,r*.549],[-.115,r*.727],[0,r],[.115,r*.727],[.053,r*.549],[.046,-.268]];
      poly(iron,pts.map(([x,y])=>[x*Math.cos(a)+y*Math.sin(a),y*Math.cos(a)-x*Math.sin(a)]),z,.064);
    }
    disk(gold,0,0,3.127,.142,.146,16);
    box(tan,0,2.065,2.515,5.113,.27,.243);
    for(let j=-5;j<=5;j++) box(trim,j*.483,2.28,2.624,.193,.258,.25);
  });
  hip(trim,0,cz,[[15.495,5.414,5.414],[15.734,5.965,5.965],[15.936,5.965,5.965]]);
  box(iron,0,15.996,cz,6.219,.132,6.219);
  const copperRoof=[[16.05,6.207],[16.43,5.162],[17.269,4.235],[18.344,3.423],[18.825,2.622],[19.11,1.932]];
  hip(green,0,cz,copperRoof.map(([y,w])=>[y,w,w]));
  for(let k=0;k<4;k++) place(0,0,cz,k*pi/2,()=>{
    for(const j of [-1,-.5,0,.5]) for(let n=1;n<copperRoof.length;n++){
      const [y,w]=copperRoof[n-1], [Y,W]=copperRoof[n];
      rod(seam,[j*w/2,y,w/2],[j*W/2,Y,W/2],j===-1?.056:.033,5);
    }
    turn(green,2.598,15.98,2.598,[[.259,0],[.273,.209],[.144,.252],[.143,.47],[.066,.719]],10);
    add(new THREE.SphereGeometry(.151,10,6),gold,2.598,16.75,2.598);
  });
  box(seam,0,19.12,cz,2.033,.161,2.033);
  box(iron,0,19.675,cz,1.535,1.026,1.535);
  for(let k=0;k<4;k++)place(0,0,cz,k*pi/2,()=>{
    for(let j=0;j<4;j++)box(lead,0,19.385+.194*j,.778,1.435,.098,.115);
    box(seam,.748,19.675,.752,.161,1.062,.162);
  });
  hip(green,0,cz,[[20.111,2.032,2.032],[20.28,2.032,2.032],[20.565,1.329,1.329],[21.154,.246,.246]]);
  turn(gold,0,21.14,cz,[[.11,0],[.179,.099],[.18,.239],[.06,.365],[.042,1.481],[.005,1.733]],12);
  add(new THREE.SphereGeometry(.247,14,8),bright,0,21.542,cz);
  // Sheet-metal swallowtail on the finial.
  poly(bright,[[0,21.952],[1.325,22.126],[.967,22.313],[1.518,22.648],[.694,22.612],[0,22.497]],cz-.036,.072);
  });
  return finish();
}

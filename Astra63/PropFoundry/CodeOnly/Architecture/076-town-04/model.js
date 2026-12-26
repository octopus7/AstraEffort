import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.39,.215,1];

export function createProp() {
  const root = new THREE.Group(), PI = Math.PI, V = THREE.Vector3;
  function finish(name, color, roughness=.63, metalness=0, options={}) {
    return new THREE.MeshStandardMaterial({ name, color, roughness, metalness, ...options });
  }
  function mesh(parent, geo, material, x=0, y=0, z=0) {
    const o = new THREE.Mesh(geo, material);
    o.position.set(x,y,z);
    parent.add(o);
    return o;
  }
  function frame(parent, x=0, y=0, z=0) {
    const o = new THREE.Group();
    o.position.set(x,y,z);
    parent.add(o);
    return o;
  }
  function box(parent,m,x,y,z,w,h,d,r=0) {
    const geo = r ? new RoundedBoxGeometry(w,h,d,1,r) : new THREE.BoxGeometry(w,h,d);
    return mesh(parent,geo,m,x,y,z);
  }
  function ball(parent,m,x,y,z,w,h,d,n=10,k=6) {
    const o = mesh(parent,new THREE.SphereGeometry(1,n,k),m,x,y,z);
    o.scale.set(w,h,d);
    return o;
  }
  function rod(parent,m,a,b,r,top=r,n=10) {
    const v = new V(...b).sub(new V(...a)), mid = v.clone().multiplyScalar(.5).add(new V(...a));
    const o = mesh(parent,new THREE.CylinderGeometry(top,r,v.length(),n),m,...mid.toArray());
    o.quaternion.setFromUnitVectors(new V(0,1,0),v.normalize());
    return o;
  }
  function path(parent,m,p,r,n=16,s=6) {
    return mesh(parent,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(x=>new V(...x))),n,r,s),m);
  }
  function plaque(parent,m,points,z,d,r=0) {
    const shape = new THREE.Shape(points.map(p=>new THREE.Vector2(...p)));
    return mesh(parent,new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:r>0,bevelThickness:r,bevelSize:r,bevelSegments:1}),m,0,0,z);
  }
  // Bake rigid assemblies in model space and batch equal finishes.
  function assemble() {
    root.updateMatrixWorld(true);
    const groups = new Map(), result = new THREE.Group();
    root.traverse(o=>{
      if(!o.isMesh) return;
      const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry;
      g.applyMatrix4(o.matrixWorld);
      if(o.material.transparent) {
        mesh(result,g,o.material);
        return;
      }
      if(!groups.has(o.material)) groups.set(o.material,[]);
      groups.get(o.material).push(g);
    });
    for(const [m,gs] of groups) {
      const o=mesh(result,mergeGeometries(gs),m);
      o.name=m.name;
    }
    return result;
  }

  // Projecting baker's window. The back boards sit against the shop wall.
  const teal=finish('Deep peacock oil paint',0x215654,.44),
        raised=finish('Washed teal mouldings',0x3b7770,.41),
        shadow=finish('Green-black rebates',0x133939,.56),
        oak=finish('Baked walnut trim',0x7c3e27),
        honey=finish('Cherry shelf edges',0xbd7040,.46),
        zinc=finish('Patinated roof zinc',0x40615e,.53,.27),
        gilt=finish('Honey brass',0xe4a746,.32,.55),
        darkGold=finish('Antiqued brass rail',0xae6934,.42,.51),
        cream=finish('Buttercream paint',0xffe2ae,.44),
        red=finish('Oxblood lacquer',0x8d3a2e,.44),
        wall=[0xba8564,0xbd8868,0xc18d6b].map((c,i)=>finish('Warm satin beadboard '+i,c)),
        amber=finish('Amber flashed glass',0xdf762e,.26,.08),
        goldLight=finish('Straw flashed glass',0xffc25a,.26,.04),
        aqua=finish('Turquoise flashed glass',0x5fa898,.26,.09),
        glass=finish('Clear hand blown window panes',0xb0e7e1,.1,.24,{opacity:.069,transparent:true,depthWrite:false,side:THREE.DoubleSide}),
        glint=finish('Pale window sheen',0xdaffff,.19,.08,{opacity:.106,transparent:true,depthWrite:false,side:THREE.DoubleSide});
  const loaf=finish('Graded fire baked crust',0xffffff,.86,0,{vertexColors:true}),
        slash=finish('Flour in split crust',0xffd78c,.89),
        bun=finish('Egg washed pastry',0xd77728,.63),
        china=finish('Milk white earthenware',0xfff2d7,.25),
        icing=finish('Ivory fondant',0xffedd1,.49),
        jam=finish('Redcurrant glaze',0xac1d2b,.25),
        cocoa=finish('Chocolate sponge',0x652e23,.69),
        cane=finish('Willow basket reeds',0xd39a56),
        weft=finish('Toast brown wicker',0x935129);
  function disc(p,m,x,y,z,r,h,top=r,n=24) {
    return rod(p,m,[x,y-h/2,z],[x,y+h/2,z],r,top,n);
  }
  function layered(profile) {
    for(const [y,h,w,d,m,r=.006] of profile) box(root,m,0,y,0,w,h,d,r);
  }
  layered([[.051,.102,2.86,.865,shadow,.014],[.111,.034,2.9,.89,gilt],
    [.147,.06,2.84,.85,raised],[.38,.42,2.77,.81,teal,.012],
    [.6,.055,2.83,.85,shadow],[.643,.042,2.92,.924,raised],
    [.674,.023,2.91,.914,gilt],[.709,.053,2.86,.88,oak,.012],
    [.744,.02,2.62,.765,honey],[2.025,.065,2.79,.821,teal],
    [2.066,.023,2.84,.855,gilt],[2.236,.32,2.72,.79,shadow],
    [2.399,.066,2.83,.837,raised],[2.444,.037,2.87,.87,shadow],
    [2.47,.027,2.91,.886,gilt],[2.512,.064,2.965,.934,teal,.016],
    [2.552,.025,2.997,.952,zinc]]);
  // Recessed kick panels with brass stringing and applied corner diamonds.
  function panel(parent,x,w) {
    box(parent,shadow,x,.379,0,w,.343,.02);
    box(parent,raised,x,.379,.012,w-.036,.307,.017);
    box(parent,gilt,x,.379,.021,w-.09,.252,.01);
    box(parent,teal,x,.379,.029,w-.104,.238,.016,.007);
    for(const s of [-1,1]) box(parent,gilt,x+s*(w/2-.116),.379,.045,.047,.047,.014).rotation.z=PI/4;
  }
  for(const s of [-1,1]){
    let p=frame(root,0,0,s*.411); if(s<0)p.rotation.y=PI;
    panel(p,-.883,.814); panel(p,.883,.814); panel(p,0,.881);
    p=frame(root,s*1.39,0,0); p.rotation.y=s*PI/2;
    panel(p,0,.68);
  }
  function wheat(x,angle) {
    const sprig=frame(root,x,.283,.46);
    sprig.rotation.z=angle;
    rod(sprig,gilt,[0,0,0],[0,.169,0],.005);
    for(let j=0;j<3;j++) for(const s of [-1,1])
      ball(sprig,gilt,.018*s,.084+.031*j,0,.012,.028,.009,7,5).rotation.z=-s*.73;
    ball(sprig,gilt,0,.176,0,.011,.025,.009,7,5);
  }
  for(const s of [-1,0,1]) wheat(s*.024,-s*.62);
  // Corner pilasters carry the crown, with turned brass cuffs.
  for(const s of [-1,1]) {
    const x=s*1.32;
    box(root,teal,x,1.374,-.365,.129,1.275,.112,.009);
    box(root,raised,x,1.37,.349,.116,1.27,.12,.011);
    box(root,shadow,x,1.384,.413,.082,1.16,.013,.003);
    disc(root,teal,x,1.36,.424,.041,1.08,.041,14);
    for(const y of [.8,1.93]) {
      box(root,teal,x,y,.37,.163,.117,.172,.01);
      box(root,gilt,x,y,.455,.048,.048,.016,.004).rotation.z=.785;
      let dy=y<1?.07:-.07;
      disc(root,gilt,x,y+dy,.42,.056,.033,.056,14);
      disc(root,darkGold,x,y+dy*1.47,.42,.048,.022,.048,14);
    }
    // Side lights and their rails.
    box(root,glass,s*1.331,1.36,0,.005,1.276,.688);
    for(const y of [.785,1.958]) box(root,raised,s*1.323,y,0,.09,.052,.707,.007);
    box(root,gilt,s*1.338,1.367,-.21,.019,1.18,.021);
    const end=frame(root,s*1.366,2.225,0); end.rotation.y=s*PI/2;
    for(const i of [-1,0,1]){
      box(end,aqua,.233*i,0,0,.206,.249,.022);
      box(end,goldLight,.233*i,0,.018,.1,.1,.025,.004).rotation.z=PI/4;
    }
  }
  // Three stained fanlights, lead cames and enamel reveals.
  for(const c of [-.89,0,.89]){
    const f=frame(root,c,2.097,.411);
    box(f,aqua,0,.133,-.012,.836,.267,.02,.008);
    for(let k=0;k<9;k++){
      const a=k*PI/9+.019,b=(k+1)*PI/9-.019;
      const pts=[[0,0]];
      for(let j=0;j<=4;j++){
        const t=a+(b-a)*j/4;
        pts.push([.364*Math.cos(t),.243*Math.sin(t)]);
      }
      plaque(f,k%2?amber:goldLight,pts,.001,.012);
    }
    path(f,cream,Array.from({length:15},(_,i)=>[.37*Math.cos(i*PI/14),.247*Math.sin(i*PI/14),.02]),.013,24);
    ball(f,red,0,.026,.019,.104,.079,.021,14);
    ball(f,gilt,0,.028,.031,.074,.052,.023,14);
    box(f,teal,0,-.018,.012,.89,.04,.049,.004);
    for(const i of [-1,1]) box(f,gilt,i*.376,.217,.016,.043,.043,.02).rotation.z=.785;
  }
  for(const x of [-1.332,-.445,.445,1.332]) box(root,teal,x,2.223,.42,.048,.32,.048,.008);
  // Warm plank lining. Rear has framed service doors.
  box(root,oak,0,1.362,-.37,2.59,1.26,.087);
  for(let i=0;i<20;i++) box(root,wall[(i*7+Math.floor(i/3))%3],(i-9.5)*.127,1.363,-.312,.123,1.26,.027);
  for(const y of [.789,1.96]) box(root,oak,0,y,-.277,2.54,.087,.068,.006);
  for(let i=-1;i<=1;i++) {
    let x=i*.84;
    box(root,teal,x,1.365,-.414,.831,1.237,.036,.007);
    box(root,raised,x,1.365,-.437,.74,1.139,.024,.007);
    box(root,shadow,x,1.365,-.454,.706,1.104,.012);
    for(let j=0;j<6;j++)box(root,teal,x+(j-2.5)*.116,1.365,-.464,.113,1.093,.014);
    box(root,raised,x,1.36,-.471,.782,.089,.025,.007);
    for(const y of [1.02,1.7]) box(root,darkGold,x+.359,y,-.478,.105,.052,.022,.007);
    ball(root,gilt,x-.29,1.36,-.502,.036,.036,.035);
  }
  box(root,oak,0,1.327,-.017,2.533,.049,.56,.01);
  box(root,honey,0,1.335,.268,2.535,.057,.039,.007);
  box(root,gilt,0,1.339,.29,2.51,.011,.008);
  for(const x of [-1.224,-.417,.417,1.224]){
    rod(root,darkGold,[x,1.305,.201],[x,1.096,-.281],.019);
    box(root,oak,x,1.215,-.27,.044,.217,.068);
    rod(root,gilt,[x,1.364,.235],[x,1.437,.235],.009);
    ball(root,gilt,x,1.442,.235,.017,.017,.017,7,4);
  }
  rod(root,gilt,[-1.23,1.421,.235],[1.23,1.421,.235],.007);
  // Bread colour is baked into vertices, darkening at the foot and shoulders.
  function bread(parent,x,y,z,w,h,d,yaw=0,tilt=0,long=false) {
    const p=frame(parent,x,y,z); p.rotation.set(tilt,yaw,0,'YXZ');
    const b=ball(p,loaf,0,0,0,w,h,d,13,8);
    const geo=b.geometry, pos=geo.attributes.position, colors=[];
    for(let i=0;i<pos.count;i++){
      const v=pos.getY(i);
      const c=new THREE.Color(0x9c3f15).lerp(new THREE.Color(0xe88123),Math.min(1,(v+1)*1.2));
      c.lerp(new THREE.Color(0xbc4b13),Math.max(0,v-.22));
      colors.push(c.r,c.g,c.b);
    }
    geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    const cuts=long?5:3;
    for(let i=0;i<cuts;i++){
      const t=(i-(cuts-1)*.5)*(long?.285:.46);
      const cp=frame(p,w*t,h*Math.sqrt(1-t*t)*.912,0);
      cp.rotation.z=-Math.atan(h/w*t/Math.sqrt(1-t*t));
      ball(cp,slash,0,0,0,w*(long?.052:.089),h*.124,d*.64*(1-.4*t*t),7,5).rotation.y=.49;
    }
  }
  function tray(x,y,w) {
    const t=frame(root,x,y,0);
    box(t,red,0,.021,0,w,.041,.479,.012);
    box(t,cream,0,.04,0,w-.043,.014,.431,.005);
    box(t,gilt,0,.026,.238,w-.028,.009,.008);
    return t;
  }
  const upper=tray(-.822,1.352,.764);
  bread(upper,0,.155,-.1,.306,.12,.14,-.11,.41);
  bread(upper,-.153,.138,.117,.161,.104,.117,-.26,.62);
  bread(upper,.164,.138,.119,.15,.103,.105,.13,.6);
  bread(upper,-.026,.322,-.011,.246,.107,.149,-.17,.49);
  const lower=tray(.015,.754,.784);
  for(let j=0;j<2;j++)for(let i=-1;i<=1;i++){
    bread(lower,.235*i,.128+j*.035,.113-.22*j,.113,.084,.11,.3*i,.68);
  }
  for(let i of [-1,1]) bread(lower,.119*i,.258,0,.121,.085,.116,-.3*i,.52);
  // Tall loaves lean against the lip of a bound willow tub.
  const bin=frame(root,.827,1.352,-.035);
  disc(bin,weft,0,.099,0,.147,.198,.207,18);
  for(let j=0;j<5;j++)disc(bin,cane,0,.032+j*.042,0,.159+j*.013,.02,.163+j*.013,18);
  for(let j=0;j<13;j++) {
    const a=2*j*PI/13;
    rod(bin,weft,[.15*Math.cos(a),.01,.15*Math.sin(a)],[.211*Math.cos(a),.21,.211*Math.sin(a)],.008,.008,6);
  }
  [[-.095,-.056,.326,.41],[.093,-.06,.329,-.46],[0,-.117,.321,-.03],[-.065,.089,.277,.195],[.066,.079,.281,-.257]].forEach(([x,z,h,a],i)=>{
    const baguette=frame(bin,x,h-.029,z);
    baguette.rotation.z=a;
    baguette.rotation.x=i>2?.116:-.098;
    baguette.rotation.y=(i-2)*.04;
    const q=frame(baguette); q.rotation.z=PI/2;
    bread(q,0,0,0,h,.055,.057,0,1.57,true);
  });
  // Cake on a flared ceramic stand with a piping border and glacé cherries.
  const cake=frame(root,.004,1.352,0);
  disc(cake,china,0,.014,0,.117,.028,.102);
  disc(cake,china,0,.089,0,.052,.126,.032);
  disc(cake,china,0,.15,0,.075,.044,.228);
  disc(cake,gilt,0,.174,0,.23,.009);
  disc(cake,cocoa,0,.267,0,.182,.178);
  disc(cake,icing,0,.262,0,.184,.033);
  disc(cake,jam,0,.283,0,.183,.012);
  disc(cake,icing,0,.365,0,.187,.047,.182);
  for(let i=0;i<14;i++){
    const a=2*PI*i/14;
    ball(cake,icing,.164*Math.cos(a),.383,.164*Math.sin(a),.041,.023,.036,8,5);
    if(i%2) ball(cake,jam,.14*Math.cos(a),.408,.14*Math.sin(a),.025,.025,.025,9,6);
  }
  // Bottom shelf: stacked batards and coffee-glazed buns.
  const batards=tray(-.816,.754,.767);
  for(let i=0;i<4;i++)bread(batards,(i%2-.5)*.013,.121+.114*Math.floor(i/2),.103-.207*(i%2),.333,.074,.109,.075*(i-2),.675,true);
  const rolls=tray(.831,.754,.725);
  for(let i=-1;i<=1;i++) for(let j=0;j<2;j++){
    const x=i*.213,z=j*.21-.101;
    ball(rolls,bun,x,.129,z,.108,.084,.106,10,6);
    ball(rolls,i===0?cocoa:icing,x,.182,z,.089,.041,.087,10,6);
    ball(rolls,jam,x,.222,z,.026,.021,.026,8,5);
  }
  // Glazing sits in puttied wooden rebates ahead of the display.
  for(const s of [-1,1]){
    box(root,teal,s*.433,1.365,.362,.044,1.26,.078,.007);
    box(root,gilt,s*.433,1.365,.405,.01,1.232,.009);
  }
  for(const x of [-.854,0,.854]){
    const pane=frame(root,x,1.37,.355);
    mesh(pane,new THREE.PlaneGeometry(.841,1.266),glass);
    for(const offset of [-.29,-.194]) {
      const w=offset<-.2?.06:.015;
      plaque(pane,glint,[[offset,.142],[offset+.219,.582],[offset+.219+w,.582],[offset+w,.142]],.001,.0002);
    }
  }
  return assemble();
}

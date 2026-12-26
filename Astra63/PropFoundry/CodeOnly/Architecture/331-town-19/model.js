import * as THREE from 'three';

// Straight 4 m cornice. Butt joints at X = ±2 m. Anchor the back face
// (Z = -0.42) to the facade. Bottom of the bed mould is Y = 0.
export const view=[.54,.15,1];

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

  root.name = 'Limestone modillion cornice';

  // One continuous field of mineral flecks and washed bands across the courses.
  function grain() {
    if(typeof document==='undefined')return null;
    let s=310719;
    const rand=()=> (s=Math.imul(s,1664525)+1013904223>>>0)/4294967296;
    const fields=[4,13,33,73,183].map(n=>{
      const v=Array.from({length:n*n},()=>rand()-.5);
      return (u,w)=>{
        const a=u*n,b=w*n,i=Math.floor(a),j=Math.floor(b);
        const f=(x,y)=>v[((x+n)%n)+((y+n)%n)*n];
        return THREE.MathUtils.lerp(
          THREE.MathUtils.lerp(f(i,j),f(i+1,j),a-i),
          THREE.MathUtils.lerp(f(i,j+1),f(i+1,j+1),a-i),b-j);
      };
    });
    const [coarse,mid,fine,small,speck]=fields;
    const c=document.createElement('canvas');c.width=1024;c.height=512;
    const ctx=c.getContext('2d'),p=ctx.createImageData(1024,512);
    for(let j=0;j<512;j++) for(let i=0;i<1024;i++){
      const u=i/1024,v=j/512,k=(j*1024+i)*4;
      const cloud=coarse(u,v)*19+mid(u,v)*21+fine(u,v)*16+small(u,v)*11;
      const bed=coarse(u,v)*.18;
      const pore=rand()<.014?rand()*43:0;
      const a=208+cloud+speck(u,v)*21+fine(u,v*4+bed)*11+rand()*18-pore;
      p.data[k]=a;p.data[k+1]=a+2;p.data[k+2]=a+2+cloud*.22;p.data[k+3]=255;
    }
    ctx.putImageData(p,0,0);
    const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;
    t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;
  }
  const texture=grain();
  function limestone(name,color){
    const m=mat(name,color,.91);m.map=texture;m.userData.meters=[2.34,1.17];return m;
  }
  const stone=limestone('Honed Portland limestone',0xe1c9a4),
        chalk=limestone('Newly cut arrises',0xf6ddb6),
        fossil=limestone('Shelly limestone',0xd9bc94),
        buff=limestone('Sun-washed coping',0xebd5b0),
        honey=limestone('Honey-coloured oolite',0xccab80),
        under=limestone('Sheltered stone',0xb39671),
        old=limestone('Weathered relief',0x9d805d),
        stain=limestone('Rain-darkened grooves',0x746553),
        mortar=limestone('Lime mortar bed',0x847763);

  // A moulding section is drawn as a list of (projection Z, elevation Y).
  function section(m,x,width,profile,b=.004){
    const outline=new THREE.Shape(profile.map(([z,y])=>new THREE.Vector2(-z,y)));
    const g=new THREE.ExtrudeGeometry(outline,{depth:width-2*b,bevelEnabled:b>0,
      bevelSegments:1,bevelThickness:b,bevelSize:b,curveSegments:4});
    g.rotateY(pi/2);add(g,m,x-width/2+b,0,0);
  }
  function course(ms,front,cuts=[-2,-1,0,1,2],b=.003){
    const p=[[-.42+b,front[0][1]],...front,[-.42+b,front.at(-1)[1]]];
    const msList=Array.isArray(ms)?ms:[ms];
    for(let j=0;j<cuts.length-1;j++){
      const x0=cuts[j]+(j?.0018:0),x1=cuts[j+1]-(j===cuts.length-2?0:.0018);
      section(msList[j%msList.length],(x0+x1)/2,x1-x0,p,b);
      if(j) section(mortar,cuts[j],.009,p.map(([z,y])=>[z>-.398?z-.009:z+.008,y]),0);
    }
  }
  function disc(m,x,y,z,r,d,n=24){
    add(new THREE.CylinderGeometry(r,r,d,n).rotateX(pi/2),m,x,y,z);
  }
  function ring(m,x,y,z,r,t,n=24) {
    add(new THREE.TorusGeometry(r,t,6,n),m,x,y,z);
  }
  function facet(m,...triangles) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(triangles.flat(2),3));
    g.computeVertexNormals();add(g,m);
  }
  const staggered=[-2,-1.5,-.5,.5,1.5,2];
  // Bed mould and fillet. The backing thickness changes with each course.
  course([stone,fossil,buff],[[.009,.003],[.009,.051],[-.019,.059],[-.041,.079],[-.058,.108],[-.064,.131]],staggered);
  course(old,[[-.07,.134],[-.07,.15]]);
  course(chalk,[[-.014,.151],[-.007,.166],[-.018,.184]]);
  course([honey,fossil,honey,under,fossil],[[-.082,.185],[-.082,.517]],staggered);
  course(old,[[-.059,.515],[-.059,.538]]);
  course(stone,[[.016,.535],[.019,.567],[.032,.589],[.061,.603],[.106,.61]],staggered);
  course(honey,[[.144,.608],[.144,.743]]);
  box(stain,0,.677,.148,3.995,.129,.009);
  course(honey,[[.249,.745],[.274,.765],[.306,.777],[.357,.782]],staggered);
  // The corona has an actual underside drip groove.
  course([stone,buff,fossil,stone],[[.289,.783],[.29,.796],[.308,.804],[.32,.799],[.331,.779],[.369,.779],[.369,.851],[.36,.867]]);
  course(old,[[.285,.869],[.285,.891]],staggered);
  course([buff,stone],[[.353,.889],[.364,.897],[.366,.907],[.36,.919],[.343,.929]]);
  course([stone,fossil,buff,stone],[[.305,.928],[.307,.95],[.319,.973],[.341,.985],[.367,.996],[.385,1.012],[.39,1.042]]);
  // Sloping wash above the cyma recta, with a bevel at the leading edge.
  for(let i=0;i<4;i++){
    section([buff,stone,buff,chalk][i],i-1.5,.999,
      [[-.416,1.042],[.411,1.042],[.416,1.052],[.416,1.085],[.4,1.093],[-.416,1.135]],.004);
  }

  for(let i=0;i<24;i++) {
    const x=(i+.5)/6-2;
    section(i%7===0?fossil:stone,x,.117,
      [[.125,.615],[.254,.615],[.269,.632],[.269,.747],[.125,.747]],.005);
  }

  // Relief-cut wheel flowers and lance leaves between the brackets.
  function relief(x,y,z,a,w,h,high) {
    const v=(u,t,d)=>[x+u*Math.cos(a)-t*Math.sin(a),y+u*Math.sin(a)+t*Math.cos(a),z+d];
    const p=v(0,0,0),l=v(-w,h*.58,.006),r=v(w,h*.58,.006),
      L=v(-w*.73,h*.884,.007),R=v(w*.73,h*.884,.007),
      tip=v(0,h,0),rib=v(0,h*.587,high),end=v(0,h*.898,high*.55);
    facet(buff,[p,r,rib],[rib,r,R],[rib,R,end],[end,R,tip]);
    facet(stone,[l,p,rib],[l,rib,L],[L,rib,end],[L,end,tip]);
    facet(honey,[p,l,L],[L,tip,p],[tip,R,p],[R,r,p]);
  }
  function rosette(x){
    const y=.351;
    disc(old,x,y,-.073,.158,.025,32);
    ring(stone,x,y,-.045,.145,.013,32);
    disc(under,x,y,-.05,.134,.025);
    for(let j=0;j<8;j++) relief(x,y,-.035,pi*j/4,.036,.125,.051);
    disc(honey,x,y,.003,.047,.031);
    add(new THREE.SphereGeometry(.039,12,7).scale(1,1,.71),chalk,x,y,.023);
    for(let s of [-1,1]){
      for(let k=-1;k<=1;k++) relief(x+.156*s,y,-.071,-s*(pi/2+k*.604),.034,k?.144:.155,.039);
    }
  }
  for(const x of [-1,0,1])rosette(x);
  // The ends carry matching half sprays, allowing straight runs to repeat.
  for(let s of [-1,1])for(let k=-2;k<=2;k++){
    relief(s*1.98,.352,-.067,s*(pi/2+k*.422),.037,k===0?.224:Math.abs(k)===1?.198:.149,.047);
  }
  function scroll(x) {
    // Turned double volute set into the side of each modillion.
    const strand=[];
    for(let i=0;i<=14;i++){
      const u=i/14,t=2.24+(1-u)*2.32*pi,r=.006+u*.05;
      strand.push(vec(x,.226+Math.sin(t)*r,.021+Math.cos(t)*r));
    }
    for(const [z,y] of [[.046,.316],[.098,.359],[.152,.382],[.197,.386]])
      strand.push(vec(x,y,z));
    for(let i=0;i<=16;i++){
      const u=i/16,t=5.155+u*2.43*pi,r=.073-u*.067;
      strand.push(vec(x,.452+Math.sin(t)*r,.211+Math.cos(t)*r));
    }
    const curve=new THREE.CatmullRomCurve3(strand);
    add(new THREE.TubeGeometry(curve,43,.011,5,false),chalk);
    for(const [y,z,r] of [[.226,.021,.014],[.453,.211,.02]])
      add(new THREE.SphereGeometry(r,8,5),honey,x,y,z);
  }
  function corbel(x) {
    const body=[[-.109,.193],[-.046,.17],[.011,.16],[.052,.169],[.077,.193],[.085,.228],
      [.086,.251],[.102,.281],[.132,.311],[.166,.33],[.218,.342],[.26,.354],[.294,.378],
      [.312,.415],[.312,.463],[.298,.499],[.275,.526],[.235,.549],[-.109,.549]];
    section(stone,x,.272,body,.007);
    for(let s of [-1,1]) {
      const a=x+s*.14;
      section(honey,a,.012,body.map(([z,y])=>[.1+(z-.1)*.91,.356+(y-.356)*.89]),.002);
      scroll(x+s*.15);
    }
    // Three flutes turn up underneath the projecting nose.
    for(let j=-1;j<=1;j++) {
      const run=body.slice(2,16);
      const outline=[...run.map(([z,y])=>[z+.011,y-.009]),...run.slice().reverse().map(([z,y])=>[z-.01,y+.007])];
      section(j?buff:chalk,x+j*.079,j?.034:.042,outline,.002);
    }
    const y=.44;
    disc(honey,x,y,.321,.064,.024,16);
    ring(chalk,x,y,.338,.053,.009,16);
    disc(buff,x,y,.339,.034,.014,16);
    section(honey,x,.293,[[-.093,.523],[.248,.523],[.274,.538],[.282,.555],[-.093,.555]],.004);
    section(buff,x,.336,[[-.114,.559],[.307,.559],[.32,.586],[.32,.61],[-.114,.61]],.006);
    section(stone,x,.31,[[.056,.609],[.207,.609],[.207,.627],[.056,.627]],.002);
  }
  for(let i=0;i<4;i++)corbel(i-1.5);
  return finish();
}

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.355,.192,1];

export function createProp(){
  const root=new THREE.Group(), pi=Math.PI;
  root.name='Quayside saloon • double swinging doors';
  let frame=root;
  const enamel=(name,color,r=.53,metalness=0)=>new THREE.MeshStandardMaterial({name,color,roughness:r,metalness});
  const post=enamel('Bottle green jamb paint',0x19504c),
    border=enamel('Chamfered green lining',0x367968),
    dark=enamel('Jamb shadow green',0x163938),
    bronze=enamel('Bronze pivot bushings',0x895124,.39,.65),
    brass=enamel('Waxed brass rub plates',0xd69845,.31,.7),
    polished=enamel('Polished brass rims',0xefd285,.3,.76),
    steel=enamel('Blued steel screws',0x263036,.38,.63),
    oak=enamel('Honey oak stiles',0xb86732,.47),
    worn=enamel('Worn edge of the rail',0xd98747,.48),
    red=enamel('Oiled mahogany rails',0x914326,.47),
    heart=enamel('End grain and recessed walnut',0x51281d,.62),
    medium=enamel('Russet oak louvres',0xa5562b,.5);

  // A single local grain field. Longitude is the long direction of each wooden part.
  if(typeof document!=='undefined'){
    const c=document.createElement('canvas'); c.width=256;c.height=512;
    const ctx=c.getContext('2d');ctx.fillStyle='#fbf6ef';ctx.fillRect(0,0,c.width,c.height);
    let seed=93023;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    for(let i=0;i<248;i++){
      const x0=rand()*256, y0=rand()*850-414, l=30+rand()*465;
      ctx.beginPath();
      for(let j=0;j<=16;j++){
        const y=y0+j*l/16;
        const x=x0+Math.sin(y*.017+x0*.018)*2.4+Math.sin(y*.043+x0*.064)*1.2+rand()*.64;
        ctx.lineTo(x,y);
      }
      ctx.strokeStyle='rgba(89,40,19,'+(.035+rand()*.127)+')';
      ctx.lineWidth=.53+rand()**4*3;ctx.stroke();
    }
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
    t.wrapS=t.wrapT=THREE.MirroredRepeatWrapping;t.anisotropy=4;
    for(const m of [oak,red,worn,medium,heart])m.map=t;
  }
  function add(g,m,x,y,z,across=false){
    const o=new THREE.Mesh(g,m);
    if(m.map){
      const p=g.attributes.position,uv=g.attributes.uv;
      for(let i=0;i<p.count;i++){
        const u=p.getX(i)+x,v=p.getY(i)+y,t=p.getZ(i);
        uv.setXY(i,((across?v:u)+.76*t)*3.8,(across?u:v)*1.36);
      }
    }
    frame.add(o);o.position.set(x,y,z);return o;
  }
  function turn(x,a,fn){
    const parent=frame;
    frame=new THREE.Group();parent.add(frame);frame.rotation.y=a;frame.position.x=x;
    fn();frame=parent;
  }
  const block=(m,x,y,z,w,h,d,r=0)=>add(r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),m,x,y,z,w>h);
  function shape(m,points,z,d,b=.003,horiz=true){
    const s=new THREE.Shape(points.map(p=>new THREE.Vector2(...p)));
    const g=new THREE.ExtrudeGeometry(s,{bevelEnabled:b>0,depth:d,bevelSize:b,bevelThickness:b,bevelSegments:1});
    return add(g,m,0,0,z-d/2,horiz);
  }
  const lathe=(m,x,z,points,n=14)=>add(new THREE.LatheGeometry(points.map(p=>new THREE.Vector2(...p)),n),m,x,0,z);
  const disc=(m,x,y,z,r,d,n=12)=>{
    const o=add(new THREE.CylinderGeometry(r,r,d,n),m,x,y,z);o.rotation.x=pi/2;return o;
  };
  const bevelPanel=(m,x,y,z,w,h,d,k,b=.002)=>shape(m,
    [[x-w/2+k,y-h/2],[x+w/2-k,y-h/2],[x+w/2,y-h/2+k],[x+w/2,y+h/2-k],
     [x+w/2-k,y+h/2],[x-w/2+k,y+h/2],[x-w/2,y+h/2-k],[x-w/2,y-h/2+k]],z,d,b,w>h);
  const diamond=(m,x,y,z,w,h,d)=>shape(m,[[x-w/2,y],[x,y+h/2],[x+w/2,y],[x,y-h/2]],z,d,.002);
  function jamb(){
    const x=-.124;
    block(post,x,.916,0,.198,1.755,.222,.012);
    // Graduated plinths and a stepped cap on the fixed doorway uprights.
    for(const [m,y,w,h,d,r] of [
      [dark,.033,.255,.066,.278,.007],[border,.082,.248,.045,.268,.004],
      [post,.211,.231,.219,.254,.007],[dark,.337,.231,.038,.26,.006],
      [border,.376,.243,.041,.278,.009],[brass,.403,.228,.016,.253,.003],
      [dark,1.611,.214,.038,.239,.005],[border,1.654,.231,.056,.257,.007],
      [post,1.742,.228,.13,.252,.007],[brass,1.809,.254,.022,.276,.003],
      [dark,1.84,.277,.048,.296,.008],[border,1.881,.258,.042,.277,.008],
      [post,1.916,.197,.043,.219,.009]
    ])block(m,x,y,0,w,h,d,r);
    for(const s of [-1,1]){
      bevelPanel(dark,x,1.008,.112*s,.139,1.11,.01,.041);
      bevelPanel(border,x,1.008,.119*s,.113,1.077,.011,.035);
      bevelPanel(post,x,1.008,.125*s,.083,1.016,.01,.031);
      diamond(dark,x,1.742,.13*s,.153,.108,.011);
      diamond(brass,x,1.742,.141*s,.095,.067,.013);
      disc(polished,x,1.742,.153*s,.014,.013,10);
      bevelPanel(dark,x,.211,.13*s,.141,.141,.008,.023);
      bevelPanel(post,x,.211,.137*s,.11,.111,.006,.017);
    }
    lathe(brass,x,0,[[0,1.928],[.061,1.928],[.061,1.947],[.04,1.954],[.03,1.973],
      [.054,1.994],[.055,2.022],[.043,2.047],[.019,2.066],[0,2.071]],16);
  }
  function bearing(y){
    // The pin sits between the square post and the first stile. Split hinge knuckles
    // leave clearance for the opposing angles of the two swinging leaves.
    block(bronze,-.027,y,0,.07,.129,.103,.006);
    lathe(brass,0,0,[[0,y-.092],[.018,y-.087],[.018,y-.072],[.033,y-.064],
      [.033,y-.043],[.023,y-.043],[.023,y+.043],[.033,y+.043],[.033,y+.064],
      [.017,y+.071],[.017,y+.081],[0,y+.092]],12);
    lathe(bronze,0,0,[[0,y-.04],[.031,y-.04],[.031,y+.04],[0,y+.04]],12);
  }
  function hinge(y){
    block(bronze,.034,y,0,.049,.071,.069);
    for(const s of [-1,1]){
      const points=[[.029,y-.039],[.091,y-.039],[.12,y-.022],[.173,y-.012],[.19,y],[.173,y+.012],
        [.12,y+.022],[.091,y+.039],[.029,y+.039]];
      shape(brass,points,.052*s,.011,.002);
      for(const x of [.055,.106,.155])disc(steel,x,y,.062*s,.007,.007,8);
    }
  }
  function leaf(face){
    // The two rails are cut to matching ogees, flat at the butt joints.
    const ease=t=>{t=Math.min(1,Math.max(0,(t-.11)/.78));return t*t*(3-2*t);};
    const crest=x=>1.514+.278*ease(x/.751);
    const foot=x=>.466-.128*ease(x/.751);
    function curve(f,x0,x1,offset=0,n=20){
      return Array.from({length:n+1},(_,i)=>{
        const x=x0+(x1-x0)*i/n;return [x,f(x)+offset];
      });
    }
    const rail=(m,f,dy0,dy1,z,d,x0=.024,x1=.748)=>
      shape(m,[...curve(f,x0,x1,dy0),...curve(f,x1,x0,dy1)],z,d,.002);
    // Frame and field construction. The individual tilting slats can be seen from either side.
    for(const [a,b] of [[.025,.14],[.628,.747]]){
      shape(oak,[...curve(foot,a,b,.008,4),...curve(crest,b,a,-.008,4)],0,.078,.007,false);
    }
    shape(red,[[.141,1.365],[.626,1.365],...curve(crest,.626,.141,-.011)],0,.068,.004);
    shape(red,[...curve(foot,.141,.626,.012),[.626,.557],[.141,.557]],0,.068,.004);
    block(oak,.383,.893,0,.49,.102,.083,.005);
    block(heart,.383,.695,0,.492,.31,.06,.004);
    for(let i=0;i<8;i++){
      const y=.971+i*.053;
      const o=block(i%3===0?oak:medium,.383,y,0,.504,.061,.029,.005);
      o.rotation.x=-.666*face;
      const bead=block(worn,.383,y+.019,-.019*face,.489,.009,.008);
      bead.rotation.x=-.666*face;
    }
    for(const s of [-1,1]){
      rail(oak,crest,0,-.071,.043*s,.019);
      rail(worn,crest,.004,-.014,.052*s,.012);
      rail(brass,crest,-.05,-.06,.056*s,.008);
      rail(oak,foot,0,.058,.043*s,.019);
      rail(worn,foot,.005,.019,.052*s,.014);
      rail(heart,foot,.044,.054,.054*s,.009);
      // Sunburst marquetry in the high end of the top rail.
      const x=.51,y=1.451;
      for(let j=0;j<5;j++){
        const a=.99+j*.423, l=[.147,.219,.185,.163,.122][j];
        const ray=(r,a)=>[x+r*Math.cos(a),y+r*Math.sin(a)];
        shape(worn,[ray(.011,a-.046),ray(l*.77,a-.105),ray(l,a),ray(l*.77,a+.105),ray(.011,a+.046)],s*.035,.006,.001);
      }
      disc(heart,x,y+.008,s*.042,.052,.012,20);
      disc(brass,x,y+.008,s*.049,.042,.011,20);
      disc(polished,x,y+.008,s*.057,.019,.012,14);
      for(const xx of [.14,.626]){
        block(heart,xx,1.156,.033*s,.036,.472,.016);
        block(worn,xx,1.156,.045*s,.019,.474,.014);
      }
      for(const yy of [.938,1.378]){
        block(heart,.383,yy,.038*s,.497,.046,.024);
        block(worn,.383,yy,.051*s,.515,.019,.019);
      }
      bevelPanel(red,.383,.694,s*.039,.436,.271,.023,.037,.004);
      bevelPanel(oak,.383,.694,s*.051,.393,.228,.022,.031,.005);
      bevelPanel(red,.383,.694,s*.066,.356,.185,.009,.023,.002);
      diamond(heart,.383,.694,s*.073,.254,.142,.008);
      diamond(worn,.383,.694,s*.082,.209,.112,.011);
      diamond(red,.383,.694,s*.089,.156,.077,.009);
      disc(brass,.383,.694,s*.098,.021,.009);
      // Paired hand-worn push plates, countersunk screws and protective edge bead.
      const u=.688;
      bevelPanel(heart,u,1.082,s*.048,.091,.367,.013,.022);
      bevelPanel(brass,u,1.082,s*.055,.079,.349,.011,.021);
      bevelPanel(polished,u,1.082,s*.061,.05,.282,.006,.013);
      for(const yy of [.93,1.234])disc(steel,u,yy,s*.064,.007,.009,8);
      block(worn,.74,1.064,.043*s,.012,1.314,.009);
    }
    hinge(.604);hinge(1.318);
  }
  for(const side of [-1,1])turn(side*.763,side===-1?0:pi,()=>{
    jamb();bearing(.604);bearing(1.318);
    turn(0,side===-1?-.19:-.074,()=>leaf(-side));
  });
  root.updateMatrixWorld(true);
  const batches=new Map();
  root.traverse(o=>{
    if(!o.isMesh)return;
    const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry;
    g.applyMatrix4(o.matrixWorld);
    if(!batches.has(o.material))batches.set(o.material,[]);
    batches.get(o.material).push(g);
  });
  root.clear();
  for(const [m,geos] of batches)root.add(new THREE.Mesh(mergeGeometries(geos),m));
  return root;
}

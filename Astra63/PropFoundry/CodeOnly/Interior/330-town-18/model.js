import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.51,.485,1];

export function createProp(){
  const root=new THREE.Group(), pi=Math.PI;
  root.name='Victorian public bar with three draught taps';
  let frame=root;
  const finish=(name,color,roughness=.52,metalness=0)=>new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  const mahogany=finish('Dark rubbed mahogany',0x713623,.46),
    walnut=finish('Cuban mahogany veneer',0xa7522a,.42),
    oak=finish('Golden oak mouldings',0xc57b3f,.43),
    wood=finish('French polished bar top',0xb4602d,.35),
    shadow=finish('Oiled walnut recesses',0x43261f,.65),
    enamel=finish('Petrol green lacquer',0x23554e,.42),
    edge=finish('Green painted bevel',0x367366,.45),
    pine=finish('Shadowed green panels',0x133733,.46),
    bronze=finish('Dark bronze foundry work',0x805029,.4,.58),
    brass=finish('Antique brass',0xd49b46,.33,.71),
    gold=finish('Bright brass hand wear',0xf5c567,.27,.78),
    copper=finish('Burnished copper',0xb55b33,.37,.64),
    iron=finish('Blackened grate iron',0x323737,.54,.38),
    cream=finish('Warm white porcelain',0xf0d6a6,.25),
    red=finish('Oxide red porcelain',0xb53825,.24),
    teal=finish('Green porcelain',0x237674,.22),
    pewter=finish('Satin pewter',0x939a96,.34,.71),
    ale=finish('Dark malt ale',0x592813,.21);
  let seed=42265;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  if(typeof document!=='undefined'){
    // Long fibres bend around the knots. Narrower interrupted lines break up the gloss.
    const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=384;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#fdf9f3';ctx.fillRect(0,0,1024,384);
    for(let i=0;i<490;i++){
      const y0=rand()*415-13,x0=rand()*1960-981,len=rand()*1420+120;
      ctx.beginPath();
      for(let x=x0;x<x0+len;x+=16){
        const r=Math.exp(-((x-650)**2/17000+(y0-110)**2/2100));
        const y=y0+Math.sin(x*.016-y0*.027)*2.78+Math.sin(.011*x+.021*y0)*2.1+.46*rand()+r*(y0-110)*.83;
        ctx.lineTo(x,y);
      }
      ctx.lineWidth=.4+rand()**4*3.7;
      ctx.strokeStyle='rgba(87,40,17,'+(.054+rand()*.178)+')';ctx.stroke();
    }
    const t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;
    t.wrapS=t.wrapT=THREE.MirroredRepeatWrapping;t.anisotropy=4;
    for(const m of [wood,mahogany,oak,walnut,shadow])m.map=t;
  }
  function place(g,m,x=0,y=0,z=0,grain='x'){
    if(m.map){
      const p=g.attributes.position,a=g.attributes.uv;
      for(let i=0;i<p.count;i++){
        const X=p.getX(i)+x,Y=p.getY(i)+y,Z=p.getZ(i)+z;
        const across=grain==='x'?Y+Z:grain==='y'?X+Z:X+Y;
        const along=grain==='x'?X:grain==='y'?Y:Z;
        a.setXY(i,along*.63+.39,across*1.78);
      }
    }
    const obj=new THREE.Mesh(g,m);obj.position.set(x,y,z);frame.add(obj);return obj;
  }
  function local(x,y,z,a,draw){
    const f=frame;frame=new THREE.Group();f.add(frame);
    frame.position.set(x,y,z);frame.rotation.y=a;draw();frame=f;
  }
  const box=(m,x,y,z,w,h,d,r=0)=>place(r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),m,x,y,z,h>w&&h>d?'y':d>w?'z':'x');
  const lathe=(m,x,y,z,profile,n=16)=>place(new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),n),m,x,y,z);
  function tube(m,points,r,n=12,sides=8){
    const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
    return place(new THREE.TubeGeometry(curve,n,r,sides,false),m);
  }
  function pin(m,x,y,z,r,h,axis='y',n=14){
    const obj=place(new THREE.CylinderGeometry(r,r,h,n),m,x,y,z);
    if(axis==='x')obj.rotation.z=pi/2;
    if(axis==='z')obj.rotation.x=pi/2;
    return obj;
  }
  function facet(m,x,y,z,w,h,d,r,b=.003){
    const pts=[[w/2-r,h/2],[w/2,h/2-r],[w/2,-h/2+r],[w/2-r,-h/2],[-w/2+r,-h/2],
      [-w/2,-h/2+r],[-w/2,h/2-r],[-w/2+r,h/2]];
    const sh=new THREE.Shape(pts.map(p=>new THREE.Vector2(...p)));
    const g=new THREE.ExtrudeGeometry(sh,{depth:d,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:1});
    return place(g,m,x,y,z-d/2,'y');
  }
  function lozenge(m,x,y,z,w,d=.012){
    const b=box(m,x,y,z,w,w,d);b.rotation.z=pi/4;
  }
  // Joinery wraps the ends. An open carcass behind the panels leaves room for working shelves.
  box(shadow,0,.048,0,3.108,.096,.707,.01);
  box(mahogany,0,.123,0,3.167,.076,.762,.011);
  box(oak,0,.167,0,3.196,.026,.788,.006);
  box(bronze,0,.02,0,3.143,.04,.742,.006);
  box(shadow,0,.553,.278,3.061,.792,.098);
  box(enamel,0,.559,.323,3.118,.762,.045);
  box(mahogany,0,.948,.006,3.17,.117,.757,.01);
  box(bronze,0,.98,0,3.222,.032,.813,.008);
  box(shadow,0,1.007,0,3.313,.046,.891,.009);

  function field(x,w){
    facet(pine,x,.541,.349,w,.708,.026,.026);
    facet(edge,x,.541,.364,w-.048,.66,.027,.043,.006);
    facet(brass,x,.541,.379,w-.074,.634,.013,.043,.002);
    facet(enamel,x,.541,.387,w-.099,.608,.017,.04,.005);
    facet(pine,x,.541,.392,w-.147,.553,.023,.057,.005);
    facet(walnut,x,.541,.402,w-.178,.517,.021,.045,.008);
    facet(mahogany,x,.541,.415,w-.212,.475,.013,.045,.006);
    facet(walnut,x,.541,.428,w-.246,.442,.013,.037,.007);
  }
  for(let j=0;j<4;j++)field((j-1.5)*.742,.628);
  for(let j=-2;j<=2;j++){
    const x=j*.742;
    box(mahogany,x,.547,.37,.129,.749,.106,.009);
    box(walnut,x,.546,.427,.089,.498,.035,.007);
    for(let i=-1;i<=1;i++)box(mahogany,x+i*.024,.55,.446,.011,.39,.009);
    for(const [m,y,w,h,z] of [[mahogany,.201,.168,.116,.429],[oak,.267,.156,.025,.435],
        [mahogany,.293,.128,.03,.427],[oak,.813,.153,.036,.454],[mahogany,.88,.163,.105,.447],
        [brass,.94,.165,.014,.461],[walnut,.968,.184,.042,.472]]){
      box(m,x,y,z-.033,w,h,.112,.005);
    }
    lozenge(brass,x,.88,.478,.055,.018);
    pin(gold,x,.88,.493,.013,.014,'z',10);
  }
  for(const s of [-1,1]){
    box(mahogany,1.506*s,.548,-.013,.096,.771,.726,.007);
    box(enamel,1.547*s,.535,0,.032,.708,.624);
    local(1.365*s,0,0,s*pi*.5,()=>{
      frame.scale.z=.574;
      field(0,.599);
    });
  }
  // Oak bullnose, a black shadow line, twin brass inlays and three wide planks.
  box(mahogany,0,1.04,.021,3.398,.077,.985,.027);
  box(brass,0,1.059,.021,3.412,.015,1.001,.007);
  box(oak,0,1.083,.021,3.44,.05,1.015,.023);
  box(wood,0,1.104,.021,3.411,.031,.992,.013);
  for(let i=-1;i<=1;i++){
    box(wood,0,1.118,.021+.278*i,3.265,.012,.275,.005);
  }
  for(const s of [-1,1]){
    box(brass,0,1.121,.021+s*.429,3.297,.007,.009);
    box(brass,s*1.645,1.121,.021,.01,.007,.852);
  }
  // Return bends let the foot rail meet the end stiles clear of a customer's shoes.
  pin(brass,0,.21,.646,.032,2.778,'x',24);
  for(const s of [-1,1]){
    const x=1.484*s;
    tube(brass,[[1.388*s,.21,.646],[1.423*s,.21,.642],[1.466*s,.21,.613],[x,.21,.56],[x,.21,.443]],.032,14,12);
    pin(bronze,x,.21,.471,.065,.031,'z');pin(gold,x,.21,.493,.05,.019,'z');
    pin(gold,s*1.342,.21,.646,.037,.044,'x');
    const u=.742*s;
    pin(brass,u,.21,.646,.044,.073,'x',16);
    pin(bronze,u,.21,.545,.025,.192,'z');
    pin(brass,u,.21,.464,.069,.025,'z');
    tube(bronze,[[u,.357,.427],[u,.34,.484],[u,.29,.52],[u,.223,.629]],.016,10);
    pin(gold,u,.357,.448,.041,.029,'z');
    for(const v of [-1,1])pin(gold,u+.038*v,.21,.646,.044,.01,'x');
  }

  // Bartender's side with open bottle bays, paneled cupboards and four baize-lined drawers.
  for(let i=-1;i<=1;i++)box(mahogany,.742*i,.557,-.044,.057,.758,.637,.005);
  for(let i=0;i<4;i++){
    const x=(i-1.5)*.742;
    box(mahogany,x,.804,-.051,.697,.195,.601);
    box(walnut,x,.804,-.348,.696,.172,.047,.009);
    box(mahogany,x,.804,-.375,.622,.11,.018,.006);
    for(const s of [-1,1])pin(brass,x+s*.092,.813,-.389,.024,.023,'z');
    tube(brass,[[x-.092,.813,-.397],[x-.086,.794,-.422],[x+.086,.794,-.422],[x+.092,.813,-.397]],.011,12);
    if(i===0||i===3){
      box(enamel,x,.441,-.329,.688,.503,.067,.007);
      facet(edge,x,.441,-.367,.592,.422,.023,.032);
      facet(pine,x,.441,-.381,.543,.377,.015,.03);
      facet(enamel,x,.441,-.39,.505,.346,.011,.03);
      const s=i===0?-1:1;
      for(const h of [.31,.563])box(bronze,x+s*.314,h,-.382,.075,.047,.038,.003);
      pin(brass,x-s*.218,.571,-.416,.028,.056,'z');
    }else{
      box(walnut,x,.441,-.036,.701,.035,.572,.006);
      for(const y of [.201,.485]){
        pin(brass,x,y,-.292,.008,.707,'x',8);
        for(const s of [-1,1])pin(bronze,x+.285*s,y-.023,-.292,.011,.057,'y',8);
      }
    }
  }

  // Three independent porcelain pull handles operate the brass draught font.
  // The pour nozzles and draining grille face the bartender.
  local(-.473,1.124,-.057,0,()=>{
    box(mahogany,0,.028,.012,1.093,.056,.25,.018);
    box(brass,0,.063,.012,1.069,.023,.24,.009);
    box(iron,0,.011,-.24,.913,.022,.205,.009);
    for(const s of [-1,1]){
      box(pewter,0,.026,-.241+s*.091,.926,.021,.014);
      box(pewter,.455*s,.026,-.241,.016,.02,.187);
      const x=.471*s;
      lathe(brass,x,0,0,[[0,.069],[.065,.069],[.065,.09],[.051,.098],[.046,.122],
        [.038,.134],[.038,.314],[.056,.342],[.056,.372],[.042,.391],[.044,.429],
        [.062,.44],[.063,.467],[.039,.489],[.028,.5],[0,.505]]);
      pin(copper,x,.216,0,.043,.136);
      pin(gold,x,.139,0,.048,.018);
      pin(gold,x,.293,0,.047,.02);
      lathe(gold,x,.499,0,[[0,0],[.027,0],[.042,.022],[.043,.045],[.032,.059],[0,.069]]);
    }
    for(let i=-15;i<=15;i++)box(pewter,.029*i,.024,-.241,.01,.012,.174);
    pin(copper,0,.389,0,.066,.964,'x',20);
    for(let i=-1;i<=1;i++){
      const x=i*.292,m=[red,cream,teal][i+1];
      pin(brass,x,.389,0,.082,.129,'x',20);
      for(const s of [-1,1])pin(gold,x+s*.073,.389,0,.077,.023,'x',16);
      pin(brass,x,.389,-.099,.04,.097,'z');
      pin(bronze,x,.389,-.153,.047,.041,'z');
      tube(gold,[[x,.389,-.169],[x,.388,-.2],[x,.371,-.229],[x,.343,-.236],[x,.31,-.236]],.023,10,10);
      pin(bronze,x,.308,-.236,.028,.034);
      pin(iron,x,.29,-.236,.017,.005);
      lathe(brass,x,.431,0,[[0,0],[.048,0],[.048,.027],[.026,.049],[.02,.112],[.036,.121],[.036,.135],[0,.135]]);
      lathe(m,x,.552,0,[[0,0],[.033,0],[.04,.021],[.032,.051],[.035,.09],[.049,.15],
        [.046,.176],[.031,.193],[0,.198]],18);
      pin(gold,x,.561,0,.04,.016);pin(gold,x,.743,0,.034,.018);
      pin(bronze,x,.389,.065,.075,.046,'z',20);
      pin(brass,x,.389,.092,.081,.024,'z',20);
      pin(m,x,.389,.107,.065,.019,'z',20);
      lozenge(i===0?copper:cream,x,.389,.119,.056,.012);
      pin(gold,x,.389,.129,.015,.012,'z',10);
    }
  });
  // A pair of handled measures on the serving side; rolled rims and cast feet.
  function tankard(x,z,a,m,filled){
    local(x,1.124,z,a,()=>{
      lathe(m,0,0,0,[[0,0],[.074,0],[.078,.006],[.077,.019],[.068,.026],[.068,.059],[.063,.164],
        [.069,.169],[.069,.181],[.059,.183],[.056,.174],[.058,.037],[0,.037]],22);
      for(const h of [.04,.148])pin(brass,0,h,0,h===.04?.071:.066,.009);
      tube(m,[[.064,.151,0],[.109,.15,0],[.131,.138,0],[.13,.071,0],[.108,.057,0],[.066,.052,0]],.012,14,8);
      if(filled)pin(ale,0,.159,0,.057,.012,'y',20);
    });
  }
  tankard(.816,.177,-.38,cream,true);
  tankard(1.085,.05,.91,pewter,false);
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

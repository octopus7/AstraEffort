import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Town wall module. Core x = ±2, z = ±0.125, y = 0..3 m. Street face +Z.
// Place adjoining walls at 4 m centres. Courses meet across both vertical cuts.
export const view = [ .405, .224, 1 ];

export function createProp(){
  const out=new T.Group(), groups=new Map(), pi=Math.PI;
  let seed=183710;
  const roll=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  function surface(name,color,roughness=.73,metalness=0,map=null){
    return new T.MeshStandardMaterial({color,name,roughness,metalness,map});
  }
  function texture(w,h,fn){
    if(typeof document==='undefined')return null;
    const canvas=document.createElement('canvas');
    canvas.width=w;canvas.height=h;
    fn(canvas.getContext('2d'),w,h);
    const map=new T.CanvasTexture(canvas);
    map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;
    return map;
  }
  // The facing bond is 16 stretchers by 30 courses, with dark fired headers.
  const common=texture(2048,1536,(c,w,h)=>{
    const reds=['#a75239','#b95741','#a95740','#a34e3a','#a45139','#b66045','#ab5539','#b35137','#ab553b','#b65e41','#a75039','#b95d45'];
    const beds=c.createLinearGradient(0,0,w/3,h);
    beds.addColorStop(0,'#b7a28b');beds.addColorStop(.7,'#bca189');beds.addColorStop(1,'#aa8b78');
    c.fillStyle=beds;c.fillRect(0,0,w,h);
    const pitch=h/30;
    for(let j=0;j<30;j++)for(let i=0;i<16;i++){
      const a=(i+(j%2)*.5)*128,b=j*pitch;
      const shade=reds[Math.floor(roll()*reds.length)],s=roll()*2;
      const nicks=Array.from({length:27},()=>[roll()*112,roll()*38,.8+roll()*5,.8+roll()*4]);
      for(const x of [a,a-w]){
        if(x<-128)continue;
        c.fillStyle='#623628'; c.beginPath();c.roundRect(x+1.5,b+1.8,124.5,46,4);c.fill();
        c.fillStyle=shade; c.beginPath();c.roundRect(x+3,b+2+s,122,43,3);c.fill();
        c.fillStyle='#ffce9266';c.fillRect(x+6,b+2+s,116,2);
        c.fillStyle='#ffd69f26';c.fillRect(x+3,b+6,2,36);
        c.fillStyle='#55181138';c.fillRect(x+5,b+42+s,117,2);
        for(const [u,v,l,t] of nicks){
          c.fillStyle=l>3?'#fac39620':'#5f231b35';c.fillRect(x+6+u,b+5+v,l,t);
        }
      }
    }
    const grade=c.createLinearGradient(0,0,0,h);
    grade.addColorStop(0,'#511d1680');grade.addColorStop(.08,'#8d422400');
    grade.addColorStop(.76,'#8d422400');grade.addColorStop(1,'#523c2a89');
    c.fillStyle=grade;c.fillRect(0,0,w,h);
  });
  const paper=texture(144,216,(c,w,h)=>{
    c.fillStyle='#ccbea0';c.fillRect(0,0,w,h);
    c.fillStyle='#b3a98f';c.fillRect(68,0,6,h);c.fillRect(60,0,2,h);c.fillRect(79,0,2,h);
    c.fillStyle='#a49e83';
    for(const x of [0,72,144]){
      c.save();c.translate(x,x===72?155:47);
      for(const sign of [-1,1]){c.beginPath();c.ellipse(sign*10,1,4,14,-sign*.68,0,pi*2);c.fill()}
      c.beginPath();c.ellipse(0,-12,4,13,0,0,pi*2);c.fill();c.fillRect(-2,7,4,11);
      c.restore();
    }
  });
  function grain(name,base){
    const map=texture(256,512,(c,w,h)=>{
      c.fillStyle=base;c.fillRect(0,0,w,h);
      for(let i=0;i<320;i++){
        const x=roll()*w,y=roll()*h;
        c.strokeStyle=roll()>.5?'#180e080e':'#fff0b60a';c.lineWidth=roll()*1.75+.4;
        c.beginPath();c.moveTo(x,y-172);c.bezierCurveTo(x-4,y-56,x+5,y,x+1,y+172);c.stroke();
      }
    });
    return surface(name,map?0xffffff:base,.58,0,map);
  }
  const brick=surface('Hand pressed red brick',common?0xffffff:0xa9533c,.92,0,common),
    liner=surface('Block printed sprig paper',paper?0xffffff:0xcaba99,.94,0,paper),
    iron=surface('Blacked iron',0x27383c,.45,.47), zinc=surface('Weathered bronze trim',0x617067,.55,.42),
    brass=surface('Burnished door brass',0xe0a052,.29,.7), oldBrass=surface('Oxidised brass',0x97622d,.45,.6),
    seam=surface('Deep joint',0x2b2a27), buff=surface('Cream sandstone',0xe3c59c),
    rose=surface('Warm freestone',0xd5a87b), sandstone=surface('Sawn step stone',0xc4ae93),
    stone=surface('Storm grey plinth',0x89786b,.92), brickTrim=surface('Dark rubbed brick',0x803829),
    lime=surface('Old ivory paint',0xf5dcb6,.53), aged=surface('Aged cream moulding',0xd9bd99,.64),
    dark=surface('Deep Brunswick green',0x123b36,.54), green=grain('Bottle green brushed enamel','#1d5348'),
    panel=grain('Freshly rubbed panel','#2c6658'), fir=grain('Waxed softwood','#7f5036'),
    walnut=surface('Stained walnut trim',0x543423,.49), oak=surface('Oiled oak rails',0x9c623b,.56);
  const finalise=()=>{
    for(const [m,geoms] of groups){
      const mesh=new T.Mesh(mergeGeometries(geoms),m);
      mesh.name=m.name;out.add(mesh);
    }return out;
  };
  function put(m,geo,x=0,y=0,z=0,rx=0,ry=0,rz=0){
    const g=geo.index?geo.toNonIndexed():geo;
    g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z);
    if(m===brick||m===liner){
      const {position:p,normal:n,uv}=g.attributes;
      for(let i=0;i<p.count;i++){
        const X=Math.abs(n.getX(i))>.65?p.getZ(i):p.getX(i);
        const Y=Math.abs(n.getY(i))>.65?p.getZ(i):p.getY(i);
        uv.setXY(i,m===brick?X/4+.5:X/.24,m===brick?Y/3:Y/.36);
      }
    }
    if(!groups.has(m))groups.set(m,[]);
    groups.get(m).push(g);
  }
  function box(m,x,y,z,w,h,d,r=0,az=0,ax=0){
    put(m,r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),x,y,z,ax,0,az);
  }
  function round(m,x,y,z,r,h,n=16,ax=pi/2,az=0){
    put(m,new T.CylinderGeometry(r,r,h,n),x,y,z,ax,0,az);
  }
  function ball(m,x,y,z,r){
    put(m,new T.SphereGeometry(r,14,8),x,y,z);
  }
  function tube(m,points,r,steps=18){
    put(m,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a))),steps,r,7,false));
  }
  function solid(m,pts,z,d,bevel=0,x=0,y=0){
    const form=new T.Shape(pts.map(p=>new T.Vector2(...p)));
    put(m,new T.ExtrudeGeometry(form,{depth:d,bevelEnabled:!!bevel,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1}),x,y,z);
  }
  function wall(form) {
    for(const [m,z,d] of [[brick,-.098,.223],[liner,-.125,.027]]){
      put(m,new T.ExtrudeGeometry(form,{depth:d,bevelEnabled:false}),0,0,z);
    }
    for(let j=0;j<16;j++)box(brickTrim,(j-7.5)*.25,2.895,.139,.122,.085,.055);
    box(rose,0,2.97,.145,4,.06,.07);
    box(walnut,0,2.952,-.155,4,.096,.06);
    box(oak,0,2.9,-.142,4,.039,.034);
  }
  function dado(a,b,h){
    const x=(a+b)*.5,w=b-a;
    box(stone,x,.114,.15,w,.228,.065);
    box(sandstone,x,.248,.145,w,.043,.124);
    box(brickTrim,x,.3,.138,w,.058,.043);
    box(walnut,x,h*.5,-.134,w,h,.018);
    const n=Math.ceil(w/.131);
    for(let j=0;j<n;j++)box(fir,a+(j+.5)*w/n,h*.5,-.151,w/n-.006,h-.031,.023);
    box(walnut,x,.062,-.159,w,.124,.062);
    box(oak,x,.137,-.161,w,.036,.067);
    box(oak,x,h-.048,-.163,w,.087,.054);
    box(walnut,x,h+.016,-.17,w,.048,.092);
  }

  out.name='Fanlight entrance with a tiled stoop';
  const spring=2.192;
  function ellipse(a,b,from=0,to=pi,steps=32){
    return Array.from({length:steps+1},(_,i)=>{
      const t=from+(to-from)*i/steps;
      return [Math.cos(t)*a,spring+Math.sin(t)*b];
    });
  }
  const shell=new T.Shape([[-2,0],[-.625,0],...ellipse(.625,.445,pi,0),[.625,0],[2,0],[2,3],[-2,3]].map(a=>new T.Vector2(...a)));
  wall(shell);
  dado(-2,-.625,.936);dado(.625,2,.936);
  const ring=(m,rx,ry,X,Y,z,d,from=0,to=pi,n=32,r=0)=>{
    solid(m,[...ellipse(rx,ry,from,to,n),...ellipse(X,Y,to,from,n)],z,d,r);
  };
  // Limestone archivolt. Alternating bed lengths carry through to the jambs.
  ring(brickTrim,.615,.433,.838,.648,.11,.045);
  for(let k=0;k<13;k++){
    const crown=k===6, angle=pi/13;
    ring(crown?buff:k%3===1?rose:buff,crown?.591:.628,crown?.397:.448,
      crown?.881:.812,crown?.709:.627,.128,crown?.173:.108,
      k*angle+.012,(k+1)*angle-.012,3,.004);
  }
  for(const s of [-1,1]){
    box(rose,s*.722,1.115,.146,.19,2.136,.097);
    for(let i=0;i<7;i++){
      const w=i%2?.202:.17;
      box(i%2?buff:rose,s*(.627+w/2),.537+i*.23,.167,w,.223,.132,.007);
    }
    box(sandstone,s*.733,.197,.166,.257,.394,.238,.01);
    box(buff,s*.737,.387,.171,.286,.079,.271,.009);
    box(buff,s*.731,2.061,.17,.255,.122,.23,.01);
    box(rose,s*.731,2.137,.184,.286,.049,.267,.007);
    box(buff,s*.73,2.188,.19,.326,.067,.299,.008);
    box(lime,s*.572,1.195,.007,.107,2.009,.262,.01);
    box(aged,s*.59,1.171,.125,.064,1.961,.047,.006);
    box(dark,s*.527,1.179,.047,.035,1.959,.119,.004);
    box(walnut,s*.614,1.11,-.139,.145,2.22,.063,.009);
    box(oak,s*.672,1.144,-.162,.037,2.08,.033,.004);
    box(oak,s*.618,.129,-.164,.17,.258,.067,.006);
  }
  ring(lime,.526,.36,.628,.451,-.121,.269);
  ring(aged,.562,.396,.6,.433,.146,.035);
  ring(walnut,.536,.378,.692,.513,-.174,.053);
  ring(oak,.622,.452,.665,.483,-.191,.028);
  // Segmented coloured glass held in a leaded brass sunburst.
  const glass=[['Pressed aqua glass',0x528582],['Pale rippled glass',0x85a5a1],
    ['Amber border glass',0xd9a54e],['Deep inlet glass',0x305b64]].map(([s,c])=>surface(s,c,.31,.18));
  ring(iron,.104,.073,.535,.374,-.032,.045);
  for(let i=0;i<9;i++){
    const a=i*pi/9,b=a+pi/9;
    ring(glass[i%2?0:1],.112,.092,.432,.283,-.053,.089,a+.018,b-.018,6);
    ring(glass[i%2?3:2],.447,.299,.517,.353,-.055,.092,a+.015,b-.015,6);
  }
  ring(brass,.432,.282,.446,.298,.025,.035);
  for(let j=1;j<9;j++){
    const a=pi*j/9,x=.524*Math.cos(a),y=.367*Math.sin(a);
    box(aged,x*.5,spring+y*.5,.061,Math.hypot(x,y),.018,.043,.003,Math.atan2(y,x));
  }
  solid(brass,ellipse(.13,.103),-.086,.182,.004);
  solid(oldBrass,ellipse(.101,.075),.103,.014);
  solid(brass,ellipse(.082,.061),.119,.015);
  box(lime,0,spring-.017,.0,1.197,.094,.241,.009);
  box(aged,0,spring-.042,.121,1.287,.041,.101,.007);
  box(walnut,0,spring-.022,-.136,1.28,.093,.088,.01);
  // Mortise and tenon door with raised mouldings on both faces.
  box(seam,0,1.176,-.038,1.046,1.959,.066);
  box(green,0,1.171,-.025,1.021,1.939,.085,.006);
  for(const s of [-1,1]){
    const front=s===1;
    const depth=front?.017:-.069;
    for(const d of [-1,1])for(const [y,h] of [[.644,.529],[1.592,.872]]){
      const x=d*.223;
      box(front?dark:walnut,x,y,depth+s*.004,.369,h,.018,.007);
      box(front?panel:oak,x,y,depth+s*.014,.342,h-.026,.023,.009);
      box(front?dark:walnut,x,y,depth+s*.029,.301,h-.067,.013,.005);
      box(front?green:fir,x,y,depth+s*.031,.268,h-.1,.026,.011);
      box(front?panel:oak,x,y,depth+s*.043,.237,h-.135,.024,.01);
    }
    if(!front)box(fir,0,1.171,-.073,1.016,1.936,.022,.005);
  }
  for(const y of [.481,1.932]){
    round(oldBrass,-.497,y,-.089,.021,.142,10,0);
    box(oldBrass,-.457,y,-.089,.082,.113,.026,.004);
  }
  box(oldBrass,0,.273,.025,.972,.105,.021,.006);
  for(const x of [-.458,-.242,0,.242,.458])round(brass,x,.273,.038,.009,.008,8);
  // Brass letter plate, brass rim lock and a pear-shaped drop knocker.
  box(oldBrass,0,1.028,.029,.36,.115,.033,.01);
  box(brass,0,1.028,.049,.334,.101,.028,.009);
  box(seam,0,1.032,.066,.266,.058,.012,.004);
  box(brass,0,1.037,.078,.263,.051,.016,.004,0,-.31);
  box(oldBrass,0,1.029,-.108,.34,.119,.035,.01);
  box(seam,0,1.029,-.126,.255,.06,.014);
  for(const s of [-1,1])round(oldBrass,s*.149,1.028,.066,.006,.008,8);
  box(iron,.414,.982,-.112,.182,.185,.063,.016);
  box(oldBrass,.397,.994,.04,.097,.226,.042,.012);
  round(brass,.397,1.044,.065,.061,.026);
  round(oldBrass,.397,1.044,.098,.029,.068);
  ball(brass,.397,1.044,.139,.053);
  round(brass,.397,1.044,-.155,.05,.034);ball(oldBrass,.397,1.044,-.207,.044);
  round(seam,.397,.943,.062,.015,.007);box(seam,.397,.923,.062,.015,.04,.007);
  for(const [y,r] of [[1.556,.055],[1.751,.069]]){
    round(oldBrass,0,y,.041,r,.044);
    round(brass,0,y,.068,r*.82,.019);
  }
  tube(brass,[[0,1.76,.097],[-.064,1.715,.116],[-.099,1.598,.147],[0,1.553,.134],[.099,1.598,.147],[.064,1.715,.116],[0,1.76,.097]],.019,32);
  round(brass,0,1.748,.106,.029,.115,12,0,pi/2);
  ball(oldBrass,0,1.549,.131,.031);
  // Enamel bell push mounted in the right jamb.
  box(iron,.718,1.344,.243,.092,.172,.036,.014);
  round(brass,.718,1.344,.266,.038,.028);
  ball(lime,.718,1.344,.284,.021);
  for(const s of [-1,1])round(brass,.718,1.344+s*.061,.264,.007,.011,8);
  // Recessed geometric encaustic tile strip and worn bullnose threshold.
  box(stone,0,.05,.41,1.938,.1,.927,.019);
  box(sandstone,0,.145,.27,1.757,.102,.717,.013);
  box(aged,0,.204,.067,1.18,.039,.317,.006);
  box(oldBrass,0,.224,.101,1.029,.012,.034);
  box(iron,0,.198,.408,1.245,.012,.322);
  const ox=surface('Red encaustic tile',0x994933,.67);
  for(let i=-5;i<=5;i++)for(let j=-1;j<=1;j++){
    const m=Math.abs(i+j)%2===1?ox:buff;
    box(m,i*.104,.205,.408+j*.096,.098,.01,.09);
    const g=new T.BoxGeometry(.047,.006,.047).rotateY(pi*.25);
    put(iron,g,i*.104,.212,.408+j*.096);
  }
  // A permanent cast-iron boot scraper fixed to the right of the stone flight.
  for(const s of [-1,1]){
    const x=1.099+s*.155;
    box(iron,x,.026,.351,.1,.052,.204,.011);
    round(iron,x,.134,.351,.024,.214,10,0);
    round(zinc,x,.067,.351,.037,.053,12,0);
    ball(iron,x,.248,.351,.037);
    tube(iron,[[x,.229,.35],[x+s*.062,.195,.35],[x+s*.061,.137,.35],[x+s*.018,.131,.35]],.015,10);
  }
  box(iron,1.099,.207,.351,.308,.071,.037,.007);
  box(zinc,1.099,.243,.351,.273,.009,.026);
  return finalise();
}

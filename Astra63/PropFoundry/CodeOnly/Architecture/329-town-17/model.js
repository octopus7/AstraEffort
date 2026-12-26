import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Town wall module. Core x = ±2, z = ±0.125, y = 0..3 m. Street face +Z.
// Place adjoining walls at 4 m centres. Courses meet across both vertical cuts.
export const view = [ .366, .201, 1 ];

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
    panel=surface('Enamelled outer bead',0x2c6658,.55), fir=grain('Waxed softwood','#7f5036'),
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

  out.name='Pair of double-hung box sashes';
  const face=new T.Shape([[-2,0],[2,0],[2,3],[-2,3]].map(p=>new T.Vector2(...p)));
  const bays=[-.874,.874], W=.655, low=.692, top=2.515;
  for(const x of bays){
    const hole=new T.Path();
    hole.moveTo(x-W,low);hole.lineTo(x-W,top);hole.lineTo(x+W,top);hole.lineTo(x+W,low);hole.closePath();
    face.holes.push(hole);
  }
  wall(face);dado(-2,2,.602);
  const glazing=[false,true].map(higher=>{
    const map=texture(384,288,(c,w,h)=>{
      const grad=c.createLinearGradient(0,0,0,h);
      if(higher){
        grad.addColorStop(0,'#183441');grad.addColorStop(.17,'#36596b');grad.addColorStop(1,'#7c9a97');
      }else{
        grad.addColorStop(0,'#294450');grad.addColorStop(.36,'#618085');grad.addColorStop(.63,'#3e6366');grad.addColorStop(1,'#293f45');
      }
      c.fillStyle=grad;c.fillRect(0,0,w,h);
      for(const [a,b] of [[41,15],[128,52],[190,18],[378,102],[496,20]]){
        const x=higher?a:a-34;
        c.fillStyle='#d6f2e628';c.beginPath();c.moveTo(x,0);c.lineTo(x+b,0);c.lineTo(x+b-159,h);c.lineTo(x-159,h);c.fill();
      }
      for(let i=0;i<65;i++){
        c.fillStyle='#d4eeee15';c.fillRect(roll()*w,roll()*h,roll()*3,roll()*3);
      }
    });
    const m=surface(higher?'Sky reflection in upper sash':'Rippled lower sash glass',map?0xffffff:0x567b81,.26,.12,map);
    m.transparent=true;m.opacity=.73;m.depthWrite=false;m.side=T.DoubleSide;return m;
  });
  const stripe=texture(128,256,(c,w,h)=>{
    c.fillStyle='#f1d6aa';c.fillRect(0,0,w,h);
    for(let i=0;i<8;i++){
      c.fillStyle='#b2755428';c.fillRect(i*16+3,0,4,h);
    }
    for(const y of [193,202,239,245]){
      c.fillStyle='#ba7351';c.fillRect(0,y,w,3);
    }
  });
  const linen=surface('Gathered striped calico',stripe?0xffffff:0xe4bb84,.97,0,stripe);
  linen.side=T.DoubleSide;
  function drapery(x,s,index) {
    const g=new T.PlaneGeometry(1,1,24,20),p=g.attributes.position;
    for(let i=0;i<p.count;i++){
      const u=p.getX(i)+.5,v=.5-p.getY(i);
      const k=pi*8*u+.23*Math.cos(v*5),gather=1-Math.exp(-((v-.639)**2)*19);
      const extent=(index===1?.367:.453)*(.305+gather*.695)+.02*Math.cos(v*8);
      const hem=v>.88?(.015*Math.cos(k))*(v-.88)/.12:0;
      p.setXYZ(i,s*(.601-u*extent),2.586-v*1.82+hem,-.263+.048*Math.sin(k)*(.44+.63*gather)-.063*Math.sin(v*pi*1.63));
    }
    g.computeVertexNormals();put(linen,g,x);
    const X=x+s*.551;
    box(oldBrass,X,1.427,-.255,.186,.046,.148,.015);
    tube(brass,[[X,1.43,-.33],[X-s*.044,1.399,-.335],[X-s*.035,1.276,-.333]],.009,6);
    put(brass,new T.CylinderGeometry(.012,.034,.091,9),X-s*.035,1.235,-.333);
  }
  function lintel(x){
    const end=(j,t)=>{
      const a=j/4.5-1;
      return [x+a*(.741+t*.067),2.53+.11*(1-a*a)+t*.182];
    };
    solid(brickTrim,[end(0,0),end(0,1),...[1,2,3,4,5,6,7,8,9].map(j=>end(j,1)),end(9,0)],.126,.034);
    for(let j=0;j<9;j++){
      const k=j===4;
      solid(k?buff:j%3===1?buff:rose,[end(j+.029,k?-.21:0),end(j+.029,k?1.21:1),end(j+.971,k?1.21:1),end(j+.971,k?-.21:0)],.123,k?.166:.105,.004);
    }
    box(buff,x,2.518,.163,1.521,.061,.174,.006);
  }
  for(let index=0;index<2;index++){
    const x=bays[index];
    lintel(x);
    box(stone,x,.565,.148,1.393,.086,.121,.007);
    box(sandstone,x,.63,.151,1.579,.12,.323,.016);
    box(buff,x,.69,.178,1.604,.056,.344,.008);
    box(oak,x,.68,-.174,1.471,.094,.183,.01);
    box(dark,x,2.469,.007,1.318,.106,.262,.01);
    box(green,x,2.451,.155,1.395,.098,.066,.008);
    box(dark,x,.754,.013,1.313,.086,.252);
    box(green,x,.759,.121,1.339,.069,.187,.007,0,.078);
    box(walnut,x,2.491,-.14,1.438,.11,.056,.006);
    box(oak,x,2.529,-.165,1.513,.043,.093,.007);
    for(const s of [-1,1]){
      box(dark,x+s*.604,1.608,0,.103,1.813,.25);
      box(green,x+s*.624,1.6,.136,.127,1.778,.087,.008);
      box(panel,x+s*.659,1.592,.179,.039,1.723,.026,.005);
      box(dark,x+s*.55,1.605,.002,.029,1.673,.029);
      box(aged,x+s*.553,1.608,.107,.029,1.652,.041,.004);
      box(walnut,x+s*.635,1.575,-.141,.137,1.758,.069,.004);
      box(oak,x+s*.688,1.598,-.18,.046,1.699,.035,.004);
      box(oak,x+s*.571,1.589,-.134,.036,1.698,.049,.004);
      if(index===1){
        box(sandstone,x+s*.525,.512,.173,.179,.139,.169,.016);
        box(rose,x+s*.525,.435,.158,.118,.055,.115,.007);
      }
    }
    for(const upper of [false,true]){
      // Upper sash rides in the outer rebate. The second lower sash has been lifted 34 cm.
      const raised=(!upper&&index===1)?.34:0;
      const bottom=upper?1.566:.791+raised,peak=upper?2.428:1.621+raised;
      const h=peak-bottom,mid=(bottom+peak)*.5,z=upper?.059:-.043;
      put(glazing[+upper],new T.PlaneGeometry(.997,h-.093),x,mid,z);
      for(const s of [-1,1]){
        box(lime,x+s*.512,mid,z,.074,h,.081,.006);
        box(aged,x+s*.478,mid,z+.045,.022,h-.088,.033,.003);
        box(lime,x,mid+s*(h-.074)*.5,z,1.008,.076,.086,.006);
      }
      if(upper){
        box(lime,x,mid,z+.021,.975,.035,.038,.004);
        for(const s of [-1,1])box(lime,x+.157*s,mid,z+.018,.034,h-.089,.046,.004);
        for(const s of [-1,1]){
          box(lime,x+s*.511,bottom-.042,z,.066,.118,.074,.008);
          round(aged,x+s*.511,bottom-.087,z,.032,.073,11);
        }
      }else{
        box(lime,x,mid,z+.025,.041,h-.093,.043,.004);
        box(aged,x,peak-.041,z+.023,1.079,.072,.101,.006);
        box(lime,x,bottom+.044,z-.009,1.067,.104,.101,.008);
        for(const s of [-1,1]){
          round(buff,x+s*.547,(peak+2.334)*.5,-.086,.009,2.334-peak,7,0);
          round(oldBrass,x+s*.548,2.316,-.096,.027,.033,10);
          box(oldBrass,x+s*.349,bottom+.057,-.111,.176,.043,.026,.004);
          tube(brass,[[x+s*.279,bottom+.06,-.106],[x+s*.299,bottom+.08,-.145],[x+s*.396,bottom+.08,-.145],[x+s*.416,bottom+.06,-.106]],.012,8);
        }
        box(oldBrass,x,peak+.013,-.046,.124,.028,.061,.004);
        round(brass,x,peak+.03,-.053,.034,.021,12,0);
        box(brass,x+.039,peak+.047,-.057,.108,.018,.023,.005);
      }
    }
    round(walnut,x,2.632,-.323,.025,1.586,14,0,pi/2);
    for(const s of [-1,1]){
      box(walnut,x+s*.668,2.632,-.218,.064,.06,.206,.009);
      ball(oldBrass,x+s*.796,2.632,-.323,.044);
      for(let j=0;j<5;j++)put(oldBrass,new T.TorusGeometry(.032,.008,5,10),x+s*(.591-j*(index?.082:.1)),2.622,-.323,0,pi/2);
      drapery(x,s,index);
    }
  }

  // A painted zinc window box sits in two wall-mounted scroll brackets.
  const x=bays[0], paint=surface('Verdigris window box',0x3d6f67,.55,.24);
  box(iron,x,.504,.477,1.249,.242,.329,.016);
  box(paint,x,.504,.492,1.239,.184,.346,.008);
  box(zinc,x,.607,.483,1.308,.048,.371,.008);
  box(seam,x,.632,.482,1.204,.024,.317,.01);
  box(oldBrass,x,.565,.668,1.215,.018,.012);
  for(const s of [-1,1]){
    const t=x+s*.43;
    box(iron,t,.362,.39,.056,.049,.531,.006);
    box(iron,t,.296,.172,.061,.304,.087,.005);
    box(iron,t,.491,.669,.049,.281,.027,.005);
    tube(iron,[[t,.16,.184],[t,.201,.325],[t,.322,.477],[t,.287,.553],[t,.24,.52],[t,.276,.483]],.017,16);
    for(const h of [.435,.588])round(brass,t,h,.688,.013,.018,8);
  }
  const leaves=[0x315335,0x486933,0x658740,0x82923c,0x447343].map((c,i)=>surface('Geranium foliage '+i,c,.89));
  const flowers=[0xb63723,0xec4f27,0xff9365,0xffcc78].map((c,i)=>surface('Pelargonium petals '+i,c,.79));
  const shoots=surface('Fleshy stems',0x476737);
  // Keep the arrangement independent of the availability of canvas textures.
  seed=1357607750;
  function cluster(m,a,b,c,r){
    put(m,new T.IcosahedronGeometry(r,0),a,b,c,roll()*pi,roll()*pi);
  }
  for(let j=0;j<50;j++){
    const a=x+roll()*1.13-.565,b=.67+roll()*.11,z=.414+roll()*.246;
    put(leaves[j%5],new T.IcosahedronGeometry(.056+roll()*.031,0).scale(1.26,.659,.934),a,b,z,roll(),roll(),roll());
  }
  for(let i=0;i<10;i++){
    const X=x-.553+i*.122,Y=.815+.086*Math.sin(i*2.7)+roll()*.096,Z=.488+roll()*.148;
    round(shoots,X,(Y+.649)*.5,Z,.009,Y-.649,5,0);
    for(let j=0;j<7;j++){
      const t=2*pi*j/7;
      cluster(flowers[(i%3+ +(j%3===0))%3],X+.043*Math.cos(t),Y+.04*Math.sin(t),Z+.017*Math.cos(t*3),.044);
    }
    cluster(flowers[3],X,Y,Z+.035,.031);
  }
  for(const d of [-.529,-.082,.267,.514]){
    const X=x+d,len=.168+roll()*.164;
    tube(shoots,[[X,.68,.6],[X,.676,.71],[X-.047,.672-len*.5,.704],[X-.019,.669-len,.696]],.011,7);
    for(let j=0;j<7;j++){
      const m=leaves[(j+2)%5];
      put(m,new T.IcosahedronGeometry(.054-.003*j,0).scale(1.05,1,.461),
        X-.028+(j%2?.032:-.031),.683-len*j/6,.706+.015*(j%2),.17,.21,j*.52);
    }
  }
  return finalise();
}

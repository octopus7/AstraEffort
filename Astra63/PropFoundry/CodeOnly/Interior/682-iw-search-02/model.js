import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.33,.156,1];

// Key 07 is the tagged master key. Its complete split ring and fob lift off
// together. Each removable bunch has a local pivot on its own hook saddle.
export function setState(root,active){
  const bunch=root.getObjectByName('Key 07 with red leather fob');
  if(bunch)bunch.visible=!active;
}

export function createProp(){
  const rack=new THREE.Group(),carcass=new THREE.Group(),pi=Math.PI;
  rack.name='Twelve position numbered key board';carcass.name='Board and fixed hooks';
  rack.add(carcass);
  const V=(...xyz)=>new THREE.Vector3(...xyz);
  const mat=(name,color,roughness=.48,metalness=.08)=>
    new THREE.MeshStandardMaterial({name,color,roughness,metalness,side:THREE.DoubleSide});
  const timber=mat('Shellacked mahogany',0x904825,.38),reed=mat('Warm cherry beads',0xc0783b,.38),
    dark=mat('Walnut shadow grooves',0x552a1c,.53),rear=mat('Rubbed oak back boards',0xaa6b3d,.52),
    green=mat('Bottle green joinery',0x174a48,.49),faded=mat('Worn green beadboard',0x205551,.5),
    deep=mat('Shadow in board joints',0x122d2f,.64),rim=mat('Worn brass edges',0xf1c174,.34,.61),
    brass=mat('Cast brass hooks',0xd39b49,.34,.64),bronze=mat('Recessed bronze',0x815029,.46,.55),
    yellow=mat('Satin numbered brass',0xe2ad62,.44,.49),ebony=mat('Black infill in cut numerals',0x2c221e,.57,.1),
    iron=mat('Blue iron mounting straps',0x39474a,.39,.64),steel=mat('Oiled steel keys',0x88989c,.31,.65),
    nickel=mat('Nickel split rings',0xd7d5be,.29,.72),chestnut=mat('Leather edge dye',0x752e20,.49),
    red=mat('Oxblood leather fobs',0xc24425,.47,.013),ivory=mat('Bone fob',0xe8d39d,.44,.04),
    felt=mat('Dark green baize insert',0x193c36,.86,.012);
  const bins=new Map();
  let current=carcass;
  function add(m,g,p,rot){
    if(rot)g.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)));
    if(p)g.translate(...p);
    if(!bins.has(current))bins.set(current,new Map());
    const parts=bins.get(current);if(!parts.has(m))parts.set(m,[]);
    parts.get(m).push(g.index?g.toNonIndexed():g);
  }
  function box(m,p,d,r=0,rot){add(m,r?new RoundedBoxGeometry(...d,1,r):new THREE.BoxGeometry(...d),p,rot);}
  function disk(m,p,r,h,n=12,rot=[pi/2,0,0]){
    add(m,new THREE.CylinderGeometry(r,r,h,n),p,rot);
  }
  function ring(m,p,r,t,rot,n=20,k=6){add(m,new THREE.TorusGeometry(r,t,k,n),p,rot);}
  function cord(m,pts,r,n=12,sides=6,closed=false){
    const crv=new THREE.CatmullRomCurve3(pts.map(p=>V(...p)),closed);
    add(m,new THREE.TubeGeometry(crv,n,r,sides,closed));
  }
  function screw(x,y,z,r,back=false){
    const sign=back?-1:1;
    disk(bronze,[x,y,z],r*1.19,.0018,10);
    disk(rim,[x,y,z+sign*.0012],r,.0017,10);
    box(dark,[x,y,z+sign*.0021],[r*1.53,.0009,.0003],0,[0,0,2.8*Math.sin(x*54+y*33)]);
  }
  // A hand-drawn grain tile follows the long axis of each stile. UVs are
  // projected in wood units, so neighboring parts do not share a stretched knot.
  function oakTile(){
    if(typeof document==='undefined')return;
    const el=document.createElement('canvas');el.width=el.height=256;
    const ctx=el.getContext('2d'),im=ctx.createImageData(256,256);
    for(let y=0;y<256;y++)for(let x=0;x<256;x++){
      const u=x*pi/128,v=y*pi/128;
      const q=u*17+Math.sin(v+Math.cos(u)*6)*1.65+Math.sin(2*v+u*8)*.56;
      const f=241+6*Math.cos(u*4)+6*Math.sin(q)-18*(.5+.5*Math.sin(3*q))**10+4*Math.cos(91*u+v*2);
      const i=(y*256+x)*4;
      im.data[i]=f;im.data[i+1]=f;im.data[i+2]=f;im.data[i+3]=255;
    }
    ctx.putImageData(im,0,0);
    const t=new THREE.CanvasTexture(el);t.name='Quarter-sawn wood figure';
    t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;
    t.anisotropy=4;
    for(const m of [timber,reed,dark,rear,green,faded])m.map=t;
  }
  oakTile();
  function plank(m,p,d,r=.002){
    const g=new RoundedBoxGeometry(...d,1,r),a=g.attributes.position,uv=g.attributes.uv,n=g.attributes.normal;
    for(let i=0;i<a.count;i++){
      const u=a.getX(i)+p[0],v=a.getY(i)+p[1],w=a.getZ(i)+p[2];
      const vertical=d[1]>d[0];
      const depth=Math.abs(n.getZ(i))<.7;
      const x=depth?w:vertical?u:v,y=vertical?v:u;
      uv.setXY(i,x/.119,y/.421);
    }
    add(m,g,p);
  }
  plank(deep,[0,.352,-.001],[.537,.659,.027],.004);
  for(let k=0;k<8;k++){
    const x=(k-3.5)*.0625;
    plank(k%3===0?faded:green,[x,.351,.0165],[.062,.651,.013],.0016);
    plank(rear,[x,.351,-.017],[.0621,.636,.008],.0015);
  }
  // Frame and stepped crown, a projecting baize-lined tray at the bottom.
  for(const s of [-1,1]){
    const side=(m,x,z,w,d)=>plank(m,[s*x,.356,z],[w,.648,d]);
    side(dark,.261,.007,.048,.051);
    side(timber,.265,.029,.039,.027);
    side(reed,.284,.024,.008,.043);
    side(bronze,.247,.034,.011,.022);
    side(reed,.249,.048,.008,.007);
    side(dark,.261,.044,.003,.004);
    side(reed,.274,.043,.003,.003);
    side(rim,.244,.044,.002,.003);
    for(const y of [.072,.638]){
      box(bronze,[s*.265,y,.045],[.041,.05,.008],.003);
      box(brass,[s*.265,y,.0495],[.034,.042,.004],.002);
      disk(bronze,[s*.265,y,.052],.011,.003,12);
      screw(s*.265,y,.054,.006);
    }
  }
  for(const [y,w,h,d,z,m] of [
    [.638,.57,.04,.069,.01,timber],[.621,.593,.012,.075,.012,reed],
    [.658,.591,.013,.077,.012,dark],[.671,.614,.019,.089,.016,timber],
    [.684,.625,.011,.093,.017,reed],[.692,.617,.008,.087,.016,timber],
    [.012,.56,.024,.069,.011,dark],[.025,.595,.017,.119,.034,timber],
    [.037,.606,.012,.132,.039,reed]]){
    plank(m,[0,y>.6?y+.042:y,z],[w,h,d],.003);
  }
  box(felt,[0,.043,.065],[.55,.003,.055],.0013);
  plank(timber,[0,.05,.099],[.599,.017,.014],.003);
  for(const s of [-1,1])plank(timber,[s*.288,.049,.068],[.025,.014,.069]);
  box(brass,[0,.683,.045],[.541,.003,.002]);
  // Rear cross rails and two mortised iron wall hangers with real eye holes.
  for(const y of [.103,.556]){
    plank(timber,[0,y,-.025],[.55,.055,.013],.004);
    for(const s of [-1,1])for(const x of [.187,.253])screw(s*x,y,-.032,.004,true);
  }
  for(const s of [-1,1]){
    const x=s*.213;
    box(iron,[x,.65,-.034],[.032,.184,.006],.003);
    ring(iron,[x,.751,-.034],.0125,.0046,undefined,16,6);
    for(const y of [.576,.652,.72])screw(x,y,-.037,.0036,true);
  }

  // Recessed old-style figures. The brass face is pierced through to the
  // dark lower bed. Separate islands retain the counters in 0, 4, 6, 8, 9.
  const shape=points=>new THREE.Shape(points.map(([x,y])=>new THREE.Vector2(x,y)));
  function ellipse(cx,cy,rx,ry,n=18){
    return Array.from({length:n},(_,k)=>[cx+rx*Math.cos(k*pi*2/n),cy+ry*Math.sin(k*pi*2/n)]);
  }
  function figure(v){
    switch(v){
      case 0:return [ellipse(0,0,.34,.516),ellipse(0,0,.154,.422,14)];
      case 1:return [[[-.26,.344],[.027,.51],[.109,.51],[.109,-.386],[.249,-.415],[.249,-.5],[-.242,-.5],[-.242,-.415],[-.08,-.386],[-.08,.324],[-.232,.26]]];
      case 2:return [[[-.327,.273],[-.27,.404],[-.137,.501],[.087,.51],[.258,.441],[.329,.295],[.318,.146],[.245,.03],[-.168,-.321],[.21,-.321],[.257,-.191],[.34,-.191],[.301,-.5],[-.336,-.5],[-.336,-.403],[-.052,-.113],[.101,.086],[.136,.233],[.102,.358],[.012,.411],[-.11,.397],[-.166,.332],[-.117,.25],[-.17,.162],[-.258,.164]]];
      case 3:return [[[-.308,.296],[-.23,.441],[-.057,.515],[.146,.488],[.282,.4],[.312,.271],[.276,.152],[.137,.038],[.25,-.009],[.335,-.151],[.332,-.273],[.271,-.401],[.094,-.501],[-.162,-.49],[-.3,-.402],[-.337,-.283],[-.273,-.2],[-.181,-.218],[-.143,-.315],[-.178,-.377],[-.061,-.424],[.047,-.4],[.128,-.321],[.141,-.166],[.067,-.051],[-.106,-.021],[-.106,.071],[.037,.111],[.114,.226],[.092,.364],[-.01,.423],[-.143,.386],[-.118,.279],[-.186,.208],[-.266,.214]]];
      case 4:return [[[.064,.497],[.219,.497],[.219,-.139],[.346,-.139],[.346,-.265],[.219,-.265],[.219,-.393],[.308,-.423],[.308,-.5],[-.092,-.5],[-.092,-.423],[.036,-.393],[.036,-.265],[-.357,-.265],[-.357,-.128]],[[.036,.258],[-.222,-.139],[.036,-.139]]];
      case 5:return [[[-.25,.49],[.302,.49],[.248,.315],[-.153,.315],[-.173,.112],[.058,.156],[.213,.112],[.32,-.009],[.346,-.205],[.267,-.39],[.102,-.497],[-.1,-.514],[-.276,-.446],[-.339,-.316],[-.302,-.233],[-.197,-.228],[-.147,-.31],[-.184,-.389],[-.038,-.421],[.086,-.363],[.137,-.191],[.106,-.024],[-.012,.036],[-.201,-.016],[-.295,-.008]]];
      case 9:
      case 6:{
        const pts=[[.304,.391],[.246,.301],[.147,.322],[.114,.413],[.012,.399],[-.097,.29],[-.14,.073],[-.044,.135],[.111,.156],[.254,.096],[.341,-.055],[.33,-.295],[.225,-.454],[.066,-.511],[-.111,-.496],[-.267,-.369],[-.343,-.123],[-.318,.165],[-.23,.354],[-.062,.489],[.138,.513],[.26,.465]];
        return [pts,ellipse(.013,-.18,.14,.239,12)].map(p=>p.map(([x,y])=>v===6?[x,y]:[-x,-y]));
      }
      case 7:return [[[-.29,.491],[.355,.491],[.355,.396],[.15,.004],[.068,-.447],[.008,-.51],[-.098,-.496],[-.138,-.417],[-.111,-.214],[.197,.316],[-.197,.316],[-.263,.161],[-.351,.161]]];
      case 8:return [[[0,.512],[.174,.477],[.297,.37],[.31,.19],[.202,.066],[.16,.045],[.314,-.082],[.341,-.234],[.291,-.38],[.141,-.49],[0,-.513],[-.17,-.48],[-.305,-.375],[-.345,-.218],[-.277,-.064],[-.16,.024],[-.282,.136],[-.306,.283],[-.231,.425],[-.12,.494]],ellipse(0,.272,.133,.159,12),ellipse(0,-.215,.162,.195,12)];
    }
  }
  function plaque(x,y,num){
    box(bronze,[x,y,.024],[.088,.045,.005],.002);
    box(ebony,[x,y,.0268],[.081,.039,.0016]);
    const w=.042,h=.0208,d=.003;
    const panel=shape([[-w,-h+d],[-w+d,-h],[w-d,-h],[w,-h+d],[w,h-d],[w-d,h],[-w+d,h],[-w,h-d]]);
    const islands=[];
    for(let k=0;k<2;k++){
      const glyph=figure(k===0?Math.floor(num/10):num%10);
      const shapes=glyph.map(path=>shape(path.map(([a,b])=>[a*.03+(k-.5)*.0245,b*.0298])));
      panel.holes.push(shapes[0]);islands.push(...shapes.slice(1));
    }
    const raised=new THREE.ExtrudeGeometry([panel,...islands],{depth:.00125,bevelEnabled:false});
    const {uv,position:pos,normal:norm}=raised.attributes;
    for(let i=0;i<uv.count;i++){
      const a=pos.getX(i),b=pos.getY(i),c=pos.getZ(i);
      if(Math.abs(norm.getZ(i))>.5)uv.setXY(i,.5+a/.084,.5+b/.042);
      else uv.setXY(i,Math.abs(norm.getX(i))>.7?.5+b/.042:.5+a/.084,c/.042);
    }
    add(yellow,raised,[x,y,.0274]);
    for(const d of [-1,1])screw(x+d*.034,y,.0285,.0027);
  }
  function hook(x,y){
    disk(bronze,[x,y,.027],.012,.009);
    disk(brass,[x,y,.032],.009,.005);
    cord(brass,[[x,y,.032],[x,y-.003,.042],[x,y-.004,.058],
      [x,y-.002,.068],[x,y+.004,.073],[x,y+.012,.074]],.004,10,7);
    disk(rim,[x,y+.012,.074],.0055,.0065,8);
  }
  function key(number,x,y){
    const group=new THREE.Group(),withFob=[2,7,10].includes(number);
    const title=String(number).padStart(2,'0');
    group.name=number===7?'Key 07 with red leather fob':'Key '+title;
    group.position.set(x,y,.056);rack.add(group);current=group;
    const body=number%3===1?brass:steel,tip=body===brass?rim:nickel;
    ring(nickel,[0,-.019,0],.0175,.00175,[0,.71,0],20);
    const keyPart=new THREE.Group();
    keyPart.name='Bit key '+title;group.add(keyPart);current=keyPart;
    keyPart.position.set(0,-.034,.003);
    keyPart.rotation.set(.022*Math.sin(number),-.277+.15*Math.sin(4*number),.173*Math.sin(2*number));
    const bow=number%4;
    if(bow===0||bow===1){
      const tor=new THREE.TorusGeometry(.015,.0033,6,20);tor.scale(bow===0?1.17:1,1,1);add(body,tor,[0,-.012,0]);
    }else{
      const loop=bow===2?[[0,.003,0],[.015,.001,0],[.017,-.009,0],[.015,-.02,0],[0,-.026,0],
        [-.015,-.02,0],[-.017,-.009,0],[-.015,.001,0]]:
        [[0,.005,0],[.009,.002,0],[.01,-.004,0],[.018,-.008,0],[.018,-.019,0],[.009,-.022,0],
          [0,-.027,0],[-.009,-.022,0],[-.018,-.019,0],[-.018,-.008,0],[-.01,-.004,0],[-.009,.002,0]];
      cord(body,loop,.00325,22,6,true);
    }
    const L=.086+.005*(number%3);
    const prof=[[-.024,.0027],[-.028,.0056],[-.032,.0059],[-.036,.0038],[-L+.011,.0042],[-L,.0041],[-L-.0011,.0025]];
    const shaft=new THREE.LatheGeometry(prof.map(([h,r])=>new THREE.Vector2(r,h)),10);
    add(body,shaft);
    for(const [h,r] of [[-.034,.0067],[-.039,.0056],[-L+.028,.0054]])
      disk(tip,[0,h,0],r,.0024,10,[0,0,0]);
    const s=number%2===0?-1:1;
    box(body,[s*.007,-L+.0114,0],[.011,.019,.006]);
    for(let k=0;k<3;k++){
      const w=.004+((number*7+k*5)%4)*.0023;
      box(k===1?tip:body,[s*(.012+w*.5),-L+.004+k*.0073,0],[w,.0044,.0061]);
    }
    disk(iron,[0,-L-.001,0],.0025,.0016,8,[0,0,0]);
    if(withFob){
      const tag=new THREE.Group();group.add(tag);current=tag;tag.name='Fob '+title;
      tag.position.set(.007,-.023,-.009);tag.rotation.z=.48;
      const pale=number===2;
      for(const [m,z,rx,ry] of [[pale?bronze:chestnut,0,.0164,.0268],[pale?ivory:red,.002,.0147,.0251]]){
        const g=new THREE.CylinderGeometry(1,1,.0024,16);
        g.rotateX(pi/2);g.scale(rx,ry,1);add(m,g,[0,-.027,z]);
      }
      ring(rim,[0,-.008,.003],.003,.0012,undefined,10,5);
      disk(bronze,[0,-.008,.003],.002,.0012,8);
      disk(brass,[0,-.043,.003],.0027,.0016,8);
    }
    current=carcass;
  }
  for(let i=0;i<12;i++){
    const n=i+1,x=(i%4-1.5)*.121,y=.59-Math.floor(i/4)*.204;
    plaque(x,y+.039,n);hook(x,y);
    if(![3,6,9,11].includes(n))key(n,x,y);
  }
  for(const [owner,parts] of bins)for(const [m,gs] of parts){
    const mesh=new THREE.Mesh(mergeGeometries(gs),m);mesh.name=m.name;owner.add(mesh);
  }
  return rack;
}

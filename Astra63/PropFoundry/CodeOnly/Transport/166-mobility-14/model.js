import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Two-wheeled macadam cart, with pitch pail and socketed road shovel.
export const view=[.54,.66,1];
export function createProp(){
  const group=new THREE.Group(), bins=new Map(), V=THREE.Vector3, pi=Math.PI;
  const mat=(name,color,metalness=.03,roughness=.67)=>new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  const oak=mat('Old wheelwright oak',0x9d542e),
        end=mat('Oiled ash handles',0xdb9852),
        worn=mat('Exposed pale wood',0xf2bc74),
        grain=mat('Oak grain checks',0x884327),
        board=[mat('Apricot oak heartwood',0xc07339),mat('Amber sawn cleats',0xcf8648),mat('Weathered oak sides',0xb46a36)],
        green=mat('Green lacquered felloes',0x1d625c,.13,.49),
        raised=mat('Pale green spoke edges',0x37857a,.15,.48),
        cream=mat('Cream wheel lining',0xeed089,.18,.42),
        red=mat('Red lead strap iron',0x9e3829,.32,.49),
        oxide=mat('Red oxide edge paint',0xc45535,.28,.51),
        iron=mat('Blue black forge scale',0x36474d,.46,.49),
        steel=mat('Rolled steel tyre',0x83949a,.53,.42),
        tin=mat('Galvanized sheet steel',0x75848b,.5,.49),
        bright=mat('Polished steel edges',0xbdc1ba,.59,.38),
        brass=mat('Bronze bushings',0xdda962,.54,.36),
        tar=mat('Wet black pitch',0x211e22,.11,.24),
        gravel=[mat('Greywacke gravel',0x65737b),mat('Split slate',0x50606c),mat('Basalt chips',0x424b50),mat('Limestone rubble',0xa89e8a),mat('Crushed sandstone',0x988575)];
  let seed=166;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  function put(g,m,x=0,y=0,z=0){
    if(!bins.has(m))bins.set(m,[]);
    g.translate(x,y,z);
    if(!g.attributes.uv)g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));
    bins.get(m).push(g.index?g.toNonIndexed():g);
  }
  function box(m,x,y,z,w,h,d,b=0,a=0){
    const g=b?new RoundedBoxGeometry(w,h,d,1,b):new THREE.BoxGeometry(w,h,d);
    put(g.rotateZ(a),m,x,y,z);
  }
  function shaft(m,a,b,r,top=r,n=12){
    const p=new V(...a),q=new V(...b),v=q.clone().sub(p);
    const g=new THREE.CylinderGeometry(top,r,v.length(),n);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),v.normalize()));
    put(g,m,...p.lerp(q,.5).toArray());
  }
  function hoop(m,x,y,z,r,w,d,n=36,horizontal=false){
    const h=d/2,b=Math.min(w,d,.02)*.29;
    const p=[[r-w,-h],[r-b,-h],[r,-h+b],[r,h-b],[r-b,h],[r-w,h],[r-w,-h]];
    const g=new THREE.LatheGeometry(p.map(v=>new THREE.Vector2(...v)),n);
    put(horizontal?g:g.rotateX(pi/2),m,x,y,z);
  }
  const stud=(x,y,z,s,r=.014,m=steel)=>shaft(m,[x,y,z],[x,y,z+s*.014],r,r,6);
  function prism(path,d,bevel=.005){
    const shape=new THREE.Shape(path.map(p=>new THREE.Vector2(...p)));
    return new THREE.ExtrudeGeometry(shape,{depth:d-2*bevel,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1}).translate(0,0,bevel-d/2);
  }
  // One axle, two skids below the handles and curved iron stays.
  const sides=[-1,1],ax=.295,ay=.502;
  shaft(iron,[ax,ay,-.74],[ax,ay,.74],.06,.06,18);
  for(const s of sides){
    const z=s*.315;
    box(oak,.282,.61,z,1.409,.107,.094,.014);
    box(iron,ax,.53,z,.223,.117,.153,.012);
    for(const dx of [-.067,.067])stud(ax+dx,.522,z+s*.074,s);
    box(board[0],-.714,.675,z,1.351,.085,.081,.017,-.111);
    shaft(iron,[-1.253,.735,z],[-1.34,.746,z],.061,.052,14);
    shaft(end,[-1.32,.738,z],[-1.58,.767,z],.039,.042,16);
    shaft(brass,[-1.539,.761,z],[-1.563,.765,z],.044,.045,16);
    shaft(oak,[-1.574,.766,z],[-1.591,.769,z],.043,.034,16);
    box(oak,-.429,.34,z,.07,.67,.071,.008,-.206);
    box(iron,-.489,.064,z,.089,.102,.084,.008,-.206);
    box(steel,-.498,.012,z,.115,.024,.107,.006);
    shaft(iron,[-.484,.131,z],[-.031,.574,z],.019);
    stud(-.45,.246,z+s*.033,s);
  }
  box(oak,-.437,.304,0,.06,.064,.702,.006);
  for(let i=0;i<6;i++)box(board[i%3],.334,.688,(i-2.5)*.153,1.431,.06,.15,.006);
  // Splayed oak hopper. Each side is four planks cut to follow the end boards.
  const front=y=>1.006+.355*(y-.699),back=y=>-.351-.14*(y-.699);
  function streak(x,y,z,s,w,h,m){
    const p=[x,y,z,x+w*.31,y+h,z,x+w,y+h*.6,z,x+w*.52,y-h*.65,z];
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setIndex(s>0?[0,3,1,3,2,1]:[0,1,3,3,1,2]);
    g.computeVertexNormals();put(g,m);
  }
  for(let i=0;i<4;i++){
    const y=.711+i*.126,t=y+.109;
    const side=prism([[back(y),y],[front(y),y],[front(t),t],[back(t),t]],.046);
    for(const s of sides){
      put(side.clone(),board[(i+(s>0?0:1))%3],0,0,s*.452);
      for(let k=0;k<8;k++){
        const x=back(y)+.068+rand()*1.103;
        streak(x,y+.011+rand()*.086,s*.4756,s,.055+rand()*.211,.0015+rand()*.0028,k%4===1?worn:grain);
      }
    }
    for(const endFn of [back,front]){
      let sign=endFn===back?1:-1;
      box(board[(i+1)%3],endFn(y+.056)+sign*.022,y+.055,0,.047,.118,.87,.006,sign===1?.139:-.341);
    }
  }
  // Upper rubbing rails, iron corner shoes and riveted tie straps.
  for(const s of sides){
    const z=s*.452;
    box(red,.38,1.232,z,1.665,.063,.081,.011);
    box(oxide,.38,1.259,z,1.631,.017,.087,.005);
    box(iron,.345,.711,z,1.448,.049,.076,.006);
    for(const [x,a] of [[-.34,.139],[.37,0],[1.032,-.341]]){
      box(red,x,.964,s*.492,.071,.561,.034,.007,a);
      for(let k=0;k<4;k++){
        let y=.768+k*.126;
        stud(x-Math.tan(a)*(y-.964),y,s*.509,s,.014,brass);
      }
      stud(x-.275*Math.tan(a),1.232,s*.512,s,.017,iron);
    }
    for(const x of [-.217,.984]){
      box(iron,x,.665,s*.45,.082,.09,.109,.009);
      stud(x,.668,s*.507,s);
    }
  }
  for(const x of [-.419,1.179])box(red,x,1.231,0,.072,.062,.864,.009);
  for(const s of sides){
    box(red,1.11,.959,s*.392,.037,.553,.078,.009,-.341);
    box(red,-.402,.959,s*.393,.038,.556,.078,.009,.139);
    for(const y of [.768,.896,1.023,1.147]){
      shaft(brass,[front(y)+.017,y,s*.392],[front(y)+.042,y,s*.392],.014,.014,6);
      shaft(brass,[back(y)-.014,y,s*.393],[back(y)-.039,y,s*.393],.014,.014,6);
    }
  }
  // Timber spoke wheels with projecting hubs and worn wrought tyres.
  for(const s of sides){
    const z=s*.614;
    hoop(steel,ax,ay,z,.502,.029,.104,44);
    hoop(iron,ax,ay,z,.479,.013,.115,44);
    hoop(green,ax,ay,z,.47,.064,.089,44);
    hoop(cream,ax,ay,z+s*.047,.452,.009,.009,44);
    for(let k=0;k<12;k++){
      const a=(k+.5)*pi/6,c=Math.cos(a),t=Math.sin(a);
      const spoke=prism([[.066,-.03],[.126,-.032],[.362,-.015],[.421,-.023],[.421,.023],[.362,.015],[.126,.032],[.066,.03]],.051,.003);
      put(spoke.rotateZ(a),k%3===1?raised:green,ax,ay,z);
      if(k%2===0)stud(ax+c*.427,ay+t*.427,z+s*.044,s,.011,brass);
    }
    const hub=(m,r,inner,outer,n=22)=>shaft(m,[ax,ay,s*inner],[ax,ay,s*outer],r,r,n);
    hub(oak,.109,.524,.698); hub(red,.123,.645,.684);hub(brass,.094,.681,.706);
    hub(iron,.077,.705,.741);hub(steel,.054,.732,.761,8);
    hub(brass,.028,.756,.768,6);
    for(let i=0;i<6;i++)stud(ax+.106*Math.cos(pi*i/3),ay+.106*Math.sin(pi*i/3),s*.682,s,.009,steel);
  }
  // Broken road stone packed above the sill. Deform whole vertices for closed facets.
  box(gravel[2],.364,1.095,0,1.41,.137,.847,.036);
  for(let i=0;i<10;i++)for(let j=0;j<6;j++){
    const u=(i-4.5)/4.5,v=(j-2.5)/2.5;
    const x=.354+u*.654+(rand()-.5)*.039,z=v*.34+(rand()-.5)*.03;
    const y=1.162+.081*(1-u*u)*(.99-v*v)+rand()*.042;
    const rock=new THREE.DodecahedronGeometry(1),p=rock.attributes.position;
    for(let k=0;k<p.count;k++){
      const a=p.getX(k),b=p.getY(k),c=p.getZ(k),f=1+.174*Math.sin(12*a+6*b+i+3*c);
      p.setXYZ(k,a*f,b*f,c*f);
    }
    rock.scale(.087+rand()*.052,.059+rand()*.049,.072+rand()*.041);
    rock.rotateY(rand()*pi).rotateZ(rand()*.69-.35).computeVertexNormals();
    put(rock,gravel[[0,0,1,1,2,2,2,3,4][Math.floor(rand()*9)]],x,y,z);
  }
  // Square steel blade, folded side lips, rolled socket and offset D handle.
  const pivot=new V(.577,1.354,.061),direction=new V(.956,.055,.232).normalize();
  const cross=new V(-direction.z,0,direction.x).normalize(),up=cross.clone().cross(direction).normalize();
  const transform=new THREE.Matrix4().makeBasis(direction,up,cross).setPosition(pivot);
  const local=(x,y=0,z=0)=>new V(x,y,z).applyMatrix4(transform).toArray();
  shaft(oak,local(-1.215),local(-.066),.026,.029,16);
  shaft(tin,local(-.19),local(.064),.035,.048,18);
  shaft(bright,local(-.194),local(-.165),.037,.037,16);
  shaft(iron,local(-1.191),local(-1.26),.036,.031,16);
  const grip=d=>local(-1.38,-.777*d,.63*d);
  for(const s of sides){
    shaft(iron,local(-1.24,0,0),grip(.086*s),.018,.016);
    shaft(brass,grip(.071*s),grip(.103*s),.025,.019);
  }
  shaft(end,grip(-.073),grip(.073),.025,.025);
  const blade=prism([[-.015,-.127],[.243,-.149],[.369,-.137],[.369,.137],[.243,.149],[-.015,.127]],.018,.005);
  put(blade.rotateX(pi/2).applyMatrix4(transform),tin);
  put(new RoundedBoxGeometry(.044,.019,.276,1,.005).translate(.354,0,0).applyMatrix4(transform),bright);
  shaft(steel,local(.017,.015),local(.225,.007),.035,.009);
  for(const s of sides){
    const lip=prism([[0,.004],[.004,.065],[.065,.064],[.308,.001]],.014,.004);
    put(lip.translate(0,0,.129*s).applyMatrix4(transform),steel);
  }
  // The tar pail hangs by its wire bail from a hook on the headboard.
  const px=1.326,pz=-.132;
  shaft(green,[px,.598,pz],[px,.936,pz],.131,.168,28);
  for(const [y,r] of [[.604,.138],[.658,.146],[.869,.167],[.929,.178]])
    hoop(iron,px,y,pz,r,.012,.027,24,true);
  hoop(steel,px,.949,pz,.178,.015,.018,28,true);
  shaft(tar,[px,.932,pz],[px,.945,pz],.164,.165,28);
  for(const [a,y] of [[.74,.773],[.87,.898],[1.91,.842]]){
    const at=(r,h)=>new V(px+r*Math.cos(a),h,pz+r*Math.sin(a));
    const run=[at(.143,.946),at(.176,.953),at(.18,.919),at(.169,.887),at(.168+(y-.903)*.105,y)];
    put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(run),12,.008,7,false),tar);
  }
  const wire=[];
  for(let i=0;i<=16;i++){
    const a=pi*i/16;
    wire.push(new V(px-.109*Math.sin(a),.887+.343*Math.sin(a),pz+.177*Math.cos(a)));
  }
  put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(wire),21,.009,8,false),steel);
  for(const s of sides)stud(px,.885,pz+s*.153,s,.024,brass);
  box(iron,1.216,1.195,pz,.058,.114,.055,.01);
  box(steel,1.24,1.231,pz,.024,.067,.049,.007);
  for(const [m,parts] of bins){
    const mesh=new THREE.Mesh(mergeGeometries(parts).translate(.046454,0,0),m);
    mesh.name=m.name;group.add(mesh);
  }
  return group;
}

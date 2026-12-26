import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view = [1.04,.972,1.04];

// All measurements are metres. The wreck is static, including the torn skins.
export function createProp(){
  const root = new T.Group();
  root.name = 'Siltbird | downed utility helicopter';
  const V = a=>new T.Vector3(...a), mix=(a,b,t)=>V(a).lerp(V(b),t).toArray();
  const add=(a,b)=>a.map((n,i)=>n+b[i]), Y=new T.Vector3(0,1,0), pi=Math.PI;
  function group(name,parent=root,pos=[0,0,0],rot=[0,0,0]){
    const g=new T.Group();
    g.name=name;g.position.set(...pos);g.rotation.set(...rot);parent.add(g);return g;
  }
  function paint(name,color,metalness=.16,roughness=.68){
    const mat=new T.MeshStandardMaterial({color,metalness,roughness,side:T.DoubleSide});
    mat.name=name;return mat;
  }
  const skin=paint('Faded field paint',0x657357), moss=paint('Moss green',0x515e47);
  const shade=paint('Deep green',0x384537), light=paint('Sun bleached',0x84906c);
  const soot=paint('Charred paint',0x343832), ash=paint('Fire damage',0x4a4b3d);
  const hold=paint('Unlit interior',0x1c2526), black=paint('Open void',0x101617,.03,.91);
  const pad=paint('Seat webbing',0x4b5647,.05,.91), rubber=paint('Rubber',0x25292b,.03,.89);
  const tire=paint('Scuffed tread',0x303537,.04,.91);
  const steel=paint('Dark steel',0x364249,.58,.46), iron=paint('Blued gunmetal',0x515c5e,.6,.51);
  const edge=paint('Bare aluminium',0x9da69f,.67,.37), bright=paint('Rubbed edge',0xd4cfb6,.51,.42);
  const glass=paint('Armoured glass',0x305966,.33,.25), glare=paint('Glazing facet',0x487887,.38,.26);
  const blue=paint('Deep tinted pane',0x203e47,.37,.28), crack=paint('Glass chips',0x87acaa,.34,.34);
  const stripe=paint('Old ivory paint',0xddd4af), gold=paint('Ochre bands',0xe2a034);
  const flare=paint('Rescue vermilion',0xda592e), oxide=paint('Scorched copper',0x95533b,.39,.61);
  const lens=paint('Landing lights',0xffdf95,.28,.29);
  function mesh(g,m,geo,p=[0,0,0],r=[0,0,0]){
    const o=new T.Mesh(geo,m);o.position.set(...p);o.rotation.set(...r);g.add(o);return o;
  }
  function box(g,m,p,d,r=[0,0,0],bevel=0){
    return mesh(g,m,bevel?new RoundedBoxGeometry(...d,1,bevel):new T.BoxGeometry(...d),p,r);
  }
  function tube(g,m,a,b,ra,rb=ra,n=8,open=false){
    const e=V(b).sub(V(a));
    const o=mesh(g,m,new T.CylinderGeometry(rb,ra,e.length(),n,1,open),mix(a,b,.5));
    o.quaternion.setFromUnitVectors(Y,e.normalize());return o;
  }
  function rail(g,m,path,r=.025,loop=false,n=7){
    for(let i=0;i<(loop?path.length:path.length-1);i++)
      tube(g,m,path[i],path[(i+1)%path.length],r,r,n);
  }
  // Face-local metric UVs also work on the individually folded damage facets.
  function face(g,m,...p){
    const xyz=[],uv=[];
    for(let i=1;i<p.length-1;i++){
      const a=V(p[0]),b=V(p[i]),c=V(p[i+1]);
      const u=b.clone().sub(a),v=c.clone().sub(a),w=u.clone().cross(v);
      if(w.lengthSq()<1e-15)continue;
      xyz.push(...p[0],...p[i],...p[i+1]);
      uv.push(0,0,u.length(),0,v.dot(u.normalize()),w.length()/a.distanceTo(b));
    }
    if(!xyz.length)return;
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.computeVertexNormals();mesh(g,m,geo);
  }
  function skinBand(g,m,a,b,close=true){
    for(let i=0;i<a.length-(close?0:1);i++){
      const j=(i+1)%a.length;face(g,Array.isArray(m)?m[i%m.length]:m,a[i],a[j],b[j],b[i]);
    }
  }
  function slab(g,m,p,delta,rim=m){
    const q=p.map(a=>add(a,delta));face(g,m,...p);face(g,m,...q);skinBand(g,rim,p,q);
  }
  function circ(z,y,w,h,n=12,x=0){
    return Array.from({length:n},(_,i)=>[x+w*Math.sin(2*pi*i/n),y+h*Math.cos(2*pi*i/n),z]);
  }
  function fasteners(g,path,r=.02,m=edge){
    for(const p of path)box(g,m,p,[r*1.5,r*2,r*2]);
  }
  function puncture(g,x,y,z,r,s=1){
    const p=Array.from({length:9},(_,i)=>{
      const t=i*2*pi/9,f=r*[.7,1.4,.93,.98,1.65,.8,1.23,.72,1.22][i];
      return [x,y+Math.sin(t)*f,z+Math.cos(t)*f];
    });
    const a=[x+.005*s,y,z];
    for(let i=0;i<p.length;i++)face(g,i%3===0?edge:ash,a,p[i],p[(i+1)%p.length]);
    const q=p.map(v=>mix(a,v,.61));face(g,black,...q);
  }
  const bank=.34;
  const h=group('Banked airframe',root,[0,1.27,0],[.046,0,bank]);
  h.updateMatrixWorld(true);
  const world=p=>h.localToWorld(V(p)).toArray();
  const hull=group('Spine, outer skins and belly',h), cabin=group('Exposed troop cabin',h);
  const nose=group('Armoured snub nose',h), canopy=group('Fractured pilot glazing',h);
  function section(z,y,w,a){
    return [[-.7,1],[.7,1],[1,.718],[1,-.62],[.76,-.86],[.49,-1],[-.49,-1],[-.76,-.86],[-1,-.62],[-1,.718]]
      .map(([u,v])=>[u*w,y+v*a,z]);
  }
  const front=section(.61,.035,1.14,1.065),rear=section(-1.54,.035,1.14,1.065);
  const aft=section(-2.25,.105,.985,.904),taper=section(-2.89,.245,.676,.644);
  const breakAt=section(-3.17,.296,.54,.513);
  const palette=[skin,light,skin,moss,shade,shade,shade,moss,skin,skin];
  for(let i=0;i<10;i++)if(i!==2&&i!==8){
    let j=(i+1)%10;face(hull,palette[i],front[i],rear[i],rear[j],front[j]);
  }
  skinBand(hull,[skin,skin,moss,shade,shade,shade,shade,moss,skin,light],rear,aft);
  skinBand(hull,[moss,moss,skin,shade,ash,soot,ash,shade,moss,skin],aft,taper);
  skinBand(hull,[ash,soot,ash,soot,ash,soot,ash,soot,ash,ash],taper,breakAt);
  face(hull,hold,...rear);face(hull,black,...breakAt);
  rail(hull,iron,taper,.019,true);
  const tear=group('Shredded aft pressure frame',h);
  for(let i=0;i<10;i++){
    const a=breakAt[i],b=breakAt[(i+1)%10],v=mix(a,b,.35+.2*(i%3));
    const tip=[v[0]*1.18,v[1]*1.17-.09,v[2]-.10-.075*((i*7)%5)];
    face(tear,i%2?soot:ash,a,b,tip);tube(tear,i%2?iron:edge,b,tip,.013,.007,5);
    if(i%2===0)tube(tear,steel,a,add(a,[-.09,-.07,-.23]),.04,.025);
  }
  box(cabin,hold,[0,-.677,-.43],[2.27,.18,2.08]);
  box(cabin,hold,[0,.88,-.45],[2.10,.17,2.1]);
  for(let i=0;i<7;i++)box(cabin,steel,[0,-.577,-1.32+.295*i],[2.05,.027,.035]);
  for(const s of [-1,1]){
    box(cabin,shade,[s*1.09,.054,-1.478],[.14,1.52,.135]);
    box(cabin,moss,[s*1.095,.054,.545],[.14,1.53,.145]);
    box(cabin,moss,[s*1.077,.753,-.455],[.14,.126,1.99]);
    box(cabin,shade,[s*1.094,-.602,-.455],[.15,.115,1.985]);
    box(cabin,iron,[s*1.146,-.53,-.457],[.084,.042,1.935]);
    const door=[[s*1.164,-.53,-1.397],[s*1.164,.601,-1.397],[s*1.164,.69,-1.32],[s*1.164,.69,.391],[s*1.164,.60,.461],[s*1.164,-.53,.461]];
    rail(cabin,steel,door,.032);
    box(cabin,steel,[s*1.133,.832,-.578],[.094,.088,2.46],[0,0,s*.16],.025);
    box(cabin,light,[s*1.185,.852,-.58],[.021,.029,2.45]);
    for(let j=0;j<6;j++)box(cabin,j%2===0?gold:soot,[s*1.172,-.598,-1.21+.293*j],[.016,.055,.265]);
    fasteners(cabin,[...Array.from({length:7},(_,i)=>[s*1.166,-.31+.156*i,.54]),[s*1.166,.54,.54]],.013);
  }
  box(cabin,soot,[0,-.071,-1.32],[1.83,.98,.27],[-.11,0,0],.08);
  for(let i=0;i<3;i++){
    const x=(i-1)*.582;
    box(cabin,pad,[x,-.06,-1.171],[.526,.785,.178],[-.12,0,0],.065);
    box(cabin,pad,[x,-.319,-.966],[.53,.147,.508],[.04,0,0],.043);
    for(const d of [-1,1])box(cabin,(i===2)?gold:iron,[x+.145*d,.014,-1.068],[.045,.569,.028],[-.117,0,.117*d]);
    box(cabin,steel,[x,-.16,-1.012],[.15,.08,.07]);
    box(cabin,edge,[x,-.166,-.968],[.075,.061,.031]);
  }
  for(const x of [-.762,.762]){
    rail(cabin,iron,[[x,-.57,-.52],[x,.711,-.51],[x,.712,.42]],.03);
    for(const z of [-.19,.23])rail(cabin,gold,[[x,.717,z-.07],[x,.55,z-.06],[x,.523,z+.058],[x,.717,z+.072]],.018);
  }
  const slider=group('Seized cabin door',h,[-1.184,0,-.657]);
  box(slider,moss,[0,-.259,0],[.106,.7,1.812],[0,0,0],.036);
  box(slider,skin,[0,.394,0],[.103,.725,1.81],[0,0,0],.033);
  for(const z of [-.417,.417]){
    box(slider,rubber,[-.049,.38,z],[.064,.54,.754],[0,0,0],.03);
    box(slider,blue,[-.087,.38,z],[.023,.446,.667],[0,0,0],.011);
    box(slider,skin,[-.057,-.247,z],[.028,.45,.715],[0,0,0],.011);
    puncture(slider,-.076,-.173,z-.11,.057,-1);
  }
  box(slider,steel,[-.113,-.017,.741],[.085,.078,.173]);
  box(slider,gold,[-.165,-.021,.74],[.028,.035,.13]);

  // A chopped nose with two planes of wraparound glass and a broad chin.
  function chin(y,pts){
    const a=pts.map(([x,z])=>[x,y,z]);
    return [...a,...a.slice(0,-1).reverse().map(([x,y,z])=>[-x,y,z])];
  }
  const sill=chin(-.095,[[1.14,.61],[1.11,1.89],[.83,2.426],[0,2.782]]);
  const brow=chin(-.298,[[1.14,.61],[1.117,1.895],[.846,2.51],[0,2.866]]);
  const jaw=chin(-.62,[[1.14,.61],[1.041,1.864],[.763,2.48],[0,2.743]]);
  const keel=chin(-.88,[[.866,.61],[.819,1.84],[.579,2.263],[0,2.436]]);
  const belly=chin(-1.031,[[.559,.61],[.526,1.704],[.357,1.89],[0,1.944]]);
  skinBand(nose,[skin,light,skin,skin,skin,moss],sill,brow,false);
  skinBand(nose,[moss,skin,shade,shade,moss,skin],brow,jaw,false);
  skinBand(nose,[shade,moss,ash,soot,shade,shade],jaw,keel,false);
  skinBand(nose,[soot,shade,shade,soot,shade,shade],keel,belly,false);
  face(nose,soot,...belly);face(nose,hold,...sill);
  rail(nose,iron,brow,.018);rail(nose,black,sill,.037);
  const roof=chin(.801,[[1.14,.61],[1.073,1.561],[.796,1.86],[0,2.058]]);
  const crown=chin(1.099,[[.799,.61],[.763,1.247],[.615,1.482],[0,1.588]]);
  skinBand(canopy,[skin,moss,shade,shade,moss,skin],roof,crown,false);
  face(canopy,skin,...crown);
  rail(canopy,shade,roof,.052);rail(canopy,light,crown,.023);
  box(canopy,soot,[0,.307,.615],[2.213,1.06,.097]);
  box(canopy,steel,[0,.081,2.008],[1.47,.386,.395],[.26,0,0],.073);
  box(canopy,black,[0,.263,2.018],[1.6,.081,.436],[.12,0,0],.039);
  for(const s of [-1,1]){
    box(canopy,pad,[s*.455,.27,1.001],[.638,.706,.224],[-.168,0,0],.07);
    box(canopy,hold,[s*.455,.669,.964],[.387,.217,.215],[0,0,0],.053);
    for(const d of [-1,1])box(canopy,oxide,[s*.455+d*.15,.335,1.108],[.06,.52,.047],[-.168,0,.17*d]);
  }
  function windshield(a,b,c,d,damage,frame){
    const sample=(u,v)=>mix(mix(a,b,u),mix(d,c,u),v);
    if(!damage){
      face(canopy,glass,a,b,c);face(canopy,blue,a,c,d);
    }else{
      const star=sample(.54,.50);
      const points=[a,mix(a,b,.41),mix(a,b,.85),b,mix(b,c,.25),mix(b,c,.67),c,mix(c,d,.29),mix(c,d,.8),d,mix(d,a,.55),mix(d,a,.37)];
      const breaks=points.map((p,i)=>mix(star,p,damage===2?
        [.84,.92,.6,.47,.71,.98,.85,.92,.61,.39,.89,.81][i]:
        [.19,.26,.18,.23,.18,.09,.27,.37,.15,.25,.17,.11][i]));
      for(let i=0;i<12;i++){
        const j=(i+1)%12;
        if(damage===2&&i===4)continue;
        face(canopy,[glass,glass,glare,glass,glass,blue,blue,blue,glass,glass,glare,glass][i],points[i],points[j],breaks[j],breaks[i]);
        tube(canopy,i%3?crack:edge,breaks[i],breaks[j],.008,.012,5);
        if(i%3!==0)tube(canopy,i%2?crack:blue,breaks[i],mix(breaks[i],points[i],.84),.01,.002,5);
      }
    }
    rail(canopy,frame,[a,b,c,d],.04,true);
  }
  for(let j=0;j<6;j++){
    windshield(roof[j],roof[j+1],sill[j+1],sill[j],[2,0,1,2,0,0][j],shade);
    const a=roof[j],b=sill[j];
    tube(canopy,j===3?moss:skin,a,b,.046,.041);
    for(const k of [.1,.94])tube(canopy,iron,mix(a,b,k-.023),mix(a,b,k+.023),.05,.05);
  }
  tube(canopy,skin,roof[6],sill[6],.046,.041);
  rail(canopy,moss,sill,.044);
  for(const s of [-1,1]){
    const ii=s>0?0:6,di=s>0?1:-1;
    const a=roof[ii],b=sill[ii],c=sill[ii+di],d=roof[ii+di];
    const q=[mix(a,b,.86),mix(b,c,.078),mix(b,c,.91),mix(c,d,.14),mix(d,a,.08),mix(d,a,.91)];
    rail(canopy,steel,q,.018,true);
    const side=(y,z,offset=0)=>[s*(1.14-(z-.61)*.023+offset),y,z];
    const door=[side(-.107,.697,.011),side(-.11,1.811,.011),side(-.298,1.795,.011),
      [s*1.073,-.529,1.641],side(-.532,.7,.003)];
    rail(nose,shade,door,.018,true);
    box(nose,steel,side(-.204,.845,.042),[.056,.072,.221],[0,0,0],.021);
    box(nose,stripe,side(-.195,.853,.078),[.028,.023,.17]);
    tube(nose,iron,side(-.203,1.11,.019),side(-.205,1.795,.026),.017);
    for(let i=0;i<3;i++)puncture(nose,s*(1.128-i*.003),-.182-.023*i,1.471+.126*i,.037+.005*i,s);
    const glassBase=sill[ii+di*2],windTop=roof[ii+di*2];
    const l=mix(glassBase,sill[3],.184),u=mix(windTop,roof[3],.22);
    tube(canopy,steel,add(l,[s*.017,0,.058]),add(mix(l,u,.567),[s*.017,0,.059]),.019,.015);
    tube(nose,steel,add(l,[0,-.02,-.03]),add(l,[s*.068,0,.112]),.042,.032);
    const rad=group('Chin fairing',nose,[.416*s,-.454,2.66],[0,s*.401,0]);
    box(rad,soot,[0,-.02,0],[.884,.311,.125],[0,0,0],.044);
    box(rad,steel,[0,0,.068],[.54,.198,.048],[0,0,0],.021);
    for(let i=0;i<3;i++)box(rad,black,[-.161+.156*i,0,.097],[.086,.147,.029],[0,0,-.15]);
    tube(rad,iron,[s*.316,0,.031],[s*.316,0,.13],.084,.069);
    tube(rad,s>0?lens:blue,[s*.316,0,.132],[s*.316,0,.145],.054);
    rail(nose,iron,[[s*.905,-.267,2.218],[s*1.058,-.203,2.308],[s*1.101,-.189,2.63]],.017);
    box(nose,iron,[s*.936,-.22,2.253],[.121,.095,.138],[0,.454*s,0],.028);
    box(canopy,moss,[s*.387,1.108,1.219],[.561,.042,.47],[0,0,0],.018);
  }
  tube(nose,steel,[0,-.191,2.761],[0,-.19,2.895],.127,.099,12);
  tube(nose,blue,[0,-.19,2.898],[0,-.19,2.918],.077,.074,12);
  face(nose,edge,[.027,-.263,2.859],[.25,-.278,2.759],[.207,-.233,2.768]);
  box(canopy,moss,[0,1.161,1.197],[.212,.124,.37],[0,0,0],.051);
  box(canopy,flare,[0,1.226,1.227],[.133,.058,.152],[0,0,0],.024);
  // Twin raised engine nacelles, split louvres and heat-darkened exhausts.
  const turbines=group('Turbines and cowlings',h);
  box(turbines,shade,[0,1.22,-.578],[1.484,.48,2.34],[0,0,0],.184);
  for(const s of [-1,1]){
    const g=group('Engine',turbines,[s*.684,1.231,0]);
    const c=(z,r,dy=0)=>circ(z,dy,r,r*.992);
    const lines=[c(.729,.313,.065),c(.577,.38,.046),c(-.157,.417,.027),c(-.912,.412,.026),c(-1.551,.386,.013),c(-1.929,.283,.018)];
    for(let i=0;i<lines.length-1;i++){
      skinBand(g,[light,skin,moss,skin,moss][i],lines[i],lines[i+1]);
      rail(g,i===1?light:shade,lines[i],.014,true);
    }
    face(g,soot,...lines.at(-1));face(g,black,...lines[0]);
    rail(g,iron,c(.745,.283,.064),.028,true);
    for(let i=-2;i<=2;i++){
      const w=Math.sqrt(.253**2-(i*.091)**2);
      box(g,steel,[0,.067+i*.091,.743],[w*2,.036,.049],[.163,0,0]);
      box(g,iron,[0,.076+i*.091,.772],[w*1.93,.011,.011]);
    }
    box(g,iron,[0,.068,.789],[.034,.51,.034]);
    box(g,shade,[s*.35,.022,-1.19],[.094,.359,.566],[0,0,0],.042);
    for(const z of [-.275,-.324]){
      const ring=c(z,.421,.029);
      rail(g,z===-.275?iron:shade,ring.slice(0,5),.012);
    }
    for(const z of [.51,.159,-.126,-.463,-.83]){
      const t=(z+.157)/.734;
      const offset=Math.max(0,t)*.037;
      box(g,iron,[s*(.415-offset),.053,z],[.022,.063,.068]);
      box(g,edge,[s*(.424-offset),.053,z],[.022,.032,.037]);
    }
    for(let j=0;j<5;j++){
      box(g,soot,[s*.403,.019,-1.004-.092*j],[.024,.267,.051],[-.12,0,0]);
      box(g,iron,[s*.42,.019,-1.026-.092*j],[.026,.273,.025],[-.12,0,0]);
    }
    const pipe=(l)=>[s*.144*l,.018+.057*l,-1.877-.457*l];
    tube(g,steel,pipe(0),pipe(.79),.255,.222,12,true);
    tube(g,oxide,pipe(.69),pipe(.84),.231,.23,12,true);
    tube(g,iron,pipe(.83),pipe(1),.224,.236,12,true);
    tube(g,black,pipe(.97),pipe(1.008),.211,.213,12);
    const port=group('Aft side panel',h,[s*1.05,.074,-1.892],[0,-s*.216,0]);
    box(port,moss,[0,0,0],[.065,1.07,.605],[0,0,0],.031);
    box(port,steel,[s*.041,.223,.005],[.068,.468,.531],[0,0,0],.026);
    box(port,blue,[s*.078,.226,.004],[.027,.371,.438],[0,0,0],.013);
    box(port,shade,[s*.044,-.268,-.061],[.032,.319,.39],[0,0,0],.015);
    for(const z of [-.126,-.051,.024])box(port,soot,[s*.066,-.27,z],[.018,.211,.035],[-.173,0,0]);
    for(const z of [-.249,.249])fasteners(port,[.457,-.44,-.125].map(y=>[s*.052,y,z]),.017);
  }
  const torn=group('Ripped cabin panel',h,[1.172,.806,-1.406],[.134,-.032,.154]);
  const corners=[[0,.03,-.15],[0,.03,.52],[.076,-.452,.54],[.113,-.461,.406],[.086,-.361,.426],[.21,-.537,.265],[.058,-.32,.249],[.133,-.411,.101],[.191,-.568,-.13]];
  for(let i=1;i<corners.length;i++){
    face(torn,i%3===0?moss:skin,[.044,-.2,.168],corners[i-1],corners[i]);
    tube(torn,i<3?shade:edge,corners[i-1],corners[i],.012,.01,5);
  }
  face(torn,moss,[.044,-.2,.168],corners.at(-1),corners[0]);
  box(torn,iron,[.045,-.054,.188],[.092,.109,.711],[0,0,0],.031);
  fasteners(torn,[0,.14,.28,.42].map(z=>[.094,-.05,z]),.021);
  rail(torn,black,[[0,0,-.143],[.14,-.621,-.138],[.204,-.764,.077],[.219,-.742,.197]],.022);
  rail(torn,oxide,[[0,0,.24],[.14,-.586,.19],[.149,-.667,.137]],.012);
  const rot=group('Bent main rotor head',h,[.018,1.409,-.377],[.113,-.054,-.286]);
  const spindle=(m,a,b,r,R=r,n=12)=>tube(rot,m,[0,a,0],[0,b,0],r,R,n);
  spindle(steel,-.116,.161,.512,.387);
  spindle(moss,.143,.241,.391,.358);
  spindle(iron,.217,.315,.304,.31);
  spindle(black,.315,.647,.19,.165);
  spindle(edge,.396,.569,.211,.211);
  spindle(steel,.588,.745,.34,.314,8);
  spindle(iron,.725,.811,.277,.238,8);
  spindle(shade,.812,.885,.218,.184);
  spindle(gold,.885,.921,.116,.095,8);
  for(let i=0;i<4;i++){
    const blade=group('Broken rotor spar',rot,[0,.678,0],[0,1.212+pi/2*i,0]);
    const span=[2.491,1.865,3.18,1.82][i], kink=[.244,.319,-.819,.035][i];
    box(blade,steel,[.46,0,0],[.581,.139,.226],[0,0,0],.039);
    box(blade,iron,[.749,0,0],[.331,.124,.291],[0,0,0],.036);
    tube(blade,steel,[.461,-.094,0],[.461,.094,0],.115,.112);
    tube(blade,edge,[.461,.087,0],[.461,.122,0],.067,.067,6);
    tube(blade,iron,[.173,-.401,-.09],[.551,-.075,-.074],.04);
    tube(blade,edge,[.39,-.206,.121],[.456,.049,.134],.023);
    for(const z of [-.075,.075])tube(blade,edge,[.741,.053,z],[.741,.088,z],.036,.036,6);
    const p=(t,z,y=0)=>[.84+t*(span-.84),y+(t>.49?(t-.49)*kink*1.92:0),z+(t>.49?(t-.49)*.16*(i-1.5):0)];
    const band=(t)=>[p(t,-.153),p(t,.169),p(t,.169,-.049),p(t,-.153,-.049)];
    const bands=[0,.109,.179,.49,.71,.776,.839,.907];
    for(let j=0;j<bands.length-1;j++){
      const a=bands[j],b=bands[j+1],m=[steel,ash,soot,rubber,gold,soot,steel][j];
      skinBand(blade,[m,i%2?iron:edge,m,steel],band(a),band(b));
      if(i===2||i===0)face(blade,j===2?stripe:iron,p(a,.097,.005),p(b,.097,.005),p(b,.154,.006),p(a,.154,.006));
    }
    const fractions=[.149,.043,-.043,-.093,-.153];
    for(let j=0;j<4;j++){
      const z=fractions[j],Z=fractions[j+1];
      slab(blade,j===2?iron:steel,[p(.902,z),p(.902,Z),p(.971+.024*((j+2*i)%4),(z+Z)*.5)],[0,-.042,0],edge);
    }
    tube(blade,edge,p(.887,-.125,-.025),p(1.058,-.111,-.035),.022,.012,6);
  }
  // Folded lips and a few streaks of abraded primer on the impact side.
  const scars=group('Buckled panels and grazing damage',h);
  function scuff(a,b,c,delta){
    function p(u,v,k=1){return add(a.map((x,i)=>x+u*(b[i]-x)+v*(c[i]-x)),delta.map(q=>q*k))}
    for(const [i,u,v,w] of [[0,.08,.265,.67],[1,.157,.449,.344],[2,.029,.581,.295]]){
      const lip=p(u+w*.36,v+.039,2.7),base=p(u+w*.32,v-.026);
      const A=p(u,v+.087),B=p(u+w,v-.165);
      face(scars,ash,A,lip,base);face(scars,soot,B,lip,base);
      face(scars,i===1?oxide:edge,B,lip,p(u+w*.52,v+.046));
      face(scars,i===0?bright:iron,A,lip,p(u+w*.137,v+.094));
    }
  }
  scuff(brow[1],brow[2],jaw[2],[.008,0,.005]);
  scuff(crown[2],crown[3],roof[2],[0,.007,.005]);
  scuff(aft[2],taper[2],taper[3],[.007,0,-.005]);
  scuff(rear[9],aft[9],aft[8],[-.007,0,-.005]);
  scuff(aft[0],aft[1],taper[1],[0,.009,-.003]);
  const gash=group('Torn door trim',h);
  const upperLip=[[1.148,-.131,1.24],[1.142,-.143,1.387],[1.188,-.221,1.481],[1.166,-.256,1.569],[1.125,-.279,1.761]];
  const lowerLip=[[1.147,-.161,1.24],[1.143,-.253,1.368],[1.133,-.266,1.481],[1.141,-.294,1.569],[1.122,-.306,1.761]];
  skinBand(gash,[ash,soot,black,ash],upperLip,lowerLip,false);
  rail(gash,edge,upperLip,.009);
  rail(gash,oxide,lowerLip.slice(1),.008);
  for(const s of [-1,1]){
    const row=[.11,.33,.52,.74,.88].map(u=>add(mix(aft[s>0?2:9],aft[s>0?3:8],u),[s*.005,0,-.014]));
    fasteners(scars,row,.019,iron);
    const seam=row.map(a=>add(a,[-s*.025,.002,-.066]));
    rail(scars,shade,seam,.014);
  }
  // Airframe bears on its low cheek. Separate wheels sit at their own contact heights.
  h.position.y -= new T.Box3().setFromObject(h,true).min.y;
  h.updateMatrixWorld(true);
  function settle(g){
    g.position.y-=new T.Box3().setFromObject(g,true).min.y;g.updateMatrixWorld(true);
  }
  for(const s of [-1,1]){
    const leg=group('Collapsed wheel support',h);
    const base=[s*1.018,-.41,-1.767],end=[s*1.39,-.489,-1.776];
    tube(leg,shade,base,end,.277,.163,8);
    tube(leg,steel,end,add(end,[s*.087,.021,0]),.144,.125,8);
    tube(leg,iron,[s*1.002,-.451,-1.228],end,.062,.086);
    tube(leg,steel,[s*.814,-.352,-2.315],end,.078,.08);
    box(leg,moss,[s*1.125,-.327,-1.739],[.389,.191,.498],[0,0,0],.078);
    box(leg,s>0?flare:lens,[s*1.272,-.261,-1.651],[.144,.115,.121],[0,0,0],.037);
    for(const rearWheel of [true,false]){
      const r=rearWheel?.337:.284,z=rearWheel?-1.703:1.52;
      const gear=group(rearWheel?'Main wheel':'Nose wheel',root,
        [s>0?(rearWheel?2.023:1.67):(rearWheel?-1.731:-1.41),0,z],
        [0,s*(rearWheel?-.173:-1.004),s>0?(rearWheel?.261:-.394):1.101]);
      mesh(gear,rubber,new T.TorusGeometry(r*.72,r*.272,8,16),[0,0,0],[0,pi/2,0]);
      for(let i=0;i<16;i++){
        const a=pi*i/8;
        box(gear,tire,[0,r*.968*Math.cos(a),r*.968*Math.sin(a)],[r*.352,r*.079,r*.229],[a,.127,0]);
      }
      tube(gear,iron,[-r*.258,0,0],[r*.258,0,0],.53*r,.53*r,12);
      tube(gear,soot,[r*.24*s,0,0],[r*.274*s,0,0],r*.401,r*.401,12);
      tube(gear,moss,[r*.274*s,0,0],[r*.366*s,0,0],r*.24,r*.201,8);
      tube(gear,edge,[r*.346*s,0,0],[r*.411*s,0,0],r*.136,r*.11,6);
      for(let i=0;i<6;i++){
        const a=i*pi/3;
        box(gear,edge,[r*.279*s,r*.321*Math.cos(a),r*.321*Math.sin(a)],[.023,.024,.024]);
      }
      settle(gear);
      const hub=gear.localToWorld(V([-.127*s,0,0])).toArray();
      const upper=world(rearWheel?end:[s*.953,-.523,1.509]);
      const brace=world(rearWheel?[s*.832,-.447,-2.199]:[s*.819,-.636,1.099]);
      const struts=group('Buckled suspension');
      tube(struts,steel,gear.position.toArray(),hub,.098,.087);
      tube(struts,steel,upper,mix(upper,hub,.56),.101,.081);
      tube(struts,edge,mix(upper,hub,.525),hub,.062,.048);
      tube(struts,iron,brace,mix(hub,upper,.237),.049,.052);
      tube(struts,gold,mix(upper,hub,.39),mix(upper,hub,.464),.087,.087);
    }
  }
  const corner=group('Ruptured boom',root,[.284,0,-3.939],[.002,-.153,-.093]);
  const rings=[[0,1.286,.423],[-.295,1.18,.409],[-.879,.908,.359],[-1.356,.743,.33],[-1.562,.672,.32],[-1.71,.615,.313],[-1.871,.56,.302],[-2.405,.332,.261],[-2.666,.272,.263],[-2.971,.251,.215]];
  const tail=rings.map(([z,y,r])=>circ(z,y,r,r,10));
  for(let i=0;i<tail.length-1;i++){
    skinBand(corner,[ash,shade,moss,gold,shade,gold,skin,moss,shade][i],tail[i],tail[i+1]);
    if([0,2,7].includes(i))rail(corner,i===0?iron:shade,tail[i],.017,true);
  }
  face(corner,black,...tail[0]);face(corner,soot,...tail.at(-1));
  for(let i=0;i<10;i++){
    const a=tail[0][i],b=tail[0][(i+1)%10],tip=add(mix(a,b,.31),[.01,.048,.084+.049*((7*i)%4)]);
    face(corner,i%2?soot:ash,a,b,tip);tube(corner,i%2?iron:edge,a,tip,.013,.007);
  }
  rail(corner,steel,rings.map(([z,y,r])=>[0,y+r,z]),.036);
  const fin=[[0,.201,-2.334],[0,.582,-2.46],[0,1.879,-3.177],[0,1.963,-3.593],[0,.852,-3.337],[0,.154,-3.051],[0,.057,-2.724]];
  slab(corner,moss,fin.map(p=>add(p,[-.095,0,0])),[.19,0,0],skin);
  for(const s of [-1,1]){
    const F=(x,y,z)=>[s*x,y,z];
    face(corner,skin,F(.098,.609,-2.486),F(.098,1.84,-3.179),F(.098,1.921,-3.489),F(.098,.567,-3.118));
    face(corner,flare,F(.101,1.697,-3.082),F(.101,1.879,-3.177),F(.101,1.963,-3.593),F(.101,1.694,-3.531));
    face(corner,stripe,F(.105,1.673,-3.067),F(.105,1.569,-3.012),F(.105,1.569,-3.499),F(.105,1.674,-3.526));
    face(corner,shade,F(.104,.571,-3.136),F(.104,.884,-3.23),F(.104,1.541,-3.419),F(.104,.689,-3.209));
    const reach=s>0?.654:1.147;
    const stab=[F(.083,.426,-2.19),F(reach,.425,-2.39),F(reach,.414,-2.621),F(.078,.419,-2.69)];
    slab(corner,skin,stab,[0,-.079,0],shade);
    if(s>0){
      for(let i=0;i<3;i++)face(corner,i===1?iron:shade,F(reach,.422,-2.39-.077*i),F(reach,.422,-2.468-.077*i),F(reach+.118,.476-i*.063,-2.418-.077*i));
    }else box(corner,gold,F(reach,.389,-2.508),[.113,.093,.227]);
    rail(corner,iron,[F(.094,.53,-2.458),F(.094,1.881,-3.173),F(.094,1.956,-3.583)],.018);
    puncture(corner,s*.105,.72,-2.861,.068,s);
    puncture(corner,s*.105,.912,-2.929,.043,s);
  }
  const aftFan=group('Broken anti-torque rotor',corner,[0,1.276,-3.154]);
  tube(aftFan,steel,[-.207,0,0],[.239,0,0],.154,.143,10);
  tube(aftFan,iron,[.228,0,0],[.331,0,0],.126,.121);
  tube(aftFan,edge,[.317,0,0],[.391,0,0],.078,.046);
  for(let i=0;i<4;i++){
    const b=group('Tail rotor paddle',aftFan,[.268,0,0],[.661+i*pi*.5,0,0]);
    const len=[.684,.383,.794,.672][i];
    box(b,iron,[0,.17,0],[.084,.24,.101]);
    box(b,soot,[0,.16+len*.5,.034],[.053,len-.161,.131],[0,.127,0]);
    if(i!==1){
      box(b,stripe,[0,len+.021,.034],[.053,.055,.131],[0,.127,0]);
      box(b,flare,[0,len+.082,.034],[.053,.076,.131],[0,.127,0]);
    }
    tube(b,edge,[.024,.174,0],[.068,.174,0],.027,.026,6);
  }
  settle(corner);
  const severed=group('Dangling cables');
  for(let i=0;i<3;i++){
    const a=world([.152*i-.141,.29+.056*i,-3.17]);
    const b=corner.localToWorld(V([.15*i-.132,1.334-i*.072,-.016])).toArray();
    rail(severed,[rubber,oxide,iron][i],[a,add(mix(a,b,.304),[.042,.017,-.06]),add(mix(a,b,.67),[.088,-.18-.116*i,.04]),b],.026-.004*i);
  }
  const door=group('Detached slider and fragments',root,[2.344,0,-.251],[.103,.393,-.078]);
  const skinPiece=[[-.492,.071,-.74],[.071,.096,-.754],[.269,.044,-.529],[.178,.075,-.464],[.36,.043,-.248],[.217,.065,-.277],[.226,.047,.058],[.341,.024,.416],[.18,.052,.39],[.231,.061,.798],[-.467,.046,.808]];
  for(let j=0;j<skinPiece.length;j++){
    const a=skinPiece[j],b=skinPiece[(j+1)%skinPiece.length];
    face(door,j===4?shade:skin,[-.236,.113,0],a,b);
    tube(door,j>7?shade:edge,a,b,j>7?.029:.013);
  }
  box(door,shade,[-.398,.106,.028],[.099,.046,1.469],[.027,0,0]);
  box(door,stripe,[-.403,.142,.413],[.087,.023,.436],[.027,0,0]);
  rail(door,steel,[[.19,.068,.787],[.581,.086,.618],[.608,.071,.447]],.033);
  rail(door,iron,[[.198,.054,-.509],[.513,.276,-.571],[.549,.344,-.386]],.026);
  face(door,blue,[.217,.057,-.526],[.49,.246,-.539],[.367,.173,-.141]);
  box(door,steel,[-.137,.127,.512],[.095,.041,.226],[.067,0,0],.019);
  settle(door);
  for(const [i,x,z,s] of [[0,1.88,.56,.309],[1,2.131,.961,.219],[2,2.516,.883,.167],[3,.932,2.383,.337],[4,.738,2.638,.135],[5,1.261,2.31,.216],[6,-1.35,-1.041,.328],[7,.808,-3.24,.248],[8,.49,-3.784,.177],[9,-.884,-3.576,.465],[10,1.64,-2.786,.416]]){
    const piece=group('Fragment',root,[x,0,z],[.15,1.51*i,.171]);
    slab(piece,[soot,blue,glass,moss,iron,soot,shade,ash,steel,soot,shade][i],
      [[-.5*s,.087*s,-.23*s],[-.187*s,.284*s,.245*s],[.367*s,.063*s,.51*s],[.452*s,.009*s,-.367*s]],[0,-.019,0],iron);
    settle(piece);
  }

  // Combine rigid pieces per finish and subassembly. Bake only positive scales.
  const pivot=new T.Box3().setFromObject(root,true).getCenter(new T.Vector3());
  pivot.y=0;
  root.updateMatrixWorld(true);
  const result=new T.Group();result.name=root.name;
  const batches=new Map();
  root.traverse(o=>{
    if(!o.isMesh)return;
    let parent=o.parent;
    while(parent.parent!==root&&parent.parent!==h)parent=parent.parent;
    const key=parent.name+' / '+o.material.name;
    if(!batches.has(key))batches.set(key,{m:o.material,p:[],n:[],uv:[]});
    const batch=batches.get(key),g=o.geometry;
    const {position,normal,uv}=g.attributes;
    const normalMatrix=new T.Matrix3().getNormalMatrix(o.matrixWorld),v=new T.Vector3();
    for(let i=0;i<(g.index?.count??position.count);i++){
      const j=g.index?g.index.getX(i):i;
      v.fromBufferAttribute(position,j).applyMatrix4(o.matrixWorld).sub(pivot);
      batch.p.push(v.x,Math.abs(v.y)<1e-10?0:v.y,v.z);
      v.fromBufferAttribute(normal,j).applyNormalMatrix(normalMatrix);
      batch.n.push(v.x,v.y,v.z);
      batch.uv.push(uv.getX(j),uv.getY(j));
    }
    g.dispose();
  });
  for(const [key,b] of batches){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(b.p,3));
    geo.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));
    const o=new T.Mesh(geo,b.m);o.name=key;result.add(o);
  }
  return result;
}

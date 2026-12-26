import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view = [.61,.51,1];

export function createProp(){
  const root = new THREE.Group();
  root.name = 'Oak kitchen table with a cutlery drawer';
  let seed=114720;
  const roll=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const tau=Math.PI*2;
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  function texture(w,h,paint){
    if(typeof document==='undefined') return null;
    const c=document.createElement('canvas');
    c.width=w; c.height=h;
    paint(c.getContext('2d'),w,h);
    const map=new THREE.CanvasTexture(c);
    map.colorSpace=THREE.SRGBColorSpace;
    map.wrapS=map.wrapT=THREE.RepeatWrapping;
    map.anisotropy=4;
    return map;
  }
  // Saw each of the boards on a different chord through the growth rings.
  const grain=texture(1280,896,(ctx,w,h)=>{
    const pixels=ctx.createImageData(w,h);
    const knots=[[.24,.37],[.76,.68],[.42,.51],[.13,.21],[.65,.6],[.82,.42],[.39,.26]];
    for(let b=0;b<7;b++){
      const [cx,cy]=knots[b];
      const p=tau*roll(), heart=roll()*1.3-.25;
      for(let i=0;i<w;i++){
        const u=i/w;
        const drift=.06*Math.sin(8*u+p)+.016*Math.sin(22*u+2*p)+.005*Math.sin(50*u+p);
        const depth=.48+.16*Math.sin(5*u+p)+.064*Math.sin(15*u+p);
        const dx=(u-cx)*6;
        for(let j=0;j<128;j++){
          const v=j/128,dy=v-cy;
          const knot=dx*dx+dy*dy*2.1;
          const y=v-heart+drift+.025*Math.sin(v*6+u*13+p)+.24*dy/(1+12*knot);
          const ridge=19*Math.hypot(y,depth)+.52*Math.sin(14*y+p)+.015*Math.sin(46*u+v*8);
          const e=Math.abs((ridge%1)-.5);
          let value=7*Math.sin(ridge*tau)+6*Math.sin(52*y+p)+6*Math.sin(2.73*ridge);
          value-=24*Math.exp(-e*e*195);
          value+=roll()*13-6;
          if(knot<.06) value-=(b%3===1?93:53)*Math.exp(-knot*290)+12*Math.cos(172*knot)*(1-knot/.06);
          const k=((b*128+j)*w+i)*4;
          pixels.data.set([232+value,201+value*1.19,161+value*1.38,255],k);
        }
      }
    }
    ctx.putImageData(pixels,0,0);
    // Oak rays catch the light across the grain.
    for(let i=0;i<6000;i++){
      const x=roll()*w,y=roll()*h;
      ctx.strokeStyle=roll()<.5?'rgba(97,44,13,.18)':'rgba(255,243,185,.48)';
      ctx.lineWidth=.5+roll()*1.2;
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+1+roll()*8,y+roll()-.5);ctx.stroke();
    }
    for(let i=0;i<47;i++){
      const x=roll()*w,y=roll()*h;
      ctx.strokeStyle='rgba(255,242,193,.32)';ctx.lineWidth=.7;
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+32*roll(),y+26*(roll()-.5));ctx.stroke();
    }
  });
  const enamel=texture(256,256,(ctx,w,h)=>{
    ctx.fillStyle='#edeae3';ctx.fillRect(0,0,w,h);
    for(let i=0;i<2900;i++){
      ctx.fillStyle=i%3?'rgba(111,93,58,.06)':'rgba(255,255,231,.25)';
      ctx.fillRect(w*roll(),h*roll(),1+roll()*13,roll()*1.45);
    }
  });
  function mat(name,color,roughness=.51,map=enamel,metalness=0) {
    return new THREE.MeshStandardMaterial({name,color,roughness,map,metalness});
  }
  const boards=[0xe49b53,0xd99552,0xe49e59,0xda914e,0xe19b56,0xd18b48,0xd69453]
    .map((col,i)=>mat('Hand rubbed oak board '+(i+1),col,.4,grain));
  const edge=mat('Honey oak edge band',0xbf763d,.39);
  const endgrain=mat('Oak peg end grain',0x93562e,.55);
  const wood=mat('Waxed dark oak',0x884a2a,.45);
  const base=mat('Worn peacock green milk paint',0x30645e,.54);
  const relief=mat('Rubbed green moulding',0x437a6e,.44);
  const deep=mat('Deep green apron and coves',0x244b4b,.53);
  const strip=mat('Buttermilk pinstripe',0xe7bd7c,.51);
  const recess=mat('Shadow in drawer seam',0x382b20,.8,null);
  const metal=mat('Oxidised brass backplates',0xa5672f,.43,null,.59);
  const bright=mat('Burnished handle edges',0xe3a346,.3,null,.68);
  function add(g,m,x,y,z){
    const mesh=new THREE.Mesh(g,m);
    mesh.position.set(x,y,z);root.add(mesh);return mesh;
  }
  function box(m,x,y,z,w,h,d,r=.004,segs=1){
    return add(new RoundedBoxGeometry(w,h,d,segs,Math.min(w*.46,h*.46,d*.46,r)),m,x,y,z);
  }
  function round(m,x,y,z,r,h,axis='y',n=18){
    const o=add(new THREE.CylinderGeometry(r,r,h,n),m,x,y,z);
    if(axis==='x')o.rotation.z=Math.PI/2;
    if(axis==='z')o.rotation.x=Math.PI/2;
    return o;
  }
  // One continuous board texture wraps onto the eased edges and underside.
  function board(i,x,z,w,d,across=false){
    const o=box(boards[i],x,.75,z,w,.046,d,.0045,2);
    const {position:p,uv}=o.geometry.attributes;
    for(let k=0;k<p.count;k++){
      const a=across?p.getZ(k)/d:p.getX(k)/w;
      const b=across?p.getX(k)/w:p.getZ(k)/d;
      uv.setXY(k,.5+a*(across?.73:.986),(i+.5+b*.76+.185*p.getY(k)/.046)/7);
    }
  }
  const signs=[-1,1];
  for(let i=0;i<5;i++)board(i,0,(i-2)*.178,1.408,.17765);
  for(const s of signs){
    board(s<0?5:6,s*.752,0,.0957,.89,true);
    for(const z of [-.356,-.178,0,.178,.356]) {
      round(endgrain,s*.739,.7726,z,.0063,.001);
      round(edge,s*.739,.77305,z,.0052,.0003);
    }
  }
  box(wood,0,.722,0,1.566,.017,.858,.007,2);
  box(edge,0,.716,0,1.536,.014,.828,.006);
  box(deep,0,.705,0,1.452,.018,.746,.005);
  // Aprons have a narrow quirk and a raised lower bead on all four faces.
  for(const s of signs) {
    box(base,0,.648,.34*s,1.314,.12,.044);
    box(deep,0,.594,.345*s,1.31,.014,.046);
    box(relief,0,.586,.345*s,1.31,.014,.053,.0065);
    box(relief,0,.694,.345*s,1.31,.017,.054,.005);
    box(strip,0,.601,.362*s,1.314,.0028,.002);
    box(base,.68*s,.648,0,.044,.12,.642);
    box(deep,.685*s,.594,0,.046,.014,.634);
    box(relief,.685*s,.586,0,.053,.014,.634,.006);
    box(relief,.685*s,.694,0,.054,.017,.634,.005);
    box(strip,.702*s,.601,0,.002,.0028,.634);
  }
  // A deep drawer on oak runners under the boards, with a cockbeaded face.
  box(wood,0,.635,.101,.465,.088,.47,.005);
  for(const s of signs)box(edge,s*.243,.623,.101,.021,.065,.482);
  box(recess,0,.645,.362,.501,.091,.005,.003);
  box(relief,0,.645,.37,.494,.085,.022,.006,2);
  box(deep,0,.645,.381,.467,.063,.004,.003);
  box(base,0,.645,.384,.459,.056,.008,.003);
  for(const s of signs) {
    const x=.075*s;
    round(metal,x,.652,.389,.0215,.005,'z',28);
    round(bright,x,.652,.392,.019,.003,'z',28);
    round(metal,x,.652,.395,.015,.004,'z',24);
    round(bright,x,.652,.4,.008,.017,'z');
    const knob=add(new THREE.SphereGeometry(.0105,14,8),bright,x,.652,.407);
    knob.scale.z=.83;
    for(const a of signs){
      round(bright,x+a*.011,.652,.397,.0024,.002,'z',12);
      box(wood,x+a*.011,.652,.398,.0028,.0006,.0004).rotation.z=.48;
    }
  }
  const bow=new THREE.CatmullRomCurve3([
    V(-.075,.652,.407), V(-.072,.637,.414),V(-.051,.625,.421), V(0,.622,.424),
    V(.051,.625,.421),V(.072,.637,.414),V(.075,.652,.407)
  ]);
  add(new THREE.TubeGeometry(bow,28,.0046,10,false),bright,0,0,0);
  round(metal,0,.622,.424,.006,.064,'x');
  for(const s of signs)round(bright,s*.031,.622,.424,.0067,.004,'x');
  // A sequence of turned beads, bell, taper, cove and bun foot.
  const profile=[
    [0,.001],[.026,0],[.031,.004],[.034,.013],[.034,.02],[.032,.025],
    [.027,.03],[.026,.035],[.036,.039],[.041,.046],[.043,.056],[.041,.064],
    [.036,.07],[.029,.076],[.028,.081],[.032,.084],[.033,.087],[.032,.091],
    [.027,.094],[.026,.108],[.028,.162],[.032,.237],[.037,.29],
    [.041,.306],[.039,.31],[.037,.316],[.037,.32],[.046,.324],[.048,.33],
    [.047,.335],[.041,.34],[.032,.342],[.027,.35],[.026,.36],[.03,.369],
    [.04,.38],[.049,.398],[.054,.42],[.055,.44],[.053,.453],[.046,.468],
    [.035,.476],[.033,.482],[.041,.487],[.048,.49],[.05,.496],[.047,.502],
    [.04,.505],[.038,.509],[.045,.513],[.051,.519],[.052,.532],[.05,.54],[0,.54]
  ];
  const legGeometry=new THREE.LatheGeometry(profile.map(([r,h])=>new THREE.Vector2(r,h)),24);
  const colors=[];
  for(let k=0;k<legGeometry.attributes.position.count;k++){
    const i=k%profile.length;
    const tone=i<5?wood:i===5||i===26||i===44?edge:
      [7,14,18,24,31,42,48].includes(i)?deep:
      [9,10,11,15,16,27,28,29,45,46,49,50].includes(i)?relief:base;
    const c=tone.color.clone().multiplyScalar(.97+.05*roll());
    colors.push(c.r,c.g,c.b);
  }
  legGeometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  const turned=mat('Lathe turned and rubbed green oak',0xffffff,.47);
  turned.vertexColors=true;
  for(const sx of signs)for(const sz of signs) {
    const x=.65*sx,z=.315*sz;
    add(legGeometry,turned,x,0,z);
    box(base,x,.623,z,.109,.176,.109,.005);
    box(deep,x,.545,z,.112,.023,.112,.004);
    box(relief,x,.538,z,.118,.013,.118,.005);
    box(relief,x,.558,z,.112,.009,.112,.004);
    box(relief,x,.704,z,.119,.015,.119,.006);
    // Drawbore plugs at the joints of both rails.
    for(const y of [.615,.675]){
      round(endgrain,x,y,z+.0545*sz,.005,.0015,'z',12);
      round(endgrain,x+.0545*sx,y,z,.005,.0015,'x',12);
    }
  }
  return root;
}

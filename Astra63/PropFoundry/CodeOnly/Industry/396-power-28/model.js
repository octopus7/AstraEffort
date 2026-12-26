import * as THREE from 'three';

export const view=[-.53,.43,1];

// Oil-bath countershaft reducer, 36:14. Both pitch centres lie on Y=.695.
// The small input shaft projects to the rear; the keyed output is at +Z.
export function createProp(){
  const machine=new THREE.Group();machine.name='Open single reduction mill gearbox';
  const {cos,sin,PI}=Math,tau=2*PI,cy=.695;
  const paint=(name,color,metalness,roughness)=>new THREE.MeshStandardMaterial({
    name,color,metalness,roughness
  });
  const enamel=paint('Deep peacock green casting',0x195655,.35,.36);
  const raised=paint('Raised enamel mouldings',0x327e74,.36,.32);
  const dark=paint('Dark green machined recess',0x133c3e,.37,.48);
  const red=paint('Red lead painted gear web',0xb74427,.32,.36);
  const vermilion=paint('Worn orange flange enamel',0xd96135,.37,.32);
  const cream=paint('Ochre enamel lining',0xf2bc6b,.31,.38);
  const metal=paint('Polished tool steel',0xb0bebf,.78,.26);
  const steel=paint('Hobbed steel gear rim',0x758891,.7,.34);
  const iron=paint('Blued bearing housing',0x3b4c56,.64,.37);
  const oil=paint('Graphite grease',0x20272b,.32,.49);
  const bronze=paint('Cut phosphor bronze pinion',0xbf8545,.71,.35);
  const gold=paint('Bright brass oil cups',0xe3a850,.66,.3);
  const copper=paint('Warm copper drip feed',0xcd6933,.57,.36);
  const ebony=paint('Dark oil in the sump',0x4b2819,.23,.35);
  function mesh(g,m,x,y,z){
    const part=new THREE.Mesh(g,m);part.position.set(x,y,z);machine.add(part);return part;
  }
  function lathe(m,x,y,z,r,h,seg=20,rt=r,axis='z'){
    const piece=mesh(new THREE.CylinderGeometry(rt,r,h,seg),m,x,y,z);
    if(axis==='z')piece.rotation.x=PI/2;
    if(axis==='x')piece.rotation.z=-PI/2;
    return piece;
  }
  const up=(m,x,y,z,r,h,n=12,rt=r)=>lathe(m,x,y,z,r,h,n,rt,'y');
  function ring(m,x,y,z,r,R,w,seg=44){
    const shape=new THREE.Shape();shape.absarc(0,0,R,0,tau);
    const hole=new THREE.Path();hole.absarc(0,0,r,0,tau,true);shape.holes.push(hole);
    return slab(m,x,y,z,shape,w,0,seg/2);
  }
  function outline(points){
    const s=new THREE.Shape(points.map(([x,y])=>new THREE.Vector2(x,y)));
    s.closePath();return s;
  }
  function slab(m,x,y,z,s,w,b=.006,detail=5){
    const g=new THREE.ExtrudeGeometry(s,{depth:w-2*b,bevelEnabled:b>0,bevelThickness:b,
      bevelSize:b,bevelSegments:1,curveSegments:detail}).translate(0,0,b-w/2);
    return mesh(g,m,x,y,z);
  }
  function deck(m,x,y,z,w,h,d,b=.009){
    const X=w/2-b,Z=d/2-b,c=Math.min(X*.28,Z*.28,.034);
    const s=outline([[-X+c,-Z],[X-c,-Z],[X,-Z+c],[X,Z-c],[X-c,Z],
      [-X+c,Z],[-X,Z-c],[-X,-Z+c]]);
    const piece=slab(m,x,y,z,s,h,b);piece.rotation.x=-PI/2;return piece;
  }
  function locknut(x,y,z,r){
    up(iron,x,y+r*.114,z,r*1.29,r*.265);
    up(metal,x,y+r*.62,z,r,r*.78,6,r*.94);
    up(steel,x,y+r*1.17,z,r*.55,r*.39,9);
  }
  function stud(x,y,z,r,k,mat=metal){
    lathe(iron,x,y,z*k,r*1.24,r*.33,10);
    lathe(mat,x,y,(z+r*.5)*k,r,r*.9,6);
  }

  // Cast bedplate with a deep channel, outboard mounting ears and drain boss.
  deck(dark,0,.033,0,1.682,.066,.811,.012);
  deck(enamel,0,.075,0,1.665,.054,.808,.011);
  deck(raised,0,.103,0,1.639,.018,.785,.005);
  deck(dark,0,.127,0,1.364,.062,.571);
  deck(ebony,0,.187,0,1.293,.073,.368);
  for(const k of [-1,1]){
    for(const v of [-1,1]){
      deck(enamel,k*.719,.119,v*.285,.194,.045,.193,.009);
      locknut(k*.731,.141,v*.291,.043);
    }
    deck(enamel,k*.658,.19,0,.109,.157,.448,.014);
    deck(raised,k*.658,.264,0,.121,.034,.491,.008);
    deck(enamel,0,.182,.228*k,1.35,.159,.095,.013);
    deck(raised,0,.262,.229*k,1.416,.039,.117,.009);
    deck(dark,0,.147,.272*k,1.321,.025,.018,.004);
    lathe(iron,.209,.195,.276*k,.046,.021,20);
    lathe(bronze,.209,.195,.298*k,.034,.028,6);
    lathe(oil,.209,.195,.314*k,.017,.008,12);
  }
  lathe(iron,.716,.196,0,.06,.04,20,.06,'x');
  lathe(gold,.745,.196,0,.042,.031,6,.042,'x');

  // Standard 20 degree involute flanks. Tooth angular thickness is reduced
  // slightly for backlash and each leading edge has a small machining bevel.
  const big={x:-.185,count:36,phase:0},small={x:.465,count:14,phase:PI/14};
  function gear(spec,hole,face,width){
    const {x,count,phase}=spec,module=.026, pitch=module*count/2,alpha=PI/9;
    const base=pitch*cos(alpha),root=pitch-1.25*module, tip=pitch+module;
    const inv=t=>Math.tan(t)-t;
    const half=r=>PI/(2*count)+inv(alpha)-inv(Math.acos(Math.min(1,base/r)))-.0009/pitch;
    const r0=Math.max(base,root+.002),rim=[];
    for(let i=0;i<count;i++){
      const ph=phase+tau*i/count;
      const point=(r,a)=>rim.push([r*cos(a+ph),r*sin(a+ph)]);
      point(root,-PI/count);
      point(root,-half(r0)-.004/pitch);
      for(const r of [r0,pitch,tip-.002])point(r,-half(r));
      point(tip,-half(tip)+.002/pitch);
      point(tip,half(tip)-.002/pitch);
      for(const r of [tip-.002,pitch,r0])point(r,half(r));
      point(root,half(r0)+.004/pitch);
    }
    const cut=outline(rim),bore=new THREE.Path();bore.absarc(0,0,hole,0,tau,true);
    cut.holes.push(bore);
    const part=slab(face.clone(),x,cy,0,cut,width,.0017,28);
    const g=part.geometry,pos=g.attributes.position,normal=g.attributes.normal,color=[];
    // Polished outside lands, graphite in the roots and a warm oil stain
    // where the lower teeth dip into the trough.
    for(let i=0;i<pos.count;i++){
      const r=Math.hypot(pos.getX(i),pos.getY(i)),a=Math.atan2(pos.getY(i),pos.getX(i));
      const burnish=Math.max(0,Math.min(1,(r-root)/(tip-root)));
      const tint=(.97+.055*cos(7*a)+.035*sin(19*a))*
        (Math.abs(normal.getZ(i))>.9 ? 1 : .68+.63*burnish);
      const lower=pos.getY(i)<-.402?.78:1;
      color.push(tint*lower,tint*lower,tint*lower*.98);
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(color,3));
    part.material.vertexColors=true;
  }
  gear(big,.372,steel,.213);
  gear(small,.07,bronze,.22);
  const web=new THREE.Shape();web.absarc(0,0,.395,0,tau);
  // Six softly radiused windows on the reduction wheel give a view through
  // the casting to the second bearing stand.
  for(let i=0;i<6;i++){
    const a=tau*i/6+.23;
    const hole=new THREE.Path();
    function p(x,y){return [x*cos(a)-y*sin(a),x*sin(a)+y*cos(a)];}
    hole.moveTo(...p(.174,-.038));
    hole.quadraticCurveTo(...p(.16,0),...p(.174,.038));
    hole.lineTo(...p(.281,.113));
    hole.quadraticCurveTo(...p(.319,.127),...p(.332,.083));
    hole.quadraticCurveTo(...p(.352,0),...p(.332,-.083));
    hole.quadraticCurveTo(...p(.319,-.127),...p(.281,-.113));
    hole.closePath();web.holes.push(hole);
  }
  slab(red,big.x,cy,0,web,.103,.01,8);
  ring(vermilion,big.x,cy,0,.353,.392,.156,64);
  ring(iron,big.x,cy,0,.388,.41,.218,72);
  ring(cream,big.x,cy,0,.364,.373,.16,64);
  lathe(vermilion,big.x,cy,0,.157,.135,36);
  lathe(iron,big.x,cy,0,.131,.195,36);
  lathe(metal,small.x,cy,0,.091,.24,32);
  ring(iron,small.x,cy,0,.089,.107,.228,36);
  for(const k of [-1,1])for(let i=0;i<12;i++){
    const a=tau*i/12+.23;
    stud(big.x+.4*cos(a),cy+.4*sin(a),.109,.011,k);
  }

  // Four independent flared bearing pedestals, with cap screws, a turned
  // bronze sleeve, a cast stiffener down each cheek and a drip-feed oil cup.
  function bearing(spec,k){
    const main=spec===big,x=spec.x,z=.253*k,scale=main?1:.783,
      r=.128*scale,w=.166*scale,h=.161*scale;
    const side=new THREE.Shape();
    side.moveTo(-w*1.26,.141);side.lineTo(w*1.26,.141);
    side.bezierCurveTo(w*.75,.324,w*.61,.443,w*.8,.601);
    side.lineTo(w,.643);side.lineTo(w,.69);side.lineTo(-w,.69);side.lineTo(-w,.643);
    side.lineTo(-w*.8,.601);side.bezierCurveTo(-w*.61,.443,-w*.75,.324,-w*1.26,.141);
    slab(enamel,x,0,z,side,h,.012);
    deck(enamel,x,.131,z,w*2.89,.063,h*1.44,.012);
    deck(raised,x,.168,z,w*2.66,.036,h*1.32,.007);
    const inset=outline([[-w*.81,.211],[w*.81,.211],[w*.49,.432],[w*.53,.568],
      [-w*.53,.568],[-w*.49,.432]]);
    slab(dark,x,0,z+k*h*.50,inset,.017,.004);
    const rib=outline([[-w*.25,.179],[w*.25,.179],[w*.1,.487],[w*.15,.616],
      [-w*.15,.616],[-w*.1,.487]]);
    slab(raised,x,0,z+k*h*.55,rib,.045,.008);
    for(const v of [-1,1]){
      const ridge=outline([[v*w*.98,.181],[v*w*1.186,.181],[v*w*.796,.415],
        [v*w*.819,.635],[v*w*.601,.635],[v*w*.563,.415]]);
      slab(raised,x,0,z+k*h*.5,ridge,.031,.006);
    }
    lathe(enamel,x,cy,z,r*1.05,h*1.21,32);
    deck(raised,x,cy-.026,z,w*2.27,.045,h*1.09,.006);
    deck(oil,x,cy,z,w*2.29,.009,h*1.1,.002);
    deck(enamel,x,cy+.03,z,w*2.29,.051,h*1.11,.007);
    for(const v of [-1,1]){
      const X=x+v*w*.882;
      locknut(X,cy+.057,z,.027*scale);
      up(steel,X,cy-.064,z,.023*scale,.033,6);
    }
    lathe(raised,x,cy,z+k*.052,r*.972,h*.784,32);
    lathe(iron,x,cy,z+k*.076,r*.86,h*.59,32);
    lathe(gold,x,cy,z+k*.095,r*.708,h*.487,32);
    lathe(oil,x,cy,z+k*.109,r*.591,h*.374,32);
    deck(raised,x,.622,z,1.75*w,.029,h*1.31,.006);
    const y=cy+1.04*r;
    up(gold,x,y+.003,z,.022,.045,10);
    up(iron,x,y+.025,z,.031,.023,6);
    up(gold,x,y+.051,z,.021,.035,16,.049);
    up(copper,x,y+.088,z,.049,.047,16,.045);
    up(gold,x,y+.116,z,.052,.013,16);
    up(iron,x,y+.124,z,.04,.006);
    up(gold,x,y+.136,z,.014,.022,8);
  }
  for(const k of [-1,1]){bearing(big,k);bearing(small,k);}
  for(const [spec,k,r] of [[big,1,.067],[small,-1,.051]]){
    const x=spec.x;
    lathe(steel,x,cy,0,r,.808,32);
    lathe(metal,x,cy,k*.485,r,.222,32);
    lathe(iron,x,cy,k*.421,r*1.245,.042,28);
    lathe(bronze,x,cy,k*.445,r*1.26,.009,28);
    const key=new THREE.BoxGeometry(r*.54,r*.28,.132);
    mesh(key,iron,x,cy+r,k*.518);
    lathe(steel,x,cy,k*.595,r*.914,.008,32);
    lathe(iron,x,cy,k*.599,r*.27,.002,16);
    lathe(oil,x,cy,k*.6,r*.135,.002,12);
    lathe(iron,x,cy,-k*.401,r*1.116,.03,24);
    lathe(metal,x,cy,-k*.42,r,.013,24);
    lathe(steel,x,cy,-k*.431,r*.54,.014,6);
  }
  return machine;
}

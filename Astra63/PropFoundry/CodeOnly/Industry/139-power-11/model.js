import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.375,.24,1];

export function createProp() {
  const group = new THREE.Group();
  const batches = new Map();
  const V = (xyz) => new THREE.Vector3(...xyz);
  const up = V([0,1,0]);
  const X = [1,0,0], Y = [0,1,0], Z = [0,0,1];
  const tau = 2 * Math.PI;
  const {sin, cos} = Math;
  const mat = (name, color, metalness, roughness, options={}) =>
    new THREE.MeshStandardMaterial({name, color, metalness, roughness, ...options});
  const orient = (axis) => new THREE.Quaternion().setFromUnitVectors(up,V(axis).normalize());
  const offset = (p,d,k) => p.map((v,i)=>v+d[i]*k);
  function add(g, m, p, q) {
    if (q) g.applyQuaternion(q);
    g.translate(...p);
    if (!batches.has(m)) batches.set(m,[]);
    batches.get(m).push(g.index ? g.toNonIndexed() : g);
  }
  function finish() {
    for (const [m, gs] of batches) {
      const mesh = new THREE.Mesh(mergeGeometries(gs),m);
      mesh.name = m.name;
      group.add(mesh);
    }
    const bounds=new THREE.Box3().setFromObject(group,true);
    const center=bounds.getCenter(new THREE.Vector3());
    for(const mesh of group.children) mesh.geometry.translate(-center.x,-bounds.min.y,-center.z);
    return group;
  }

  // Radial profiles run from the negative to the positive end of the axis.
  // Keep the sharp creases at shoulders while smoothing the turned mouldings.
  function turn(m,p,axis,profile,n=28) {
    const pos=[], norm=[], uv=[], idx=[];
    const slopes = profile.slice(1).map(([r,y],j) => {
      const dr = r-profile[j][0], dy = y-profile[j][1];
      const l = Math.hypot(dr,dy);
      return [dy/l,-dr/l];
    });
    function normal(i,j) {
      const a=slopes[i], b=slopes[j];
      if (!b || a[0]*b[0]+a[1]*b[1]<.56) return a;
      const x=a[0]+b[0], y=a[1]+b[1], l=Math.hypot(x,y);
      return [x/l,y/l];
    }
    for(let i=0;i<slopes.length;i++) {
      const left=normal(i,i-1), right=normal(i,i+1);
      const k=pos.length/3;
      for (let j=0;j<=n;j++) {
        const a=tau*j/n;
        const f=n<=8 ? tau*(j+.5)/n : a;
        for(let b=0;b<2;b++) {
          const [r,y]=profile[i+b], [nr,ny]=b?right:left;
          pos.push(r*sin(a),y,r*cos(a));
          norm.push(nr*sin(f),ny,nr*cos(f));
          uv.push(j/n, y);
        }
        if(j<n) {
          const t=k+j*2;
          if (profile[i][0]>0) idx.push(t,t+2,t+1);
          if (profile[i+1][0]>0) idx.push(t+2,t+3,t+1);
        }
      }
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    geo.setAttribute('normal',new THREE.Float32BufferAttribute(norm,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geo.setIndex(idx);
    if(n<=8) {
      const flat=geo.toNonIndexed();
      flat.computeVertexNormals();
      add(flat,m,p,orient(axis));
    } else add(geo,m,p,orient(axis));
  }
  function disc(m,p,d,r,length,b=0,n=24) {
    const h=length/2;
    turn(m,p,d,b>0 ? [[0,-h],[r-b,-h],[r,b-h],[r,h-b],[r-b,h],[0,h]]
                   : [[0,-h],[r,-h],[r,h],[0,h]],n);
  }
  function ring(m,p,d,r,t,n=32,s=8) {
    const g=new THREE.TorusGeometry(r,t,s,n);
    g.rotateX(-Math.PI/2);
    add(g,m,p,orient(d));
  }
  function block(m,p,w,h,l,b=.01,rot) {
    add(new RoundedBoxGeometry(w,h,l,1,b),m,p,rot && new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)));
  }

  function cast(m,shape,p,depth,bevel,rotate) {
    const g=new THREE.ExtrudeGeometry(shape,{depth:depth-2*bevel, bevelThickness:bevel,
      bevelSize:bevel,bevelSegments:2,curveSegments:shape.holes.length>2 ? 7:13});
    g.translate(0,0,bevel-depth/2);
    add(g,m,p,rotate && new THREE.Quaternion().setFromEuler(new THREE.Euler(...rotate)));
  }

  // Rolled metal with uneven mill scale and very fine orphaned spots of oxide.
  function patina(seed, amount, stretch=1) {
    if (typeof document==='undefined') return null;
    let k=seed;
    const rand=()=>((k=Math.imul(k,1664525)+1013904223>>>0)/4294967296);
    const c=document.createElement('canvas');
    c.width=512; c.height=256;
    const ctx=c.getContext('2d');
    ctx.fillStyle='#f7f7f7'; ctx.fillRect(0,0,512,256);
    for (let i=0;i<21000;i++) {
      const x=rand()*512,y=rand()*256;
      const r=i<1200 ? 4+rand()*22 : .25+rand()*.94;
      ctx.fillStyle=i%5===0?'#996842':'#373835';
      ctx.globalAlpha=amount*rand()*(i<1200?.056:.22);
      for (const dx of x<r?[0,512]:x>512-r?[0,-512]:[0]) {
        for(const dy of y<r?[0,256]:y>256-r?[0,-256]:[0]){
          ctx.beginPath();
          ctx.ellipse(x+dx,y+dy,r,r*(.28+rand()*.65),0,0,tau);
          ctx.fill();
        }
      }
    }
    const tex=new THREE.CanvasTexture(c);
    tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
    tex.repeat.set(1,stretch);
    return tex;
  }

  // One cast arch with matching stepped rebate, door and fire-side lining.
  const skin=patina(201,1.22,1);
  const clinker=patina(344,1.55,1);
  const enamel=patina(726,1.09,1);
  if (enamel) {
    enamel.offset.x=.5;
    const ctx=enamel.image.getContext('2d');
    ctx.globalAlpha=1;
    ctx.scale(512,256);
    const heat=ctx.createRadialGradient(.477,.673,.163,.477,.673,.289);
    heat.addColorStop(0,'rgba(33,23,26,.85)');
    heat.addColorStop(.36,'rgba(90,47,30,.32)');
    heat.addColorStop(1,'rgba(183,100,36,0)');
    ctx.fillStyle=heat;
    ctx.fillRect(0,0,1,1);
    const ash=ctx.createLinearGradient(0,.793,0,.92);
    ash.addColorStop(0,'rgba(45,20,17,0)');
    ash.addColorStop(1,'rgba(44,30,28,.75)');
    ctx.fillStyle=ash;
    ctx.fillRect(0,0,1,1);
  }
  const iron=mat('Graphite iron casting',0x394853,.57,.48,{map:skin});
  const steel=mat('Polished blue steel',0x6a767d,.69,.38,{map:skin});
  const edges=mat('Wear along raised edge',0x858b86,.58,.43);
  const door=mat('Burnt oxide enamel',0xb44c32,.39,.46,{map:enamel});
  const lips=mat('Hand rubbed oxide ridges',0xbd5835,.49,.42,{map:skin});
  const recess=mat('Black lead and cinders',0x242a2f,.44,.64,{map:clinker});
  const soot=mat('Soot in draught throat',0x14171b,.17,.79);
  const fire=mat('Heat within the register',0x280d0a,.07,.83,{emissive:0xe64609,emissiveIntensity:.85});
  const hot=mat('Reflection between bars',0x793114,.28,.56,{emissive:0xc8400a,emissiveIntensity:.3});
  if (typeof document!=='undefined') {
    const c=document.createElement('canvas');
    c.width=c.height=192;
    const ctx=c.getContext('2d'), data=ctx.createImageData(192,192);
    for(let y=0;y<192;y++) for(let x=0;x<192;x++) {
      const i=(192*y+x)*4;
      const d=Math.hypot(x-93,(y-119)*1.23)/107;
      const flicker=sin(x*.235+y*.074)*.073+cos(x*.136-y*.032)*.17+sin(x*.391-y*.26)*.05;
      const t=Math.max(0,.94-.7*d+flicker);
      data.data.set([Math.min(255,390*t),200*t*t,52*t*t*t,255],i);
    }
    ctx.putImageData(data,0,0);
    fire.emissive.setHex(0xffbb55);
    fire.emissiveMap=new THREE.CanvasTexture(c);
    fire.emissiveMap.colorSpace=THREE.SRGBColorSpace;
  }
  const bronze=mat('Fire darkened bronze',0x94572c,.69,.47,{map:skin});
  const brass=mat('Burnished brass pin caps',0xdba24f,.72,.32);
  const wood=mat('Oiled walnut grip',0x77391e,.07,.43,{map:skin});
  const walnut=mat('Raised walnut turnings',0x96451f,.13,.44);
  const back=[0,0,-1];
  const cx=-.023, cy=.327;
  function arch(t) {
    const s=new THREE.Shape();
    const w=.416-t, base=.012+t, spring=.419-t*.29, crown=.68-t;
    const radius=.056-t*.219;
    s.moveTo(-w+radius,base);
    s.lineTo(w-radius,base);
    s.quadraticCurveTo(w,base,w,base+radius);
    s.lineTo(w,spring);
    s.bezierCurveTo(w,spring+(crown-spring)*.64,w*.617,crown,0,crown);
    s.bezierCurveTo(-w*.617,crown,-w,spring+(crown-spring)*.64,-w,spring);
    s.lineTo(-w,base+radius);
    s.quadraticCurveTo(-w,base,-w+radius,base);
    s.closePath();
    return s;
  }
  function frame(m,outside,inside,z,d,b) {
    const s=arch(outside);
    if(typeof inside==='number') s.holes.push(arch(inside));
    else {
      const h=new THREE.Path();
      h.absarc(cx,cy,.154,0,tau,true);
      s.holes.push(h);
    }
    cast(m,s,[0,0,z],d,b);
  }
  frame(iron,0,.121,-.012,.107,.012);
  frame(steel,.006,.025,.041,.017,.0036);
  frame(recess,.066,.133,.045,.041,.008);
  frame(bronze,.069,.083,.066,.015,.0038);
  frame(door,.095,null,.084,.073,.012);
  frame(lips,.102,.118,.123,.022,.005);
  frame(iron,.087,.133,-.071,.027,.005);
  frame(recess,.129,null,-.015,.103,.009);

  function stud(x,y,z,r,d=Z) {
    const p=[x,y,z];
    disc(recess,p,d,r*1.23,r*.34,.001,14);
    disc(edges,offset(p,d,r*.505),d,r,r*.925,r*.13,6);
  }
  function button(x,y,z,r,m=edges) {
    turn(m,[x,y,z],Z,[[r,-.003],[r,.22*r],[r*.73,.64*r],[0,.78*r]],12);
  }
  for(const [x,y] of [[0,.635],[-.161,.611],[.161,.611],[-.297,.551],[.297,.551],
    [-.366,.441],[.366,.441],[-.374,.309],[.374,.218],[-.374,.085],[.374,.085],
    [-.228,.055],[.228,.055],[0,.055]]) stud(x,y,.042,.018);
  for(const side of [-1,1]) {
    for(const y of [.185,.365]) stud(side*.266,y,-.066,.017,back);
    stud(side*.174,.461,-.066,.017,back);
    stud(side*.119,.174,-.066,.017,back);
  }
  // Recessed fire-side grille and blackened throat of the rotating air register.
  const hub=[cx,cy,0];
  const centre=z=>[cx,cy,z];
  turn(recess,hub,Z,[[.132,-.077],[.166,-.077],[.175,-.068],[.175,-.053],
    [.153,-.043],[.153,.121],[.143,.132],[.131,.12],[.131,-.07],[.132,-.077]],40);
  disc(soot,centre(-.037),Z,.148,.012,0,36);
  add(new THREE.CircleGeometry(.144,36),fire,centre(.083));
  for(let i=-4;i<=4;i++) {
    const x=.027*i, h=Math.sqrt(.137*.137-x*x);
    block(recess,[cx+x,cy,-.055],.012,2*h,.028,.003);
    block(hot,[cx+x,cy,.094],.007,2*h,.009,.002);
    block(recess,[cx+x+.001,cy,.1],.007,2*h,.008,.001);
  }

  turn(iron,hub,Z,[[.128,.113],[.171,.113],[.183,.128],[.183,.15],[.174,.158],
    [.156,.158],[.151,.151],[.151,.133],[.128,.133],[.128,.113]],48);
  ring(bronze,centre(.156),Z,.17,.0055,48,6);
  for(let i=0;i<8;i++) {
    const a=tau*(i+.5)/8;
    button(cx+.170*sin(a),cy+.170*cos(a),.158,.0084,brass);
  }
  const damper=new THREE.Shape();
  damper.absarc(0,0,.152,0,tau,false);
  for (let i=0;i<6;i++) {
    const a=tau*i/6+.178, b=a+.592;
    const slot=new THREE.Path();
    slot.absarc(0,0,.127,a,b,false);
    slot.lineTo(.059*cos(b-.082),.059*sin(b-.082));
    slot.absarc(0,0,.059,b-.082,a+.082,true);
    slot.closePath();
    damper.holes.push(slot);
  }
  cast(steel,damper,centre(.155),.032,.0035);
  ring(iron,centre(.17),Z,.14,.0054,40,6);
  disc(recess,centre(.174),Z,.051,.015,.003,24);
  disc(bronze,centre(.184),Z,.045,.027,.005,22);

  // The small stop lever turns the draught plate through one slot pitch.
  const handAngle=-.58, hand=[cos(handAngle),sin(handAngle),0];
  block(bronze,offset(centre(.195),hand,.093),.206,.03,.023,.007,[0,0,handAngle]);
  block(brass,offset(centre(.207),hand,.103),.141,.01,.006,.002,[0,0,handAngle]);
  disc(brass,centre(.206),Z,.033,.029,.005,6);
  disc(steel,centre(.222),Z,.013,.014,.002,16);
  block(recess,centre(.23),.018,.003,.004,.0008,[0,0,.23]);
  const tip=offset(centre(.191),hand,.191);
  turn(brass,tip,Z,[[.018,-.005],[.023,.001],[.024,.022],[.016,.027],[.016,.055],
    [.021,.061],[.023,.071],[.021,.079],[.012,.084],[0,.085]],16);

  // Mortised hinges. Their straps broaden at the pivot and terminate in a round eye.
  for(const y of [.174,.431]) {
    block(iron,[-.374,y,.085],.089,.137,.096,.012);
    for (const dy of [-.051,.051]) {
      disc(steel,[-.364,y+dy,.142],Y,.033,.042,.005,16);
      disc(bronze,[-.364,y+dy,.142],Y,.021,.06,.003,14);
    }
    disc(brass,[-.364,y+.08,.142],Y,.028,.015,.003,14);
    disc(iron,[-.364,y,.142],Y,.036,.059,.004,18);
    const tongue = new THREE.Shape();
    tongue.moveTo(-.365,-.027); tongue.lineTo(-.331,-.027); tongue.lineTo(-.245,-.018);
    tongue.bezierCurveTo(-.21,-.024,-.211,.024,-.245,.018);
    tongue.lineTo(-.331,.027); tongue.lineTo(-.365,.027); tongue.closePath();
    cast(iron,tongue,[0,y,.143],.041,.005);
    disc(steel,[-.245,y,.158],Z,.029,.023,.005,20);
    button(-.245,y,.169,.016,brass);
    button(-.306,y,.163,.012);
  }

  // Hook, keeper and forged latch with a turned wooden grip.
  const pivot=[.221,.324,.185], angle=-.127;
  const along=[cos(angle),sin(angle),0];
  disc(iron,[.221,.324,.14],Z,.056,.068,.008,26);
  disc(steel,[.221,.324,.17],Z,.051,.018,.003,24);
  block(iron,offset(pivot,along,.118),.252,.044,.041,.009,[0,0,angle]);
  disc(iron,offset(pivot,Z,.001),Z,.039,.053,.007,24);
  stud(.221,.324,.213,.023);
  block(steel,[.374,.304,.074],.082,.134,.078,.011);
  block(iron,[.374,.292,.132],.067,.108,.086,.012);
  block(steel,[.374,.267,.185],.056,.035,.093,.007);
  block(steel,[.374,.291,.218],.054,.07,.027,.008);
  button(.374,.29,.231,.013,brass);
  stud(.374,.359,.111,.014);
  const grip=offset(pivot,along,.231);
  turn(brass,grip,along,[[.019,-.018],[.024,-.013],[.029,.001],[.029,.033],
    [.026,.037],[.012,.037]],20);
  turn(wood,grip,along,[[.019,.028],[.032,.037],[.034,.051],[.029,.066],
    [.028,.09],[.035,.145],[.036,.169],[.032,.186],[.023,.195],[0,.195]],24);
  for(const t of [.047,.058,.16,.171]) ring(walnut,offset(grip,along,t),along,t>.1?.035:.032,.002,24,5);
  disc(brass,offset(grip,along,.195),along,.025,.019,.005,20);
  disc(iron,offset(grip,along,.205),along,.012,.01,.002,6);

  return finish();
}

import * as THREE from 'three';

export const view=[-.105,1,.65];

// A two-foot Stillson with a floating hook, replaceable heel die and spring yoke.
// The profile is drafted in millimetres. Z is the direction of the hinge pin.
export function createProp(){
  const root=new THREE.Group(),tool=new THREE.Group();
  root.add(tool);
  const tau=2*Math.PI;
  let state=4123;
  function random(){state=(1664525*state+1013904223)>>>0;return state/4294967296;}
  function agedPaint(){
    if(typeof document==='undefined')return null;
    const canvas=document.createElement('canvas');canvas.width=384;canvas.height=1024;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#f8f5f3';ctx.fillRect(0,0,384,1024);
    for(let i=0;i<8200;i++){
      const x=random()*384,y=random()*1024;
      ctx.fillStyle=i%3?'rgba(66,36,35,.095)':'rgba(252,235,210,.44)';
      ctx.fillRect(x,y,random()*2,random()*2);
    }
    for(let j=0;j<84;j++){
      const x=65+random()*250,y=random()*1024;
      ctx.lineCap='round';ctx.lineWidth=random()*1.6+.52;
      ctx.strokeStyle='rgba(70,55,49,.44)';ctx.beginPath();ctx.moveTo(x,y);
      ctx.lineTo(x+random()*6+1,y+random()*9-3);ctx.stroke();
    }
    const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
    return map;
  }
  const paint=agedPaint();
  function metal(name,color,metalness,roughness,vc=false,map=null){
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness,vertexColors:vc,map});
  }
  const red=metal('Red oxide dipped malleable iron',0xc24229,.36,.39,true,paint);
  const inset=metal('Deep red iron casting web',0x8c2b1b,.34,.48,true,paint);
  const rim=metal('Rubbed red enamel ridges',0xda5537,.38,.35,true,paint);
  const dark=metal('Grease in machined recesses',0x25343a,.6,.45);
  const blue=metal('Blued steel saddle',0x3c535e,.65,.37,true);
  const iron=metal('Drop forged tempered steel',0x74848c,.77,.34,true);
  const wear=metal('Burnished jaw and thread faces',0xbac3c4,.82,.27);
  const grey=metal('Gunmetal grey adjustment nut',0x54646d,.71,.33);
  const brass=metal('Brass bushings',0xd4984c,.74,.27);
  const copper=metal('Old bronze oil washers',0x9c5f31,.64,.38);
  function add(g,m,x=0,y=0,z=0){
    const o=new THREE.Mesh(g,m);o.position.set(x,y,z);tool.add(o);return o;
  }
  function polygon(points){
    const s=new THREE.Shape();s.moveTo(...points[0]);
    for(let i=1;i<points.length;i++)s.lineTo(...points[i]);
    s.closePath();return s;
  }
  function forge(s,z,t,b,mat,n=6){
    const g=new THREE.ExtrudeGeometry(s,{
      depth:t-2*b,curveSegments:n,bevelSize:b,bevelThickness:b,bevelSegments:b>2?3:2
    });
    if(mat.vertexColors){
      const pos=g.attributes.position,uv=g.attributes.uv,c=[];
      for(let i=0;i<pos.count;i++){
        const x=pos.getX(i),y=pos.getY(i),d=Math.abs(pos.getZ(i)+b-t/2);
        uv.setXY(i,(x+95)/190,(y+10)/652);
        const w=Math.cos(.06*x+.07*y)*.042+Math.cos(.14*y-.16*x)*.024;
        const k=d>t/2-.03?.98+w:d<t/2-b+.06?.69+w:1.23+w;
        const chip=mat.map&&d<t/2-.03&&d>t/2-b+.06&&Math.sin(.27*y+.3*x)>.915;
        if(chip)c.push(.57,.98,1.26);
        else c.push(k,k*(1+w*.5),k*(1+w));
      }
      g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
    }
    return add(g,mat,0,0,z+b);
  }
  function both(s,z,t,b,mat,n=5){
    forge(s,z,t,b,mat,n);forge(s,-z-t,t,b,mat,n);
  }
  function disc(x,y,z,r,h,m,n=28){
    const o=add(new THREE.CylinderGeometry(r,r,h,n),m,x,y,z);o.rotation.x=Math.PI/2;return o;
  }
  function ring(x,y,z,r,t,m){
    return add(new THREE.TorusGeometry(r,t,6,28),m,x,y,z);
  }
  function pin(x,y,z,r){
    for(const side of [1,-1]){
      disc(x,y,z*side,r*1.19,2,dark);
      disc(x,y,(z+1.28)*side,r*1.04,2.8,copper);
      ring(x,y,(z+2.62)*side,r*.945,r*.115,brass);
      disc(x,y,(z+2.67)*side,r*.74,3.6,wear);
      if(side===1){
        const slot=add(new THREE.BoxGeometry(1.09*r,1.9,.47),dark,x,y,z+4.51);
        slot.rotation.z=.53;
      }else disc(x,y,-z-4.6,r*.47,.82,grey,6);
    }
  }
  const handle=new THREE.Shape();
  handle.moveTo(-9,37);
  handle.bezierCurveTo(-18,13,-1,3,15,3);
  handle.bezierCurveTo(34,3,44,12,40,37);
  handle.bezierCurveTo(31,102,36,202,40,287);
  handle.bezierCurveTo(42,319,47,353,54,379);
  handle.bezierCurveTo(57,389,67,401,67,410);
  handle.lineTo(67,436);handle.lineTo(1,436);handle.lineTo(-12,424);
  handle.lineTo(-12,390);handle.quadraticCurveTo(8,386,8,370);
  handle.lineTo(8,352);handle.quadraticCurveTo(8,325,-8,307);
  handle.bezierCurveTo(-2,233,-2,103,-9,37);handle.closePath();
  const hole=new THREE.Path();hole.absellipse(15,26,16.4,12.3,0,tau,false,0);handle.holes.push(hole);
  forge(handle,-13.5,27,3.9,red,10);
  // Recessed central web flanked by cast ribs, flowing out into the heel.
  const web=new THREE.Shape();
  web.moveTo(5,51);web.quadraticCurveTo(15,45,26,51);
  web.bezierCurveTo(24,139,26,245,30,300);web.quadraticCurveTo(36,350,36,369);
  web.quadraticCurveTo(34,382,25,376);web.lineTo(19,367);
  web.bezierCurveTo(18,337,8,315,7,287);web.bezierCurveTo(7,177,8,97,5,51);web.closePath();
  both(web,13.12,1.65,.69,inset);
  const raisedL=new THREE.Shape();
  raisedL.moveTo(.4,45);raisedL.quadraticCurveTo(6,46,6,57);
  raisedL.bezierCurveTo(10,150,7,254,9,286);raisedL.quadraticCurveTo(11,311,14,322);
  raisedL.lineTo(7,317);raisedL.quadraticCurveTo(1,301,1,283);
  raisedL.bezierCurveTo(3,216,3,102,.4,45);raisedL.closePath();
  both(raisedL,13.19,4.25,1.48,rim);
  const raisedR=new THREE.Shape();
  raisedR.moveTo(27,49);raisedR.quadraticCurveTo(32,43,32,56);
  raisedR.bezierCurveTo(30,108,31,221,36,284);raisedR.quadraticCurveTo(41,351,49,372);
  raisedR.quadraticCurveTo(48,385,40,382);raisedR.quadraticCurveTo(30,362,28,292);
  raisedR.bezierCurveTo(24,188,24,81,27,49);raisedR.closePath();
  both(raisedR,13.19,4.25,1.48,rim);
  // Webbed casting at the stationary jaw; a heel die is keyed into its top edge.
  const heel=polygon([[-12,396],[6,381],[50,381],[68,409],[68,438],[-12,438]]);
  forge(heel,-19,38,2.9,red);
  const die=polygon([[-6,439],[69,439],[69,451],[64,451],[-6,451]]);
  forge(die,-20.5,41,1.42,blue);
  for(const x of [14,54]){
    for(const sign of [-1,1]){
      disc(x,445.1,20.54*sign,3.85,1.55,dark,18);disc(x,445.1,21.1*sign,2.74,1.65,wear,18);
    }
  }
  // The shank and hook are one forging with generous inside radii.
  const hook=new THREE.Shape();
  hook.moveTo(-50,244);hook.lineTo(-26,244);hook.quadraticCurveTo(-21,244,-21,251);
  hook.lineTo(-21,497);hook.bezierCurveTo(-21,519,-12,532,4,532);
  hook.lineTo(63,532);hook.lineTo(66,550);hook.quadraticCurveTo(57,578,33,586);
  hook.lineTo(3,593);hook.bezierCurveTo(-41,596,-55,566,-55,538);
  hook.lineTo(-55,251);hook.quadraticCurveTo(-55,244,-50,244);hook.closePath();
  forge(hook,-17.1,34.2,2.77,iron,9);
  // Heavier section around the hooked nose, forged cheek hollows on either side.
  const hookCheek=new THREE.Shape();
  hookCheek.moveTo(-49,519);hookCheek.lineTo(-48,547);
  hookCheek.bezierCurveTo(-45,574,-19,595,9,587);
  hookCheek.lineTo(35,579);hookCheek.quadraticCurveTo(55,574,61,549);
  hookCheek.lineTo(60,537);hookCheek.lineTo(0,537);
  hookCheek.quadraticCurveTo(-17,537,-26,513);hookCheek.lineTo(-49,519);hookCheek.closePath();
  both(hookCheek,16.31,4.6,1.85,iron);
  const relief=new THREE.Shape();
  relief.moveTo(-39,537);relief.quadraticCurveTo(-37,582,5,576);relief.lineTo(28,569);
  relief.quadraticCurveTo(44,563,44,548);relief.lineTo(-1,548);
  relief.quadraticCurveTo(-24,546,-29,533);relief.quadraticCurveTo(-39,522,-39,537);relief.closePath();
  both(relief,20.52,1.25,.52,blue);
  forge(polygon([[-2,531],[65,531],[68,542],[-2,542]]),-21.4,42.8,1.15,blue);
  // Opposed raked teeth are individually bevelled, so the bite reads in profile.
  function bite(x,y,w,count,flip){
    const step=w/count;
    for(let i=0;i<count;i++){
      const a=x+step*i;
      const path=polygon([[a+.2,y],[a+step-.18,y],[a+step*(flip>0?.74:.38),y+flip*8.15],
        [a+step*(flip>0?.55:.19),y+flip*8.15]]);
      forge(path,-20.12,40.24,.38,i%3?wear:iron);
    }
  }
  bite(-6,451.5,75,9,1);bite(-2,530.3,68,8,-1);
  // A rolled thread follows both edges of the bar, milled flat across the sides.
  const vertices=[],indices=[];
  const turns=24,slices=24,threadPitch=10.2;
  for(let i=0;i<=turns*slices;i++){
    const u=i/slices,a=tau*u;
    for(const [dy,r] of [[-3,18],[-1.25,23],[1.25,23],[3,18]]){
      const y=252+threadPitch*u+dy;
      const z=THREE.MathUtils.clamp(Math.sin(a)*r,-16,16);
      vertices.push(-38+Math.cos(a)*r,y,z);
    }
    if(i===turns*slices)continue;
    for(let j=0;j<3;j++){
      const o=4*i+j;indices.push(o,o+1,o+4,o+4,o+1,o+5);
    }
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));g.setIndex(indices);
  g.computeVertexNormals();add(g,wear);
  // A spring-steel yoke straddles the spindle and rocks on a heavy brass-bushed pin.
  const yoke=new THREE.Shape();
  yoke.moveTo(-66,390);yoke.lineTo(-66,421);yoke.quadraticCurveTo(-66,428,-56,428);
  yoke.lineTo(-13,428);yoke.quadraticCurveTo(-7,428,1,424);yoke.lineTo(30,413);
  yoke.bezierCurveTo(49,404,42,378,26,378);yoke.lineTo(6,381);
  yoke.quadraticCurveTo(-5,387,-22,387);yoke.lineTo(-63,387);
  yoke.quadraticCurveTo(-66,387,-66,390);yoke.closePath();
  both(yoke,19,9,2.1,blue);
  forge(polygon([[-67,391],[-65,388],[-62,388],[-62,427],[-67,427]]),-21,42,1.65,blue);
  const keeper=polygon([[-63,308],[-53,303],[-8,303],[14,311],[20,329],[-61,329]]);
  both(keeper,17.65,7.25,1.71,red);
  forge(polygon([[-64,309],[-61,306],[-60,326],[-64,326]]),-19,38,1.2,red);
  forge(polygon([[3,309],[12,309],[19,328],[7,328]]),-20,40,1.33,red);
  pin(22,397,28,13.9);pin(6,317,24.9,6.6);
  const recess=polygon([[-55,397],[-17,397],[-4,406],[-16,417],[-55,417]]);
  both(recess,27.42,1.64,.55,iron);
  for(const z of [-1,1]){
    disc(-38,407,z*29.2,7.65,1.68,dark);disc(-38,407,z*30.1,5.85,1.36,brass);
    disc(-38,407,z*30.98,2.84,.65,dark);
  }
  // Turned adjustment nut with deeply fluted perimeter and bronze thrust surfaces.
  function turn(profile,mat,n=36){
    const p=profile.map(([y,r])=>new THREE.Vector2(r,y));
    return add(new THREE.LatheGeometry(p,n),mat,-38);
  }
  turn([[330,18],[330,28],[331,31],[335,31],[336,34],[338,35],[378,35],[380,34],
    [381,31],[385,31],[386,28],[386,18],[330,18]],grey);
  for(const y of [331,381]){
    turn([[y,30],[y,31.1],[y+.78,32.4],[y+3.22,32.4],[y+4,31.1],[y+4,30],[y,30]],brass);
  }
  for(const y of [337.3,374.9]){
    turn([[y,34],[y+.55,36],[y+3.35,36],[y+4,34],[y,34]],wear);
  }
  turn([[341,34],[341,35.6],[375,35.6],[375,34],[341,34]],dark);
  for(let i=0;i<26;i++){
    const a=tau*i/26;
    const flute=polygon([[-2.32,343.1],[2.32,343.1],[2.32,372.9],[-2.32,372.9]]);
    const m=forge(flute,0,4.3,.77,iron);m.rotation.y=a;
    m.position.set(-38+34.75*Math.sin(a),0,34.75*Math.cos(a));
  }
  tool.rotation.set(-Math.PI/2,0,-.793,'XYZ');tool.scale.setScalar(.001);
  const bounds=new THREE.Box3().setFromObject(tool,true),center=bounds.getCenter(new THREE.Vector3());
  tool.position.set(-center.x,-bounds.min.y,-center.z);
  return root;
}

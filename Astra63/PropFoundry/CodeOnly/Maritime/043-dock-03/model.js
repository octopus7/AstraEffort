import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[1.19,.93,1];
export function createProp(){
  const P = Math.PI, tau = 2*P;
  const v = a => new THREE.Vector3(...a);
  const bins = new Map();
  function mat(name,color,roughness=.62,metalness=0){
    return new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  }
  function piece(m,g,p=[0,0,0],rot=[0,0,0]){
    if(g.index) g=g.toNonIndexed();
    g.clearGroups();
    if(Array.isArray(rot)) g.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)));
    else g.applyQuaternion(rot);
    g.translate(...p);
    if(!bins.has(m)) bins.set(m,[]);
    bins.get(m).push(g);
  }
  function box(m,p,w,h,d,b=0,r=[0,0,0]){
    piece(m,b ? new RoundedBoxGeometry(w,h,d,1,b) : new THREE.BoxGeometry(w,h,d),p,r);
  }
  function rod(m,a,b,R,r=R,n=12){
    const d=v(b).sub(v(a));
    piece(m,new THREE.CylinderGeometry(r,R,d.length(),n),v(a).lerp(v(b),.5).toArray(),
      new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()));
  }
  function pipe(m,pts,r,n=16,k=7){
    piece(m,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(v)),n,r,k,false));
  }
  function ring(m,p,R,r,rot=[P/2,0,0],n=24,arc=tau){
    piece(m,new THREE.TorusGeometry(R,r,7,n,arc),p,rot);
  }
  function finish(){
    const prop=new THREE.Group();
    for(const [m,parts] of bins){
      const mesh=new THREE.Mesh(mergeGeometries(parts,false),m);
      mesh.name=m.name;
      prop.add(mesh);
    }
    return prop;
  }

  const green=mat('Deep canal green hull paint',0x1e5d5b,.43,.27);
  const forest=mat('Shadow green enamel',0x114444,.48,.26);
  const red=mat('Red oxide bottom dressing',0xa14834);
  const rub=mat('Oiled iron rubbing strake',0x283841,.52,.48);
  const ink=mat('Caulk and dark tar',0x242929);
  const ochre=mat('Golden ochre cove line',0xe4ad51);
  const cream=mat('Warm ivory cabin paint',0xffe2ab);
  const rust=mat('Vermilion marine paint',0xb63f2d,.49,.14);
  const brass=mat('Polished brass fittings',0xd89b43,.36,.64);
  const oak=mat('Waxed white oak',0xab6a39);
  const teak=mat('Oiled teak frames',0x7c4226);
  const grain=mat('Sun bleached gunwales',0xcf9047);
  const deck=mat('Wet deck boards',0x73503a);
  const wood=mat('Fir crate boards',0xc0864e);
  const light=mat('Pine battens',0xdfa968);
  const cold=mat('Weathered pine',0xb87a43);
  const rope=mat('Laid hemp',0xc3965d,.86);
  const braid=mat('Tar soaked rope',0x644837,.82);
  const sail=mat('Flax canvas cover',0xc5ac85,.9);
  const hem=mat('Double sewn canvas',0xbc986b,.91);
  const glass=mat('Smoked blue wheelhouse glass',0x315369,.21,.34);
  const glint=mat('Pale reflections',0x759598,.23,.29);
  const sides=[-1,1];

  function surface(m,quads){
    const pos=[],uv=[];
    for(const q of quads) {
      for(const i of (q.length===4?[0,1,2,0,2,3]:[0,1,2])){
        pos.push(...q[i]); uv.push(i===1||i===2?1:0,i>=2?1:0);
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.computeVertexNormals();
    piece(m,g);
  }
  // Swept iron strakes. The lower chine is tucked in and the sheer rises at the stem.
  const stations=[[8,.09],[7.88,.5],[7.62,.92],[7.22,1.33],[6.65,1.67],[5.95,1.91],[5,2.02],[4,2.06],[-4.8,2.06],[-5.86,2],[-6.65,1.86],[-7.26,1.61],[-7.67,1.25],[-7.89,.81],[-7.97,.38]];
  const outline=stations.concat(stations.slice().reverse().map(([x,z])=>[x,-z]));
  const sheer=x=>Math.max(0,(Math.abs(x)-4.35)/3.65)**2*(x>0?.38:.19);
  const loop=(y,f=1,l=f,b=0)=>outline.map(([x,z])=>[x*l,y+sheer(x)*b,z*f]);
  function belt(m,a,b){
    surface(m,a.map((p,i)=>{const j=(i+1)%a.length;return [p,b[i],b[j],a[j]]}));
  }
  function plate(m,a,down=false){
    surface(m,a.map((p,i)=>{const q=a[(i+1)%a.length];return down?[[0,p[1],0],p,q]:[[0,p[1],0],q,p]}));
  }
  const bottom=loop(0,.8,.91);
  plate(rub,bottom,true);
  belt(red,bottom,loop(.18,.915,.954));
  belt(red,loop(.18,.915,.954),loop(.57,.972,.984));
  belt(forest,loop(.57,.972,.984),loop(.68,.976,.986));
  belt(green,loop(.68,.976,.986),loop(1.32));
  belt(green,loop(1.32),loop(1.58,1,1,1));
  belt(ochre,loop(1.25,1.004,1.001,.65),loop(1.315,1.005,1.002,.65));
  function strake(y,h,over,lift,m){
    const a=loop(y,1+over,1+over*.27,lift),b=loop(y+h,1+over,1+over*.27,lift);
    belt(m,loop(y,.984,.99,lift),a);belt(m,a,b);belt(m,b,loop(y+h,.984,.99,lift));
  }
  strake(.79,.098,.013,.17,rub);
  belt(forest,loop(1.58,1,1,1),loop(1.58,.942,.981,1));
  belt(forest,loop(1.58,.942,.981,1),loop(1.45,.942,.981));
  strake(1.405,.13,.026,.94,rub);
  strake(1.535,.067,.018,1,grain);
  strake(1.602,.046,.008,1,teak);
  plate(deck,loop(1.464,.976,.99));
  // Scribed decking follows the taper at either end.
  for(let i=-9;i<=9;i++){
    const z=.201*i;
    const end=(a)=>{const j=a.findIndex(p=>p[1]>Math.abs(z)+.115);
      if(j<=0) return a[0][0]*.97;
      const [x0,w0]=a[j-1],[x1,w1]=a[j];
      return (x0+(x1-x0)*(Math.abs(z)+.115-w0)/(w1-w0))*.98};
    const x=end(stations),s=end(stations.slice().reverse());
    box(i%3===0?oak:cold,[(x+s)/2,1.475,z],x-s,.034,.192);
  }
  for(const s of sides){
    // Bronze oval hawse lips in the forward quarter.
    const hole=[7.358,1.286,1.203*s];
    const normal=[.723,0,.691*s];
    const lead=t=>hole.map((a,j)=>a+normal[j]*t);
    const collar=new THREE.TorusGeometry(.124,.037,7,18);
    collar.scale(1.3,.87,1);
    piece(brass,collar,lead(.023),[0,Math.atan2(normal[0],normal[2]),0]);
    const bore=new THREE.CircleGeometry(.123,18);
    bore.scale(1.3,.87,1);
    piece(ink,bore,lead(.021),[0,Math.atan2(normal[0],normal[2]),0]);
    // Wearing plates with iron fasteners at each joint
    for(const x of [-4.8,-2.3,0,2.45,4.88]){
      box(forest,[x,1.07,2.048*s],.092,.38,.037,.012,[.079*s,0,0]);
      for(const y of [.95,1.19])rod(rub,[x,y,2.044*s],[x,y,(2.068+(y-1)*.08)*s],.029,.024,7);
    }
    box(forest,[.14,1.785,1.665*s],8.44,.59,.14,.027);
    box(ochre,[.14,2.02,1.744*s],8.44,.046,.012);
    box(teak,[.14,2.09,1.665*s],8.5,.105,.2,.024);
    for(let x=-4;x<=4;x+=1.05){
      box(green,[x,1.784,1.773*s],.11,.56,.09,.014);
    }
    // Twin towing bitts, fore and aft
    for(const x of [-5.86,5.53]){
      box(rub,[x,1.535,s*1.575],.61,.083,.28,.028);
      for(const dx of [-.16,.16]){
        rod(rub,[x+dx,1.57,s*1.575],[x+dx,1.88,s*1.575],.088);
        rod(brass,[x+dx,1.84,s*1.575],[x+dx,1.916,s*1.575],.13,.115);
      }
    }
    // Spliced oval rope fenders hang from eyes in the gunwale.
    for(const [x,a] of [[-5.32,-.16],[-1.62,.08],[3.66,-.12],[5.54,.19]]){
      const z=(Math.abs(x)>5?2.11:2.18)*s;
      rod(braid,[x+.29*Math.sin(a),.89,z],[x-.29*Math.sin(a),1.47,z],.138,.138,10);
      for(let j=-3;j<=3;j++){
        const q=j*.085;
        rod(j%2?rope:hem,[x-(q-.04)*Math.sin(a),1.18+(q-.04)*Math.cos(a),z],
            [x-(q+.04)*Math.sin(a),1.18+(q+.04)*Math.cos(a),z],
            .174-.035*Math.abs(j)/3,.161-.035*Math.abs(j)/3,9);
      }
      pipe(braid,[[x-.21,1.5,s*1.83],[x-.2,1.69,s*2.04],[x-.28*Math.sin(a),1.47,z],[x+.2,1.69,s*2.04],[x+.25,1.5,s*1.83]],.033,11,6);
    }
  }
  for(const x of [-3.992,4.275]){
    box(green,[x,1.785,0],.155,.59,3.26,.023);
    box(teak,[x,2.09,0],.2,.105,3.35,.015);
  }
  // Ridged canvas with scalloped hems and tension creases at the lashings.
  const sections=[];
  const cross=[[-1.773,2.09],[-1.69,2.62],[-1.64,2.691],[-1.05,2.832],[-.29,3.083],[0,3.171],[.29,3.083],[1.05,2.832],[1.64,2.691],[1.69,2.62],[1.773,2.09]];
  for(let i=0;i<=24;i++){
    const t=i/24,F=Math.sin(P*i/6)**2;
    const row=cross.map(([z,y],j)=>[-4.061+3.934*t,y-F*(j===0||j===10?.109:.051*Math.min(1,Math.abs(z)))+.011*Math.sin(i*1.4+j*.9),z*(1+F*.015)]);
    if(i){
      const last=sections[i-1];
      surface(sail,row.slice(1).map((p,j)=>[last[j],last[j+1],p,row[j]]));
    }
    sections.push(row);
    if(i%6===0){
      const band=row.map(([x,y,z])=>[x,y+.014,z*1.012]);
      rod(braid,[band[0][0],1.762,-1.789],band[0],.028);
      rod(braid,[band[0][0],1.762,1.789],band[10],.028);
      pipe(i===0||i===24?hem:braid,band,i===0||i===24?.044:.027,24,6);
    }
  }
  for(const row of [sections[0],sections[24]]){
    const x=row[0][0];
    const qs=row.slice(1).map((p,j)=>[[x,2.015,row[j][2]],row[j],p,[x,2.015,p[2]]]);
    surface(hem,x<-2?qs.map(q=>q.reverse()):qs);
  }
  // Break-bulk cargo in the uncovered end of the hold.
  function crate(x,y,z,w,h,d,m,rot=0){
    const c=Math.cos(rot),s=Math.sin(rot);
    function part(a,dx,dy,dz,W,H,D,br=0,angle=0){
      box(a,[x+dx*c+dz*s,y+dy,z+dz*c-dx*s],W,H,D,br,[0,rot,angle,'YXZ']);
    }
    part(m,0,h/2,0,w-.05,h-.042,d-.05,.034);
    for(const f of sides){
      for(const e of sides){
        part(light,e*(w/2-.071),h/2,f*(d/2-.02),.13,h,.068);
        part(light,0,h/2+e*(h/2-.075),f*(d/2-.015),w-.24,.13,.08);
        part(light,f*(w/2-.018),h/2+e*(h/2-.075),0,.075,.13,d-.1);
      }
      part(grain,0,h/2,f*(d/2-.021),Math.hypot(w-.26,h-.25),.112,.06,0,Math.atan2(h-.25,w-.26));
      part(grain,f*(w/2-.014),h/2,0,.072,h-.22,.13);
      part(light,f*(w/2-.087),h-.013,0,.123,.075,d-.084);
      part(teak,0,h-.019,f*d*.178,w-.22,.014,.014);
    }
  }
  crate(.68,1.51,-.84,1.49,1.32,1.39,cold);
  crate(.73,1.51,.725,1.49,1.16,1.53,wood,-.021);
  crate(2.23,1.51,-.84,1.44,1.18,1.32,wood,.025);
  crate(3.59,1.51,-.85,1.12,1.17,1.38,cold);
  crate(2.106,2.716,-.82,1.16,.826,1.115,oak,-.047);
  function cask(x,z,r,h){
    const Y=1.52;
    const levels=[[0,.83],[.05,.87],[.31,.975],[.5,1],[.69,.975],[.95,.87],[1,.83]];
    for(let j=1;j<levels.length;j++){
      const [y0,w0]=levels[j-1],[y1,w1]=levels[j];
      rod(j%2?oak:cold,[x,Y+y0*h,z],[x,Y+y1*h,z],w0*r,w1*r,14);
    }
    for(const [q,k] of [[.066,.91],[.261,.991],[.741,.991],[.934,.91]])
      rod(rub,[x,Y+(q-.031)*h,z],[x,Y+(q+.031)*h,z],k*r,k*r,14);
    rod(grain,[x,Y+h-.006,z],[x,Y+h+.008,z],r*.72,r*.72,14);
    rod(teak,[x+r*.37,Y+h,z],[x+r*.37,Y+h+.022,z],.051);
  }
  cask(2.19,.326,.575,1.33);cask(3.51,.335,.61,1.46);cask(2.8,1.157,.408,1.031);
  // Enclosed wheelhouse with timber framing and a shallow barrel roof.
  const cx=-5.327;
  box(green,[cx,1.638,0],2.486,.29,2.91,.055);
  box(cream,[cx,2.28,0],2.34,1.092,2.746,.04);
  box(teak,[cx,2.74,0],2.414,.13,2.842,.024);
  box(glass,[cx,3.14,0],2.293,.736,2.725,.03);
  for(const sign of sides){
    const x=cx+sign*1.16,z=sign*1.384;
    box(ochre,[cx,1.847,z],2.353,.065,.035);
    box(green,[x,2.172,0],.095,.648,1.11,.02);
    for(const xx of [-1.136,1.136]){
      box(teak,[cx+xx,2.704,z],.121,1.905,.12,.01);
    }
    for(const xx of [-.35,.399]) box(oak,[cx+xx,3.135,z],.072,.73,.079);
    for(const zz of [-.68,0,.68]) box(oak,[x,3.135,zz],.08,.73,.074);
    for(const xx of [-.757,.01,.77])box(glint,[cx+xx,3.367,z],.61,.082,.019);
    for(const zz of [-1.003,-.339,.339,1.003])box(glint,[x,3.367,zz],.56,.082,.019);
    box(teak,[cx,3.514,z],2.38,.116,.107);
    box(teak,[x,3.514,0],.117,.116,2.85);
    // Brass-rimmed scuttle and painted cork life buoy.
    const px=cx-.652;
    rod(brass,[px,2.253,z],[px,2.253,z+sign*.072],.221,.219,20);
    rod(glass,[px,2.253,z+sign*.06],[px,2.253,z+sign*.077],.16,.161,20);
    const L=[cx+.427,2.301,z+sign*.128];
    ring(rust,L,.337,.101,[0,0,0],32);
    for(let j=0;j<4;j++)ring(cream,L,.337,.105,[0,0,j*P/2+.557],6,.435);
    ring(rope,L,.475,.018,[0,0,0],24);
    rod(brass,[cx+.427,2.693,z],[cx+.427,2.693,z+.194*sign],.043);
  }
  for(const z of [-.358,.358])box(teak,[cx-1.228,2.578,z],.072,1.81,.081,.013);
  box(green,[cx-1.221,2.162,0],.109,.889,.692,.021);
  box(oak,[cx-1.253,2.709,0],.12,.235,.702,.015);
  box(teak,[cx-1.256,3.117,0],.105,.61,.066,.018);
  rod(brass,[cx-1.273,2.557,.224],[cx-1.364,2.557,.224],.048);
  box(cream,[cx,3.591,0],2.678,.131,3.16,.055);
  for(let j=-2;j<=2;j++){
    const z=.645*j;
    box(rust,[cx,3.748-z*z*.046,z],2.756,.116,.671,.034,[-Math.atan(-.092*z),0,0]);
  }
  box(forest,[cx+.421,3.818,.06],.703,.183,.841,.056);
  box(grain,[cx+.421,3.937,.06],.798,.101,.908,.037);
  const smokestack=(y,Y,a,b,m)=>rod(m,[cx-.67,y,-.664],[cx-.67,Y,-.664],a,b,20);
  smokestack(3.761,3.911,.287,.203,rub);
  smokestack(3.91,4.587,.176,.16,rub);
  smokestack(4.231,4.436,.172,.17,rust);
  smokestack(4.588,4.653,.22,.219,rub);
  smokestack(4.653,4.662,.145,.145,ink);
  for(const s of sides){
    for(const z of [.37,1.21])rod(rub,[-7.19,1.487,z*s],[-7.19,2.339,z*s],.041);
    pipe(brass,[[-6.48,2.347,s*1.408],[-7.182,2.347,s*1.21],[-7.19,2.347,s*.36],[-7.19,2.347,0]],.041,9,7);
  }
  // Hand windlass, ratchet wheel, warping drums and a lead to the bow fairlead.
  box(teak,[5.821,1.565,0],1.05,.155,1.97,.033);
  rod(rub,[5.82,2,-1.107],[5.82,2,1.107],.111);
  rod(braid,[5.82,2,-.475],[5.82,2,.475],.291,.291,16);
  for(let i=-5;i<=5;i++)ring(rope,[5.82,2,i*.086],.292,.048,[0,0,0],15);
  for(const s of sides){
    box(green,[5.82,1.818,.677*s],.593,.54,.126,.05);
    rod(rub,[5.82,2,.473*s],[5.82,2,.551*s],.421,.423,19);
    rod(brass,[5.82,2,.721*s],[5.82,2,.825*s],.258,.175);
    rod(rub,[5.82,2,.821*s],[5.82,2,.991*s],.177,.231);
    rod(brass,[5.82,2,1.042*s],[5.82,2,1.119*s],.119,.11,8);
  }
  pipe(rope,[[5.813,2.312,.23],[6.689,2.049,.041],[7.294,1.759,0],[7.37,1.486,0]],.041);
  box(green,[7.389,1.566,0],.443,.161,.647,.053);
  for(const s of sides)rod(brass,[7.32,1.63,.153*s],[7.32,1.863,.184*s],.074,.09);
  return finish();
}

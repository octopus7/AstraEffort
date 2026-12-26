import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.52,.72,1];

// A just-landed seine with hand-knotted meshes, carved cork floats on the
// headline and a row of pinched lead sinkers on the opposite edge.
export function createProp(){
  const result=new THREE.Group(), batches=new Map(), pi=Math.PI,tau=pi*2;
  const V=(...p)=>new THREE.Vector3(...p), X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1);
  function material(name,color,roughness=.37,metalness=.015){
    return new THREE.MeshStandardMaterial({name,color,roughness,metalness,side:THREE.DoubleSide});
  }
  const lower=material('Saturated tarred net',0x173b3e,.37),
    mid=material('Deep marine hemp',0x205250,.33),
    dark=material('Bottle green running mesh',0x22615c,.29),
    bright=material('Wet copper-treated mesh',0x2c766f,.205),
    pale=material('Worn upper netting',0x4c9383,.24),
    knots=material('Darkened reef knots',0x285f57,.25),
    grounding=material('Dark weighted footrope',0x53574a,.44),
    rope=material('Amber manila headrope',0xc68b45,.43),
    flax=material('Salt-bleached turns',0xe4ba76,.47),
    old=material('Creosote-stained whipping',0x74472c,.52),
    cork=material('Fresh cork cut',0xe3a35b,.53),
    bark=material('Aged cork',0xa65e32,.58),
    oxide=material('Red oxide float paint',0xc44629,.3),
    ivory=material('Ivory float marks',0xffedb6,.39),
    lead=material('Dull lead sinkers',0x626969,.32,.55),
    rim=material('Rubbed lead edges',0x95998c,.28,.58),
    drop=material('Water beads',0x82b9b4,.13,.22);
  function put(mat,g){
    if(g.index)g=g.toNonIndexed();
    g.deleteAttribute('uv');
    if(!batches.has(mat))batches.set(mat,[]);
    batches.get(mat).push(g);
  }
  // Straight mesh spans use one ring per actual knot. Parallel transport of
  // that ring avoids breaks where the net doubles over on itself.
  function cord(mat,pts,r,n=5){
    const p=[],norm=[],index=[];
    let prev,normal;
    for(let i=0;i<pts.length;i++){
      const a=pts[i],tangent=pts[Math.min(i+1,pts.length-1)].clone().sub(pts[Math.max(i-1,0)]).normalize();
      if(i===0)normal=V().crossVectors(tangent,Math.abs(tangent.y)<.91?Y:X).normalize();
      else normal.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(prev,tangent));
      const side=V().crossVectors(tangent,normal).normalize();
      for(let j=0;j<n;j++){
        const phase=tau*j/n,dir=normal.clone().multiplyScalar(Math.cos(phase)).addScaledVector(side,Math.sin(phase));
        const point=a.clone().addScaledVector(dir,r);
        p.push(point.x,point.y,point.z);norm.push(dir.x,dir.y,dir.z);
        if(i){
          const k=(i-1)*n+j,l=(i-1)*n+(j+1)%n;
          index.push(k,l,k+n,l,l+n,k+n);
        }
      }
      prev=tangent;
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('normal',new THREE.Float32BufferAttribute(norm,3));g.setIndex(index);
    put(mat,g);
  }
  function bead(mat,p,r,stretch=1){
    const g=new THREE.IcosahedronGeometry(r,0);
    g.scale(1,stretch,1);g.translate(p.x,p.y,p.z);put(mat,g);
  }
  function smooth(m,points,r,steps,edges=6){
    const curve=new THREE.CatmullRomCurve3(points);
    cord(m,curve.getPoints(steps),r,edges);
    return curve;
  }
  // Sections in the direction of hauling. The four flaked courses are
  // continuous from the spilled lead line to the raised float line.
  const sections=[
    // mesh row, depth, lift, breadth, lateral drift
    [0,1.006,.028,1.054,-.135],[3,.709,.034,1.146,-.08],
    [9,.039,.044,1.129,.059],[14,-.586,.061,1.014,.169],
    [16,-.726,.133,1.119,.159],[18,-.684,.224,1.127,.099],
    [22,-.229,.247,1.061,-.047],[28,.435,.212,1.057,-.172],
    [30,.597,.226,1.146,-.146],[32,.625,.344,1.129,-.164],
    [35,.397,.419,1.002,-.154],[40,-.169,.432,.978,-.135],
    [44,-.549,.447,.956,-.052],[46,-.578,.533,1.004,-.094],
    [48,-.416,.692,1.056,-.099],[51,-.124,.736,1.101,-.058],
    [55,.232,.622,1.136,.023],[58,.435,.495,1.072,.027]];
  const W=26,H=58;
  function net(i,j){
    const u=i*2/W-1,t=j/H;
    const b=Math.max(1,sections.findIndex(a=>a[0]>=j)),A=sections[b-1],B=sections[b];
    const f=(j-A[0])/(B[0]-A[0]),lerp=k=>A[k]+(B[k]-A[k])*f;
    const h=lerp(2),fold=h/.74,lip=THREE.MathUtils.smoothstep(t,.82,1);
    const fall=Math.max(.055,1-.98*Math.abs(u+.05)**3.55);
    const swell=.862+.168*Math.sin(5.6*u-4*t)+.091*Math.cos(8*u+21*t)+.037*Math.sin(13*u+6*t);
    const wave=.022*Math.sin(10*u+36*t)+.036*Math.sin(5.7*u-29*t)+.014*Math.sin(15*u-25*t);
    const x=lerp(4)+u*lerp(3)+.045*Math.sin(u*7+16*t)+.013*Math.cos(21*t-14*u)+.013*Math.cos(46*t+8*u);
    const y=.021+Math.max(0,h-.02)*fall*swell+.018*(.5+.5*Math.cos(14*u+29*t))+fold*wave;
    const z=lerp(1)+.071*Math.sin(4*u+2*t)+.043*Math.sin(9*u-7*t)+.055*Math.cos(14*t+u)
      +.029*Math.cos(10*u+19*t)+lip*(.188*u-.05);
    return V(x,Math.max(.023+lip*.075,y+lip*.074),z);
  }
  const lattice=Array.from({length:H+1},(_,j)=>Array.from({length:W+1},(_,i)=>net(i,j)));
  for(const d of [-1,1]){
    const thread=(i,j)=>{
      if((i+j)%2!==0)return;
      const line=[];
      while(i>=0&&i<=W&&j<=H){
        line.push(lattice[j][i]);
        i+=d;j++;
      }
      if(line.length<2)return;
      const start=j-line.length;
      for(const [lo,hi,base,accent] of [[0,16,lower,mid],[16,32,mid,dark],[32,46,dark,mid],[46,58,bright,pale]]){
        const a=Math.max(0,lo-start),b=Math.min(line.length,hi-start+1);
        if(b>a+1)cord((start+i+2*d)%5===0?accent:base,line.slice(a,b),lo>=46?.0132:.0116,lo>=46?5:4);
      }
    };
    for(let i=0;i<=W;i++)thread(i,0);
    for(let j=1;j<=H;j++)thread(d===1?0:W,j);
  }
  for(let j=0;j<=H;j++){
    for(let i=j%2;i<=W;i+=2){
      const P=lattice[j][i];
      if(j>=44||j<=3||Math.abs(j-31)<3)bead(j>=44?knots:dark,P,.0209,.91);
      if(j>=46&&(j*11+i*7)%13===1)bead(drop,P.clone().add(V(.007,.011,.013)),.0107,.91);
    }
  }
  for(const i of [0,W]){
    const side=lattice.filter((_,j)=>j%2===0).map(row=>row[i]);
    smooth(dark,side,.016,52);
  }
  // Folded hems with thicker selvedge help read the weight of the damp pile.
  for(const j of [16,30,46]){
    const edge=lattice[j].filter((_,i)=>i%2===0);
    smooth(j===16?lower:j===30?dark:mid,edge,.016,29);
  }
  // Turned pieces are aligned along the changing tangent of the rope.
  function turned(m,p,dir,profile,n=12){
    const g=new THREE.LatheGeometry(profile.map(([h,r])=>new THREE.Vector2(r,h)),n);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Y,dir));g.translate(p.x,p.y,p.z);
    put(m,g);
  }
  const heavy=lattice[0].filter((_,i)=>i%2===0);
  const foot=smooth(grounding,heavy,.018,38);
  for(let i=0;i<11;i++){
    const t=(i+.44)/11,pt=foot.getPointAt(t),dir=foot.getTangentAt(t);
    turned(lead,pt,dir,[[-.044,.014],[-.042,.027],[-.029,.032],[.028,.032],[.039,.027],[.043,.014]],9);
    turned(rim,pt,dir,[[-.012,.033],[-.005,.033]],9);
  }
  const floatline=lattice[H].filter((_,i)=>i%2===0).map((p,i)=>
    p.clone().add(V(.004,.043+.025*Math.sin(i*1.435),.064)));
  const head=smooth(rope,floatline,.023,56,7);
  // End whippings and short bridles captivate the floats at the selvage.
  for(let i=0;i<floatline.length;i++){
    const P=lattice[H][i*2],Q=floatline[i];
    cord(flax,[P,P.clone().lerp(Q,.55).addScaledVector(Z,.012),Q],.011);
    bead(rope,Q,.026);
  }
  for(let i=0;i<8;i++){
    const t=(i+.52)/8,pt=head.getPointAt(t),dir=head.getTangentAt(t),
      r=.073+.006*Math.cos(4.3*i),l=.1+.014*Math.sin(i*8);
    const band=(mat,a)=>turned(mat,pt,dir,a.map(([y,w])=>[y*l,w*r]),14);
    const body=i%3===0?oxide:cork;
    band(body,[[-1,.45],[-.92,.71],[-.72,.924],[-.49,1],[.52,.997],[.789,.89],[.932,.725],[1,.45]]);
    band(i%3===0?ivory:oxide,[[-.255,1.009],[.227,1.006]]);
    for(const d of [-1,1]){
      band(bark,[[.97*d,.51],[d,.478],[d,.187]]);
      band(old,[[1.01*d,.346],[1.114*d,.341],[1.131*d,.198]]);
    }
  }
  // A few turns escaped from the coil as the wet net was dropped.
  const loose=floatline.at(-1),loop=[loose,V(1.242,.128,.683),V(1.443,.056,.759)];
  for(let i=0;i<=37;i++){
    const a=tau*i/14+.37,r=.324-.00492*i;
    loop.push(V(1.182+r*Math.cos(a)*1.09,.025+.029*i/37+.006*Math.sin(2.1*a),
      .764+r*.824*Math.sin(a)));
  }
  loop.push(V(1.035,.091,.616),V(.945,.051,.842),V(.911,.024,1.037));
  const end=smooth(rope,loop,.022,104,7);
  turned(old,end.getPointAt(.992),end.getTangentAt(.992),[[-.029,.024],[.027,.024]],9);
  bead(flax,loop.at(-1),.024);
  for(const [mat,gs] of batches){
    const body=new THREE.Mesh(mergeGeometries(gs),mat);body.name=mat.name;result.add(body);
  }
  const box=new THREE.Box3().setFromObject(result,true),center=box.getCenter(V());
  for(const part of result.children)part.geometry.translate(-center.x,-box.min.y,-center.z);
  return result;
}

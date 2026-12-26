import * as THREE from 'three';
import {joinery,V,C} from './joinery.js';

// 광석 수레 · Rolls along X. 1.00 m gauge between tread centres, 80 mm rails.
// Ground pivot is at the flange bottoms. Set Y to rail head height minus .03 m.
export const view=[.75,.47,1];
const {sin,cos,PI}=Math, tau=2*PI;
export function createProp(){
  const {wood,iron,add,beam,box,rod,tube,material,finish,random}=joinery('Copper ore tram',245);
  const rock=material('Slate and oxidized copper ore',.86);
  const copper=material('Native copper in the gangue',.49,.38);
  const steel='#425063',outer='#617383',bright='#97a7ab',dark='#283240',rust='#ad5a31',brass='#db9952';
  const oak=['#98522f','#c4733a','#af6435','#d28a4a'];
  function bolt(p,dir,r=.022,clr=bright) {
    const a=V(...p),axis=V(...dir);
    rod(a.clone().addScaledVector(axis,-.004),a.clone().addScaledVector(axis,.011),r,r*.78,clr,iron,6);
  }
  // Thick, turned flanges inside the tread prevent the truck leaving the rails.
  function wheel(x,s){
    const z=.50*s, y=.245;
    const profile=[
      [.163,-.042,steel],[.175,-.067,outer],[.233,-.067,outer],
      [.245,-.059,bright],[.245,-.049,outer],[.227,-.043,outer],
      [.218,-.040,bright],[.215,.048,outer],[.203,.06,bright],
      [.171,.06,steel],[.159,.048,outer],[.159,-.035,steel]
    ];
    const ns=24, pos=[], rgb=[],uv=[],ind=[];
    for(let j=0;j<profile.length;j++)for(let i=0;i<=ns;i++){
      let [r,d,k]=profile[j],a=i*tau/ns;
      pos.push(x+r*cos(a),y+r*sin(a),z+s*d);
      rgb.push(...C(k).multiplyScalar(.9+.1*sin(a)).toArray());uv.push(i/ns,j/profile.length);
      const b=j*(ns+1)+i,e=(j+1)%profile.length*(ns+1)+i;
      if(i<ns)ind.push(b,b+1,e,e,b+1,e+1);
    }
    const rim=new THREE.BufferGeometry();
    rim.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    rim.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    rim.setIndex(ind);rim.computeVertexNormals();
    add(rim,iron,steel,(c,i)=>c.fromArray(rgb,ind[i]*3));
    for(let j=0;j<6;j++){
      const a=tau*j/6+PI/6+x*.75, radial=r=>[x+r*cos(a),y+r*sin(a),z];
      beam(radial(.046),radial(.181),.048,.065,outer,iron,.007,[-sin(a),cos(a),0],
        p=>p.y*=1-2.9*p.x);
    }
    const shaft=d=>[x,y,z+s*d];
    rod(shaft(-.081),shaft(.054),.077,.083,steel,iron,16);
    rod(shaft(.051),shaft(.068),.083,.075,bright,iron,16);
    rod(shaft(.067),shaft(.083),.057,.053,rust,iron,12);
    rod(shaft(.08),shaft(.097),.036,.032,brass,iron,6);
    bolt(shaft(.096),[0,0,s],.014,dark);
  }
  for(const x of [-.514,.514]){
    rod([x,.245,-.49],[x,.245,.49],.042,.042,dark,iron,12);
    for(const s of [-1,1]){
      wheel(x,s);
      box(x,.273,s*.319,.175,.155,.114,steel,iron,.016);
      box(x,.356,s*.319,.218,.053,.132,outer,iron,.009);
    }
  }
  for(const s of [-1,1]){
    box(0,.407,s*.306,1.66,.13,.137,'#7b3e29',wood,.018);
    box(0,.482,s*.306,1.68,.034,.151,steel,iron,.007);
    box(s*.758,.399,0,.165,.149,.878,'#8e4a2a',wood,.015);
    for(const j of [-1,1]){
      box(s*.773,.398,j*.358,.177,.161,.142,steel,iron,.012);
      bolt([s*.861,.398,j*.358],[s,0,0],.029);
    }
    // Forged coupling and its keeper pin.
    box(s*.84,.403,0,.122,.152,.247,outer,iron,.015);
    box(s*.925,.405,0,.203,.084,.11,steel,iron,.013);
    const eye=Array.from({length:16},(_,i)=>[s*(1.055+.074*cos(tau*i/16)),.397,.063*sin(tau*i/16)]);
    tube(eye,.021,bright,iron,8,20,true);
    rod([s*.939,.34,0],[s*.939,.454,0],.025,.025,dark,iron);
    rod([s*.939,.447,0],[s*.939,.468,0],.038,.034,brass,iron,8);
  }
  box(0,.525,0,1.504,.085,.878,'#693921',wood,.01);
  box(0,.566,0,1.566,.073,.931,steel,iron,.011);
  // Splayed, individually cut planks seat in the corner irons.
  const xAt=y=>.704+.236*(y-.585),zAt=y=>.412+.194*(y-.585);
  const top=1.196;
  const sidePoint=(s,x,y,d=0)=>[x,y,s*(zAt(y)+d)];
  const endPoint=(s,z,y,d=0)=>[s*(xAt(y)+d),y,z];
  for(const s of [-1,1]){
    for(let i=0;i<3;i++){
      const y=.692+i*.196, x=xAt(y),z=zAt(y);
      beam([-x-.035,y,s*z],[x+.035,y,s*z],.199,.074,oak[i+1],wood,.012,null,
        p=>{p.x*=1+.236*p.y/(x+.035); p.z+=s*.194*p.y;});
      beam([s*x,y,-z],[s*x,y,z],.199,.071,oak[[2,1,3][i]],wood,.011,null,
        p=>{p.x*=1+.194*p.y/z; p.z-=s*.236*p.y;});
    }
    const base=.577,cap=1.21;
    for(const j of [-1,1]){
      // Wide wrapped corners and narrower cinch straps terminate under the lip.
      beam(sidePoint(s,j*(xAt(base)-.03),base,.05),sidePoint(s,j*(xAt(cap)-.03),cap,.05),
        .134,.045,steel,iron,.009,[-1,0,0]);
      beam(endPoint(s,j*(zAt(base)-.009),base,.049),endPoint(s,j*(zAt(cap)-.009),cap,.049),
        .117,.048,steel,iron,.009,[0,0,1]);
      for(const y of [.676,.888,1.092]){
        bolt(sidePoint(s,j*(xAt(y)-.036),y,.072),[0,0,s]);
        bolt(endPoint(s,j*(zAt(y)-.008),y,.072),[s,0,0]);
      }
      beam(sidePoint(s,j*.236,.572,.047),sidePoint(s,j*.236,1.21,.047),.077,.032,outer,iron,.007);
      for(const y of [.66,.888,1.115])bolt(sidePoint(s,j*.236,y,.063),[0,0,s],.019,brass);
    }
    beam(endPoint(s,0,.565,.049),endPoint(s,0,1.21,.049),.110,.04,outer,iron,.008,[0,0,1]);
    for(const y of [.676,.888,1.1])bolt(endPoint(s,0,y,.068),[s,0,0]);
    box(0,top,s*.531,1.838,.093,.145,outer,iron,.017);
    box(s*.852,top,0,.143,.093,1.079,steel,iron,.016);
    box(0,top+.039,s*.531,1.765,.02,.126,bright,iron,.007);
    box(s*.852,top+.039,0,.126,.02,1.022,outer,iron,.007);
    for(const j of [-1,1]){
      box(.838*j,top+.006,.528*s,.18,.115,.162,'#925137',iron,.012);
      bolt([.838*j,top+.064,.528*s],[0,1,0],.026,brass);
    }
    // Chipped grain left by shovels at the outside boards.
    for(const [x,y,l] of [[-.687,.716,.157],[-.681,.736,.066],[.065,1.035,.09],[.337,.85,.135],[.393,.868,.071],[.52,1.133,.116]]){
      const verts=[];
      for(const [dx,dy] of [[0,0],[.22,.004],[1,.002],[0,0],[1,.002],[.26,-.004]]){
        verts.push(...sidePoint(s,x+dx*l,y+dy,.0376));
      }
      const chip=new THREE.BufferGeometry();
      chip.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
      chip.computeVertexNormals();
      add(chip,wood,'#7d3b23',(col,i)=>{ if(i>2)col.set('#f9bb76'); });
    }
  }
  // The smaller fragments nest against the wagon walls and hide the pile core.
  box(0,.90,0,1.454,.41,.837,'#363741',rock,.07);
  function lump(center,radii,tint){
    const g=new THREE.DodecahedronGeometry(1,0);
    const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(random()*6,random()*6,random()*6));
    const pos=g.attributes.position;
    for(let i=0;i<pos.count;i++){
      let p=V().fromBufferAttribute(pos,i).applyQuaternion(q);
      p.multiplyScalar(1+.15*sin(p.x*5+p.y*3)*cos(p.z*7));
      p.y=Math.max(-.79,p.y);
      p.multiply(V(...radii)).add(center); pos.setXYZ(i,p.x,p.y,p.z);
    }
    g.computeVertexNormals();
    const faces=[],veins=[];
    const dip=V(random()*2-1,.66,random()*1.8-1).normalize();
    const seamOffset=.085*(random()-.25),width=.008+random()*.015, rich=random()<.66;
    const mineral=random()<.79?'#d87835':'#339483';
    // Split faces against a wandering mineral seam. The coordinates on
    // shared edges agree, so the vein wraps around the broken rock.
    function cut(poly,limit,sign){
      const out=[];
      for(let j=0;j<poly.length;j++){
        const a=poly[j],b=poly[(j+1)%poly.length];
        const inside=(a.t-limit)*sign>=0;
        if(inside)out.push(a);
        if(inside!==((b.t-limit)*sign>=0))
          out.push({p:a.p.clone().lerp(b.p,(limit-a.t)/(b.t-a.t)),t:limit});
      }
      return out;
    }
    for(let i=0;i<pos.count;i+=3){
      const a=V().fromBufferAttribute(pos,i),b=V().fromBufferAttribute(pos,i+1),d=V().fromBufferAttribute(pos,i+2);
      const n=V().fromBufferAttribute(g.attributes.normal,i);
      faces.push(C(tint).multiplyScalar(.8+.16*n.y+.31*random()));
      if(rich){
        let poly=[a,b,d].map(p=>({p,t:p.clone().sub(center).dot(dip)-seamOffset+.022*sin(p.z*32+p.y*31)*cos(p.x*54)}));
        poly=cut(cut(poly,-width,1),width,-1);
        for(let j=2;j<poly.length;j++)
          for(const vertex of [poly[0],poly[j-1],poly[j]])
            veins.push(...vertex.p.clone().lerp(center,-.012).toArray());
      }
    }
    if(veins.length){
      const seam=new THREE.BufferGeometry();
      seam.setAttribute('position',new THREE.Float32BufferAttribute(veins,3));seam.computeVertexNormals();
      add(seam,copper,mineral,(col,i)=>col.multiplyScalar(.98+.26*cos(Math.floor(i/3)*53.8)));
    }
    add(g,rock,tint,(col,i)=>col.copy(faces[Math.floor(i/3)]));
  }
  const shale=['#465a72','#697989','#495266','#75605b','#576476','#47545c','#5e777b'];
  for(let row=0;row<3;row++)for(let i=0;i<6;i++){
    const x=(i-2.5)*.25+.05*(random()-.5),z=(row-1)*.267+.055*(random()-.5);
    const h=1.122+.054*random()+.093*(1-Math.abs(row-1));
    lump(V(x,h,z),[.153+random()*.06,.138+random()*.051,.153+random()*.034],shale[Math.floor(random()*7)]);
  }
  for(let i=0;i<5;i++){
    const x=(i-2)*.237, z=.095*(i%2?1:-1);
    lump(V(x,1.307-.16*Math.abs(x),z),[.202,.167+random()*.076,.174],shale[(i*4+1)%7]);
  }
  return finish();
}

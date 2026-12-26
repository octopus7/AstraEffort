import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.611, .72, 1];

export function createProp() {
  const root = new THREE.Group(), pieces = new Map();
  const mat = (name, color, metalness=.3, roughness=.63) =>
    new THREE.MeshStandardMaterial({name, color, roughness, metalness});
  function add(m,g) {
    if(!pieces.has(m)) pieces.set(m,[]);
    pieces.get(m).push(g.index ? g.toNonIndexed() : g);
  }
  function finish() {
    for (const [m,geos] of pieces) {
      const mesh = new THREE.Mesh(mergeGeometries(geos),m);
      mesh.name=m.name; root.add(mesh);
    }
    return root;
  }
  function block(m,x,y,z,w,h,d,r=0,rz=0) {
    const g=r ? new RoundedBoxGeometry(w,h,d,1,r) : new THREE.BoxGeometry(w,h,d);
    add(m,g.rotateZ(rz).translate(x,y,z));
  }
  function beam(m,x,y,u,v,z,h,d,r=0) {
    block(m,(x+u)/2,(y+v)/2,z,Math.hypot(u-x,v-y),h,d,r,Math.atan2(v-y,u-x));
  }
  function plate(m,xy,z,t,b=.004) {
    const shape = new THREE.Shape(xy.map(([x,y])=>new THREE.Vector2(x,y)));
    const g = new THREE.ExtrudeGeometry(shape,{depth:t-2*b,bevelEnabled:b>0,
      bevelSegments:1,bevelThickness:b,bevelSize:b,steps:1});
    add(m,g.translate(0,0,z-t/2+b));
  }
  function pin(m,x,y,z,r,depth,s=1,axis='z',sides=8) {
    const g = new THREE.CylinderGeometry(.75*r,r,depth,sides);
    if(axis==='z') g.rotateX(Math.PI*.5*s);
    if(axis==='x') g.rotateZ(-Math.PI*.5*s);
    if(axis==='y' && s===-1) g.rotateX(Math.PI);
    add(m,g.translate(x,y,z));
  }
  const teal=mat('Petroleum green bridge enamel',0x345d56,.48,.53);
  const rim=mat('Sun worn flange edges',0x558076,.48,.53);
  const recess=mat('Shaded ironwork',0x203f43,.53,.61);
  const sea=mat('Patinated splice plates',0x406f63,.52,.54);
  const rivet=mat('Forged round rivet heads',0x92ab96,.72,.46);
  const rust=mat('Red lead and mill scale',0xa84f28,.28,.78);
  const brown=mat('Oxidised steel',0x613728,.55,.64);
  const iron=mat('Blackened iron',0x414748,.66,.54);
  const bright=mat('Burnished rolling surface',0xb2b4a8,.77,.33);
  const brass=mat('Oxidised bronze fittings',0xd29b53,.66,.48);
  const wood=[0x80503b,0x6f4632,0x925e41,0x986848,0x895a3e]
    .map((c,i)=>mat('Creosoted oak '+(1+i),c,.03,.86));
  // Four metre failed end bay. Square splice at X=-2, torn extremity X=2.
  // Intact track has sleeper base at 0 and head at .20, 1.435 m clear gauge.
  root.name='Failed crossing | sheared steel and lifted rail';
  const edge=mat('Pitted fracture edges',0xd58951,.57,.53);
  const split=mat('Newly split oak',0xd39858,.04,.81);
  const pit=mat('Old holes in plate',0x223033,.26,.78);
  const wrack=mat('Deeply flaked primer',0x84462e,.49,.72);

  // Continuous twisted strip for the flanges of bent rails. Constant section
  // heights are referred to the underside of the rail, even at a fold.
  function strip(m,path,z,low,high,width){
    const section=path.map(([x,y,s]) => [
      [x,y+low,z+s-width/2],[x,y+high,z+s-width/2],
      [x,y+high,z+s+width/2],[x,y+low,z+s+width/2]]);
    const xyz=[],uv=[];
    function face(a,b,c,d){
      xyz.push(...a,...b,...c,...a,...c,...d);uv.push(0,0,1,0,1,1,0,0,1,1,0,1);
    }
    const end=section.length-1;
    for(let i=0;i<end;i++){
      const a=section[i], b=section[i+1];
      for(let j=0;j<4;j++){
        const k=(j+1)%4;
        face(a[j],a[k],b[k],b[j]);
      }
    }
    face(...section[0].slice().reverse()); face(...section[end]);
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geo.computeVertexNormals();
    add(m,geo);
  }
  const curled=[[-2,0,0],[.39,0,0],[.691,.044,.011],[.902,.135,.016],[1.115,.272,.064],
    [1.413,.474,.148],[1.684,.579,.314],[1.881,.625,.402],[2,.639,.464]];
  const dropped=[[-2,0,0],[.652,0,0],[.966,.135,.036],[1.308,.21,.091],[1.513,.216,.146],
    [1.691,.159,.127],[1.906,.004,.062]];
  for(const s of [-1,1]){
    const p=s>0?curled:dropped, z=.7525*s;
    strip(brown,p,z,.096,.114,.142);
    strip(rust,p,z,.114,.165,.025);
    strip(iron,p,z,.165,.193,.07);
    strip(bright,p,z,.193,.2,.065);
    const q=s>0?[[-2,0,0],[.24,0,0],[.649,.052,-.052],[.901,.134,-.076],
      [1.23,.088,-.127]]:[[-2,0,0],[.493,0,0],[.811,-.035,.021],[1.303,-.076,.278],[1.583,-.043,.384]];
    strip(brown,q,.535*s,.084,.104,.099);
    strip(iron,q,.535*s,.104,.17,.025);
    strip(wrack,q,.535*s,.164,.181,.052);
  }
  for(let i=0;i<4;i++){
    const x=(i-3)*4/7;
    block(wood[(3*i+1)%5],x,.042,0,.228,.084,2.72,.009);
    for(const s of [-1,1]){
      block(brown,x,.088,s*.7525,.187,.016,.287,.003);
      for(const dz of [-.109,.109]){
        block(iron,x,.105,s*(.7525+dz),.076,.028,.073);
        pin(rivet,x,.124,s*(.7525+dz),.018,.016,1,'y',6);
      }
    }
    const xx=x+2/7;
    block(recess,xx,.032,0,.107,.064,3.38);
    block(teal,xx,.075,0,.154,.025,3.38,.005);
  }
  // Broken check tie with the spike plates still attached.
  add(wood[0],new RoundedBoxGeometry(.212,.084,1.583,1,.008).rotateY(-.089).translate(.587,.044,-.556));
  add(wood[2],new RoundedBoxGeometry(.219,.081,.855,1,.008).rotateY(.277).translate(.773,.062,1.063));
  block(rust,.591,.089,-.749,.157,.017,.246);
  block(iron,.754,.111,.844,.166,.034,.221,.005);
  pin(brass,.769,.142,.891,.024,.044,1,'y',6);
  for(const s of [-1,1]){
    for(const zz of [.68,1.27])
      block(iron,-.6,.019,s*zz,2.8,.038,.121);
    for(let i=0;i<3;i++){
      const z=s*(1.03+i*.174),end=[.616,.306,.837][i]+(s<0?.147:0);
      const x=end-.247;
      block(wood[[3,0,2][i]],(x-2)/2,.124,z,2+x,.08,.164,.005);
      for(const t of [-1.715,-.57,0])pin(iron,t,.166,z,.014,.011,1,'y',6);
      for(let j=0;j<5;j++){
        const len=[.173,.296,.16,.192,.099][(i+j+(s===1?1:0))%5];
        const rise=.011+len*[.19,.54,.093][i];
        beam(j===1||j===4?split:wood[(i+2)%5],x-.006,.12,x+len,.12+rise,z+(j-2)*.031,.059,.03);
      }
    }
  }
  for(const s of [-1,1]){
    const z=s*1.68;
    // The two flanges peel in different directions away from a necked web.
    function tear(x,y,u,v,w,h,up,down){
      const a=Math.atan2(v-y,u-x),co=Math.cos(a),si=Math.sin(a),L=Math.hypot(v-y,u-x);
      const at=(l,t)=>[x+co*l-si*t,y+si*l+co*t];
      const b=h/2;
      const fracture = w>.25 ? (s>0 ?
        [[-.014,-1],[.038,-.82],[-.092,-.43],[-.041,-.246],[-.152,.33],[.167,.72],[.093,1]] :
        [[-.075,-1],[.091,-.76],[-.113,.01],[.014,.18],[-.028,.56],[.045,1]])
        : y>1 ? (s>0 ?
        [[-.08,-1],[.082,-.44],[-.028,-.27],[.013,-.12],[-.138,.74],[-.113,1]]:
        [[-.047,-1],[.06,-.54],[-.108,-.32],[.094,.09],[-.04,.28],[.138,.76],[-.027,1]])
        : (x>.5 ? [[.053,-1],[-.124,-.64],[-.083,.35],[.071,.82],[.049,1]]
          : [[-.056,-1],[.055,-.1],[-.123,.08],[-.102,.52],[-.036,.68],[-.103,1]]);
      const breakLine=fracture.map(([dl,dt])=>[L+dl,b*dt]);
      plate(teal,[at(0,-b),...breakLine.map(p=>at(...p)),at(0,b)],z,w*.48,.002);
      for(const k of [-1,1]){
        const patina=[...breakLine.map(p=>at(...p)),at(L-.27,b),at(L-.162,.052),
          at(L-.35,.021),at(L-.23,-.044),at(L-.28,-b)];
        plate(wrack,patina,z+k*w*.243,.004,.001);
        const flake=[...breakLine.map(p=>at(...p)),...breakLine.slice().reverse().map(([l,t])=>at(l-.024,t))];
        plate(edge,flake,z+k*(w*.243+.003),.004,0);
        const tip=k>0?up:down;
        const p=at(0,k*(b-.013)),q=at(L-.185,k*(b-.013)),t=at(L+.13,k*(b-.015+tip));
        beam(k===1?rim:teal,...p,...q,z,.034,w,.004);
        beam(k===1?rust:brown,...q,...t,z,.033,w*.93,.003);
        const n=at(L+.172,k*(b-.016+tip*1.16));
        beam(edge,...t,...n,z,.029,w*.91);
      }
    }
    const end=s>0?.842:1.07;
    block(teal,(end-2.331)/2,.188,z,end+1.669,.29,.167);
    block(teal,(end-2.326)/2,.049,z,end+1.674,.061,.294,.008);
    block(rim,(end-2.326)/2,.348,z,end+1.674,.047,.278,.008);
    tear(end-.355,.187,end+.319,s>0?.284:.408,.275,.318,.157,s>0?.082:.09);
    function girder(x,y,u,v,h,w) {
      const length=Math.hypot(u-x,v-y);
      const dx=-(v-y)/length,dy=(u-x)/length;
      beam(teal,x,y,u,v,z,h,w*.47);
      for(const k of [-1,1]){
        const p=k*(h/2-.012);
        beam(k===1?rim:teal,x+dx*p,y+dy*p,u+dx*p,v+dy*p,z,.033,w,.005);
      }
    }
    girder(-1.878,.291,-1.878,.628,.165,.208);
    girder(-.932,.276,-.932,1.641,.147,.187);
    girder(-1.878,.628,-.932,1.641,.196,.215);
    girder(-.932,1.641,.028,1.819,.196,.215);
    girder(-.932,1.641,.025,.281,.136,.178);
    girder(.02,.298,s>0?.139:-.056,1.082,.119,.162);
    girder(s>0?.139:-.056,1.082,.035,1.819,.119,.162);
    block(sea,-.98,1.727,z,.202,.041,.237,.006,.5);
    block(sea,-1.892,.704,z,.137,.042,.221,.004,.37);
    if(s>0){
      tear(.008,1.826,.568,1.281,.216,.211,.145,.063);
      tear(.024,.301,.364,.713,.16,.136,.063,.089);
    } else {
      girder(0,1.814,.587,1.787,.19,.215);
      tear(.557,1.786,1.167,2.045,.212,.206,.108,.137);
      tear(.025,.296,.738,1.304,.171,.151,.134,.083);
      tear(.792,.298,1.315,.852,.17,.163,.033,.093);
    }
    block(recess,-1.878,.084,z,.234,.162,.384,.012);
    block(iron,-1.878,.051,z,.238,.05,.441,.007);
    block(brass,-1.878,.098,z,.201,.027,.401,.005);
    block(recess,-.932,.197,z,.158,.246,.273,.007);
    for(const a of [-1,1]){
      function splice(x,y,profile,bolts,d=.12,weathered=false){
        const zz=z+a*d;
        plate(weathered?wrack:sea,profile.map(([dx,dy])=>[x+dx,y+dy]),zz,.033,.004);
        for(let i=0;i<bolts.length;i++){
          const [dx,dy]=bolts[i];
          if(weathered && i%3===0) {
            pin(brown,x+dx,y+dy,zz+a*.017,.037,.006,a,undefined,10);
            pin(pit,x+dx,y+dy,zz+a*.021,.023,.004,a);
          } else pin(rivet,x+dx,y+dy,zz+a*.024,.027,.026,a);
        }
      }
      splice(0,.31,[[-.24,-.196],[.24,-.196],[.24,.065],[.17,.244],[-.171,.237],[-.24,.065]],
        [[-.17,-.12],[0,-.12],[.17,-.12],[-.17,.014],[.17,.014],[-.104,.162],[0,.162],[.104,.162]],.153,s===1);
      splice(.025,1.818,[[-.227,.059],[0,.098],[.164,.008],[.227,-.13],[.098,-.218],[-.133,-.215],[-.227,-.109]],
        [[-.15,0],[0,.019],[.12,-.057],[-.15,-.073],[.131,-.128],[0,-.127]],.121,true);
      splice(-.932,1.641,[[.266,.132],[-.031,.088],[-.238,-.127],[-.123,-.255],[.143,-.255],[.256,-.114]],
        [[.185,.05],[.067,.027],[-.033,.005],[-.143,-.113],[.18,-.046],[.094,-.169],[-.031,-.169]]);
      splice(-.932,.31,[[-.183,-.198],[.183,-.198],[.183,.052],[.102,.219],[-.102,.219],[-.183,.052]],
        [[-.121,-.122],[.121,-.122],[-.121,0],[.121,0],[-.044,.144],[.044,.144]],.153);
      splice(-1.878,.548,[[.298,-.321],[-.113,-.321],[-.113,.078],[.076,.259],[.236,.123],[.298,-.077]],
        [[.229,-.237],[.087,-.237],[-.036,-.237],[.21,-.107],[-.036,-.108],[.14,.028],[-.036,.027],[.084,.15]],.15);
      for(const h of [.108,.279]){
        for(const xx of [-1.503,-1.353,-1.2,-.631,-.489,-.329,.359])
          pin(h>.2&&xx<-.4?rust:rivet,xx,h,z+a*.091,.02,.021,a);
      }
      for(const t of [.26,.43,.61,.754]){
        pin(rivet,-.932*t,1.818-.177*t,z+a*.058,.021,.019,a);
        pin(rivet,-1.878+.946*t,.628+1.013*t,z+a*.058,.021,.019,a);
      }
      for (const x of [-1.55,-.791,-.693,-.481,-.304,.345]){
        const y=x<-.5?.303:.27;
        plate(rust,[[x-.036,y],[x+.018,y-.017],[x-.007,.101]],z+a*.084,.004,0);
      }
    }
  }
  return finish();
}

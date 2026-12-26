import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view=[.53,1.13,1];

// I764. A 2.64 m street edge. +Z is carriageway, with the gutter set
// 135 mm below the kerb. The flat bottoms of the setts sit at y=0.
export function createProp(){
  const group=new THREE.Group();
  group.name='Winter thaw • granite kerb and street gully';
  let seed=123801;
  const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const span=(a,b)=>a+rnd()*(b-a),pick=a=>a[Math.floor(a.length*rnd())];
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
  const col=(c,k=1)=>new THREE.Color(c).multiplyScalar(k);
  const TAU=Math.PI*2;
  const clamp=t=>Math.max(0,Math.min(1,t));
  const smooth=t=>clamp(t)**2*(3-2*clamp(t));
  const bell=x=>Math.exp(-x*x);

  // Small mineral grains in the wheel-polished stone, finer windblown
  // crystals in the snow. Separate seed from the geometric surface.
  function grain(snow){
    if(typeof document==='undefined')return null;
    const c=document.createElement('canvas');c.width=c.height=512;
    const g=c.getContext('2d');
    let a=7671;
    const r=()=>((a=(Math.imul(a,1664525)+1013904223)>>>0)/4294967296);
    const tex=g.createImageData(512,512);
    let i=0;
    for(let y=0;y<512;y++)for(let x=0;x<512;x++){
      const u=x*TAU/512,v=y*TAU/512;
      const shift=Math.sin(v*4)+Math.cos(u*6);
      const stria=Math.cos(7*u+8*v+shift)+Math.cos(5*u-2*v+Math.sin(9*v)+shift);
      const value=snow?243+stria*2+(r()-.5)*12:220+stria*8+(r()-.5)*37;
      tex.data[i++]=value;tex.data[i++]=value;tex.data[i++]=value;tex.data[i++]=255;
    }
    g.putImageData(tex,0,0);
    for(let i=0;i<7800;i++){
      const x=r()*512,y=r()*512;
      g.fillStyle=snow?(i%5?'rgba(255,255,255,.85)':'rgba(114,145,165,.19)'):
        (i%3?'rgba(255,247,224,.3)':'rgba(79,71,63,.24)');
      g.beginPath();g.ellipse(x,y,.24+r()**3*1.12,.64+r()**2*(snow?1.3:2.4),.3+r()*.8,0,TAU);g.fill();
    }
    const map=new THREE.CanvasTexture(c);
    map.wrapS=map.wrapT=THREE.RepeatWrapping;map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
    return map;
  }
  const granite=grain(false),powder=grain(true);
  const surfaces=[];
  function surface(name,roughness,metalness,map=null) {
    const pos=[],uv=[],normal=[],rgb=[],ix=[];
    const geom=new THREE.BufferGeometry();
    const mat=new THREE.MeshStandardMaterial({name,roughness,metalness,vertexColors:true,map});
    const mesh=new THREE.Mesh(geom,mat);mesh.name=name;group.add(mesh);
    const batch={
      point(p,c,u=p.x*1.55,v=p.z*1.55){
        pos.push(p.x,p.y,p.z);rgb.push(c.r,c.g,c.b);uv.push(u,v);
        return pos.length/3-1;
      },
      tri(a,b,c){ix.push(a,b,c);},
      quad(a,b,c,d){ix.push(a,b,c,c,d,a);},
      solid(geo,tint,x,y,z){
        const g=geo.index?geo.toNonIndexed():geo;
        const {position,normal:n,uv:t}=g.attributes;
        const p=V(),base=col(tint);
        for(let i=0;i<position.count;i++){
          p.fromBufferAttribute(position,i);
          p.x+=x;p.y+=y;p.z+=z;
          ix.push(batch.point(p,base,t.getX(i),t.getY(i)));
          normal.push(n.getX(i),n.getY(i),n.getZ(i));
        }
        if(g!==geo)g.dispose();geo.dispose();
      },
      finish(){
        geom.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
        geom.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
        geom.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
        geom.setIndex(ix);
        if(normal.length)geom.setAttribute('normal',new THREE.Float32BufferAttribute(normal,3));
        else geom.computeVertexNormals();
      }
    };
    surfaces.push(batch);return batch;
  }
  const stone=surface('Damp cobbles • blue basalt and porphyry',.54,.04,granite);
  const kerb=surface('Dressed granite • honey grey',.83,.01,granite);
  const iron=surface('Cast iron grating • rusted edges',.49,.59);
  const mortar=surface('Packed grit in the joints',.96,0);
  const snow=surface('Wind-packed snow • shaded fracture edges',.91,0,powder);
  const slush=surface('Melting ice • salt and road grit',.55,.02,powder);
  function block(m,tone,x,y,z,w,h,d,b=.004){
    m.solid(new RoundedBoxGeometry(w,h,d,1,b),tone,x,y,z);
  }
  // Octagonal rock profiles give every sett its own battered edge. The
  // shoulder and the pale worn arris are distinct rings of stone.
  function sett(mat,x,z,w,d,height,tone,edge) {
    const a=w*.5,b=d*.5,r=Math.min(a,b)*(edge?.175:.249);
    const rim=[[-a+r,b],[a-r,b],[a,b-r],[a,-b+r],[a-r,-b],[-a+r,-b],[-a,-b+r],[-a,b-r]];
    const shape=rim.map(([u,v])=>({
      u:u+span(-.003,.003),v:v+span(-.003,.003),
      bevel:edge?span(.009,.019):span(.007,.014),
      worn:span(-.004,.002),shade:span(.86,1.06)
    }));
    const bottom=mat.point(V(x,0,z),col(tone,.5));
    let previous;
    for(let k=0;k<5;k++){
      const ring=shape.map(({u,v,bevel,worn,shade})=>{
        const inset=[.009,0,.0006,bevel*.57,bevel*1.175][k];
        const px=x+u*(1-inset/a),pz=z+v*(1-inset/b);
        const py=[0,.012,height-1.28*bevel,height-.36*bevel+worn,height+worn*.7][k];
        const t=[.4,.64,.88,1.18,1.04][k];
        const tint=col(tone,t*shade);
        if(k===2&&edge)tint.lerp(col(0x625748),.18);
        return mat.point(V(px,py,pz),tint,(px+py*.72)*1.74,(pz+py*.72)*1.74);
      });
      for(let j=0;j<8;j++){
        const next=(j+1)%8;
        if(k===0)mat.tri(bottom,ring[next],ring[j]);
        else mat.quad(previous[j],previous[next],ring[next],ring[j]);
      }
      previous=ring;
    }
    const top=mat.point(V(x,height+(edge?.001:.005),z),col(tone,1.11),
      (x+height*.72)*1.74,(z+height*.72)*1.74);
    for(let j=0;j<8;j++)mat.tri(top,previous[j],previous[(j+1)%8]);
  }
  block(mortar,0x48484a,0,.03,.015,2.609,.057,1.268,.009);
  block(mortar,0x675e54,0,.105,-.282,2.602,.172,.647,.009);
  for(let i=0;i<5;i++){
    const x=(i-2)*.528;
    sett(kerb,x,-.361,.522,.493,.203+span(-.002,.002),pick([0x989589,0xa99e88,0x918980]),true);
    sett(kerb,x,-.001,.52,.219,.217+span(-.002,.002),
      pick([0x998f80,0xa39786,0x9e9487,0xaaa08f]),true);
  }
  // The slotted gully replaces four setts in the two kerb-side courses.
  for(let row=0;row<3;row++){
    let cursor=-1.32;
    const z=.112+.09+row*.18;
    const widths=row===2?[.133,.264,.264,.264,.264,.264,.264,.264,.264,.264,.131]:
      row===1?[.257,.292,.263,.247,.261,.264,.264,.264,.288,.24]:Array(10).fill(.264);
    for(let i=0;i<widths.length;i++){
      const w=widths[i];
      if(!(row<2&&(i===6||i===7)))sett(stone,cursor+w/2,z,w-.008,.171,span(.076,.084),
        pick([0x737374,0x6d7171,0x746964,0x756962,0x7c7772,0x656665,0x746e69]),false);
      cursor+=w;
    }
  }
  const gx=.528,gz=.292;
  block(iron,0x212b2d,gx,.035,gz,.519,.067,.348,.006);
  for(const s of [-1,1]){
    block(iron,0x5e5143,gx+s*.243,.074,gz,.034,.034,.349,.006);
    block(iron,0x474741,gx,.074,gz+s*.156,.472,.035,.036,.005);
    for(const t of [-1,1]){
      iron.solid(new THREE.CylinderGeometry(.009,.011,.006,6),0x927956,gx+s*.242,.093,gz+t*.134);
      iron.solid(new THREE.CylinderGeometry(.015,.015,.048,8).rotateZ(Math.PI*.5),
        0x7c6850,gx+s*.141,.083,gz+.148);
    }
  }
  for(let i=-4;i<=4;i++){
    const tone=pick([0x4b514e,0x445053,0x555758,0x65584d]);
    block(iron,tone,gx+i*.047,.073,gz,.021,.035,.283,.0048);
  }
  block(iron,0x6c5a47,gx,.074,gz,.46,.033,.019,.003);

  // Impressed leather sole and separate stacked heel. Their edges displace
  // the snow up into tiny rims; the pressed bed is colder in colour.
  function tracks(x,z){
    let depth=0,rim=0;
    for(const [cx,cz,a] of [[-.971,-.36,-.11],[-.459,-.183,.14],[.084,-.373,-.157],[.682,-.185,.105]]){
      const dx=x-cx,dz=z-cz;
      if(Math.abs(dx)>.23||Math.abs(dz)>.167)continue;
      const u=Math.cos(a)*dx+Math.sin(a)*dz,v=-Math.sin(a)*dx+Math.cos(a)*dz;
      const front=(Math.abs((u-.067)/.107)**2.45+Math.abs(v/(.058+u*.077))**2.45)**(1/2.45);
      const heel=(Math.abs((u+.112)/.049)**3.5+Math.abs(v/.054)**3.5)**(1/3.5);
      const d=Math.min(front,heel);
      depth=Math.max(depth,1-smooth((d-.745)/.339));
      rim=Math.max(rim,bell((d-1.116)/.188));
    }
    return [depth,rim];
  }

  // Cross sections run from the sidewalk to the gutter. The high drift
  // is eroded in front of the drain and broken into three lower tongues.
  function drift(x0,length,z0,z1,y0,rise,N,M,upper=false) {
    let previous;
    const phase=span(0,TAU);
    const base=t=>col(0x748593).lerp(col(0xabbaca),t);
    for(let i=0;i<=N;i++){
      const fraction=i/N;
      const x=x0+length*(fraction-.5);
      const wave=Math.sin(10*x+phase)*.5+Math.sin(21*x+phase)*.21+Math.sin(33*x)*.14;
      const edge=smooth(Math.min(fraction,1-fraction)*(upper?11:4.1));
      const rear=upper?z0+.021*wave+.087*(1-edge):z0+.019*wave;
      const lip=upper?z1+.052*Math.sin(3.5*x-.23)+.052*wave+.086*bell((x+.68)/.26)-.053*bell((x-.48)/.36):
        z1+.037*wave+.032*Math.cos(13*x+phase);
      const radius=(lip-rear)*.5*Math.sqrt(upper?.49+.51*edge:.036+.964*edge);
      const center=(rear+lip)*.5;
      const height=rise*(upper?(.82+.52*bell((x+.73)/.4)+.29*bell((x-.96)/.37)
        +.13*Math.sin(x*7)+.084*wave):.83+.17*Math.cos(11*x)+.09*wave);
      const row=[];
      for(let j=0;j<=M;j++){
        const t=j/M;
        let z=center+(2*t-1)*radius;
        const inside=Math.sin(t*Math.PI);
        const pillow=Math.pow(Math.max(0,inside),upper?.44:.72);
        const roll=Math.sin(x*15+t*7+phase)*Math.sin(t*6+phase)*.008+.0047*Math.sin(x*23-t*14);
        const [packed,rim]=upper?tracks(x,z):[0,0];
        const lift=height*(upper?.41+.59*edge:.053+.947*edge);
        const wind=upper?1.02+.149*Math.cos(t*5.3-.18+x*1.7)+.103*Math.sin(x*5+t*9):1.41-.93*t;
        const h=(.009+lift*pillow*wind+roll*pillow)*(upper?1:.7+.3*edge);
        const y=y0+h-.044*packed+.013*rim;
        const value=clamp(.24+.84*pillow-.094*Math.sin(t*13+x*7)-.13*(1-edge));
        const tone=base(value).multiplyScalar(.96+.018*Math.sin(13*x+t*6));
        tone.lerp(col(0x607b97),packed*.94);
        if(!upper)tone.lerp(col(0x8c887a),.33*(1-value));
        row.push(snow.point(V(x,y,z),tone,x*1.28,(z+y*.31)*1.28));
      }
      const underside=y0-.023;
      const front=snow.point(V(x,underside,center+radius-.018),col(0x637689));
      const back=snow.point(V(x,underside,center-radius+.018),col(0x72849a));
      row.push(front,back);
      if(previous)for(let j=0;j<row.length;j++){
        const k=(j+1)%row.length;snow.quad(previous[j],previous[k],row[k],row[j]);
      }
      if(i===0||i===N){
        const p=snow.point(V(x,y0+.004,center),base(.38));
        for(let j=0;j<row.length;j++){
          const k=(j+1)%row.length;
          if(i===0)snow.tri(p,row[k],row[j]);else snow.tri(p,row[j],row[k]);
        }
      }
      previous=row;
    }
  }
  drift(0,2.622,-.605,.027,.208,.162,159,48,true);
  drift(-.852,.916,.043,.52,.077,.208,34,14);
  drift(-.17,.647,.058,.33,.076,.112,22,12);
  drift(1.041,.524,.021,.457,.076,.151,21,12);

  // Low scalloped shelves on the lip and islands of granular slush left
  // where wheels have pushed through the outer margin of the drifts.
  function patch(x,y,z,w,h,d,ice=false) {
    const b=ice?slush:snow;
    const n=ice?7:12;
    const shade=ice?col(0x756e62):col(0x667b8d);
    const cap=ice?col(0xa7adae):col(0xb5c3cf);
    const top=b.point(V(x,y+h,z),cap);
    let prior;
    const phase=span(0,TAU);
    for(let j=0;j<3;j++){
      const row=[];
      for(let k=0;k<n;k++){
        const t=TAU*k/n;
        const r=(1+.13*Math.sin(3*t+phase)+.074*Math.cos(5*t-phase)+span(-.043,.043))*[.69,1,.83][j];
        const p=V(x+Math.cos(t)*r*w,y+h*([.77,.27,-.37][j]+span(-.089,.089)),z-Math.sin(t)*r*d);
        row.push(b.point(p,shade.clone().lerp(cap,[.85,.52,.02][j])));
      }
      for(let k=0;k<n;k++){
        const v=(k+1)%n;
        if(j===0)b.tri(top,row[k],row[v]);else b.quad(prior[k],row[k],row[v],prior[v]);
      }
      prior=row;
    }
    const bottom=b.point(V(x,y-h*.41,z),shade);
    for(let k=0;k<n;k++)b.tri(bottom,prior[(k+1)%n],prior[k]);
  }
  for(const [x,y,z,w,h,d] of [
    [-1.22,.212,.055,.086,.048,.054],[-1.081,.213,.074,.141,.044,.092],
    [-.961,.197,.096,.147,.072,.116],[-.866,.212,.082,.183,.091,.144],
    [-.697,.216,.103,.169,.083,.098],[-.537,.212,.029,.138,.054,.12],
    [-.278,.212,.044,.127,.036,.056],[-.142,.211,.068,.139,.048,.064],
    [.036,.216,.039,.088,.027,.075],[.719,.217,.033,.131,.039,.058],
    [.932,.203,.084,.115,.062,.117],[1.076,.202,.077,.142,.097,.136],
    [1.197,.211,.041,.092,.056,.1],[-.773,.081,.509,.133,.043,.078],
    [-.49,.077,.427,.175,.043,.097],[-.246,.08,.358,.163,.036,.056],
    [.181,.082,.253,.123,.038,.094],[.292,.084,.214,.069,.023,.076],
    [.787,.086,.365,.067,.03,.075],[.861,.082,.433,.114,.034,.063],
    [1.151,.079,.515,.092,.044,.093]
  ])patch(x,y,z,w,h,d);
  for(const [x,z] of [[-1.111,.542],[-.61,.529],[-.218,.476],[.136,.381],
    [.244,.212],[.78,.423],[1.024,.557],[.66,.525]]){
    for(let i=0;i<8;i++){
      const r=span(.009,.04);
      patch(x+span(-.14,.13),.086,z+span(-.057,.046),r*1.27,r*span(.47,.84),r*.84,i%3!==0);
    }
  }
  for(const b of surfaces)b.finish();
  return group;
}

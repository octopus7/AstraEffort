import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.43,.28,1];

function ribbonGrain(){
  if(typeof document==='undefined')return null;
  const c=document.createElement('canvas');c.width=512;c.height=512;
  const ctx=c.getContext('2d');
  ctx.fillStyle='#f8eee7';ctx.fillRect(0,0,512,512);
  let seed=735083;
  const rnd=()=> (seed=seed*48271%2147483647)/2147483647;
  for(let i=0;i<1380;i++){
    const y=rnd()*512,start=-215+rnd()*717,end=start+45+rnd()*408;
    ctx.strokeStyle=rnd()>.42?'#78443933':'#fff5d766';
    ctx.lineWidth=.3+2.5*rnd()**3;
    ctx.beginPath();
    for(let x=start;x<end;x+=5){
      const k=x*.017+y*.074;
      ctx.lineTo(x,y+4*Math.sin(k)+2*Math.sin(x*.009+y*.152)+.7*Math.sin(k*2.3));
    }
    ctx.stroke();
  }
  const map=new THREE.CanvasTexture(c);
  map.wrapS=map.wrapT=THREE.MirroredRepeatWrapping;map.anisotropy=4;map.colorSpace=THREE.SRGBColorSpace;
  return map;
}

export function createProp(){
  const obj=new THREE.Group(),batches=new Map(),wood=ribbonGrain();
  obj.name='Mahogany glass door bookcase';
  function mat(name,color,roughness=.46,metalness=0,map=null){
    return new THREE.MeshStandardMaterial({name,color,map,roughness,metalness});
  }
  const mahogany=mat('French polished mahogany',0x944425,.37,0,wood),
    amber=mat('Satinwood bead',0xc77737,.34,0,wood),
    rose=mat('Figured mahogany',0xad5530,.38,0,wood),
    dark=mat('Dark wood moulding',0x60301f,.42,0,wood),
    recess=mat('Shadow brown',0x3d251d,.69),
    brass=mat('Gilded hardware',0xe3a84e,.28,.72),old=mat('Antique brass',0x956434,.39,.7),
    pages=mat('Hand cut paper',0xd9b987,.9),gilt=mat('Dull spine gilding',0xe1b36b,.44,.35),
    bindings=[0x782e22,0x234c4e,0x8e5431,0x91482e,0x354361,0x456244,0xbd8340,0x682d36,0x404348].map((c,i)=>mat('Book cloth '+(i+1),c,.69)),
    glass=mat('Pale blue crown glass',0x79adbb,.17,.14),glint=mat('Silvered window reflection',0xc2e3e7,.23,.07);
  Object.assign(glass,{transparent:true,opacity:.21,side:THREE.DoubleSide,depthWrite:false});
  Object.assign(glint,{transparent:true,opacity:.132,depthWrite:false});
  let plank=0;
  function add(m,g,x,y,z,rz=0,ry=0,rx=0,axis=0){
    if(g.index)g=g.toNonIndexed();
    g.clearGroups();
    if(m.map){
      const {position:p,normal:n}=g.attributes,uv=[],off=plank++*.385;
      for(let i=0;i<p.count;i++){
        const v=[p.getX(i),p.getY(i),p.getZ(i)],b=[n.getX(i),n.getY(i),n.getZ(i)].map(Math.abs);
        const side=b.indexOf(Math.max(...b)),l=axis===side?(axis+1)%3:axis;
        uv.push(v[l]*1.39+off,v[3-side-l]*2.37+off*.8);
      }
      g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    }else g.deleteAttribute('uv');
    g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z);
    if(!batches.has(m))batches.set(m,[]);batches.get(m).push(g);
  }
  function box(m,x,y,z,w,h,d,r=.003,rz=0){
    const size=[w,h,d],axis=size.indexOf(Math.max(...size));
    add(m,r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),x,y,z,rz,0,0,axis);
  }
  function stud(m,x,y,z,r,depth,rt=r){
    add(m,new THREE.CylinderGeometry(rt,r,depth,14),x,y,z,0,0,Math.PI/2);
  }
  function pipe(m,pts,r,n=18){
    const curve=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)));
    add(m,new THREE.TubeGeometry(curve,n,r,6),0,0,0);
  }
  function sphere(m,x,y,z,r,h=r,d=r){
    add(m,new THREE.SphereGeometry(1,10,6).scale(r,h,d),x,y,z);
  }
  // Turned bun feet set under the outer stiles, moulded plinth and lower drawers.
  for(const s of [-1,1])for(const t of [-1,1]){
    const x=.526*s,z=.145*t;
    const profile=[[0,0],[.044,0],[.048,.011],[.041,.019],[.042,.028],[.054,.038],[.059,.053],[.057,.07],[.048,.08],[.048,.09],[0,.093]];
    add(mahogany,new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),16),x,0,z);
    add(amber,new THREE.CylinderGeometry(.055,.053,.009,16),x,.083,z);
  }
  box(dark,0,.105,0,1.213,.043,.458,.008);
  box(rose,0,.131,0,1.237,.026,.47,.008);
  box(amber,0,.148,0,1.216,.01,.451);
  box(dark,0,.235,-.003,1.168,.178,.401,.008);
  for(const s of [-1,1]){
    const x=.251*s;
    box(mahogany,x,.233,.202,.49,.15,.039,.006);
    box(dark,x,.232,.222,.448,.108,.011);
    box(rose,x,.232,.229,.432,.093,.016,.006);
    for(const a of [-1,1]){
      stud(old,x+.076*a,.244,.242,.019,.012,.016);
      stud(brass,x+.076*a,.244,.252,.009,.017);
    }
    pipe(brass,[[x-.076,.244,.26],[x-.065,.219,.268],[x-.046,.208,.272],[x+.046,.208,.272],[x+.065,.219,.268],[x+.076,.244,.26]],.006,12);
  }
  box(mahogany,0,.324,0,1.187,.032,.436,.006);
  box(amber,0,.339,0,1.192,.009,.44);
  // Framed sides and a tongue and groove back with three recessed panels.
  box(recess,0,1.015,-.18,1.11,1.698,.04,0);
  for(let j=-1;j<=1;j++){
    box(mahogany,j*.354,1.003,-.201,.346,1.667,.02,.004);
    box(dark,j*.354,1.004,-.212,.309,1.61,.012,.004);
    box(rose,j*.354,1.004,-.216,.289,1.579,.02,.008);
  }
  for(const s of [-1,1]){
    box(dark,.549*s,1.01,-.012,.062,1.737,.39,.007);
    box(mahogany,.58*s,1.072,-.011,.016,1.403,.333,.006);
    box(dark,.589*s,1.072,-.01,.008,1.347,.297,.003);
    box(rose,.594*s,1.072,-.01,.016,1.316,.271,.007);
    for(const t of [-1,1]){
      box(mahogany,s*.563,1.006,t*.185,.061,1.703,.056,.006);
      box(amber,s*.59,1.067,-.01+t*.149,.008,1.354,.008,.002);
      box(rose,s*.551,1.072+t*.733,-.007,.077,.062,.365,.006);
    }
    // Fluting, corner blocks and a pressed flower at the head of each pilaster.
    const x=.552*s;
    box(rose,x,1.078,.203,.085,1.45,.056,.007);
    for(const k of [-1,0,1]){
      box(dark,x+.019*k,1.055,.23,.01,1.294,.005,.002);
      box(amber,x+.019*k+.005,1.055,.231,.003,1.292,.003,0);
    }
    for(const y of [.237,.375,1.753]){
      box(mahogany,x,y,.209,.1,y<.3?.155:.084,.064,.006);
      box(amber,x,y+.037,.21,.102,.009,.069,.003);
    }
    stud(dark,x,1.758,.242,.033,.011,.028);
    stud(amber,x,1.758,.246,.026,.012,.023);
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3;
      box(mahogany,x+.013*Math.sin(a),1.758+.013*Math.cos(a),.253,.008,.016,.004,0,-a);
    }
    stud(brass,x,1.758,.255,.008,.005);
  }
  // Clothbound volumes have rounded spines, headbands, boards and page blocks.
  let seed=932781;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  function volume(x,y,z,w,h,d,m,angle=0){
    const ca=Math.cos(angle),sa=Math.sin(angle);
    function local(mat,g,u,v,t){
      add(mat,g,x+u*ca-v*sa,y+u*sa+v*ca,z+t,angle);
    }
    const board=.003;
    local(pages,new THREE.BoxGeometry(w-.005,h-.009,d-.014),0,h/2,-d/2);
    for(const s of [-1,1])local(m,new THREE.BoxGeometry(board,h,d),s*(w-board)/2,h/2,-d/2);
    const section=(m,lo,hi,offset)=>{
      const a=[];
      function p(i,v){
        const f=(i-3)/3;
        return [w/2*f,v,(1-f*f)*.008+offset];
      }
      for(let i=0;i<6;i++){
        a.push(...p(i,lo),...p(i+1,lo),...p(i+1,hi),...p(i,lo),...p(i+1,hi),...p(i,hi));
      }
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));g.computeVertexNormals();local(m,g,0,0,0);
    };
    section(m,0,h,0);
    const lines=random()>.54?[.079,.117,.74,.906]:[.111,.856];
    for(const f of lines)section(gilt,h*f,h*f+.003,.0013);
    if(random()>.43){
      local(gilt,new THREE.BoxGeometry(.013,.013,.002),0,h*.617,.0085);
      local(m,new THREE.BoxGeometry(.008,.008,.002),0,h*.617,.009);
    }
  }
  const levels=[.358,.706,1.052,1.403];
  for(let j=0;j<4;j++){
    const y=levels[j];
    box(mahogany,0,y-.016,-.002,1.059,.032,.343,.004);
    box(amber,0,y-.011,.165,1.052,.008,.016,.002);
    for(const side of [-1,1]){
      const X=side*.25;
      const stacked=(j===1&&side===1)||(j===3&&side===-1);
      if(stacked){
        let high=0;
        for(let k=0;k<4;k++){
          const w=.042+random()*.011;
          volume(X+.205-random()*.027,y+high+w*.5,.12-random()*.02,w,.24+random()*.05,.21,bindings[(k*4+j)%9],Math.PI/2);
          high+=w+.001;
        }
      }
      let start=X-.231,end=X+(stacked?-.112:.234);
      const palette=[(j*2+3)%9,(j+1)%7,side===1?0:4,(j+6)%9,side===1?5:2];
      const lean=!stacked&&(j+side===1||j===0);
      const stop=lean?end-.103:end;
      let i=0;
      while(start+.026<stop){
        const w=Math.min(.042+random()*.032,stop-start-.002);
        const h=.203+.073*random()+(j===3?.024:0);
        const m=bindings[palette[Math.floor(i*.61+random()*1.5)%palette.length]];
        volume(start+w/2,y,.119+random()*.031,w,h,.218+.039*random(),m);
        start+=w+.004;i++;
      }
      if(lean)volume(end-.04,y+.006,.137,.05,.246,.219,bindings[j===0?6:1],.224);
    }
  }
  // Glazed twin doors. A pair of curved muntins climbs to the centre of each
  // upper rail, with no opaque panel hiding the contents behind the glass.
  for(const s of [-1,1]){
    const x=s*.254;
    for(const sign of [-1,1]){
      box(mahogany,x+sign*.228,1.06,.19,.046,1.429,.048,.005);
      box(amber,x+sign*.205,1.059,.205,.01,1.324,.017,.003);
      box(rose,x,1.059+sign*.679,.19,.453,.071,.048,.004);
      box(amber,x,1.059+sign*.644,.205,.417,.009,.017,.002);
      for(const y of [.514,1.604]){
        const xx=s*.504;
        if(sign===-1)continue;
        add(old,new THREE.CylinderGeometry(.009,.009,.088,10),xx,y,.218);
        for(const v of [-1,1])sphere(brass,xx,y+.046*v,.218,.009,.01,.009);
      }
    }
    const l=x-.203,r=x+.203,b=.415,t=1.704;
    add(glass,new THREE.PlaneGeometry(r-l,t-b),x,(t+b)/2,.19);
    // Thin slanted bands of reflected daylight, clipped to the rebate.
    for(const [low,high] of [[.494,.522],[.541,.644],[1.197,1.233],[1.258,1.434]]){
      const points=[[l,low],[r,low+.245],[r,high+.245],[l,high]];
      const a=[0,1,2,0,2,3].flatMap(k=>[...points[k],.191]);
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));g.computeVertexNormals();add(glint,g,0,0,0);
    }
    for(const u of [-1,1]){
      pipe(mahogany,[[x+u*.206,1.461,.205],[x+u*.199,1.56,.205],[x+u*.157,1.639,.205],[x+u*.091,1.684,.205],[x,1.702,.205]],.012,16);
    }
    box(mahogany,x,1.049,.203,.418,.024,.024,.004);
    box(amber,x,1.053,.216,.411,.006,.005,.001);
    box(old,s*.027,1.05,.218,.031,.123,.009,.004);
    for(const t of [-1,1])stud(brass,s*.027,1.05+t*.047,.227,.009,.013);
    pipe(brass,[[s*.027,1.003,.232],[s*.027,1.015,.255],[s*.027,1.05,.26],[s*.027,1.085,.255],[s*.027,1.097,.232]],.007,12);
  }
  stud(brass,.027,.953,.218,.013,.009);
  box(recess,.027,.953,.223,.003,.014,.002,0);
  // Dentilled classical cornice with stepped ovolo edges.
  box(dark,0,1.789,0,1.191,.033,.449,.005);
  box(rose,0,1.814,0,1.207,.035,.454,.005);
  for(let j=-12;j<=12;j++)box(amber,j*.047,1.82,.233,.024,.027,.017,0);
  box(amber,0,1.836,0,1.232,.014,.477,.004);
  box(mahogany,0,1.858,0,1.259,.044,.504,.012);
  box(rose,0,1.886,0,1.277,.02,.516,.006);
  for(const [m,gs] of batches){
    const mesh=new THREE.Mesh(mergeGeometries(gs),m);mesh.name=m.name;
    if(m===glint)mesh.renderOrder=2;else if(m===glass)mesh.renderOrder=1;
    obj.add(mesh);
  }
  return obj;
}

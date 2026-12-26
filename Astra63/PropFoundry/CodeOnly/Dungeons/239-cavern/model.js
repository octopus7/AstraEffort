import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// 박쥐 둥지 | Three small cave bats sharing a split in the roof.
// Embed the flat top of the overhang at the cave ceiling. Lowest ear at y=0.
export const view=[.25,.13,1];
export function createProp(){
  const colony=new THREE.Group();
  colony.name='박쥐 둥지';
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
  const C=s=>new THREE.Color(s);
  const tau=Math.PI*2;
  const buckets=[[],[],[],[]];
  const surface=[
    ['Banded purple cave limestone',.89],['Short cinnamon bat fur',.87],
    ['Plum wing leather and ears',.63],['Horn, wet noses and amber eyes',.27]
  ];
  let matrix=new THREE.Matrix4();
  let seed=819;
  const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function emit(g,id,tone){
    const pos=g.attributes.position;
    const colors=[];
    for(let i=0;i<pos.count;i++){
      const pt=V().fromBufferAttribute(pos,i);
      const c=typeof tone==='function'?tone(pt):C(tone);
      colors.push(c.r,c.g,c.b);
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    g.applyMatrix4(matrix);
    buckets[id].push(g.index?g.toNonIndexed():g);
  }
  function oval(at,r,mat,color,roll=0,res=12){
    const g=new THREE.SphereGeometry(1,res,Math.max(5,Math.floor(res*.65)));
    g.scale(...r);g.rotateZ(roll);g.translate(...at);
    emit(g,mat,color);
  }
  function stroke(points,rad,id,hue,segs=7,rings=5){
    const spline=new THREE.CatmullRomCurve3(points.map(p=>V(...p)));
    const g=new THREE.TubeGeometry(spline,segs,1,rings,false);
    const a=g.attributes.position,ns=g.attributes.normal;
    for(let i=0;i<=segs;i++){
      const k=i/segs,c=spline.getPointAt(k),r=typeof rad==='function'?rad(k):rad;
      for(let j=0;j<=rings;j++){
        const ix=i*(rings+1)+j;
        const p=V().fromBufferAttribute(ns,ix).multiplyScalar(r).add(c);
        a.setXYZ(ix,p.x,p.y,p.z);
      }
    }
    emit(g,id,hue);
  }
  function grid(rows,id,pigment,reverse=false,loop=true){
    const pts=[],idx=[],uv=[],colors=[],stride=rows[0].length;
    rows.forEach((row,i)=>row.forEach((v,j)=>{
      pts.push(v.x,v.y,v.z);
      uv.push(j/(stride-1),i/(rows.length-1));
      colors.push(...pigment(i,j,v).toArray());
      if(i>0&&(loop||j>0)){
        const b=i*stride+j,a=j?b-1:b+stride-1;
        const ind=[a-stride,a,b-stride,b-stride,a,b];
        idx.push(...(reverse?ind.reverse():ind));
      }
    }));
    const g=new THREE.BufferGeometry();
    for(const [key,arr,k] of [['position',pts,3],['uv',uv,2],['color',colors,3]])
      g.setAttribute(key,new THREE.Float32BufferAttribute(arr,k));
    g.setIndex(idx);g.computeVertexNormals();
    g.applyMatrix4(matrix);buckets[id].push(g.toNonIndexed());
  }
  function ring(n,fn){return Array.from({length:n},(_,i)=>fn(tau*i/n,i))}
  // Broad planes, chipped edges, narrow calcite needles underneath.
  function crag(x,y,z,rx,rz,h,base,needle=false){
    const num=needle?6:8;
    const poly=ring(num,(a,i)=>{
      const t=a+.17*noise()+.18,r=.81+.3*noise();
      return [Math.cos(t)*r,Math.sin(t)*r,.25*noise(),noise()];
    });
    const slices=needle?
      [[0,.003,.37],[.09,.14,.47],[.4,.4,.77],[.73,.74,1],[.82,.89,1.03],[1,1,.84],[1,.001,.8]]:
      [[0,.001,.6],[.06,.47,.73],[.24,.88,.83],[.34,.96,.94],[.61,1,.94],[.68,.97,1.1],[.93,.91,1.08],[1,.8,1.17],[1,.001,1.06]];
    const rows=slices.map(([t,r])=>poly.map(([a,b,c,m])=>{
      const drift=(1-t)*(needle?.21:.13);
      const dent=needle?0:Math.sin(x*44+m*4.8)*.043*Math.sin(Math.PI*t);
      const level=t+c*t*(1-t)*2+dent;
      return V(x+(a*r+drift)*rx,y+level*h-t*(needle?0:(.012+.011*Math.cos(x*21))),z+(b*r-drift*m)*rz)
    }));
    grid(rows,0,(i,j)=>C(base).multiplyScalar(slices[i][2]*(.73+.48*poly[j][3])));
    if(!needle){
      for(const j of [Math.abs(Math.round(x*40))%3,5]){
        const pt=(i,k)=>rows[i][(j+k)%num];
        const k=.49+.24*Math.sin(x*84);
        const a=pt(5,0).clone().lerp(pt(5,1),k);
        const b=pt(4,0).clone().lerp(pt(4,1),k-.035);
        const c=pt(3,0).clone().lerp(pt(3,1),k+.11);
        const d=pt(2,0).clone().lerp(pt(2,1),k-.025);
        stroke([a,b,c,d].map(p=>p.toArray()),t=>.0024*(1-.93*t),0,'#474559',7,4);
      }
    }
  }
  crag(.0,.486,-.065,.475,.234,.196,'#46455a');
  crag(-.32,.449,-.025,.235,.218,.233,'#736e82');
  crag(-.097,.485,.086,.207,.209,.197,'#585c74');
  crag(.142,.481,.062,.181,.194,.201,'#69677b');
  crag(.343,.44,-.061,.215,.216,.242,'#58586c');
  crag(.395,.521,.056,.148,.138,.161,'#777585');
  for(const [x,z,y,w] of [
    [-.45,-.086,.272,.054],[-.39,.042,.352,.035],[-.488,-.056,.361,.031],
    [-.171,-.125,.28,.049],[-.149,.153,.396,.03],[.19,.074,.404,.03],
    [.48,-.077,.267,.054],[.412,.037,.318,.044],[.391,.067,.393,.028],
    [.289,-.161,.321,.055],[.055,-.218,.249,.069],[-.018,-.212,.34,.04],
    [-.292,-.157,.328,.047],[.078,.159,.43,.022]
  ])crag(x,y,z,w,w*.91,.581-y,'#9696a5',true);
  function bat(pos,size,turn,roll,pose,palette){
    matrix.compose(V(...pos),new THREE.Quaternion().setFromEuler(new THREE.Euler(.07,turn,roll,'YXZ')),V(size,size,size));
    const [coat,tuft,wing,vein,edge]=palette;
    const openEyes=pose==='watch';
    const body=[[.025,.018],[.1,.31],[.33,.454],[.64,.435],[.91,.36],[1.22,.25],[1.58,.105],[1.66,.018]];
    grid(body.map(([y,r])=>ring(14,a=>V(Math.cos(a)*r,y,Math.sin(a)*r*.88))),1,
      (i,j,p)=>C(coat).lerp(C(tuft),.42*(1-i/8)+.28*Math.max(0,p.z)));
    oval([0,.258,.08],[.515,.346,.44],1,p=>C(tuft).lerp(C(coat),Math.min(1,(p.y+.04)*1.3)),0,16);
    for(const s of [-1,1]){
      // Gripping toes pass through the underside of the ceiling.
      stroke([[s*.108,1.42,.035],[s*.138,1.72,0],[s*.203,1.87,.058]],.052,2,vein,6);
      for(let k=-1;k<=1;k++)
        stroke([[s*.139+k*.036,1.72,.036],[s*.205+k*.04,1.86,.114],[s*.207+k*.043,1.967,.093]],
          t=>.024-.016*t,3,'#49394b',5);
      function ear(){
        const n=16;
        const outline=ring(n,a=>{
          const u=(1-Math.cos(a))/2;
          const sw=Math.sin(a)*(.29-.124*u);
          return V(s*(.315+.36*u+sw+.076*u*u),.089-.855*u+.041*sw,.128+.065*u+.082*sw);
        });
        const center=V(s*.492,-.254,.099);
        const section=[[.005,-.096,coat],[.82,-.037,coat],[1,.024,vein],[.968,.088,edge],
          [.80,.124,edge],[.699,.096,'#bc635b'],[.61,.054,'#db8067'],[.24,.023,'#954255'],[.002,.014,'#6d3446']];
        const rows=section.map(([r,z])=>outline.map(v=>center.clone().lerp(v,r).add(V(0,0,z))));
        grid(rows,2,(i,j,v)=>C(section[i][2]).multiplyScalar(.92-.18*v.y),s>0);
        stroke([[s*.386,-.125,.233],[s*.53,-.242,.229],[s*.602,-.398,.227]],t=>.025*(1-.9*t),2,'#ef9b79',5);
      }
      ear();
      // The wrists fold towards the breast. The outer bat stretches a single wing.
      const stretch=(pose==='stretch'&&s===-1);
      const wrist=stretch?[s*1.07,.081,.133]:[s*.55,.23,.204];
      const tip=stretch?[
        [s*1.78,.61,.032],[s*1.49,1.058,.12],[s*.924,1.369,.18],[s*.203,1.574,.057]
      ]:[
        [s*.235,1.69,.023],[s*.073,1.432,.238],[s*.024,1.066,.377],[s*.026,.574,.491]
      ];
      const controls=stretch?[
        [s*1.56,.107,.06],[s*1.366,.338,.188],[s*.97,.589,.244],[s*.59,.701,.246]
      ]:[
        [s*.63,.621,.068],[s*.382,.712,.37],[s*.264,.496,.535],[s*.187,.335,.552]
      ];
      const ribs=tip.map((q,i)=>new THREE.QuadraticBezierCurve3(V(...wrist),V(...controls[i]),V(...q)));
      const wristVec=V(...wrist);
      for(let j=0;j<ribs.length-1;j++){
        const rows=[];
        for(let i=0;i<=8;i++){
          const v=.018+.982*i/8;
          const row=[];
          for(let u=0;u<=4;u++){
            const f=u/4,k=Math.sin(f*Math.PI),a=ribs[j].getPoint(v),b=ribs[j+1].getPoint(v);
            const pt=a.lerp(b,f).lerp(wristVec,k*Math.pow(v,4)*(stretch?.195:.101));
            pt.z+=k*v*(stretch?.052:.033);
            row.push(pt);
          }
          rows.push(row);
        }
        grid(rows,2,(i,k)=>C(wing).lerp(C(edge),.19+.16*Math.sin(Math.PI*i/8)+.12*Math.sin(k*Math.PI/4)),false,false);
      }
      for(const [i,r] of ribs.entries())
        stroke(r.getPoints(6).map(a=>a.toArray()),t=>(i===0?.058:.034)*(1-t*.84),2,i===0?vein:edge,9,6);
      // Continuous hind membrane, curving from the forearm around the flank.
      const hind=[];
      for(let i=0;i<=9;i++){
        const t=i/9,r=(stretch?ribs[3]:ribs[0]).getPoint(t);
        const q=V(s*.036,.25+t*1.32,-.53*(1-t*t)-.094*t);
        const spine=V(s*(.707-.49*t*t),r.y,-.464*(1-t*t)-.139*t);
        const sweep=new THREE.QuadraticBezierCurve3(r,spine,q);
        const row=sweep.getPoints(6);
        for(let j=0;j<=6;j++)row[j].y+=.109*(1-t)**4*Math.abs(Math.sin(j*Math.PI/3));
        if(stretch){
          for(let j=0;j<=6;j++)row[j].y+=.162*(1-t)*Math.sin(j*Math.PI/6);
        }
        hind.push(row);
      }
      grid(hind,2,(i,j)=>C(wing).lerp(C(edge),.12+.19*Math.sin(j*.53)),s>0,false);
      for(const k of [3,6])stroke(hind.map(row=>row[k].toArray()),t=>.021*(1-.88*t),2,edge,8,5);
      stroke([wrist,[s*(stretch?.604:.461),.386,.104],[s*.296,.279,.107]],t=>.072-.018*t,2,vein,8,7);
      stroke([wrist,[wrist[0]+s*.026,wrist[1]-.087,.242],[wrist[0]+s*.057,wrist[1]-.129,.208]],t=>.035-.032*t,3,'#dfb78d',6);
    }
    // Cheek tufts, big velvet ears and short inverted fox muzzle.
    oval([0,-.002,.281],[.451,.39,.371],1,p=>C(coat).lerp(C(tuft),Math.max(0,.33-p.y)*.54),0,20);
    for(const s of [-1,1]){
      for(let j=0;j<3;j++){
        stroke([[s*.253,.08+j*.065,.408],[s*.369,.071+j*.099,.389],[s*(.524-.01*j),.042+j*.14,.304]],
          t=>.097*(1-.986*t),1,j===0?coat:tuft,6,8);
      }
      for(let j=0;j<5;j++){
        const a=.29+j*.56;
        const dx=Math.sin(a)*s,dz=Math.cos(a);
        const py=.19+.035*Math.cos(j*4);
        stroke([[dx*.37,py+.03,.08+dz*.31],[dx*.436,py+.106,.08+dz*.368],[dx*.506,py+.245,.08+dz*.404]],
          t=>.122*(1-.97*t),1,p=>C(tuft).lerp(C(coat),Math.min(.43,p.y*.69)),6,7);
      }
      oval([s*.094,.118,.61],[.148,.113,.082],1,tuft,-s*.22);
      if(openEyes){
        oval([s*.195,-.071,.589],[.101,.123,.052],2,vein,-s*.15,14);
        oval([s*.195,-.079,.619],[.077,.092,.041],3,'#f9b338',-s*.15,14);
        oval([s*.191,-.077,.643],[.045,.071,.025],3,'#211927',0,12);
        oval([s*.191-.016,-.048,.664],[.019,.022,.011],3,'#fff2c6',0,8);
      }else{
        stroke([[s*.103,-.079,.633],[s*.203,-.037,.613],[s*.298,-.098,.539]],t=>.008+.016*Math.sin(Math.PI*t),2,'#281f37',7);
      }
      stroke([[s*.119,.159,.644],[s*.132,.205,.645],[s*.153,.259,.622]],t=>.033-.031*t,3,'#fff0c9',5,7);
      stroke([[0,.127,.703],[s*.057,.176,.685],[s*.124,.166,.677]],t=>.011-.004*t,2,'#4d2834',5);
    }
    oval([0,.061,.684],[.096,.065,.055],3,'#432537',0,12);
    for(const s of [-1,1]) oval([s*.045,.059,.73],[.019,.013,.009],3,'#211826',0,8);
  }
  bat([-.246,.233,-.031],.140,.47,-.083,'stretch',
    ['#493752','#ba7452','#2f294b','#342640','#705081']);
  bat([.294,.233,-.026],.135,-.276,.055,'sleep',
    ['#504355','#ce8f57','#2e3048','#302c45','#625581']);
  bat([.016,.147,.107],.192,.143,.028,'watch',
    ['#503242','#d18342','#29273e','#33253c','#695481']);
  buckets.forEach((list,i)=>{
    const mat=new THREE.MeshStandardMaterial({roughness:surface[i][1],vertexColors:true,
      side:i===2?THREE.DoubleSide:THREE.FrontSide});
    mat.name=surface[i][0];
    const mesh=new THREE.Mesh(mergeGeometries(list),mat);
    colony.add(mesh);
  });
  const box=new THREE.Box3().setFromObject(colony,true);
  const center=box.getCenter(V());
  for(const part of colony.children)part.geometry.translate(-center.x,-box.min.y,-center.z);
  return colony;
}

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// 대장간 집게 걸이 • floor-standing rack, +Z access, origin midway between the feet.
export const view=[.352,.255,1];

export function createProp() {
  const rack=new THREE.Group();
  rack.name='대장간 집게 걸이';
  const {PI,cos,sin}=Math;
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
  const C=value=>new THREE.Color(value);
  let seed=44391;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  // Bands of latewood curl around the knots in the grain.
  function grain() {
    if(typeof document==='undefined')return null;
    const c=document.createElement('canvas');
    c.width=512;c.height=768;
    const g=c.getContext('2d');
    g.fillStyle='#e9d6bd';g.fillRect(0,0,512,768);
    const knots=[[144,112,14],[315,509,19],[435,275,9],[72,637,13]];
    function bend(x,y) {
      const a=y/768*2*PI;
      let d=3*sin(2*a+x*.015)+1.2*sin(6*a+x*.046)+.4*sin(14*a);
      for(const [u,v,r] of knots) {
        const dx=x-u,dy=y-v;
        d+=Math.sign(dx)*r*1.22*Math.exp(-(dx*dx+dy*dy*.22)/(r*r*1.77));
      }
      return d+x;
    }
    for(let i=0;i<590;i++) {
      const x=rand()*512,y=rand()*768,h=20+rand()*(i<82?584:253),w=i<82?6+rand()*18:.51+rand()*3.1;
      const tone=i%3?('rgba(63,26,12,'+(.038+rand()*.2)+')'):'rgba(255,249,211,.36)';
      for(const offset of [0,-768]) {
        if(offset<0&&y+h<768)continue;
        g.beginPath();
        for(let j=0;j<=23;j++) {
          const t=y+offset+h*j/23;g.lineTo(bend(x,t),t);
        }
        for(let j=23;j>=0;j--) {
          const t=y+offset+h*j/23;g.lineTo(bend(x,t)+w*sin(PI*j/23),t);
        }
        g.fillStyle=tone;g.fill();
      }
    }
    for(const [x,y,r] of knots) {
      for(let j=5;j>0;j--) {
        const d=r*j/5;
        g.beginPath();g.ellipse(x,y,d,1.915*d,.011*j,0,2*PI);
        g.fillStyle='rgba(74,33,13,.135)';g.fill();
        g.strokeStyle='rgba(93,31,10,.3)';g.lineWidth=1.3;g.stroke();
      }
    }
    const map=new THREE.CanvasTexture(c);
    map.wrapS=map.wrapT=THREE.RepeatWrapping;
    map.anisotropy=4;map.colorSpace=THREE.SRGBColorSpace;
    map.name='Split oak grain';
    return map;
  }
  const groups=[];
  function batch(name,roughness,metalness=0,map=null) {
    const b={mat:new THREE.MeshStandardMaterial({name,roughness,metalness,map,vertexColors:true}),geos:[]};
    groups.push(b);return b;
  }
  const oak=batch('Oak • stained and oiled',.72,0,grain());
  const wrought=batch('Blackened hardware',.52,.53);
  const iron=batch('Forged tongs • blue steel',.367,.58);
  const bright=batch('Polished tool edges',.331,.68);
  const brass=batch('Peened copper rivets',.373,.58);
  const wrap=batch('Bark-tanned leather grips',.693);
  const dye=batch('Tool identification paint',.53,.14);
  const dark=0x303846, steel=0x5c6a77, edge=0x9aa5a7, copper=0xd38b49;

  function add(b,g,hex) {
    const pos=g.attributes.position;
    if(!g.index)g.setIndex(Array.from({length:pos.count},(_,i)=>i));
    if(!g.attributes.color) {
      const tint=C(hex),colors=[];
      let low=1e3,high=-1e3;
      for(let i=0;i<pos.count;i++) {
        low=Math.min(low,pos.getY(i));high=Math.max(high,pos.getY(i));
      }
      for(let i=0;i<pos.count;i++){
        const t=.76+.351*(pos.getY(i)-low)/(high-low+.001);
        colors.push(t*tint.r,t*tint.g,t*tint.b);
      }
      g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    }
    b.geos.push(g);
  }
  function beam(b,a,d,w,h,round,hex) {
    const start=V(...a),end=V(...d),dir=end.clone().sub(start),len=dir.length();
    const g=new RoundedBoxGeometry(w,len,h,1,round);
    const p=g.attributes.position,uv=g.attributes.uv;
    if(b===oak) {
      const offset=rand(),u=rand(),tones=[],col=C(hex);
      for(let i=0;i<p.count;i++) {
        const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
        uv.setXY(i,(x+z*.885)*2.42+u,(y*.876-z*.177+x*.129)+offset);
        const t=(y/len+.5),fade=.736+.285*t+.074*rand();
        const l=Math.abs(x)>w*.47||Math.abs(z)>h*.47?1.12:1;
        const q=col.clone().multiplyScalar(fade*l);
        tones.push(q.r,q.g,q.b);
      }
      g.setAttribute('color',new THREE.Float32BufferAttribute(tones,3));
    }
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),dir.normalize()));
    g.translate(...start.lerp(end,.5));add(b,g,hex);
  }
  function rod(b,a,d,r,r2,hex,n=10) {
    const start=V(...a),end=V(...d),dir=end.clone().sub(start);
    const g=new THREE.CylinderGeometry(r2,r,dir.length(),n);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),dir.normalize()));
    g.translate(...start.lerp(end,.5));add(b,g,hex);
  }
  function pin(b,x,y,z,r,hex,face=1) {
    const g=new THREE.SphereGeometry(1,9,5);
    g.scale(r,r,r*.52);
    g.translate(x,y,z+face*r*.05);add(b,g,hex);
  }
  const cross=[-1,1];
  // Braced oak trestles with wrought shoes. The footbands sit on the floor.
  for(const s of cross) {
    const x=s*.662;
    beam(oak,[x,.067,-.313],[x,.067,.313],.155,.11,.018,0xad6431);
    beam(oak,[x,.07,0],[x,1.166,0],.119,.134,.012,0xac602a);
    for(const k of cross){
      const z=k*.265;
      beam(wrought,[x,.066,z-.03],[x,.066,z+.03],.17,.132,.01,0x404351);
      rod(wrought,[x,.131,z],[x,.139,z],.017,.015,steel,8);
      rod(wrought,[x+s*.084,.066,z],[x+s*.092,.066,z],.016,.012,0x8b9294,8);
      beam(wrought,[x,.065,k*.309],[x,.065,k*.32],.115,.073,.009,0x3c424d);
      for(const u of cross)pin(brass,x+.034*u,.065,k*.32,.011,0xba793e,k);
      beam(oak,[x,.104,k*.213],[x,.347,k*.046],.095,.073,.01,0x95522d);
      beam(wrought,[x,.109,k*.206],[x,.155,k*.175],.107,.086,.008,0x3f4756);
      beam(wrought,[x,.295,k*.075],[x,.334,k*.048],.107,.086,.007,0x46505d);
    }
    for(const y of [.387,.85,1.099]) {
      beam(wrought,[x,y-.032,0],[x,y+.032,0],.137,.149,.007,0x3b414e);
      for(const f of cross) {
        pin(wrought,x,y,.074*f,.015,edge,f);
        rod(wrought,[x+s*.065,y,.001],[x+s*.075,y,.001],.016,.011,edge,8);
      }
    }
    beam(wrought,[x,1.128,0],[x,1.155,0],.133,.145,.005,steel);
    beam(oak,[x,.622,-.016],[s*.394,.942,-.016],.086,.085,.011,0xaf6532);
    beam(wrought,[s*.436,.89,-.017],[s*.395,.939,-.017],.098,.096,.007,0x47505c);
    pin(wrought,s*.419,.915,-.065,.015,edge,-1);
    beam(wrought,[x,.595,-.017],[x,.676,-.017],.135,.135,.007,0x414956);
    rod(wrought,[x,.634,-.092],[x,.634,.067],.019,.019,steel,8);
    pin(brass,x,.634,.068,.014,0xbe7e44);
  }
  beam(oak,[-.702,.211,-.029],[.702,.211,-.029],.098,.079,.011,0x884322);
  beam(oak,[-.792,.981,.044],[.792,.981,.044],.163,.146,.014,0xb66f30);
  beam(oak,[-.719,1.072,.039],[.719,1.072,.039],.029,.14,.006,0x9b5829);
  for(const s of cross) {
    const x=.664*s;
    beam(wrought,[x-.048,.983,.025],[x+.048,.983,.025],.206,.213,.011,dark);
    beam(wrought,[x-.031,.987,.125],[x+.031,.987,.125],.18,.019,.006,0x546170);
    for(const h of [.933,1.044]) {
      pin(brass,x,h,.136,.018,copper);
      pin(wrought,x,h,-.083,.018,edge,-1);
    }
    beam(wrought,[x,.167,-.023],[x,.253,-.023],.136,.147,.008,steel);
    pin(wrought,x,.21,-.098,.019,0x8d9199,-1);
  }

  // Each smith's tong is formed from two lengths of eased square stock.
  // Sections are X, Y, full width, thickness and temper colour in local space.
  function forged(b,sections,pose,hex,bevel=.244) {
    const g=new THREE.BufferGeometry(),p=[],uv=[],colors=[],idx=[];
    const shape=[[-1+bevel,1],[1-bevel,1],[1,1-bevel],[1,-1+bevel],
      [1-bevel,-1],[-1+bevel,-1],[-1,-1+bevel],[-1,1-bevel]];
    for(const [j,[x,y,w,d,tint=hex]] of sections.entries()) {
      const next=sections[Math.min(sections.length-1,j+1)],prev=sections[Math.max(0,j-1)];
      const forward=V(next[0]-prev[0],next[1]-prev[1],0).normalize();
      for(const [k,[h,z]] of shape.entries()) {
        const color=C(tint).multiplyScalar([1.14,1.04,.94,.72,.74,.8,.873,1.053][k]);
        if(b===iron){
          color.multiplyScalar(.865+.249*rand());
          if(k===0||k===2)color.lerp(C(0xb6c8ce),.106+.119*rand());
          if(y>.073&&y<.168)color.lerp(C(0x604540),.126+.107*rand());
        }
        const q=pose(x+.5*w*h*forward.y,y-.5*w*h*forward.x,d*.5*z);
        p.push(...q); uv.push(k/8,j/(sections.length-1));
        colors.push(color.r,color.g,color.b);
        if(j) {
          const a=8*j+k,bb=8*j+(k+1)%8;
          idx.push(a-8,bb-8,bb,a-8,bb,a);
        }
      }
    }
    const last=8*(sections.length-1);
    for(let i=1;i<7;i++)idx.push(0,i+1,i,last,last+i,last+i+1);
    g.setIndex(idx);
    for(const [key,data,n]of [['position',p,3],['uv',uv,2],['color',colors,3]])
      g.setAttribute(key,new THREE.Float32BufferAttribute(data,n));
    g.computeVertexNormals();add(b,g,hex);
  }
  const jaws=[
    // Flat stock, scroll, box, pick-up and round stock.
    [[.031,.036,.044],[.052,.077,.041],[.054,.121,.039],[.044,.15,.035],
      [.022,.167,.039],[.021,.179,.037],[.021,.216,.038],[.021,.224,.031]],
    [[.029,.032,.037],[.051,.063,.028],[.063,.101,.027],[.062,.137,.027],
      [.047,.164,.027],[.025,.181,.026],[.016,.198,.022],[.034,.22,.02],[.049,.223,.014]],
    [[.031,.037,.048],[.056,.071,.042],[.066,.112,.041],[.058,.145,.041],
      [.035,.166,.042],[.023,.185,.039],[.04,.204,.037],[.047,.229,.035],
      [.042,.248,.036],[.023,.265,.036],[.021,.278,.031]],
    [[.031,.033,.038],[.047,.064,.031],[.051,.107,.028],[.043,.145,.027],
      [.026,.178,.026],[.015,.224,.021],[.009,.269,.013],[.009,.276,.01]],
    [[.03,.033,.044],[.055,.076,.039],[.059,.111,.034],[.046,.147,.038],
      [.023,.17,.034],[.037,.186,.032],[.043,.21,.035],[.028,.231,.031],[.015,.243,.025]]
  ];
  const specs=[
    [-.493,.883,.597,.065,-.043,0x687886,0xc76233],
    [-.247,.87,.508,.079,.027,0x495969,0xc58b35],
    [0,.879,.711,.081,-.023,0x566473,0xb64a2f],
    [.25,.86,.536,.079,.056,0x60717c,0x347f79],
    [.49,.88,.654,.066,-.048,0x465968,0xd58b36]
  ];
  for(const [i,[cx,cy,len,span,tilt,alloy,code]] of specs.entries()) {
    const cz=.19;
    const at=(x,y,z)=>V(cx+cos(tilt)*x-sin(tilt)*y,cy+sin(tilt)*x+cos(tilt)*y,cz+z);
    const x=at(0,.14,0).x,y=cy+[.137,.146,.138,.145,.137][i];
    beam(wrought,[x,.926,.119],[x,1.047,.119],.083,.021,.009,dark);
    pin(wrought,x,.944,.131,.011,edge);
    rod(wrought,[x,y,.119],[x,y,.145],.028,.023,steel,9);
    const hook=new THREE.CatmullRomCurve3([V(x,y,.129),V(x,y,.219),
      V(x,y+.009,.244),V(x,y+.035,.249)]);
    add(wrought,new THREE.TubeGeometry(hook,7,.014,7,false),0x65717c);
    pin(brass,x,y+.034,.25,.018,0xb67a3f);
    for(const s of cross) {
      const pose=(u,t,z)=>at(u,t,z+s*.017);
      const butt=span*(.93+rand()*.131);
      const index=jaw=>jaw.map(([q,t,w],j)=>[-s*q,t,w,.031,j>=jaw.length-2?edge:j===0?steel:alloy]);
      const arm=[
        [s*butt,-len,.018,.018,0x858d8c],
        [s*butt,-len+.008,.029,.029,steel],
        [s*(butt-.003),-len+.043,.028,.028,alloy],
        [s*(span-.01),-len+.13,.024,.024,alloy],
        [s*(span-.012),-len+.202,.023,.023,alloy],
        [s*(span-.014),-.187,.022,.022,alloy],
        [s*.044,-.094,.026,.025,alloy],
        [s*.033,-.049,.032,.028,steel],
        [0,0,.051,.031,steel],
        ...index(jaws[i])
      ];
      forged(iron,arm,pose,steel);
      const point=d=>{
        for(let j=1;j<arm.length;j++){
          const [u0,y0]=arm[j-1],[u1,y1]=arm[j];
          if(-len+d<=y1)return [u0+(u1-u0)*(-len+d-y0)/(y1-y0),-len+d];
        }
        return [0,0];
      };
      function collar(b,d,h,w,hex) {
        const a=point(d),t=point(d+h),v=Math.min(.0025,h*.25);
        forged(b,[[...a,w*.89,w*.89],[...point(d+v),w,w],[...point(d+h-v),w,w],[...t,w*.89,w*.89]],pose,hex,.445);
      }
      if(i===0||i===2||i===4){
        const leather=i===2?0x803b23:i===0?0x994e2b:0x733d26;
        const grip=Array.from({length:10},(_,j)=>[...point(.028+.016*j),.035,.035,leather]);
        forged(wrap,grip,pose,leather,.476);
        const winding=[];
        for(let j=0;j<=72;j++) {
          const f=j/72,a=f*14*PI,[x,y]=point(.034+.121*f);
          winding.push(pose(x+.018*sin(a),y,.018*cos(a)));
        }
        add(wrap,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(winding),70,.0024,4,false),
          i===2?0xb1582d:0xb46d3d);
        collar(brass,.017,.015,.037,0xaa6a37);
        collar(wrought,.157,.019,.037,steel);
      } else {
        collar(wrought,.018,.021,.033,edge);
      }
      collar(dye,.185,.034,.029,code);
      collar(bright,.218,.008,.028,0xa8a9a0);
    }
    rod(iron,at(0,0,-.034),at(0,0,.034),.046,.046,dark,14);
    rod(bright,at(0,0,.032),at(0,0,.04),.044,.039,edge,14);
    rod(wrought,at(0,0,.04),at(0,0,.043),.033,.033,0x454954,12);
    rod(brass,at(0,0,.042),at(0,0,.052),.024,.02,copper,8);
    pin(brass,cx,cy,cz+.05,.017,0xe2a259);
    pin(wrought,cx,cy,cz-.035,.019,steel,-1);
  }
  for(const {mat,geos} of groups) {
    const g=mergeGeometries(geos,false);
    const item=new THREE.Mesh(g,mat);
    item.name=mat.name;
    rack.add(item);
    for(const part of geos)part.dispose();
  }
  return rack;
}

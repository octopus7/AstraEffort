import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Two brass sample leaves swing aside to reveal the longer drops behind them.
export const view=[.426,.262,1];
export function setState(root,active){
  for(const [name,s] of [['West sample leaf',-1],['East sample leaf',1]]){
    const leaf=root.getObjectByName(name);
    if(leaf)leaf.rotation.y=s*(active?1.14:.068)
  }
}
export function createProp(){
  const root=new THREE.Group(), V=THREE.Vector3, pi=Math.PI;
  function finish(src,name){
    // Bake the small hardware and trim into one triangle mesh per finish.
    src.updateMatrixWorld(true);
    const buckets=new Map(), prop=new THREE.Group();
    prop.name=name;
    src.traverse(o=>{
      if(!o.isMesh)return;
      let geo=o.geometry;
      if(geo.index) geo=geo.toNonIndexed();
      geo.applyMatrix4(o.matrixWorld);
      if(!buckets.has(o.material))buckets.set(o.material,[]);
      buckets.get(o.material).push(geo);
    });
    for(const [m,gs] of buckets){
      const mesh=new THREE.Mesh(mergeGeometries(gs),m);
      mesh.name=m.name;
      prop.add(mesh);
    }
    return prop;
  }
  function mat(name,color,roughness=.66,metalness=0){
    const m=new THREE.MeshStandardMaterial({color,roughness,metalness});m.name=name;return m;
  }
  function place(obj,p,x,y,z,rx=0,ry=0,rz=0){
    obj.position.set(x,y,z);obj.rotation.set(rx,ry,rz,'YXZ');p.add(obj);return obj;
  }
  const group=(p,...pose)=>place(new THREE.Group(),p,...pose);
  const add=(p,g,m,...pose)=>place(new THREE.Mesh(g,m),p,...pose);
  function box(p,m,w,h,d,x,y,z,r=0,...rot){
    const g=r?new RoundedBoxGeometry(w,h,d,1,Math.min(w*.48,h*.48,d*.48,r)):new THREE.BoxGeometry(w,h,d);
    return add(p,g,m,x,y,z,...rot);
  }
  function cyl(p,m,top,bottom,h,x,y,z,n=16,...rot){
    return add(p,new THREE.CylinderGeometry(top,bottom,h,n),m,x,y,z,...rot);
  }
  function dot(p,m,x,y,z,rx,ry=rx,rz=rx,n=10){
    const s=add(p,new THREE.SphereGeometry(1,n,6),m,x,y,z);
    s.scale.set(rx,ry,rz);return s;
  }
  function rod(p,m,a,b,r,R=r,n=10){
    const A=new V(...a), B=new V(...b),mid=A.clone().lerp(B,.5);
    const o=cyl(p,m,R,r,A.distanceTo(B),...mid.toArray(),n);
    o.quaternion.setFromUnitVectors(new V(0,1,0),B.sub(A).normalize());
    return o;
  }
  function turn(p,m,profile,x,y,z,n=20,...rot){
    const geo=new THREE.LatheGeometry(profile.map(([r,h])=>new THREE.Vector2(r,h)),n);
    return add(p,geo,m,x,y,z,...rot);
  }
  function sweep(p,m,pts,r,n=12,sides=7){
    const path=new THREE.CatmullRomCurve3(pts.map(pt=>new V(...pt)));
    return add(p,new THREE.TubeGeometry(path,n,r,sides,false),m,0,0,0);
  }

  const wood=mat('Fumed oak feet',0x69402a,.63), oak=mat('Honeyed oak',0xa95b2e,.53),
    cut=mat('Polished carved edges',0xcf8144,.47), teal=mat('Bottle green enamel',0x235b55,.46,.2),
    dark=mat('Burnished bronze pivots',0x69422d,.46,.57), brass=mat('Turned brass',0xe1a555,.34,.68),
    gold=mat('Polished brass rims',0xf6c979,.28,.72), end=mat('Stained leather straps',0x794027,.68);
  const colors=[
    ['#ab3930','#492b2b','#f0aa63','#f1d18f'],
    ['#136967','#184a4d','#e6c17d','#c47f47'],
    ['#c98224','#935025','#faf0c0','#853a31'],
    ['#2c4662','#1a3047','#a1bec1','#f6d997'],
    ['#f2d6a4','#914830','#a53132','#396059'],
    ['#47768b','#223e51','#f6dfb3','#b1b899'],
    ['#983957','#6b253f','#ffcd8a','#e59174'],
    ['#327766','#194c4a','#e5c172','#f3db96']
  ];
  const fabrics=['Madder tartan','Peacock damask','Marigold stripe','Indigo sprigs',
    'Rose chintz','Blue ticking','Mulberry brocade','Moss tartan']
    .map((name,i)=>{const m=mat(name,colors[i][0],.91);m.side=THREE.DoubleSide;return m});
  // One atlas of printed and woven period textile patterns. All colors are yarn colors.
  if(typeof document!=='undefined'){
    const canvas=document.createElement('canvas');canvas.width=canvas.height=2048;
    const g=canvas.getContext('2d');
    function rect(x,y,w,h,c,a=1){g.globalAlpha=a;g.fillStyle=c;g.fillRect(x,y,w,h);g.globalAlpha=1}
    function leaf(x,y,angle,w,h,color){
      g.save();g.translate(x,y);g.rotate(angle);
      g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-w,-h*.22,-w*.57,-h*.72,0,-h);
      g.bezierCurveTo(w*.57,-h*.72,w,-h*.22,0,0);g.fillStyle=color;g.fill();g.restore()
    }
    function stamp(x,y,s,c,d,mirror,mode){
      g.save();g.translate(x,y);g.scale(mirror?-s:s,s);
      if(mode===1){
        g.strokeStyle=c;g.lineWidth=4;g.beginPath();
        g.moveTo(0,37);g.bezierCurveTo(-13,2,34,-9,5,-46);g.stroke();
        leaf(2,20,-.77,12,47,c);leaf(9,10,.87,14,42,c);leaf(10,-10,-.77,9,26,d);
        leaf(0,38,-1,11,30,d);leaf(0,38,1,11,30,d);
        for(let i=-2;i<=2;i++)leaf(7,-31,i*.53,10,26-Math.abs(i)*3,c)
      }else if(mode===2){
        for(let j=0;j<8;j++)leaf(0,0,j*Math.PI/4,7,j%2?19:31,c);
        g.fillStyle=d;g.beginPath();g.arc(0,0,7,0,7);g.fill()
      }else{
        for(let j=0;j<5;j++){
          const a=j*1.25664+.4;
          leaf(0,0,a,19,36,c);
          leaf(Math.sin(a)*6,-Math.cos(a)*6,a,5,16,d)
        }
        g.fillStyle=d;g.beginPath();g.arc(0,0,9,0,7);g.fill();
        leaf(-22,17,-1.97,13,38,d);leaf(14,-21,.8,12,41,d)
      }
      g.restore()
    }
    for(let k=0;k<8;k++){
      const [ground,low,hi,accent]=colors[k];
      g.save();g.translate(k%4*512,k<4?0:1024);g.beginPath();g.rect(0,0,512,1024);g.clip();
      rect(0,0,512,1024,ground);
      if(k===0||k===7){
        for(let i=0;i<2;i++){
          g.save();if(i===1)g.transform(0,1,1,0,0,0);
          for(let x=24;x<=1024;x+=162){
            rect(x,0,67,1024,low,.67);rect(x+21,0,23,1024,ground,.35);
            rect(x+8,0,4,1024,accent,.76);rect(x+54,0,4,1024,accent,.76);
            rect(x+99,0,11,1024,hi,.87);rect(x+117,0,4,1024,hi,.76)
          }
          g.restore()
        }
      }else if(k===2||k===5){
        for(let x=5;x<512;x+=84){
          rect(x,0,24,1024,low,.66);rect(x+6,0,11,1024,accent,.84);
          rect(x+31,0,6,1024,hi);rect(x+47,0,3,1024,hi);rect(x+59,0,11,1024,hi,.85)
        }
        if(k===2)for(let j=0;j<8;j++){
          for(let x=0;x<3;x++)stamp(x*168+102,50+j*127,.71,hi,low,false,2)
        }
      }else{
        const step=k===3?102:151;
        if(k===6||k===1)for(let i=0;i<12;i++)for(let j=0;j<5;j++){
          g.strokeStyle=low;g.lineWidth=4;
          g.beginPath();g.moveTo(54+j*151,i*151-84);g.lineTo(129+j*151,i*151-9);g.lineTo(54+j*151,i*151+66);g.lineTo(-21+j*151,i*151-9);g.closePath();g.stroke()
        }
        for(let i=0;i<15;i++)for(let j=-1;j<5;j++){
          stamp(56+step*j+i%2*step/2,65+i*step*.72,k===3?.7:.91,hi,accent,(i+j)%2,k===4?0:k===3?2:1)
        }
      }
      for(const x of [0,495]){
        rect(x,0,17,1024,low,.9);rect(x+5,0,5,1024,hi,.78)
      }
      for(const y of [0,948]){
        rect(0,y,512,76,low,.89);rect(0,y+4,512,5,hi);rect(0,y+12,512,4,accent);
        rect(0,y+61,512,8,hi,.9);
        for(let j=0;j<15;j++)stamp(16+j*35,y+38,.36,hi,accent,false,2)
      }
      for(let x=0;x<512;x+=4)rect(x,0,1,1024,'#221c1a',.15);
      for(let y=0;y<1024;y+=4)rect(0,y,512,1,'#fff2d7',.16);
      g.restore()
    }
    const atlas=new THREE.CanvasTexture(canvas);atlas.colorSpace=THREE.SRGBColorSpace;atlas.anisotropy=4;
    for(const m of fabrics){m.map=atlas;m.color.set(0xffffff)}
  }
  // The cloth falls from two brass clips. Ripples deepen toward the free edge.
  function swatch(p,k,x,y,z,w,h,shift){
    const a=group(p,x,y,z),nx=28,ny=h>.7?16:10;
    const pos=[],uv=[],index=[],g=new THREE.BufferGeometry();
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
      const u=i/nx,v=j/ny,q=pi*(u-.5),phase=shift+u*pi*6;
      const sway=Math.sin(phase+v*.73)*.013+Math.sin(phase*1.62+.7)*.006;
      const edge=j===ny?(i%2?.006:-.002):0;
      const sag=.011*Math.cos(2*q)**2+.005*Math.sin(3*q+v*5+shift);
      pos.push((u-.5)*w+v*v*.009*Math.sin(shift+u*3),-h*v-sag-edge,
        (.33+v)*sway+.012*Math.sin(v*pi)*Math.cos(shift)+v*.014);
      uv.push((k%4+.005+.99*u)/4,1-(Math.floor(k/4)+.003+.994*v)/2);
      if(i<nx&&j<ny){
        const a=j*(nx+1)+i,b=a+nx+1;
        index.push(a,b,b+1,a,b+1,a+1)
      }
    }
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(index);g.computeVertexNormals();
    add(a,g,fabrics[k],0,0,0);
    for(const s of [-1,1]){
      const xx=w*.255*s;
      add(a,new THREE.TorusGeometry(.026,.0046,5,12),brass,xx,.032,0,0,pi/2);
      box(a,end,.037,.061,.018,xx,-.012,0);
      box(a,brass,.042,.036,.023,xx,-.013,0,.005);
      cyl(a,gold,.008,.008,.005,xx,-.014,.0125,8,pi*.5)
    }
  }

  // Trestle feet with shaped aprons and a wedged low stretcher.
  const postX=.689,axis=.612;
  for(const s of [-1,1]){
    const post=group(root,s*postX,0,0);
    for(const z of [-.235,.235]){
      box(post,wood,.117,.061,.135,0,.0305,z,.018);
      box(post,brass,.122,.017,.134,0,.048,z,.006)
    }
    const foot=new THREE.Shape();
    foot.moveTo(-.327,.062);foot.lineTo(.327,.062);foot.lineTo(.327,.096);
    foot.bezierCurveTo(.309,.141,.211,.095,.142,.162);
    foot.quadraticCurveTo(.081,.221,0,.222);
    foot.quadraticCurveTo(-.081,.221,-.142,.162);
    foot.bezierCurveTo(-.211,.095,-.309,.141,-.327,.096);foot.closePath();
    add(post,new THREE.ExtrudeGeometry(foot,{depth:.107,bevelSize:.008,bevelThickness:.008,bevelSegments:2,curveSegments:6}),oak,-.0535,0,0,0,pi/2);
    box(post,cut,.131,.021,.649,0,.067,0,.007);
    box(post,wood,.127,.21,.139,0,.218,0,.013);
    box(post,cut,.139,.034,.151,0,.302,0,.008);
    turn(post,oak,[[.063,.311],[.065,.343],[.041,.387],[.049,.413],[.041,.435],
      [.04,.726],[.047,.754],[.049,.855],[.039,.896],[.036,1.359],[.046,1.385],
      [.042,1.419],[.058,1.483],[.052,1.591],[.062,1.622],[.062,1.654]],0,0,0,16);
    for(const [r,y] of [[.068,.338],[.047,.441],[.052,.751],[.052,.867],[.049,1.393],[.064,1.616]]){
      cyl(post,brass,r,r,.021,0,y,0,16)
    }
    for(const y of [.812,1.539]){
      cyl(post,teal,.056,.056,.087,0,y,0,16)
    }
    turn(post,wood,[[.061,1.634],[.07,1.652],[.054,1.67],[.041,1.674],[.049,1.706],[.038,1.718],[0,1.718]],0,0,0,16);
    dot(post,brass,0,1.728,0,.047,.065,.047,14);
    cyl(post,gold,.049,.049,.012,0,1.734,0,16);
    const socket=group(post,-s*.077,0,.098);
    for(const y of [.868,1.517]){
      rod(post,teal,[-s*.019,y,.024],[-s*.08,y,.102],.029,.025,12);
      cyl(socket,brass,.038,.038,.041,0,y,0,16);
      cyl(socket,dark,.031,.031,.017,0,y-.025,0,14)
    }
    cyl(socket,dark,.015,.015,.849,0,1.203,0,12);
    for(const y of [.778,1.628])dot(socket,gold,0,y,0,.023)
  }
  box(root,oak,1.559,.093,.084,0,.212,0,.009);
  box(root,cut,1.277,.022,.092,0,.237,0,.006);
  for(const x of [-.756,.756])box(root,teal,.026,.127,.036,x,.222,0,.004,.1);
  // Arched cresting rail over the fixed samples.
  const rail=new THREE.Shape();
  rail.moveTo(-.681,1.585);rail.lineTo(.681,1.585);rail.lineTo(.681,1.677);
  rail.bezierCurveTo(.275,1.67,.206,1.779,0,1.779);
  rail.bezierCurveTo(-.206,1.779,-.275,1.67,-.681,1.677);rail.closePath();
  add(root,new THREE.ExtrudeGeometry(rail,{depth:.059,bevelSize:.008,bevelThickness:.008,bevelSegments:2,curveSegments:10}),oak,0,0,-.038);
  for(const d of [-1,1]){
    const top=group(root,0,0,d>0?.027:-.046,0,d>0?0:pi);
    const path=[[-.64,1.657,0],[-.42,1.669,0],[-.223,1.722,0],[0,1.763,0],[.223,1.722,0],[.42,1.669,0],[.64,1.657,0]];
    sweep(top,cut,path,.008,22,6);
    box(top,teal,1.245,.025,.014,0,1.614,0,.006);
    for(const s of [-1,1]){
      const trim=group(top,s*.09,1.666,0,0,0,-s*.12);
      box(trim,brass,.185,.014,.013,s*.073,.008,0,.006)
    }
    cyl(top,teal,.063,.063,.029,0,1.68,.006,20,pi/2);
    cyl(top,brass,.046,.046,.02,0,1.68,.017,12,pi/2);
    cyl(top,oak,.031,.031,.022,0,1.68,.021,10,pi/2);
    dot(top,gold,0,1.68,.037,.017,.018,.008,8)
  }
  rod(root,dark,[-.689,1.52,-.054],[.689,1.52,-.054],.018,.018,16);
  for(let i=0;i<3;i++)swatch(root,[5,4,1][i],(i-1)*.397,1.488,-.054,.379,1.135+.021*i,i*.65+1);
  const prop=finish(root,'Draper’s swing-out swatch stand');
  for(const s of [-1,1]){
    const leaf=new THREE.Group();
    for(let j=0;j<2;j++){
      const y=j===0?1.572:.817;
      cyl(leaf,teal,.031,.031,.062,0,y,0,16);
      rod(leaf,brass,[-s*.012,y,0],[-s*.59,y,0],.017,.014,14);
      cyl(leaf,dark,.032,.032,.012,0,y+.035,0,14);
      dot(leaf,gold,-s*.587,y,0,.018,.021,.021);
      for(let i=0;i<2;i++){
        const k=j*4+(s<0?i:3-i);
        const height=(j?.437:.571)+.035*Math.sin(k*2.4+.28);
        swatch(leaf,k,-s*(.173+.274*i),y-.032,0,.261,height,.72*k)
      }
    }
    rod(leaf,dark,[-s*.581,.813,-.01],[-s*.581,1.572,-.01],.009,.009,10);
    const model=finish(leaf,s<0?'West sample leaf':'East sample leaf');
    model.position.set(s*axis,0,.098);
    prop.add(model)
  }
  setState(prop,false);
  return prop;
}

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Factory wall. Pivot at the intersection of its two centre lines on y = 0.
// The 2 m arms end at (-2,0,0) and (sqrt(2),0,-sqrt(2)).
// Rotate the next bay +45 degrees about Y. 4 m high, .35 m body,
// .25 x .125 m bond, projecting coping and masonry trim. Street on +Z.
export const view = [-.24,.5,1];

export function createProp(){
  const wall=new THREE.Group();
  wall.name='Factory wall with a forty-five degree return';
  const batches=new Map();
  const tau=Math.PI*2, c=Math.SQRT1_2, tan=Math.tan(Math.PI/8);
  let state=3457;
  function roll(){
    state=(Math.imul(1664525,state)+1013904223)>>>0;
    return state/4294967296;
  }
  // A small seamless, low-contrast pitted surface across the fired clay.
  function fleckMap(){
    if(typeof document==='undefined')return null;
    const sheet=document.createElement('canvas');
    sheet.width=512; sheet.height=256;
    const ctx=sheet.getContext('2d');
    ctx.fillStyle='#f8f6f5';ctx.fillRect(0,0,512,256);
    const prev=state;state=532;
    for(let i=0;i<13300;i++){
      const x=roll()*512,y=roll()*256,r=.12+1.24*roll()**3;
      ctx.fillStyle=i%3===0?'rgba(255,255,255,.66)':'rgba(85,56,34,'+(.03+.18*roll())+')';
      ctx.fillRect(x,y,r*(.6+2*roll()),r);
    }
    for(let i=0;i<300;i++){
      const x=roll()*512,y=roll()*256;
      ctx.strokeStyle='rgba(95,65,35,'+(.018+roll()*.064)+')';
      ctx.lineWidth=.4+1.6*roll();
      ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+8,y+roll()*6-3,x+26*roll(),y+roll()*3-1.5);ctx.stroke();
    }
    state=prev;
    const tex=new THREE.CanvasTexture(sheet);
    tex.colorSpace=THREE.SRGBColorSpace;
    tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
    tex.anisotropy=4;
    return tex;
  }
  const pores=fleckMap();
  function mat(name,color,metalness=.01,roughness=.84) {
    return new THREE.MeshStandardMaterial({name,color,roughness,metalness,map:metalness<.1?pores:null});
  }
  const lime=mat('Recessed warm lime mortar','#c9b89e');
  const clay=mat('Fired red brick','#a7543c');
  const sienna=mat('Warm red brick','#b65d40');
  const rose=mat('Pale kiln flashes','#b36a4c');
  const ironRed=mat('Dark iron brick','#8e4233');
  const umber=mat('Burnt red brick','#9d4834');
  const glaze=mat('Vitrified brown headers','#673e37',.06,.54);
  const granite=mat('Dressed warm granite','#998f80');
  const stone=mat('Sanded granite edges','#b6a891');
  const buff=mat('Buff stone quoins','#cab393');
  const shadow=mat('Damp granite base','#776e64');
  const iron=mat('Blue black wrought iron','#34434a',.56,.54);
  const enamel=mat('Dark teal tie plates','#255052',.39,.43);
  const bronze=mat('Worn gunmetal nuts','#b88b56',.67,.37);
  function add(m,g){
    if (!batches.has(m)) batches.set(m,[]);
    batches.get(m).push(g.index?g.toNonIndexed():g);
  }
  // On each arm, u measures out from the elbow and w measures towards the street.
  function point(side,u,w){
    return side<0?[-u,w]:[c*(u+w),c*(w-u)];
  }
  function prism(m,outline,y0,y1,r=.004){
    const shape=new THREE.Shape(outline.map(([x,z])=>new THREE.Vector2(x,-z)));
    const g=new THREE.ExtrudeGeometry(shape,{depth:y1-y0-2*r,bevelEnabled:r>0,
      bevelSegments:1,bevelSize:r,bevelThickness:r});
    g.rotateX(-Math.PI/2).translate(0,y0+r,0);
    const p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;
    const du=roll(),dv=roll();
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      const top=Math.abs(n.getY(i))>.8;
      uv.setXY(i,du+(top?x:x-.52*z)*1.53,dv+(top?z:y)*3.06);
    }
    add(m,g);
  }
  function corner(m,width,y0,y1,face,b=.006){
    const w=face-b,d=width-b;
    prism(m,[point(-1,d,w),point(-1,-tan*w,w),point(1,d,w),
      point(1,d,-w),point(1,tan*w,-w),point(-1,d,-w)],y0,y1,b);
  }
  // Cut off the arrises in plan before rounding the top and bottom edges.
  function block(m,side,start,end,y0,y1,face,r=.004,ch=.005){
    const a=start+r,b=end-r,w=face-r;
    const plan=ch>0?[[a+ch,w],[b-ch,w],[b,w-ch],[b,ch-w],
      [b-ch,-w],[a+ch,-w],[a,ch-w],[a,w-ch]]:[[a,w],[b,w],[b,-w],[a,-w]];
    prism(m,plan.map(([u,v])=>point(side,u,v)),y0,y1,r);
  }
  // Continuous bedding, recessed from the two faces. Both cut ends remain square.
  corner(lime,1.999,.009,3.988,.164,0);
  const palette=[clay,clay,clay,clay,sienna,sienna,rose,umber,umber,ironRed];
  function course(y0,y1,halfWidth,pitch,depth,materials,cornerMat,offset=0,r=.004,ch=.005,gap=.01){
    corner(cornerMat,halfWidth-gap/2,y0,y1,depth+.014,r+.002);
    for(const side of [-1,1]){
      let u=halfWidth;
      while(u<1.9999){
        let next=Math.min(2,u+(u===halfWidth&&offset?offset:pitch));
        if(2-next<.081)next=2;
        const material=materials[Math.floor(roll()*materials.length)];
        const face=materials===palette?depth+roll()*.0016-.0016:depth;
        block(material,side,u+gap*.5,next-(next===2?0:gap*.5),y0,y1,face,r,ch);
        u=next;
      }
    }
  }
  // Plinth stones and the vitrified damp course.
  course(0,.074,.432,.525,.207,[shadow,granite],shadow,0,.007,.004);
  course(.081,.278,.378,.55,.198,[granite,granite,stone],stone,.245,.008,.005);
  course(.285,.366,.432,.78,.214,[stone,granite],stone,0,.009,.003);
  course(.378,.494,.375,.25,.182,[glaze,umber,glaze],granite,0,.005,0);
  for(let i=0;i<22;i++){
    const bottom=.50+i*.125;
    const long=Math.floor(i/2)%2===0;
    const width=long?.375:.25;
    if(i%2===0){
      corner(long?buff:stone,width-.005,bottom+.004,bottom+.245,.209,.009);
    }
    for(const side of [-1,1]){
      for(let u=width;u<1.999;){
        const isHeader=i%5===4;
        const run=isHeader?.125:(u===width && (i%2===0)!==long?.125:.25);
        const end=Math.min(2,u+run);
        let m=palette[Math.floor(roll()*palette.length)];
        if(isHeader && roll()>.60)m=umber;
        block(m,side,u+.0045,end-(end===2?0:.0045),bottom+.0048,bottom+.1202,
          .175-.0018*roll(),.0036,isHeader?0:.0045);
        u=end;
      }
    }
  }
  // Alternating corbels support a two-step stone coping.
  course(3.255,3.37,.375,.25,.191,[ironRed,umber],stone,.125,.005,.004);
  corner(buff,.307,3.379,3.618,.226,.011);
  for(const side of [-1,1]){
    for(let k=0;k<14;k++){
      const u=.3125+.125*k, end=Math.min(2,u+.125);
      block(k%2?glaze:sienna,side,u+.005,end-(end===2?0:.005),
        3.382,3.617,k%2?.178:.213,.005,.004);
    }
  }
  course(3.626,3.719,.375,.25,.212,[clay,umber,ironRed],stone,0,.006,.004);
  course(3.728,3.802,.438,.78,.225,[granite],granite,0,.007,.004);
  course(3.811,3.957,.378,.54,.246,[stone,stone,buff],buff,0,.013,.007);
  course(3.963,4,.378,.54,.197,[granite,stone],stone,0,.006,0);
  // Through-wall tie rods, cast star rosettes outside, square anchor shoes inside.
  for(const side of [-1,1]){
    const a=side<0?0:Math.PI/4;
    const tie=(m,g,w)=>{
      const [x,z]=point(side,1.122,w);
      add(m,g.rotateY(a).translate(x,2.624,z));
    };
    function hub(m,w,rad,len,n=16){
      tie(m,new THREE.CylinderGeometry(rad,rad,len,n).rotateX(Math.PI/2),w);
    }
    const star=new THREE.Shape();
    for(let i=0;i<12;i++){
      const t=tau*i/12,r=i%2?.078:.213;
      if(i)star.lineTo(r*Math.cos(t),r*Math.sin(t));
      else star.moveTo(r,0);
    }
    star.closePath();
    tie(enamel,new THREE.ExtrudeGeometry(star,{depth:.022,bevelEnabled:true,
      bevelSegments:1,bevelThickness:.006,bevelSize:.006}),.175);
    hub(iron,.199,.095,.034,24);
    hub(bronze,.217,.065,.022);
    hub(iron,.242,.047,.047,6);
    hub(bronze,.269,.023,.019,10);
    tie(iron,new THREE.BoxGeometry(.212,.212,.024).rotateZ(Math.PI/4),-.18);
    hub(enamel,-.199,.088,.043);
    hub(bronze,-.23,.053,.04,6);
    hub(iron,-.25,.026,.027,10);
  }
  for (const [material,pieces] of batches) {
    const mesh=new THREE.Mesh(mergeGeometries(pieces),material);
    mesh.name=material.name;
    wall.add(mesh);
  }
  return wall;
}

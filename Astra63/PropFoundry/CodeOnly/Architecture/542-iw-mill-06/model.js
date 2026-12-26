import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// One double-height mill bay. 4 m along X, 8 m high, .35 m deep, street +Z.
// Pivot is centered on the bottom bed joint. Ends abut at X = +/-2 m.
// The 3.2 x 6.4 m light sets out as two by three 1.6 m bays and a fanlight.
export const view=[.455,.125,1];
const pi=Math.PI;
const spring=5.55, sill=.75, radius=1.6;

function finish(glass=false){
  const canvas=document.createElement('canvas');
  const w=canvas.width=glass?512:768,h=canvas.height=glass?512:1536;
  const c=canvas.getContext('2d');
  let state=glass?944:74551;
  const rng=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  if(glass){
    const g=c.createLinearGradient(0,0,80,h);
    [[0,'#719699'],[.14,'#c2dcd9'],[.43,'#b1d5dc'],[.81,'#97b6bd'],[1,'#658689']]
      .forEach(([t,color])=>g.addColorStop(t,color));
    c.fillStyle=g;c.fillRect(0,0,w,h);
    for(const x of [-118,115,151,492]){
      c.fillStyle='rgba(248,248,222,.065)';
      c.beginPath();c.moveTo(x+260,0);c.lineTo(x+310,0);
      c.lineTo(x-70,h);c.lineTo(x-116,h);c.closePath();c.fill();
    }
    for(let i=0;i<180;i++){
      const x=rng()*w,y=rng()*.38*h,len=h*(.1+rng()*.52);
      const streak=c.createLinearGradient(x,y,x,y+len);
      streak.addColorStop(0,'rgba(77,99,86,.09)');streak.addColorStop(1,'rgba(174,170,134,0)');
      c.fillStyle=streak;c.fillRect(x,y,rng()*7,len);
    }
    for(let i=0;i<24;i++){
      c.strokeStyle='rgba(55,65,50,.075)';c.strokeRect(i,i,w-2*i,h-2*i);
    }
  }else{
    c.fillStyle='#f7f3ed';c.fillRect(0,0,w,h);
    for(let i=0;i<4000;i++){
      c.fillStyle=i%3?'rgba(103,70,48,.045)':'rgba(255,251,232,.26)';
      c.beginPath();c.ellipse(rng()*w,rng()*h,2+22*rng(),1+11*rng(),rng()*.3,0,2*pi);c.fill();
    }
    // Wash marks below the bed courses and jambs.
    for(let i=0;i<430;i++) {
      const x=rng()*w, y=[.22,2.43,7.4][i%3]*192;
      const length=10+rng()*100;
      const wash=c.createLinearGradient(x,y,x,y+length);
      wash.addColorStop(0,'rgba(66,59,49,.15)');wash.addColorStop(1,'rgba(156,122,84,0)');
      c.fillStyle=wash;c.fillRect(x,y,rng()*13,length);
    }
  }
  for(let i=0;i<w*h/15;i++){
    c.fillStyle=i%3?'rgba(80,62,47,.19)':'rgba(255,255,235,.34)';
    c.fillRect(rng()*w,rng()*h,rng()*2,rng()*1.7);
  }
  const map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
  return map;
}

export function createProp(){
  const root=new THREE.Group();root.name='Double height arched mill window wall';
  const mat=(name,color,metalness,roughness,extra={})=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,...extra});
  const mortar=mat('Warm lime mortar',0xc8b99f,0,.91);
  const stone=mat('Hand struck brick and dressed stone',0xffffff,0,.82,{map:finish(),vertexColors:true});
  const green=mat('Dark teal cast iron',0x255052,.46,.35);
  const bead=mat('Glazing putty and weathered beads',0x568080,.33,.49);
  const inset=mat('Deep green rebates',0x193839,.46,.52);
  const bronze=mat('Bronze window catches',0xbc8043,.72,.37);
  const gold=mat('Brass wear edges',0xe2b567,.74,.28);
  const glass=mat('Wavy sea green cylinder glass',0xffffff,.22,.25,{
    side:THREE.DoubleSide,map:finish(true),vertexColors:true,transparent:true,opacity:.83,depthWrite:false
  });
  // Fuse everything with the same finish, leaving individual pane tints
  // and the direction of the cut stone encoded in vertex colors.
  const bins=new Map();
  function piece(geo,finish,x=0,y=0,z=0,rot=0){
    if(!bins.has(finish))bins.set(finish,[]);
    geo.rotateZ(rot);geo.translate(x,y,z);
    bins.get(finish).push(geo.index?geo.toNonIndexed():geo);
  }
  function block(m,x,y,z,w,h,d,r=0,angle=0){
    piece(r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),m,x,y,z,angle);
  }
  function bolt(m,x,y,z,r,d,n=12){
    piece(new THREE.CylinderGeometry(r,r,d,n).rotateX(pi/2),m,x,y,z);
  }
  function soup(){
    return {p:[],uv:[],colors:[],tri(a,b,c,color){
      for(const point of [a,b,c]){
        this.p.push(...point.slice(0,3));this.uv.push(...point.slice(3,5));
        if(color)this.colors.push(color.r,color.g,color.b);
      }
    },emit(m){
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));
      g.setAttribute('uv',new THREE.Float32BufferAttribute(this.uv,2));
      if(this.colors.length)g.setAttribute('color',new THREE.Float32BufferAttribute(this.colors,3));
      g.computeVertexNormals();piece(g,m);
    }};
  }

  const bay=new THREE.Shape();bay.moveTo(-2,0);bay.lineTo(2,0);bay.lineTo(2,8);
  bay.lineTo(-2,8);bay.closePath();
  const hole=new THREE.Path();
  hole.moveTo(-radius,sill);hole.lineTo(radius,sill);hole.lineTo(radius,spring);
  hole.absarc(0,spring,radius,0,pi,false);hole.closePath();
  bay.holes.push(hole);
  piece(new THREE.ExtrudeGeometry(bay,{depth:.274,bevelEnabled:false,curveSegments:32}),mortar,0,0,-.137);

  const masonry=soup();
  let seed=67855;
  const rand=()=>((seed=(Math.imul(seed,22695477)+1)>>>0)/4294967296);
  const brick=0xa7543c,granite=0x998f80;
  // Each face has its own tiny sloped arris leading down to the mortar.
  // The narrow bed joint continues right to each repeat boundary.
  function tile(points,col=brick,z=.15,bevel=.005,light=1){
    if(points.length<3)return;
    let a=0,cx=0,cy=0;
    for(let i=0;i<points.length;i++){
      const [x,y]=points[i],[u,v]=points[(i+1)%points.length];
      a+=x*v-u*y;cx+=x;cy+=y;
    }
    if(Math.abs(a)<.00042)return;
    cx/=points.length;cy/=points.length;
    if(a<0)points.reverse();
    const color=new THREE.Color(col).multiplyScalar((.85+.31*rand())*light);
    color.g*=.92+rand()*.16;color.b*=.91+rand()*.19;
    const vtx=(x,y,d)=>[x,y,d,(x+2)/4,y/8];
    for(const s of [1,-1]){
      const out=points.map(([x,y])=>vtx(x,y,.136*s));
      const inn=points.map(([x,y])=>{
        const dx=cx-x,dy=cy-y,f=Math.min(.21,bevel/Math.max(.001,Math.hypot(dx,dy)));
        return vtx(x+dx*f,y+dy*f,z*s);
      });
      if(s<0){out.reverse();inn.reverse();}
      for(let i=1;i<inn.length-1;i++)masonry.tri(inn[0],inn[i],inn[i+1],color);
      for(let i=0;i<inn.length;i++){
        const j=(i+1)%inn.length;
        const tint=color.clone().multiplyScalar(.91);
        masonry.tri(out[i],out[j],inn[i],tint);masonry.tri(inn[i],out[j],inn[j],tint);
      }
    }
  }
  function rect(x0,y0,x1,y1,...args){
    tile([[x0,y0],[x1,y0],[x1,y1],[x0,y1]],...args);
  }
  // Clip each brick against the tangent to the backing arch. The final
  // soldier course covers the slight underlap of the cut ends.
  function course(j){
    const y0=j*.125+.004,y1=y0+.117;
    const arch=y1>spring&&y0<spring+1.73;
    const cut=y=>Math.sqrt(Math.max(0,1.73**2-Math.max(0,y-spring)**2));
    const r0=arch?cut(y0):y0>=sill&&y1<=spring?1.6:0;
    const r1=arch?cut(y1):r0;
    for(let i=0;i<17;i++){
      let x0=-2+i*.25-(j%2)*.125,x1=x0+.25;
      if(x1<=-2||x0>=2)continue;
      x0=Math.max(-2,x0)+.004;x1=Math.min(2,x1)-.004;
      const side=(x1+x0)>0?1:-1;
      const d=p=>side*p[0]-(r0+(p[1]-y0)*(r1-r0)/(y1-y0));
      const points=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]],trim=[];
      if(r0>0){
        for(let k=0;k<4;k++){
          const a=points[k],b=points[(k+1)%4],da=d(a),db=d(b);
          if(da>=0)trim.push(a);
          if((da>=0)!==(db>=0)){
            const t=da/(da-db);trim.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]);
          }
        }
      }
      tile(r0>0?trim:points,brick,.149+rand()*.004,.007,.93+rand()*.11);
    }
  }
  for(let i=2;i<61;i++)if(i!==5&&i!==6&&i!==43&&i!==44)course(i);
  // Ashlar foundation, continuous sill, recessed spandrel and masonry crown.
  for(let j=0;j<8;j++){
    rect(-2+j*.5+.005,.004,-1.505+j*.5,.244,granite,.169,.011,1.12);
    rect(-2+j*.5+.004,7.878,-1.504+j*.5,7.996,granite,.175,.009,1.13);
  }
  for(let i=0;i<32;i++)rect(-2+i*.125+.004,7.629,-1.879+i*.125,7.871,
    i%4===0?0x924530:brick,.158,.005);
  for(let i=0;i<5;i++)rect(-2+i*.8+.004,.629,-1.204+i*.8,.749,granite,.175,.009,1.25);
  for(const s of [-1,1]){
    const l=s===1?1.601:-1.996,r=s===1?1.996:-1.601;
    rect(l,.754,r,.87,granite,.161,.008,1.11);
    rect(l,5.379,r,5.556,granite,.172,.008,1.24);
    rect(l,5.56,r,5.62,0x8e5139,.151,.006);
  }
  const polar=(r,a)=>[Math.cos(a)*r,spring+r*Math.sin(a)];
  // A separate arch bed covers the running bond under the tapered bricks.
  const bed=soup();
  for(let j=0;j<72;j++){
    for(const side of [-1,1]){
      const pt=(i,r)=>[...polar(r,pi*(j+i)/72),side*.154,(j+i)/72,(r-1.6)/.301];
      const a=side>0?0:1,b=1-a;
      bed.tri(pt(a,1.6),pt(a,1.901),pt(b,1.901));bed.tri(pt(a,1.6),pt(b,1.901),pt(b,1.6));
    }
  }
  bed.emit(mortar);
  for(let i=0;i<37;i++){
    const key=i===18;
    const a=pi*i/37+.0028,b=pi*(i+1)/37-.0028;
    const outer=key?1.946:1.838,inner=key?1.571:1.598;
    tile([polar(inner,a),polar(outer,a-(key?.029:0)),
      polar(outer,b+(key?.029:0)),polar(inner,b)],key?granite:0x99442d,
      key?.175:.17,key?.011:.004,key?1.43:1.04);
    if(!key)tile([polar(1.845,a),polar(1.903,a),polar(1.903,b),polar(1.845,b)],
      0x89402d,.165,.003,1.12);
  }
  masonry.emit(stone);
  // Granite return into the reveals, including the exposed underside of the sill.
  block(inset,0,.75,0,3.2,.017,.322,.006);
  block(green,0,.791,0,3.197,.089,.199,.01);
  block(bead,0,.804,0,3.17,.027,.209,.005);

  // Moulding sections following an exact semi-circle, with the softer
  // arrises built into the section rather than separate decorative strips.
  function arch(m,r,w,depth,z,segments=56){
    const g=soup(),t=Math.min(w*.2,.008),a=r-w/2,b=r+w/2,d=depth/2;
    const profile=[[a+t,-d],[b-t,-d],[b,-d+t],[b,d-t],[b-t,d],[a+t,d],[a,d-t],[a,-d+t]];
    const pt=(i,k)=>{
      const [rad,h]=profile[k%profile.length];
      return [...polar(rad,pi*i/segments),h+z,i/segments,k/profile.length];
    };
    for(let j=0;j<segments;j++)for(let k=0;k<profile.length;k++){
      g.tri(pt(j,k),pt(j+1,k),pt(j,k+1));g.tri(pt(j,k+1),pt(j+1,k),pt(j+1,k+1));
    }
    g.emit(m);
  }
  arch(green,1.557,.111,.182,0);
  arch(bead,1.513,.031,.192,0);
  arch(green,.853,.05,.082,0,40);
  arch(green,.271,.056,.086,0,24);
  for(const s of [-1,1]){
    block(green,s*1.551,3.167,0,.106,4.855,.182,.009);
    block(bead,s*1.507,3.174,0,.027,4.844,.192,.005);
  }
  block(green,0,3.17,0,.10,4.85,.153,.008);
  for(let i=0;i<3;i++){
    const y=sill+1.6*(i+1);
    block(green,0,y,0,3.088,.097,.159,.008);
    block(inset,0,y-.035,0,3.088,.022,.169,.005);
    block(bead,0,y+.035,0,3.088,.018,.168,.004);
  }
  const xs=[-1.51,-1.02,-.528,0,.528,1.02,1.51];
  const ys=[.807,1.32,1.835,2.35,2.888,3.415,3.95,4.485,5.015,5.55];
  for(let i=1;i<6;i++)if(i!==3)block(green,xs[i],3.17,0,.043,4.80,.079,.005);
  for(let i=1;i<9;i++)if(i%3)block(green,0,ys[i],0,3.048,.04,.071,.004);

  const glazing=soup();
  for(let i=0;i<6;i++)for(let j=0;j<9;j++){
    const tone=new THREE.Color(0xb8d2ce).multiplyScalar(.55+rand()*.46+.03*j);
    tone.r*=.8+rand()*.32;tone.b*=.84+rand()*.26;
    const flip=rand()>.73;
    const p=(u,v)=>[xs[i+u],ys[j+v],0,flip?1-u:u,v];
    glazing.tri(p(0,0),p(1,0),p(1,1),tone);glazing.tri(p(0,0),p(1,1),p(0,1),tone);
  }
  for(let i=0;i<12;i++){
    const a=pi*i/12;
    if(i){
      const r0=i%2?.853:.271,r1=1.522,len=r1-r0,rm=(r1+r0)/2;
      block(green,rm*Math.cos(a),spring+rm*Math.sin(a),0,len,.043,.071,.005,a);
    }
    const tone=new THREE.Color(0xbad5d6).multiplyScalar(.77+rand()*.32);
    for(let k=0;k<5;k++){
      const pt=(u,r)=>[...polar(r,a+(k+u)*pi/60),0,(k+u)/5,r/1.54];
      glazing.tri(pt(0,0),pt(0,1.54),pt(1,1.54),tone);
    }
  }
  glazing.emit(glass);
  for(const side of [-1,1]){
    const z=side*.093;
    bolt(green,0,spring,z,.141,.036,40);bolt(bronze,0,spring,z*1.21,.097,.026,32);
    bolt(green,0,spring,z*1.39,.071,.014,32);bolt(gold,0,spring,z*1.5,.027,.02,8);
    for(const x of [-1.55,0,1.55])for(const y of [.91,2.35,3.95,5.55]){
      if(!x&&y===5.55)continue;
      bolt(bronze,x,y,side*.099,.021,.019,10);
    }
  }
  // Two operable-looking top-hung sections with rolled sash lips,
  // barrel hinges and a recessed pull catch on the room side.
  for(const s of [-1,1]){
    const cx=.773*s;
    for(const y of [2.422,3.878]){
      block(green,cx,y,0,1.443,.057,.109,.007);
      block(bead,cx,y,0,1.444,.019,.115,.004);
    }
    for(const dx of [-.685,.685])block(green,cx+dx,3.15,0,.055,1.455,.105,.006);
    for(const dx of [-.46,.46]){
      block(green,cx+dx,3.914,.07,.152,.117,.035,.011);
      piece(new THREE.CylinderGeometry(.032,.032,.195,14).rotateZ(pi/2),bronze,cx+dx,3.915,.102);
      piece(new THREE.CylinderGeometry(.035,.035,.068,14).rotateZ(pi/2),gold,cx+dx,3.915,.102);
    }
    block(bronze,cx,2.392,-.082,.169,.112,.04,.009);
    bolt(gold,cx,2.426,-.115,.037,.05,18);
    block(bronze,cx+.042,2.453,-.144,.144,.036,.036,.009,.5);
  }
  for(const [m,parts] of bins){
    const obj=new THREE.Mesh(mergeGeometries(parts,false),m);
    obj.name=m.name;root.add(obj);
  }
  return root;
}

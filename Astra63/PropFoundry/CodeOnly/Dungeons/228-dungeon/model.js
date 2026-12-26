import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// 철창문 석벽. A 4 m bay on the X axis, floor at Y = 0 and wall faces at Z = ±0.25.
export const view = [.324,.156,1];
const pi=Math.PI;
const rect=(x,y,r,t)=>[[x,y],[r,y],[r,t],[x,t]];
const lerp=([x,y],[a,b],t)=>[x+(a-x)*t,y+(b-y)*t];
const len=([x,y],[a,b])=>Math.hypot(x-a,y-b);

function stoneSurface(rnd){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=512;
  const c=canvas.getContext('2d');
  c.fillStyle='#e8e6e1';c.fillRect(0,0,512,512);
  for(let i=0;i<1450;i++){
    let x=rnd()*512,y=rnd()*512,w=(i<240?34:i<440?9:2.5)*rnd()+.33;
    c.fillStyle=i%3===0?'rgba(255,255,255,.33)':i<440?'rgba(72,64,49,.046)':'rgba(79,71,60,.21)';
    c.beginPath();
    for(let j=0;j<6;j++){
      const a=j*pi/3,s=w*(rnd()*.5+.8);
      const cx=s*Math.cos(a)*(i<240?1.75:1);
      c.lineTo(x+cx,y+s*Math.sin(a)*.66-cx*.17);
    }
    c.fill();
  }
  const t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;
  return t;
}

export function createProp(){
  const group=new THREE.Group();
  let seed=252;
  const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const pick=list=>list[Math.floor(rnd()*list.length)];
  const basalt=['#767b84','#676d79','#858389','#706e73','#798089','#7b7a77','#828486','#797b82'];
  const frame=['#a59a8a','#a39684','#aca396','#948f87','#b4a48c','#a29a90'];
  const foot=['#696c6d','#656872','#777671','#726e69','#64696f'];
  const joints=['#423e3d'];
  const pos=[],col=[],uv=[],ids=[];
  let sillFace=false;
  const bedSurface={pos:[],col:[],uv:[],ids:[]};
  function face(c,off,p,ao){
    const dst=sillFace?bedSurface:{pos,col,uv,ids};
    const start=dst.pos.length/3;
    const n=new THREE.Vector3(...p[1]).sub(new THREE.Vector3(...p[0])).cross(new THREE.Vector3(...p[2]).sub(new THREE.Vector3(...p[0])));
    const side=Math.abs(n.z)<Math.max(Math.abs(n.x),Math.abs(n.y)),sx=Math.abs(n.x)>Math.abs(n.y);
    p.forEach(([x,y,z],i)=>{
      const moss=Math.max(0,.47+.17*Math.sin(4.2*x+y)+.07*Math.cos(8*x)-y);
      const f=ao[i]*(1-.13*moss);
      dst.pos.push(x,y,z);dst.col.push(c.r*f*(1-.39*moss),c.g*f*(1+.12*moss),c.b*f*(1-.44*moss));
      if(sillFace)dst.uv.push(.5+x/2.31,.03+y-.624+.25-Math.abs(z));
      else dst.uv.push((side&&sx?z:x)*.8+off,(side&&!sx?z:y)*.8+off);
    });
    dst.ids.push(start,start+1,start+2);
    if(p.length===4)dst.ids.push(start,start+2,start+3);
  }
  // A rough octagonal cut with chips on the face and uneven, darkened flanks.
  function stone(shape,palette=basalt,depth=.188+rnd()*.033,b=.031){
    const color=new THREE.Color(pick(palette)),off=rnd()*5,isJoint=palette===joints;
    const rim=[],n=shape.length;
    for(let i=0;i<n;i++){
      const a=shape[(i+n-1)%n],p=shape[i],d=shape[(i+1)%n];
      const corner=isJoint?.002:b*(.38+rnd()*.89);
      const ab=len(a,p),bc=len(p,d);
      rim.push(lerp(p,a,Math.min(.17,corner/ab)),lerp(p,d,Math.min(.17,(.6+rnd()*.95)*corner/bc)));
      if(!isJoint && bc>.26){
        const t=.30+rnd()*.40;
        const chip=rnd()<.29;
        if(chip)rim.push(lerp(p,d,t-.09));
        const h=chip?.007+rnd()*.017:.002+rnd()*.005;
        const [x,y]=lerp(p,d,t);
        rim.push([x+(p[1]-d[1])*h/bc,y+(d[0]-p[0])*h/bc]);
        if(chip)rim.push(lerp(p,d,t+.11));
      }
    }
    const border=rim.map(([x,y],i)=>{
      const a=rim[(i+rim.length-1)%rim.length],d=rim[(i+1)%rim.length],m=len(a,[x,y]),k=len(d,[x,y]);
      const ax=(a[1]-y)/m,ay=(x-a[0])/m,bx=(y-d[1])/k,by=(d[0]-x)/k;
      const f=1/Math.max(.82,1+ax*bx+ay*by);
      return [(ax+bx)*f,(ay+by)*f,b*(.58+rnd()*.49)];
    });
    const ring=(z,face)=>rim.map(([x,y],i)=>{
      const [u,v,w]=border[i],t=face?w+(isJoint?0:.005):isJoint?0:.005;
      return [x+t*u,y+t*v,z];
    });
    const layers=[ring(-depth,true),ring(-depth+b,false),ring(depth-b,false),ring(depth,true)];
    const val=layers.map((r,h)=>r.map(([x,y])=>(.94+rnd()*.12)*(h===1||h===2?.73:1)*(.91+Math.min(y,2.8)*.048)));
    for(const h of [0,3]){
      const outline=layers[h].map(([x,y])=>new THREE.Vector2(x,y));
      for(const tri of THREE.ShapeUtils.triangulateShape(outline,[])){
        if(h===0)tri.reverse();
        face(color,off,tri.map(i=>layers[h][i]),tri.map(i=>val[h][i]));
      }
    }
    for(let h=0;h<3;h++){
      for(let i=0;i<rim.length;i++){
        const j=(i+1)%rim.length;
        const k=h===1?.84:1+.24*(rim[i][0]-rim[j][0])/len(rim[i],rim[j]);
        face(color,off,[layers[h][i],layers[h][j],layers[h+1][j],layers[h+1][i]],
          [val[h][i],val[h][j],val[h+1][j],val[h+1][i]].map(t=>t*k));
      }
    }
  }
  function mortar(p){stone(p,joints,.149,.006)}
  function row(xs,y,t,palette){
    for(let i=1;i<xs.length;i++)stone(rect(xs[i-1],y,xs[i],t),palette);
  }
  const rad=.727, outer=1.075, base=1.655, sill=.885;
  const arc=(r,k)=>[Math.cos(pi*k/9)*r,base+Math.sin(pi*k/9)*r];
  const mirror=(points,s)=>s===1?points:points.map(([x,y])=>[-x,y]).reverse();
  mortar(rect(-1.99,0,1.99,.858));
  row([-2.005,-1.36,-.51,.185,1.14,2.005],-.005,.342,foot);
  row([-2.005,-1.116,-.195,.56,1.35,2.005],.342,.624);
  // Projecting sill, with warm staining under each bar.
  sillFace=true;
  stone(rect(-1.139,.624,1.139,.885),frame,.25,.035);
  sillFace=false;
  for(let s of [-1,1]){
    const put=(p,pal,d,w)=>stone(mirror(p,s),pal,d,w);
    const bed=p=>mortar(mirror(p,s));
    bed(rect(rad+.026,.811,1.99,base+.02));
    put(rect(1.139,.624,2.005,.885));
    put(rect(rad,.885,1.04,1.235),frame,.243);
    put(rect(rad,1.235,1.153,base),frame,.241);
    const joint=1.55+rnd()*.1;
    put(rect(1.04,.885,joint,1.235));
    // Split one course while the next spans the whole return.
    put(rect(joint,.885,2.005,1.235));
    put(rect(1.153,1.235,2.005,base));
    bed([arc(rad+.02,0),[1.99,base],[1.99,3],[0,3],[0,base+rad+.036],
      arc(rad+.02,4),arc(rad+.02,3),arc(rad+.02,2),arc(rad+.02,1)]);
    const levels=[0,1,2,3].map(i=>arc(outer,i));
    for(let i=0;i<3;i++){
      const a=levels[i],d=levels[i+1],x=(i===1?2.005:i===0?1.508:1.278)+((i===1)?0:rnd()*.07);
      put([a,[x,a[1]],[x,d[1]],d]);
      if(x<2)put(rect(x,a[1],2.005,d[1]));
    }
    const p=arc(outer,3),v=arc(outer+.064,4);
    put([v,p,[.958,p[1]],[.958,3.005],[0,3.005],[0,v[1]]]);
    put(rect(.958,p[1],2.005,3.005));
  }
  for(let i=0;i<9;i++){
    const arch=[arc(rad,i),arc(outer+(i===4||i===5?.064:0),i),
      arc(outer+(i===3||i===4?.064:0),i+1),arc(rad,i+1)];
    stone(arch,i===4?['#bfad90']:frame,i===4?.25:.233+rnd()*.011,.024);
  }
  function weatherSill(){
    const m=stoneSurface(rnd),c=m.image.getContext('2d');
    for(let i=-3;i<=3;i++){
      const x=(.5+i*.193/2.31)*512;
      const pool=c.createRadialGradient(x,235,0,x,235,21);
      pool.addColorStop(0,'rgba(90,43,13,.75)');pool.addColorStop(1,'rgba(130,64,24,0)');
      c.fillStyle=pool;c.fillRect(x-23,211,46,48);
      for(let j=0;j<14;j++){
        const end=350+rnd()*141,st=c.createLinearGradient(x,239,x,end);
        st.addColorStop(0,'rgba(97,53,25,.27)');st.addColorStop(1,'rgba(151,78,28,0)');
        c.strokeStyle=st;c.lineWidth=.6+3.7*rnd();c.beginPath();
        const a=x+19*rnd()-9;
        c.moveTo(a,235);c.lineTo(a+2*rnd(),331);c.lineTo(a-2,368);c.lineTo(a-4*rnd(),end);c.stroke();
      }
    }
    return m;
  }
  const metal=[],bronze=[];
  function add(geo,paint,c,xyz,rot=[0,0,0]){
    geo.rotateX(rot[0]);geo.rotateY(rot[1]);geo.rotateZ(rot[2]);geo.translate(...xyz);
    const v=geo.attributes.position,rgb=[];
    const tone=new THREE.Color(c),rust=new THREE.Color('#995331');
    for(let i=0;i<v.count;i++){
      const y=v.getY(i),x=v.getX(i),a=Math.max(0,(.984-y)*6)+.09*Math.cos(x*63+y*23);
      const shade=tone.clone().lerp(rust,Math.max(0,Math.min(.92,a)));
      rgb.push(shade.r,shade.g,shade.b);
    }
    geo.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    geo.clearGroups();paint.push(geo.index?geo.toNonIndexed():geo);
  }
  for(const y of [1.113,1.809]){
    add(new RoundedBoxGeometry(1.506,.093,.039,1,.009),metal,'#51515a',[0,y,.061]);
    add(new RoundedBoxGeometry(1.506,.091,.039,1,.009),metal,'#454751',[0,y,-.061]);
  }
  for(let i=-3;i<=3;i++){
    const x=.193*i,top=base+Math.sqrt(rad*rad-x*x)+.026;
    const paint=pick(['#5a565b','#535661','#66616a','#575761']);
    add(new THREE.CylinderGeometry(.034,.037,top-.86,9,10),metal,paint,[x,(top+.86)*.5,0],[0,rnd(),0]);
    for(const y of [.914,1.113,1.809,top-.062]){
      add(new THREE.CylinderGeometry(.046,.047,.059,9),metal,'#524037',[x,y,0]);
      for(const side of [-1,1]){
        const cross=y===1.113||y===1.809;
        add(new THREE.CylinderGeometry(.049,.049,.011,9),bronze,'#986a4c',[x,y+(cross?.048:.025)*side,0]);
        if(y===1.113||y===1.809){
          add(new THREE.CylinderGeometry(.023,.032,.021,8),bronze,'#ac7956',[x,y,side*.088],[side*pi/2,0,0]);
        }
      }
    }
  }
  function build({pos,col,uv,ids}){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(ids);g.computeVertexNormals();return g;
  }
  function finish(g,name,metalness,roughness,map=null){
    const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness,metalness,map});
    m.name=name;group.add(new THREE.Mesh(g,m));
  }
  finish(build({pos,col,uv,ids}),'Damp basalt and warm sandstone voussoirs',0,.91,stoneSurface(rnd));
  finish(build(bedSurface),'Rust stained stone sill',0,.86,weatherSill());
  finish(mergeGeometries(metal),'Hammered wrought iron',.61,.53);
  finish(mergeGeometries(bronze),'Worn oxide on collars and rivets',.68,.44);
  return group;
}

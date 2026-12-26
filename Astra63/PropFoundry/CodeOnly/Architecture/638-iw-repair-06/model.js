import * as THREE from 'three';

// Six-light sash for a 1.60 x 1.60 m masonry opening. Pivot at sill centre,
// y = 0. Jambs span z = +/-.11 m; the projecting weather sill faces +Z.
export const view=[.49,.31,1];

export function createProp(){
  const root=new THREE.Group();
  root.name='Fire damaged six light sash';
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),C=hex=>new THREE.Color(hex);
  const mix=(a,b,t)=>a.clone().lerp(b,t),sat=t=>Math.min(1,Math.max(0,t));
  let seed=6384413;
  const rand=(a=0,b=1)=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return a+(b-a)*seed/4294967296};
  const TAU=Math.PI*2;

  // Longitudinal timber grain and a separate crackled carbon skin. The large
  // burn pattern is mapped in object space so it crosses neighbouring boards.
  function paint(kind){
    if(typeof document==='undefined')return null;
    const canvas=document.createElement('canvas');
    canvas.width=1024;canvas.height=kind===2?1024:256;
    const ctx=canvas.getContext('2d'),W=canvas.width,H=canvas.height;
    let k=kind*6189439+483;
    const rng=()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296};
    if(kind===2){
      const grad=ctx.createLinearGradient(0,0,W,H);
      grad.addColorStop(0,'#849ba0');grad.addColorStop(.37,'#ced8d2');
      grad.addColorStop(.57,'#a5c5c8');grad.addColorStop(1,'#e6ece5');
      ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
      for(const [x,w] of [[73,32],[128,143],[551,61],[632,12],[740,23],[933,150],[1106,33],[1490,107]]){
        ctx.fillStyle='rgba(253,252,226,.42)';
        ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+w,0);ctx.lineTo(x+w-708,H);ctx.lineTo(x-708,H);ctx.fill();
      }
      for(let j=0;j<700;j++){
        ctx.fillStyle='rgba(46,60,58,'+rng()*.17+')';ctx.fillRect(rng()*W,rng()*H,rng()*2+1,rng()*34);
      }
    }else{
      ctx.fillStyle=kind?'#c3bdb9':'#e9e7dc';ctx.fillRect(0,0,W,H);
      for(let j=0;j<460;j++){
        const y=rng()*H,x=rng()*W,len=9+rng()*710;
        ctx.lineWidth=.5+rng()**3*5;
        ctx.strokeStyle=rng()<.58?'rgba(49,38,30,'+rng()*.32+')':'rgba(255,244,226,'+rng()*.6+')';
        ctx.beginPath();ctx.moveTo(x,y);
        ctx.bezierCurveTo(x+.2*len,y+6,x+.56*len,y-5,x+len,y+rng()*4);
        ctx.stroke();
      }
      for(let j=0;j<(kind?610:112);j++){
        const x=rng()*W,y=rng()*H,across=kind&&rng()<.44,len=across?rng()*32:rng()*119;
        const points=[];
        for(let i=0;i<7;i++){
          const a=i*len/6,b=rng()*(across?8:3);
          points.push([x+(across?b:a),y+(across?a:b)]);
        }
        for(let h=0;h<2;h++){
          ctx.beginPath();ctx.lineWidth=h?1.2+rng()*1.9:2;
          ctx.strokeStyle=h?'rgba(33,23,21,.63)':'rgba(252,233,202,.55)';
          for(const [xx,yy] of points)ctx.lineTo(xx+(across&&!h?2:0),yy+(!across&&!h?2:0));
          ctx.stroke();
        }
      }
      for(let j=0;j<3400;j++){
        ctx.fillStyle=rng()<.48?'rgba(253,227,191,.45)':'rgba(40,22,12,.32)';
        ctx.fillRect(rng()*W,rng()*H,1+rng()*6,.75+rng()*2);
      }
    }
    const map=new THREE.CanvasTexture(canvas);
    map.name=['Old painted grain','Carbonised grain','Soot streaks and reflected sky'][kind];
    map.colorSpace=THREE.SRGBColorSpace;
    map.wrapS=map.wrapT=THREE.RepeatWrapping;map.anisotropy=4;
    return map;
  }
  const batches=[];
  function batch(name,options={}){
    const p=[],col=[],uv=[],idx=[];
    const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.81,side:THREE.DoubleSide,...options});
    mat.name=name;
    const b={
      v(pt,c,u=pt.x+.8,w=pt.y){p.push(pt.x,pt.y,pt.z);col.push(c.r,c.g,c.b);uv.push(u,w);return p.length/3-1},
      tri(a,b,c){idx.push(a,b,c)},
      quad(a,b,c,d){idx.push(a,b,c,a,c,d)},
      finish(){
        const geom=new THREE.BufferGeometry();
        for(const [name,values,n] of [['position',p,3],['color',col,3],['uv',uv,2]])
          geom.setAttribute(name,new THREE.Float32BufferAttribute(values,n));
        geom.setIndex(idx);geom.computeVertexNormals();
        const mesh=new THREE.Mesh(geom,mat);mesh.name=mat.name;root.add(mesh);
      }
    };
    batches.push(b);return b;
  }
  const wood=batch('Flaking dark teal timber',{map:paint(0)}),char=batch('Deep cracked charcoal',{map:paint(1),roughness:.97});
  const chip=batch('Exposed oak and char splits'),metal=batch('Oxidised strap iron',{metalness:.61,roughness:.6});
  const brass=batch('Tarnished bronze sash furniture',{metalness:.7,roughness:.4});
  const pane=batch('Smoked aqua cylinder glass',{map:paint(2),roughness:.28,metalness:.13,transparent:true,opacity:.76,depthWrite:false});
  const cut=batch('Freshly fractured glass edges',{roughness:.24,metalness:.14});
  function heat(x,y,z){
    return sat((y+.21*Math.cos(x*4.3+1.13)+.105*Math.sin(12*x-6*y+3*z)
      +.056*Math.sin(33*x+18*y)+.029*Math.cos(45*x-9*y+12*z)-.53)*1.4);
  }
  function finishAt(p,edge=0){
    const {x,y,z}=p,h=heat(x,y,z);
    const base=mix(C(0x255052),C(0x44817a),.43+.21*Math.cos(x*19+y*5)+edge*.32);
    const amber=mix(C(0xb1703d),C(0x6e3a25),sat(h*2-1));
    const ash=mix(C(0x2d2c31),C(0x756b62),sat(.23+.16*Math.sin(y*49+x*26+Math.cos(x*33)*1.6)
      +.105*Math.cos(x*37-y*11+z*45)+.082*Math.sin(41*x+28*y+x*y*84)));
    return mix(mix(base,amber,sat((h-.32)*3.3)),ash,sat((h-.51)*3.0)).multiplyScalar(1+edge*.28);
  }
  // The two central glazing bars have splintered ends. All bevels are
  // separate strips with square UVs so the skin follows the wood fibres.
  function board(vertical,axis,start,end,width,depth,z,bevel,settings={}){
    const L=end-start,h=width/2,d=depth/2,b=Math.min(bevel,h*.61,d*.62);
    const sect=[[-h+b,-d],[h-b,-d],[h,-d+b],[h,d-b],[h-b,d],[-h+b,d],[-h,d-b],[-h,-d+b]];
    const delta=settings.broken?sect.map(()=>rand(.0,.097)):sect.map(()=>0);
    const burnt=settings.carbon,mesh=burnt?char:wood;
    const offset=rand(0,1),N=Math.max(3,Math.ceil(L/.037));
    function point(i,t){
      const [lat,front]=sect[i];
      const u=start+t*L+(settings.broken===1?(1-t)*delta[i]:settings.broken===-1?-t*delta[i]:0);
      let l=lat;
      if(settings.bite&&lat<0){
        const fall=Math.max(0,1-Math.abs(u+.177)*2.27);
        l+=fall*(.022+.011*Math.sin(33*u)+.005*Math.cos(84*u)+front*.029);
      }
      return vertical?V(axis-l,u,z+front):V(u,axis+l,z+front);
    }
    for(let i=0;i<8;i++){
      const j=(i+1)%8,edge=i%2;
      const faceSize=Math.hypot(sect[i][0]-sect[j][0],sect[i][1]-sect[j][1]);
      let prev;
      for(let k=0;k<=N;k++){
        const t=k/N,a=point(i,t),b=point(j,t);
        const c1=finishAt(a,edge),c2=finishAt(b,edge);
        const u=offset+t*L*1.38,v=i*.266+offset;
        if(i===0||i===6){c1.multiplyScalar(.82);c2.multiplyScalar(.82)}
        const id=mesh.v(a,c1,u,v);
        mesh.v(b,c2,u,v+faceSize*5.52);
        if(k)mesh.quad(prev,prev+1,id+1,id);
        prev=id;
      }
    }
    for(let t=0;t<=1;t++){
      const cap=[];
      for(let j=0;j<8;j++){
        const p=point(j,t);cap.push(mesh.v(p,finishAt(p),sect[j][0]/width+.5,sect[j][1]/depth+.5));
      }
      for(let i=1;i<7;i++)t?mesh.tri(cap[0],cap[i],cap[i+1]):mesh.tri(cap[0],cap[i+1],cap[i]);
    }
    // Slivers of missing paint, honey wood at the lower chipped edges.
    for(let k=0;k<Math.floor(L*24);k++){
      const t=rand(.027,.973),l=rand(.012,.078),s=rand()<.5?-1:1;
      const front=rand()<.62?1:-1;
      const base=point(front>0?(s>0?4:5):(s>0?1:0),t);
      base.z+=front*.0006;
      const cross=vertical?V(s,0,0):V(0,-s,0),along=vertical?V(0,1,0):V(1,0,0);
      base.addScaledVector(cross,rand(.001,width*.17));
      const w=rand(.001,.006),burn=heat(base.x,base.y,base.z);
      const color=burn>.72?mix(C(0x171419),C(0x938275),rand()**3):mix(C(0x76422a),C(0xd89b54),rand());
      const pp=(u,v)=>base.clone().addScaledVector(cross,w*v).addScaledVector(along,l*u);
      const id=chip.v(pp(-.48,0),color);chip.v(pp(.14,1),color);chip.v(pp(.5,0),color);chip.v(pp(-.12,-.34),color);
      chip.quad(id,id+1,id+2,id+3);
    }
  }
  const horizontal=(...a)=>board(false,...a),vertical=(...a)=>board(true,...a);
  horizontal(.052,-.8,.8,.104,.307,.0435,.009);
  horizontal(.105,-.785,.785,.035,.235,.015,.006);
  horizontal(1.539,-.8,.8,.122,.22,0,.008,{carbon:true,bite:true});
  horizontal(1.574,-.796,.796,.043,.246,0,.006,{carbon:true});
  for(const side of [-1,1]){
    vertical(side*.743,.105,1.481,.114,.22,0,.008);
    vertical(side*.772,.116,1.47,.026,.242,.003,.005);
    vertical(side*.677,.126,1.477,.032,.153,0,.005);
    for(const front of [-1,1])vertical(side*.689,.124,1.47,.029,.04,front*.083,.006);
  }
  horizontal(.159,-.667,.667,.075,.143,0,.006);
  horizontal(.766,-.674,.674,.095,.155,0,.007);
  horizontal(.79,-.657,.657,.03,.178,.002,.004);
  horizontal(1.449,-.657,.657,.057,.142,0,.006,{carbon:true,bite:true});
  for(const side of [-1,1]){
    vertical(.222*side,.187,.726,.049,.106,0,.006);
    vertical(.222*side,.193,.722,.026,.123,0,.004);
  }
  vertical(.222,.806,1.435,.052,.104,0,.006,{carbon:true});
  vertical(.222,.812,1.427,.026,.123,0,.004,{carbon:true});
  vertical(-.222,.804,1.023,.052,.105,0,.007,{broken:-1});
  vertical(-.222,1.283,1.464,.048,.099,0,.006,{broken:1,carbon:true});
  // Narrow oak fibres project beyond the two fractured ends of the mullion.
  function splinter(x,y,z,w,length,dx,carbon){
    const col=carbon?C(0x3b3030):C(0x865130),light=carbon?C(0x837368):C(0xcd8b50);
    const peak=V(x+dx,y+length,z+.006);
    const rect=[[-1,-1],[1,-1],[1,1],[-1,1]];
    for(let j=0;j<4;j++){
      const [x1,z1]=rect[j],[x2,z2]=rect[(j+1)%4];
      const id=chip.v(V(x+w*x1,y,z+w*z1),col,0,0);
      chip.v(V(x+w*x2,y,z+w*z2),col,1,0);chip.v(peak,light,.5,1);
      chip.tri(id,id+1,id+2);
    }
  }
  splinter(-.234,.919,.026,.009,.181,-.012,false);
  splinter(-.211,.923,.036,.008,.123,.016,false);
  splinter(-.219,.92,-.032,.011,.148,-.002,false);
  splinter(-.209,1.386,-.022,.009,-.189,.007,true);
  splinter(-.23,1.386,.029,.012,-.15,-.005,true);
  // Thin stepped glazing beads, back and front, seated against each light.
  for(const front of [-1,1]){
    const z=front*.029;
    for(const y of [.201,.713,.82,1.416])horizontal(y,-.665,.665,.019,.047,z,.003,{carbon:y>1.38});
    for(const x of [-.657,-.247,-.197,.197,.247,.657]){
      vertical(x,.194,.715,.016,.046,z,.003);
      if(x!==-.197&&x!==-.247)vertical(x,.815,1.426,.016,.046,z,.003,{carbon:true});
    }
  }

  // Jagged hand-laid polygons leave actual openings. The cross sections of
  // the broken edges catch the light on both sides, even from a glancing view.
  const jade=C(0xb4e2df),darkGlass=C(0x43595a);
  function glass(index,points,cracks=[]){
    const left=[-.658,-.196,.244][index%3],right=[-.244,.196,.658][index%3];
    const low=index<3?.196:.815,high=index<3?.719:1.433;
    const position=([x,y],z=0)=>V(left+(right-left)*x,low+(high-low)*y,z);
    const poly=points.map(([x,y])=>new THREE.Vector2(x,y));
    const tris=THREE.ShapeUtils.triangulateShape(poly,[]);
    const ids=points.map(p=>{
      const o=position(p);return pane.v(o,mix(jade,darkGlass,heat(o.x,o.y,0)*.91),o.x*.61+.5,o.y*.61);
    });
    for(const [a,b,c] of tris)pane.tri(ids[a],ids[b],ids[c]);
    function score(a,b,weight){
      const p=position(a),q=position(b),edge=q.clone().sub(p);
      const normal=V(-edge.y,edge.x,0).normalize().multiplyScalar(weight);
      const hue=mix(C(0xb8e7e1),C(0x859e9b),heat(p.x,p.y,0));
      const idx=cut.v(p.clone().add(normal),hue);
      cut.v(q.clone().add(normal),hue);cut.v(q.clone().sub(normal),hue);cut.v(p.clone().sub(normal),hue);
      cut.quad(idx,idx+1,idx+2,idx+3);
      if(weight>.0017){
        const start=cut.v(position(a,-.003),hue,0,0);cut.v(position(b,-.003),hue,1,0);
        cut.v(position(b,.003),jade,1,1);cut.v(position(a,.003),jade,0,1);
        cut.quad(start,start+1,start+2,start+3);
      }
    }
    for(let j=0;j<points.length;j++)score(points[j],points[(j+1)%points.length],.0021);
    for(const path of cracks)for(let j=0;j<path.length-1;j++)score(path[j],path[j+1],.00105);
  }
  glass(0,[[0,0],[1,0],[1,1],[0,1]],[
    [[.12,1],[.21,.85],[.2,.79],[.49,.61],[.67,.54],[.87,.32],[1,.29]],
    [[.49,.61],[.44,.36],[.52,.28],[.49,.17],[.58,0]],[[.49,.61],[.81,.77],[.87,1]],
    [[.2,.79],[.37,.72],[.54,.75],[.81,.77]],[[.44,.36],[.21,.51],[0,.45]]]);
  glass(1,[[0,0],[1,0],[1,.68],[.84,.51],[.79,.29],[.51,.12],[.55,.31],[.23,.16],[.14,.51],[0,.42]]);
  glass(1,[[.52,1],[1,1],[1,.87],[.79,.91],[.53,.72],[.58,.92]]);
  glass(2,[[0,0],[1,0],[1,1],[.39,1],[.56,.79],[.18,.86],[.23,.66],[0,.79]],[
    [[.56,.79],[.64,.49],[.78,.39],[.92,.03],[1,0]],[[.64,.49],[.52,.32],[.58,.18]]]);
  glass(3,[[0,0],[.42,0],[.13,.33],[.21,.42],[.1,.65],[.34,.79],[.27,.92],[.68,1],[0,1]]);
  glass(4,[[.39,0],[1,0],[1,.56],[.84,.42],[.53,.32],[.73,.23]]);
  glass(5,[[0,1],[1,1],[1,0],[0,0],[0,.14],[.36,.31],[.58,.27],[.45,.49],[.78,.63],
    [.57,.79],[.4,.77],[.21,.89],[0,.75]],[[[.58,.27],[.81,.13],[.85,0]],[[.78,.63],[.89,.86],[1,.88]]]);

  // Fire-blackened fasteners and a two-piece bronze meeting-rail pull.
  function cylinder(mesh,o,axis,r1,r2,length,color,n=10){
    const u=(Math.abs(axis.y)>.9?V(1,0,0):V(0,1,0)).cross(axis).normalize(),v=axis.clone().cross(u);
    for(let j=0;j<=n;j++){
      const a=j*TAU/n,rad=u.clone().multiplyScalar(Math.cos(a)).addScaledVector(v,Math.sin(a));
      const id=mesh.v(o.clone().addScaledVector(rad,r1),color,j/n,0);
      mesh.v(o.clone().addScaledVector(rad,r2).addScaledVector(axis,length),color,j/n,1);
      if(j)mesh.quad(id-2,id,id+1,id-1);
    }
    for(const cap of [0,1]){
      let first;
      for(let j=0;j<n;j++){
        const a=j*TAU/n,s=Math.sin(a),c=Math.cos(a),radius=cap?r2:r1;
        const p=o.clone().addScaledVector(axis,length*cap).addScaledVector(u,radius*c).addScaledVector(v,radius*s);
        const id=mesh.v(p,color,.5+c*.5,.5+s*.5);
        if(!j)first=id;
        if(j>=2)cap?mesh.tri(first,id-1,id):mesh.tri(first,id,id-1);
      }
    }
  }
  function strap(x,y,w,h,z,side){
    const rect=[[-.42,-.5],[.42,-.5],[.5,-.4],[.5,.4],[.42,.5],[-.42,.5],[-.5,.4],[-.5,-.4]];
    const color=mix(C(0x79513b),C(0x434043),heat(x,y,z));
    const row=[];
    for(const [a,b] of rect){
      row.push(metal.v(V(x+a*w,y+b*h,z),color));
      metal.v(V(x+a*w*.95,y+b*h*.95,z+.006*side),color.clone().multiplyScalar(1.51));
    }
    for(let k=0;k<8;k++){
      const i=row[k],j=row[(k+1)%8];metal.quad(i,j,j+1,i+1);
      if(k>0&&k<7){metal.tri(row[0]+1,i+1,j+1);metal.tri(row[0],j,i)}
    }
    for(const a of [-.34,.34]){
      const axis=V(0,0,side),pos=V(x+(w>h?a*w:0),y+(w<h?a*h:0),z+.006*side);
      cylinder(brass,pos,axis,.009,.007,.006,C(0xb68b4b));
    }
  }
  for(const face of [-1,1]){
    for(const side of [-1,1]){
      strap(side*.731,.226,.052,.2,.109*face,face);
      strap(side*.731,1.387,.052,.17,.109*face,face);
    }
    const bronze=C(0xc58e4a);
    strap(0,.772,.307,.057,.088*face,face);
    for(const x of [-.085,.085]){
      cylinder(brass,V(x,.769,.094*face),V(0,0,face),.018,.012,.052,bronze);
      cylinder(brass,V(x,.769,.128*face),V(0,0,face),.016,.016,.018,C(0x966235));
    }
    cylinder(brass,V(-.101,.769,.137*face),V(1,0,0),.012,.012,.202,bronze,12);
  }
  batches.forEach(m=>m.finish());
  return root;
}

import * as THREE from 'three';

// 스페인수염 | Tillandsia usneoides
// Rootless epiphyte. Attach the saddle at the origin to the top of a branch
// running along X. Free tresses descend on both sides. Dimensions in metres.
export const view = [.47,.21,1];
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const TAU=Math.PI*2;
const color=(c,v=1)=>new THREE.Color(c).multiplyScalar(v);
const clamp=x=>Math.max(0,Math.min(1,x));
const mix=(a,b,k)=>a.clone().lerp(b,k);

export function createProp(){
  const root=new THREE.Group();
  root.name='스페인수염';
  let seed=60088;
  const rnd=()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
  const range=(lo,hi)=>lo+(hi-lo)*rnd();
  const choice=a=>a[Math.floor(rnd()*a.length)];
  const surfaces=[];
  function layer(name,roughness,twoSided=false){
    const mat=new THREE.MeshStandardMaterial({name,vertexColors:true,roughness,side:twoSided?THREE.DoubleSide:THREE.FrontSide});
    const data={mat,positions:[],normals:[],colors:[],uv:[],wind:[],faces:[]};
    surfaces.push(data);
    return data;
  }
  const thread=layer('Twining silver-green stems',.83);
  const foliage=layer('Powdered scales on curled leaves',.83,true);
  const flower=layer('Tiny chartreuse flowers',.64,true);
  // A weight follows the same path on both sides of each joint. The collar
  // gripping the branch stays fixed even on the longest strands.
  function vertex(buf,p,n,c,u,v,w){
    buf.positions.push(p.x,p.y,p.z);buf.normals.push(n.x,n.y,n.z);
    buf.colors.push(c.r,c.g,c.b);buf.uv.push(u,v);buf.wind.push(clamp(w));
    return buf.wind.length-1;
  }
  function flexible(point,fraction=0){
    const h=clamp((-point.y-.051)/.617);
    const along=clamp(fraction);
    return clamp(h*.75+along*along*.25);
  }
  // A triangular stem with radial normals. The perpendicular frame is
  // transported down the arc without flipping at a returning tendril.
  function filament(points,radii,colors,weights,sides=3,buf=thread){
    let normal=V(1,0,0),last;
    const rows=[];
    for(let i=0;i<points.length;i++){
      const p=points[i],t=points[Math.min(i+1,points.length-1)].clone().sub(points[Math.max(0,i-1)]).normalize();
      if(Math.abs(normal.dot(t))>.985)normal=V(0,0,1);
      const binormal=V().crossVectors(t,normal).normalize();
      normal=V().crossVectors(binormal,t).normalize();
      const row=[];
      for(let j=0;j<=sides;j++){
        const a=TAU*j/sides;
        const n=normal.clone().multiplyScalar(Math.cos(a)).addScaledVector(binormal,Math.sin(a));
        row.push(vertex(buf,p.clone().addScaledVector(n,radii[i]),n,colors[i],j/sides,i/(points.length-1),weights[i]));
      }
      if(last)for(let j=0;j<sides;j++)buf.faces.push(last[j],last[j+1],row[j+1],last[j],row[j+1],row[j]);
      rows.push(row);last=row;
    }
    for(let i=2;i<sides;i++)buf.faces.push(rows[0][0],rows[0][i],rows[0][i-1],last[0],last[i-1],last[i]);
  }
  // A V section and a rolled tip help retain a silver glint on either face.
  // Coordinates are integrated along a turning tangent rather than bent
  // planar cards. The return bends carry the characteristic moss curls.
  function blade(buf,base,down,out,L,r,a0,sweep,twist,shade,light,weight,steps=4,bloom=false){
    const across=V().crossVectors(out,down).normalize();
    const tumble=range(-.61,.61);
    const wave=range(-.115,.115);
    const folded=bloom||Math.sin(base.y*1181+base.x*171)>.987;
    const columns=folded?[-1,0,1]:[-1,1];
    let previous;
    for(let i=0;i<=steps;i++){
      const t=i/steps,a=a0+sweep*t;
      const p=base.clone().addScaledVector(out,L*(Math.cos(a0)-Math.cos(a))/sweep)
        .addScaledVector(down,L*(Math.sin(a)-Math.sin(a0))/sweep)
        .addScaledVector(across,L*wave*t*t);
      const tangent=out.clone().multiplyScalar(Math.sin(a)).addScaledVector(down,Math.cos(a))
        .addScaledVector(across,2*wave*t).normalize();
      const widthAxis=V().crossVectors(tangent,across).normalize().applyAxisAngle(tangent,tumble+t*twist);
      const crest=V().crossVectors(widthAxis,tangent).normalize();
      const halfWidth=r*(bloom?.16+.93*Math.sin(Math.PI*t*.97):(.76+.37*Math.sin(t*Math.PI))*(1-t*t*.92));
      const pigment=mix(shade,light,Math.pow(t,.74));
      const w=weight+(1-weight)*t*t*(bloom?.08:.18);
      if(i===steps){
        const tip=vertex(buf,p,crest,pigment,.5,1,w);
        for(let j=1;j<columns.length;j++)buf.faces.push(previous[j-1],previous[j],tip);
      }else{
        const row=[];
        for(const s of columns){
          const v=p.clone().addScaledVector(widthAxis,halfWidth*s).addScaledVector(crest,s?0:halfWidth*.48);
          const n=crest.clone().addScaledVector(widthAxis,s*.63).normalize();
          const c=color(pigment,s===0?1.14:s===1?.81:1.13);
          row.push(vertex(buf,v,n,c,.5+s*.5,t,w));
        }
        if(previous)for(let j=0;j<columns.length-1;j++)buf.faces.push(previous[j],previous[j+1],row[j+1],previous[j],row[j+1],row[j]);
        previous=row;
      }
    }
  }
  const sage=['#739e70','#78ab8f','#8cae9c','#9baf80','#639a81','#a4b689','#88a399'];
  const cool=['#487765','#64917e','#4b7977','#5d8a67','#688778','#538478'];
  const straw=['#aa8950','#a39559','#b49f68'];
  const flowers=[];
  function leaf(p,angle,shade,w,size,curly=false){
    const dir=V(Math.cos(angle),0,Math.sin(angle));
    const down=V(range(-.3,.32),-1,range(-.17,.22)).normalize();
    const out=dir.clone().addScaledVector(down,-dir.dot(down)).normalize();
    const sweep=curly?-range(3.46,5.34):-range(1.03,2.83);
    const start=curly?range(1.22,2.78):range(.85,2.25);
    const hue=color(shade,range(.78,1.15));
    const tipColor=color(choice(['#d7dcb1','#c5d3b4','#c3d9ca','#b6c9aa','#c4d7a3']));
    const tip=mix(hue,tipColor,range(.32,.73));
    blade(foliage,p,down,out,range(.036,.078)*size,range(.00232,.00376)*Math.sqrt(size),
      start,sweep,range(-1.81,1.75),color(hue,.69),tip,w,curly?6:4);
  }
  function blossom(base,angle,w){
    const forward=V(Math.cos(angle),range(-.43,.67),Math.sin(angle)).normalize();
    const axis=V().crossVectors(forward,V(0,1,0)).normalize();
    const p=base.clone().addScaledVector(forward,.008);
    filament([base,p],[.00133,.00275],[color('#759044'),color('#889040')],[w,w],5,flower);
    const rot=range(0,TAU);
    for(let j=0;j<3;j++){
      const d=axis.clone().applyAxisAngle(forward,rot+j*TAU/3);
      blade(flower,p,forward,d,range(.011,.0135),.0036,.51,1.44,.14,color('#9ba93b'),color('#e9e788'),w,4,true);
      const tip=p.clone().addScaledVector(forward,.006).addScaledVector(d,.0017);
      filament([p,tip,tip.clone().addScaledVector(forward,.0013)],[.0005,.00091,.0005],
        [color('#9fad40'),color('#f0b02d'),color('#ffdc62')],[w,w+.006,w+.014],4,flower);
    }
  }

  function garland(origin,side,length,sway,shade,size=1,phase=range(0,TAU),branchWeight=0){
    const k=origin.x;
    const radius=range(.009,.023),freq=TAU*range(3.05,5.2),arc=[];
    const waves=range(-.019,.023),bend=range(-.026,.016);
    const turns=range(1.3,2.3),zdrift=range(-.037,.036);
    const count=Math.max(8,Math.floor(length/.023));
    for(let i=0;i<=count;i++){
      const t=i/count,y=length*t;
      const f=freq*y+phase+.73*Math.sin(y*15);
      const envelope=Math.min(t*8,1);
      const offset=radius*(.86+.35*Math.sin(f*1.77))*envelope;
      const x=k+sway*t+waves*Math.sin(t*Math.PI*turns)+offset*Math.sin(f);
      const z=origin.z+zdrift*t+offset*Math.cos(f)*side+bend*Math.sin(t*TAU);
      arc.push(V(x,origin.y-y+.005*Math.sin(phase+25*y)*envelope,z));
    }
    const path=new THREE.CatmullRomCurve3(arc);
    const segments=Math.max(6,Math.round(path.getLength()/.0149));
    const points=[],weights=[],radii=[],colors=[];
    const alpha=range(0,TAU),baseTone=mix(shade,color('#516a50'),.38);
    for(let i=0;i<=segments;i++){
      const t=i/segments;
      const p=path.getPointAt(t);
      if(i>0&&i<segments){
        const a=alpha+i*2.73;
        p.x+=.0026*Math.cos(a)*size;
        p.z+=.0026*Math.sin(a)*size;
      }
      const w=branchWeight+(1-branchWeight)*flexible(p,t);
      const endness=.83+.19*Math.sin(t*Math.PI)-.32*Math.pow(t,4);
      points.push(p);weights.push(w);radii.push(.00171*endness*size);
      colors.push(mix(baseTone,shade,t*.65).multiplyScalar(range(.76,1.02)));
      if(!i)continue;
      const theta=alpha+i*2.83+range(-.62,.65);
      const leafColor=mix(shade,color(choice(sage)),range(.11,.53));
      const scale=size*endness;
      leaf(p,theta,leafColor,w,scale,rnd()<.26||i===segments);
      if(i===segments||rnd()<.22)leaf(p,theta+2.89,leafColor,w,scale*range(.62,.95),rnd()<.14);
      if(i===segments){
        leaf(p,theta+1.5,leafColor,w,scale*.81,true);
      }
      if(side>0&&t>.18&&t<.88&&p.z>.032)flowers.push([p,w]);
    }
    filament(points,radii,colors,weights);
    return {points,weights};
  }
  // Looped strands straddle the support. A few exposed stem loops knit
  // the pendant clusters together, leaving openings of different sizes.
  function loop(curve,tone,r,w0=0,w1=0,step=.013){
    const path=new THREE.CatmullRomCurve3(curve);
    const n=Math.max(6,Math.ceil(path.getLength()/step));
    const ps=[],rs=[],cs=[],ws=[];
    const spin=range(0,TAU);
    for(let i=0;i<=n;i++){
      const t=i/n,p=path.getPointAt(t);
      const w=w0*(1-t)+w1*t+Math.sin(t*Math.PI)*Math.max(0,-p.y-.061)*.54;
      ps.push(p);rs.push(r*range(.83,1.04));cs.push(color(tone,range(.66,1)));ws.push(w);
      if(i&&i<n&&p.y<-.027&&rnd()<.75)leaf(p,spin+2.8*i,tone,w,.8,rnd()<.36);
    }
    filament(ps,rs,cs,ws);
  }
  // [crossing, visible drop, back drop, horizontal fall, opposing drift]
  const hanks=[
    [-.159,.218,.308,-.026,-.015],
    [-.128,.306,.198,-.028,.062],
    [-.074,.476,.541,.016,-.021],
    [-.054,.625,.408,-.008,.008],
    [-.008,.37,.523,-.043,-.006],
    [.033,.287,.163,-.013,.043],
    [.081,.19,.328,.023,.041],
    [.13,.433,.311,.026,.001],
    [.151,.369,.253,.019,.038]
  ];
  const front=[],back=[],saddles=[];
  for(let i=0;i<hanks.length;i++){
    const [x,L,B,dx,bx]=hanks[i];
    const offset=range(-.026,.026),r=range(.031,.043),h=range(.038,.051);
    const pts=[];
    for(let j=0;j<=10;j++){
      const t=j/10,a=t*Math.PI;
      const u=x+offset*Math.cos(a)+.007*Math.sin(TAU*t)+.017*Math.sin(i*4.25)*Math.sin(a);
      pts.push(V(u,-h+(h-.003)*Math.sin(a),r*Math.cos(a)));
    }
    const light=color(choice(sage)),deep=color(choice(cool));
    loop(pts,light,.00235);
    saddles.push(pts);
    front.push(garland(pts[0],1,L,dx,light,range(.94,1.22)));
    back.push(garland(pts.at(-1),-1,B,bx,deep,range(.84,1.04)));
  }
  function node(source,t){
    const k=Math.floor(t*(source.points.length-1));
    return [source.points[k],source.weights[k]];
  }
  for(const [which,index,begin,len,drift,dry] of [
    [front,0,.28,.23,.045,0],[back,1,.19,.164,-.04,1],
    [front,3,.48,.186,-.073,0],[back,3,.24,.221,.057,0],
    [front,4,.39,.239,-.016,1],[front,5,.42,.208,.034,0],
    [back,6,.14,.20,-.035,0],[front,7,.61,.269,-.053,0],
    [back,8,.3,.14,.043,1]
  ]){
    const [p,w]=node(which[index],begin);
    garland(p,which===front?1:-1,len,drift,color(choice(dry?straw:sage)),.83,range(0,TAU),w);
  }
  function bridge(a,ai,b,bi,depth,dz){
    const [start,w0]=node(a,ai),[end,w1]=node(b,bi);
    const mid=mix(start,end,.5);mid.y=Math.min(start.y,end.y)-depth;
    const p=mix(start,mid,.7).add(V(-.025,0,dz)),q=mix(end,mid,.83).add(V(.027,0,-dz*.45));
    mid.z+=dz*.8;
    loop([start,p,mid,q,end],color(choice(sage)),.00143,w0,w1);
  }
  bridge(front[0],.07,front[3],.06,.064,.034);
  bridge(front[3],.12,front[5],.16,.127,.023);
  bridge(front[4],.02,front[8],.07,.038,.02);
  bridge(front[6],.64,front[7],.35,.112,.012);
  bridge(back[1],.31,back[3],.37,.15,-.025);
  bridge(front[3],.64,back[4],.79,.084,.022);
  // Short windfast tufts nestle along the shoulders where the stems cross.
  for(let i=0;i<saddles.length;i++){
    const row=saddles[i];
    for(const j of [1,2,3,5,7,8,9]){
      const p=row[j];
      const a=range(-.94,.94)+Math.PI*(i+j)%TAU;
      const hue=color(choice(sage));
      blade(foliage,p,V(0,-1,0),V(Math.cos(a),0,Math.sin(a)),
        range(.03,.065),range(.0023,.0038),range(.84,1.43),-range(1.25,2.19),range(-1.6,1.6),
        color(hue,.77),mix(hue,color('#e1e0b8'),.52),0);
    }
    if(i>0&&i%3!==0){
      const q=saddles[i-1],a=q[2],b=row[3],m=mix(a,b,.46);
      m.y-=.035;m.z+=.028;
      loop([a,m,b],color(choice(sage)),.00145,0,0,.018);
    }
  }
  for(const [x,y] of [[-.14,-.15],[-.04,-.32],[.112,-.158],[.16,-.297],[-.085,-.511]]){
    if(!flowers.length)break;
    const target=V(x,y,.108);
    flowers.sort(([p],[q])=>p.distanceToSquared(target)-q.distanceToSquared(target));
    const [p,w]=flowers.shift();
    blossom(p,range(.96,1.98),w);
  }
  let maxY=-Infinity;
  for(const s of surfaces)for(let i=1;i<s.positions.length;i+=3)maxY=Math.max(maxY,s.positions[i]);
  for(const {positions,normals,colors,uv,wind,faces,mat} of surfaces){
    if(!faces.length)continue;
    for(let i=1;i<positions.length;i+=3)positions[i]-=maxY;
    const geom=new THREE.BufferGeometry();
    geom.setIndex(faces);
    for(const [attr,arr,size] of [['position',positions,3],['normal',normals,3],['color',colors,3],['uv',uv,2],['windWeight',wind,1]])
      geom.setAttribute(attr,new THREE.Float32BufferAttribute(arr,size));
    const mesh=new THREE.Mesh(geom,mat);
    mesh.name=mat.name;root.add(mesh);
  }
  return root;
}

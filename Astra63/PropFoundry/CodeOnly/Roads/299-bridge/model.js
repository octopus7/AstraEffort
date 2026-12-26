import * as THREE from 'three';

export const view = [.56,.35,1];
const {cos,sin,PI}=Math, tau=PI*2;
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const col=(c,f=1)=>new THREE.Color(c).multiplyScalar(f);

// 목교 교각. Drive the two feet to the bed at y=0. The 3.8 m header
// carries a deck at y=2.60 m, along Z. Suggested spacing is 3 to 4 metres.
export function createProp() {
  const pier=new THREE.Group();
  pier.name='목교 교각';
  let seed=7281;
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  function paint(w,h,f){
    if(typeof document==='undefined')return null;
    const c=document.createElement('canvas');
    c.width=w;c.height=h;
    f(c.getContext('2d'),w,h);
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
    return t;
  }
  // Elongated whorls, tapered splits and sun-scoured facets. A single
  // horizontal atlas is sampled at different cut heights by each timber.
  const grain=paint(1536,768,(g,w,h)=>{
    g.fillStyle='#d69a61';g.fillRect(0,0,w,h);
    const knots=[[162,90,38],[1103,151,54],[589,205,30],[854,316,50],[1319,437,57],
      [252,480,41],[683,595,61],[1150,709,30]];
    const curve=(x,y)=>{
      let b=y+5*sin(x*.009+y*.023)+7*sin(x*.0034-y*.031)+3*sin(x*.017+.052*y);
      for(const [cx,cy,r] of knots){
        const t=(b-cy)/r;
        b+=Math.sign(t)*r*.48*Math.exp(-((x-cx)**2/(r*r*3.3)+t*t*.85));
      }
      return b;
    };
    function stroke(x,y,len,k,hue,dy=0){
      g.beginPath();
      const n=Math.ceil(len/11);
      for(const sign of [-1,1])for(let i=0;i<=n;i++){
        const t=sign===1?1-i/n:i/n, u=x+len*t;
        const b=curve(u,y+t*dy)+k*sign*.5*(1+.19*sin(.056*u))*Math.pow(Math.max(0,sin(PI*t)),.66);
        g.lineTo(u,b+rnd()*.95);
      }
      g.fillStyle=hue;g.fill();
    }
    for(let i=0;i<390;i++)stroke(rnd()*1920-420,rnd()*(h+60)-30,110+rnd()*762,
      6+rnd()*39,rnd()>.48?'#733a242c':'#ffe7ae28',rnd()*12-6);
    for(let y=-15;y<h+24;y+=8+rnd()*15) {
      for(let x=-rnd()*480;x<w;){
        const k=1.6+rnd()*5.4,len=125+530*rnd(),dy=rnd()*9-4.5;
        stroke(x,y,len,k,'#55261983',dy);
        stroke(x+8,y+k*.81,len*.89,k*.52,'#ffdb8893',dy);
        x+=len+rnd()*100;
      }
    }
    for(const [x,y,r] of knots){
      for (const [s,hue] of [[1.2,'#783e29'],[1.13,'#fabc7c'],[.94,'#864728'],[.70,'#c47743'],[.45,'#693724']]){
        g.beginPath();g.ellipse(x+10*s,y,r*s,.39*r*s,.105,0,tau);
        g.fillStyle=hue;g.fill();
      }
    }
    for(let i=0;i<730;i++)stroke(rnd()*w,rnd()*h,16+rnd()*160,1.1+rnd()*2.4,
      rnd()<.54?'#54201973':'#ffe5a19d',6*rnd()-3);
  });
  const end=paint(384,384,(g,w,h)=>{
    g.fillStyle='#d6975d';g.fillRect(0,0,w,h);
    for(let i=0;i<21;i++){
      g.beginPath();
      const radius=6+i*14;
      for(let k=0;k<=100;k++){
        const a=tau*k/100, r=radius*(1+.056*cos(3*a)+.08*sin(5*a+.044*i)) + 2*rnd();
        g.lineTo(160+r*cos(a),197+.91*r*sin(a));
      }
      g.lineJoin='round';g.lineWidth=4+rnd()*7;g.strokeStyle='#95472579';g.stroke();
      g.lineWidth=1.7;g.strokeStyle='#ffcc7f';g.stroke();
    }
    for(let i=0;i<7;i++){
      const a=tau*(i+.22*rnd())/7, d=20+rnd()*125;
      g.beginPath();g.moveTo(160+cos(a)*d,197+sin(a)*d);
      for(const [k,f] of [[9,.47],[4,.58],[13,.55],[15,1.1],[2,1.1]]) {
        const t=d+(300-d)*f;g.lineTo(160+cos(a)*t+k*sin(a),197+sin(a)*t-k*cos(a));
      }
      g.fillStyle='#652f21a3';g.fill();
    }
  });
  const materials=[];
  function mat(name,metalness,roughness,map=null){
    const m={name,p:[],c:[],uv:[],finish:new THREE.MeshStandardMaterial({
      name,map,metalness,roughness,vertexColors:true,side:THREE.DoubleSide})};
    materials.push(m);return m;
  }
  const wood=mat('Adze-hewn oak • long grain',.01,.74,grain);
  const rings=mat('Oak heartwood • end checks',.02,.81,end);
  const iron=mat('Blacksmith iron • worn edges and oxide',.53,.5);
  const rope=mat('Twisted tarred hemp',.01,.81);
  const slate=0x475666, rust=0x784535, grey=0x81909a, nut=0xb78a61;
  function face(m,pts,colors,uv=null) {
    for(const i of pts.length===4?[0,1,2,0,2,3]:[0,1,2]){
      const p=pts[i],c=Array.isArray(colors)?colors[i]:colors;
      const q=c.isColor?c:col(c);
      m.p.push(p.x,p.y,p.z);m.c.push(q.r,q.g,q.b);
      m.uv.push(...(uv?uv[i]:[p.x+.27*p.z,p.y+.36*p.z]));
    }
  }
  // Cylindrical hardware can be installed on any face of the framing.
  function turn(m,o,axis,profile,n,phase=0) {
    const u=V(1,0,0);
    if(Math.abs(u.dot(axis))>.9)u.set(0,1,0);
    u.addScaledVector(axis,-u.dot(axis)).normalize();
    const v=axis.clone().cross(u);
    const point=(k,i)=>{
      const [t,r]=profile[k],a=phase+tau*i/n;
      return o.clone().addScaledVector(axis,t).addScaledVector(u,cos(a)*r).addScaledVector(v,sin(a)*r);
    };
    for(let i=0;i<n;i++){
      for(let k=0;k<profile.length-1;k++){
        const c=profile[k][2];
        face(m,[point(k,i),point(k,i+1),point(k+1,i+1),point(k+1,i)],col(c,.9+.16*rnd()));
      }
      const e=profile.length-1;
      face(m,[o.clone().addScaledVector(axis,profile[0][0]),point(0,i+1),point(0,i)],profile[0][2]);
      face(m,[o.clone().addScaledVector(axis,profile[e][0]),point(e,i),point(e,i+1)],profile[e][2]);
    }
  }
  function peg(x,y,z,d,r=.063,washer=true,angle=0) {
    const o=V(x,y,z),axis=V(0,0,d);
    if(washer)turn(iron,o,axis,[[-.008,r*1.75,rust],[.006,r*1.85,slate],
      [.019,r*1.85,grey],[.026,r*1.68,slate]],4,PI/4+angle*d);
    const h=washer ? .024 : 0;
    turn(iron,o,axis,[[h-.004,r*1.13,0x322e2b],[h+.011,r*1.1,nut],[h+.031,r,0xcc9c69],
      [h+.048,r*.67,0x947155]],8,PI/8);
  }
  // Square timbers are built as a number of hand-cut sections. Enlarging a
  // chamfer locally removes a chip instead of painting one onto a flat side.
  function timber(cx,cy,z,angle,length,height,depth,tint,u0,cap=false) {
    const c=cos(angle),s=sin(angle),h=height*.5,d=depth*.5;
    const pos=(x,y,v)=>V(cx+c*x-s*y,cy+s*x+c*y,z+v);
    const b=cap ? .035 : .020;
    const path=cap?[0,.008,.12,.21,.219,.237,.36,.368,.382,.62,.645,.654,.782,.796,.81,.992,1]:
      [0,.007,.213,.374,.39,.41,.58,.711,.72,.728,.91,.993,1];
    const sections=path.map((t,k)=>{
      const i=(k===0||k===path.length-1)?b*.65:0;
      const a=h-i,f=d-i;
      const n=(cap?[4,7,10,13]:[4,8]).includes(k);
      const e=b*(n?2.13:.93+.26*rnd());
      const cut=(!n||k%2)?b:e;
      const p=[[a,f-e],[a-e,f],[-a+cut,f],[-a,f-cut],[-a,-f+b],[-a+b,-f],
        [a-b,-f],[a,-f+b]];
      return p.map(([y,v])=>pos((t-.5)*length,y,v));
    });
    const span=cap ? .315 : .213;
    for(let k=0;k<path.length-1;k++)for(let i=0;i<8;i++){
      const j=(i+1)%8;
      const v=u0+(i%4)*.116;
      const shades=[1.19,1,.96,.75,.84,.94,1.09,1.12];
      const shade=shades[i], tone=(l,top)=>{
        let t=path[l],f=(.91+.065*sin(13*t)+.034*cos(31*t))*(top?1.08:.9);
        if(cap)f*=1-.2*Math.exp(-(((Math.abs(t-.5)-.309)/.048)**2));
        return col(tint,f*shade*(l===0||l===path.length-1?1.28:1));
      };
      const u=k=>.018+path[k]*.963;
      const points=[sections[k][i],sections[k][j],sections[k+1][j],sections[k+1][i]];
      // Planar UVs keep the fibres straight across a missing chip.
      const tex=points.map((p,o)=>{
        const y=-(p.x-cx)*s+(p.y-cy)*c;
        let t=.5+y/height;
        if(i===3||i===7)t=.5+(p.z-z)/depth;
        if(i%2===0)t=(o===0||o===3) ? .17 : 0;
        return [u(o<2?k:k+1),v+span*t];
      });
      face(wood,points,
        [tone(k,true),tone(k,false),tone(k+1,false),tone(k+1,true)],
        tex);
    }
    for(const side of [-1,1]) {
      const centre=pos(length*.5*side,0,0),a=side===1?sections[sections.length-1]:sections[0];
      const uv=p=>[(p.z-centre.z)/depth+.5,((p.x-centre.x)*-s+(p.y-centre.y)*c)/height+.5];
      for(let i=0;i<8;i++){
        const f=side>0?[centre,a[i],a[(i+1)%8]]:[centre,a[(i+1)%8],a[i]];
        face(rings,f,col(tint,1.03),f.map(uv));
      }
    }
  }
  timber(0,2.387,0,0,3.8,.414,.617,0xd3d4d6,.014,true);
  const offset=y=>1.39-.105*y;
  const centre=(dir,y)=>V(dir*offset(y),y,0);
  const rad=y=>.267-y*.016;
  for(const dir of [-1,1]){
    // Slightly splayed peeled piles. Their lower, damp ends are stained
    // olive brown, with an irregular tide line below the bottom collars.
    const profile=[[0,0x564240],[.084,0x655448],[.188,0x807353],[.272,0x819354],
      [.342,0xa59f64],[.401,0xd1c385],[.54,0xc19a7f],[.94,0xe4c6ab],[1.35,0xd5b9a0],
      [1.65,0xe0b999],[1.965,0xb88f77],[2.19,0x977467]];
    const n=12, variation=Array.from({length:n},()=>.962+rnd()*.078);
    const rr=profile.map(([y,hue],k)=>variation.map((f,i)=>{
      const a=tau*(i+.5)/n+.026*sin(k*.7);
      const r=f*rad(y);
      const rise=(k>0&&k<6) ? .039*sin(3*a+dir)+.016*cos(4*a) : 0;
      const p=centre(dir,y).add(V(r*sin(a),rise,r*cos(a)));
      return {p,c:col(hue,.88+.21*rnd())};
    }));
    for(let k=0;k<profile.length-1;k++)for(let i=0;i<n;i++){
      const j=(i+1)%n;
      const q=[rr[k][i],rr[k][j],rr[k+1][j],rr[k+1][i]];
      const v=(k)=>dir>0 ? .024+profile[k][0]*.43 : .965-profile[k][0]*.40;
      const u=(i)=>dir>0 ? .03+i/n*.94 : .177+i/n*.70;
      face(wood,q.map(r=>r.p),q.map(r=>r.c),[[v(k),u(i)],[v(k),u(i+1)],[v(k+1),u(i+1)],[v(k+1),u(i)]]);
    }
    for(const k of [0,rr.length-1]) {
      const y=profile[k][0],o=centre(dir,y);
      for(let i=0;i<n;i++) {
        const q=[o,rr[k][i].p,rr[k][(i+1)%n].p];if(!k)q.reverse();
        face(rings,q,k?0xbd9273:0x69594c,q.map(p=>[.5+(p.x-o.x)*1.67,.5+p.z*1.67]));
      }
    }
    const axis=V(-dir*.105,1,0).normalize();
    const base=centre(dir,.489);
    turn(iron,base,axis,[[-.069,.257,rust],[-.058,.276,slate],[.047,.276,grey],[.064,.26,slate]],12,PI/12);
    for(const s of [-1,1])peg(base.x,base.y,.268*s,s,.033,false);
    // Each turn of the lashing has three twisted strands of spun hemp.
    for(let wrap=0;wrap<3;wrap++){
      const y=2.021+wrap*.054;
      const o=centre(dir,y);
      for(let strand=0;strand<3;strand++){
        const center=Array.from({length:73},(_,i)=>{
          const t=tau*i/72,phase=t*12+tau*strand/3+wrap*1.37;
          const r=rad(y)+.012+.012*cos(phase);
          return o.clone().add(V(r*sin(t),.012*sin(phase)+.024*dir*sin(t)+.004*cos(2*t),r*cos(t)));
        });
        const row=center.map((p,i)=>{
          const a=tau*i/72,normal=V(sin(a),0,cos(a));
          const tangent=center[(i+1)%72].clone().sub(center[(i+71)%72]).normalize();
          const binormal=tangent.clone().cross(normal).normalize();
          normal.crossVectors(binormal,tangent).normalize();
          return Array.from({length:5},(_,j)=>{
            const t=tau*j/5;
            return p.clone().addScaledVector(normal,.0135*cos(t)).addScaledVector(binormal,.0135*sin(t));
          });
        });
        for(let i=0;i<72;i++)for(let j=0;j<5;j++){
          const k=(j+1)%5;
          face(rope,[row[i][j],row[i][k],row[i+1][k],row[i+1][j]],
            col([0xc58d49,0xdeaf72,0xd29b5a][strand],.85+.1*wrap));
        }
      }
    }
    // Recessed iron straps run around the cap beside each bearing.
    const sx=1.518*dir;
    const strip=[[-.303,.187],[-.284,.212],[.284,.212],[.303,.187],[.315,.166],
      [.315,-.166],[.279,-.213],[-.279,-.213],[-.315,-.166],[-.315,.166]];
    const bands=[[-.081,.940],[-.076,.996],[-.064,1.011],[.064,1.011],[.076,.996],[.081,.940]];
    for(let i=0;i<strip.length;i++)for(let j=0;j<bands.length-1;j++){
      const p=(k,l)=>{
        const [z,y]=strip[k%strip.length],[x,f]=bands[l];
        return V(sx+x,Math.min(2.60,2.39+y*f),z*f);
      };
      face(iron,[p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1)],[rust,grey,slate,grey,rust][j]);
    }
    for(const s of [-1,1]) {
      for(const y of [2.304,2.474])peg(sx,y,s*.317,s,.033,false);
      peg(1.148*dir,2.38,s*.309,s,.058,true,.038*dir);
    }
  }
  // Fore and aft braces are through-bolted into the piles. A central
  // spacer carries the tie bolt where the two diagonals cross.
  const rise=.99, span=offset(1.274)*2;
  const theta=Math.atan2(rise,span),length=Math.hypot(span,rise)+.48;
  for(const s of [-1,1]) {
    timber(0,1.274,s*.286,s*theta,length,.268,.145,s===1?0xe4c9ac:0xb39d91,s===1 ? .29 : .089);
    for (const d of [-1,1]) {
      const y=1.274+s*d*rise*.5;
      peg(d*span/2,y,s*.359,s,.056,true,s*theta);
    }
    peg(0,1.274,s*.359,s,.062,true,.12);
  }
  turn(iron,V(0,1.274,0),V(0,0,1),[[-.225,.124,slate],[-.18,.124,grey],
    [-.166,.106,0x654e3e],[.166,.106,grey],[.18,.124,slate],[.225,.124,slate]],10);
  for(const m of materials){
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(m.p,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(m.c,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(m.uv,2));
    geo.computeVertexNormals();
    const mesh=new THREE.Mesh(geo,m.finish);
    mesh.name=m.name;pier.add(mesh);
  }
  return pier;
}

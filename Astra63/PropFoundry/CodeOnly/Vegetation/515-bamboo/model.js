import * as THREE from 'three';

// 대나무 군락. The base of the stand, rather than its canopy, is at the origin.
export const view=[.095,.142,1];

export function createProp(){
  const group=new THREE.Group();group.name='대나무 군락';
  const {sin,cos,PI,abs,pow,min,max}=Math,TAU=PI*2;
  let seed=5150001;
  const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const rand=(a,b)=>a+(b-a)*random();
  const V=(...p)=>new THREE.Vector3(...p),up=V(0,1,0);
  const along=(a,b,d)=>a.clone().addScaledVector(b,d);
  const radial=a=>V(sin(a),0,cos(a));
  const tint=(c,k)=>(c.isColor?c.clone():new THREE.Color(c)).multiplyScalar(k);
  const lerp=(a,b,t)=>tint(a,1).lerp(tint(b,1),min(1,max(0,t)));
  const parts=[];
  function material(name,options={}){
    const mat=new THREE.MeshStandardMaterial({name,vertexColors:true,roughness:.79,...options});
    const buffers={mat,pos:[],rgb:[],uv:[],wind:[],idx:[]};
    parts.push(buffers);return buffers;
  }
  // Very fine longitudinal fibres on the culm. Nodes and the changing
  // colours along the stem are formed by the rings of the mesh itself.
  function fibreMap(){
    const canvas=document.createElement('canvas');
    canvas.width=256;canvas.height=512;
    const g=canvas.getContext('2d');
    g.fillStyle='#f3f3ec';g.fillRect(0,0,256,512);
    for(let i=0;i<105;i++){
      const x=random()*256,y=rand(-194,380);
      g.fillStyle=i%3===0?'rgba(255,255,249,.49)':'rgba(67,71,28,'+rand(.031,.115)+')';
      g.fillRect(x,y,rand(.72,5.6),rand(75,351));
    }
    for(let i=0;i<42;i++){
      const x=rand(0,256),y=rand(0,512),r=rand(1.1,4.25);
      g.fillStyle='rgba(85,87,44,.081)';
      g.beginPath();g.ellipse(x,y,r,r*rand(.88,2.4),.03,0,TAU);g.fill();
    }
    const tex=new THREE.CanvasTexture(canvas);
    tex.name='Bamboo fibres';tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
    tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
    return tex;
  }
  const wood=material('Waxed green bamboo and pale node rings',{map:fibreMap(),roughness:.58});
  const twig=material('Golden green branch wood');
  const leaf=material('Folded lanceolate bamboo leaves',{side:THREE.DoubleSide,roughness:.71});
  const husk=material('Copper and straw coloured culm sheaths',{side:THREE.DoubleSide});

  function patch(b,m,n,fn,reverse=false){
    const o=b.pos.length/3;
    for(let i=0;i<=m;i++)for(let j=0;j<=n;j++){
      const [p,c,w,u=j/n,v=i/m]=fn(j/n,i/m,i,j);
      b.pos.push(p.x,p.y,p.z);b.rgb.push(c.r,c.g,c.b);
      b.uv.push(u,v);b.wind.push(min(1,max(0,w)));
      if(i===m||j===n)continue;
      const a=o+i*(n+1)+j,d=a+n+1;
      if(reverse)b.idx.push(a,d,a+1,a+1,d,d+1);
      else b.idx.push(a,a+1,d,d,a+1,d+1);
    }
  }
  // Small convex leafy blades bend along their midrib and twist a little
  // toward the tip. Leaf bases have the exact wind weight of their twig.
  function blade(origin,angle,length,width,rise,bend,baseWeight,sun,colour){
    const forward=radial(angle),side=radial(angle+PI*.5);
    const roll=rand(.41,1.27)*(random()>.5?1:-1);
    const drift=rand(-.249,.251),taper=rand(-.43,.45);
    const values=[0,.207,.491,.773,1],widths=[.064,.794,1,.552,.006];
    const lower=lerp(0x144f42,0x578b36,sun);
    const fresh=lerp(0x25875f,0xa2c937,sun);
    const key=lerp(fresh,0xecd24f,colour);
    const tip=lerp(key,0xfce575,.254);
    const tones=[lower,lerp(lower,key,.56),key,lerp(key,tip,.46),tip];
    const endWeight=rand(.87,1);
    patch(leaf,4,2,(u,v,i,j)=>{
      const t=values[i],s=2*u-1;
      const p=along(origin,forward,t*length);
      p.y+=length*(rise*t-bend*t*t*(.67+.33*t));
      p.addScaledVector(side,drift*length*t*t);
      const slope=rise-bend*(1.34*t+.99*t*t);
      const longitudinal=forward.clone().addScaledVector(up,slope).addScaledVector(side,2*drift*t).normalize();
      const right=V().crossVectors(up,longitudinal).normalize().applyAxisAngle(longitudinal,roll+t*taper);
      const normal=V().crossVectors(longitudinal,right).normalize();
      p.addScaledVector(right,s*width*widths[i]*.5);
      if(j===1)p.addScaledVector(normal,width*widths[i]*.146);
      const f=j===1?1.18:j===0?.754:.946;
      return [p,tint(tones[i],f),baseWeight+(endWeight-baseWeight)*t*t];
    },true);
  }
  // A tapered branch reaches its own tips through a short sequence of
  // elbows. Frames are kept perpendicular even where a branch dips back.
  function taper(points,radii,weights,n=4){
    const fs=points.map((p,i)=>{
      const tangent=points[min(i+1,points.length-1)].clone().sub(points[max(i-1,0)]).normalize();
      const right=V().crossVectors(tangent,V(0,0,1)).normalize();
      return [right,V().crossVectors(right,tangent).normalize()];
    });
    patch(twig,points.length-1,n,(u,v,i)=>{
      const [x,z]=fs[i],a=TAU*u;
      const p=along(points[i],x,sin(a)*radii[i]).addScaledVector(z,cos(a)*radii[i]);
      return [p,tint(lerp(0x57602b,0xa5a740,v),.85+.14*cos(a)),weights[i]];
    });
  }
  function spray(start,a,size,incline,weight,light,count){
    const length=rand(.247,.418)*size;
    const arc=rand(-.31,.29),sag=rand(.176,.36);
    const pts=[],weights=[],radii=[];
    for(let i=0;i<=count;i++){
      const f=i/count;
      const p=along(start,radial(a+arc*f),length*f);
      p.y+=length*(incline*f-sag*f*f);
      pts.push(p);weights.push(weight+.096*f);radii.push((.0071-.0051*f)*size);
    }
    taper(pts,radii,weights,3);
    const gold=random()<.09;
    const sign=random()>.5?1:-1;
    for(let j=1;j<=count;j++){
      const side=j%2===0?-sign:sign;
      const f=j/count;
      const yaw=a+arc*f+side*rand(.87,1.68)*(1.31-f);
      const len=rand(.335,.484)*size*(1.07-.217*f);
      const rise=rand(.024,.73)+.521*incline-.31+.29*f;
      const bend=rand(.354,.861)+.20*(1-f);
      blade(pts[j],yaw,len,len*rand(.154,.238),rise,bend,weights[j],
        light+rand(-.214,.238),gold?rand(.165,.52):0);
    }
  }
  function branch(base,angle,scale,wind,sun,paired=true){
    const shoulder=rand(.57,1.25),curve=rand(-.167,.169);
    const points=[],radii=[],weights=[];
    for(let i=0;i<=4;i++){
      const t=i/4;
      const p=along(base,radial(angle+curve*t),(.439*t+.074*t*t)*scale);
      p.y+=scale*(.528*shoulder*t-.219*t*t);
      points.push(p);weights.push(wind+.121*t);radii.push(scale*(.019-.0107*t));
    }
    taper(points,radii,weights,5);
    const s=random()>.5?1:-1;
    spray(points[4],angle-.268*s,scale,rand(.012,.55),weights[4],sun,6);
    if(paired)spray(points[2],angle+s*rand(.69,1.37),.893*scale,rand(.32,.995),weights[2],sun-.04,5);
    const previous=seed;
    for(const i of [2,3]){
      const direction=angle+(i===2?-s:s)*rand(.69,1.66);
      const size=rand(.181,.301)*scale;
      blade(points[i],direction,size,size*.21,rand(.38,1.11),rand(.69,1.02),weights[i],sun*.62,.02);
    }
    seed=previous;
  }
  // A residual dry sheath springs away from the node before rolling over.
  function sheath(p,r,a,h,weight){
    patch(husk,4,3,(u,v,i)=>{
      const f=[.01,.231,.478,.801,1][i];
      const reach=[.992,1.09,1.314,1.64,1.747][i];
      const angle=a+(u-.5)*1.83*(1-.97*f)+.557*f;
      const q=along(p,radial(angle),r*reach);
      q.y+=h*(f-.338*f*f*f);
      const c=lerp(0x8e5f2d,0xeac26a,.15+.85*v);
      return [q,tint(c,.766+.33*u),weight+.096*f];
    });
  }
  // Internodes are shorter at both ends and narrow rapidly in the crown.
  // [base X, base Z, height, lean X, lean Z, radius, nodes, branch nodes,
  // initial branch bearing, colour bias, bow]
  const canes=[
    [-.439,-.187,4.412,-.724,-.221,.067,11,[4,7,9,10],-1.66,.25,-.077],
    [-.174,.197,5.419,.138,.124,.079,13,[4,7,10,12],-1.036,.40,-.159],
    [.089,-.376,4.881,.691,-.337,.071,12,[4,7,9,11],1.866,-.106,.108],
    [.385,.236,3.879,.503,.213,.068,10,[3,6,8,9],1.261,.574,.076],
    [.577,-.247,3.176,.967,-.284,.053,9,[3,6,8],1.046,.241,-.016],
    [-.595,.267,2.446,-.54,.27,.052,7,[3,5],-1.171,.46,.029]
  ];
  for(const [x,z,height,dx,dz,r,n,branches,first,colour,bow] of canes){
    const top=lerp(0x538d40,0xb1b544,colour);
    const lower=lerp(0x175947,0x507f32,colour);
    const point=t=>V(x+dx*t*(.49+.51*t)+bow*sin(PI*t),height*t,z+dz*t+.052*sin(PI*t));
    const radius=t=>r*(1-.436*t-.488*t**5);
    const weight=t=>.444*pow(t,1.765);
    const stations=Array.from({length:n+1},(_,i)=>i/n-.032*sin(i/n*TAU));
    const rings=[[0,1.093,0x524621,0],[.014/height,1.038,lower,.036]];
    for(let i=0;i<n;i++){
      const y0=stations[i],y1=stations[i+1];
      const c=lerp(lower,top,y1*.717+.126+rand(-.076,.088));
      const k=max(.27,radius(y1)/r)/height;
      rings.push([y0*.46+y1*.54,.982,c,.496],
        [y1-.024*k,1.026,tint(c,.674),.904],
        [y1-.014*k,1.128,lerp(0xb8a254,0xe9d389,y1*.663),.943],
        [y1-.003*k,1.125,0x79752e,.978],
        [y1,1.01,tint(c,.512),.995]);
      if(i<n-1)rings.push([y1+.014*k,1.001,lerp(c,0xa7b952,.41),.022]);
    }
    const phase=random()*TAU;
    patch(wood,rings.length-1,8,(u,v,i)=>{
      const [t,scale,c,tex]=rings[i],a=TAU*u+phase;
      const p=along(point(t),radial(a),radius(t)*scale*(1+.021*cos(3*a+.469*t)));
      const val=.904+.11*sin(a*2.017)+.106*cos(3*a+t);
      return [p,tint(c,val),weight(t),u+.224*phase,tex];
    });
    // Close the basal scar and the narrow green tip.
    for(const t of [0,1])patch(wood,1,8,(u,v)=>{
      const p=along(point(t),radial(TAU*u+phase),radius(t)*(1-v*.999)*(t?1.01:1.093));
      return [p,tint(t?0x7e9734:0x433322,.782+.21*v),weight(t)];
    },t===0);
    for(let j=0;j<branches.length;j++){
      const index=branches[j],t=stations[index];
      const side=j%2?PI:0;
      const a=first+side+rand(-.41,.43);
      const scale=rand(.894,1.15)*(1.124-.206*t)*min(1,height*.312);
      const sun=rand(.07,.29)+.431*t+colour*.22;
      branch(along(point(t),radial(a),radius(t)*.891),a,scale,weight(t),sun,j%3!==1);
      if(j===0||j===2)sheath(point(t),radius(t),a-.408,rand(.075,.164),weight(t));
    }
    for(const side of [-1,1]){
      const t=side===1?1:stations[n-1];
      spray(point(t),first+side*1.347,rand(.71,.944),side===1?1.134:.578,weight(t),.71,5);
    }
    if(height<4)sheath(point(stations[1]),radius(stations[1]),rand(-1.22,1.49),.263,weight(stations[1]));
  }
  // Young, still tightly furled bamboo shoots. Their alternating warm
  // sheaths are widest at the collar and expose narrow green tips.
  function shoot(x,z,h,r,lean){
    const P=t=>V(x+lean*t*t,h*t,z-.057*t);
    const R=t=>r*(1-.45*t-.538*t*t);
    patch(husk,9,9,(u,v)=>{
      const p=along(P(v),radial(TAU*u),R(v));
      return [p,lerp(0x6f3a22,0xa3a53a,v),.102*v*v];
    });
    for(let j=0;j<8;j++){
      const f=j*.114,phase=j*2.957;
      patch(husk,4,6,(u,v,i)=>{
        const a=phase+(2*u-1)*2.458*(1-.992*v);
        const t=f+v*min(.37-.082*f,1.003-f);
        const k=[.994,1.039,1.135,1.345,1.642][i];
        const p=along(P(t),radial(a),R(t)*k);
        const blade=lerp(0x833d25,0xceb456,t*.68+.37*v+.078*(j%2));
        const edge=i===4?0x85a833:blade;
        return [p,lerp(edge,0xf8d68c,pow(abs(2*u-1),7)*.711),.114*t*t+.036*v*v];
      });
    }
    for(let j=0;j<3;j++){
      blade(P(.938),TAU*j/3,.081,.022,rand(1.35,2.46),.641,.167,.712,0);
    }
  }
  shoot(.074,.474,.772,.104,.028);
  shoot(-.771,-.03,.45,.081,-.072);

  for(const b of parts){
    const geom=new THREE.BufferGeometry();
    geom.setAttribute('position',new THREE.Float32BufferAttribute(b.pos,3));
    geom.setAttribute('color',new THREE.Float32BufferAttribute(b.rgb,3));
    geom.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    geom.setAttribute('windWeight',new THREE.Float32BufferAttribute(b.wind,1));
    geom.setIndex(b.idx);geom.computeVertexNormals();
    const mesh=new THREE.Mesh(geom,b.mat);mesh.name=b.mat.name;group.add(mesh);
  }
  return group;
}

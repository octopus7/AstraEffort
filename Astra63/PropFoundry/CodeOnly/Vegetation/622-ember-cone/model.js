import * as THREE from 'three';

// 불씨를 품은 솔방울 • Ground pivot at the snapped peduncle.
// Model dimensions below are in millimetres, exported in metres.
export const view = [.37,.53,1];

export function createProp(){
  const group=new THREE.Group();
  group.name='불씨를 품은 솔방울';
  const {sin,cos,exp,pow}=Math, TAU=2*Math.PI;
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const C=hex=>new THREE.Color(hex);
  const radial=a=>V(cos(a),0,sin(a));
  const up=V(0,1,0);
  const lerp=(a,b,t)=>a+(b-a)*t;
  const clamp=t=>Math.max(0,Math.min(1,t));
  let seed=622536;
  function rand(a,b){
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    return lerp(a,b,seed/4294967296);
  }
  const pick=list=>list[Math.floor(rand(0,list.length))];
  const mesh=()=>({p:[],c:[],uv:[],wind:[],f:[]});
  const bark=mesh(), flesh=mesh(), coals=mesh(), fire=mesh();
  function pt(b,p,c,u,v,w=0){
    b.p.push(.001*p.x,.001*p.y,.001*p.z);
    b.c.push(c.r,c.g,c.b);
    b.uv.push(u,v);b.wind.push(clamp(w));
    return b.wind.length-1;
  }
  function join(b,a,d,flip=false){
    for(let i=0;i<a.length-1;i++){
      if(flip)b.f.push(a[i],a[i+1],d[i],d[i],a[i+1],d[i+1]);
      else b.f.push(a[i],d[i],a[i+1],d[i],d[i+1],a[i+1]);
    }
  }
  function finish(b,name,properties){
    const g=new THREE.BufferGeometry();
    for(const [key,arr,n] of [['position',b.p,3],['color',b.c,3],['uv',b.uv,2],['windWeight',b.wind,1]])
      g.setAttribute(key,new THREE.Float32BufferAttribute(arr,n));
    g.setIndex(b.f);g.computeVertexNormals();
    const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({name,vertexColors:true,...properties}));
    m.name=name;group.add(m);
  }
  // The pine's axis bows slightly towards the crown. The inner coal is exposed
  // through one wider, curling opening in the scales.
  const axis=y=>V(5.3*sin(y/53)*y/190,y,2.5*sin(.046*y)*y/190);
  function hub(y,r,a){
    const d=r*(1+.042*sin(5*a+y*.037)+.025*cos(3*a-y*.028)+.014*sin(9*a-y*.09));
    return axis(y).addScaledVector(radial(a),d);
  }
  function spindle(b,rings,n,scorch=false){
    let last;
    for(let i=0;i<rings.length;i++){
      const [y,r,color]=rings[i],row=[];
      for(let j=0;j<=n;j++){
        const a=TAU*j/n+.0018*y;
        const p=hub(y,r,a);
        if(i>0&&i<rings.length-1)p.y+=sin(a*4+y*.031)*1.3;
        const v=.88+.09*sin(7*a+y*.062)+.11*cos(3*a-y*.044);
        const c=C(color).multiplyScalar(v);
        if(scorch)c.lerp(C('#ffdf71'),.32*pow(.5+.5*cos(5*a+y*.048),4));
        row.push(pt(b,p,c,j/n,i/(rings.length-1)));
      }
      if(last)join(b,last,row);
      if(i===0||i===rings.length-1){
        const center=pt(b,axis(y),C(color),.5,.5);
        for(let j=0;j<n;j++)i?b.f.push(center,row[j+1],row[j]):b.f.push(center,row[j],row[j+1]);
      }
      last=row;
    }
  }
  spindle(bark,[[0,10,'#332329'],[1,12,'#503029'],[6,13,'#653627'],[11,21,'#46212a'],[24,20,'#3a2530'],[40,14,'#562a28']],16);
  spindle(coals,[[21,13,'#771f13'],[38,19,'#b53312'],[65,23,'#fc4910'],[91,26,'#fc6812'],[114,29,'#f9831c'],
    [134,29,'#ffb933'],[150,25,'#ffde6c'],[163,21,'#ffbd30'],[173,15,'#f89011'],[182,7,'#f5670e'],[184,2,'#dc4f11']],24,true);

  // Dark cooling flakes on the glowing heart, separated by narrow, irregular seams.
  function coalCrust(y,r,h,n,phase,rise){
    for(let i=0;i<n;i++){
      const a=TAU*(i+.5)/n+phase,w=TAU/n*.49;
      const cy=y+rand(-1.1,1.1);
      const rim=[[-.97,-.62],[-.02,-1.01],[.86,-.83],[.91,.21],[.57,.98],[-.56,.94],[-.98,.43]];
      const tone=C(pick(['#7e211a','#95301b','#641e1d','#7e241a','#ab3514']));
      const mid=pt(bark,hub(cy,r+3.3,a),tone,.5,.5);
      const edge=rim.map(([u,v])=>{
        const ry=cy+h*v;
        const p=hub(ry,r+v*rise+.95,a+w*u+.08*v+.056*sin(8*u+3*cy+i));
        return pt(bark,p,C('#d9460b'),.5+.5*u,.5+.5*v);
      });
      for(let j=0;j<edge.length;j++)bark.f.push(mid,edge[(j+1)%edge.length],edge[j]);
    }
  }
  coalCrust(38,19,10,7,.66,1.9);
  coalCrust(59,22.5,11,8,.14,1.6);
  coalCrust(78,24,10,8,.76,1.3);
  coalCrust(95,26.5,11,9,.42,1.4);
  coalCrust(116,29,12,10,.23,.7);
  coalCrust(140,27.4,10,9,.43,-2.7);
  coalCrust(159,22.3,9,7,.15,-3.4);
  coalCrust(173,14.6,6.8,6,.64,-5.7);

  // A scale starts as a thin, cupped spoon. Its end thickens into a faceted
  // apophysis and a short, backwards-pointing umbo, as on a mature pine cone.
  const stations=[0,.24,.47,.695,.865,1];
  const spread=[.23,.49,.79,.977,1,.77];
  const widths=[-1,-.79,-.27,0,.27,.79,1];
  const outer=['#972e10','#6d2520','#352031','#302236','#4d2e2e','#804729'];
  const inner=['#fa7417','#cf4f16','#ab3c15','#903019','#a54c23','#dd8740'];
  const count=61;
  for(let k=0;k<count;k++){
    const t=k/(count-1),a=2.39996322972865*k+.17+rand(-.047,.047);
    const arch=pow(Math.max(.0001,sin(Math.PI*t)),.69);
    const expose=exp(-3.2*(1-cos(a-1.21))-pow((t-.71)/.19,2));
    const opening=exp(-2.6*(1-cos(a-1.21))-pow((t-.85)/.22,2));
    const angle=a+.29*opening*Math.tanh(5*sin(a-1.21))-(k===58?.63:0);
    const f=radial(angle),d=radial(angle+.5*Math.PI);
    const y0=10+132*t, y1=11+179*t+13*arch+5*(1-t)-11*expose-11*opening+rand(-2.1,2.1)+(k===58?6:0);
    const R0=9+10*arch+3*t;
    const R1=23+57*arch*(1.08-.38*t)+6*expose+5*opening+rand(-2.1,2.1);
    const root=axis(y0),L=y1-y0;
    const width=(9.5+18*arch)*rand(.92,1.12)*(1-.06*opening);
    const height=(4.7+3.28*arch)*rand(.87,1.16);
    const tilt=rand(-.16,.16), sweep=rand(-.23,.25);
    const flex=.28+.72*pow(t,1.7),variation=rand(.82,1.12);
    const ridge=rand(-.14,.14);
    const shade=C(pick(['#362839','#403449','#632e28','#412c34']));
    function contour(i,u,top){
      const s=stations[i],z=Math.abs(u);
      const w=u*width*spread[i],lift=2.5+5.7*arch;
      const bend=L*(.69*s+.31*s*s)-lift*sin(s*Math.PI)*(.45+.64*t);
      const length=lerp(R0,R1,s)-s*s*width*(.155*z*z+.059*z);
      const thick=height*(.22+.79*s*s)*(.99-.58*z*z);
      const y=bend+tilt*w+width*(.16*z*z-.053*z)*sin(Math.PI*s)
        +thick*(top?1:-1)+.98*s*(1-z)+s*z*.63*sin(k);
      return root.clone().addScaledVector(f,length).addScaledVector(d,w+s*s*width*sweep)
        .addScaledVector(up,y);
    }
    const tipTop=[],tipBottom=[],edgeL=[],edgeR=[];
    let lastTop,lastBottom;
    for(let i=0;i<stations.length;i++){
      const s=stations[i],topRow=[],bottomRow=[];
      for(let j=0;j<widths.length;j++){
        const u=widths[j],z=Math.abs(u),p=contour(i,u,true),q=contour(i,u,false);
        const value=variation*(.91+.12*sin(k+u*6)+.07*sin(u*12+k));
        const c=C(inner[i]).multiplyScalar(value);
        if(z===1)c.lerp(C('#efb262'),.45*s);
        if(j===3)c.lerp(C('#ffa01f'),.32*(1-s));
        const b=C(outer[i]).lerp(shade,s*.38).multiplyScalar(value);
        if(z===1)b.lerp(C('#c06a33'),s*.43);
        if(j===3)b.multiplyScalar(1.37);
        const wind=flex*s*s;
        topRow.push(pt(flesh,p,c,(u+1)*.5,s,wind));
        bottomRow.push(pt(bark,q,b,(u+1)*.5,s,wind));
        if(i===stations.length-1){tipTop.push(p);tipBottom.push(q);}
        if(j===0||j===widths.length-1){
          const arr=j===0?edgeL:edgeR;
          arr.push([pt(bark,p,C('#cf6e2a').multiplyScalar(.59+.44*s),0,s,wind),
            pt(bark,q,C('#47212c').lerp(C('#80402b'),s),1,s,wind)]);
        }
      }
      if(i){
        join(flesh,lastTop,topRow,true);
        join(bark,lastBottom,bottomRow);
        join(bark,edgeL[i-1],edgeL[i]);
        join(bark,edgeR[i-1],edgeR[i],true);
      }
      lastTop=topRow;lastBottom=bottomRow;
    }
    // A knuckled shield on the end of each scale. Warm margins fade into
    // violet charcoal and there is a pale resinous ridge across the centre.
    const capT=[],capM=[],capB=[];
    const golden=C(pick(['#a85329','#995333','#80402c','#9f5333']));
    for(let j=0;j<widths.length;j++){
      const u=widths[j],z=Math.abs(u);
      const crown=tipBottom[j].clone().lerp(tipTop[j],.54+.08*cos(u*3.1))
        .addScaledVector(f,height*(.12+.81*(1-z)));
      const light=.83+rand(-.10,.08)+.21*(1-z);
      capT.push(pt(bark,tipTop[j],C('#e9a450').multiplyScalar(variation*.77),.5+.5*u,1,flex));
      capB.push(pt(bark,tipBottom[j],shade.clone().lerp(golden,.27).multiplyScalar(light),.5+.5*u,0,flex));
      capM.push(pt(bark,crown,golden.clone().multiplyScalar(light),.5+.5*u,.57,flex));
    }
    join(bark,capB,capM);join(bark,capM,capT);
    bark.f.push(capT[0],capB[0],capM[0],capB[6],capT[6],capM[6]);
    // Linear wood fibres sit just proud of each scale's darker reverse face.
    // Each follows the curvature of its own loft rather than a planar decal.
    for(const j of [1,2,4,5]){
      const c=rand(.72,1.05);
      let prev;
      const dark=j===1||j===4;
      const tone=dark?'#291a2b':'#7f4430';
      for(let i=2;i<6;i++){
        const s=stations[i],pitch=(i===5?.002:i===2?.035:.118);
        const mid=contour(i,widths[j],false).addScaledVector(up,-.14);
        const p=mid.clone().lerp(contour(i,widths[j+1],false),pitch);
        const base=C(tone).multiplyScalar(c*(i===5?1.45:1));
        const row=[pt(bark,mid,base,0,s,flex*s*s),pt(bark,p,base,1,s,flex*s*s)];
        if(prev)join(bark,prev,row);
        prev=row;
      }
    }
    const center=tipBottom[3].clone().lerp(tipTop[3],.62).addScaledVector(f,height*.86);
    const thorn=center.clone().addScaledVector(f,height*.82).addScaledVector(up,height*(.59+.24*t)).addScaledVector(d,ridge*width);
    const nail=pt(bark,thorn,C('#f0a75b'),.5,.9,flex);
    const umbo=[];
    for(let j=0;j<6;j++){
      const a=TAU*j/6;
      const p=center.clone().addScaledVector(d,width*.243*cos(a))
        .addScaledVector(up,height*.49*sin(a)).addScaledVector(f,-height*.53);
      umbo.push(pt(bark,p,C(sin(a)>.03?'#af5a27':'#46232c'),.5+.49*cos(a),.5+.49*sin(a),flex));
    }
    for(let j=0;j<6;j++)bark.f.push(nail,umbo[(j+1)%6],umbo[j]);
    if((k*17)%7<3&&t>.16){
      const j=k%2?1:4;
      const bottom=tipBottom[j],outer=tipBottom[j+1];
      const g=tipTop[j].clone().lerp(bottom,.46).addScaledVector(f,height*(j===1?.33:.78));
      const v=bottom.clone().lerp(outer,.26).addScaledVector(f,.64);
      const w=bottom.clone().lerp(outer,.36+.08*sin(k)).addScaledVector(f,.52);
      const tail=contour(4,widths[j],false).addScaledVector(up,-.31);
      const i0=pt(fire,g,C('#ff8f16'),.5,1,flex);
      const i1=pt(fire,v,C('#ffc13b'),0,.44,flex);
      const i2=pt(fire,w,C('#ff8514'),1,.44,flex);
      const i3=pt(fire,tail,C('#d8550c'),.5,0,.75*flex);
      fire.f.push(i0,i2,i1,i1,i2,i3);
    }
    // Irregular tongues of the ember shine up the grooves on the inside.
    const j=k%3===0?2:4, end=rand(.58,.99);
    const a0=contour(1,widths[j],true).addScaledVector(up,.24);
    const a1=contour(2,widths[j],true).addScaledVector(up,.38);
    const a2=contour(3,widths[j],true).lerp(contour(4,widths[j],true),end).addScaledVector(up,.42);
    const v0=pt(fire,a0,C('#ffaf19'),0,0,.06*flex);
    const v1=pt(fire,a1,C('#ffe06a'),0,.5,.22*flex);
    const v2=pt(fire,a1.clone().addScaledVector(d,width*.093),C('#ffad22'),1,.5,.22*flex);
    const v3=pt(fire,a2,C('#d9400b'),0,1,.64*flex);
    fire.f.push(v0,v2,v1,v1,v2,v3);
  }
  finish(bark,'Fire darkened pine and amber scale tips',{roughness:.76});
  finish(flesh,'Resinous inner bracts',{roughness:.59,emissive:0xc5370c,emissiveIntensity:.14});
  finish(coals,'Cinder heart',{roughness:.68,emissive:0xff5306,emissiveIntensity:1.08});
  finish(fire,'Incandescent resin veins',{roughness:.47,emissive:0xff6205,emissiveIntensity:1.06});
  return group;
}

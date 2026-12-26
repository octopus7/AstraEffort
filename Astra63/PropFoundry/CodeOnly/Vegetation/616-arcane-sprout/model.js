import * as THREE from 'three';

// 나선형 마력 새싹 • a double fiddlehead unfurling from a single root.
// Metres, Y-up. Every folded blade inherits wind motion at its own petiole.
export const view = [.236,.327,1];

export function createProp(){
  const plant=new THREE.Group();
  plant.name='나선형 마력 새싹';
  const P=(x,y,z=0)=>new THREE.Vector3(x,y,z),C=h=>new THREE.Color(h);
  const {sin,cos,pow,PI}=Math,T=2*PI;
  const scale=(c,s)=>c.clone().multiplyScalar(s);
  const mix=(a,b,t)=>a.clone().lerp(b,t);
  const smooth=(x,a,b)=>THREE.MathUtils.smoothstep(x,a,b);
  const lerp=THREE.MathUtils.lerp;
  const Z=P(0,0,1);
  const point=(p,c,w)=>({p,c,w});
  const stalk=[],leaf=[],veins=[],sap=[];
  function quad(buf,a,b,c,d,rev=false){
    if(rev)buf.push(a,d,b,b,d,c);
    else buf.push(a,b,d,b,c,d);
  }
  function stopped(t,colors){
    const x=(colors.length-1)*t;
    const i=Math.min(Math.floor(x),colors.length-2);
    return mix(colors[i],colors[i+1],x-i);
  }
  const stemPalette=[0x242350,0x15496a,0x08706f,0x139976,0x2cc990,0x9aea7d].map(C);
  const filo=C(0x64d9cf),honey=C(0xffca5c);
  // Fluted stems with three living ridges. Slender lines of warm sap divide
  // the blue and green lobes and follow the gradual twist of the scroll.
  function shoot(knots,N,radius,weight,twist=1){
    const curve=new THREE.CatmullRomCurve3(knots);
    curve.arcLengthDivisions=560;
    const frames=curve.computeFrenetFrames(N,false);
    const rings=[], path=[];
    for(let j=0;j<=N;j++){
      const t=j/N,o=curve.getPointAt(t),w=weight(t),R=radius(t),row=[];
      const tint=stopped(t,stemPalette);
      const phase=t*T*twist+.18*sin(t*13);
      const n=frames.normals[j],v=frames.binormals[j];
      const radial=a=>n.clone().multiplyScalar(cos(a+phase)).addScaledVector(v,sin(a+phase));
      path.push({p:o,w,t,R});
      for(let k=0;k<3;k++){
        for(const f of [-.5,-.244,-.082,-.037,.037,.119,.28]){
          const a=T*(k+f)/3;
          const out=radial(a);
          const size=R*(.954+.055*cos(3*a)+.011*cos(a*6));
          let c=scale(tint,(.85+.165*cos(3*a))*(1+.115*out.y));
          if(f<-.08)c.lerp(C(0x273578),.28*(1-t));
          if(Math.abs(f)<.05)c.lerp(filo,.35+.21*t);
          const p=o.clone().addScaledVector(out,size);
          if(w===0)p.y=0;
          row.push(point(p,c,w));
        }
      }
      rings.push(row);
      if(j>0){
        const old=rings[j-1];
        for(let k=0;k<21;k++){
          const l=(k+1)%21;
          quad(stalk,old[k],old[l],row[l],row[k]);
          if(k%7===3){
            const thin=(pt,source,h)=>{
              const q=pt.p.clone().lerp(source.p,-.0095);
              const b=scale(h?mix(filo,honey,smooth(t,.21,.57)):filo,.63+.33*t);
              return point(q,b,source.w);
            };
            const a=thin(old[k],path[j-1],k===3),b=thin(old[l],path[j-1],k===3);
            const c=thin(row[l],path[j],k===3),d=thin(row[k],path[j],k===3);
            quad(veins,a,b,c,d);
          }
        }
      }
    }
    for(const j of [0,N]) {
      const row=rings[j],mid=point(path[j].p,row[0].c,path[j].w);
      for(let i=0;i<21;i++){
        const a=row[i],b=row[(i+1)%21];
        if(j===0)stalk.push(mid,b,a);else stalk.push(mid,a,b);
      }
    }
    // Honey-coloured lenticels are embedded in the skin between sap channels.
    // Find the facing lobe on each curved section, then follow the local twist.
    function lenticels(t,face){
      const m=Math.round(t*N);
      let k=0,best=-Infinity;
      for(const i of [0,1,5,6,7,8,12,13,14,15,19,20]){
        const score=rings[m][i].p.z*face;
        if(score>best){best=score;k=i}
      }
      for(const [step,size] of [[-2,.52],[0,1],[2,.64]]){
        const j=m+step,{p,w,R}=path[j],r=R*size;
        const base=rings[j][k].p;
        const u=base.clone().sub(p).normalize();
        const y=curve.getTangentAt(j/N).normalize();
        const x=y.clone().cross(u).normalize();
        const make=(h,d,a,b)=>point(base.clone().addScaledVector(y,r*h).addScaledVector(x,d*r).addScaledVector(u,a*r),b,w);
        const ring=[make(-.74,0,-.094,honey),make(-.16,.21,.035,honey),make(.18,.16,.035,filo),
                    make(.68,0,-.084,honey),make(.18,-.16,.035,filo),make(-.16,-.21,.035,honey)];
        const apex=make(-.12,0,.155,C(0xfff2ab)),back=make(0,0,-.19,honey);
        for(let i=0;i<6;i++){
          const a=ring[i],b=ring[(i+1)%6];
          sap.push(a,b,apex,b,a,back);
        }
      }
    }
    if(N>80){
      lenticels(.35,1);lenticels(.635,1);
      lenticels(.26,-1);lenticels(.51,-1);
    }else{
      lenticels(.56,1);lenticels(.37,-1);
    }
    return {at:(t)=>({p:curve.getPointAt(t),w:weight(t)}),tip:path[N]};
  }

  // The large frond climbs forward as it turns inward. It finishes in a
  // pendant, pear-shaped seed; the smaller bud curls in the opposite direction.
  const big=[P(0,0),P(-.014,.047,-.005),P(-.029,.087,-.015),
             P(-.018,.116,-.018),P(.032,.151,-.015)];
  for(let i=0;i<=54;i++){
    const t=i/54,a=lerp(-1.10,8.97,t),r=lerp(.152,.016,t);
    big.push(P(.022+r*cos(a),.312+r*sin(a),-.016+t*.047-.018*cos(a)*r/.152));
  }
  const master=shoot(big,97,t=>.0048+.0137*pow(1-t,.65)+.0065*Math.exp(-t*24),t=>.84*pow(t,.87),1.49);
  const joint=master.at(.094);
  const small=[joint.p,P(-.078,.123,.001),P(-.121,.137,.003)];
  for(let i=0;i<=33;i++){
    const t=i/33,a=lerp(-1.73,-9.2,t),r=lerp(.069,.008,t);
    small.push(P(-.132+r*cos(a),.207+r*sin(a),.004+.027*t));
  }
  const side=shoot(small,45,t=>.003+.007*(1-t),t=>lerp(joint.w,.86,t),.65);

  // A folded blade is two distinct painted surfaces sharing a narrow, luminous
  // edge. The central rib lifts into a fine point. Each side grows at its own
  // rate, rolling gently as the leaf narrows.
  const upper=[
    [0x1c3159,0x124666,0x0a766f,0x28a574,0xa3e486],
    [0x312455,0x373174,0x19517c,0x128f9e,0x7adaa2],
    [0x19304b,0x124f58,0x0c7463,0x4bb27b,0xead568]
  ].map(a=>a.map(C));
  const lower=[0x37275c,0x363672,0x295a86,0x26928f,0x77c59b].map(C);
  function blade(start,b,c,d,width,normal,roll,shade=0,detail=2){
    const path=new THREE.CubicBezierCurve3(start.p,b,c,d);
    const n=detail===2?15:detail===1?11:8;
    const us=detail===2?[-1,-.91,-.65,-.31,-.097,0,.097,.31,.65,.91,1]:[-1,-.88,-.23,0,.23,.88,1];
    const skin=[[],[]], frame=[];
    for(let i=0;i<=n;i++){
      const t=i/n, tangent=path.getTangent(t),M=path.getPoint(t);
      const side=normal.clone().cross(tangent).normalize().applyAxisAngle(tangent,roll*(t-.35));
      const up=tangent.clone().cross(side).normalize();
      const s=Math.max(.001,Math.min(.999,t));
      const sw=width*(pow(s,.76)*pow(1-s,1.08)*3.54+.06*pow(1-t,3))*(1+.044*sin(t*16+shade));
      const w=lerp(start.w,1,pow(t,1.23));
      const ucol=stopped(t,upper[shade]),lcol=stopped(t,lower);
      frame.push({M,side,up,sw,w});
      for(let j=0;j<2;j++){
        const row=[];
        for(const u of us){
          const h=Math.abs(u),f=sw*u*(1+.078*u*sin(t*6.7+roll));
          const k=sw*(.128*Math.exp(-10*h)-.24*h+.087*h*h+
            .087*sin(t*8+roll*4+u)*h*h)+.001*(1-t);
          const pos=M.clone().addScaledVector(side,f).addScaledVector(up,k-j*(sw*.042+.00042*(1-t)));
          let tint=scale(j===0?ucol:lcol,1.09-.22*h+.073*sin(u*5+t*9));
          if(h>.895)tint.lerp(filo,(h===1?.38:.18)*(j===0?1:.58));
          if(h===0)tint.lerp(j===0?C(0xa6eac2):C(0x84abbe),.24);
          row.push(point(pos,tint,w));
        }
        skin[j].push(row);
        if(i>0){
          const prev=skin[j][i-1];
          for(let k=1;k<us.length;k++)quad(leaf,prev[k-1],row[k-1],row[k],prev[k],j===1);
        }
      }
      if(i>0){
        for(let k of [0,us.length-1]){
          quad(leaf,skin[0][i-1][k],skin[1][i-1][k],skin[1][i][k],skin[0][i][k],k===0);
        }
      }
    }
    // Follow the triangle grid exactly so the branch veins remain on the folds.
    function sample(t,u){
      const v=t*n,i=Math.min(Math.floor(v),n-1),f=v-i;
      let k=0;while(k<us.length-2 && u>us[k+1])k++;
      const g=(u-us[k])/(us[k+1]-us[k]);
      const q=skin[0];
      const a=q[i][k],b=q[i+1][k],c=q[i+1][k+1],d=q[i][k+1];
      const m=f+g<=1?P(0,0).addScaledVector(a.p,1-f-g).addScaledVector(b.p,f).addScaledVector(d.p,g):
          P(0,0).addScaledVector(c.p,f+g-1).addScaledVector(b.p,1-g).addScaledVector(d.p,1-f);
      m.addScaledVector(frame[i].up,.00029);
      return {p:m,w:lerp(a.w,b.w,f)};
    }
    function streak(path,color){
      let prev;
      for(const [t,u,h] of path){
        const A=sample(t,u-h),B=sample(t,u+h);
        const pair=[point(A.p,color,A.w),point(B.p,color,B.w)];
        if(prev)quad(veins,prev[0],pair[0],pair[1],prev[1]);
        prev=pair;
      }
    }
    for(let i=0;i<n;i++){
      const left=frame[i],right=frame[i+1];
      const a=skin[0][i][(us.length-1)/2],b=skin[0][i+1][(us.length-1)/2];
      const line=(pt,fr,t,s)=>point(pt.p.clone().addScaledVector(fr.up,.0003).addScaledVector(fr.side,s*width*.049*(1-t+.007)),
                  mix(filo,honey,t*.86),pt.w);
      quad(veins,line(a,left,i/n,-1),line(b,right,(i+1)/n,-1),line(b,right,(i+1)/n,1),line(a,left,i/n,1));
    }
    if(detail>0){
      for(const dir of [-1,1]){
        for(let j=0;j<(detail===2?4:2);j++){
          const t=.196+j*.14+.021*dir;
          const samples=[];
          for(let k=0;k<=8;k++){
            const s=k/8;
            samples.push([t+.21*s+.022*s*s,dir*(.044+.77*(1-pow(1-s,1.35))),.023*(1-s)+.0008]);
          }
          streak(samples,mix(ucolor(t),filo,.52));
        }
        if(detail===2)for(const [a,b] of [[.36,.68],[.495,.65],[.617,.54]]){
          streak([[a-.046,b*dir,.002],[a,(b+.04)*dir,.064],[a+.033,(b+.072)*dir,.001]],mix(filo,honey,a*.84));
        }
      }
    }
    function ucolor(t){return stopped(t,upper[shade])}
  }
  // Offset the cotyledons in depth, leaving a clear opening between the curls.
  blade(master.at(.024),P(-.036,.074,-.095),P(-.119,.121,-.144),P(-.156,.101,-.142),.032,P(.18,1,.38),-.38,1,1);
  blade(master.at(.032),P(.016,.083,-.061),P(.106,.114,-.109),P(.112,.139,-.169),.036,P(.3,.97,.19),.73,0,1);
  blade(master.at(.051),P(-.111,.12,.01),P(-.17,.014,.063),P(-.23,.066,.065),.056,P(-.08,.69,.86),-.82,1);
  blade(master.at(.082),P(.061,.178,.025),P(.151,.034,.073),P(.217,.142,.06),.057,P(.09,.71,.96),.9,0);
  blade(master.at(.03),P(.029,.065,.065),P(.034,.078,.142),P(.115,.026,.177),.04,P(-.18,.94,.24),-.36,1);
  blade(master.at(.017),P(-.07,.072,.032),P(-.075,.042,.108),P(-.124,.028,.133),.027,P(-.05,.99,.2),.56,0,1);
  blade(master.at(.193),P(.102,.165,.047),P(.189,.189,.022),P(.218,.237,.005),.028,P(.21,.69,.79),-.91,2,1);
  blade(side.at(.23),P(-.161,.142,-.025),P(-.217,.114,.002),P(-.237,.152,.012),.022,P(-.18,.81,.55),.62,2,1);
  blade(side.at(.44),P(-.203,.217,.017),P(-.221,.241,.026),P(-.21,.262,.016),.010,P(-.36,.2,1),.52,2,0);
  // Short folded leaflets at the crest echo the direction of unfurling.
  blade(master.at(.451),P(.162,.378,-.018),P(.177,.427,-.025),P(.148,.452,-.006),.0185,P(.65,.12,1),-.71,0,1);
  blade(master.at(.527),P(.093,.427,-.019),P(.058,.45,-.026),P(.04,.465,-.011),.014,P(.2,.49,.85),.62,2,0);

  // The terminal seed is held in a three-leaved calyx. Its facets have
  // a hot yellow core fading to orange where it joins the living stem.
  function lantern(origin,dir,length,rad){
    const axis=dir.normalize(),u=axis.clone().cross(Z).normalize(),v=axis.clone().cross(u).normalize();
    const ringDir=a=>u.clone().multiplyScalar(cos(a)).addScaledVector(v,sin(a));
    const rows=[];
    const scaleSeed=[[0,.19,0xc84722],[.18,.63,0xfd7120],[.42,.98,0xff9f18],[.61,1,0xffc226],[.81,.69,0xffe650],[.999,.012,0xfff9d4]];
    const end=origin.p.clone().addScaledVector(axis,length);
    for(let j=0;j<scaleSeed.length;j++){
      const [t,h,b]=scaleSeed[j],row=[];
      for(let i=0;i<10;i++){
        const d=ringDir(T*i/10+t*.45);
        const a=mix(origin.p,end,t).addScaledVector(d,rad*h*(1+.06*cos(PI*i)));
        row.push(point(a,scale(C(b),1+.094*cos(T*i/5)),lerp(origin.w,1,t)));
      }
      if(j>0)for(let i=0;i<10;i++){
        const k=(i+1)%10;
        quad(sap,rows[j-1][i],rows[j-1][k],row[k],row[i]);
      }
      rows.push(row);
    }
    for(let i=0;i<3;i++){
      const s=ringDir(i*T/3+.12),a=origin.p.clone().addScaledVector(s,rad*.18);
      const b=a.clone().addScaledVector(s,rad*.79).addScaledVector(axis,length*.126);
      const c=a.clone().addScaledVector(s,rad*1.14).addScaledVector(axis,length*.47);
      const d=a.clone().addScaledVector(s,rad*.99).addScaledVector(axis,length*(i===1?.64:.49));
      blade({p:a,w:origin.w},b,c,d,rad*.465,s,.53,2,0);
    }
  }
  lantern(master.tip,P(.43,-.85,.21),.047,.017);
  lantern(side.tip,P(.79,.65,.23),.025,.0098);

  for(const [buf,name,rough,emission] of [
    [stalk,'Spiral stalk • blue jade ridges',.57,0x02130d],
    [leaf,'Folded blades • sea glass and indigo',.63,0x010709],
    [veins,'Mint sap channels and gold flecks',.42,0x103529],
    [sap,'Luminous amber seed',.34,0xfe4b09]
  ]){
    const ids=new Map(),pos=[],clr=[],weight=[],uv=[],index=[];
    for(const vertex of buf){
      if(!ids.has(vertex)){
        ids.set(vertex,ids.size);
        const {p,c,w}=vertex;
        pos.push(p.x,p.y,p.z);clr.push(c.r,c.g,c.b);weight.push(w);
        uv.push(.5+1.73*p.x+.68*p.z,.3+1.32*p.y-.82*p.z);
      }
      index.push(ids.get(vertex));
    }
    const g=new THREE.BufferGeometry();
    for(const [attribute,data,n] of [['position',pos,3],['color',clr,3],['uv',uv,2],['windWeight',weight,1]]){
      g.setAttribute(attribute,new THREE.Float32BufferAttribute(data,n));
    }
    g.setIndex(index);g.computeVertexNormals();
    const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:rough,
      emissive:emission,emissiveIntensity:buf===sap?.8:.52,side:THREE.DoubleSide});
    mat.name=name;
    const mesh=new THREE.Mesh(g,mat);mesh.name=name;plant.add(mesh);
  }
  return plant;
}

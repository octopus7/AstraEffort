import * as THREE from 'three';

// 물가 붓꽃 — a single rooted marsh iris clump. Set the origin on damp soil.
export const view=[.30,.535,1];
const {sin,cos,pow,exp,abs,PI}=Math, tau=2*PI;
const V=(...args)=>new THREE.Vector3(...args), C=v=>new THREE.Color(v);
const clamp=x=>Math.max(0,Math.min(1,x));
const gauss=x=>exp(-x*x);
const ramp=(a,b,x)=>{let f=clamp((x-a)/(b-a));return f*f*(3-2*f)};

// The nectary flag and branching brush strokes use the petal's own coordinates.
function signals(){
  const w=192,h=256,data=new Uint8ClampedArray(w*h*4);
  for(let i=0;i<w*h;i++){
    const t=Math.floor(i/w)/h, s=(i%w)/w*2-1;
    const u=s+.018*sin(t*22+s*4)+.014*cos(t*32+s*8);
    const v=Math.atan2(u*.59,t+.115);
    const stria=sin(61*v+1.1*cos(7*t)+.6*sin(v*23))*.5+.5;
    const fine=sin(83*v+1.1*cos(13*t)+t*.33)*.5+.5;
    const brush=sin(15*v+.42*sin(t*11))*.5+.5;
    const light=gauss((t-.52)/.36);
    const edge=ramp(.87,1,abs(s))+.82*ramp(.92,1,t);
    const rays=pow(stria,7)*.6+pow(fine,6)*.23+brush*.19;
    const lines=(1-ramp(.48,.9,t))*rays;
    let r=69+14*light+20*t+51*edge+12*brush-52*lines;
    let g=38+14*light+21*t+46*edge+11*brush-33*lines;
    let b=143+54*light+34*t+23*edge+12*brush-59*lines;
    const white=clamp((1-ramp(.22,.68,t+.19*abs(s)))*(.96-rays*.87)+
      gauss(u/.25)*gauss((t-.31)/.28)*.8);
    r+=(244-r)*white;g+=(229-g)*white;b+=(243-b)*white;
    const stripe=(1-ramp(.145,.235,abs(u)+.018*sin(35*t)))*(1-ramp(.51,.62,t+.42*abs(u)));
    r+=(255-r)*stripe;g+=(110+58*clamp(t*3)-g)*stripe;b+=(12-b)*stripe;
    data.set([r,g,b,255],i*4);
  }
  const tex=new THREE.DataTexture(new Uint8Array(data.buffer),w,h);
  tex.name='Iris • golden flags and indigo veins';
  tex.colorSpace=THREE.SRGBColorSpace;
  tex.magFilter=THREE.LinearFilter;
  tex.minFilter=THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps=true;
  tex.needsUpdate=true;
  return tex;
}
export function createProp(){
  const root=new THREE.Group(); root.name='물가 붓꽃';
  let seed=127620;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const batches=[];
  function palette(name,roughness,map=null){
    const b={name,roughness,map,xyz:[],color:[],uv:[],faces:[]};
    batches.push(b);
    return b;
  }
  const green=palette('Marsh iris • blue-green folded leaves',.63);
  const stems=palette('Marsh iris • stems and papery sheaths',.64);
  const falls=palette('Iris • violet falls with golden nectary signals',.61,signals());
  const petal=palette('Iris • silk standards and crests',.58);
  function grid(batch,n,m,sample) {
    const start=batch.xyz.length/3;
    for(let j=0;j<=m;j++) for(let i=0;i<=n;i++){
      const u=i/n,t=j/m;
      const [p,c]=sample(u,t);
      batch.xyz.push(...p.toArray());batch.color.push(c.r,c.g,c.b);
      batch.uv.push(u,t);
      if(j<m && i<n){
        const k=start+j*(n+1)+i;
        batch.faces.push(k,k+n+1,k+1,k+1,k+n+1,k+n+2);
      }
    }
  }
  function blade(base,angle,length,reach,width,turn,tip,hue,id,lean){
    const outward=V(cos(angle),0,sin(angle));
    const twist=(rand()-.5)*1.15;
    grid(green,4,9,(u,t)=>{
      const s=2*u-1, a=turn+twist*t;
      const taper=(.44+.56*ramp(0,.32,t))*(1-.98*pow(t,4.4));
      const p=base.clone().addScaledVector(outward,reach*(.21*t+.79*t*t));
      p.y+=length*(t-lean*t*t*t);
      const x=s*width*.5*taper, z=(.24-.38*abs(s))*width*taper+.009*t*t*sin(5*t+id);
      p.x+=x*cos(a)-z*sin(a);p.z+=x*sin(a)+z*cos(a);
      const c=C(0x224844).lerp(C(hue),ramp(0,.61,t)).lerp(C(tip),ramp(.46,1,t));
      c.multiplyScalar((s<0?.79:1)*(s===0?1.24:1));
      if(abs(s)===1)c.lerp(C(0xd8dc76),.09+.09*t);
      return [p,c];
    });
  }
  // The short outer blades bow away from the mostly upright sword fan.
  for(let i=0;i<23;i++) {
    const a=i*2.399+.8, r=.012+rand()*.049;
    const low=i<10;
    const start=V(r*cos(a),0,r*sin(a)*.86);
    const reach=(low?.18:.052)+rand()*(low?.124:.144);
    const length=(low?.278:.412)+rand()*(low?.196:.189);
    const width=.025+rand()*.019;
    const hue=[0x43844d,0x629743,0x347c51,0x4a9154,0x51874d][i%5];
    const tip=[0xb0cb58,0x97bc56,0x79b366,0xc0ce65,0x94c14f][i%5];
    blade(start,a,length,reach,width,a*.72+.6,i===5?0xd0a760:tip,hue,i,low?.17+rand()*.30:.04+rand()*.08);
  }
  const stalk=(start,end,bend,r0,r1,shade)=>{
    const path=new THREE.QuadraticBezierCurve3(start,start.clone().lerp(end,.55).add(bend),end);
    grid(stems,7,7,(u,t)=>{
      const a=u*tau,r=r0+(r1-r0)*t;
      const p=path.getPoint(t);
      p.x+=cos(a)*r;p.z+=sin(a)*r;
      const c=C(0x335439).lerp(C(shade),ramp(.01,.83,t)).multiplyScalar(.89+.14*sin(a+.6));
      return [p,c];
    });
    return path;
  };
  function sheath(base,a,h,r,open,dry=false){
    grid(stems,5,6,(u,t)=>{
      const s=2*u-1, ang=a+s*(1.89-1.87*pow(t,2));
      const pad=r*(.57+.56*sin(t*PI));
      const p=base.clone().add(V(pad*cos(ang)+open*t*t*cos(a),h*t,pad*sin(ang)+open*t*t*sin(a)));
      const c=C(0x457b46).lerp(C(dry?0xcdad70:0xabc94f),.17+t*.78);
      c.multiplyScalar(.79+.25*abs(s)+(s>0?.08:.0));
      if(abs(s)>.98)c.lerp(C(0xeedd91),.31);
      return [p,c];
    });
  }
  function bud(base,angle,size,open){
    const top=V(.023*cos(angle),.103,.023*sin(angle)).multiplyScalar(size);
    const stem=stalk(base,base.clone().add(top.clone().multiplyScalar(.64)),V(0,0,0),.005,.006,0x8ba44a);
    for(let k=0;k<3;k++){
      const a=angle+k*2.094;
      grid(petal,4,6,(u,t)=>{
        const ang=a+1.13*t+(u-.5)*2.32;
        const pad=.011*size*(.11+.97*pow(sin(PI*t),.71))*(1+.10*cos(2*ang));
        const p=stem.getPoint(.48).addScaledVector(top,.89*t);
        p.x+=pad*cos(ang);p.z+=pad*sin(ang);
        const c=C(0x473d86).lerp(C(open?0xb09bfc:0x8d85ca),t);
        return [p,c.multiplyScalar(1.12-.46*u)];
      });
    }
    for(let k=0;k<3;k++)sheath(base,angle+2.1*k,(.087+.013*k)*size,.015*size,.011*size,k===1);
  }
  function flower(center,scale,phase,tilt,violet){
    const q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),V(...tilt).normalize());
    function local(a,r,w,y){
      return V(r*cos(a)-w*sin(a),y,r*sin(a)+w*cos(a)).multiplyScalar(scale).applyQuaternion(q).add(center);
    }
    grid(petal,8,5,(u,t)=>{
      const c=C(0x91b442).lerp(C(0x8262da),ramp(.04,.60,t)).lerp(C(0xffca54),ramp(.66,.95,t));
      return [local(u*tau,.001+.009*sin(t*PI),0,.034*t-.014),c];
    });
    for(let k=0;k<3;k++){
      const a=phase+tau*k/3, reach=.093+rand()*.013;
      grid(falls,10,11,(u,v)=>{
        const t=1.41*v-.41*v*v;
        const s=u*2-1;
        const ripple=sin(12*s+8*t+a)+.46*cos(21*s-14*t);
        const width=(.005+.044*ramp(.08,.67,t))*Math.sqrt(1-.999*pow(clamp((t-.74)/.26),2));
        const r=.003+reach*(1.57*t-.60*t*t)+.003*ripple*pow(t,3);
        const y=.042*sin(PI*t)-.023*t+.009*s*s*t+.008*ripple*(t*.34+s*s*.44)*t+
          .004*gauss(s*4)*sin(PI*t)+.007*cos(a+1)*t;
        const p=local(a,r,s*width+.004*sin(PI*t+a)*t,y);
        const c=C(violet).multiplyScalar(.57+.49*ramp(.02,.47,t)+.042*ripple);
        return [p,c];
      });
      const b=a+PI/3, crown=.072+.017*rand();
      grid(petal,6,9,(u,t)=>{
        const s=2*u-1;
        const w=(.004+.016*ramp(.12,.69,t))*(1-.982*pow(t,9));
        const r=.004+.026*t*t+.016*sin(PI*t)-.006*s*s*t+.003*sin(s*7+a)*t;
        const y=crown*(t+.23*sin(PI*t))-.006*s*s*t+.0035*sin(7*s+b)*t*t;
        const p=local(b,r,s*w+.006*t*sin(3*t+a),y);
        const c=C(0x56409f).lerp(C(0x9770ed),ramp(0,.72,t)).lerp(C(0xc7a3f8),ramp(.64,1,t));
        c.multiplyScalar(.90+.13*abs(s)+.088*sin(14*s+3*t));
        if(abs(s)>.97)c.lerp(C(0xf0d4ff),.27);
        return [p,c.multiply(C(violet))];
      });
      grid(petal,6,7,(u,t)=>{
        const s=2*u-1;
        const r=.003+.044*t-.004*s*s*t+.003*t*abs(s);
        const w=s*(.002+.012*pow(t,.71));
        const y=.031*sin(t*1.74)+(.005*abs(s)-.008*gauss(s*4))*t*t+.007*t;
        const c=C(0xf4c948).lerp(C(0xf0e5ff),ramp(.19,.59,t)).lerp(C(0xc0a4ff),ramp(.76,1,t));
        return [local(a,r,w,y),c.multiplyScalar(.83+.17*abs(s))];
      });
    }
  }
  const heads=[
    [V(-.073,.706,-.032),1.14,.50,[.04,1,.275],0xfff4ff],
    [V(.185,.545,.012),1.05,1.14,[.42,1,.16],0xeeeaff],
    [V(-.148,.476,.103),.94,1.82,[-.20,1,.38],0xffecf7]];
  heads.forEach(([p,size,phase,normal,tint],i)=>{
    const rootPos=V(p.x*.24,0,p.z*.29);
    const path=stalk(rootPos,p,V(i===0?.023:-.02,.023,-.018),.008,.0054,0x88ac52);
    const stemBase=path.getPoint(.86);
    sheath(stemBase,phase,.090*size,.013,.016);
    sheath(stemBase,phase+3.09,.078*size,.014,.013,true);
    sheath(path.getPoint(.56),phase+.74,.093*size,.008,.029);
    flower(p,size,phase,normal,tint);
  });
  const branch=V(.087,.563,-.114);
  stalk(V(.035,0,-.024),branch,V(-.032,.077,-.032),.007,.005,0x7aa345);
  bud(branch,-.33,1.08,false);
  const short=V(-.252,.253,.014);
  stalk(V(-.031,0,-.017),short,V(-.024,.061,.027),.0067,.005,0x90af56);
  bud(short,2.25,.80,true);
  for(const b of batches){
    const g=new THREE.BufferGeometry();
    for(const [key,values,n] of [['position',b.xyz,3],['uv',b.uv,2],['color',b.color,3]])
      g.setAttribute(key,new THREE.Float32BufferAttribute(values,n));
    g.setIndex(b.faces);g.computeVertexNormals();
    const mat=new THREE.MeshStandardMaterial({name:b.name,vertexColors:true,map:b.map,roughness:b.roughness,side:THREE.DoubleSide});
    const mesh=new THREE.Mesh(g,mat);mesh.name=b.name;root.add(mesh);
  }
  return root;
}

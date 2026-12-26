import * as THREE from "three";

// 부러진 수레바퀴 • standing on the tyre. Axle through (0, .710, 0), +Z front.
// Five steam-bent oak felloes remain on the wheel, and two tenons have sheared.
export const view=[.42,.248,1];

export function createProp(){
  const root=new THREE.Group();
  root.name="부러진 수레바퀴";
  let seed=458611;
  const rand=()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
  const tau=Math.PI*2, rad=tau/360;
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const C=c=>new THREE.Color(c);
  const polar=(a,r,z)=>V(r*Math.cos(a),.71+r*Math.sin(a),z);
  const mix=(a,b,t)=>a+(b-a)*t;

  function batch(name,roughness,metalness=0) {
    return {
      p:[],c:[],ix:[],uv:[],
      quad(p,q,r,s,base,shade=[1,1,1,1]){
        const first=this.p.length/3;
        for (const [i,v] of [p,q,r,s].entries()) {
          this.p.push(v.x,v.y,v.z);
          const color=C(base).multiplyScalar(shade[i]);
          this.c.push(color.r,color.g,color.b);
        }
        this.uv.push(0,0,1,0,1,1,0,1);
        this.ix.push(first,first+1,first+2,first,first+2,first+3);
      },
      add(){
        const geo=new THREE.BufferGeometry();
        for(const [k,data,d] of [['position',this.p,3],['color',this.c,3],['uv',this.uv,2]])
          geo.setAttribute(k,new THREE.Float32BufferAttribute(data,d));
        geo.setIndex(this.ix);
        geo.computeVertexNormals();
        const mat=new THREE.MeshStandardMaterial({name,vertexColors:true,roughness,metalness,side:THREE.DoubleSide});
        const mesh=new THREE.Mesh(geo,mat);
        mesh.name=name;
        root.add(mesh);
      }
    };
  }
  const timber=batch("Weathered red oak and exposed sapwood",.79);
  const paint=batch("Chipped blue-green cart paint",.64);
  const iron=batch("Forged tyre and hub bands",.51,.66);
  const nickel=batch("Peened steel and bright rubbed edges",.39,.72);
  const bronze=batch("Oiled bronze bearing",.41,.63);
  // Turned profiles in the r,z plane. The same tool makes the hub, hoops,
  // retaining clips and the facets of the hand-set rivets.
  function turn(parts,start,end,n,offset=V(0,0,0),deform=null) {
    for(let i=0;i<n;i++){
      const a=mix(start,end,i/n),b=mix(start,end,(i+1)/n);
      const vertex=(t,r,z)=> {
        if(deform) return deform(t,r,z);
        return polar(t,r,z).add(offset);
      };
      for(let k=1;k<parts.length;k++){
        const [r,z]=parts[k-1], [R,Z,mat,tint]=parts[k];
        const patina=.965+.052*Math.sin(a*5.2+k)+.039*Math.sin(a*13.2-k);
        mat.quad(vertex(a,r,z),vertex(a,R,Z),vertex(b,R,Z),vertex(b,r,z),tint,Array(4).fill(patina));
      }
    }
  }
  function rivet(a,r,z,diam,side,brassy=false) {
    const off=V(r*Math.cos(a),r*Math.sin(a),0), mat=brassy?bronze:nickel;
    const base=side*z, d=diam;
    turn([[d*.62,base-.001*side],[d*.62,base+.003*side,iron,0x342f2b],
      [d*.46,base+.004*side,iron,0x3d3530],[d*.40,base+.011*side,mat,brassy?0xb7793d:0x777773],
      [d*.28,base+.014*side,mat,brassy?0xe3a44d:0xa7a093],[.0002,base+.014*side,mat,brassy?0xd18b47:0x79797b]],0,tau,8,off);
  }

  // Bevelled beams, in straight or circular coordinates. Separate edge samples
  // carry the actual splinter silhouette all the way across the end grain.
  const samples=[0,.083,.176,.279,.377,.468,.56,.67,.74,.836,.918,1];
  function beam(path,steps,color,brokenStart=false,brokenEnd=false) {
    const factors=samples.map((u,i)=>.937+.086*rand()+.03*Math.sin(i*2));
    for(let j=0;j<steps.length-1;j++){
      const t=steps[j], t2=steps[j+1];
      const fracture=(brokenStart&&j===0)||(brokenEnd&&j===steps.length-2);
      const shade=(f)=>.81+.19*Math.min(1,Math.min(f,1-f)*5);
      for(let i=0;i<samples.length-1;i++){
        const u=samples[i],v=samples[i+1],bevel=i===0||i===samples.length-2;
        const tint=C(color);
        if(fracture)tint.lerp(C(0xe6ae65),.59);
        else if(bevel)tint.multiplyScalar(i===0?.71:1.22);
        const s=factors[i],s2=factors[i+1];
        for(const side of [1,-1]) {
          timber.quad(path(t,u,side),path(t,v,side),path(t2,v,side),path(t2,u,side),tint,
            [s*shade(t),s2*shade(t),s2*shade(t2),s*shade(t2)]);
        }
      }
      for(const u of [0,1]){
        timber.quad(path(t,u,1),path(t2,u,1),path(t2,u,-1),path(t,u,-1),
          C(color).multiplyScalar(u?.87:.68));
      }
    }
    for(const end of [0,1]) {
      const torn=end?brokenEnd:brokenStart;
      for(let i=0;i<samples.length-1;i++){
        const u=samples[i],v=samples[i+1];
        timber.quad(path(end,u,1),path(end,u,-1),path(end,v,-1),path(end,v,1),
          torn?(i%2===0?0xeab971:0xc58b49):0x673919);
      }
    }
  }
  function line(mat,path,side,u,w,start,end,color,amp,layer=.0005) {
    let old;
    const phase=rand()*tau;
    for(let j=0;j<=9;j++){
      const f=j/9,t=mix(start,end,f),k=u+amp*Math.sin(phase+f*6.7);
      const width=w*(.014+.986*Math.sin(f*Math.PI))*(.76+.35*rand());
      const pair=[k-width,k+width].map(q=>path(t,q,side).add(V(0,0,side*layer)));
      if(j)mat.quad(old[0],old[1],pair[1],pair[0],color);
      old=pair;
    }
  }
  const sample=(arr,v)=>{
    let i=0;
    while(i<samples.length-2&&samples[i+1]<v)i++;
    return mix(arr[i],arr[i+1],(v-samples[i])/(samples[i+1]-samples[i]));
  };
  const splinterA=[.024,-.033,.032,-.118,-.025,-.055,.066,-.034,.011,-.083,-.028,-.065];
  const splinterB=[.035,.056,-.006,.079,-.023,.021,.131,.023,.066,-.006,.09,.042];
  for(let i=0;i<5;i++){
    const a=(75+i*60)*rad+.003,b=(135+i*60)*rad-.003;
    const path=(t,u,side)=>{
      const alpha=mix(a,b,t)+(i===0?sample(splinterA,u)*(1-t):0)+(i===4?sample(splinterB,u)*t:0);
      const bevel=.0105*Math.max(0,1-Math.min(u,1-u)/.082);
      return polar(alpha,.537+.14*u,side*(.073-bevel));
    };
    const steps=[0,.011];
    for(let j=1;j<=13;j++)steps.push(j/14);
    steps.push(.989,1);
    beam(path,steps,[0x99522b,0xa96031,0x995328,0x874424,0xb16832][i],i===0,i===4);
    for(const side of [1,-1]) {
      for(let k=0;k<5;k++){
        line(timber,path,side,.158+k*.134,.013+rand()*.014,.025+rand()*.22,.79+rand()*.17,
          k%2===0?0x723918:0xc98246,.019);
      }
      // Faded paint around the outer edge. Gaps expose the grain under it.
      for(const [s,e] of [[.016,.318],[.326,.644],[.656,.986]]){
        let prior;
        const n=7;
        for(let j=0;j<=n;j++){
          const t=mix(s,e,j/n), abrasion=rand();
          const pair=[.653+abrasion*.035,.857-rand()*.024].map((u,k)=>{
            const tip=(j===0?.008:j===n?-.008:0)*k;
            return path(t+tip,u,side).add(V(0,0,side*.00145));
          });
          if(prior)paint.quad(prior[0],prior[1],pair[1],pair[0],0x2e746d,[.93,.99,1.03,.87]);
          prior=pair;
        }
      }
      for(let k=0;k<3;k++)line(timber,path,side,.689+rand()*.117,.016+rand()*.019,k*.3+.1,k*.3+.186+rand()*.116,0xb77a46,.013,.00199);
    }
  }
  // A steel tyre sprung loose at one end; the shorter tear is bent inward.
  function hoop(a,r,z) {
    const up=Math.max(0,(76*rad-a)/(.24)),low=Math.max(0,(a-373*rad)/.24);
    const x=a+(up*.013-low*.019)*Math.sin(z*61);
    return polar(x,r+.106*up*up-.028*low*low,z+.071*up*up-.019*low);
  }
  const band=[[.672,-.072],[.672,.072,iron,0x42332e],[.68,.081,iron,0x966446],[.698,.081,iron,0x545c61],
    [.710,.068,nickel,0x929495],[.710,-.068,iron,0x575759],[.698,-.081,nickel,0x929495],
    [.68,-.081,iron,0x545c61],[.672,-.072,iron,0x875e3e]];
  const top=62*rad, bottom=384*rad;
  // Explicit cardinal sample keeps y=0 at the base of the tread.
  turn(band,top,270*rad,48,V(0,0,0),hoop);
  turn(band,270*rad,bottom,26,V(0,0,0),hoop);
  for(const angle of [top,bottom]){
    iron.quad(hoop(angle,.672,-.072),hoop(angle,.672,.072),hoop(angle,.71,.068),hoop(angle,.71,-.068),0x82644e);
  }
  // Riveted saddle plates bridge the four surviving joints.
  for(const deg of [135,195,255,315]){
    const a=deg*rad;
    for(const side of [-1,1]){
      const s=side;
      const wrap=[[.531,.001*s],[.531,.079*s,iron,0x494444],[.54,.089*s,nickel,0x777578],
        [.648,.089*s,iron,0x494d51],[.66,.081*s,nickel,0x777575],[.66,.07*s,iron,0x383534]];
      turn(wrap,a-.069,a+.069,4);
      for(const e of [-1,1]) {
        const t=a+e*.069;
        iron.quad(polar(t,.535,s*.07),polar(t,.535,s*.087),polar(t,.657,s*.087),polar(t,.657,s*.07),0x353738);
        rivet(a+e*.036,.598,.089,.023,s);
      }
    }
  }

  // Hand-shaped spokes have shoulders at the hub, a slim waist and a tenon.
  const spokeKeys=[0,.092,.18,.252,.46,.763,.873,.928,.978,1];
  const spokeWidth=[.049,.048,.043,.036,.031,.032,.038,.043,.043,.041];
  const splinterC=[.311,.347,.381,.319,.337,.299,.286,.322,.301,.263,.298,.305];
  const splinterD=[.443,.417,.487,.431,.409,.44,.388,.408,.364,.421,.469,.432];
  for(let i=0;i<12;i++) {
    const a=i*tau/12,broken=i===1||i===2;
    const beamPath=(t,u,side)=>{
      let j=0;
      while(j<spokeKeys.length-2&&spokeKeys[j+1]<t)j++;
      const w=mix(spokeWidth[j],spokeWidth[j+1],(t-spokeKeys[j])/(spokeKeys[j+1]-spokeKeys[j]));
      const length=broken?sample(i===1?splinterC:splinterD,u):.556;
      const x=mix(.138,length,t);
      const y=(u*2-1)*w;
      const d=.033+w*.21-.010*Math.max(0,1-Math.min(u,1-u)/.082);
      return V(x*Math.cos(a)-y*Math.sin(a),.71+x*Math.sin(a)+y*Math.cos(a),d*side);
    };
    beam(beamPath,spokeKeys,[0xb66932,0x98512a,0xb66c33,0xad6032][i%4],false,broken);
    for(const side of [-1,1]){
      line(timber,beamPath,side,.276,.032,.158,.829,0x834823,.042,.0012);
      line(timber,beamPath,side,.68,.034,.297,.887,0xd99046,.027,.0012);
      if(broken) {
        line(timber,beamPath,side,.47,.039,.528,.988,0x57280f,.012,.0012);
      } else {
        rivet(a,.588,.074,.032,side);
      }
    }
  }
  // Turned oak nave and bearing. Leave a real open axle hole through the wheel.
  turn([[.051,-.181],[.051,.181,timber,0x41291d],[.133,.181,timber,0xab6032],[.15,.156,timber,0xcd7a3e],
    [.154,.094,timber,0x86502b],[.171,.074,timber,0xac5a2e],[.176,.049,timber,0xa85827],
    [.176,-.049,timber,0x904d27],[.171,-.074,timber,0x954d24],[.154,-.094,timber,0xc46f36],
    [.15,-.156,timber,0x844024],[.133,-.181,timber,0xb56630],[.051,-.181,timber,0xac6331]],0,tau,28);
  for(const s of [-1,1]){
    turn([[.145,.126*s],[.158,.126*s,iron,0x3a3531],[.164,.135*s,nickel,0x837d74],
      [.164,.164*s,iron,0x414449],[.150,.181*s,nickel,0x676767],[.141,.191*s,iron,0x47474c],
      [.075,.191*s,iron,0x52545a],[.075,.179*s,iron,0x292c32]],0,tau,28);
    turn([[.157,.086*s],[.169,.086*s,paint,0x244b48],[.163,.122*s,paint,0x3a8479],
      [.152,.126*s,paint,0x175452]],0,tau,28);
    turn([[.047,.158*s],[.047,.215*s,bronze,0x59331e],[.054,.222*s,bronze,0xd2954f],
      [.074,.222*s,bronze,0xa47036],[.082,.209*s,bronze,0xe4ac60],[.082,.187*s,bronze,0x7d452a]],0,tau,24);
    for(let i=0;i<6;i++)rivet((i+.25)*tau/6,.115,.192,.034,s,true);
  }
  timber.add();
  paint.add();
  iron.add();
  nickel.add();
  bronze.add();
  return root;
}

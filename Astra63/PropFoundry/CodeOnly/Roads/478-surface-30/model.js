import * as THREE from 'three';

// 4 x 4 m level crossing, centreline along X, 1.435 m standard gauge.
// The y=0 sleepers carry y=.20 m rails. The 3 m carriageway runs along Z
// and meets the adjoining road tiles at y=0 on both approach edges.
export const view=[.72,1.04,1];
export function createProp(){

  const group = new THREE.Group();
  let seed = 478;
  const rand = () => ((seed = Math.imul(seed,1664525) + 1013904223 >>> 0) / 4294967296);
  const tint = (hex, s=1) => new THREE.Color(hex).multiplyScalar(s);
  const vec = (x,y,z) => new THREE.Vector3(x,y,z);
  const PI = Math.PI;
  const bins = [];
  function finish(name, roughness, metalness=0) {
    const mat = new THREE.MeshStandardMaterial({name,roughness,metalness,vertexColors:true});
    const bin = {mat,p:[],c:[]};
    bins.push(bin);
    return bin;
  }
  function bake() {
    for(const {mat,p,c} of bins){
      if(!p.length) continue;
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
      geo.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
      geo.computeVertexNormals();
      const mesh = new THREE.Mesh(geo,mat);
      mesh.name = mat.name;
      group.add(mesh);
    }
    return group;
  }
  function face(bin,c,a,b,d,e) {
    const emit = p => {
      bin.p.push(p.x,p.y,p.z);
      bin.c.push(c.r,c.g,c.b);
    };
    emit(a); emit(b); emit(d);
    if(e){emit(a);emit(d);emit(e);}
  }
  // Section coordinates run across the track to the right, up and along the track.
  const section = (u,v,x) => vec(x,v,-u);
  const rect = (l,b,r,t) => [[l,b],[r,b],[r,t],[l,t]];
  function prism(bin,c,poly,lo,hi,bevel=0,space=section) {
    let sum = 0;
    const n = poly.length, next = i=>(i+1)%n;
    for(let i=0;i<n;i++) sum+=poly[i][0]*poly[next(i)][1]-poly[i][1]*poly[next(i)][0];
    if(sum<0) poly=[...poly].reverse();
    const point = ([u,v],x)=>space(u,v,x);
    const edge = poly.map(([u,v],i)=>{
      let du=poly[next(i)][0]-u, dv=poly[next(i)][1]-v;
      const d=Math.hypot(du,dv);
      return [-dv/d,du/d];
    });
    const b = Math.min((hi-lo)*.48,bevel);
    const inner = b ? poly.map(([u,v],i)=>{
      const [a1,a2]=edge[(i+n-1)%n], [b1,b2]=edge[i];
      const k=b/Math.max(.15,1+a1*b1+a2*b2);
      return [u+k*(a1+b1),v+k*(a2+b2)];
    }) : poly;
    const layers=b ? [[inner,lo],[poly,lo+b],[poly,hi-b],[inner,hi]] : [[poly,lo],[poly,hi]];
    const rings=layers.map(([points,x])=>points.map(p=>point(p,x)));
    for(let j=1;j<rings.length;j++){
      const R=rings[j-1],S=rings[j];
      for(let i=0;i<n;i++)face(bin,c,R[i],R[next(i)],S[next(i)],S[i]);
    }
    const L=rings[0],H=rings[rings.length-1];
    for(let i=1;i<n-1;i++){
      face(bin,c,L[0],L[i+1],L[i]); face(bin,c,H[0],H[i],H[i+1]);
    }
  }
  function box(m,c,l,b,r,t,lo,hi,e=0,space=section) {
    prism(m,c,rect(l,b,r,t),lo,hi,e,space);
  }
  function rod(m,c,a,b,r,N=10,r2=r) {
    const axis = b.clone().sub(a).normalize();
    const A=vec(0,1,0);
    if(Math.abs(axis.y)>.95)A.set(1,0,0);
    A.cross(axis).normalize();
    const B=axis.clone().cross(A);
    function side(i){
      const th=i*2*PI/N;
      const D=A.clone().multiplyScalar(Math.cos(th)).addScaledVector(B,Math.sin(th));
      return [a.clone().addScaledVector(D,r),b.clone().addScaledVector(D,r2)];
    }
    let [p,q]=side(0);
    for(let i=1;i<=N;i++){
      const [s,t]=side(i);
      face(m,c,p,s,t,q);face(m,c,p,a,s);face(m,c,q,t,b);
      p=s;q=t;
    }
  }

  // Standard gauge, measured between running faces. Eight ties in 4 m.
  const steel=finish('Worn steel rail crowns',.36,.76);
  const oxide=finish('Oxidised webs and chair castings',.71,.51);
  const oak=finish('Oil darkened oak sleepers',.85);
  for(let i=0;i<8;i++){
    let x=i*.5-1.75;
    box(oak,tint(0x775039,.78+rand()*.3),-.988,0,.988,.114,x-.122,x+.122,.012);
    for(const s of [-1,1]){
      const u=s*.7525;
      box(oxide,tint(0x59473b),u-.12,.113,u+.12,.128,x-.084,x+.084,.004);
      for(const k of [-1,1]){
        const p=u+k*.091;
        rod(steel,tint(0x72665c),section(p,.128,x),section(p,.153,x),.019,6);
      }
    }
  }
  for(const s of [-1,1]){
    const u=s*.7525;
    box(oxide,tint(0x744738),u-.072,.128,u+.072,.142,-2,2);
    box(oxide,tint(0x915941),u-.014,.142,u+.014,.174,-2,2);
    box(steel,tint(0xbeb8ae),u-.035,.174,u+.035,.2,-2,2,.004);
  }

  const deck=finish('Oiled oak crossing panels',.8);
  const granite=finish('Granite carriageway setts',.9);
  const curb=finish('Honey limestone kerbs',.86);
  const soil=finish('Compacted gravel and jointing sand',.96);
  const bars=finish('Patinated cast iron gullies',.6,.54);
  const zinc=finish('Zinc washed coach bolts',.46,.66);
  const sand=tint(0x63584d),gray=tint(0x555450),enamel=tint(0x24494a);
  const rock=()=>tint([0x807772,0x898783,0x9c9081,0x817e7b,0x898887,0x8d857e][Math.floor(rand()*6)],.83+.27*rand());
  const kerb=()=>tint(0xbba888,.86+.2*rand());
  const pitch=u=>.196*(2-Math.abs(u))/1.02;
  const ramp=(u,v,x)=>section(u,v+pitch(u),x);
  // Compacted road bed. The 3 m carriageway falls to road datum at z=+/-2.
  box(soil,gray,-2,-.148,2,-.001,-2,2);
  box(soil,sand,-.981,-.005,.981,.072,-2,2);
  for(const s of [-1,1]){
    prism(soil,sand,[[s*.98,-.081],[s*2,-.081],[s*2,-.027],[s*.98,.169]],-2,2);
    const rows=7;
    for(let i=0;i<rows;i++){
      const a=.98+1.02*i/rows+.003,b=.98+1.02*(i+1)/rows-.003;
      const width=3/10;
      let x=-1.5;
      for(let j=0;x<1.48;j++){
        const r=x===-1.5&&i%2?x+.15:Math.min(1.5,x+width+rand()*.044-.022);
        const end=r>1.394?1.5:r;
        const tone=rock();
        const worn=Math.exp(-((Math.abs((end+x)/2)-.68)**2)/.064);
        tone.multiplyScalar(1-.145*worn);
        const l=x+.004,t=end-.004;
        const dh=-(.001+rand()*.004)*Math.sin(i*PI/6);
        box(granite,tone,s*(a-(i===0?.003:0)),-.055,s*(b+(i===rows-1?.003:0)),dh,l,t,.013,ramp);
        x=end;
      }
    }
    for(const side of [-1,1]){
      const l=side>0?1.50:-1.69,r=l+.19;
      for(let k=0;k<6;k++){
        if(k===1||k===2)continue;
        box(granite,rock().multiplyScalar(.79),s*(.98+k*.17+.003),-.053,s*(.98+(k+1)*.17-.003),-.01,l+.002,r-.002,.01,ramp);
      }
      const a=1.15,b=1.49;
      box(bars,tint(0x212629),s*a,-.04,s*b,-.021,l,r,.004,ramp);
      for(const u of [a,b-.02])box(bars,enamel,s*u,-.024,s*(u+.02),-.006,l,r,.003,ramp);
      for(const x of [l,r-.021])box(bars,enamel,s*a,-.024,s*b,-.005,x,x+.021,.004,ramp);
      for(let k=0;k<7;k++){
        const u=a+.038+k*.042;
        box(bars,tint(0x386764),s*u,-.023,s*(u+.018),-.008,l+.017,r-.017,.004,ramp);
      }
      for(let k=0;k<3;k++){
        const a=.98+k*.34,b=a+.34;
        const left=side===1?1.691:-2,right=left+.309;
        const height=k===0?.055:.084;
        prism(curb,kerb(),[[s*(a+.004),-.058],[s*(b-.004),-.058],[s*(b-.004),height],[s*(a+.004),k===0?.001:k===1?.055:.084]],left,right,.019,ramp);
      }
    }
  }
  // Hardwood crossing deck. Broken grain and small oxide stains follow each board.
  const wood=[0x976440,0xa8734a,0x996341,0x925839,0xb0794f,0x915c3a];
  const board=(a,b,idx)=>{
    const col=tint(wood[idx%wood.length],.93+rand()*.15);
    const y=.197-rand()*.002;
    box(deck,col,a,.112,b,y,-1.515,1.515,.009);
    const y0=y+.00045;
    for(let k=0;k<24;k++){
      const start=-1.48+rand()*2.83,end=Math.min(1.482,start+.09+rand()**2*.88);
      const u=a+.019+rand()*(b-a-.038),width=(.001+rand()*.0048);
      const phase=rand()*6;
      const streak=col.clone().multiplyScalar(rand()<.65?.67:.86+rand()*.58);
      const point=(j,s)=>{
        let f=j/7;
        const x=start+(end-start)*f;
        return section(u+.004*Math.sin(f*4+phase)+s*width*Math.sin(.015+f*3.1),y0,x);
      };
      for(let j=1;j<=7;j++)face(deck,streak,point(j-1,-1),point(j,-1),point(j,1),point(j-1,1));
    }
    // Slightly recessed washers at each sleeper line.
    for(let k=0;k<6;k++){
      const x=-1.25+k*.5,u=(a+b)/2+(k%2?-.02:.02);
      rod(oxide,tint(0x5c4130),section(u,y-.002,x),section(u,y+.0015,x),.032,10);
      rod(zinc,tint(0x978675),section(u,y+.001,x),section(u,y+.006,x),.019,6);
    }
    for(const s of [-1,1]){
      const x=s*1.515;
      const u=(a+b)/2;
      rod(zinc,tint(0x9c8365),section(u,.157,x),section(u,.157,x+s*.015),.024,6);
    }
  };
  for(let k=0;k<6;k++) board(-.603+k*.201+.003,-.603+(k+1)*.201-.003,k);
  for(const s of [-1,1]){
    board(Math.min(s*.808,s*.976),Math.max(s*.808,s*.976),s>0?2:1);
    // Flangeways are open, with a steel check rail on each inside edge.
    box(oxide,tint(0x623c30),s*.611,.113,s*.652,.161,-1.6,1.6,.004);
    box(steel,tint(0x848789),s*.605,.16,s*.661,.191,-1.6,1.6,.006);
    box(oxide,tint(0x814b35),s*.785,.114,s*.805,.193,-1.51,1.51,.004);
    box(bars,enamel,s*.96,.115,s*.99,.196,-1.529,1.529,.005);
    // End straps secure the six planks closest to the rail centres.
    const x=s*1.442;
    box(bars,tint(0x355553),-.599,.189,.599,.2,x-.028,x+.028,.004);
    for(let i=0;i<6;i++)rod(zinc,tint(0xbda06d),section((i-2.5)*.201,.198,x),section((i-2.5)*.201,.207,x),.016,6);
  }
  // Broken stone is visible beside the outside ends of the boards.
  for(const s of [-1,1])for(let i=0;i<139;i++){
    let x=s*(1.558+rand()*.39),u=rand()*1.85-.925;
    if(Math.abs(Math.abs(u)-.75)<.1)continue;
    const h=rand()*.03+.084;
    const a=section(u-.045,.071,x-.033),b=section(u+.039,.071,x-.025);
    const c=section(u+.026,.071,x+.038),d=section(u-.032,.071,x+.039);
    const o=section(u+.004,h,x+.008),col=rock();
    face(granite,col,b,a,o);face(granite,col,c,b,o);
    face(granite,col,d,c,o);face(granite,col,a,d,o);
  }
  return bake();
}

import * as THREE from 'three';

// 눈더미 둔덕. Ground centre at the origin. The wind has packed the snow
// from the back left, leaving a rolled cornice and soft deposits on the lee.
export const view = [.52, .405, 1];

export function createProp() {
  const root = new THREE.Group();
  root.name = '눈더미 둔덕';
  const P = [], C = [], T = [], I = [], deposits=[];
  const {sin,cos,pow,exp,max,min,PI} = Math;
  const tau = 2*PI;
  const gaussian = x => exp(-x*x);
  const clamp = x => min(1,max(0,x));
  const color = c => new THREE.Color(c);
  function add(x,y,z,c) {
    const id = P.length/3;
    P.push(x,y,z);
    T.push(.5+x*.28,.5+z*.35);
    C.push(c.r,c.g,c.b);
    return id;
  }

  // Radius, height, additional radius at the break of slope, compressed
  // ice hue. The lip fades away at the back rather than encircling the drift.
  const profile = [
    [.931,0,0,.85],[.979,.025,.003,.65],[1,.087,.004,.39],
    [.977,.171,-.005,.22],[.923,.264,-.034,.15],[.862,.349,-.078,.45],
    [.818,.413,-.073,.89],[.779,.448,.009,.69],[.743,.489,.084,.3],
    [.692,.583,.149,.10],[.624,.695,.135,.02],[.528,.801,.086,0],
    [.399,.891,.03,0],[.265,.955,.008,0],[.126,.991,0,0],[0,1,0,0]
  ];
  function shape(t) {
    const count = profile.length-1;
    const i = min(count-1,Math.floor(t*count));
    const f = t*count-i;
    return profile[i].map((b,j)=>{
      const a=profile[max(0,i-1)][j], c=profile[i+1][j], d=profile[min(count,i+2)][j];
      return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)));
    });
  }
  function drift(x0,z0,rx,rz,H,turn,k,seed,count,rows) {
    const sa=sin(turn), ca=cos(turn);
    const start=P.length/3;
    const foot=add(x0,0,z0,color(0x708ab1));
    let prev;
    for (let j=0; j<rows; ++j) {
      const [r,h,shelf,ice] = shape(j/rows);
      const row = [];
      for(let i=0;i<count;i++) {
        const a=tau*i/count;
        const side=sin(a), front=cos(a);
        const lee = k*pow(max(0, .27+.73*cos(a-.09)),1.38);
        const ripple=.065*sin(3*a+seed+h*.44)+.059*cos(4*a-.73*seed)
          +.035*sin(7*a+seed+h)+.013*cos(10*a+seed*.57);
        const lip=lee*(.96+.095*sin(4*a+seed));
        const rad=(r+shelf*lip)*(1+ripple*(1-.36*h));
        const X=rad*side - .275*h + .061*h*sin(PI*h);
        const Z=rad*front - .136*h + .085*X*X;
        const x=x0+rx*X*ca+rz*Z*sa;
        const z=z0+rz*Z*ca-rx*X*sa;
        // Long, shallow flutes follow the flow of the snow across the crown.
        const crest=Z+.222*X-.224*X*X+.038*sin(X*9+seed);
        const across=gaussian((X+.01)*1.46)*clamp(h*2.7)*k;
        const groove=across*(.053*gaussian((crest-.149)/.121)
          -.033*gaussian((crest-.032)/.083)+.032*gaussian((crest+.367)/.127));
        const dip=(.5+.5*k)*sin(h*PI)*(.083*sin(3*a+seed*.5+.38*h)+.028*sin(6*a+1.12*seed)
          +.027*cos(4*a+.6*h)-.104*side-.05*front);
        const y=H*max(0,h+dip+groove*r);
        const under = clamp(.64*(1-clamp(h*2.18)) + ice*(.087+.95*lee) + .12*(1-h));
        const powder=color(0xc8dced).lerp(color(0xe5edf1),clamp(h*.64+.16*sin(x*3+z*5)));
        const frost=color(0x6a94c2).lerp(color(0x3c649c),clamp(lip*ice));
        const c=powder.lerp(frost,under);
        c.multiplyScalar(.515+.041*h+.026*sin(5*x-9*z)+.019*sin(7*z+4*y+seed)+groove*.66);
        row.push(add(x,y,z,c));
      }
      for(let i=0;i<count;i++) {
        const b=(i+1)%count;
        if(prev) I.push(prev[i],prev[b],row[b],prev[i],row[b],row[i]);
        else {
          const p=3*row[i], q=3*row[b];
          const c=color(0x7599c1);
          I.push(foot,add(P[q],0,P[q+2],c),add(P[p],0,P[p+2],c));
        }
      }
      prev=row;
    }
    const X=-.275*rx, Z=rz*(-.136+.085*.275*.275);
    const apex=add(x0+X*ca+Z*sa,H,z0+Z*ca-X*sa,color(0xd8e4ee).multiplyScalar(.552));
    for(let i=0; i<count;i++) I.push(prev[i],prev[(i+1)%count],apex);
    deposits.push({x0,z0,rx,rz,H,sa,ca,start,end:apex});
  }

  drift(-.174,-.109,1.262,.902,.858,-.14,1,1.22,72,36);
  drift(.781,.113,.767,.678,.467,.38,.38,.42,48,26);
  drift(-.28,.744,.755,.343,.251,-.17,.24,2.5,44,23);
  drift(-1.12,.174,.446,.433,.319,-.59,.27,3.5,38,20);
  drift(.664,.69,.386,.265,.138,.26,.07,1.1,32,15);
  drift(-.627,-.787,.564,.287,.272,.25,.12,.64,32,15);
  // Broken-up handfuls of powder around the foot, in irregular groups.
  for (const [x,z,size,h,seed] of [
    [-1.19,.625,.204,.141,4],[-1.35,.646,.091,.056,.58],[-1.055,.797,.059,.051,.19],
    [.071,1.034,.165,.101,1],[.248,1.047,.079,.042,6],[.198,.971,.069,.053,4],
    [1.253,.617,.154,.105,2],[1.396,.593,.092,.073,2.8],[1.214,.783,.066,.039,5],
    [.61,-.834,.191,.142,4.2],[.768,-.902,.086,.043,3.1]
  ]) drift(x,z,size,size*.824,h,seed,.06,seed,16,10);

  // Cool contact colouring only where neighbouring deposits meet.
  for(const {x0,z0,rx,rz,H,sa,ca,start,end} of deposits) {
    for(let i=0;i<P.length;i+=3) {
      if(i/3>=start && i/3<=end) continue;
      const h=P[i+1]/H;
      if(h>1.15) continue;
      const dx=P[i]-x0, dz=P[i+2]-z0;
      const u=(dx*ca-dz*sa)/rx+.275*h, v=(dz*ca+dx*sa)/rz+.136*h;
      const s=clamp((1.30-u*u-v*v-.95*h*h)*1.17);
      C[i]*=1-.64*s;
      C[i+1]*=1-.48*s;
      C[i+2]*=1-.24*s;
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(T,2));
  g.setIndex(I);
  g.computeVertexNormals();
  const m = new THREE.MeshStandardMaterial({
    name:'Wind-packed snow | powder white and glacial blue', vertexColors:true,
    roughness:.87, metalness:0
  });
  const mesh = new THREE.Mesh(g,m);
  mesh.name='Cornice and settled powder';
  root.add(mesh);
  return root;
}

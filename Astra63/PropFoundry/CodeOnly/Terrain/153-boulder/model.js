import * as THREE from 'three';

export const view = [0.48, 0.36, 1];

const { abs, sin, cos, min, max, PI, floor } = Math;
const tau = PI * 2;
const mix = (a,b,k) => a + (b-a)*k;
const clamp = x => max(0,min(1,x));
const ease = x => x*x*(3-2*x);
const step = (a,b,x) => ease(clamp((x-a)/(b-a)));

// A small periodic lattice keeps the stone grain continuous around every face.
function lattice() {
  let state = 108201;
  const cells = new Float32Array(32768);
  for (let i=0;i<cells.length;i++) {
    state = (Math.imul(state,1664525)+1013904223)>>>0;
    cells[i] = state/4294967296;
  }
  return function(x,y,z) {
    const a=floor(x), b=floor(y), c=floor(z);
    const u=ease(x-a), v=ease(y-b), w=ease(z-c);
    const i=a&31, j=(a+1)&31;
    const l=(b&31)<<5, r=((b+1)&31)<<5;
    const s=(c&31)<<10, t=((c+1)&31)<<10;
    return mix(mix(mix(cells[i+l+s],cells[j+l+s],u),mix(cells[i+r+s],cells[j+r+s],u),v),
      mix(mix(cells[i+l+t],cells[j+l+t],u),mix(cells[i+r+t],cells[j+r+t],u),v),w);
  };
}

// Equal-area hemispheres avoid compressing the grain near the crown and sole.
const atlasScale=.477;
function granite(noise) {
  const width = 1024, height = 512;
  const data = new Uint8Array(width*height*4);
  let n = 0;
  for (let j=0;j<height;j++) {
    const b=((j+.5)/height-.5)/atlasScale;
    for (let i=0;i<width;i++) {
      const a=(((i%height)+.5)/height-.5)/atlasScale;
      const r2=a*a+b*b, h=Math.sqrt(max(0,2-r2));
      const x=a*h, y=(1-r2)*(i<height?1:-1), z=b*h;
      const weather=noise(1.84*x+3,1.92*y,1.84*z-1);
      const field=noise(4.3*x,4.4*y,3.7*z);
      const iron=noise(6.8*x+4.6,7.1*y+3,6.3*z);
      const feldspar=noise(16*x+7,15*y+4,12*z);
      const hornblende=noise(31*x+1,29*y,34*z+3);
      const quartz=noise(68*x+2,53*y+3,69*z);
      const grit=noise(91*x,78*y,86*z);
      const plane=y+.36*x-.20*z+.33*(field-.5)+.111*(iron-.5)+.065*(feldspar-.5);
      const pocket = step(.46,.7,weather-.22*(field-.5));
      const copper = step(.53,.77,iron*.58+weather*.42);
      const band = step(.185,.029,abs(plane+.09))*.67+step(.07,.02,abs(plane+.31))*.4;
      const chalk = step(.041,.006,abs(plane+.11+.037*(hornblende-.5)))*step(.21,.51,iron);
      const grains = step(.69,.805,hornblende*.79+quartz*.21);
      const dark = step(.705,.795,quartz+.15*(grit-.5));
      const flecks = step(.70,.82,grit);
      const light = step(.642,.766,feldspar*.6+quartz*.4);
      const line=x-.36+.33*y+.13*(field-.5)+.06*(iron-.5)+.028*(feldspar-.5);
      const length=step(.82,.51,y)*step(-.34,.18,y)*step(.43,.62,z);
      const fork=line+max(0,.33-y)*.56+.015*(hornblende-.5);
      const forkLength=step(.39,.29,y)*step(.056,.29,y)*length;
      const fissure=max(length*step(.009,.003,abs(line)),forkLength*step(.009,.001,abs(fork)));
      const lip=length*step(.014,.004,abs(line+.012));
      const value = 125+22*(field-.5)+17*(feldspar-.5)+11*(grit-.5)
        +10*(quartz-.5)+27*light+21*flecks-41*grains-33*dark
        +9*pocket+11*band+32*chalk-65*fissure+19*lip;
      data[n++]=min(255,value-3+12*pocket+14*copper+9*band);
      data[n++]=min(255,value+1+3*pocket+4*copper+6*band);
      data[n++]=min(255,value+10-10*pocket-13*copper-8*band);
      data[n++]=255;
    }
  }
  const map = new THREE.DataTexture(data,width,height,THREE.RGBAFormat);
  map.name = 'Feldspar, mica and a worn quartz seam';
  map.colorSpace = THREE.SRGBColorSpace;
  map.magFilter = THREE.LinearFilter;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  return map;
}

// Rounded intersections of glacial fracture planes, eased by abrasion.
function smMin(a,b,r) {
  const t=clamp(.5+.5*(b-a)/r);
  return mix(b,a,t)-r*t*(1-t);
}

export function createProp() {
  const group = new THREE.Group();
  group.name='둥근 화강암';
  const noise=lattice();
  const planes = [
    [-.55,.78,.29,1.04,.22],[.54,.72,.43,.97,.22],
    [.83,-.23,.52,1.028,.17],[-.69,.05,.70,1.04,.13],
    [.13,.35,.92,1.04,.11],[.29,.95,-.14,.976,.25],
    [-.36,.65,-.65,1.00,.17],[.74,.38,-.58,1.045,.23],
    [.08,-.44,.89,.977,.17],[-.81,-.52,-.29,.99,.22],
    [-.92,-.2,.15,.941,.13],[.26,-.64,-.69,1.015,.18]
  ];
  const resolution=58, rings=32;
  const pos=[], uv=[], col=[], index=[];
  for (let j=0;j<=rings;j++) {
    for (let i=0;i<=resolution;i++) {
      const a=i%resolution;
      const u=(i+(i===0||i===resolution ? 0 : .29*sin(a*16.27+j*4.58)))/resolution;
      const v=(j+(j===0||j===rings||j*2===rings ? 0 : .249*sin(a*3.82-j*7.23)))/rings;
      const phi=PI*(v-.5);
      const x=sin(tau*u)*cos(phi), y=sin(phi), z=cos(tau*u)*cos(phi);
      let d=(abs(x)**2.58+abs(y)**2.58+abs(z)**2.58)**(-1/2.58);
      for (const [nx,ny,nz,k,r] of planes) {
        const dot=x*nx+y*ny+z*nz;
        if (dot>.61) d=smMin(d,k/dot,r);
      }
      const broad=noise(2*x+7,2*y+1,2*z);
      const knocks=noise(5*x+13,5*y+4,5*z);
      const pits=noise(x*9,y*9,z*9+3);
      d+=(broad-.5)*.139+(knocks-.5)*.053+(pits-.5)*.025;
      const h=max(0,y*d+.765+.053*x-.029*z);
      const py=h*.825;
      pos.push((x*d-.085*y-.02*z-.018)*1.135,py,(z*d+.04*x)*.914);
      uv.push(u,v);
      const soil=step(.45,.015,py+.079*(knocks-.5));
      const crown=step(.22,1.38,py);
      const value=.8+.15*crown-.39*soil+.13*(broad-.5)+.046*(pits-.5);
      col.push(value+.078*soil+.042*crown,value+.01,value+.058-.10*crown-.121*soil);
      if (i>0&&j>0) {
        const c=j*(resolution+1)+i, b=c-1, p=c-resolution-2, q=p+1;
        if (j!==1) index.push(p,q,c);
        if (j!==rings) index.push(p,c,b);
      }
    }
  }
  const shape=new THREE.BufferGeometry();
  shape.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  shape.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  shape.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
  shape.setIndex(index);
  shape.computeVertexNormals();
  const normals=shape.attributes.normal;
  for (const j of [0,rings]) {
    const a=j*(resolution+1), merged=new THREE.Vector3();
    for (let i=0;i<=resolution;i++) merged.add(new THREE.Vector3().fromBufferAttribute(normals,a+i));
    merged.normalize();
    for (let i=0;i<=resolution;i++) normals.setXYZ(a+i,merged.x,merged.y,merged.z);
  }
  for (let j=1;j<rings;j++) {
    const a=j*(resolution+1), b=a+resolution;
    const merged=new THREE.Vector3().fromBufferAttribute(normals,a)
      .add(new THREE.Vector3().fromBufferAttribute(normals,b)).normalize();
    for (const k of [a,b]) normals.setXYZ(k,merged.x,merged.y,merged.z);
  }
  const geo=shape.toNonIndexed();
  shape.dispose();
  const coords=geo.attributes.uv;
  for (let i=0;i<coords.count;i+=3) {
    const offset=coords.getY(i)+coords.getY(i+1)+coords.getY(i+2)<1.5?.75:.25;
    for (let j=i;j<i+3;j++) {
      const r=Math.sqrt(1-abs(sin(PI*(coords.getY(j)-.5))))*atlasScale;
      const a=tau*coords.getX(j);
      coords.setXY(j,offset+.5*r*sin(a),.5+r*cos(a));
    }
  }
  const smooth=geo.attributes.normal.array.slice();
  geo.computeVertexNormals();
  const out=geo.attributes.normal;
  for (let i=0;i<out.count;i++) {
    const p=new THREE.Vector3().fromArray(smooth,i*3);
    const f=new THREE.Vector3().fromBufferAttribute(out,i);
    const v=p.lerp(f,.37).normalize();
    out.setXYZ(i,v.x,v.y,v.z);
  }
  geo.computeBoundingBox();
  const center=geo.boundingBox.getCenter(new THREE.Vector3());
  geo.translate(-center.x,0,-center.z);
  const mat=new THREE.MeshStandardMaterial({
    name:'Rounded granite • rose feldspar and bluish mica',
    vertexColors:true, map:granite(noise),roughness:.84,metalness:.02
  });
  const boulder=new THREE.Mesh(geo,mat);
  boulder.name='Glacial granite';
  group.add(boulder);
  return group;
}

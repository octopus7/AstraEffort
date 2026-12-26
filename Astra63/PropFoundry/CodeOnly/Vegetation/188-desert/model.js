import * as THREE from 'three';

// 마른 야자 잎. A fallen, desiccated date palm frond. Long axis X.
export const view = [-.835, 1.815, 1];

const { sin, cos, pow, PI, max, abs } = Math;
const v = (x,y,z)=>new THREE.Vector3(x,y,z);
const c = hex=>new THREE.Color(hex);
const mix = (a,b,u)=>a+(b-a)*u;

class Sheet {
  constructor(name,roughness) {
    this.name=name;
    this.roughness=roughness;
    this.positions=[];this.colors=[];this.uv=[];this.indices=[];
  }
  vertex(p,color,u,t){
    const i=this.positions.length/3;
    this.positions.push(p.x,p.y,p.z);this.colors.push(color.r,color.g,color.b);
    this.uv.push(u,t);
    return i;
  }
  grid(nx,ny,callback,flip=false){
    for(let j=0;j<=ny;j++) for(let i=0;i<=nx;i++){
      const u=i/nx,t=j/ny;
      const [p,pigment]=callback(u,t,i,j);
      const d=this.vertex(p,pigment,u,t);
      if(!i||!j) continue;
      const a=d-nx-2,b=a+1,e=d-1;
      if(flip) this.indices.push(a,e,b,b,e,d);
      else this.indices.push(a,b,e,b,d,e);
    }
  }
  build(parent){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(this.positions,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(this.colors,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(this.uv,2));
    g.setIndex(this.indices);
    g.computeVertexNormals();
    const m=new THREE.MeshStandardMaterial({name:this.name,roughness:this.roughness,
      vertexColors:true,side:THREE.DoubleSide});
    const mesh=new THREE.Mesh(g,m);mesh.name=this.name;parent.add(mesh);
  }
}

export function createProp(){
  let seed=248;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const root=new THREE.Group();
  root.name='마른 야자 잎';
  const spine=new Sheet('Dark fibrous rachis with bleached ribs',.707);
  const leaf=new Sheet('Sun-dried ochre palm leaflets',.83);
  const fibers=new Sheet('Splintered straw and curled fibers',.79);
  const stalk=t=>v(-1.193+2.257*t,
    .049+.168*pow(max(0,sin(PI*t)),1.52)+.032*sin(2.14*PI*t)+.062*pow(t,12),
    .092-.208*sin(t*PI)+.034*sin(2.8*PI*t));
  const radius=t=>.0037+.038*(1-t)+.028*pow(max(0,1-t*7),1.7);
  const phase=t=>.203*sin(6.7*t)-.13;
  const stemColors=[0xc7843c,0xf0b962,0xffd783,0xd6a65d,0xad6b32,0x794124,
    0xa15a28,0x713b26,0x673824,0x77442a,0x9a512d,0x874324,0xb87937,0xe3a754,
    0xfdd276,0xefb451,0xc7843c];
  function cross(t,a){
    const f=phase(t)+a;
    const r=radius(t);
    const swelling=1+.05*sin(31*PI*t);
    const y=r*.71*swelling*cos(f)-r*.17*pow(max(0,cos(a)),20);
    const z=r*1.16*swelling*sin(f);
    return stalk(t).add(v(0,y,z));
  }
  spine.grid(16,53,(u,t,i)=>{
    const p=cross(t,u*2*PI);
    const color=c(stemColors[i]).multiplyScalar(.518+.061*sin(31*PI*t)+.09*t);
    if(t<.08) color.lerp(c(0x904724),.27);
    return [p,color];
  },false);
  // Flared petiole and its pale, unevenly sawn end grain.
  spine.grid(16,2,(u,t,i)=>{
    const face=cross(0,u*2*PI);
    const p=stalk(0).lerp(face,t);
    p.x-=.006*sin(t*PI);
    return [p,c(t===1?0xc5894a:0xffdd8b).multiplyScalar(.84+.11*cos(i*3.5))];
  },false);

  function thread(path,width,low,high){
    const curve=new THREE.CatmullRomCurve3(path);
    const colors=[c(low),c(high)];
    const normal=v(.13,.47,.92).normalize();
    fibers.grid(1,6,(u,t)=>{
      const p=curve.getPoint(t);
      const side=curve.getTangent(t).cross(normal).normalize();
      p.addScaledVector(side,(u-.5)*width*(1-.997*t));
      return [p,colors[0].clone().lerp(colors[1],t)];
    });
  }
  for(let i=0;i<13;i++){
    const a=PI*2*i/13;
    const start=cross(.009,a),end=cross(0,a);
    end.x-=.026+random()*.072;
    end.z+=random()*.024-.012;
    end.y=max(.012,end.y+random()*.026-.013);
    const mid=start.clone().lerp(end,.54);
    mid.y+=.011*(random()-.3);
    thread([start,mid,end],.012+random()*.014,0xc58546,0xf1c26b);
  }

  const n=24;
  for(const side of [-1,1]) for(let i=0;i<n;i++){
    const q=(i+.23*random()+(side>0 ? .24 : 0))/n;
    const t=.169+q*.817;
    const p0=stalk(t),r=radius(t);
    const breadth=pow(sin(PI*(.034+.947*q)),.765)*(1.286-.54*q);
    const az=(.085+.445*breadth)*(.92+.125*random());
    const ax=(.178+.34*breadth+.095*q)*(.91+.145*random());
    const dx=ax*(.7+.35*q),dz=az*side;
    const w=(.016+.023*breadth)*(.863+.177*random());
    const height=.038+.065*random()+.055*sin(q*13+side);
    const roll=.144+.38*random()+.16*sin(q*9);
    const curl=i%7===2 ? .122 : random()*.061;
    const ground=.006+random()*.013;
    const bend=random()*.085-.042;
    const lightness=.89+random()*.17;
    const base=c(0x6b341c).lerp(c(0x79502b),random());
    const body=c(0xa35d29).lerp(c(0xe0ac61),random());
    const end=c(0x6c311f).lerp(c(0xc9853d),random());
    const bleached=c(0xffdb96).lerp(c(0xdca867),random());
    const broken=i%6===2||i%9===1;
    const cut=broken ? .68+.181*random() : 1;
    const torn=(i+side)%5===0 || (i===n-1);
    const fray=broken?[.036,-.022,.018,-.04,.029,.048,.012]:[0,0,0,0,0,0,0];
    const fork=torn?6:10;
    const split=torn ? .034+random()*.031 : 0;
    const slope=side*.09;
    const coords=[-1,-.845,-.18,0,.18,.845,1];
    const knots=[0,.111,.236,.38,.51,.619,.706,.811,.895,.961,1];
    function strip(first,last,half) {
      const edges=coords.slice(first,last+1);
      leaf.grid(last-first,10,(u,f,k,j)=>{
        const a=edges[k],column=k+first;
        const div=half*max(0,(j-fork)/(10-fork||1));
        const s=(knots[j]*cut+fray[column]*pow(f,10))*(1-.046*max(0,div));
        const stroke=sin(PI*s);
        const dxdt=dx*(.57+.86*s)+bend*PI*cos(PI*s);
        const dzdt=dz*(1.37-.74*s);
        const x=p0.x+dx*(.57*s+.43*s*s)+bend*stroke;
        const z=p0.z+side*r*.54+dz*(1.37*s-.37*s*s);
        const y=mix(p0.y+side*r*phase(t),ground,s)+height*stroke
          +curl*pow(s,11)-.041*sin(s*2*PI-.16)*s;
        const width=w*(.365+.675*pow(max(0,sin(PI*pow(s,1.47))),.445))*
          (1-.951*pow(s,12))*(1+.041*cos(j*4.1+q*45));
        const fold=width*(.357*(1-abs(a))+.087*pow(abs(a),7));
        const rollAngle=side*(roll*sin(PI*(.88*s+.34*q))+slope+.934*s**5);
        const h=width*a+split*div;
        const transverse=v(dzdt*side,0,-dxdt*side).normalize();
        const point=v(x,y,z).addScaledVector(transverse,h*cos(rollAngle));
        point.y=max(.003,point.y+fold+h*sin(rollAngle));
        const pigment=base.clone().lerp(body,Math.min(1,s*3.25));
        pigment.lerp(end,pow(s,2.36));
        pigment.lerp(bleached,[.37,.145,.055,.59,.026,.05,.22][column]);
        const facet=[.91,1,.983,1,.835,.794,.911][column];
        pigment.multiplyScalar(lightness*facet*(.682+.08*sin(q*41+s*9.6)));
        if(j===10&&broken) pigment.lerp(c(0xeab773),.63);
        return [point,pigment];
      },side>0);
    }
    if(torn) {strip(0,3,-1);strip(3,6,1);}
    else strip(0,6,0);
    // Short remnants of the prickly basal pinnae.
    if(i<4){
      const a=.106+i*.016, p=stalk(a);
      const length=.087+.023*i;
      thread([p,p.clone().add(v(.042,.018,side*.069)),
        p.clone().add(v(.092,.025+random()*.055,side*length))],.031,0x733824,0xd8a553);
    }
  }
  const tip=stalk(1);
  for(let i=-1;i<=1;i++) thread([tip,tip.clone().add(v(.074,.007,i*.012)),
    tip.clone().add(v(.135-.035*abs(i),-.027,i*.037))],.009,0xbf7736,0xeeb966);
  spine.build(root);leaf.build(root);fibers.build(root);
  const box=new THREE.Box3().setFromObject(root);
  const center=box.getCenter(v(0,0,0));
  for(const child of root.children) child.geometry.translate(-center.x,-box.min.y,-center.z);
  return root;
}

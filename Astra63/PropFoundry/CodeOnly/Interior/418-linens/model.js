import * as THREE from 'three';

// 나무 빨래판. A one-piece, upright washboard, 28 x 55.8 x 3.6 cm.
// The pivot is on the bottom edge, and the carved working face is +Z.
export const view=[.47,.355,1];

const {sin,cos,PI,abs,exp,hypot,min,max,pow}=Math;
const clamp=x=>min(1,max(0,x));
const ease=x=>clamp(x)**2*(3-2*clamp(x));
const gauss=x=>exp(-x*x);
const C=c=>new THREE.Color(c);

// Long fibres bow around four small knots in the same flitch. Coordinates
// are continuous over the flat borders, the crests and the cut hollows.
function mapleGrain() {
  const w=288,h=576,rgba=new Uint8Array(w*h*4);
  const knots=[[-9.33,45.15,1.11],[11.43,8.24,.78],[-4.2,5.22,.67],[6.9,26.46,.88]];
  for(let j=0;j<h;j++)for(let i=0;i<w;i++) {
    const x=(i+.5)*30/w-15,y=(j+.5)*58/h-1;
    let u=x+.39*sin(.173*y+.18*x)+.132*cos(.43*y+.66*x)+.048*sin(1.24*y+.63*x);
    let stain=0;
    for(let k=0;k<knots.length;k++) {
      const [cx,cy,size]=knots[k];
      const dx=(x-cx)/size,dy=(y-cy)*.61/size;
      const r=hypot(dx+.065*sin(4*dy),dy);
      u+=1.07*size*exp(-.37*r*r)*Math.tanh(3.48*dx);
      stain+=gauss(.96*r)*(26*cos(r*19+sin(dy*7)*.53)-13)-114*gauss(r*2.18);
      stain-=gauss((dx+.065*sin(7*dy))*22)*gauss(dy*.58)*65;
    }
    const phase=4.72*u+.61*cos(1.46*u+.086*y)+.086*sin(17*x+3.7*y);
    const latewood=pow(.5+.5*cos(phase*1.9+.67*sin(phase*.47)),8);
    const fine=cos(phase*5.18+.39*sin(y*.71+2.01*x));
    const broad=sin(phase*.577)+.69*cos(.56*u+.72);
    const washed=gauss((y-21.8)*.064)*gauss(x*.1);
    const split1=gauss((x+9.38+.057*y+.063*sin(3*y))*14)*gauss(y/3.38);
    const split2=gauss((x-7.68-.09*y+.048*cos(y*5))*12)*gauss(y/2.43);
    const scuff=gauss((sin(11.6*x+sin(13*y))+cos(18.4*y))*3.7)
      *(1+cos(x*.8+y*.2))*washed;
    const checking=pow(max(0,cos(1.91*x+1.36*sin(y*.68+1.22*x))),25);
    const water=gauss((y-1.8+.21*sin(x*.9)+.072*sin(x*3))*.73);
    const mark=16*broad+7*fine-latewood*(41+11*sin(y*.54+x*.84))+stain-15*checking;
    const l=219+mark*(1-.43*washed)+10*washed-33*water-115*(split1+split2)+8*scuff;
    const n=(i+j*w)*4;
    rgba[n]=max(28,min(255,l+7));
    rgba[n+1]=max(23,min(255,l+.12*mark));
    rgba[n+2]=max(17,min(255,l-12+.16*mark+14*washed));
    rgba[n+3]=255;
  }
  const texture=new THREE.DataTexture(rgba,w,h);
  texture.name='Maple • medullary grain, checks and water wear';
  texture.magFilter=THREE.LinearFilter;
  texture.minFilter=THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps=true;
  texture.needsUpdate=true;
  return texture;
}

export function createProp() {
  const root=new THREE.Group();
  root.name='나무 빨래판';
  const map=mapleGrain();
  const stock=C(0xb36c38);
  const clean=C(0xe1a056);
  const patina=C(0x784126);
  const half=1.8;
  function batch(name,roughness) {
    const mat=new THREE.MeshStandardMaterial({name,map,roughness,vertexColors:true});
    const pos=[],colors=[],uv=[],indices=[];
    function vertex(x,y,z,c,tx=x,ty=y) {
      pos.push(.01*x,.01*y,.01*z);
      colors.push(c.r,c.g,c.b);
      uv.push((tx+15)/30,(ty+1)/58);
      return pos.length/3-1;
    }
    const tri=(a,b,c)=>indices.push(a,b,c);
    const quad=(a,b,c,d)=>indices.push(a,b,c,a,c,d);
    function finish() {
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
      g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
      g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      g.setIndex(indices);g.computeVertexNormals();
      const obj=new THREE.Mesh(g,mat);obj.name=name;root.add(obj);
    }
    return {vertex,tri,quad,finish};
  }
  const body=batch('Golden maple • slab and grip',.63);
  const ribs=batch('Scrubbed maple • rounded flutes',.48);

  // The lower corners, the swept shoulders and the bowed top of the grip
  // are cut from one continuous board.
  const halfOutline=[[11.97,0]];
  function cubic(b,c,d,n) {
    const [x,y]=halfOutline.at(-1);
    for(let i=1;i<=n;i++) {
      const t=i/n,f=1-t;
      halfOutline.push([f**3*x+3*f*f*t*b[0]+3*f*t*t*c[0]+t**3*d[0],
        f**3*y+3*f*f*t*b[1]+3*f*t*t*c[1]+t**3*d[1]]);
    }
  }
  cubic([13.22,0],[14,.85],[14,2.22],8);
  cubic([14,15.6],[13.79,28],[13.91,42.61],14);
  cubic([13.94,45.72],[12.52,46.93],[11.22,49.36],9);
  cubic([10.21,51.31],[9.73,53.95],[7.71,54.74],8);
  cubic([5.86,55.48],[2.34,55.8],[0,55.8],8);
  const outline=halfOutline.concat(halfOutline.slice(0,-1).reverse().map(([x,y])=>[-x,y]));
  const grip=[];
  const centerY=49.82,span=5.18,radius=1.67;
  // A slight rise under the fingers makes the handhold comfortable.
  for(let j=0;j<18;j++) {
    const x=span*(j/9-1);
    grip.push([x,centerY-radius+.48*(1-(x/span)**2)]);
  }
  for(let j=0;j<14;j++) {
    const a=j*PI/14;
    grip.push([span+radius*sin(a),centerY-radius*cos(a)]);
  }
  for(let j=0;j<18;j++) {
    const x=span*(1-j/9);
    grip.push([x,centerY+radius+.52*(1-(x/span)**2)]);
  }
  for(let j=0;j<14;j++) {
    const a=j*PI/14;
    grip.push([-span-radius*sin(a),centerY+radius*cos(a)]);
  }
  grip.reverse();
  const unit=([x,y],[u,v])=>[(u-x)/hypot(u-x,v-y),(v-y)/hypot(u-x,v-y)];
  function edge(profile,hole) {
    const n=profile.length;
    const inward=profile.map((p,i)=>{
      const a=unit(profile[(i+n-1)%n],p),b=unit(p,profile[(i+1)%n]);
      const d=1+a[0]*b[0]+a[1]*b[1];
      return [-(a[1]+b[1])/d,(a[0]+b[0])/d];
    });
    const layers=[[.62,-half,1],[.34,-1.73,1.17],[.105,-1.52,1.06],[.024,-1.29,.83],
      [0,-1.08,.81],[0,1.04,.89],[.042,1.32,.95],[.16,1.55,1.06],[.35,1.727,1.21],[.62,half,1]];
    const contours=[];
    let prev;
    for(const [inset,z,glow] of layers) {
      const ids=[],rim=[];
      for(let i=0;i<n;i++) {
        const [a,b]=profile[i],[nx,ny]=inward[i];
        const wear=hole?1.21:1+.073*sin(a*.81+b*.52)+.054*cos(b*.94-a);
        const x=a+inset*nx*wear, y=b+inset*ny*wear;
        const color=stock.clone().lerp(patina,.53*gauss(y*.19));
        if(hole)color.lerp(patina,.96*gauss(z*.81));
        color.multiplyScalar(glow*(.99+.033*sin(2*x+y)));
        const shift=z*(1-(z/half)**2);
        ids.push(body.vertex(x,y,z,color,x+.33*nx*shift,y+.24*ny*shift));
        rim.push(new THREE.Vector2(x,y));
      }
      if(prev)for(let j=0;j<n;j++) {
        const k=(j+1)%n;
        body.quad(prev[j],prev[k],ids[k],ids[j]);
      }
      prev=ids;contours.push(rim);
    }
    return [contours[0],contours.at(-1)];
  }
  const rims=edge(outline,false);
  const hand=edge(grip,true);
  const lo=2.88,hi=43.78,width=11.89;
  const cut=[[width,lo],[-width,lo],[-width,hi],[width,hi]].map(([x,y])=>new THREE.Vector2(x,y));
  function plane(side) {
    const front=side===1;
    const boundary=rims[side],holes=front?[hand[side],cut]:[hand[side]];
    const triangles=THREE.ShapeUtils.triangulateShape(boundary,holes);
    const pts=boundary.concat(...holes);
    const ids=pts.map(({x,y})=>{
      const c=stock.clone().lerp(patina,.53*gauss(y*.19));
      if(!front)c.multiplyScalar(.92);
      if(y>44)c.lerp(clean,.16*gauss((y-49)/4));
      return body.vertex(x,y,front?half:-half,c);
    });
    for(const [a,b,c] of triangles) {
      const u=pts[b].clone().sub(pts[a]),v=pts[c].clone().sub(pts[a]);
      if((u.cross(v)>0)===front)body.tri(ids[a],ids[b],ids[c]);
      else body.tri(ids[a],ids[c],ids[b]);
    }
  }
  plane(0);plane(1);

  // Nineteen continuous, asymmetric wash grooves. The returning stroke
  // has a rounded shoulder. Each hollow runs out into the side margins.
  const halfSpan=[0,1.9,3.91,5.72,7.53,9.1,10.06,10.45,10.81,11.12,11.37,11.61,11.79,width];
  const across=halfSpan.slice(1).reverse().map(x=>-x).concat(halfSpan);
  const N=19,steps=12;
  let prev;
  for(let j=0;j<=N*steps;j++) {
    const f=j/(N*steps),cycle=j/steps;
    const t=2*PI*cycle;
    const groove=pow(.5-.5*cos(t+.19*(1-cos(t))),.84);
    const row=[];
    for(const x of across) {
      const ax=abs(x);
      const a=width-ax;
      const run=ease(a/1.64);
      const wash=gauss(x/8.19)*gauss((f-.52)/.52);
      const end=ease(min(f,1-f)*N*1.66);
      const contact=run*end;
      const dent=.037*sin(3.56*cycle+.31*x)+.047*cos(1.1*cycle-.19*x);
      const z=half-run*groove*(1.18+dent)*ease((min(f,1-f)*N-.071)/.39)-.109*wash*contact;
      const y=lo+(hi-lo)*f+contact*(.071*cos(x*.34+cycle*.71)+.043*sin(x*.45+cycle*.35));
      const c=stock.clone().lerp(clean,(.32+.56*wash)*contact);
      c.lerp(patina,.53*gauss(y*.19));
      c.multiplyScalar(1-contact*(.51*groove+.16*gauss((a-1.2)*1.35))
        +.089*contact*cos(t-.31));
      row.push(ribs.vertex(x,y,z,c));
    }
    if(prev)for(let i=1;i<row.length;i++)ribs.quad(prev[i-1],prev[i],row[i],row[i-1]);
    prev=row;
  }
  body.finish();ribs.finish();
  return root;
}

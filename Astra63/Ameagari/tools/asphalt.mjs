// Original road maps. Rebuild with node tools/asphalt.mjs. Every field and
// stroke wraps at the tile edge. Both textures are sampled in raw data space.
import { PNG } from 'pngjs';
import { mkdirSync, writeFileSync } from 'node:fs';

const folder = new URL('../public/surfaces/', import.meta.url);
mkdirSync(folder, {recursive:true});
const W = 1024, H = 2048, tau = 2*Math.PI;
const {sin,cos,min,max,floor,abs,sqrt} = Math;
let state = 972782;
const random = () => ((state = Math.imul(state,1664525)+1013904223|0)>>>0)/4294967296;
const grit = () => random()+random()+random()-1.5;
const mix = (a,b,u) => a+(b-a)*u;
const fract = x => x-floor(x);
const clamp = x => min(1,max(0,x));
const smooth = t => t*t*(3-2*t);
const step = (x,a,b) => smooth(clamp((x-a)/(b-a)));
const gauss = x => Math.exp(-x*x);
const field = (height=W) => new Float32Array(W*height);
const mean = a => a.reduce((t,x)=>t+x,0) / a.length;

function noise(nx,ny=nx*2) {
  const data = Float32Array.from({length:nx*ny},()=>random()*2-1);
  return (u,v)=>{
    const x = fract(u)*nx, y = fract(v)*ny;
    const i=floor(x), j=floor(y), i2=(i+1)%nx, j2=(j+1)%ny;
    const t=smooth(x-i);
    return mix(mix(data[i+j*nx],data[i2+j*nx],t),mix(data[i+j2*nx],data[i2+j2*nx],t),smooth(y-j));
  };
}

function save(name,red,green,blue) {
  const image = new PNG({width:W,height:red.length/W});
  const bytes = new Uint8ClampedArray(image.data.buffer,image.data.byteOffset,image.data.length);
  for(let i=0;i<red.length;i++) {
    bytes[4*i] = red[i]; bytes[4*i+1] = green[i]; bytes[4*i+2] = blue[i]; bytes[4*i+3]=255;
  }
  for(let c=0;c<3;c++) {
    let m=0,m2=0,lo=0,hi=0;
    for(let i=c;i<bytes.length;i+=4) {
      const x=bytes[i];
      m+=x; m2+=x*x; lo+=Number(x<74); hi+=Number(x>152);
    }
    m/=red.length;
    console.log(name,'RGB'[c], 'mean',m.toFixed(2),'std',sqrt(m2/red.length-m*m).toFixed(2),
      'below 74 / above 152', (100*lo/red.length).toFixed(2)+'%',(100*hi/red.length).toFixed(2)+'%');
  }
  writeFileSync(new URL(name+'.png',folder),PNG.sync.write(image,{colorType:2}));
}

// 2 x 2 metres of compacted asphalt. Seat a graded mix of angular stones
// into bitumen. Each stone has an elongated outline, a chipped shoulder,
// different embedded depth, a polished upper face and its own reflectance.
function asphalt() {
  const z=field(), stone=field(), albedo=field(), nx=field(), ny=field();
  const index = (x,y) => (x&(W-1)) + W*(y&(W-1));
  function aggregate(count,size,range) {
    for(let i=0;i<count;i++) {
      const px=random()*W, py=random()*W, rad=size+random()*range;
      const a=tau*random(), ca=cos(a), sa=sin(a), ratio=.48+.57*random();
      const level=.46+.54*random(), tilt=grit()*.22;
      const brightness=89+37*grit()+(random()<.037?58:0);
      const bound=rad*1.36;
      for(let y=floor(py-bound);y<py+bound;y++) {
        for(let x=floor(px-bound);x<px+bound;x++) {
          const u=((x-px)*ca+(y-py)*sa)/rad;
          const v=((x-px)*sa-(y-py)*ca)/(rad*ratio);
          const d=max(abs(u),abs(v+.23*u),.76*abs(v-u),.66*abs(v+u))+.12*grit();
          if(d>1) continue;
          const j=index(x,y), face=min(1.05+tilt*u,1.34-1.35*d*d);
          const height=level*face+.035*grit();
          if(height>z[j]) {
            z[j]=height;
            stone[j]=brightness+9*grit()-18*step(d,.58,1);
          }
        }
      }
    }
  }
  aggregate(83500,.62,1.47);
  aggregate(19500,1.82,1.98);
  aggregate(3200,3.28,2.71);
  const binder=noise(9,9), mottle=noise(41,41), gritMap=noise(276,276), oxidation=noise(117,117);
  for(let i=0;i<z.length;i++) {
    const u=(i%W)/W,v=floor(i/W)/W;
    const fine=grit(), macro=binder(u,v)+.72*mottle(u,v)+.36*oxidation(u,v);
    const pores=step(.56*gritMap(u,v)+fine-.58*z[i],.7,1.2);
    albedo[i]=mix(59+8*grit(),stone[i],step(z[i],.03,.51))+
      8*macro+7*gritMap(u,v)+14*fine-22*pores;
    z[i]=.59*z[i]+.139*fine+.1*gritMap(u,v)+.22*macro-.29*pores;
  }
  const correction=80-mean(albedo);
  for(let y=0,i=0;y<W;y++) {
    for(let x=0;x<W;x++,i++) {
      albedo[i]+=correction;
      // OpenGL tangent frame. Increasing V points toward the first scanline.
      const dx=(z[index(x-1,y)]-z[index(x+1,y)])*1.02;
      const dy=(z[index(x,y+1)]-z[index(x,y-1)])*1.02;
      const inv=128/sqrt(dx*dx+dy*dy+1);
      nx[i]=128+inv*dx;
      ny[i]=128+inv*dy;
    }
  }
  save('asphalt',nx,ny,albedo);
}

// At 4.88 mm per texel, a hairline is subpixel. Use distance coverage
// and a soft damaged lip so the network remains visible across mip levels.
function fractures(mask,wear) {
  const edgeNoise=noise(197);
  function fracture(x,y,angle,len,width,depth=2,opacity=1) {
    let a=angle;
    for(let t=0;t<len;) {
      const stepLength=3+random()*12;
      a=angle+(a-angle)*.63+grit()*.55;
      const c=cos(a),s=sin(a);
      for(let u=0;u<stepLength;u+=.72) {
        const px=x+u*c+.69*grit(),py=y+u*s+.69*grit();
        const radius=width*(1-.81*((t+u)/len))*(.96+grit()*.27);
        const pad=2+radius*1.73;
        for(let j=floor(py-pad);j<=py+pad;j++) {
          for(let i=floor(px-pad);i<=px+pad;i++) {
            const k=(i&(W-1))+(j&(H-1))*W;
            const dist=Math.hypot(i-px,j-py);
            const damage=step(dist,radius+1.08,radius-.32);
            const edge=step(dist,radius*1.55+2,radius);
            const chip=edgeNoise(i/W,j/H);
            mask[k]=min(mask[k],255-opacity*((200+chip*21)*damage+31*edge));
            wear[k]=min(wear[k],-opacity*edge*(27+12*chip));
          }
        }
      }
      x+=stepLength*c; y+=stepLength*s; t+=stepLength;
      if(depth && random()<.119) fracture(x,y,a+(random()<.5?-1:1)*(.48+random()*.72),
        len*(.12+.21*random()),width*.57,depth-1,opacity*.91);
    }
  }
  fracture(195,1920,1.26,654,1.22);
  fracture(226,167,-.29,289,1.07);
  fracture(744,1277,-1.33,702,1.74);
  fracture(746,1277,1.78,224,1.11);
  fracture(886,1001,3.67,497,.91);
  fracture(234,735,1.82,336,1.47);
  for(let i=0;i<19;i++) fracture(random()*W,random()*H,random()*tau,35+random()*147,.34+.67*random(),1,.76);
}

function puddles() {
  const level=field(H), wear=field(H), mask=field(H).fill(255);
  fractures(mask,wear);
  const warpX=noise(4),warpY=noise(5), ripple=noise(13), wind=noise(26);
  const basin=noise(3),low=noise(6),mid=noise(14),edge=noise(32),silt=noise(77),chips=noise(189);
  const tyre=noise(129,24),slip=noise(3,9),stain=noise(8),oxidation=noise(43),gritMap=noise(381);
  const hist=new Uint32Array(8192);
  for(let y=0,i=0;y<H;y++) {
    for(let x=0;x<W;x++,i++) {
      const u=x/W,v=y/H;
      const f=grit(), fine=gritMap(u,v)+.64*f, chip=chips(u,v)+.56*fine;
      const rough=silt(u,v)+.62*chip;
      const dx=.059*warpX(u,v)+.019*ripple(u,v)+.0063*wind(u,v)+.0026*rough;
      const dy=.033*warpY(u,v)+.011*wind(u,v)+.0036*ripple(u,v)+.0019*chip;
      const a=u+dx,b=v+dy;
      const p=u-.5, wheel=abs(p+.022*sin(tau*v)+.016*slip(u,v))-.149;
      const track=gauss(wheel/.045), rut=gauss(wheel/.082), center=gauss(p/.27);
      const large=.61*basin(a,b)+.61*low(a,b)+.39*mid(a,b);
      const breakup=.212*edge(u+dx*.32,v+dy*.38)+.126*rough+.046*f;
      // Broad depressions, two wandering wheel paths and less water at
      // the drying edges. A few linked depressions reflect the front lamps.
      const depth=large+breakup+.4*center+.38*rut+.14*track*tyre(u,v)
        + 1.26*gauss((p+.023+dx*.58)/.158)*gauss((fract(v+.5-.752+dy*.35)-.5)/.091);
      const bin=max(0,min(hist.length-1,Math.round((depth+4)*1024)));
      level[i]=bin; hist[bin]++;

      const oil=step(.69*stain(a,b)+.33*rough+.19*chip+.29*mid(u,v),.58,1.27);
      const dust=oxidation(u,v)*7+11*stain(u,v)+rough*4+fine*6;
      wear[i]+=160+dust-38*oil+track*(10*tyre(u,v)+8)-8*rut+5*f;
      // Two old road cuts with rough tar seams and mismatched aggregate.
      for(const [cx,cy,hx,hy,angle,value] of repairs) {
        const qx=u-cx,qy=(v-cy)*2;
        if(abs(qx)>.31 || abs(qy)>.39) continue;
        const j=abs(qx+angle*qy)-hx,k=abs(qy-angle*qx)-hy;
        const dist=max(j,k)+.0031*rough+.0015*chip+.0027*wind(u,v);
        wear[i]+=step(dist,.008,-.005)*(value+5*rough);
        const seam=step(abs(dist),.009,.0008);
        mask[i]=min(mask[i],255-seam*(124+32*rough));
        wear[i]-=29*seam;
      }
    }
  }
  // Percentile thresholds preserve wet/dry area without binary outlines.
  let sum=0, dry=0, wet=0;
  for(let i=0;i<hist.length;i++) {
    sum+=hist[i];
    if(sum<level.length*.18) dry=i;
    if(sum<level.length*.72) wet=i;
  }
  const correction=160-mean(wear);
  for(let i=0;i<level.length;i++) {
    const v=level[i];
    level[i]=v<dry ? max(0,74+(v-dry)*.079)
      : v<wet ? mix(74,152,(v-dry)/(wet-dry)) : min(255,152+(v-wet)*.123);
    wear[i]+=correction;
  }
  save('puddles',level,wear,mask);
}
const repairs=[[.269,.629,.074,.146,.051,-26],[.776,.16,.098,.091,-.078,16]];
asphalt();
puddles();

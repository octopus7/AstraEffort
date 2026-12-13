// Original branchlet atlas for the garden. Rasterized at 2x, then dilated for
// correct linear filtering of alpha-tested leaf silhouettes in WebGL.
import { PNG } from 'pngjs';
import { writeFileSync } from 'node:fs';

const side = 256, n = side * 4, image = new PNG({width:n,height:n});
const tile = new Uint8ClampedArray(side * side * 16);
let seed = 11335;
const rnd = () => (seed = (Math.imul(seed, 22695477) + 1) >>> 0) / 4294967296;
const scale = (rgb,v) => rgb.map(c => Math.min(255,c*v));
const sin = Math.sin, cos = Math.cos;
const twig = [116, 94, 63];
const greens = [[163,178,86],[138,167,97],[92,133,78],[107,145,80],[169,180,97]];
const green = () => greens[Math.floor(rnd() * greens.length)];

// Local coordinates run up the stem from its base, angles clockwise from vertical.
function blade(x,y,a,length,w,c,bend=0,shape='line') {
  const dx = sin(a), dy = cos(a);
  const pad = w + Math.abs(bend) + 1;
  const xmin = Math.max(3, Math.floor(2 * (x + Math.min(dx*length,0) - pad)));
  const xmax = Math.min(side*2-3, Math.ceil(2 * (x + Math.max(dx*length,0) + pad)));
  const ymin = Math.max(3, Math.floor(2 * (y + Math.min(dy*length,0) - pad)));
  const ymax = Math.min(side*2-3, Math.ceil(2 * (y + Math.max(dy*length,0) + pad)));
  const face = rnd() > 0.5 ? 1 : -1;
  for(let iy=ymin;iy<ymax;iy++) {
    for(let ix=xmin;ix<xmax;ix++) {
      const u = ix/2 - x, v = iy/2 - y;
      const t = (dx*u + dy*v) / length;
      if(t<0 || t>1) continue;
      const h = (dy*u - dx*v - bend * (4*t*(1-t))) / w;
      let power = 1, radius = 1 - 0.3*t;
      if (shape === 'leaf') {
        radius = Math.pow(4*t*(1-t), 0.83) * (1.24 - 0.48*t) * (0.975 + 0.025*cos(110*t));
        if(Math.abs(h) > radius) continue;
        const vein = Math.abs((t*8 - Math.abs(h)*1.34 + 0.5) % 1 - 0.5);
        power = 0.73 + t*0.39 + h*face*0.2 + 0.11*rnd() + (vein < 0.05 ? 0.085 : 0)
          + (Math.abs(h) < 0.048 ? 0.35 : 0);
      }
      if(shape === 'needle') { radius = 1 - 0.78*t; power = 0.56 + t*0.67; }
      if(Math.abs(h)>radius) continue;
      const p = ((side*2-1-iy)*side*2 + ix)*4;
      for(let i=0;i<3;i++) tile[p+i] = c[i]*power;
      tile[p+3] = 255;
    }
  }
  return [x+dx*length,y+dy*length];
}

function needles(style) {
  const spine = blade(128,0,(rnd()-.5)*.21,167,3.4,twig);
  const count = [9,8,7,6][style];
  for (let j=0;j<count;j++) {
    const t = .16+j*.79/(count-1);
    const a = (j%2 ? 1 : -1) * (1.48-.87*t)*(.67+.53*rnd());
    const sprout = blade(128+(spine[0]-128)*t,spine[1]*t,a,28+rnd()*39,1.85,twig);
    for (let k=0;k<78;k++) {
      const b = a*.68 + (rnd()-.5)*3.2;
      const tint = scale(green(),.72+rnd()*.42);
      blade(sprout[0] + (rnd()-.5)*17,sprout[1]+(rnd()-.5)*24,b,
        24+34*rnd(),1.02+1.24*rnd(),tint,rnd()*8-4,'needle');
    }
    if(j%2) blade(...sprout,a*.46,45+15*rnd(),2.3,[176,174,104],2,'needle');
  }
}

function spray() {
  const base = blade(128,0,(rnd()-.5)*.13,44,3,twig);
  for(let k=0;k<5;k++) {
    const a = (k-2)*.49 + .15*(rnd()-.5);
    const length = Math.cos(a) * (129 + rnd()*22);
    const p = blade(...base,a,length,1.9,scale(twig,1.1));
    for(let j=0;j<7;j++) {
      const t = j / 7 * 0.85 + 0.18, b = 0.65*a + (j%2?1:-1) * (0.61+0.95*rnd());
      const q = blade(base[0]+(p[0]-base[0])*t,base[1]+(p[1]-base[1])*t,b,7,1,twig);
      blade(...q,b,33+23*rnd(),7.5+7.5*rnd(),scale(green(),0.77+0.32*t),12*rnd()-6,'leaf');
    }
    blade(...p,a+rnd()*.5-.25,39+20*rnd(),9+6*rnd(),scale(green(),1.25),8*rnd()-4,'leaf');
  }
}

for(let cell = 0; cell<16;cell++) {
  tile.fill(0);
  if(cell<4) needles(cell);
  else if(cell<8) spray();
  else if(cell<11) {
    blade(128,0,0,236,68+10*(cell-8),[191,209,161],17*rnd()-8,'leaf');
  } else if(cell===11) {
    const stem = blade(128,0,0,77,4,[165,154,105]);
    for(let i=-3;i<=3;i++) blade(...stem,i*.595,167-Math.abs(i)*25,20+12*rnd(),[203,201,164],6*rnd(),'leaf');
  } else {
    for(let k=0;k<22;k++) {
      const a = (rnd()-.5)*1.4;
      blade(128+(rnd()-.5)*42,0,a,cos(a)*(115+130*rnd()),3+7*rnd(),scale(green(),.86+.25*rnd()),40*(rnd()-.5),'needle');
    }
  }
  for(let y=0;y<side;y++) {
    for(let x=0;x<side;x++) {
      const i = (Math.floor(cell/4)*side*n + y*n + (cell%4)*side + x)*4;
      const p = (y*4*side + x*2)*4;
      const samples = [p,p+4,p+side*8,p+side*8+4].filter(k=>tile[k+3]);
      for(let j=0;j<3;j++) image.data[i+j] = samples.length ? samples.reduce((sum,k)=>sum+tile[k+j],0)/samples.length : 0;
      image.data[i+3] = (samples.length / 4) ** .7 * 255;
    }
  }
}
// Carry color into the transparent border to prevent black fringes in mipmaps.
for(let pass=0;pass<12;pass++) {
  const raw = new Uint8Array(image.data);
  for(let p=0;p<raw.length;p+=4) {
    if (raw[p+1]) continue;
    for(const d of [-4,4,-n*4,n*4]) {
      if(!raw[p+d+1]) continue;
      image.data[p] = raw[p+d]; image.data[p+1] = raw[p+d+1]; image.data[p+2] = raw[p+d+2];
      break;
    }
  }
}
writeFileSync(new URL('../public/surfaces/branchlets.png',import.meta.url),PNG.sync.write(image));

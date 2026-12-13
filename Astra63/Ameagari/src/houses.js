import * as THREE from 'three';
import { lots, lotGroup, box, cyl, rod, mat, lit, rand, emit, roadX, roadYaw } from './core.js';

const sides = [-1, 1];
const halfPi = Math.PI * .5;
const choose = (array, rng) => array[Math.floor(rng() * array.length)];
const names = ['宮本','山田','大塚','松井','田中','鈴木','河合','岡田','石川','原田','和田','中野','片岡','三浦','水野','高木','佐々木','平野','小林','青木','渡辺','森田','川口','吉田'];

function sub(g, x, y, z, yaw = 0) {
  const p = new THREE.Group();
  p.position.set(x, y, z);
  p.rotation.y = yaw;
  g.add(p);
  return p;
}

function canvasMap(width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d'));
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

// Glowing fabric, blinds and silhouetted interiors. Each pane reads a region
// of this atlas, with joinery and tracks in front of it in actual geometry.
function curtains() {
  const random = rand(32769);
  const map = canvasMap(1536, 1024, c => {
    for (let n = 0; n < 16; ++n) {
      c.save();
      c.translate(n % 4 * 384, Math.floor(n / 4) * 256);
      c.beginPath();
      c.rect(0, 0, 384, 256);
      c.clip();
      const x = 64 + random() * 256;
      const colors = [
        ['#fff5c6','#ffc381','#995131'], ['#fffbd9','#ffe6b3','#b18051'],
        ['#ffdd92','#ea9454','#723823'], ['#ffd99a','#bc7340','#54342a'],
        ['#e8e7cf','#b6b499','#52504b'], ['#eba758','#804427','#372324'],
        ['#443c38','#303136','#18151a'], ['#2d3640','#222733','#14181e']
      ][n % 8];
      const grad = c.createRadialGradient(x, 32, 6, x, 40, 300);
      colors.forEach((col, index) => grad.addColorStop(index / 2, col));
      c.fillStyle = grad;
      c.fillRect(0, 0, 384, 256);
      if (n % 3 === 0) {
        c.save();
        c.filter = 'blur(5px)';
        c.fillStyle = 'rgba(39,21,19,0.48)';
        const p = n % 2 ? 280 : 37;
        c.fillRect(p-38, 145, 133, 115);
        c.fillRect(p+20, 40, 47, 105);
        for (let i = 0; i < 17; i++) c.fillRect(p+random()*127-37, 120+random()*22, 8+random()*12, 40);
        for (let i = 0; i < 24; i++) {
          c.beginPath();
          c.ellipse(384-p+random()*46-23, 155+random()*88, 8, 40, random()*3, 0, Math.PI*2);
          c.fill();
        }
        c.restore();
      }
      if (n % 5 === 2) {
        for (let y=6;y<256;y+=9) {
          c.fillStyle = '#30170758';
          c.fillRect(0, y, 384, 2);
          c.fillStyle = '#ffefd23d';
          c.fillRect(0, y+2, 384, 2);
        }
      } else if (n % 4 !== 0) {
        for (let i=0; i<384;) {
          const step = 9 + random()*18, a = random()*.22 + .06;
          const fold = c.createLinearGradient(i, 0, i+step, .15);
          fold.addColorStop(0, 'rgba(57,21,8,.05)');
          fold.addColorStop(.18, 'rgba(33,11,7,'+a+')');
          fold.addColorStop(.8, 'rgba(255,239,204,.06)');
          fold.addColorStop(1, 'rgba(57,21,8,.05)');
          c.fillStyle = fold;
          c.fillRect(i, 0, step+.5, 256);
          i += step;
        }
      }
      c.fillStyle = 'rgba(50,21,10,.15)';
      c.fillRect(n % 2 ? 170 : 204, 0, 10, 256);
      for (const [width, height] of [[384, 0], [0, 256]]) {
        const edge = c.createLinearGradient(0, 0, width, height);
        edge.addColorStop(0, '#190e0e96');
        edge.addColorStop(.09, '#170e1100');
        edge.addColorStop(.81, '#1e111005');
        edge.addColorStop(1, '#2814118f');
        c.fillStyle = edge;
        c.fillRect(0,0,384,256);
      }
      c.restore();
    }
  });
  return new THREE.MeshStandardMaterial({
    emissiveMap:map, emissive:0xfff8ed, emissiveIntensity:1.84,
    color:0x252731, metalness:.12, roughness:.12,
  });
}

function plates() {
  const map = canvasMap(1024, 1024, c => {
    for (let i=0; i<24; ++i) {
      c.save();
      c.translate(i%4 * 256, Math.floor(i/4)*160);
      c.fillStyle = i%3 ? '#15475a' : '#164e3c';
      c.fillRect(0,0,256,80);
      c.strokeStyle = '#e3dcbe';
      c.strokeRect(7,6,242,68);
      c.textAlign = 'center';
      c.fillStyle = '#f8f1da';
      c.font = '600 29px "Yu Gothic", Meiryo, sans-serif';
      c.fillText('桜台二',64,50);
      c.font = 'bold 34px Arial';
      c.fillText('16−'+(1+i),179,53);
      c.fillStyle = i%2 ? '#282524' : '#cdc4ae';
      c.fillRect(0,80,256,80);
      c.fillStyle = i%2 ? '#fcdfb2' : '#392d22';
      c.font = 'bold 51px "Yu Mincho", "MS Mincho", serif';
      c.fillText(names[i].split('').join(' '), 128, 138, 223);
      c.restore();
    }
  });
  return new THREE.MeshStandardMaterial({ map, roughness:.31, metalness:.08 });
}

function panel(g, material, x, y, z, w, h, u, v, du, dv) {
  const geo = new THREE.PlaneGeometry(w,h);
  const uv = geo.attributes.uv;
  for (let i=0; i<uv.count; ++i) uv.setXY(i, u+uv.getX(i)*du, 1-v-dv+uv.getY(i)*dv);
  const p = new THREE.Mesh(geo, material);
  p.position.set(x,y,z);
  g.add(p);
  return p;
}

// Rain collects beneath projecting caps and sills. Streaks run down from
// the edge, picking out coarser patches in the plaster and cast concrete.
function runoff() {
  const map=canvasMap(1024,384,c=>{
    const rng=rand(613);
    const ink=(opacity)=>'rgba(18,17,12,'+opacity+')';
    const shade=c.createLinearGradient(0,0,0,384);
    shade.addColorStop(0,ink(.46));
    shade.addColorStop(.045,ink(.19));
    shade.addColorStop(.24,ink(.04));
    shade.addColorStop(.8,ink(0));
    c.fillStyle=shade;
    c.fillRect(0,0,1024,384);
    for(let i=0;i<128;i++) {
      const x=rng()*1024;
      const length=28+Math.pow(rng(),2)*342;
      const width=1+rng()*7;
      const stain=c.createLinearGradient(0,0,0,length);
      stain.addColorStop(0,ink(.12+rng()*.18));
      stain.addColorStop(.47,ink(.045+rng()*.084));
      stain.addColorStop(1,ink(0));
      c.fillStyle=stain;
      for(let j=0;j<6;j++) {
        const y=j*length/6;
        c.fillRect(x+rng()*2,y,width*(1-j*.08),length/6+.5);
      }
    }
  });
  return new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false,opacity:.72});
}

function streak(g,a,x,y,z,w,h) {
  const du=Math.min(.94,w*.32);
  panel(g,a.runoff,x,y-h/2,z,w,h,a.patina()*(1-du),0,du,1);
}

// A tiled slope is built from horizontal courses of a curved kawara section.
// Each course ends in a lip. The end disks also read from below the eaves.
function slope(g, a, width, run, pitch, eave, inlay = true) {
  const angle = Math.atan(pitch);
  const len = Math.hypot(run, run*pitch);
  const pieces = Math.round(width/.272);
  const span = width / pieces;
  const rows = Math.max(1, Math.round(len/.26));
  const tile = len/rows;
  const p = sub(g,0,eave+pitch*run,0);
  p.rotation.x = angle;
  box(p, a.wood, 0,-.059,len/2,width,.094,len);
  box(p, a.rim, 0,-.085,len-.042,width+.03,.116,.092);
  for (const side of sides) box(p,a.rim,side*(width/2-.028),-.081,len/2,.082,.135,len+.004);
  for (let i=0; i<pieces; i+=2) {
    box(p,a.wood,(i+.5)*span-width/2,-.122,len-.45,.062,.07,Math.min(len,.85));
  }
  const pos=[],uv=[],indices=[];
  const profile = [[0,.047],[.145,.059],[.28,.031],[.52,.008],[.76,.011]];
  const count = pieces*profile.length+1;
  for (let j = 0; j < rows; ++j) {
    // The upper courses cannot be seen from street level. Keep their curved
    // profile but omit the hidden joints so they only need a single strip.
    const skip = Math.max(0, rows - (inlay ? 5 : 1));
    if (j > 0 && j < skip) continue;
    const k = pos.length/3;
    for (let t=0; t<2; ++t) {
      for (let i=0; i<count; ++i) {
        const [dx,dy] = profile[i%profile.length];
        const x = (Math.floor(i/profile.length)+dx)*span;
        const z = (j === 0 && t===1 && skip>0 ? skip : j+t)*tile;
        pos.push(x-width/2, dy+t*.023, z);
        uv.push(x,z);
        if (t===0 && i+1<count) {
          const o = k+i;
          indices.push(o,o+count,o+1,o+1,o+count,o+count+1);
        }
        if (t===0 && j>0 && i+1<count) {
          const o = k+i;
          indices.push(o-count,o,o+1,o-count,o+1,o-count+1);
        }
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  p.add(new THREE.Mesh(geo,a.tile));
  box(p,a.tile,0,.016,len-.007,width,.036,.03);
  for(let i=0;i<pieces;i++) {
    const x = span*(i+.14)-width/2;
    cyl(p,a.tile,x,.031,len-.043,.055,.055,.113,9,halfPi);
    if(inlay) cyl(p,a.rim,x,.031,len+.012,.038,.038,.012,8,halfPi);
    if(width<3) {
      // Recessed roundel and three raised beads in each exposed gate tile.
      cyl(p,a.dark,x,.031,len+.014,.041,.041,.005,12,halfPi);
      for(let j=0;j<3;j++) {
        const angle=j*Math.PI*2/3;
        cyl(p,a.tile,x+.018*Math.sin(angle),.031+.018*Math.cos(angle),len+.017,.014,.014,.009,7,halfPi);
      }
    }
  }
}

function roof(g,a,w,d,h,turn) {
  const p = sub(g,0,h,-d/2,turn?halfPi:0);
  const width = turn ? d : w;
  const depth = turn ? w : d;
  const pitch = a.pitch;
  const run = depth/2+.55;
  const top = run*pitch;
  box(p,a.plaster,0,.275*pitch-.01,0,width,.55*pitch+.032,depth);
  for (const side of sides) {
    slope(sub(p,0,0,0,side<0 ? Math.PI:0),a,width+.82,run,pitch,0,turn || side===1);
    const end = sub(p,side*(width/2-.012),0,0,halfPi*side);
    const geo = new THREE.BufferGeometry();
    const half = depth/2;
    geo.setAttribute('position',new THREE.Float32BufferAttribute([-half,.55*pitch,0,half,.55*pitch,0,0,top,0],3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,depth,0,half,top],2));
    geo.setIndex([0,1,2]);
    geo.computeVertexNormals();
    end.add(new THREE.Mesh(geo,a.plaster));
    box(end,a.wood,0,.09,0,depth,.18,.13);
    for(let i=-2;i<=2;i++) {
      const height = top-Math.abs(i)*pitch*depth*.174;
      box(end,a.wood,i*depth*.174,height/2,.016,.089,height,.08);
    }
    box(end,a.wood,0,top*.56,.031,depth*.44,.108,.1);
    for (const sign of sides) {
      box(end,a.rim,sign*run/2,top/2-.055,.392,Math.hypot(run,top)+.043,.18,.096,0,0,-sign*Math.atan(pitch));
    }
    const sideZ = side * (width/2+.445);
    cyl(p,a.tile,sideZ,top+.17,0,.132,.17,.102,10,0,0,halfPi);
    cyl(p,a.rim,sideZ+side*.052,top+.17,0,.101,.101,.013,10,0,0,halfPi);
    cyl(p,a.tile,sideZ+side*.065,top+.17,0,.067,.067,.026,10,0,0,halfPi);
    for (const s of sides) {
      box(end,a.tile,s*.158,top+.048,.441,.133,.172,.071,0,0,-s*.497);
      box(end,a.rim,s*.43,top-.323,.08,.106,.354,.233);
    }
  }
  box(p,a.tile,0,top+.093,0,width+.86,.157,.29);
  rod(p,a.tile,[-width/2-.48,top+.18,0],[width/2+.48,top+.18,0],.088,10);
}

function pane(g,a,w,h,type,z) {
  if (type === -1) {
    box(g,a.glass,0,0,z,w,h,.019);
    return;
  }
  panel(g,a.glow,0,0,z,w,h,(type%4+.012)*.25,(Math.floor(type/4)+.012)*.25,.244,.244);
}

// Sliding sash (including deep returns, flashing, shutter pocket and sill).
function windowUnit(parent,a,x,y,w,h,type,mode) {
  const p = sub(parent,x,y,.06);
  const aluminum = a.modern ? a.anodized : a.wood;
  const closed = type === -2;
  box(p,a.dark,0,0,.004,w+.163,h+.156,.112);
  for (const sign of sides) {
    box(p,aluminum,sign*(w/2+.029),0,.084,.06,h+.094,.123);
    box(p,aluminum,0,sign*(h/2+.03),.103,w+.15,.063,.16);
    box(p,a.trim,0,sign*(h/2-.011),.085,w,.027,.059);
    box(p,a.trim,sign*(w/2-.019),0,.085,.042,h,.052);
  }
  box(p,a.metal,0,-h/2-.064,.17,w+.22,.035,.144,.075);
  const stainHeight = Math.min(.66,Math.max(.08,y-h/2-(y>3?3.21:.453)));
  const planks = mode!=='plain' && (y>3 ? a.cladUpper : a.timber);
  streak(parent,a,x,y-h/2-.065,planks?.041:.003,w+.14,stainHeight);
  if (closed) {
    box(p,a.shutter,0,0,.116,w,h,.051);
    const count = Math.round(h/.093);
    for (let j=1; j<count; j++) {
      box(p,a.anodized,0,-h/2+h*j/count,.144,w,.012,.018);
    }
    box(p,a.trim,0,0,.153,.036,h,.041);
  } else {
    pane(p,a,w-.01,h-.01,type,.064);
    const count = w>2.6 ? 4 : 2;
    for(let j=1;j<count;++j) {
      box(p,a.trim,w*(j/count-.5),0,.101,j%2?.049:.059,h,.069);
    }
    if (h>1.6 || mode==='lattice') {
      box(p,a.trim,0,h*.328,.094,w,.038,.053);
    }
    if (mode==='lattice') {
      for (let i=1; i<8; i++) {
        if(i%2 || count<4) box(p,aluminum,w*(i/8-.5),0,.09,.018,h,.021);
      }
      for (let i=1; i<5; i++) {
        box(p,aluminum,0,h*(i/6-.5),.09,w,.018,.021);
      }
    }
    if (mode==='bars') {
      for(let i=-w/2+.06; i<w/2; i+=.119) box(p,a.anodized,i,0,.211,.019,h+.08,.023);
      for(const s of sides) box(p,a.anodized,0,s*h*.38,.204,w+.123,.029,.078);
    }
    if (mode==='shade') {
      box(p,a.metal,0,h/2+.18,.185,w+.4,.053,.57,.17);
      box(p,a.anodized,0,h/2+.122,.45,w+.41,.067,.038);
      for (const s of sides) rod(p,a.anodized,[s*w*.48,h/2-.09,.069],[s*w*.48,h/2+.116,.36],.016);
    }
  }
}

function balcony(g,a,x,w,y,solid) {
  const p = sub(g,x,y,0);
  const frame = a.anodized;
  const length = w+.28;
  const depth = .88;
  box(p,a.mortar,0,0,.46,length+.06,.105,.96);
  box(p,a.metal,0,-.032,.937,length+.078,.145,.056);
  for (let i=-1;i<=1;i++) {
    box(p,frame,i*.475*length,-.113,.439,.075,.086,.896);
    rod(p,frame,[i*.475*length,-.115,.653],[i*.475*length,-.56,.049],.04,6);
  }
  for(const sign of sides) {
    const end = sign*length/2;
    box(p,frame,end,.561,depth,.067,1.1,.068);
    box(p,frame,end,1.09,.466,.055,.056,.865);
    box(p,frame,end,.201,.466,.048,.048,.863);
    for(let z=.17;z<.84;z+=.128) box(p,frame,end,.624,z,.023,.92,.023);
  }
  box(p,frame,0,1.09,depth,length+.078,.068,.083);
  box(p,frame,0,.192,depth,length,.057,.056);
  if (solid) box(p,a.shutter,0,.457,depth,length,.706,.029);
  const count = Math.round(length/.118);
  for(let i=1;i<count;i++) {
    const post = i % 8 === 0;
    const bar = post ? .054:.022;
    box(p,frame,length*(i/count-.5),.617,depth+.014,bar,.94,bar);
  }
  // Laundry poles, folded brackets and the odd hanger left out after rain.
  for (const s of sides) {
    const x0 = s*(length/2-.097);
    rod(p,frame,[x0,.85,.79],[x0,1.95,.786],.021);
    rod(p,frame,[x0,1.86,.774],[x0,1.87,1.12],.016);
    rod(p,frame,[x0,1.53,.78],[x0,1.86,1.056],.012);
  }
  rod(p,a.nickel,[-w/2-.36,1.895,1.033],[w/2+.36,1.895,1.033],.016);
  const peg = choose([a.trim,a.metal,a.nickel],a.random);
  for(let i=0;i<3;i++) {
    const q = sub(p,-w*.31+i*.17,1.887,1.031,1.31+i*.17);
    rod(q,peg,[0,.028,0],[0,-.086,0],.005,5);
    rod(q,peg,[-.191,-.18,0],[.191,-.18,0],.005,5);
    for (const s of sides) rod(q,peg,[s*.191,-.18,0],[0,-.086,0],.005,5);
  }
}

function sconce(g,a,x,y,z,on) {
  const p = sub(g,x,y,z);
  box(p,a.anodized,0,0,.04,.121,.287,.102);
  box(p,on?a.bulb:a.stone,0,0,.141,.156,.252,.113);
  for(const s of sides) {
    box(p,a.anodized,0,s*.141,.144,.197,.037,.154);
    box(p,a.anodized,s*.074,0,.197,.012,.252,.012);
    box(p,a.anodized,0,s*.059,.2,.164,.009,.009);
  }
}

function porch(g,a,x,z,on,gateLit) {
  const p = sub(g,x,0,z);
  box(p,a.stone,0,.059,.495,1.943,.144,1.02);
  box(p,a.stone,0,.174,.386,1.866,.133,.83);
  box(p,a.mortar,0,.246,.39,1.882,.038,.848);
  for (const sign of sides) {
    box(p,a.wood,.877*sign,1.337,.096,.115,2.261,.204);
    box(p,a.rim,.813*sign,1.31,.157,.032,2.136,.073);
    box(p,a.anodized,.877*sign,.295,.097,.124,.285,.213);
  }
  box(p,a.wood,0,2.421,.081,1.912,.13,.196);
  box(p,a.trim,0,.268,.115,1.694,.056,.232);
  box(p,a.dark,0,1.354,.047,1.654,2.102,.092);
  const door = sub(p,0,1.485,0);
  pane(door,a,1.609,1.762,on ? choose([2,3,8,5],a.random):7,.1);
  box(p,a.wood,0,.458,.116,1.626,.366,.059);
  for(let j=0; j<3; ++j) {
    box(p,a.wood,0,[.634,2.124,2.331][j],.14,1.621,.061,.084);
  }
  const count = a.modern ? 6 : 18;
  for (let j=1;j<count;j++) {
    const mid = j===count/2;
    box(p,a.wood,1.61*(j/count-.5),1.362,.141,mid?.084:.028,2.119,.069);
  }
  for (const s of sides) {
    box(p,a.wood,s*.416,.46,.154,.658,.205,.026);
    rod(p,a.nickel,[s*.071,.993,.205],[s*.071,1.202,.205],.011);
    for (const y of [.994,1.201]) box(p,a.nickel,s*.071,y,.186,.026,.022,.052);
  }
  const lantern = Math.sign(x)>0 ? -1.037:1.037;
  sconce(p,a,lantern,1.94,.055,on);
  if(on && !gateLit) emit(p,[lantern,1.913,.44],0xffb768,4.6,3.55,'door');
  box(p,a.anodized,lantern,1.316,.092,.092,.17,.081);
  box(p,a.nickel,lantern,1.302,.135,.064,.034,.007);
  box(p,lit(0xf99044,.7),lantern,1.358,.137,.014,.006,.006);
  return p;
}

// A cutout skin of lichen and algae, separate from the masonry. A continuous
// damp line runs across multiple individual blocks and their mortar joints.
function lichen() {
  const map = canvasMap(1024,256,c => {
    const rng = rand(924495);
    const knots = Float32Array.from({length:32768},rng);
    function noise(x,y) {
      const i = Math.floor(x), j = Math.floor(y);
      const fx = x-i, fy = y-j;
      const k = i+j*137;
      return ((1-fx)*knots[k&32767]+fx*knots[(k+1)&32767])*(1-fy)+
        ((1-fx)*knots[(k+137)&32767]+fx*knots[(k+138)&32767])*fy;
    }
    const img = c.createImageData(1024,256);
    const d = img.data;
    for(let y=0;y<256;y++) for(let x=0;x<1024;x++) {
      const offset = (y*1024+x)*4;
      const grain = rng();
      const broad = noise(x*.012,y*.021);
      const band = noise(x*.037,y*.045);
      const fine = noise(x*.129,y*.183);
      const v = .4*broad+.24*band+.19*fine+.17*grain;
      const t = y/256;
      const weight = v + t*t*.47 + Math.pow(noise(x*.035,8),5)*t*.21;
      const light = 28+v*48+grain*37-(1-broad)*15;
      d[offset]=light*.88;
      d[offset+1]=light*(.85+.29*band);
      d[offset+2]=light*(.52+.27*broad);
      d[offset+3]=weight>.85?255:0;
    }
    c.putImageData(img,0,0);
  });
  return new THREE.MeshStandardMaterial({map,alphaTest:.46,roughness:.89});
}

function blocks(g,a,x,w,n,open,wood) {
  if (w < .03) return;
  const p = sub(g,x,0,0);
  const length = Math.max(1, Math.round(w/.397));
  const step = w/length;
  const height = n*.2;
  const openRow = open ? n-2 : -1;
  const joint = .01;
  const shell = .158;
  const wallBack = -.083;
  for(let row=0;row<n;row++) {
    const y = .2*row+.1;
    if(row !== openRow) box(p,a.grout,0,y,-.088,w,.2,.139);
    for(let i=0;i<length;i++) {
      const cx = (i+.5)*step-w/2;
      const concrete = choose(a.blocks,a.random);
      if(row===openRow && i%2===1) {
        for(const sign of sides) {
          box(p,concrete,cx,y+sign*.079,wallBack,step-joint,.034,shell);
          box(p,concrete,cx+sign*(step/2-.026),y,wallBack,.044,.134,shell);
          box(p,concrete,cx+sign*.056,y,wallBack,.04,.171,shell,0,0,-sign*.712);
        }
      } else {
        box(p,concrete,cx,y,wallBack-a.random()*.004,step-joint,.19,shell);
      }
    }
    if (row===openRow) box(p,a.grout,0,y-.097,-.088,w,.012,.141);
  }
  const splits = Math.max(1, Math.round(w/.79));
  for (let i=0;i<splits;i++) box(p,a.cap,(i+.5)*w/splits-w/2,height+.031,-.082,w/splits-.006,.068,.226);
  streak(p,a,0,height,.0019,w,open?.198:Math.min(height,.596));
  if(n>0) {
    const range = Math.min(.68,height);
    panel(p,a.moss,0,range/2,.001,w,range,a.random()*.26,.04,.73,.96);
  }
  if (!wood) return;
  const fence = sub(p,0,height+.065,-.081);
  const count = Math.max(1,Math.round(w/.137));
  const top = 1.09+a.random()*.24;
  for (const y of [.18,top-.184]) box(fence,a.wood,0,y,-.043,w,.084,.048);
  const horizontal = a.id===12 || a.id===6 || a.id===17;
  if (horizontal) {
    const n=Math.round(top/.12);
    for(let j=0;j<n;j++) {
      box(fence,choose(a.siding,a.patina),0,top*(j+.5)/n,.004,top/n-.013,w,.047,0,0,halfPi);
    }
  }
  for (let i=0;i<count;i++) {
    const cx = (i+.5)*w/count-w/2;
    const h = top-.037-a.random()*.012;
    const board=choose(a.siding,a.random);
    if (!horizontal) {
      box(fence,board,cx,top-h/2,.002,w/count-.011,h,.041);
      if (i%2===0) for(const y of [.182,top-.185]) cyl(fence,a.trim,cx,y,.023,.006,.006,.006,6,halfPi);
    }
  }
  for (let i=0;i<=splits;i++) {
    const x=(w-.08)*(i/splits-.5);
    box(fence,a.wood,x,top/2,-.076,.074,top,.094);
    if (horizontal) box(fence,a.wood,x,top/2,.036,.062,top,.033);
  }
  box(fence,a.wood,0,top+.001,-.008,w,.041,.117);
  box(fence,a.metal,0,top+.03,-.008,w,.019,.14);
  streak(fence,a,0,top-.016,.029,w,.34);
}

function nameplate(g,a,x,y,z,i,name) {
  const w = name?.22:.218;
  box(g,a.anodized,x,y,z,w+.012,.078,.024);
  panel(g,a.plates,x,y,z+.0127,w,.068,(i%4*256+3)/1024,
    (Math.floor(i/4)*160+(name?80:0)+2)/1024,250/1024,76/1024);
}

function letterBox(g,a,x,y,z,red) {
  const p = sub(g,x,y,z);
  const body = red ? a.red : a.metal;
  box(p,body,0,0,.057,.326,.242,.114);
  box(p,a.dark,0,.049,.117,.268,.03,.01);
  box(p,a.nickel,0,.068,.136,.284,.026,.064,.37);
  box(p,body,0,.126,.069,.356,.027,.163,.105);
  box(p,a.trim,0,-.028,.116,.094,.035,.012);
  box(p,a.stone,0,-.028,.123,.075,.021,.003);
  cyl(p,a.nickel,.107,-.063,.121,.011,.011,.017,8,halfPi);
}

function andon(g,a,x,z) {
  const p = sub(g,x,1.965,z);
  const bronze = a.anodized;
  rod(p,bronze,[0,.352,0],[0,.198,0],.015);
  const shade = lit(0xffb65c,3.48);
  cyl(p,shade,0,0,0,.124,.12,.337,12);
  for (const s of sides) {
    cyl(p,bronze,0,s*.182,0,.101,.103,.044,12);
    cyl(p,bronze,0,s*.165,0,.129,.129,.016,12);
  }
  for(let j=-4;j<=4;j++) cyl(p,lit(0xf49745,1.48),0,j*.034,0,.124,.124,.004,12);
  for(let j=0;j<6;j++) {
    const u = j*Math.PI/3;
    rod(p,bronze,[.12*Math.sin(u),-.163,.12*Math.cos(u)],[.124*Math.sin(u),.163,.124*Math.cos(u)],.004,5);
  }
  emit(p,[0,-.065,.126],0xffaa53,8,4.25,'door');
}

function boundary(g,a,lot,id,style,gateLit) {
  const {width:w,gate:x,depth} = lot;
  const traditional = style === 3;
  const timber = style === 1 || traditional;
  const n = timber ? 2 : style===2 ? 7 : style===4 ? 4 : 6;
  const h = traditional ? 2.26 : Math.max(1.46,n*.2+.15) + a.random()*.16;
  const door = sub(g,x,0,-.153);
  const gap = .775;
  const postW = traditional ? .204 : .34;
  const post = postW/2+gap;
  const inward = -Math.sign(x);
  for (const sign of sides) {
    const size = w/2-sign*x-gap-postW;
    blocks(g,a,sign*(w/2-size/2),size,n,style===2||style===0,timber);
    const xp = post*sign;
    box(door,traditional?a.wood:a.stone,xp,h/2,0,postW,h,.295);
    box(door,a.mortar,xp,.132,0,postW+.038,.272,.327);
    if (!traditional) {
      box(door,a.cap,xp,h+.026,0,.412,.072,.369);
      box(door,a.grout,xp,h-.032,0,.36,.032,.31);
      box(door,a.grout,xp,.284,0,.36,.028,.31);
      streak(door,a,xp,h-.041,.149,postW,.68);
      if(style===2 || id===13) {
        const count=Math.floor((h-.31)/.208);
        for(let i=1;i<count;i++) {
          box(door,a.cap,xp,.307+(h-.35)*i/count,0,postW+.003,.008,.298);
        }
      }
    } else {
      for(const y of [.308,2.013]) {
        box(door,a.anodized,xp,y,0,postW+.008,.064,.307);
        for(const s of sides) cyl(door,a.trim,xp+s*.069,y,.154,.009,.009,.012,6,halfPi);
      }
    }
    if (sign===inward) {
      letterBox(door,a,xp,.967,.148,id%3===0);
      nameplate(door,a,xp,1.309,.154,id,true);
      nameplate(door,a,xp,1.195,.154,id,false);
    } else {
      box(door,a.trim,xp,1.271,.165,.118,.184,.044);
      box(door,a.nickel,xp,1.251,.192,.061,.034,.014);
      for(let j=0;j<4;j++) box(door,a.dark,xp,1.298+j*.009,.189,.076,.004,.007);
    }
    if(style===4 || style===3 || id%4===2) continue;
    const leaf = sub(door,sign*(gap-.016),.068,-.044,sign*(id%4===0?-.91:-.007));
    const len = gap-.032;
    const fh = style===2 ? 1.23 : .974;
    const metal = a.modern ? a.trim : a.anodized;
    for (const y of [.064,fh-.061]) box(leaf,metal,-sign*len/2,y,0,len,.099,.056);
    for (let j=0;j<=7;j++) {
      const ends = j===0||j===7;
      box(leaf,metal,-sign*(.023+j*(len-.046)/7),fh/2,0,ends?.045:.023,fh,ends?.053:.031);
    }
    box(leaf,a.nickel,-sign*(len-.076),fh-.22,.051,.132,.027,.041);
  }
  if(traditional) {
    box(door,a.wood,0,2.211,.007,2.257,.165,.193);
    box(door,a.rim,0,2.303,.014,2.105,.041,.531);
    for (const sign of sides) {
      const p = sub(door,0,0,0,sign===1?0:Math.PI);
      slope(p,a,2.49,.524,.382,2.318,false);
      box(door,a.wood,sign*post,2.191,0,.14,.12,.812);
      box(door,a.wood,sign*post,2.089,0,.123,.094,.478);
    }
    rod(door,a.tile,[-1.259,2.574,0],[1.259,2.574,0],.072,10);
    if(gateLit) andon(door,a,-inward*post,.314);
  } else if(gateLit) {
    const lamp = sub(door,-inward*post,h+.07,0);
    box(lamp,a.anodized,0,.023,0,.219,.056,.192);
    box(lamp,a.bulb,0,.121,0,.174,.164,.161);
    box(lamp,a.anodized,0,.221,0,.234,.042,.219);
    for (const side of sides) {
      box(lamp,a.anodized,side*.085,.128,.081,.014,.167,.014);
      box(lamp,a.anodized,0,.13,side*.08,.18,.015,.013);
    }
    emit(lamp,[0,.114,.174],0xffc37a,4.55,3.74,'door');
  }
  const nTiles = Math.ceil(depth/.42);
  for(let j=0;j<nTiles;j++) for(const sign of sides) {
    box(g,a.cap,x+sign*.35,.012,-(j+.5)*depth/nTiles,.689,.045,depth/nTiles-.009);
  }
}

function pipework(g,a,w,floor,h,offset,turn) {
  const pipe = a.pipe;
  const x = (w/2-.114)*a.drainSide;
  const top = h-.134;
  const end = turn ? [a.drainSide*(w/2+.59),top,-offset-.24] : [x,top,.59-offset];
  if (turn) {
    for(const s of sides) {
      rod(g,pipe,[s*(w/2+.59),top,-offset+.409],[s*(w/2+.59),top,-offset-6.395],.061,9);
    }
  } else {
    rod(g,pipe,[-w/2-.417,top,.59-offset],[w/2+.417,top,.59-offset],.063,9);
  }
  cyl(g,pipe,...end,.087,.062,.207,10);
  const points = [
    end, [end[0],top-.19,end[2]], [x,top-.43,.135-offset],
    [x,floor+.32,.135-offset], [x,floor,.146], [x,.21,.146], [x,.116,.252], [x,.033,.252],
  ];
  for(let j=1;j<points.length;j++) {
    rod(g,pipe,points[j-1],points[j],.041,9);
    cyl(g,pipe,...points[j],.048,.048,.06,9);
  }
  for(let y=.54; y<h-.41;y+=1.077) {
    const z = .14-(y>floor+.1?offset:0);
    cyl(g,a.anodized,x,y,z,.048,.048,.037,9);
    box(g,a.anodized,x,y,z-.05,.028,.041,.125);
  }
}

function eaves(g,a,x,y,width,depth,tiled,drain) {
  const p = sub(g,x,y,0);
  if(tiled) {
    slope(p,a,width,depth,.247,-.247*depth);
  } else {
    const pitch = .154;
    box(p,a.wood,0,-depth*pitch/2-.035,depth*.5,width,.081,depth*1.01,pitch);
    box(p,a.metal,0,-depth*pitch/2+.023,depth*.5,width+.047,.046,depth*1.04,pitch);
    const count = Math.ceil(width/.46);
    for (let i=0; i<=count; i++) {
      box(p,a.trim,width*(i/count-.5),-depth*pitch/2+.046,depth*.5,.023,.031,depth*1.027,pitch);
    }
    box(p,a.anodized,0,-depth*pitch-.011,depth,width+.061,.092,.035);
  }
  const h = -(tiled ? .247 : .154)*depth-.073;
  rod(p,a.pipe,[-width/2,h,depth+.048],[width/2,h,depth+.048],.054,9);
  if (drain!==undefined) {
    const dx=drain-x;
    cyl(p,a.pipe,dx,h-.049,depth+.048,.08,.047,.145);
    rod(p,a.pipe,[dx,h-.09,depth+.048],[dx,h-.381,.146],.038,9);
  }
  for (const s of sides) {
    const q = s*(width/2-.208);
    box(p,a.wood,q,h+.045,.28,.09,.092,.64);
    rod(p,a.wood,[q,h+.036,.49],[q,h-.268,.06],.044,5);
  }
}

function slats(g,a,w,base,height) {
  const n = Math.ceil(w/.18);
  for (let i=0;i<n;i++) {
    const x = w*((i+.5)/n-.5);
    box(g,choose(a.siding,a.random),x,base+height/2,.018,w/n-.004,height,.041);
    if(i%3===0) box(g,a.wood,x-w/n*.5,base+height*.5,.042,.029,height,.022);
  }
}

function services(g,a,x) {
  const p = sub(g,x,1.27,.072);
  box(p,a.metal,0,0,.073,.275,.331,.152);
  box(p,a.anodized,0,.046,.156,.16,.082,.036);
  box(p,a.glass,0,.046,.177,.123,.051,.013);
  box(p,a.nickel,0,.192,.074,.305,.039,.176,.092);
  for (let j=0;j<6;j++) box(p,a.stone,-.049+j*.02,.049,.184,.011,.018,.003);
  for (const s of sides) {
    rod(p,a.pipe,[s*.07,-.146,.086],[s*.07,-.273,.086],.022);
    rod(p,a.pipe,[s*.07,-.267,.086],[s*.07,-.36,.015],.022);
    rod(p,a.pipe,[s*.07,-.355,.015],[s*.07,-1.225,.015],.022);
  }
}

function materials(shared,id,rng) {
  const modern = [0,2,5,8,11,13,14,16,19].includes(id);
  const timber = [1,3,6,8,10,12,15,17,19].includes(id);
  const pale = choose([0xffeed5,0xc3c4b9,0xf3eadf,0xcfc2ac,0xa3aba4],rng);
  const plaster = mat('stucco',pale,.88);
  const dark = mat('plain',0x1a1615,.84);
  const wood = mat('wood',timber ? 0x674c3d : 0x76513b,.73);
  const metal = mat('metal',choose([0x727a79,0x75685c,0x65615d],rng),.57,.36);
  const rim = mat('wood',modern ? 0x817365 : 0x4f413a,.87);
  const tile = mat('roof',choose([0x4d5561,0x454a4f,0x453e3a,0x52555a],rng),.31,.16);
  const anodized = mat('metal',0x463c38,.48,.38);
  const trim = modern ? mat('metal',0x827f71,.49,.47) : mat('metal',0x443c33,.46,.32);
  const siding = (id%2===0 ? [0x725344,0x7d5941,0x836149,0x775948] : [0x6a5243,0x5c4a40,0x765e4e,0x695248]).map(c=>mat('wood',c,.84));
  return {
    ...shared, id, patina:rand(493+id), cladUpper:[1,6,10,12,17].includes(id),
    modern, timber, plaster, dark, wood, metal, rim, tile, anodized, trim, siding,
    random:rng, pitch:.332+rng()*.146,
    pipe: modern ? mat('metal',0xb6b3a6,.6,.16) : mat('metal',0x6f6256,.54,.24),
    shutter: mat('metal', modern?0x8b8981:0x685949,.65,.22),
    glass: mat('plain',0x334454,.115,.5),
    red: mat('metal',0xb43723,.42,.16),
    nickel: mat('plain',0xb8b4a7,.39,.64),
    grout: mat('concrete',0x5f5d55,.93),
    mortar: mat('concrete',0xb0aca1,.89),
    stone: mat('stone',0xb9afa0,.74),
    cap: mat('concrete',0x81857e,.65),
    blocks:[0x989790,0x8b8a81,0x959188,0x9a988f,0x96958b].map(c=>mat('concrete',c,.85)),
    bulb: lit(0xffcd89,3.3),
  };
}

function residence(scene,lot,id,shared) {
  const {gate,depth,index} = lot;
  const g = lotGroup(scene,lot);
  const rng = rand(1384+id*97);
  const a = materials(shared,id,rng);
  const sign = Math.sign(gate);
  const w = Math.min(lot.width-1, Math.max(2*Math.abs(gate)+2.54,lot.width-1.854+rng()*.6));
  const d = 6.08 + rng()*.84;
  const lower = 2.99 + rng()*.19;
  const upper = lower + 2.66 + rng()*.48;
  const setback = a.modern ? .062 + rng()*.29 : .27 + rng()*.68;
  const turn = [1,3,5,8,10,12,14,16,19].includes(id);
  const style=[2,1,0,3,2,4,1,2,0,1,3,2,1,4,0,3,1,2,4,0][id];
  const gateLit = [0,3,6,9,12,13,15,18].includes(id);
  const porchLit = index===3 || [2,4,6,7,10,11,15,17].includes(id);
  a.drainSide = -sign;
  box(g,a.grout,0,-.117,-4.88,lot.width,.244,9.76);
  box(g,a.grout,-lot.width/2+.072,.695,-1.805,.146,1.397,3.5);
  boundary(g,a,lot,id,style,gateLit);
  const p=sub(g,0,0,-depth);
  box(p,a.mortar,0,.199,-d/2,w+.07,.409,d+.078);
  box(p,a.plaster,0,(lower+.387)/2,-d/2,w,lower-.373,d);
  if(a.timber) slats(p,a,w,.393,lower-.387);
  const up = sub(p,0,0,-setback);
  box(up,a.plaster,0,(lower+upper)/2,-(d-setback)/2,w,upper-lower,d-setback);
  if(a.cladUpper) slats(up,a,w,lower,upper-lower);
  box(p,a.wood,0,lower-.076,-setback*.5,w+.121,.18,setback+.123);
  box(up,a.rim,0,upper-.07,.006,w+.123,.144,.153);
  for(const s of sides) {
    box(p,a.wood,(w/2-.034)*s,lower/2+.18,.013,.116,lower-.347,.103);
    box(up,a.rim,(w/2-.034)*s,(upper+lower)/2,.009,.103,upper-lower,.113);
    const edge = sub(p,w/2*s,0,0,s*halfPi);
    // High, frosted lights and kitchen windows down the gap between houses.
    for(const y of [1.737, lower+1.51]) {
      windowUnit(edge,a,s*(1.365+rng()*.88),y,1.342,.85,rng()<.65?-1:choose([5,3,12],rng),'plain');
    }
    box(edge,a.wood,s*d/2,lower-.075,.01,d,.142,.076);
    if(turn) box(edge,a.metal,s*d/2,upper-.115,.048,d,.078,.103);
  }
  roof(up,a,w,d-setback,upper,turn);
  pipework(p,a,w,lower,upper,setback,turn);
  porch(g,a,gate,-depth,porchLit,gateLit);
  const whole = !a.modern || id%3===1;
  if (whole) {
    eaves(p,a,0,lower-.034,w+.553,Math.min(depth-.35,1.256),!a.modern,a.drainSide*(w/2-.114));
  } else {
    eaves(p,a,gate,lower-.148,2.648,1.204,false);
  }
  const wx = -sign*(w*.193+rng()*.066);
  const ww = Math.min(w*.47, Math.abs(gate-wx)*2-2.735);
  const hot = index === 3 || [0,1,4,6,7,10,12,15,16,19].includes(id);
  const color = id===3 ? 0 : id===13 ? 9 : choose([0,1,2,3,4,8,9,10],rng);
  const hy = a.timber ? 1.56 : 1.675;
  const mode = a.timber ? 'lattice' : !whole ? 'shade' : 'bars';
  windowUnit(p,a,wx,hy,ww,a.timber ? 1.649:1.318,hot?color:choose([-1,-2,6,7],rng),mode);
  if (hot) emit(p,[wx,hy,.41],color===4 ? 0xffe6bf:0xffb56a,5.4,4.07,'window');
  const hasBalcony = a.modern || [1,6,10,15].includes(id);
  const roomX = -sign*w*.192;
  const roomWidth = choose([2.465,2.863,3.177],rng);
  const upstairs = [1,3,4,6,8,11,14,15,18].includes(id);
  const upstairsType = upstairs ? choose([1,2,3,4,5,8,9,12],rng) : choose([-2,-1,6,7],rng);
  windowUnit(up,a,roomX,lower+(hasBalcony?1.208:1.446),roomWidth,hasBalcony?1.965:1.452,upstairsType,a.modern?'plain':'lattice');
  if (upstairs && !hot) emit(up,[roomX,lower+1.41,.46],0xffc57a,3.88,3.8,'window');
  if(hasBalcony) balcony(up,a,roomX,roomWidth+.411,lower+.109,id%3===2);
  const study = choose([-2,-1,7,6,3,5,12],rng);
  windowUnit(up,a,sign*w*.279,lower+1.563,1.459,1.139,study,id%2?'shade':'bars');
  if (study>0 && study<6 && !hot && !upstairs) emit(up,[sign*w*.279,lower+1.564,.349],0xffb872,3,3,'window');
  const meterX = gate-sign*1.395;
  if(Math.abs(meterX-wx)>ww*.5+.295 || id===3) services(p,a,meterX);
}

// Lots are planar, whereas the lane curves. Stitch the soil, rear garden
// walls and far side of the service alley continuously across parcel ends.
function serviceAlleys(scene) {
  const stone = mat('concrete',0x5f5d55,.93);
  const coating = mat('stucco',0xa3aba4,.88);
  for(const side of sides) {
    function strip(material,from,y0,to,y1) {
      const pos=[],uv=[],indices=[];
      let length=0;
      for(let s=-38;s<=78;s+=4) {
        const a=roadYaw(s), x=roadX(s);
        const k=pos.length/3;
        for(const [lateral,h] of [[from,y0],[to,y1]]) {
          const d=lateral*side;
          pos.push(x+d*Math.cos(a),h,-s-d*Math.sin(a));
          uv.push(length,lateral+h);
        }
        if(k>0) {
          if(side>0) indices.push(k-2,k-1,k,k-1,k+1,k);
          else indices.push(k-2,k,k-1,k-1,k,k+1);
        }
        length+=4/Math.cos(a);
      }
      const geo=new THREE.BufferGeometry();
      geo.setIndex(indices);
      geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
      geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      geo.computeVertexNormals();
      scene.add(new THREE.Mesh(geo,material));
    }
    strip(stone,2.47,-.053,21,-.053);
    strip(stone,11.9,-.057,11.9,1.78);
    strip(stone,11.9,1.78,12.08,1.78);
    strip(coating,20,-.06,20,4.27);
  }
  const rng=rand(72463);
  const frame=mat('metal',0x463c38,.48,.38);
  const dark=mat('plain',0x334454,.115,.5);
  const roof=mat('roof',0x4d5561,.31,.16);
  for(const lot of lots) {
    // The second row is staggered, so small windows and downpipes can be
    // glimpsed through the narrow gaps instead of another aligned passage.
    const p=sub(lotGroup(scene,lot),lot.width*.44,0,-10.5-rng()*.94);
    const w=6.81+rng()*1.69;
    const h=4.63+rng()*1.63;
    box(p,coating,0,h/2-.03,-2.255,w,h+.06,4.51);
    box(p,stone,0,.351,-2.255,w+.08,.812,4.53);
    box(p,frame,0,2.79,0,w+.059,.118,.096);
    box(p,roof,0,h+.093,-2.143,w+.81,.332,5.69,.048);
    box(p,frame,0,h-.094,.64,w+.77,.107,.104);
    const x0=choose(sides,rng)*1.39;
    for(const x of [x0-1.153,x0+1.153]) {
      for(const y of [1.795,3.9]) {
        const pane=rng()<.24 ? lit(0xffb579,.64) : dark;
        box(p,frame,x,y,.032,1.38,1.04,.102);
        for(const s of sides) box(p,pane,x+s*.33,y,.089,.614,.951,.024);
        box(p,frame,x,y+.58,.113,1.56,.031,.36,.126);
      }
    }
    box(p,frame,x0,h/2,.058,.067,h,.087);
    box(p,frame,x0,h-.127,.33,.067,.067,.628);
  }
}

export function buildHouses(scene) {
  const shared = { glow:curtains(), plates:plates(), moss:lichen(), runoff:runoff() };
  lots.forEach((lot,id) => residence(scene,lot,id,shared));
  serviceAlleys(scene);
}

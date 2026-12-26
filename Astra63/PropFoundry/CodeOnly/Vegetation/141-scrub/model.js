import * as THREE from 'three';

export const view = [.54, .49, 1];

// A compact, coppicing thicket. The root crown is at the origin.
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x,y,z);
const {sin,cos,PI} = Math;
const direction = a => V(sin(a),0,cos(a));
const up = V(0,1,0);

function veins() {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width=192;
  canvas.height=256;
  const ctx = canvas.getContext('2d');
  const dye=ctx.createLinearGradient(0,0,192,0);
  for (const [s,c] of [[0,'#fcf2d5'],[.27,'#e3e9df'],[.464,'#d0e3d4'],
    [.531,'#c8dbc9'],[.87,'#d6e0dc'],[1,'#ffedca']]) dye.addColorStop(s,c);
  ctx.fillStyle=dye;
  ctx.fillRect(0,0,192,256);
  for(let j=0;j<5;j++) for (const side of [-1,1]) {
    const y=246-j*44+side*5;
    ctx.beginPath();
    ctx.moveTo(96,y);
    ctx.quadraticCurveTo(96+side*54,y-12,96+side*94,y-64);
    ctx.quadraticCurveTo(96+side*51,y-25,96,y-9);
    ctx.fillStyle='rgba(255,255,186,.65)';
    ctx.fill();
  }
  ctx.beginPath();
  ctx.moveTo(88,256);
  ctx.lineTo(96,0);
  ctx.lineTo(104,256);
  ctx.fillStyle='#ffffa8';
  ctx.fill();
  const map = new THREE.CanvasTexture(canvas);
  map.name='Leaf veins | midrib and side veins';
  map.colorSpace=THREE.SRGBColorSpace;
  map.anisotropy=4;
  return map;
}

export function createProp() {
  const root=new THREE.Group();
  root.name='울창한 낮은 덤불';
  let state=141023;
  const random=()=>(state=Math.imul(1664525,state)+1013904223>>>0)/4294967296;
  const between=(a,b)=>a+(b-a)*random();
  const foliage={p:[],c:[],t:[],indices:[]}, wood={p:[],c:[],t:[],indices:[]};
  function put(b,p,color,u,v) {
    b.p.push(p.x,p.y,p.z);
    b.c.push(color.r,color.g,color.b);
    b.t.push(u,v);
  }
  function join(b,i,n) {
    b.indices.push(i,i+1,i+n,i+1,i+n+1,i+n);
  }
  function sprig(points,radius,segments=5) {
    const hue=new THREE.Color(0x724729).lerp(new THREE.Color(0x515427),random());
    let side=V(1,0,0);
    for(let j=0;j<points.length;j++) {
      const t=j/(points.length-1), start=wood.p.length/3;
      const axis=points[Math.min(j+1,points.length-1)].clone().sub(points[Math.max(j-1,0)]).normalize();
      const across=axis.clone().cross(side).normalize();
      side=across.clone().cross(axis).normalize();
      for(let k=0;k<segments;k++) {
        const a=k*2*PI/segments, r=radius*(1-.8*t);
        const p=points[j].clone().addScaledVector(side,r*cos(a)).addScaledVector(across,r*sin(a));
        p.y=Math.max(0,p.y);
        put(wood,p,hue.clone().lerp(new THREE.Color(0x759042),t*t).multiplyScalar((.6+.4*t)*(.9+.14*sin(a*2))),k/segments,t);
        if (j) {
          const i=start+k, next=start+(k+1)%segments;
          wood.indices.push(i-segments,next-segments,i,next-segments,next,i);
        }
      }
      if (!j||j===points.length-1) for(let k=1;k<segments-1;k++) {
        if(!j) wood.indices.push(start,start+k+1,start+k);
        else wood.indices.push(start,start+k,start+k+1);
      }
    }
  }
  const greens=[0x12403d,0x155f49,0x267b40,0x5b9738,0x80ad37,0xd2cf49].map(c=>new THREE.Color(c));
  function leaf(base,angle,tilt,length,light) {
    const d=direction(angle), across=direction(angle-PI/2);
    const width=length*between(.247,.354);
    const curl=between(.29,.83), skew=between(-.23,.23), roll=between(-.92,.92);
    const hilite=between(.85,1.16);
    const index=THREE.MathUtils.clamp(light,0,4.999);
    const hue=greens[Math.floor(index)].clone().lerp(greens[Math.floor(index)+1],index%1);
    const baseID=foliage.p.length/3;
    const levels=[0,.19,.4,.64,.83,1];
    for(let i=0;i<levels.length;i++) {
      const t=levels[i], l=length*t, arch=l*(1-t)*curl;
      const ribs=d.clone().multiplyScalar(l*cos(tilt)).add(base)
        .addScaledVector(up,l*sin(tilt)+arch).addScaledVector(across,l*t*skew);
      const edge=[0,.62,.99,.94,.55,0][i]*width;
      const tip=(i===0 || i===levels.length-1);
      const spread=side=>{
        const w=edge*side, rot=roll*(t+.24);
        const p=ribs.clone().addScaledVector(across,w*cos(rot))
          .addScaledVector(up,w*sin(rot)-Math.abs(w)*.34)
          .addScaledVector(d,-Math.abs(w)*(.25-.5*t));
        p.y=Math.max(.008,p.y);
        const glint=hilite*(.27+.98*Math.sqrt(t))*(side===0?1.14:.87+side*.08);
        const c=hue.clone().multiplyScalar(glint);
        if(i===levels.length-1) c.lerp(greens[5],.064+.025*index);
        put(foliage,p,c,.5+side*.5,t);
      };
      if (tip) spread(0);
      else {spread(-1);spread(0);spread(1);}
    }
    const b=baseID, last=b+13;
    foliage.indices.push(b,b+2,b+1,b,b+3,b+2);
    for(let i=b+1;i<b+10;i+=3) { join(foliage,i,3); join(foliage,i+1,3); }
    foliage.indices.push(last-3,last-2,last,last-2,last-1,last);
  }

  // Interleaved offsets break up the crown into shoots of several ages.
  const clumps=[
    [-.12,-.07,.527,.34,.21], [.22,-.125,.442,.3,.27],
    [-.407,-.014,.35,.263,.02], [.418,.11,.315,.24,.34],
    [.02,.247,.318,.324,-.16],[-.32,.213,.256,.222,.19],
    [-.28,-.307,.31,.25,-.05],[.155,-.343,.32,.232,.09]
  ];
  for(const [x,z,h,r,tint] of clumps) {
    const yaw=random()*2*PI;
    const foot=V(.69*x,0,.69*z), knee=V(.84*x,h*.21,.83*z), center=V(x,h*.79,z);
    sprig([foot,foot.clone().lerp(knee,.35),knee,center],r*.072,7);
    const count=r>.281?7:5;
    for(let k=0;k<count;k++) {
      const baseAngle=yaw+2*PI*(k+between(-.14,.14))/count;
      const drift=between(-.46,.46), height=h*between(.84,1.04);
      const branch=[knee];
      for(let j=0;j<5;j++) {
        const u=j/4, a=baseAngle+u*drift;
        const p=V(x,height*(.349+.607*u),z)
          .addScaledVector(direction(a),r*[.33,.45,.444,.34,.185][j]*between(.91,1.15));
        branch.push(p);
        for(const sign of [-1,1]) {
          const len=r*between(.714,.925)*(1-.34*u*u);
          const elevation=-.38+u*1.04+between(-.2,.14);
          const pitch=Math.max(elevation,Math.asin(Math.max(-.999,(.024-p.y)/len)));
          const angle=a+sign*between(.24,.78)+between(-.15,.15);
          const light=.32+2.67*u+tint+height*1.46+between(-.61,.39);
          leaf(p,angle,pitch,len,light);
        }
      }
      const crown=branch[branch.length-1];
      if (k%2===0) {
        const bud=crown.clone().addScaledVector(direction(baseAngle),r*.079).addScaledVector(up,r*between(.13,.27));
        branch.push(bud);
        leaf(bud,baseAngle+between(-.35,.35),between(.65,1.19),r*.344,between(3.81,5));
        leaf(bud,baseAngle+between(2.51,3.55),between(.53,.96),r*.307,between(3.55,4.85));
      }
      sprig(branch,r*.023);
      if (r>=.3) {
        const saved=state;
        leaf(branch[3],baseAngle+.21,.03,r*.833,between(1.81,2.76));
        leaf(branch[4],baseAngle-.33,.16,r*.573,between(2.71,3.26));
        state=saved;
      }
    }
  }
  for(const [data,name,options] of [
    [wood,'Coppice | hazel stems',{roughness:.83}],[foliage,'Scrub | waxy green leaves and yellow-green tips',
      {roughness:.69,side:THREE.DoubleSide,map:veins()}]
  ]) {
    const geom=new THREE.BufferGeometry();
    for (const [attr,array,size] of [['position',data.p,3],['uv',data.t,2],['color',data.c,3]])
      geom.setAttribute(attr,new THREE.Float32BufferAttribute(array,size));
    geom.setIndex(data.indices);
    geom.computeVertexNormals();
    const material=new THREE.MeshStandardMaterial({name,vertexColors:true,...options});
    const mesh=new THREE.Mesh(geom,material);
    mesh.name=name;
    root.add(mesh);
  }
  return root;
}

import * as T from 'three';

// All distances in the tower's local XY plane. The backdrop faces the fixed
// camera azimuth, but has real depth all the way back to the far rooftops.
const TAU = Math.PI * 2;
const slope = .74 / Math.hypot(1, .42);
const stretch = Math.hypot(1, slope);
const height = (screen, z) => 1.25 + z * slope + screen * stretch;
const colors = new Map();
const rgb = c => {
  if (typeof c !== 'number') return c;
  if (!colors.has(c)) colors.set(c, new T.Color(c));
  return colors.get(c);
};
const blend = (a,b,f) => rgb(a).clone().lerp(rgb(b), f);
const {sin, cos, PI} = Math;
const group = (parent, x=0, y=0, z=0) => {
  const g = new T.Group();
  g.position.set(x,y,z);
  parent.add(g);
  return g;
};
function seed(n) {
  return () => ((n = Math.imul(1664525, n) + 1013904223 >>> 0) / 4294967296);
}

// Batch the masonry, stamped brass, tiles and balcony details per moving
// assembly. Use flat facets, including the narrow bevels that catch the sun.
class Batch {
  xyz = [];
  tint = [];
  shine = [];
  pt(p,c,s) {
    this.xyz.push(p[0],p[1],p[2]);
    this.tint.push(c.r,c.g,c.b);
    this.shine.push(s);
  }
  tri(a,b,c,tint,s=0) {
    const v=rgb(tint);
    this.pt(a,v,s); this.pt(b,v,s); this.pt(c,v,s);
  }
  quad(a,b,c,d,tint,s=0) {
    this.tri(a,b,c,tint,s); this.tri(c,d,a,tint,s);
  }
  rect(x,y,z,w,h,c,s=0) {
    this.quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],c,s);
  }
  // Front and sides. Every assembly remains front-facing.
  box(x,y,z,w,h,d,tint,s=0,a=0) {
    const vx=cos(a)*w/2, vy=-sin(a)*w/2, ux=sin(a)*h/2, uy=cos(a)*h/2;
    const v=z+d/2, u=z-d/2;
    const f=[[x-vx-ux,y-vy-uy,v],[x+vx-ux,y+vy-uy,v],[x+vx+ux,y+vy+uy,v],[x-vx+ux,y-vy+uy,v]];
    this.quad(...f,tint,s);
    if (!d) return;
    for(let i=0;i<4;i++) {
      const p=f[i], q=f[(i+1)%4];
      this.quad(p,q,[q[0],q[1],u],[p[0],p[1],u],tint,s);
    }
  }
  ray(a,r,z,w,h,d,tint,s=1) {
    this.box(sin(a)*r,cos(a)*r,z,w,h,d,tint,s,a);
  }
  // Two concentric rings, possibly at different depths, define one bevel.
  lathe(r,z,R,Z,c,s=1,n=64,from=0,sweep=TAU,x=0,y=0) {
    let p,q;
    for(let i=0;i<=n;i++) {
      const a=from+sweep*i/n, u=sin(a), v=cos(a);
      const m=[x+u*r,y+v*r,z], k=[x+u*R,y+v*R,Z];
      if(i) {
        this.tri(p,q,k,c,s);
        if(r) this.tri(k,m,p,c,s);
      }
      p=m; q=k;
    }
  }
  rim(r,R,z,d,c,s=1,n=48) {
    this.lathe(r,z,R,z,c,s,n);
    if(r>0) this.lathe(r,z-d,r,z,c,s,n);
    this.lathe(R,z,R,z-d,c,s,n);
  }
  mesh(parent,material) {
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(this.xyz,3));
    g.setAttribute('color',new T.Float32BufferAttribute(this.tint,3));
    if(material.isShaderMaterial) g.setAttribute('gilt',new T.Float32BufferAttribute(this.shine,1));
    const mesh=new T.Mesh(g,material);
    parent.add(mesh);
    this.xyz.length=this.tint.length=this.shine.length=0;
    return mesh;
  }
}

function metalAndStone() {
  return new T.ShaderMaterial({
    side:T.DoubleSide,vertexColors:true,
    uniforms:{gleam:{value:0}},
    vertexShader:`
      attribute float gilt;
      varying vec3 pos, paint;
      varying float metal, altitude;
      void main(){
        vec4 world=modelMatrix*vec4(position,1.);
        vec4 p=viewMatrix*world;
        altitude=world.y;
        pos=p.xyz;
        paint=color;
        metal=gilt;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      uniform float gleam;
      varying vec3 pos, paint;
      varying float metal, altitude;
      void main(){
        vec3 n=normalize(cross(dFdx(pos), dFdy(pos)));
        vec3 sun=normalize(vec3(-.92,.67,.36));
        float key=max(dot(n,sun),0.);
        float rim=pow(max(1.-n.z,0.),3.);
        vec3 amb=mix(vec3(.34,.24,.48), vec3(.68,.62,.83),.5+.5*n.y);
        vec3 lit=paint*(amb+vec3(1.13,.76,.46)*key);
        lit+=vec3(.028,.018,.071)*rim;
        float reflection=pow(max(dot(n,normalize(vec3(-.49,.64,.9))),0.),12.);
        float band=sin((pos.x*1.4+altitude*.85+n.x*1.3)*2.2)*.5+.5;
        lit+=metal*(vec3(.94,.62,.29)*reflection + paint*(.05+.46*band*band+.35*gleam));
        lit+=metal*rim*vec3(.21,.086,.031);
        float dusk=smoothstep(-9.,.5,altitude);
        gl_FragColor=vec4(mix(vec3(.021,.014,.058),lit,.16+.84*dusk),1.);
        #include <colorspace_fragment>
      }`
  });
}

function canvasMap(w,h,paint) {
  const c=document.createElement('canvas');
  c.width=w; c.height=h;
  paint(c.getContext('2d'));
  const map=new T.CanvasTexture(c);
  map.colorSpace=T.SRGBColorSpace;
  return map;
}
function wash(ctx,gradient,stops) {
  for(const [t,col] of stops) gradient.addColorStop(t,col);
  ctx.fillStyle=gradient;
}

function makeSky(root) {
  const rnd=seed(33628);
  const map=canvasMap(2048,1280, c=>{
    c.translate(1024,960); c.scale(64,-64);
    wash(c,c.createLinearGradient(0,-5,0,11),[
      [0,'#292147'],[.24,'#6b3867'],[.4,'#f17766'],[.47,'#ffb069'],
      [.53,'#ff9b79'],[.6,'#f489ac'],[.68,'#a27dd3'],[.79,'#636bd1'],[1,'#26357e']
    ]);
    c.fillRect(-16,-5,32,20);
    wash(c,c.createLinearGradient(0,9,0,15),[[0,'#19234c00'],[1,'#111d45']]);
    c.fillRect(-16,9,32,6);
    const disc=(x,y,r)=>{c.beginPath(); c.arc(x,y,r,0,TAU); c.fill()};
    const sunX=-4.54,sunY=3.65;
    function glow(x,y,r) {
      wash(c,c.createRadialGradient(x,y,.1,x,y,r),[
        [0,'#ffffc4'],[.12,'#ffdd8c'],[.3,'#ffb755a8'],[.65,'#ff714c52'],[1,'#ff665500']
      ]);
      disc(x,y,r);
    }
    glow(9.1,2.3,4.6);
    glow(sunX,sunY,5.4);
    // Cloudbanks have gold lower edges and drifting high, narrow wisps.
    for(let i=0;i<105;i++) {
      const x=rnd()*31-15.5, y=2.6+rnd()*6.4;
      const w=(.34+2.1*rnd())*(y*.14+.48), h=.04+w*rnd()*.14;
      const near=Math.abs(sunX-x)<2.3 && Math.abs(sunY-y)<1.4;
      c.globalAlpha=.17+.52*rnd();
      wash(c,c.createLinearGradient(x,y,x,y+h),[
        [0,near?'#ffe88f':'#ffba84'],[.14,'#f9949a'],[1,y<5?'#ed81a4':'#9066c3']
      ]);
      c.beginPath(); c.moveTo(x-w/2,y);
      for (let j=0;j<=10;j++) {
        const t=j/10;
        c.lineTo(x+w*(t-.5), y+h*(rnd()*.35+.65)*sin(t*PI));
      }
      c.closePath(); c.fill();
      c.fillStyle='#ffdba6'; c.fillRect(x-w*.34,y-.05,w*.56,.015);
    }
    c.globalAlpha=1;
    glow(sunX,sunY,2.15);
    c.fillStyle='#fff8bd'; disc(sunX,sunY,.54);
    c.fillStyle='#ffc079aa';
    for(let i=0;i<4;i++) c.fillRect(sunX-.96+rnd()*.25,sunY-.47+i*.085,1.4+rnd()*.5,.01+i*.004);
    // Broken ridgelines disappear in aerial perspective behind the spires.
    for(let i=0;i<4;i++) {
      c.fillStyle=['#ed868583','#dd637d8a','#bd527e80','#954379a0'][i];
      c.beginPath(); c.moveTo(-16,-5);
      for(let x=-16;x<=16.1;x+=.066) {
        const u=2.28-.41*i+.33*sin(x*1.1+i*2.7)+.14*cos(x*2.96+i*1.3)+rnd()*.13;
        c.lineTo(x,u+Math.min(1.5,Math.abs(x+4.5)*.13));
      }
      c.lineTo(16,-5); c.fill();
    }
    c.fillStyle='#ffedc0';
    for(let i=0;i<130;i++) {
      const y=7.75+7*rnd();
      c.globalAlpha=Math.min(1,(y-7.75)*.36)*(.28+.67*rnd());
      disc(-15.96+rnd()*31.92,y,.007+rnd()*.022);
    }
  });
  map.wrapS=T.MirroredRepeatWrapping;
  const geo=new T.PlaneGeometry(96,80*stretch);
  const uv=geo.attributes.uv;
  for(let i=0;i<uv.count;i++) uv.setXY(i,(uv.getX(i)-.5)*96/32+.5,((uv.getY(i)-.5)*80+5)/20);
  const sky=new T.Mesh(geo,new T.MeshBasicMaterial({map,depthWrite:false}));
  sky.name='Apricot hour';
  sky.position.set(0,height(0,-24),-24);
  sky.renderOrder=-5;
  root.add(sky);
  return sky;
}

// Keep the atmosphere behind every playable tile, even on the raised decks.
// The gradient also softens the bottom of the distant streets in portrait.
function atmosphere(root) {
  const map=canvasMap(768,576,c=>{
    c.translate(384,288); c.scale(24,-24);
    wash(c,c.createLinearGradient(0,-10,0,2.15),[
      [0,'#0d1832'],[.14,'#0d1832'],[.43,'#102348e6'],[.67,'#102951b6'],
      [.81,'#13295283'],[.925,'#162a5345'],[1,'#172b5300']
    ]);
    c.fillRect(-16,-12,32,24);
    c.save(); c.translate(-4.54,3.65);
    wash(c,c.createRadialGradient(0,0,0,0,0,3.4),[
      [0,'#ffefa623'],[.25,'#ffb95651'],[.58,'#ff895126'],[1,'#ff6a4b00']
    ]);
    c.fillRect(-3.5,-3.5,7,7);
    for(const [x,w,a] of [[-1.61,.25,9],[-.85,.45,12],[1.54,.86,20],[2.5,.25,15],[5.35,1.37,17],[6.31,.25,23]]) {
      wash(c,c.createLinearGradient(0,0,x,-6),[
        [0,'rgba(255,237,153,'+a/125+')'],[1,'#ff935000']
      ]);
      c.beginPath(); c.moveTo(-.08,0); c.lineTo(x-w,-6);
      c.lineTo(x+w,-6); c.lineTo(.08,0); c.fill();
    }
    c.restore();
    c.translate(3.55,4.6); c.scale(1,.923);
    wash(c,c.createRadialGradient(0,0,2.5,0,0,3.85),[
      [0,'#26ffe900'],[.23,'#70fff135'],[.45,'#ffde6017'],[1,'#ffad4300']
    ]);
    c.fillRect(-4,-4,8,8);
  });
  // Retain the opaque last row all the way to the portrait screen edge.
  // Enlarging this plane without changing the UVs would tint the dial too.
  const geo=new T.PlaneGeometry(96,80*stretch);
  const uv=geo.attributes.uv;
  for(let i=0;i<uv.count;i++) uv.setXY(i,(uv.getX(i)-.5)*96/32+.5,(uv.getY(i)-.5)*80/24+.5);
  const veil=new T.Mesh(geo,
    new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}));
  veil.position.set(0,height(0,-6.52),-6.52);
  veil.name='Late light';
  root.add(veil);
}

function makeCity(parent) {
  const rnd=seed(1212), stone=new Batch(), lights=new Batch(), wake=new Batch();
  const unlit=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true});
  const amber=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,color:0x5e324d});
  const panes=(x,y,z,w,h,b,night,lum,frame)=>{
    b.rect(x,y,z,w*1.3,h*1.23,frame);
    const bulbs=rnd()>.42 ? lights : wake;
    bulbs.rect(x,y,z+.005,w,h,rnd()<.64?lum:night);
    if(w>.085) {
      b.rect(x,y,z+.009,w*.12,h,frame);
      b.rect(x,y+h*.15,z+.009,w,h*.09,frame);
    }
  };
  function house(x,u,z,w,wall,roof,high,lum,spire=false) {
    const y=height(u,z), bottom=height(-11,z), h=y-bottom;
    const l=x-.56*w, r=x+.24*w, side=x+.55*w;
    const d=w*.58, offset=side-r, e=.075*w;
    const left=blend(wall,high,.17), right=blend(wall,0x171438,.38);
    const lightRoof=blend(roof,high,.24);
    stone.rect((l+r)/2,y-h/2,z,r-l,h,wall);
    stone.quad([r,y,z],[side,y,z-d],[side,bottom,z-d],[r,bottom,z],right);
    stone.rect(l+e*.4,y-h/2,z+.002,e*.7,h,left);
    const pitch=(spire?2.08:.46+rnd()*.41)*w;
    const mid=(l+r)/2, tip=y+pitch;
    if(spire) {
      const col=blend(wall,roof,.33);
      stone.rect(mid,y-.36*w,z+.012,r-l+.06*w,.82*w,col);
      for(let j=0;j<2;j++) {
        const a=mid+(j-.5)*.31*w;
        panes(a,y-.35*w,z+.018,.134*w,.39*w,stone,high,lum,roof);
        stone.tri([a-.084*w,y-.535*w+.39*w,z+.02],[a+.084*w,y-.535*w+.39*w,z+.02],[a,y-.003*w,z+.02],lum);
      }
      stone.rect(mid,y-.77*w,z+.03,w*.96,e,high);
      stone.rect(mid,y-.85*w,z+.026,w*.91,e,col);
      const point=[x,tip,z-d*.39];
      for(let j=0;j<8;j++) {
        const a=TAU*j/8,b=a+PI/4;
        const v=t=>[x+sin(t)*w*.64,y,z-d*.39+cos(t)*d*.85];
        stone.tri(v(a),v(b),point,[roof,right,lightRoof,roof,right,roof,high,lightRoof][j]);
      }
      stone.rect(x,tip+w*.17,z-d*.39,w*.031,w*.50,roof);
      stone.rect(x,tip+w*.25,z-d*.39,w*.18,w*.037,roof);
      stone.rect(x,tip,z,w*.083,w*.095,high);
    } else {
      const apex=[mid,tip,z], crest=[mid+offset,tip,z-d];
      stone.tri([l-e,y,z],apex,[r+e,y,z],left);
      stone.quad([r+e,y,z],apex,crest,[side+e,y,z-d],roof);
      stone.quad([l-e,y,z],apex,crest,[l+offset-e,y,z-d],lightRoof);
      stone.quad([l-e,y,z+.008],[l,y,z+.008],[mid+e*.25,tip,z+.008],[mid-e*.32,tip+e*.2,z+.008],high);
      stone.quad([r+e,y,z+.008],[r,y,z+.008],[mid-e*.25,tip,z+.008],[mid+e*.32,tip+e*.2,z+.008],right);
      stone.quad([r+e,y,z],[r+e,y-e,z],[side+e,y-e,z-d],[side+e,y,z-d],roof);
      if(w>.6) {
        for(let j=1;j<=5;j++) {
          const t=j/6, x1=mid+(r+e-mid)*t, y1=tip-pitch*t;
          stone.quad([x1,y1,z+.005],[x1,y1-.016,z+.005],[x1+offset,y1-.016,z-d+.005],[x1+offset,y1,z-d+.005],blend(roof,right,.24));
        }
        panes(mid,y+pitch*.34,z+.016,w*.125,Math.min(w*.23,pitch*.41),stone,high,lum,roof);
        if(rnd()>.38) {
          stone.box(x+.19*w,tip-.12*w,z-d*.6,w*.136,w*.54,w*.13,wall);
          stone.box(x+.19*w,tip+.15*w,z-d*.6,w*.19,e,w*.166,lightRoof);
        }
      }
    }
    stone.rect(mid,y,z+.011,r-l+e*2,e*.62,high);
    for(let j=0;j<(w<.5?2:5);j++) {
      const v=y-w*(.33+(spire?.88:0)+j*.54);
      if(v<bottom || rnd()<.12) continue;
      for (let a=-1;a<=1;a+=2)
        panes(mid+a*.175*w,v,z+.015,w*.13,w*.22,stone,high,lum,roof);
      if(w>.54) stone.rect(mid,v-w*.23,z+.026,r-l,.026*w,left);
    }
  }
  // Depth is deliberately exaggerated: far buildings grow smaller and
  // progressively take on the color of the sunlit atmosphere.
  const bands=[
    [-19, .38, 2.43,0xbe6989,0x964f80,0xee9783,0xffc592],
    [-16, .58, 1.89,0x945485,0x704278,0xe88c7b,0xffc388],
    [-13, .89,  .84,0x734477,0x4f366d,0xcb6c72,0xffc276],
    [-11,1.25, -.55,0x543561,0x392956,0xa05366,0xffad5d],
    [-9.6,1.65,-2.78,0x34264f,0x262047,0x693654,0xdf7c51],
    [-8.8,2.21,-6.66,0x261e3c,0x171734,0x51294c,0x9a4956]
  ];
  function district(left,limit) {
    for (const [z,size,u,wall,roof,high,lum] of bands) {
      for(let x=left;x<limit;) {
        const w=size*(.72+.55*rnd());
        const top=u+(rnd()-.55)*size*1.48+.31*sin(x*2.1+z)+.25*cos(x*1.53);
        if(x<-.34||x>7.2) {
          const tone=blend(wall,roof,rnd()*.62);
          house(x,top,z+rnd()*.33,w,tone,roof,high,lum);
        }
        x+=w*(.75+.26*rnd());
      }
    }
  }
  district(-16,16);
  const spires=[
    [-10.4,2.72,-16.4,.67],[-7.09,3,-16.4,.67],[-6.14,2.45,-14.85,.93],
    [-5.44,2.12,-15,.48],[-3.39,2.11,-14.9,.39],[-2.65,3.21,-14.9,.94],[-2.1,2.66,-14.89,.56],
    [-1.4,1.42,-11.9,1.01],[8.46,2.49,-14.8,.81],[9.15,2.02,-14.76,.55],[10.65,2.92,-16.35,.94]
  ];
  for(const [x,u,z,w] of spires) {
    house(x,u,z,w,0x8f547f,0x54356e,0xec8e73,0xffd783,true);
  }
  district(-25,-15.8);
  district(15.82,25);
  for(const x of [-22,-18.72,-14.4,13.44,17.68,20.35,22.54])
    house(x,2.47,-14.4,.84,0x8f547f,0x54356e,0xec8e73,0xffd783,true);
  // A high viaduct arches over the nearer roof line.
  const z=-10.43, wy=height(.27,z);
  for(let i=-7;i<=7;i++) {
    const x=i*3.4;
    stone.box(x+1.7,wy-4.5,z,.39,9,.47,0x402953);
    stone.box(x+1.7,wy-.33,z,.48,.1,.57,0x975066);
    stone.lathe(1.52,z+.15,1.75,z+.15,0x492c5b,0,24,-PI/2,PI,x,wy-.45);
    stone.lathe(1.63,z+.154,1.69,z+.154,0x854669,0,24,-PI/2,PI,x,wy-.45);
    for(let k=-5;k<=5;k++) {
      const a=PI*k/11;
      stone.box(x+1.65*sin(a),wy-.45+1.65*cos(a),z+.167,.052,.21,.02,0xa35964,0,a);
    }
  }
  stone.box(0,wy+1.21,z,51,.23,.5,0x64365a);
  stone.box(0,wy+1.33,z,51,.045,.54,0xe48570);
  for(let x=-25.32;x<25.5;x+=.43) stone.box(x,wy+1.43,z,.067,.25,.08,0x6c395e);
  stone.box(0,wy+1.56,z,51,.038,.1,0x8c4263);
  stone.mesh(parent,unlit).name='Tiled roofs and high viaduct';
  lights.mesh(parent,unlit);
  wake.mesh(parent,amber);
  // Swifts are frozen in mid-flight until the last gear seats in the dial.
  const birds=new Batch(),flock=[];
  for(let i=0;i<7;i++) {
    const scale=.47+rnd()*.49;
    flock.push([rnd()*1.5-3.9,rnd()*.66+4.42]);
    for(let a=-scale; a<=scale; a+=2*scale) {
      birds.tri([0,0,-16],[.096*a,.09*scale,-16],[.05*a,.012*scale,-16],0x623966);
      birds.tri([.096*a,.09*scale,-16],[.05*a,.012*scale,-16],[.18*a,.063*scale,-16],0x623966);
    }
  }
  const swifts=birds.mesh(parent,unlit);
  swifts.frustumCulled=false;
  const points=swifts.geometry.attributes.position.setUsage(T.DynamicDrawUsage);
  const rest=points.array.slice();
  let lastTime=-1;
  return (t,r)=>{
    amber.color.copy(rgb(0x5e324d)).lerp(rgb(0xfff3b6),r);
    if(lastTime===t) return;
    lastTime=t;
    for(let i=0;i<flock.length;i++) {
      const [x,u]=flock[i], y=height(u+.15*t+.22*sin(i+t*2),-16);
      const flap=.65+sin(i*1.4+t*10)*.76;
      for(let j=i*12;j<(i+1)*12;j++) {
        points.setXY(j,x-t*(.39+i*.023)+rest[j*3],y+rest[j*3+1]*flap);
      }
    }
    points.needsUpdate=true;
  };
}

// Opaque, hand-cut rose window. Spiral facets and thin lead came are painted
// once; the chapter ring, raised indices, spindle and both hands are geometry.
function roseGlass() {
  return canvasMap(640,640,c=>{
    const rnd=seed(106);
    c.translate(320,320);
    const circle=r=>{c.beginPath(); c.arc(0,0,r,0,TAU)};
    const stroke=(width,color)=>{c.lineWidth=width; c.strokeStyle=color; c.stroke()};
    const lead=()=>{
      stroke(4.6,'#82f4d280'); stroke(3.1,'#043b53'); stroke(1.25,'#092e4a');
    };
    wash(c,c.createRadialGradient(-35,-29,0,0,0,322),[
      [0,'#fff5aa'],[.15,'#90f9bc'],[.38,'#31dfc5'],[.72,'#17bcc6'],[.86,'#0094aa'],[1,'#044a78']
    ]);
    c.fillRect(-323,-323,646,646);
    for (let i=0;i<12;i++) {
      c.rotate(PI/6);
      c.beginPath(); c.moveTo(0,0);
      c.bezierCurveTo(-33,-121,-101,-223,0,-281);
      c.bezierCurveTo(101,-223,33,-121,0,0);
      wash(c,c.createLinearGradient(-35,-280,17,-10),[
        [0,i%2?'#55f6f2':'#19eed8'],[.49,i%2?'#00dacc':'#5cf4c2'],[1,'#bdffc0']
      ]);
      c.fill(); lead();
      c.beginPath(); c.moveTo(0,-36); c.lineTo(0,-282); stroke(1.6,'#007478a8');
      c.beginPath(); c.moveTo(-50,-212); c.quadraticCurveTo(0,-253,50,-212);
      stroke(2.8,'#088a83');
      c.beginPath(); c.moveTo(-15,-159); c.lineTo(0,-194); c.lineTo(15,-159); c.lineTo(0,-116); c.closePath();
      c.fillStyle=i%2?'#dbffbd88':'#7affddb0'; c.fill(); stroke(1.5,'#21b997');
    }
    c.rotate(PI/12);
    for(let i=0;i<12;i++) {
      c.rotate(PI/6);
      c.beginPath(); c.moveTo(0,0); c.lineTo(0,-320); stroke(2.6,'#004f5d');
      c.beginPath(); c.moveTo(-28,-272); c.lineTo(0,-224); c.lineTo(28,-272); c.lineTo(0,-292); c.closePath();
      c.fillStyle=i%2?'#0bcad8':'#016e9d'; c.fill(); lead();
      c.beginPath(); c.moveTo(-29,-106); c.quadraticCurveTo(0,-137,29,-106);
      c.lineTo(0,0); c.closePath(); c.fillStyle=i%2?'#7cffcdc4':'#24eabdbe'; c.fill(); stroke(2.6,'#0a8f83');
    }
    for(const r of [55,275,291,310]) { circle(r); lead() }
    // Irregular glass panes catch different amounts of the sunset.
    for(let i=0;i<18;i++) {
      const r=27+i*17, k=12*(2+Math.floor(i/3));
      for(let j=0;j<k;j++) {
        const a=TAU*(j+.2*(i%3))/k, d=TAU/k;
        c.beginPath();
        c.moveTo(r*cos(a),r*sin(a));
        c.lineTo((r+18)*cos(a+d*.17),(r+18)*sin(a+d*.17));
        c.lineTo((r+18)*cos(a+d*1.17),(r+18)*sin(a+d*1.17));
        c.lineTo(r*cos(a+d),r*sin(a+d));
        c.closePath();
        c.globalAlpha=.03+.21*rnd();
        c.fillStyle=rnd()>.52?'#ffffff':'#005b8e'; c.fill(); stroke(1.3,'#003653');
      }
    }
    c.globalAlpha=1;
    wash(c,c.createRadialGradient(0,0,198,0,0,319),[[0,'#003e5c00'],[.8,'#07284018'],[1,'#03172a9e']]);
    circle(320); c.fill();
    wash(c,c.createRadialGradient(-117,-129,1,-117,-129,166),[[0,'#dffffb6d'],[1,'#dffffb00']]);
    circle(320); c.fill();
  });
}

const gold=0xe79a42, honey=0xffce66, bright=0xffe492, bronze=0x9b502f, old=0x784032, ink=0x271d38;
function clockHand(parent,mat,len,w,angle) {
  const hand=group(parent,0,0,.202+len*.035);
  const blade=new Batch(), silhouette=new Batch();
  const shape=[
    [-.42,-.2],[.42,-.2],[.24,.53],[.54,.53],[.63,.61],[.44,.7],
    [.58,.83],[0,1],[-.58,.83],[-.44,.7],[-.63,.61],[-.54,.53],[-.24,.53]
  ];
  const shades=[0x201730,0x3b2b3b,0x614138,0x271c38];
  const v=(i,z)=>[shape[i][0]*w,shape[i][1]*len,z];
  for(let i=0;i<shape.length;i++){
    const j=(i+1)%shape.length;
    const color=i<7 ? shades[3] : shades[1];
    const p=v(i,.014),q=v(j,.014);
    blade.tri(p,q,[0,len*.49,.075],color,.33);
    blade.quad(p,q,v(j,-.044),v(i,-.044),i<7?old:honey,.86);
    silhouette.tri(v(i,0),v(j,0),[0,len*.49,0],ink);
  }
  blade.box(0,.259*len,.072,.027,len*.53,.017,honey);
  blade.tri([0,.94*len,.068],[-.27*w,.81*len,.068],[0,.68*len,.068],bronze,.85);
  blade.tri([0,.94*len,.068],[.27*w,.81*len,.068],[0,.68*len,.068],gold,.98);
  blade.mesh(hand,mat);
  const shadeMat=new T.MeshBasicMaterial({color:0x011f34,side:T.DoubleSide,transparent:true,opacity:.52,depthWrite:false});
  const shadow=silhouette.mesh(parent,shadeMat);
  shadow.position.set(.033,-.042,.019);
  hand.rotation.z=shadow.rotation.z=angle;
  return a=>{hand.rotation.z=shadow.rotation.z=angle-a};
}

function buildDial(root,mat) {
  const dial=group(root,3.55,1.6,-7.65);
  dial.name='Rose window • escapement';
  dial.rotation.x=-.21;
  const frame=new Batch();
  frame.rim(0,3.28,-.054,.39,ink,.27,96);
  const glass=new T.MeshBasicMaterial({map:roseGlass()});
  dial.add(new T.Mesh(new T.CircleGeometry(2.862,96),glass));
  frame.lathe(2.817,-.022,2.846,.066,bronze);
  frame.lathe(2.846,.066,2.889,.091,honey);
  frame.lathe(2.889,.091,2.917,.084,gold);
  frame.lathe(2.917,.084,2.973,.051,old);
  frame.lathe(2.973,.051,3.018,.14,honey);
  frame.lathe(3.018,.14,3.235,.14,gold);
  frame.lathe(3.235,.14,3.276,.065,bronze);
  frame.lathe(3.276,.065,3.276,-.289,old);
  frame.lathe(3.276,-.191,3.333,-.181,gold);
  frame.lathe(3.333,-.181,3.333,-.321,bronze);
  for(let i=0;i<60;i++) {
    const a=i*TAU/60;
    if(i%5) {
      frame.ray(a,2.727,.032,.035,.115,.049,0x7c573c,.76);
      frame.ray(a,2.72,.062,.026,.105,.02,honey,.85);
      continue;
    }
    const big=i%15===0;
    const w=big?.184:.135,len=big?.57:.449;
    frame.ray(a,2.824-len*.5,.061,w+.04,len+.052,.108,old);
    frame.ray(a,2.838-len*.5,.125,w,len,.082,gold);
    frame.ray(a,2.837-len*.5,.172,w*.81,len-.036,.029,bright);
    frame.ray(a,3.14,.174,big?.36:.196,big?.44:.262,.102,bronze);
    frame.ray(a,3.163,.219,big?.29:.15,big?.379:.244,.088,honey);
    frame.box(sin(a)*3.156,cos(a)*3.156,.273,.086,.086,.029,bronze,.98,a+PI/4);
    for(let j=1;j<4;j++) {
      frame.box(sin(a+j*PI/24)*3.13,cos(a+j*PI/24)*3.13,.15,.044,.042,.026,bright,.97,a+j*PI/24+PI/4);
    }
    frame.lathe(3.042,.143,3.21,.143,i%2?0xd69248:0xbd713a,.77,8,a+.04,PI/6-.08);
  }
  frame.rim(0,.365,.12,.09,old,.78,32);
  frame.rim(0,.29,.385,.26,bronze,.82,16);
  frame.lathe(.312,.341,.266,.411,honey,1,12);
  frame.lathe(.266,.411,.21,.415,gold,1,12);
  frame.rim(0,.181,.448,.072,honey,1,12);
  frame.rim(0,.136,.485,.035,gold,1,8);
  frame.rim(0,.083,.50,.023,bronze,.82,8);
  frame.mesh(dial,mat);
  const hours=clockHand(dial,mat,1.767,.343,PI*.312);
  const minutes=clockHand(dial,mat,2.236,.258,-PI*.341);
  return {dial,run(t,r,level) {
    minutes(t*1.819);
    hours(t*1.819/12);
    const f=1+r*.42;
    glass.color.setRGB(f*(1+level*.013),f*(.89+level*.006),f*(1-level*.005));
  }};
}

function arcade(parent,mat) {
  const b=new Batch(), rnd=seed(989);
  const slate=0x534166,plum=0x392d4f, ash=0x79627c;
  function spire(x,y,z,w,h) {
    const top=[x,y+h,z],ring=a=>[x+w*sin(a),y,z+Math.min(w,.83)*cos(a)];
    const tile=[0x694269,0x442e59,0x2a274c,0x322148,0x392948,0x493559,0x554264,0x805273];
    for(let j=0;j<8;j++) {
      const a=PI*j/4;
      b.tri(ring(a),ring(a+PI/4),top,tile[j],.21);
      b.tri(ring(a-.014),ring(a+.014),[x,y+h+.04,z],bronze,.73);
    }
    b.box(x,y+h+.16,z,.052,.76,.052,gold,.93);
    b.box(x,y+h+.16,z,.214,.214,.148,honey,.84,PI/4);
    b.box(x,y+h+.435,z,.34,.04,.05,gold,.85);
  }
  function column(x,w) {
    const z=-7.93;
    b.box(x,-5,z-.31,w,25.5,.85,plum);
    for(let j=-13;j<=8;j++){
      const y=.84*j+.68;
      b.box(x,y,z,w,.819,.77,blend(slate,plum,rnd()));
      b.box(x-w*.32,y,z+.391,w*.13,.815,.094,blend(slate,ash,rnd()*.4));
      b.box(x+w*.35,y,z+.391,w*.08,.815,.075,plum);
    }
    for(let j=-4;j<=2;j++) {
      const y=j*3.36+1.03;
      b.box(x,y-.15,z,w+.13,.184,.94,plum);
      b.box(x,y-.028,z,w+.21,.07,1.05,bronze,.45);
      b.box(x,y+.12,z,w+.29,.23,1.15,ash);
      b.box(x,y+.254,z,w+.33,.042,1.2,gold,.63);
    }
    const edge=x-w*.47;
    b.box(edge,-3,z+.32,.062,21.5,.08,0xb17d61,.44);
    b.box(x,-3,z+.451,.086,21.5,.08,bronze,.76);
    b.box(x-.023,-3,z+.495,.021,21.5,.015,gold,.81);
    for(let j=-7;j<=4;j++) b.box(x,j*1.68+.2,z+.501,.19,.13,.08,old,.67);
    spire(x,8,z,.71,2.04);
  }
  function arch(x,y,r,z) {
    const total=23;
    b.lathe(r,z,r,z-1.35,plum,.13,46,-PI/2,PI,x,y);
    b.lathe(r+.55,z-.15,r+.55,z-1.35,plum,.13,46,-PI/2,PI,x,y);
    for(let i=0;i<total;i++) {
      const start=PI*(i/total-.5), step=PI/total-.004;
      const c=blend(slate,ash,rnd()*.5);
      b.lathe(r,z,r+.548,z,c,.04,3,start,step,x,y);
      b.lathe(r,z+.025,r+.051,z+.02,bronze,.45,3,start,step,x,y);
      b.lathe(r+.057,z+.026,r+.114,z+.038,gold,.44,3,start,step,x,y);
      b.lathe(r+.42,z+.015,r+.48,z+.03,plum,.11,3,start,step,x,y);
    }
    b.box(x,y+r+.24,z,.42,.81,.31,bronze,.72);
    b.box(x,y+r+.21,z+.133,.3,.43,.18,honey,.89,PI/4);
  }
  b.box(3.55,-5,-9.13,7.64,21.5,.61,ink);
  for(let j=-11;j<11;j++) {
    const x=3.55+j*.336;
    b.box(x,-5,-8.778,.23,21.5,.1,j%2?plum:0x342440);
    if (j%3===0) b.box(x-.086,-5,-8.68,.026,21.5,.083,old,.61);
  }
  for(let y=-9;y<5.6;y+=4.7) {
    b.box(3.55,y,-8.619,7.5,.23,.21,plum);
    b.box(3.55,y+.11,-8.55,7.5,.052,.19,bronze,.7);
  }
  for(const x of [-24.17,-16.24,-8.31,-.38,7.55,15.48,23.41]) column(x,.79);
  for(const x of [-20.205,-12.275,-4.345,3.585,11.515,19.445]){
    arch(x,x===3.585?2.24:1.33,3.565,x===3.585?-8.43:-7.49);
  }
  // Seen on tall displays: a freestanding belfry crowns the rose window.
  const cx=3.55,z=-8.33;
  b.box(cx,5.85,z,7.71,.34,.95,slate);
  b.box(cx,6.04,z,7.83,.092,1.07,gold,.78);
  for(const d of [-3.26,-1.35,1.35,3.26]) {
    b.box(cx+d,7.55,z,.34,3.02,.46,plum);
    b.box(cx+d-.07,7.55,z+.239,.074,2.81,.055,bronze,.69);
    for(const y of [6.23,7.6,8.87]) b.box(cx+d,y,z,.47,.138,.61,gold,.7);
  }
  for(const d of [-2.31,0,2.31]) {
    const r=d?.766:1.18;
    b.lathe(r,z+.27,r+.17,z+.27,slate,.25,24,-PI/2,PI,cx+d,7.6);
    b.lathe(r,z+.274,r+.045,z+.28,gold,.81,24,-PI/2,PI,cx+d,7.6);
    b.lathe(r,z+.27,r,z-.35,plum,.42,24,-PI/2,PI,cx+d,7.6);
    if(d) {
      b.box(cx+d,7.03,z,.077,1.98,.084,gold,.74);
      b.box(cx+d,7.28,z,.42,.42,.17,bronze,.73,PI/4);
      b.box(cx+d,7.28,z+.102,.24,.24,.08,honey,.94,PI/4);
    }
  }
  b.box(cx,9,z,6.89,.26,1.07,slate);
  b.box(cx,9.16,z,7.07,.098,1.17,gold,.76);
  spire(cx,9.2,z,3.64,2.37);
  b.mesh(parent,mat).name='Lapidary arcade';

  const bell=group(parent,cx,8.69,z+.08), shell=new Batch();
  // Surface of revolution, including the rolled lower lip and the clapper.
  const profile=[
    [.063,0,old],[.063,-.61,bronze],[.215,-.61,honey],[.26,-.75,gold],
    [.427,-.82,bronze],[.49,-.98,bronze],[.49,-1.04,honey],[.55,-1.45,gold],
    [.68,-1.66,bronze],[.797,-1.73,honey],[.797,-1.83,gold],[.072,-1.83,old],
    [.072,-1.97,old],[.172,-2.03,bronze],[.146,-2.16,honey],[.022,-2.25,gold]
  ];
  for(let j=1;j<profile.length;j++) {
    const [r,y]=profile[j-1], [R,Y,c]=profile[j];
    for(let k=0;k<24;k++) {
      const a=k*PI/12,p=(d,v,t)=>[d*sin(t),v,d*cos(t)];
      shell.quad(p(r,y,a),p(R,Y,a),p(R,Y,a+PI/12),p(r,y,a+PI/12),c,.94);
    }
  }
  shell.mesh(bell,mat).name='Vesper bell';
  return t=>{bell.rotation.z=.38*sin(t*4.25)};
}

// Pairs use one tooth pitch and opposing angular velocities. The driven
// wheel below the pinion starts a half tooth out of phase.
function train(parent,mat) {
  const wheels=[];
  function gear(x,y,z,n,pitch,angle,sign,style) {
    const g=new Batch(),r=n*pitch, thick=r*.19, ring=r*.81;
    const base=style?bronze:gold, edge=style?gold:honey;
    const k=Math.max(24,n*2);
    const lip=r-pitch*.91;
    g.rim(ring,lip,0,thick,base,.9,k);
    g.lathe(lip-.04,.03,lip,0,edge,1,k);
    g.lathe(ring,0,ring+.03,.021,edge,1,k);
    g.lathe(ring+.03,.021,lip-.04,.03,base,.89,k);
    const arms=n>19?8:6;
    for(let i=0;i<arms;i++) {
      const a=TAU*i/arms;
      g.ray(a,r*.472,-thick*.45,r*.124,r*.71,thick*.75,base);
      g.ray(a,r*.5,-.009,r*.043,r*.55,.016,edge);
      g.box(sin(a)*ring*1.082,cos(a)*ring*1.082,.035,r*.053,r*.053,.033,old,.47,a+.6);
    }
    for(let i=0;i<n;i++) {
      const a=i*TAU/n;
      g.ray(a,r,-thick*.44,2.64*pitch,pitch*2.09,thick,base);
      g.ray(a,r*1.012,thick*.063,pitch*2.19,pitch*1.53,.014,edge);
    }
    g.rim(0,r*.256,.035,thick,base,.93,24);
    g.rim(0,r*.19,.075,.06,edge,.92,16);
    g.rim(0,r*.133,.114,.05,old,.83,12);
    g.rim(0,r*.079,.151,.05,base,.92,8);
    const mesh=g.mesh(parent,mat);
    mesh.position.set(x,y,z);
    mesh.rotation.z=angle;
    wheels.push([mesh,angle,sign*9/n]);
  }
  function pair(x,y,z,n,m,pitch,bearing,dir=1) {
    gear(x,y,z,n,pitch,-bearing,dir,false);
    const d=pitch*(m+n);
    gear(x+d*sin(bearing),y+d*cos(bearing),z,m,pitch,-bearing+PI+PI/m,-dir,true);
  }
  pair(.66,-1.31,-7.84,21,15,.056,2.21);
  pair(6.73,-.78,-7.915,24,17,.061,-2.28,-1);
  // Both upper pinions clear the belfry floor throughout a revolution.
  pair(.79,4.21,-8.428,18,13,.057,1.13,-1);
  pair(6.35,4.52,-8.42,20,15,.061,-1.39);
  pair(3.47,-4.12,-7.93,28,18,.061,-1.82,-1);
  pair(-8.55,-1.46,-7.14,26,15,.077,-2.57);
  pair(8.61,-3.89,-7.08,29,21,.083,.571,-1);
  const pendulum=group(parent,3.55,-1.66,-7.06);
  const bob=new Batch();
  bob.box(0,-2.44,0,.14,4.92,.12,bronze,.8);
  bob.box(-.031,-2.44,.064,.032,4.92,.027,gold,.86);
  const weight=group(pendulum,0,-4.74,.071);
  bob.mesh(pendulum,mat);
  bob.rim(0,.78,.023,.146,old,.76);
  bob.rim(0,.74,.091,.096,gold);
  bob.lathe(.25,.206,.715,.084,bronze);
  bob.rim(0,.234,.219,.093,honey,1,12);
  bob.mesh(weight,mat);
  return t=>{
    for(const [wheel,start,speed] of wheels) wheel.rotation.z=start+t*speed;
    pendulum.rotation.z=.23*sin(t*3.27);
  };
}

export function createTower(scene) {
  const root=group(scene);
  root.name='The meridian tower';
  root.rotation.y=Math.atan(.42);
  const mat=metalAndStone();
  const sky=makeSky(root);
  const city=makeCity(root);
  const bell=arcade(root,mat);
  const gears=train(root,mat);
  const {dial,run}=buildDial(root,mat);
  atmosphere(root);
  let previous=0, tick=0;
  function update(timeSeconds,restoration01=0,levelIndex0based=0) {
    const r=Math.max(0,Math.min(1,restoration01));
    tick=r===0 ? 0 : tick+Math.min(.1,Math.max(0,timeSeconds-previous))*r;
    previous=timeSeconds;
    mat.uniforms.gleam.value=r;
    sky.material.color.setRGB(1+r*.036,1+r*.153,1+r*.068);
    city(tick,r);
    bell(tick);
    run(tick,r,levelIndex0based);
    gears(tick);
  }
  update(0);
  return {update,dial};
}

import * as THREE from 'three';

// 마른 억새. Plant at the soil line. A single crown, about 1.65 m high.
export const view = [0.24, 0.17, 1];

export function createProp() {
  const clump = new THREE.Group();
  clump.name = '마른 억새';
  let seed = 2768;
  const rand = () => ((seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296);
  const vec = (x,y,z) => new THREE.Vector3(x,y,z);
  const col = hex => new THREE.Color(hex);
  const TAU = 2*Math.PI;
  const pos = [], uv = [], rgb = [], tri = [];

  // Loft a colored ribbon, with as many lengthwise ridges as the section needs.
  function strip(m, n, sample) {
    const b = pos.length / 3;
    for(let i=0; i<=m; i++){
      const t=i/m;
      const row = sample(t,i);
      for(let k=0;k<n;k++){
        const [p,c]=row[k];
        pos.push(p.x,p.y,p.z);
        rgb.push(c.r,c.g,c.b);
        uv.push(k/(n-1),t);
        if(i&&k){
          const j=b+i*n+k;
          tri.push(j-n-1,j-n,j, j-n-1,j,j-1);
        }
      }
    }
  }
  const scaled = (c,s) => c.clone().multiplyScalar(s);
  function stalk(curve, steps, bottom, top, shade1, shade2){
    strip(steps,5,t=>{
      const p=curve(t);
      const r=bottom+(top-bottom)*t;
      const c=col(shade1).lerp(col(shade2),t);
      return Array.from({length:5},(_,i)=>{
        let a=TAU*i/4;
        return [p.clone().add(vec(Math.cos(a)*r,0,Math.sin(a)*r)),scaled(c,i===2?1.1:1)];
      });
    });
  }

  // Shallow folded blades. The changing crease and twist catch the light in long strokes.
  const blades=['#c98a3f','#bd8a42','#d7a258','#d9b363','#b59b4b','#c6a55d','#ddab59'];
  function blade(base, a, reach, rise, fall, width, steps) {
    const dir=vec(Math.cos(a),0,Math.sin(a)), side=vec(-dir.z,0,dir.x);
    const drift=(rand()-.5)*.36, twist=(rand()-.5)*1.9, roll=rand()*.8-.4;
    const face=col(blades[Math.floor(rand()*blades.length)]), tip=col(rand()<.25?'#b97a38':'#f1cf86');
    const start = col(base.y<.05?'#704723':'#a86e2e');
    strip(steps,3,t=>{
      const c=start.clone().lerp(face,Math.min(1,2*t)).lerp(tip,Math.pow(t,3));
      const p=base.clone().addScaledVector(dir,reach*(.24*t+.76*t*t))
        .addScaledVector(side,Math.sin(t*3.8)*drift*t);
      p.x+=.077*t*t;
      p.y+=rise*(1.72*t-.72*t*t)-fall*Math.pow(t,3);
      const tangent=dir.clone().multiplyScalar(reach*(.24+1.52*t));
      tangent.y=rise*(1.72-1.44*t)-3*fall*t*t;
      tangent.normalize();
      const w=width*(.64+.45*Math.sin(Math.PI*t))*(1-.994*Math.pow(t,2.8));
      const span=side.clone().applyAxisAngle(tangent,roll+twist*t);
      const normal=span.clone().cross(tangent).normalize();
      return [
        [p.clone().addScaledVector(span,-w),scaled(c,.87)],
        [p.clone().addScaledVector(normal,w*.37),scaled(c,1.18)],
        [p.clone().addScaledVector(span,w),scaled(c,1.02)]
      ];
    });
  }
  for(let i=0;i<45;i++) {
    const f=(i+.5)/45, a=i*2.39996+.25*rand();
    const r=(.075+.127*rand())*(1-.68*f);
    const p=vec(Math.cos(a)*r,0,Math.sin(a)*r);
    const rise=.33+.79*f+rand()*.22;
    blade(p,a,.34+.24*rand()-.19*f,rise,rise*(.91-.7*f)*(.72+.48*rand()),.012+.013*rand(),9);
  }

  // Feather panicles. Each branch fans out from the rachis, carrying a fine awn.
  function plume(start, delta, bow) {
    const axis=t=>start.clone().addScaledVector(delta,t).addScaledVector(bow,t*t);
    const warm = col(rand()<.5?'#d49952':'#cc894c'), ivory=col('#fff2cb');
    stalk(axis,5,.004,.001,'#c18b45','#f9dfab');
    const phase=rand()*TAU;
    for(let i=0;i<22;i++) {
      const u=.035+i/25, a=i*2.39996+phase;
      const len=(.37-.2*u)*(.85+.35*rand());
      const wide=(.038+.028*Math.sin(Math.PI*u))*(1-.53*u)*(.74+.48*rand());
      const lateral=vec(Math.cos(a),0,Math.sin(a));
      const tangent=delta.clone().addScaledVector(bow,2*u).normalize();
      lateral.addScaledVector(tangent,-tangent.dot(lateral)).normalize();
      const cross=lateral.clone().cross(tangent).normalize().applyAxisAngle(tangent,.5+rand());
      const width=.009+.006*rand();
      const tint=.77+.26*rand();
      const sp=t=>axis(u+t*len).addScaledVector(lateral,wide*(1.43*t-.43*t*t));
      strip(3,3,(t,k)=>{
        const p=sp(t), w=width*[.14,1,.64,.012][k];
        const c=scaled(warm.clone().lerp(ivory,Math.min(1,(k*.33+.39*u))),tint);
        return [
          [p.clone().addScaledVector(cross,-w),scaled(c,.86)],
          [p.clone().addScaledVector(lateral,w*.55),scaled(c,1.14)],
          [p.clone().addScaledVector(cross,w),c]
        ];
      });
      if (i%3===2) continue;
      const fine=cross.clone().multiplyScalar(i%2?1:-1);
      strip(2,2,t=>{
        const p=sp(.32+t*.90).addScaledVector(fine,t*.015);
        const c=scaled(ivory,.84+.18*t);
        const w=.004*(1-.98*t);
        return [[p.clone().addScaledVector(fine,-w),c],[p.clone().addScaledVector(fine,w),c]];
      });
    }
  }

  // Height, lean and rotation alternate around the crown to keep gaps between heads.
  const stems=[
    [-.44,.93,.02,-.14,.21,-.025],[-.28,1.19,.23,-.11,.28,.03],
    [-.221,1.055,-.23,-.034,.28,-.11],[-.03,1.37,.074,.082,.30,.011],
    [.15,1.145,.27,.096,.28,.13],[.144,.94,-.32,.065,.20,-.11],
    [.32,1.202,-.028,.17,.254,-.02],[.49,.87,.14,.144,.195,.125],
    [.004,.923,.41,-.125,.23,.158]
  ];
  for(const [x,h,z,dx,dy,dz] of stems){
    const end=vec(x,h,z);
    const root=vec(x*.23,0,z*.29);
    const axis=t=>root.clone().lerp(end,.36*t+.64*t*t).setY(h*t);
    stalk(axis,6,.0075,.0037,'#805427','#e5b35f');
    const a=Math.atan2(z,x);
    for(let i=0;i<3;i++){
      const u=.15+i*.224+rand()*.084;
      const p=axis(u);
      stalk(t=>axis(u+.029*t),1,.009-.0016*i,.007-i*.001,'#99602d','#e4bf73');
      blade(p,a+(i===1?2.4:0)+rand()*.9-.45,.28-.052*i+.09*rand(),.53-.099*i,.39-.095*i+.08*rand(),.016-i*.003,7);
    }
    plume(end,vec(dx*.47,dy*1.27,dz*.69),vec(dx*.53+.027,-.27*dy,dz*.31));
  }
  const geom=new THREE.BufferGeometry();
  geom.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geom.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geom.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
  geom.setIndex(tri);
  geom.computeVertexNormals();
  const material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.84,side:THREE.DoubleSide});
  material.name='Sun-cured amber leaves and ivory silk';
  const tuft=new THREE.Mesh(geom,material);
  tuft.name='Folded blades, jointed culms and nine silver panicles';
  clump.add(tuft);
  return clump;
}

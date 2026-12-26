// 양배추 이랑 • single 1.94 m ridge with three staggered heads. Plant along X.
import * as THREE from 'three';

export const view = [0.46, 0.89, 1];
const {cos, sin, PI, abs, pow, max, min} = Math;
const tau = PI*2;
const color = s=>new THREE.Color(s);
const clamp = v=>min(1,max(0,v));

// One painted vein study, stretched with each leaf. The vertex tint carries
// the change from the chalky hearts to the dark blue wax of mature leaves.
function venation() {
  if (typeof document==='undefined') return null;
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=512;
  const c=canvas.getContext('2d');
  c.fillStyle='#919991'; c.fillRect(0,0,512,512);
  c.lineCap='round';
  function line(x,y,a,b,u,v,w,d,alpha){
    c.strokeStyle='rgba(252,255,199,'+alpha+')';
    for(let i=0; i<13; i++) {
      const pt=t=>[(1-t)**2*x+2*t*(1-t)*a+t*t*u,(1-t)**2*y+2*t*(1-t)*b+t*t*v];
      c.beginPath(); c.moveTo(...pt(i/13)); c.lineTo(...pt((i+1)/13));
      c.lineWidth=w+(d-w)*i/12; c.stroke();
    }
  }
  for (const s of [-1,1]) {
    for(let j=0;j<5;j++){
      const root=468-j*77+s*5, tip=408-j*93+s*7;
      const l=234-j*j*3.5;
      line(256,root,256+s*l*.32,tip+5,256+s*l,tip,14-j*2,1,.47);
      for(let i=0;i<3;i++){
        const t=.36+.22*i, x=256+s*l*t;
        const y=tip+(root-tip)*(1-t)**2.55;
        line(x,y,x+s*23,y-39,x+s*(43-i*5),y-66+j*5,5-i,1,.37);
        line(x,y,x+s*26,y+6,x+s*45,y+18,3,1,.26);
      }
    }
  }
  line(256,513,258,272,256,4,42,2,.72);
  c.beginPath(); c.strokeStyle='#d5e69b'; c.lineWidth=8;c.strokeRect(0,0,512,512);
  const map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace;
  map.name='Pale branching cabbage ribs';
  return map;
}

export function createProp() {
  const root=new THREE.Group();
  root.name='양배추 이랑';
  let seed=5289;
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  const vary=()=>random()-.5;
  const batch=(name,map=null,roughness=.94)=>{
    const p=[],uv=[],rgb=[],idx=[];
    return {
      vertex(x,y,z,col,u=0,v=0){p.push(x,y,z);uv.push(u,v);rgb.push(...col.toArray());return p.length/3-1;},
      triangle(a,b,c){idx.push(a,b,c);},
      quad(a,b,c,d){idx.push(a,b,c,a,c,d);},
      done(){
        const geo=new THREE.BufferGeometry();
        geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
        geo.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
        geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
        geo.setIndex(idx); geo.computeVertexNormals();
        const mat=new THREE.MeshStandardMaterial({name,vertexColors:true,map,side:THREE.DoubleSide,roughness});
        const mesh=new THREE.Mesh(geo,mat); mesh.name=name;root.add(mesh);
      }
    };
  };
  const bed=batch('Freshly turned umber loam and gravel');
  const green=batch('Waxy folded cabbage leaves',venation(),.71);
  const blades=batch('Meadow shoots and tender leaf centers',null,.78);

  // Rounded ends and a softly mounded crown; the bottom sits flush on Y=0.
  const sp=(v,k)=>Math.sign(v)*pow(abs(v),k);
  const N=52;
  const mound=(x,z)=>.144-.023*x*x-.098*Math.pow(abs(z)/.34,1.75)+.007*sin(13*x+z*35);
  const point=(i,r)=>{
    const a=tau*i/N;
    const f=r*(1+.014*sin(11*a)+.013*sin(17*a+.51));
    return [.966*f*sp(cos(a),.52),.354*f*sp(sin(a),.72)];
  };
  const top=bed.vertex(0,.143,0,color('#683824'));
  let prev,first;
  for (const [r,drop,tint] of [[.18,0,'#6c3d2a'],[.37,0,'#6e402b'],[.53,0,'#77402b'],
    [.72,0,'#814831'],[.87,.002,'#8d4f31'],[.958,.009,'#985835'],[1,.038,'#75412a'],[.982,1,'#4d2b24']]){
    for(let i=0;i<N;i++){
      const [x,z]=point(i,r);
      const y=drop===1?0:max(.012,mound(x,z)-drop+.017*vary());
      const v=bed.vertex(x,y,z,color(tint).multiplyScalar(.95+vary()*.34),x,z);
      if(!i) first=v;
      const n=(i+1)%N;
      if(prev===undefined)bed.triangle(top,first+n,v);
      else bed.quad(prev+i,prev+n,first+n,v);
    }
    prev=first;
  }
  const foot=bed.vertex(0,0,0,color('#4d2b24'));
  for(let i=0;i<N;i++)bed.triangle(foot,prev+i,prev+(i+1)%N);

  // Deformed crumbs along the furrow; a few occur in pairs.
  const poly=new THREE.IcosahedronGeometry(1,0).getAttribute('position');
  function crumb(x,z,r,stone=false) {
    const tint=color(stone?['#ab9070','#baa587','#a07658'][Math.floor(random()*3)]:['#76432b','#9a5631','#a36239','#814529'][Math.floor(random()*4)]);
    const rx=r*(.85+random()*.81), ry=r*(.5+random()*.35), phi=random()*tau;
    const y=mound(x,z)-.005, a=cos(phi), b=sin(phi);
    for(let i=0;i<poly.count;i++) {
      const u=poly.getX(i),v=poly.getY(i),w=poly.getZ(i);
      const k=1+.14*cos(u*23+v*9+w*11);
      const id=bed.vertex(x+(u*rx*a-w*r*b)*k,max(.002,y+v*ry*k),z+(u*rx*b+w*r*a)*k,
        tint.clone().multiplyScalar(.82+.22*v),u,v);
      if(i%3===2)bed.triangle(id-2,id-1,id);
    }
  }
  for(let i=0;i<124;i++){
    const [x,z]=point(random()*N,.58+random()*.38);
    const r=.012+.028*pow(random(),2);
    crumb(x,z,r,i%7===0);
    if(i%4===1)crumb(x+r*1.33,z-r*.5,r*.58);
  }
  for(let i=0;i<55;i++){
    const [x,z]=point((i+random())*N/55,.76+random()*.18);
    crumb(x,z,.023+random()*.027);
  }
  for(let i=0;i<15;i++){
    const [x,z]=point((i+random()*.58)*N/15,.78+.12*random());
    const y=mound(x,z)-.011;
    for(let b=0;b<3+(i%3);b++){
      const a=random()*tau, h=(.052+random()*.079), l=.025+.053*random(), w=.004+.012*random();
      const c=color(random()<.5?'#a6ba48':'#87aa39');
      for(let j=0;j<4;j++){
        const t=j/3, out=l*t*t, width=w*(j===3?.035:sin(.23+2.68*t));
        for(const s of [-1,1]){
          const v=blades.vertex(x+cos(a)*out-sin(a)*s*width,y+h*t,z+sin(a)*out+cos(a)*s*width,
            c.clone().lerp(color('#46662a'),1-t),s,t);
          if(j && s===1)blades.quad(v-3,v-2,v,v-1);
        }
      }
    }
  }

  function head(cx,cz,S,phase){
    const origin=mound(cx,cz)-.055;
    const emit=(target,x,y,z,c,u,v)=>target.vertex(cx+x*S,origin+y*S,cz+z*S,c,u,v);
    // A solid young heart under the translucent-looking folded edges.
    const bud=new THREE.SphereGeometry(1,13,8);
    const pos=bud.attributes.position;
    let base=0;
    for(let i=0;i<pos.count;i++){
      const h=pos.getY(i);
      const m=emit(blades,.139*pos.getX(i),.217+.143*h,.139*pos.getZ(i),
        color('#6da63c').lerp(color('#c9df66'),.5+h*.5),bud.attributes.uv.getX(i),bud.attributes.uv.getY(i));
      if(i===0)base=m;
    }
    const inds=bud.index.array;
    for(let i=0;i<inds.length;i+=3)blades.triangle(base+inds[i],base+inds[i+1],base+inds[i+2]);
    bud.dispose();

    // Profiles of the lower leaves turn back down toward the dirt.
    // The inner whorls instead follow spherical arcs, folding over the heart.
    function leaf(layer,i,angle){
      const a=angle+vary()*.22, ca=cos(a), sa=sin(a);
      const wob=random()*tau, f=1+vary()*.1;
      const light=1+vary()*.19;
      const palette=[
        ['#104235','#1f6c4e','#74a76b'],
        ['#195030','#33884e','#86b859'],
        ['#286536','#72a645','#b2d369'],
        ['#528e35','#9fc858','#e0e69b']
      ][layer].map(color);
      const radius=[.33,.247,.173,.158][layer]*f;
      const nu=10,nt=9;
      for(let k=0;k<=nt;k++){
        const t=k/nt;
        for(let j=0;j<=nu;j++){
          const u=j/nu, s=2*u-1, edge=abs(s);
          const roll=sin(6*s+4*t+wob)*.007+sin(12*t+9*s+wob)*.009+sin(22*t-11*s)*.003;
          const ripple=(edge**2+t**5)*roll;
          const rib=.009*pow(1-edge,9)*sin(PI*t);
          const width=pow(sin(.09+2.95*t),layer<2?.34:.52);
          let x,z,y;
          if(layer<2){
            x=.009+radius*t-(.038*edge**2)*t+.012*s*t*sin(wob);
            z=(layer===0?.153:.146)*s*width*f*(.58+.73*t);
            if(!layer)y=.049+.12*sin(2.85*t)+.018*sin(wob)*t-.012*t;
            else y=.043+.198*sin(t*1.84)+.021*sin(wob)*t;
            y+=.047*edge**2*width+ripple+rib+.007*sin(3*t+9*s)*t;
            x+=.6*ripple; z+=s*ripple;
          }else{
            const lat=-1.04+t*((layer===2?2.29:2.86)+.24*sin(wob));
            const phi=s*width*(layer===2?.87:1.07);
            const r=radius+.012*t+.023*t**5+.45*ripple+rib-.011*edge**2;
            x=r*cos(lat)*cos(phi); z=r*sin(phi);
            y=.214+r*.988*sin(lat)*cos(phi)+.3*ripple;
          }
          const ramp=clamp(.87*t+.32*edge);
          const col=palette[0].clone().lerp(palette[1],clamp(2*ramp)).lerp(palette[2],clamp(2*ramp-1));
          if(k===nt||j===0||j===nu)col.lerp(palette[2],.38);
          col.multiplyScalar(light*2.14*(.6+.4*sin(t*1.71)));
          const id=emit(green,x*ca-z*sa,y,z*ca+x*sa,col,u,t);
          if(k&&j)green.quad(id-nu-2,id-nu-1,id,id-1);
        }
      }
    }
    for (const [layer,count,shift] of [[0,6,0],[1,5,.46],[2,5,1.23],[3,4,1.82]]){
      for(let i=0;i<count;i++)leaf(layer,i,phase+shift+tau*i/count);
    }
  }
  head(-.608,.008,.952,.42);
  head(.001,-.024,1.085,.07);
  head(.598,.024,.908,1.38);
  bed.done();blades.done();green.done();
  return root;
}


import * as THREE from 'three';

// 부들 무리 · summer cattails. Plant at the waterline, origin at the roots.
export const view = [0.12, 0.23, 1];
const v = (...a) => new THREE.Vector3(...a);
const col = a => new THREE.Color(a);
const mix = (a,b,t) => col(a).lerp(col(b), t);
const pi = Math.PI;

function surface() {
  const p=[], c=[], uv=[], tri=[];
  return {
    put(pt, color, u, w) {
      p.push(pt.x,pt.y,pt.z);
      c.push(color.r,color.g,color.b);
      uv.push(u,w);
      return p.length / 3 - 1;
    },
    span(a,b,n) {
      for (let i=0;i<n;i++)
        tri.push(a+i,b+i,b+i+1, a+i,b+i+1,a+i+1);
    },
    finish(group,name,roughness,side=THREE.FrontSide) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
      g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
      g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      g.setIndex(tri);
      g.computeVertexNormals();
      const mesh = new THREE.Mesh(g,new THREE.MeshStandardMaterial({name,roughness,vertexColors:true,side}));
      mesh.name=name; group.add(mesh);
    }
  };
}

export function createProp(){
  const group = new THREE.Group();
  group.name = '부들 무리';
  const blades=surface(), stalks=surface(), spikes=surface();
  let seed=7309;
  const rand = () => ((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);

  // The flower and its flexible green stem follow the same leaning axis.
  function rush(x,z,X,Z,h,len,r,hue){
    const curve=rand()*.038-.019;
    const pt=t=>v(x+(X-x)*t*(.53+t*.47)+curve*Math.sin(pi*t),h*t,z+(Z-z)*t*(.63+t*.37));
    const axis=pt(1).sub(pt(.995)).normalize();
    const right=v(0,0,1).cross(axis).normalize();
    const across=right.clone().cross(axis);
    function rings(s,rows,n,noise) {
      let prev;
      const strip = Array.from({length:n},()=>.84+.28*rand());
      rows.forEach(([p,w,color],j)=>{
        let start;
        for(let i=0;i<=n;i++){
          const a=2*pi*i/n;
          const t=i%n;
          const radial=right.clone().multiplyScalar(Math.cos(a)).addScaledVector(across,Math.sin(a));
          const pos=p.clone().addScaledVector(radial,w*(1+noise*(strip[t]-1)*.27));
          if(p.y===0)pos.y=0;
          const c=col(color).multiplyScalar(strip[t]*(1+noise*(rand()-.5)*.32));
          const idx=s.put(pos,c,i/n,j/(rows.length-1));
          if(i===0)start=idx;
        }
        if(j) s.span(prev,start,n);
        prev=start;
      });
    }
    // Separate slender stem, tapering to a lime calyx just under the brown head.
    const base=1-len/h;
    rings(stalks,[[pt(0),.021,'#806641'],[pt(base*.21),.017,'#557238'],
      [pt(base*.58),.013,'#86a03a'],[pt(base*.94),.011,'#acbd55'],
      [pt(base),.015,'#c5c966'],[pt(base+.015),.017,'#c5b968']],6,0);
    const tone=['#994624','#a1542c','#813721','#a95726'][hue];
    const grain=['#c57636','#db8c44','#b56634','#d88133'][hue];
    const shape = [
      [0,.29,'#d3a552'],[.028,.66,'#783219'],[.08,.93,'#60291a'],
      [.20,.99,mix(tone,'#552318',.44)],[.37,.99,tone],[.54,1,tone],
      [.72,.99,mix(tone,grain,.17)],[.88,.96,mix(tone,grain,.25)],
      [.955,.84,mix(tone,grain,.39)],[.986,.57,grain],[1,.15,'#de9b50']
    ];
    rings(spikes,shape.map(([t,w,c])=>[pt(base+(1-base)*t),w*r,c]),10,1);
    // A few of the late heads are beginning to shed their ivory down.
    // Each split is built from overlapping small, radially aligned tufts.
    const split=(theta,t,scale,down)=>{
      const rad=right.clone().multiplyScalar(Math.cos(theta)).addScaledVector(across,Math.sin(theta));
      const tangent=rad.clone().cross(axis);
      const center=pt(base+(1-base)*t).addScaledVector(rad,r*(down?.87:.93));
      let prev;
      for(const [j,[height,size]] of [[-.8,.22],[0,1],[.61,.73],[1,.04]].entries()){
        let start;
        for(let k=0;k<=5;k++){
          const a=k*2*pi/5;
          const p=center.clone().addScaledVector(axis,scale*height*1.22)
            .addScaledVector(tangent,Math.cos(a)*size*scale*.81)
            .addScaledVector(rad,scale*((down?.63:.27)*Math.sin(a)*size+.18+height*.21));
          const c=down?mix('#ad632c','#f8d99b',j/3):mix(tone,grain,j*.264);
          const id=spikes.put(p,c,k/5,j/3);
          if(!k)start=id;
        }
        if(j)spikes.span(prev,start,5);
        prev=start;
      }
    };
    for(let k=0;k<5;k++)split(-1.97+k*.35,.63+.18*Math.sin(x*4+k*1.65),.009,false);
    if(X<-.36&&X>-.46||X>.55){
      const side=X>0?-1.98:-.88;
      const t=X>0?.42:.68;
      split(side,t,.025,true);
      split(side+.34,t+.047,.016,true);
      split(side-.19,t-.066,.013,true);
      split(side-.32,t+.097,.008,true);
    }
    const awn=.048+rand()*.077;
    rings(stalks,[[pt(.996),.0068,'#b07338'],[pt(1.01),.0058,'#d9a751'],
      [pt(1+awn/h),.001,'#f0d289']],5,.15);
  }

  rush(-.37,.02,-.637,.01,1.125,.246,.041,1);
  rush(-.31,-.04,-.405,-.13,1.412,.302,.046,0);
  rush(-.07,-.13,-.018,-.185,1.675,.322,.047,1);
  rush(-.10,.14,-.195,.255,1.125,.257,.044,2);
  rush(.06,.106,.202,.155,1.374,.268,.041,3);
  rush(.29,-.087,.417,-.155,1.493,.29,.043,0);
  rush(.343,.01,.657,.086,1.163,.251,.045,1);

  // Ribbon leaves are folded along the midrib. Both halves twist as they
  // uncurl, with a pale exposed edge on the side that catches the sun.
  const colors = [
    ['#254c3a','#47803d','#8eb843','#d2d755'],
    ['#1d4335','#2c7851','#64aa55','#afcf62'],
    ['#3d5427','#739333','#a9bd39','#e2db65'],
    ['#284934','#3b7b41','#79a440','#c6cd4c'],
    ['#5b532d','#92732c','#c7973e','#e8bf63']
  ];
  function leaf(x,z,a,H,L,W,bow,palette){
    const [lo,m,hi,end] = colors[palette];
    const out=v(Math.cos(a),0,Math.sin(a)), side=v(-out.z,0,out.x);
    const curl=(rand()-.5)*1.85, sway=(rand()-.5)*.19;
    const curve=t=>v(x,H*(t-bow*t*t*t*t),z)
      .addScaledVector(out,L*(.13*t+.87*t*t))
      .addScaledVector(side,sway*Math.sin(t*pi*.71)*t);
    let prev=[];
    for (const [j,t] of [0,.13,.32,.54,.724,.854,.946,1].entries()){
      const center=curve(t), dir=curve(t+.002).sub(curve(t-.002)).normalize();
      const width=W*[.32,.48,.5,.457,.385,.27,.139,.004][j];
      const s=side.clone().applyAxisAngle(dir,curl*t);
      const ridge=s.clone().cross(dir).normalize();
      const color=t<.3 ? mix(lo,m,t/.3) : t<.76 ? mix(m,hi,(t-.3)/.46) : mix(hi,end,(t-.76)/.24);
      for(let i=0;i<2;i++){
        const edge=center.clone().addScaledVector(s,(i*2-1)*width);
        const mid=center.clone().addScaledVector(ridge,width*(.32-.12*t));
        const f=blades.put(i?mid:edge,color.clone().multiplyScalar(i?1.07:.76),i*.5,t);
        blades.put(i?edge:mid,color.clone().multiplyScalar(i?1.21:.92),.5+i*.5,t);
        if(j)blades.span(prev[i],f,1);
        prev[i]=f;
      }
    }
  }
  // Five root crowns, each with a folded skirt and younger upright growth.
  for(const [x,z,scale,angle] of [[-.344,.009,.81,2.8],[-.079,-.135,1.06,.7],[-.094,.145,.79,2.28],[.064,.084,.88,1.4],[.327,-.026,.91,.14]]){
    for(let i=0;i<9;i++){
      const a=angle+i*2.39996+rand()*.29;
      const h=i<3?.52+rand()*.32:i<6?.83+rand()*.3:1.12+rand()*.26;
      const spread=i<3?.37+rand()*.23:i<6?.27+rand()*.22:.07+rand()*.22;
      const dry=(i===0||i===1)&&rand()<.4;
      const bow=i<3?.31+rand()*.39:i<6?.14+rand()*.16:.024+rand()*.13;
      const d=.019+rand()*.04;
      leaf(x+Math.cos(a)*d,z+Math.sin(a)*d,a,h*scale,spread*scale,
        (.057+.045*rand())*scale,bow,dry?4:Math.floor(rand()*4));
    }
  }
  leaf(-.35,.03,3.47,1.03,.375,.071,.19,2);
  leaf(.328,-.031,.34,.95,.409,.074,.16,1);
  blades.finish(group,'Waterline • folded rush leaves',.69,THREE.DoubleSide);
  stalks.finish(group,'Rush • waxy green scapes & straw tips',.62,THREE.DoubleSide);
  spikes.finish(group,'Typha • toasted velvet seed heads',.97,THREE.DoubleSide);
  return group;
}

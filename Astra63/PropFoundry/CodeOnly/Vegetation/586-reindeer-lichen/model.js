import * as THREE from "three";

// 순록이끼 • a small cushion of reindeer lichen. Dimensions below in mm,
// converted to metres on emission. The basal podetia meet the ground at Y=0.
export const view = [.33, .56, 1];

export function createProp() {
  const root = new THREE.Group();
  root.name = "순록이끼";
  const xyz=[], rgb=[], uv=[], wind=[], elements=[];
  const V=(x,y,z)=>new THREE.Vector3(x,y,z), C=c=>new THREE.Color(c), tau=2*Math.PI;
  const up=V(0,1,0), across=a=>V(Math.cos(a),0,Math.sin(a));
  let state=586941;
  const random=()=> (state=Math.imul(1664525,state)+1013904223>>>0)/4294967296;
  const vary=scale=>scale*(2*random()-1);

  function vertex(p,color,u,v,w) {
    xyz.push(p.x*.001,p.y*.001,p.z*.001);
    rgb.push(color.r,color.g,color.b);
    uv.push(u,v);
    wind.push(w);
  }

  // Sweep an irregular, tapering thallus. Keep the same longitudinal ridges
  // around bends and turn the last section inward to form a rounded tip.
  function tube(path,radii,colors,weights,n,foot=false,tip=false) {
    const phase=random()*tau;
    let right=V(1,0,0),forward,axis;
    const ring=wind.length;
    for(let j=0;j<path.length;j++){
      const p=path[j], f=j/(path.length-1);
      axis=path[Math.min(j+1,path.length-1)].clone().sub(path[Math.max(0,j-1)]).normalize();
      if(foot&&j===0)axis.copy(up);
      if(Math.abs(axis.dot(right))>.95)right=V(0,0,1);
      forward=axis.clone().cross(right).normalize();
      right=forward.clone().cross(axis).normalize();
      const first=wind.length;
      for(let i=0;i<n;i++){
        const a=phase+tau*i/n;
        const r=radii[j]*(1+.057*Math.sin(a*3+phase+f*2));
        const q=p.clone().addScaledVector(right,Math.cos(a)*r).addScaledVector(forward,Math.sin(a)*r);
        const tone=colors[j].clone().multiplyScalar(.952+.07*Math.sin(a+phase)+.054*Math.cos(3*a));
        vertex(q,tone,i/n,f,weights[j]);
        if(j) {
          const k=first+i,l=first+(i+1)%n;
          elements.push(k-n,l-n,l,k-n,l,k);
        }
      }
    }
    const end=path.length-1, r=radii[end], cap=wind.length, last=cap-n;
    const c=colors[end].clone().multiplyScalar(tip?1.01:.92);
    vertex(path[end].clone().addScaledVector(axis,r*(tip?.82:.44)),c,.5,1,weights[end]);
    for(let i=0;i<n;i++)elements.push(last+i,last+(i+1)%n,cap);
    if(foot){
      vertex(path[0],colors[0],.5,0,0);
      for(let i=0;i<n;i++)elements.push(ring+i,cap+1,ring+(i+1)%n);
    }
  }

  // Old brown bases, a blue-green shaded middle and pale sun-bleached tips.
  // Each family of forks carries a slightly different green or straw tint.
  const washes=[
    [0x3b3425,0x655d36,0x46685e,0x76937c,0xa7bd87,0xddd59b],
    [0x44321e,0x695128,0x73743f,0x96a159,0xbfc274,0xe8cf7d],
    [0x413725,0x5b5839,0x405d55,0x709380,0xa1b8a0,0xd4d3ad],
    [0x4c3b22,0x79643f,0x536e48,0x889f67,0xb5bf7b,0xd4c888]
  ];
  // Base X,Z / centre of crown X,Z / height / breadth / colour.
  const colonies=[
    [-57,-23,-78,-39,71,27,2],[-24,-30,-38,-50,90,28,0],
    [9,-29,13,-53,77,28,3],[38,-23,56,-45,69,27,1],
    [64,-10,82,-17,60,25,2],[-65,0,-94,1,54,23,3],
    [-34,-3,-55,-4,93,30,0],[-11,-5,-17,-9,110,33,2],
    [12,0,23,-8,87,28,0],[39,1,59,1,78,29,3],
    [63,16,93,26,48,24,1],[-53,22,-71,36,62,27,1],
    [-28,15,-39,30,82,28,3],[-3,19,-2,37,72,28,2],
    [27,18,33,30,60,26,0],[47,27,62,49,53,24,0],
    [-23,35,-36,59,45,24,2],[3,34,3,63,47,24,1]
  ];
  const bases=[];
  for(const [x,z,cx,cz,size,width,palette] of colonies){
    const h=.64*size+9, breadth=width*.864;
    const tone=1+vary(.096), col=washes[palette].map(c=>C(c).multiplyScalar(tone));
    const origin=V(x*.56,0,z*.57), center=V(cx*.69,h,cz*.68), scale=.59+size*.0043;
    const stem=origin.clone().lerp(center,.264).addScaledVector(across(random()*tau),3);
    const bend=origin.clone().lerp(stem,.57).addScaledVector(across(random()*tau),3);
    bases.push([bend,col,scale,center]);
    tube([origin,bend,stem],[5.6*scale,4.17*scale,3.69*scale],
         [col[0],col[1],col[2]],[0,.055,.155],6,true);

    const orientation=random()*tau;
    for(let b=0;b<3;b++) {
      const a=orientation+tau*b/3+vary(.27), outward=across(a);
      const top=origin.clone().lerp(center,.533+vary(.066)).addScaledVector(outward,breadth*(.46+vary(.108)));
      const elbow=stem.clone().lerp(top,.48).addScaledVector(outward,scale*2.34);
      elbow.y-=1.71*scale;
      const cyan=col[3].clone().multiplyScalar(1+vary(.113));
      const r=scale*(2.71+vary(.28));
      tube([stem,elbow,top],[r*1.23,r,r*.86],[col[2],col[2].clone().lerp(cyan,.64),cyan],[.155,.281,.429],5);

      // Unequal trichotomies give lobes to each little cushion. Smaller
      // side branches are lower, with wider forks than the leading shoot.
      const count=random()<.74?3:2;
      for(let k=0;k<count;k++) {
        const beta=a+.64+tau*k/count+vary(.39), side=across(beta);
        const knuckle=top.clone().addScaledVector(side,breadth*(.33+vary(.12))).addScaledVector(outward,breadth*.11);
        knuckle.y+=h*(.166+vary(.063));
        const joint=top.clone().lerp(knuckle,.52).addScaledVector(side,scale*1.93);
        joint.y-=scale*1.52;
        const w=scale*(2.04+vary(.29)), tint=col[4].clone().multiplyScalar(1+vary(.114));
        tube([top,joint,knuckle],[w*1.14,w*.86,w*.78],[cyan,cyan.clone().lerp(tint,.54),tint],[.429,.554,.713],5);

        // The ultimate fine branchlets curl in a common downwind direction.
        // A few end in ochre reproductive tips among the silvery forks.
        const fingers=random()<.22?3:2;
        for(let q=0;q<fingers;q++) {
          const angle=beta+(q-1)*2.5+vary(.51);
          const drift=across(angle);
          const arm=knuckle.clone().addScaledVector(drift,(4.45+vary(1.92))*scale);
          arm.y+=scale*(6.59+vary(2.41));
          const tip=arm.clone().addScaledVector(drift,scale*(1.8+vary(1.48)));
          tip.x+=scale*(3.41+vary(1.68));
          tip.y+=scale*(4.54+vary(2.77));
          tip.z+=scale*.83;
          const fruit=random()<.077;
          const c=col[5].clone().multiplyScalar(1+vary(.082));
          const girth=scale*(1.46+vary(.21));
          const flex=.883+.116*random();
          tube([knuckle,arm,tip],[girth*1.27,girth,girth*(fruit?.93:.53)],
            [tint,c,fruit?C(0x99542e):c],[.713,.819,flex],4,false,true);

          if(random()<.30) {
            const spur=arm.clone().addScaledVector(across(angle+2.73),scale*3.13);
            spur.y+=scale*(4.01+vary(1.47));
            tube([arm,spur],[scale*.93,scale*.48],[c,col[4]],[.819,flex],4,false,true);
          }
        }
      }
    }
  }
  // Short antlers knit together the lower inside of the cushion.
  for(const [p,col,s,center] of bases) {
    if(Math.hypot(center.x,center.z)<43.5)continue;
    const a=Math.atan2(center.z,center.x)+vary(.42), lateral=across(a);
    const joint=p.clone().addScaledVector(lateral,13*s);
    joint.y+=s*(6+vary(2));
    tube([p,joint],[s*3.1,s*2.12],[col[1],col[2]],[.055,.24],4);
    for(const k of [-1,1]){
      const q=joint.clone().addScaledVector(across(a+k*.78),8*s);
      q.y+=s*(6.4+vary(1.9));
      tube([joint,q],[s*2.32,s*1.46],[col[2],col[3]],[.24,.49],4);
      for(const j of [-1,1]) {
        const tip=q.clone().addScaledVector(across(a+k*.62+j*1.22),4*s);
        tip.y+=s*(5.5+vary(1.96));
        tube([q,tip],[s*1.54,s*.67],[col[3],col[4]],[.49,.776],4,false,true);
      }
    }
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setIndex(elements);
  for(const [k,array,size] of [['position',xyz,3],['color',rgb,3],['uv',uv,2],['windWeight',wind,1]])
    geometry.setAttribute(k,new THREE.Float32BufferAttribute(array,size));
  geometry.computeVertexNormals();
  const material=new THREE.MeshStandardMaterial({name:"Reindeer lichen • silver sage and straw",vertexColors:true,roughness:.92});
  const mesh=new THREE.Mesh(geometry,material);
  mesh.name="Forked reindeer lichen";
  root.add(mesh);
  return root;
}

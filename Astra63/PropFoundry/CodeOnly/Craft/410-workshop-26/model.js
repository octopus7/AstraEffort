import * as THREE from 'three';

export const view = [1.22, 1.16, .84];

// Upholsterer's tack claw. Fine cylindrical poll, curved split lifter and
// turned fruitwood handle. Dimensions of the profiles below are millimetres.
export function createProp() {
  const root=new THREE.Group();
  root.name='Tack lifter • upholstery claw hammer';
  const mat=(name,color,metalness,roughness,vertexColors=false)=>{
    const m=new THREE.MeshStandardMaterial({color,metalness,roughness,vertexColors});
    m.name=name;
    return m;
  };
  const forged=mat('Blued carbon steel with ground edges',0xffffff,.67,.4,true);
  const wood=mat('Wax polished cherry and ebony grip',0xffffff,.018,.45,true);
  const brass=mat('Rubbed yellow brass ferrule',0xffffff,.67,.36,true);
  const burnt=mat('Oil darkened joint',0x3d3129,.26,.58);
  const wedge=mat('Battered steel wedge',0x89959a,.62,.43);
  const endGrain=mat('End grain of the pinned tenon',0x995735,.04,.53);
  const gold=mat('Brass pin heads',0xd6a253,.66,.36);
  const plain=mat('Soft black steel',0x303e48,.44,.53);
  function add(g,m) {
    g.scale(.001,.001,.001);
    const mesh=new THREE.Mesh(g,m);
    root.add(mesh);
    return mesh;
  }
  function sectionSurface(points,shades,n,m) {
    const indices=[],last=points.length/3-n;
    for(let row=n;row<=last;row+=n) for(let i=0;i<n;i++) {
      const a=row+i,b=row+(i+1)%n;
      indices.push(a-n,b-n,a, b-n,b,a);
    }
    for(const row of [0,last]) {
      const center=points.length/3;
      for(let k=0;k<3;k++) {
        let sum=0,tone=0;
        for(let i=0;i<n;i++) {sum+=points[3*(row+i)+k];tone+=shades[3*(row+i)+k];}
        points.push(sum/n);
        shades.push(tone/n);
      }
      for(let i=0;i<n;i++) {
        const a=row+i,b=row+(i+1)%n;
        if(row)indices.push(center,a,b);
        else indices.push(center,b,a);
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(shades,3));
    g.setIndex(indices);
    g.computeVertexNormals();
    return add(g,m);
  }
  const y0=13,z0=-108;
  // Local tangent follows the bend of the claw. The tool has two distinct
  // bevelled tines and an open V throat to catch a tack beneath the head.
  function forge(rows,sign=0) {
    const points=[],shades=[],n=40;
    for(let j=0;j<rows.length;j++) {
      const [x,z,outer,inner,thickness,exponent,colour]=rows[j];
      const a=rows[Math.max(0,j-1)],b=rows[Math.min(rows.length-1,j+1)];
      const angle=Math.atan2(b[1]-a[1],b[0]-a[0]);
      const mid=sign*(outer+inner)*.5, span=sign?(outer-inner)*.5:outer;
      for(let i=0;i<n;i++) {
        const t=i*2*Math.PI/n, c=Math.cos(t),s=Math.sin(t);
        const power=k=>Math.sign(k)*Math.abs(k)**exponent;
        const y=mid+span*power(c), w=power(s)*thickness;
        points.push(x-w*Math.sin(angle),y0+y,z0+z+w*Math.cos(angle));
        const stains=Math.cos(17*t+.1*x)*Math.sin(.19*z-.35*x+3*t);
        const glint=Math.max(0,1-5*Math.abs(Math.abs(s)-.70));
        const tint=new THREE.Color(colour).lerp(new THREE.Color(0x865a41),Math.max(0,stains-.46)*.34);
        if(sign && sign*c<-.25) tint.lerp(new THREE.Color(0xc0c6c6),Math.abs(c)*.5);
        tint.multiplyScalar(1+.055*stains+.39*glint*(1-exponent));
        shades.push(tint.r,tint.g,tint.b);
      }
    }
    sectionSurface(points,shades,n,forged);
  }
  forge([
    [-61,0,4,0,4,1,0xb8c1c6],[-60.8,0,8.4,0,8.4,1,0xabb7bc],
    [-60.1,0,9.3,0,9.3,1,0xd2d5d2],[-59.3,0,9.6,0,9.6,1,0xaab6bb],
    [-56,0,9.6,0,9.6,1,0x93a0a8],[-54.4,0,9.3,0,9.3,1,0x83929c],
    [-53.2,0,8.7,0,8.7,1,0x667482],[-50,0,7.5,0,7.5,1,0x515e6a],
    [-45,0,6.7,0,6.7,1,0x455764],[-37,0,6.3,0,6.3,1,0x465969],
    [-30,0,6.5,0,6.5,1,0x566977],[-25,0,7,0,7,.98,0x576b7c],
    [-21,0,8,0,8,.86,0x465969],[-18,0,9.4,0,9,.69,0x4e6273],
    [-15,0,11.7,0,10.9,.52,0x647580],[-13,0,12.7,0,12.5,.42,0x81909c],
    [-11,0,13,0,13,.39,0x536676],[-6,0,13,0,13,.39,0x4a5f6f],
    [5,0,13,0,13,.39,0x506473],[10,.1,12.9,0,12.8,.40,0x526778],
    [13,.3,12,0,11.6,.45,0x576e7d],[16,.55,10.5,0,10,.56,0x546978],
    [20,1.25,9.7,0,8.5,.58,0x4c6172],[24,2.4,9.5,0,7.2,.53,0x4a5e70],
    [28,4.4,9.7,0,6.2,.51,0x526778],[31,6.5,10,0,5.6,.48,0x556b79],
    [34,9.2,10.4,0,5.05,.43,0x607783],[35,10.4,10.3,0,4.7,.45,0x687d8b]
  ]);
  for(const sign of [1,-1]) forge([
    [29,5,9.2,-.34,5.6,.52,0x506577],[31,6.5,9.85,-.18,5.4,.47,0x556b79],
    [34,9.2,10.45,.03,5.08,.44,0x607783],[37.2,12.65,11,.4,4.7,.43,0x647985],
    [40.8,17.4,11.4,.9,4.15,.43,0x697e8b],[44,22.9,11.9,1.45,3.7,.44,0x637888],
    [46.9,29.3,12.2,2.1,3.15,.44,0x6d8493],[49,35.7,12.3,2.95,2.7,.43,0x7d909d],
    [50.8,42,12.2,3.9,2.2,.45,0x8399a9],[52.1,48,12,5,1.76,.47,0xa2aeb4],
    [52.8,52.8,11.6,6.1,1.18,.51,0xbcc5c6],[53,54,11.1,6.7,.73,.57,0xe0e2da],
    [53,54.4,10.8,7,.37,.69,0xb4bec0]
  ],sign);
  // Polished cheeks and small flush handle retaining pin.
  function disc(x,y,z,r,h,material,axisZ=false) {
    const g=new THREE.CylinderGeometry(r,r,h,28);
    if(axisZ)g.rotateX(Math.PI/2);
    g.translate(x,y,z);
    return add(g,material);
  }
  disc(0,25.94,z0,3.45,.33,plain);
  disc(0,26.15,z0,2.92,.36,gold);
  disc(0,26.31,z0,1,.12,burnt);
  disc(0,y0,z0-13.1,8.7,.8,burnt,true);
  disc(0,y0,z0-13.7,8,1.4,endGrain,true);
  const key=new THREE.BoxGeometry(12.1,2,1.25);
  key.rotateZ(.16);
  key.translate(0,y0,z0-14.3);
  add(key,wedge);

  function turn(rows,material,grain=false) {
    const n=64,points=[],shades=[];
    for(let j=1;j<rows.length;j++){
      const a=rows[j-1], b=rows[j], count=Math.ceil((b[0]-a[0])/4.7);
      for(let k=j===1 ? 0:1;k<=count;k++) {
        const u=k/count;
        const z=a[0]+u*(b[0]-a[0]), rx=a[1]+u*(b[1]-a[1]), ry=a[2]+u*(b[2]-a[2]);
        const tint=new THREE.Color(a[3]).lerp(new THREE.Color(b[3]),u);
        for(let i=0;i<n;i++){
          const t=i*2*Math.PI/n;
          points.push(rx*Math.cos(t),y0+ry*Math.sin(t),z);
          const vein=t*13+1.75*Math.sin(t*3+z*.062)+.18*Math.cos(z*.21-2*t);
          const light=.145*Math.sin(vein)+.12*Math.sin(5*t+.038*z)-.18*Math.pow(.5+.5*Math.cos(2*vein),6);
          const color=tint.clone().multiplyScalar(1+light*(grain?1:.18));
          shades.push(color.r,color.g,color.b);
        }
      }
    }
    sectionSurface(points,shades,n,material);
  }
  const black=0x3c2b25, honey=0xc77a40;
  turn([
    [-105,8.4,8.4,0x6f3a20],[-94,8.65,8.65,0x894322],[-84,8.6,8.6,0x934322],
    [-78,8.54,8.54,0xb56232],[-72,8.1,8.1,0xb96834],[-61,7.7,7.7,0xc07138],
    [-45,7.3,7.3,0xc9793a],[-27,7.2,7.2,honey],[-14,7.5,7.5,0xb96832],
    [-4,8.4,8.4,0xae562b],[2,9.55,9.55,0x914120],[4,10.4,10.4,0x652714],
    [5,11.2,11.2,black],[6.4,11.6,11.6,0x4a352b],[8.6,11.6,11.6,black],
    [9.1,11.4,11.4,0x38231b],[9.7,11,11,black],[10,11.1,11.1,0x8b3f20],
    [11.7,11.7,11.6,0xac592e],[14,12,11.8,0x8d3f23],[19,12,11.8,0x80391f],
    [26,11.7,11.1,0x8b3e1d],[38,11.4,10.6,0x9b4826],[49,11.8,10.9,0x9f4d28],
    [61,12.7,11.6,0xa3522a],[75,13.6,12.5,0xa4562b],[86,14.1,12.9,0x994d28],
    [92,14.2,13,0x8c3d21],[99,14,12.8,0x86381c],[103,13.7,12.55,0x703317],
    [104,13.3,12.2,black],[105,13.7,12.5,black],[109,14.1,12.9,0x45302a],
    [111,14.2,13,0x382823],[112,13.9,12.8,black],[112.5,13.9,12.7,0xa2522b],
    [115,14.2,13,0xa35028],[118,13.7,12.7,0x8b421e],[120,12.7,11.6,0x713719],
    [121.5,11,10,0x643019],[122.4,8.1,7.4,0x653119],[123,3.7,3.4,0x764124]
  ],wood,true);
  turn([
    [-96,9.4,9.4,0x73522f],[-94.6,10.4,10.4,0xb17b3d],[-94,10.6,10.6,0xf2cf83],
    [-92.9,10.6,10.6,0xb68642],[-92.3,10.2,10.2,0x744722],[-91.6,10.15,10.15,0xc9974b],
    [-81,9.8,9.8,0xc1914c],[-80.4,9.55,9.55,0x694527],[-79.6,9.55,9.55,0x6a4424],
    [-79.1,9.9,9.9,0xe3b967],[-77.8,9.85,9.85,0xd7ac61],[-77,9.2,9.2,0x9f7137],
    [-76.8,8.4,8.4,0x865425]
  ],brass);
  for(const [z,rx,ry] of [[7.1,11.65,11.65],[107.6,14.03,12.86]]) {
    turn([[z-.92,rx-.24,ry-.24,0x976735],[z-.6,rx+.14,ry+.14,0xecbd73],
      [z+.5,rx+.14,ry+.14,0xd09d52],[z+.9,rx-.1,ry-.1,0xa26e30]],brass);
  }
  return root;
}

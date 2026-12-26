import * as THREE from 'three';

// 마을 종 끈과 추. Hang by the upper rope eye. The flat on the weighted end
// is at y=0, so it can also rest on a sill with the rope held taut.
export const view = [0.39,0.15,1];

export function createProp() {
  const group=new THREE.Group();
  group.name='마을 종 끈과 추';
  const {PI,sin,cos,pow,abs,max,min}=Math;
  const v=(x,y,z=0)=>new THREE.Vector3(x,y,z);
  const tint=(hex,scale=1)=>new THREE.Color(hex).multiplyScalar(scale);
  function stream(name,roughness,metalness) {
    const position=[],normal=[],color=[],uv=[];
    function add(geo,palette) {
      if(!geo.attributes.normal) geo.computeVertexNormals();
      const {position:p,normal:n,uv:t,color:c}=geo.attributes;
      const count=geo.index?geo.index.count:p.count;
      for(let k=0;k<count;k++) {
        const i=geo.index?geo.index.getX(k):k;
        const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
        const col=palette?palette(x,y,z,i):new THREE.Color().fromBufferAttribute(c,i);
        position.push(x,y,z);normal.push(n.getX(i),n.getY(i),n.getZ(i));
        color.push(col.r,col.g,col.b);
        if(t) uv.push(t.getX(i),t.getY(i));else uv.push(x+0.7*z,y+0.5*z);
      }
      geo.dispose();
    }
    function finish() {
      const g=new THREE.BufferGeometry();
      for(const [key,array,k] of [['position',position,3],['normal',normal,3],['color',color,3],['uv',uv,2]])
        g.setAttribute(key,new THREE.Float32BufferAttribute(array,k));
      const mat=new THREE.MeshStandardMaterial({vertexColors:true,metalness,roughness});
      mat.name=name;
      const mesh=new THREE.Mesh(g,mat);mesh.name=name;group.add(mesh);
    }
    return {add,finish};
  }
  const cord=stream('Three-strand hemp and waxed binding cord',0.93,0);
  const weight=stream('Cast bell bronze with burnished edges',0.47,0.64);
  const swivel=stream('Blackened steel suspension eye',0.55,0.57);
  function grid(rows,cols,evaluate,reverse=false) {
    const p=[],rgb=[],idx=[],uv=[];
    for(let i=0;i<=rows;i++) for(let j=0;j<cols;j++) {
      const [a,c]=evaluate(i,j,j/cols*PI*2);
      p.push(a.x,a.y,a.z);
      rgb.push(c.r,c.g,c.b);uv.push(j/cols,i/rows);
      if(i===rows) continue;
      const l=i*cols+j, r=i*cols+(j+1)%cols;
      if(reverse) idx.push(l,l+cols,r+cols,l,r+cols,r);
      else idx.push(l,r,r+cols,l,r+cols,l+cols);
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geo.setIndex(idx);
    return geo;
  }

  // Sweep a three-lobed section along one continuous line from tucked end
  // to tucked end. The lay of the strands follows travelled length through
  // the two bends, including the small eye around the iron bail.
  const route = [
    [-0.011,0.858,-0.001],[-0.023,0.887,-0.002],[-0.024,0.926,-0.002],
    [-0.051,0.986,-0.004],[-0.082,1.063,-0.007],[-0.079,1.113,-0.006],
    [-0.05,1.157,-0.003],[0,1.176,0],[0.05,1.159,0.005],
    [0.079,1.11,0.006],[0.08,1.06,0.006],[0.05,0.988,0.004],
    [0.024,0.926,0.002],[0.022,0.892,0.001],[0.004,0.85,0],
    [0.001,0.79,0],[0,0.692,-0.002],[-0.004,0.63,0],[-0.021,0.594,0],[-0.023,0.57,0],
    [-0.052,0.51,0],[-0.055,0.478,0],[-0.04,0.447,0],[0,0.43,0],
    [0.04,0.447,0],[0.055,0.478,0],[0.052,0.51,0],[0.023,0.57,0],
    [0.022,0.601,0],[0.012,0.624,0]
  ].map(([x,y,z])=>v(x,y,z));
  const curve=new THREE.CatmullRomCurve3(route);
  curve.arcLengthDivisions=360;
  const length=curve.getLength(),steps=Math.ceil(length/0.0077);
  const frames=curve.computeFrenetFrames(steps,false), stations=curve.getSpacedPoints(steps);
  const rope=grid(steps,24,(i,j,a)=>{
    const s=length*i/steps;
    const twist=2*PI*s/0.129+0.06*sin(13*s);
    const q=a+twist;
    const crest=pow(max(0,(1+cos(a*3))*0.5),0.38);
    const f=min(1,0.48+min(s,length-s)*11.4);
    const radius=(0.0198+crest*0.0069)*f*(1+0.018*sin(55*s+3*a)+0.012*cos(29*s+a));
    const p=stations[i].clone()
      .addScaledVector(frames.normals[i],cos(q)*radius)
      .addScaledVector(frames.binormals[i],sin(q)*radius);
    const base=[0xd49b50,0xc18846,0xe0ad67][Math.floor(j/8)];
    const c=tint(base,(0.35+0.74*crest)*(0.97+0.055*sin(s*33+a)+0.03*cos(40*s+16*a)));
    return [p,c];
  });
  cord.add(rope);

  // Whipped eyes. Rounded rectangular cross sections follow the two
  // parallel parts of the splice, then a narrow crossing secures each end.
  function wrap(y) {
    const around=(a,r)=>{
      const s=sin(a),c=cos(a);
      return [r*0.056*Math.sign(c)*pow(abs(c),0.67),r*0.0328*Math.sign(s)*pow(abs(s),0.67)];
    };
    const red=0xa33e2a;
    const heights=[-0.045,-0.041,-0.037,0.036,0.041,0.045];
    const radii=[0.91,0.985,1,1,0.985,0.91];
    cord.add(grid(5,24,(i,j,a)=>{
      const [x,z]=around(a,radii[i]);
      return [v(x,y+heights[i],z),tint(0x71241c,1+0.1*cos(a))];
    },true));
    // Waxed end faces cover the cut tails beneath the final turns.
    for(const sign of [-1,1]) {
      const vertices=[0,y+sign*0.044,0],index=[];
      for(let j=0;j<24;j++) {
        const [x,z]=around(j*PI/12,0.91);
        vertices.push(x,y+sign*0.045,z);
        const a=j+1,b=(j+1)%24+1;
        if(sign>0) index.push(0,b,a);else index.push(0,a,b);
      }
      const end=new THREE.BufferGeometry();
      end.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
      end.setIndex(index);
      cord.add(end,()=>tint(0x8f3724));
    }
    for(let i=0;i<9;i++) {
      const pts=[];
      for(let j=0;j<24;j++) {
        const a=j/24*2*PI;
        const [x,z]=around(a,i===0||i===8?0.94:1);
        pts.push(v(x,y+(i-4)*0.0097+0.0013*cos(a*2+i*0.4),z));
      }
      const closed=new THREE.CatmullRomCurve3(pts,true);
      const geom=new THREE.TubeGeometry(closed,28,0.0055,6,true);
      const col=i===1||i===7?0xeac685:i%2?red:0xc44b2b;
      cord.add(geom,(x,h,z)=>tint(col,0.97+0.1*cos(x*64+h*42)+0.06*sin(z*48)));
    }
    for(const front of [-1,1]) {
      const seam=new THREE.CatmullRomCurve3([
        v(-0.027,y-0.036,front*0.0305),v(-0.024,y-0.025,front*0.036),
        v(-0.016,y+0.022,front*0.0375),v(-0.011,y+0.036,front*0.032)]);
      cord.add(new THREE.TubeGeometry(seam,9,0.0047,6,false),()=>tint(0x953322));
    }
  }
  wrap(0.892);
  wrap(0.588);

  // A pear-shaped cast weight. The broad brass striking surface is polished
  // by contact. The shoulders and the recessed bands keep their green oxide.
  const bronze=0xa56a39, rim=0xf1b45d, bright=0xf3c273;
  const recess=0x564339, dark=0x44392f, oxide=0x436a60;
  function turn(dst,section,age=0.37) {
    const cols=40;
    dst.add(grid(section.length-1,cols,(i,j,a)=>{
      const [y,r,hex,flute=0]=section[i];
      const k=flute*pow((1+cos(10*a))*0.5,2);
      const p=v((r-k)*cos(a),y,(r-k)*sin(a));
      const patch=sin(a*3+14*y)+0.49*sin(a*7-42*y)+0.27*cos(a*12+95*y);
      const amount=THREE.MathUtils.smoothstep(patch+0.38*cos(73*y+a),0.52,1.78);
      const c=tint(hex).lerp(tint(oxide),amount*age);
      c.multiplyScalar(0.96+0.068*sin(4*a+33*y)+0.04*cos(21*a-57*y)-k*18);
      return [p,c];
    },true));
  }
  const cap=(dst,r,y,c,up)=>{
    const geo=new THREE.CircleGeometry(r,40);
    geo.rotateX(up?-PI/2:PI/2).translate(0,y,0);
    dst.add(geo,()=>tint(c));
  };
  // Short lower button with a softly hammered edge.
  cap(weight,0.047,0,bronze,false);
  turn(weight,[
    [0,0.047,bronze],[0.003,0.052,rim],[0.009,0.055,bright],
    [0.021,0.055,bronze],[0.028,0.048,recess],[0.037,0.046,dark],
    [0.041,0.052,bronze],[0.047,0.073,0xad7847],[0.055,0.093,0xb9783c],
    [0.069,0.113,0xc78948],[0.078,0.122,bronze],[0.082,0.123,recess],
    [0.086,0.122,dark],[0.089,0.127,bronze],[0.096,0.134,rim],
    [0.103,0.137,bright],[0.118,0.142,0xda944b],[0.14,0.143,0xd99852],
    [0.158,0.141,rim],[0.166,0.138,bright],[0.17,0.133,bronze],
    [0.172,0.127,dark],[0.177,0.126,recess],[0.182,0.129,rim],
    [0.186,0.127,bright],[0.191,0.123,bronze]
  ],0.31);
  turn(weight,[
    [0.191,0.123,bronze],[0.197,0.12,0x7b563b,0.001],[0.213,0.113,0x886141,0.004],
    [0.233,0.103,0x98693e,0.005],[0.253,0.088,0xa87645,0.005],
    [0.271,0.073,0x9e7040,0.003],[0.284,0.061,0x795437,0.001],
    [0.294,0.055,0x4e4436],[0.301,0.055,recess],[0.305,0.061,rim],
    [0.311,0.062,bright],[0.317,0.058,bronze]
  ],0.79);
  turn(swivel,[[0.317,0.058,0x372f26],[0.323,0.058,0x445158],
    [0.342,0.057,0x526069],[0.349,0.05,0x637176],[0.354,0.041,0x3c464c]]);
  cap(swivel,0.041,0.354,0x454b4b,true);
  // The bottom of the iron bail sits deep in the cast socket.
  const bail=new THREE.TorusGeometry(0.070,0.018,10,32).rotateY(PI/2).translate(0,0.403,0);
  swivel.add(bail,(x,y,z)=>tint(0x505c63).lerp(tint(0x99957b),max(0,(y-0.432)*12)));
  for(const sign of [-1,1]) {
    const boss=new THREE.CylinderGeometry(0.012,0.015,0.009,10);
    boss.rotateZ(PI/2).translate(sign*0.058,0.331,0);
    weight.add(boss,()=>tint(rim));
  }
  cord.finish();weight.finish();swivel.finish();
  return group;
}

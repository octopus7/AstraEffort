import * as THREE from 'three';

export const view = [0.29, 1.96, 1];

// 개구리밥 군락 • place the pivot on the water surface. Rootlets hang
// below it. All botanical dimensions below are millimetres, converted on output.
export function createProp() {
  const plant = new THREE.Group();
  plant.name = '개구리밥 군락';
  let state = 171073;
  const rnd = () => ((state = Math.imul(state, 1664525) + 1013904223 >>> 0) / 4294967296);
  const turn = Math.PI * 2;
  const {cos, sin} = Math;
  const rgb = (c, f=1) => new THREE.Color(c).multiplyScalar(f);
  function layer(name, roughness, metalness=0) {
    return {name, roughness, metalness, p:[], colors:[], uv:[], indices:[]};
  }
  const wax=layer('Duckweed • waxy green upper fronds',.41);
  const underside=layer('Duckweed • plum leaf backs',.64);
  const roots=layer('Duckweed • pale suspended rootlets',.72);
  const dew=layer('Condensed beads • reflected sky',.10,.29);
  function vert(m,x,y,z,col,u=0,v=0) {
    const i=m.p.length/3;
    m.p.push(.001*x,.001*y,.001*z);
    m.colors.push(col.r,col.g,col.b); m.uv.push(u,v);
    return i;
  }
  function tri(m,a,b,c) {m.indices.push(a,b,c);}
  function quad(m,a,b,c,d) {m.indices.push(a,b,c,a,c,d);}

  // A tiny biconvex drop nestled into the frond. A flat bottom lets the
  // leaf surround it even where the upper cuticle folds.
  function droplet(x,y,z,r) {
    let row;
    for (const [h,b,c] of [[-.14,.72,0x20785f],[.22,1,0x72c59e],[.74,.62,0xbcf7e4]]) {
      const ring=[];
      for(let i=0;i<7;i++) {
        const angle=i*turn/7;
        ring.push(vert(dew,x+b*r*sin(angle),y+r*h,z+b*r*cos(angle),rgb(c),i/7,h));
      }
      if(row) for (let i=0;i<7;i++) quad(dew,row[i],row[(i+1)%7],ring[(i+1)%7],ring[i]);
      row=ring;
    }
    const top=vert(dew,x,y+r*.89,z,rgb(0xf2fff8),.5,1);
    for(let i=0;i<7;i++)tri(dew,row[i],row[(i+1)%7],top);
  }

  // Every frond opens from a short, narrow basal pocket. The midrib
  // flattens towards the rounded tip; the edges lift slightly out of water.
  function frond(x,y,z,angle,length,warmth,young) {
    const size=length*.951;
    const dx=sin(angle), dz=cos(angle);
    const half=size*(.368+.086*rnd()), twist=(rnd()-.5)*.23, curl=.031+.11*rnd();
    const arch=.035+.04*rnd();
    const base=rgb(young?0x508329:0x116643).lerp(rgb(0xa6b227),warmth**1.8);
    const back=rgb(0x753b4e).lerp(rgb(0x988242),rnd()*.75);
    const bend=(rnd()-.5)*.16;
    function point(t,u,width) {
      const f=Math.sin(Math.PI*t);
      const across=u*width*half + f*bend*size;
      const along=size*t;
      const h=y + size*(arch*f+curl*t*t*t+.026*f*u*u+
        twist*f*u*.43-.018*f*(1-Math.abs(u))**7);
      return [x+dx*along+dz*across,h,z+dz*along-dx*across];
    }
    const start=vert(wax,x,y,z,rgb(base,.33),.5,0);
    const outline=[start], right=[];
    let row;
    const cross=[-1,-.49,-.065,.065,.49,1];
    const profiles=[[.085,.40],[.265,.784],[.512,1],[.75,.924],[.922,.58]];
    for (const [t,width] of profiles) {
      const ring=[];
      for (const u of cross) {
        const pos=point(t,u,width);
        const q=rgb(base,.48+.64*t+.17*(.5+u));
        if (Math.abs(u)>.95)q.lerp(rgb(0x92c848),.17+.18*warmth);
        if (Math.abs(u)<.1)q.lerp(rgb(0xc4de66),.29*(1.1-t));
        ring.push(vert(wax,...pos,q,.5+u*width*.5,t));
      }
      for (let i=0;i<cross.length-1;i++) {
        if(row)quad(wax,row[i],ring[i],ring[i+1],row[i+1]);
        else tri(wax,start,ring[i],ring[i+1]);
      }
      row=ring; outline.push(row[0]); right.push(row[row.length-1]);
    }
    const tip=vert(wax,...point(1,0,0),rgb(base,1.28).lerp(rgb(0xbae357),.23),.5,1);
    for(let i=0;i<cross.length-1;i++)tri(wax,row[i],tip,row[i+1]);
    outline.push(tip,...right.reverse());
    const center=vert(underside,x+dx*size*.48,y-size*.034,z+dz*size*.48,rgb(back,.67),.5,.5);
    const rim=outline.map(i=>vert(underside,wax.p[3*i]*1000,wax.p[3*i+1]*1000,
      wax.p[3*i+2]*1000,back,wax.uv[2*i],wax.uv[2*i+1]));
    for(let i=0;i<rim.length;i++)tri(underside,center,rim[(i+1)%rim.length],rim[i]);
    if(length>5.5 && rnd()<.225) {
      const side=rnd()<.5?-.35:.35;
      droplet(...point(.512,side,1),size*(.041+rnd()*.053));
      if(rnd()<.38)droplet(...point(.64,side*.55,.98),size*.033);
    }
  }
  function root(x,y,z,a,len) {
    const width=.087+rnd()*.075, sway=(rnd()-.5)*.14;
    let last;
    for (const t of [0,.28,.67,1]) {
      const f=t*(1.5-t), u=x+len*(.208*f*cos(a)+sway*t*t);
      const v=z+len*(.211*f*sin(a)+.039*sin(t*6)), w=width*(1-.90*t);
      const col=rgb(0x567f35).lerp(rgb(0xb2bd7c),t*.73);
      const ring=[];
      for(let i=0;i<3;i++){
        const phi=i*turn/3;
        ring.push(vert(roots,u+w*sin(phi),y-t*len,v+w*cos(phi),col,i/3,t));
      }
      if(last)for(let i=0;i<3;i++)quad(roots,last[i],ring[i],ring[(i+1)%3],last[(i+1)%3]);
      last=ring;
    }
  }

  // Loose colonies grow outward in twos and threes from the mother plants.
  // Clear channels between the rafts allow the underlying water to show.
  const rafts=[
    [-28,-20,.81],[-17,-20,.88],[-6,-24,.80],[8,-23,1],[19,-20,.68],[29,-16,.89],
    [-40,-10,.49],[-26,-9,1.06],[-13,-10,1],[0,-12,.89,.69],[13,-9,1],[25,-5,.72],[38,-7,.50],
    [-34,2,.76],[-22,4,1],[-9,1,.9],[4,0,.91],[17,2,1.09,.67],[29,5,.96],
    [-37,14,.63],[-25,15,.91,.84],[-13,15,1.08],[-1,11,.8],[12,14,.89],[26,18,.57],
    [-22,27,.50],[-8,25,.85],[5,25,.71],[32,25,.46],[41,13,.6],
    [1,-34,.41],[-44,21,.42],[13,31,.41],
    [6,-14,.39],[6,9,.40],[-14,7,.32],[-6,-5,.47]
  ];
  for (const [x,z,size,lift=0] of rafts) {
    const count=rnd()<.22?2:rnd()<.79?3:4, yaw=turn*rnd(), y=lift+.095+size*.19*rnd();
    const warmth=.06+.61*rnd();
    for(let i=0;i<count;i++){
      const a=yaw+turn*(i/count)+(rnd()-.5)*.28;
      const length=size*(i===0?9.4:6.5+rnd()*2.4)*(count===4 ? .9 : 1);
      frond(x,y+i*.05,z,a,length,Math.min(.97,warmth+rnd()*.29),i===count-1);
    }
    if(count===2||rnd()<.37)frond(x,y+.25,z,yaw-.99,size*3.3,.64,true);
    const n=size>.72?4:2;
    for(let i=0;i<n;i++)root(x,y,z,yaw+i*turn/n,size*(6+rnd()*9));
  }
  for(const m of [wax,underside,roots,dew]) {
    const shape=new THREE.BufferGeometry();
    shape.setAttribute('position',new THREE.Float32BufferAttribute(m.p,3));
    shape.setAttribute('color',new THREE.Float32BufferAttribute(m.colors,3));
    shape.setAttribute('uv',new THREE.Float32BufferAttribute(m.uv,2));
    shape.setIndex(m.indices);
    shape.computeVertexNormals();
    const finish=new THREE.MeshStandardMaterial({name:m.name,vertexColors:true,
      roughness:m.roughness,metalness:m.metalness,side:THREE.DoubleSide});
    const mesh=new THREE.Mesh(shape,finish);
    mesh.name=m.name; plant.add(mesh);
  }
  return plant;
}

import * as THREE from 'three';
import {V,C,joinery} from './joinery.js';

// 가축 비가림막 · open to +Z, ridge along X, corner posts at 4 x 2.5 m
// centres. The six stone shoes are at Y=0. No floor is needed under the pen.
export const view=[.64,.315,1];
const {sin,cos,PI}=Math,tau=2*PI;

export function createProp(){
  const {wood,iron,material,random,add,beam,rod,box,tube,finish}=joinery('Livestock shelter',501);
  const stone=material('Dressed sandstone footings',.96);
  const clay=material('Weathered barrel ridge and overlapping clay tiles',.84);
  const straw=material('Loose meadow hay',.93);
  const oak='#aa6034',brown='#814226',light='#c97d40',edge='#df9957',
    blue='#4c807a',ironDark='#3b4448',ironRim='#737675',bronze='#d18c4a';
  const boards=['#b77842','#ba7140','#a75d36','#c17f46','#aa6a40','#c5824e'];
  function peg(p,n,r=.027,color=bronze){
    const a=V(...p),d=V(...n);
    rod(a.clone().addScaledVector(d,-.009),a.clone().addScaledVector(d,.021),r,r*.76,color,iron,7);
  }
  function upright(x,z,h,w){
    // Slightly irregular plinth blocks isolate the timber ends from damp soil.
    beam([x-.17,.092,z],[x+.17,.092,z],.184,.336,'#a89982',stone,.036,null,p=>{
      p.x*=1-.52*p.y;
      p.z*=1-.68*p.y;
      p.x+=.008*sin(p.z*17+p.y*11);
    });
    box(x,.193,z,.263,.069,.263,'#c4af8c',stone,.019);
    beam([x,.207,z],[x,h,z],w,w,oak,wood,.022,null,p=>{
      p.z*=1-.041*p.x; p.y*=1-.051*p.x;
    });
    for(const [y,height] of [[.275,.094],[h-.175,.069]]){
      box(x,y,z,w+.035,height,w+.035,ironDark,iron,.011);
      for(const s of [-1,1]){
        peg([x,y,z+s*(w*.5+.018)],[0,0,s],.018);
        peg([x+s*(w*.5+.018),y,z],[s,0,0],.018);
      }
    }
  }
  for(const x of [-2,2])for(const z of [-1.25,1.25])upright(x,z,2.232,.202);
  upright(0,-1.25,2.227,.179);
  upright(-.433,1.25,1.174,.167);
  box(-.433,1.165,1.25,.192,.082,.191,light,wood,.017);

  // Back windbreak, open eave vent and broad side kick rails.
  for(let j=0;j<7;j++){
    const y=.353+j*.212;
    box(0,y,-1.354,4.14,.208,.081,boards[j%6],wood,.012);
    for(const x of [-2,0,2])peg([x,y,-1.397],[0,0,-1],.017,ironRim);
  }
  box(0,1.777,-1.346,4.248,.121,.129,blue,wood,.014);
  for(const s of [-1,1]){
    beam([.061*s,.32,-1.442],[1.963*s,1.704,-1.442],.117,.103,brown,wood,.012);
    for(const [y,x] of [[.373,.139],[1.631,1.854]])peg([s*x,y,-1.494],[0,0,-1],.023);
    for(let j=0;j<3;j++){
      const y=.431+j*.391;
      beam([s*2.116,y,-1.364],[s*2.116,y,1.353],j===2?.205:.175,.094,
        j===2?blue:boards[2*j],wood,.014);
      for(const z of [-1.253,1.246])peg([s*2.167,y,z],[s,0,0],.026);
    }
    beam([s*2.038,.387,-1.159],[s*2.038,1.202,1.175],.111,.089,brown,wood,.013);
    for(const f of [-1,1]){
      // Corner braces slot into the posts and header.
      beam([s*2,1.535,f*1.25],[s*1.297,2.213,f*1.25],.152,.147,light,wood,.018);
      beam([s*2,1.635,f*1.25],[s*2,2.182,f*.668],.132,.137,oak,wood,.014);
      peg([s*1.898,1.64,f*1.324],[0,0,f],.025,ironRim);
      peg([s*1.467,2.049,f*1.324],[0,0,f],.024,ironRim);
    }
    box(0,2.236,s*1.25,4.623,.222,.229,brown,wood,.021);
    for(const x of [-2,2]){
      box(x,2.236,s*1.25,.124,.235,.259,ironDark,iron,.012);
      peg([x,2.24,s*1.383],[0,0,s],.034);
    }
    beam([s*2,2.194,-1.334],[s*2,2.194,1.33],.184,.192,oak,wood,.017);
    // King post and twin truss struts under each open gable.
    beam([s*2,2.234,0],[s*2,3.013,0],.142,.147,light,wood,.014);
    for(const f of [-1,1]){
      beam([s*2,2.262,.072*f],[s*2,2.692,.715*f],.113,.117,oak,wood,.012);
    }
    peg([2.106*s,2.211,0],[s,0,0],.04);
    peg([2.081*s,2.861,0],[s,0,0],.026);
  }
  box(0,2.991,0,4.717,.176,.17,brown,wood,.015);
  const rise=.525;
  for(const s of [-1,1]){
    for(const x of [-2.301,-2,-1,0,1,2,2.301]){
      beam([x,3.092,0],[x,3.092-rise*1.736,1.736*s],.154,.128,
        Math.abs(x)>2?light:brown,wood,.016);
    }
    beam([-2.357,3.17-rise*.862,.862*s],[2.357,3.17-rise*.862,.862*s],
      .059,1.946,'#75422c',wood,.012,[0,1,rise*s]);
    box(0,2.257,1.693*s,4.838,.153,.124,oak,wood,.018);
    for(const x of [-2.298,-2,-1,0,1,2,2.298])peg([x,2.246,s*1.76],[0,0,s],.021,ironRim);
  }

  function triangles(mat,verts,indices,colors){
    const g=new THREE.BufferGeometry().setFromPoints(verts);
    g.setIndex(indices);
    const h=g.toNonIndexed();
    h.computeVertexNormals();
    const uvs=[];
    for(const i of indices)uvs.push(verts[i].x,verts[i].z);
    h.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
    add(h,mat,'white',(c,i)=>c.copy(colors[indices[i]]));
  }
  // Each shingle has a rounded shoulder, a slight crown and a chipped nose.
  // The edge tiles are cut to a half-bond on alternating rows.
  const terra=['#ad5336','#b95d40','#9f4d39','#a14933','#bd6845','#ae573e','#b25b3b'];
  function tile(s,x0,x1,row){
    const base=C(terra[Math.floor(random()*terra.length)]);
    const front=(row+1)*.351+.038+.043*(random()-.5);
    const rear=row*.351-.015;
    const span=x1-x0-.003, center=(x1+x0)*.5;
    const yaw=random()*.021-.011, chip=.035*random();
    const verts=[],indices=[],colors=[];
    const outline=[[-.50,0],[-.50,.043],[-.435,.061],[0,.076],[.435,.061],[.50,.047],[.50,0],[0,.006]];
    for(let j=0;j<3;j++)for(let i=0;i<8;i++){
      const [u,h]=outline[i];
      const f=[0,.96,1][j];
      const x=center+span*u*(j===2?.945:1)+f*yaw;
      const z=rear+(front-rear)*f-chip*Math.abs(u)*f;
      const y=3.208-rise*z+.066*f+h-(j===2?.009:0)+u*yaw;
      verts.push(V(x,y,s*z));
      colors.push(base.clone().multiplyScalar([.51,1.04,1.21][j]*(i===0||i>=6?.64:1)));
      const k=j*8+i, l=j*8+(i+1)%8;
      if(j<2)indices.push(k,k+8,l,l,k+8,l+8);
    }
    for(let i=1;i<7;i++)indices.push(0,i,i+1,16,i+17,i+16);
    if(s<0)indices.reverse();
    triangles(clay,verts,indices,colors);
  }
  for(const s of [-1,1])for(let j=0;j<5;j++){
    const step=4.834/16, shift=j%2?.5:0;
    for(let i=0;i<16+shift;i++){
      const x0=-2.417+step*(i-shift);
      tile(s,Math.max(-2.417,x0),Math.min(2.417,x0+step),j);
    }
  }
  for(let j=0;j<15;j++){
    const x0=(j-7.5)*.324;
    const verts=[],indices=[],colors=[];
    const k=C(terra[j%7]);
    for(let i=0;i<=8;i++){
      const a=PI*i/8;
      for(let p=0;p<3;p++){
        const r=[.142,.151,.147][p];
        verts.push(V(x0+[0,.31,.33][p],3.235+r*sin(a),r*cos(a)));
        colors.push(k.clone().multiplyScalar([.83,1.09,1.24][p]));
        const b=i*3+p;
        if(p<2&&i<8)indices.push(b,b+1,b+3,b+1,b+4,b+3);
      }
    }
    for(let i=1;i<8;i++)indices.push(0,i*3,(i+1)*3,2,(i+1)*3+2,i*3+2);
    triangles(clay,verts,indices,colors);
  }

  // V-section feed rack on the left leaves a wide unobstructed entrance.
  box(-1.217,.406,1.15,1.646,.103,.552,brown,wood,.012);
  box(-1.217,.537,1.399,1.736,.217,.092,blue,wood,.016);
  box(-1.215,.978,1.527,1.766,.102,.103,light,wood,.015);
  for(let j=0;j<3;j++)
    box(-1.217,.553+j*.171,.898-j*.041,1.659,.173,.07,boards[j],wood,.011);
  for(const x of [-2.002,-.437]){
    beam([x,.491,1.09],[x,.491,1.427],.15,.101,brown,wood,.013);
    beam([x,.854,.819],[x,.854,1.529],.207,.122,oak,wood,.014);
    for(const y of [.527,.977]){
      box(x,y,y<.6?1.399:1.527,.092,y<.6?.222:.117,y<.6?.113:.128,ironDark,iron,.012);
      peg([x,y,y<.6?1.46:1.594],[0,0,1],.022);
    }
  }
  for(let j=0;j<8;j++){
    const x=-1.887+.188*j;
    beam([x,.593,1.391],[x,.985,1.519],.061,.059,edge,wood,.009);
  }
  box(-1.225,.679,1.146,1.495,.357,.533,'#ae712d',straw,.04);
  const hayColors=['#ac7129','#c98c39','#d2a74b','#b07b33','#c09845'];
  for(let i=0;i<9;i++){
    const x=-1.866+.16*i;
    const g=new THREE.IcosahedronGeometry(1,0);
    g.rotateZ(random()*1.3);g.rotateY(random()*3);
    g.scale(.257,.164+.105*random(),.266);
    g.translate(x,.857+.082*random(),1.158+.034*sin(2*i));
    add(g,straw,hayColors[i%5]);
    for(let j=0;j<10;j++){
      const a=random()*tau,len=.163+random()*.204;
      const start=V(x,.936+.055*random(),1.153+.143*sin(a));
      const elbow=start.clone().add(V(len*cos(a)*.4,.091+random()*.123,len*sin(a)*.35));
      const tip=elbow.clone().add(V(len*cos(a)*.36,-.134*random(),len*sin(a)*.38));
      const width=V(.014*sin(a),.005,-.014*cos(a));
      const verts=[start.clone().sub(width),start.clone().add(width),
        elbow.clone().sub(width),elbow.clone().add(width),tip];
      const tint=C(hayColors[Math.floor(random()*5)]);
      triangles(straw,verts,[0,1,2,2,1,3,2,3,4],[tint,tint,tint.clone().multiplyScalar(1.35),tint,tint]);
    }
  }
  // Swivel ring on the free entrance post.
  rod([2,1.29,1.334],[2,1.29,1.41],.047,.039,ironDark,iron,10);
  const ring=Array.from({length:18},(_,i)=>[2+.073*cos(tau*i/18),1.213+.078*sin(tau*i/18),1.414]);
  tube(ring,.013,ironRim,iron,8,18,true);
  return finish();
}

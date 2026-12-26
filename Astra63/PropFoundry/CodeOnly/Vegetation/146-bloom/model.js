import * as THREE from 'three';

// 파란 수레국화 · one rooted plant, origin at the crown, Y up.
export const view = [0.31,0.44,1];

const v=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const X=v(1), Y=v(0,1), Z=v(0,0,1), tau=Math.PI*2;
const sum=(p,a,t,b=X,u=0,c=Y,w=0)=>p.clone().addScaledVector(a,t).addScaledVector(b,u).addScaledVector(c,w);
const color=n=>new THREE.Color(n);
const between=(a,b,t)=>color(a).lerp(color(b),t);

// Indexed, double-sided ribbons keep the split lips of the florets inexpensive.
class Surface {
  constructor() { this.p=[]; this.c=[]; this.uv=[]; this.indices=[]; }
  row(points,shades,t,first=false) {
    const span=points.length;
    for(let i=0;i<span;i++) {
      const a=this.p.length/3;
      this.p.push(...points[i].toArray());
      this.c.push(...shades[i].toArray());
      this.uv.push(i/(span-1),t);
      if(!first && i>0)this.indices.push(a-span-1,a-span,a,a-span-1,a,a-1);
    }
  }
  finish(parent,name,roughness) {
    const geometry=new THREE.BufferGeometry();
    for(const [key,data,n] of [['position',this.p,3],['color',this.c,3],['uv',this.uv,2]])
      geometry.setAttribute(key,new THREE.Float32BufferAttribute(data,n));
    geometry.setIndex(this.indices);
    geometry.computeVertexNormals();
    const mat=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness});
    mat.name=name;
    const mesh=new THREE.Mesh(geometry,mat);
    mesh.name=name;
    parent.add(mesh);
  }
}

function frame(up){
  const a=up.clone().cross(Math.abs(up.z)>.93?Y:Z).normalize();
  return [a,a.clone().cross(up)];
}

function polar(a,b,t) {
  return a.clone().multiplyScalar(Math.cos(t)).addScaledVector(b,Math.sin(t));
}

function stem(sheet,path,radius,tone,n=6) {
  const [a,b]=frame(path.at(-1).clone().sub(path[0]).normalize());
  for(let k=0;k<path.length;k++){
    const P=[],C=[];
    for(let j=0;j<=n;j++) {
      const t=-tau*j/n;
      const point=sum(path[k],polar(a,b,t),radius[k]);
      if(path[k].y===0)point.y=0;
      P.push(point);
      C.push(color(tone[k]).multiplyScalar(.9+.1*Math.sin(2*t)));
    }
    sheet.row(P,C,k/(path.length-1),k===0);
  }
}

export function createProp(){
  const root=new THREE.Group();
  root.name='파란 수레국화';
  const herb=new Surface(),silk=new Surface(),heart=new Surface();
  let seed=1463;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);

  function leaf(p,angle,length,width,lift,curl) {
    const f=polar(X,Z,angle), r=polar(Z,X,-angle);
    const tilt=(rand()-.5)*1.4, bow=(rand()-.5)*.42;
    const start=between(0x295343,0x365f3c,rand());
    const end=between(0x7ba952,0x9dbb65,rand());
    const heights=[0,.18,.46,.73,.9,1], breadth=[.12,.69,1,.8,.44,.016];
    for(let i=0;i<heights.length;i++){
      const t=heights[i],w=width*breadth[i];
      const h=lift*t+curl*Math.sin(Math.PI*t);
      const mid=sum(p,f,length*t,Y,h*length,r,bow*length*t*t);
      const cols=[],points=[];
      for(let j=-1;j<=1;j++){
        points.push(sum(mid,r,j*w,Y,w*(tilt*j*t+.42*Math.abs(j)),f,-w*j*bow*t));
        const base=start.clone().lerp(end,.13+.81*t);
        cols.push(base.multiplyScalar(j<0?.54:j>0?.92:1.32));
      }
      herb.row(points,cols,t,i===0);
    }
  }

  function shoot(pts,base,tip,leaves) {
    const curve=new THREE.CatmullRomCurve3(pts.map(a=>v(...a)));
    const spine=curve.getPoints(9);
    stem(herb,spine,spine.map((_,i)=>base+(tip-base)*i/9),
      [0x325039,0x43633c,0x598044,0x6a9546,0x7ea456,0x88ad58,0x7ca65b,0x89bc64,0x7ba560,0x49794c]);
    for(const [t,a,l,w,h,c] of leaves)leaf(curve.getPoint(t),a,l,w,h,c);
    return spine.at(-1);
  }

  // Overlapping green involucre scales ending in the dark comb of the cornflower.
  function bracts(origin,up,a,b,R,bud) {
    const rows=bud?3:2;
    const shaft=[-.46,-.32,-.15,.025].map(y=>sum(origin,up,R*y));
    stem(herb,shaft,[.064,.221,.256,.166].map(k=>k*R),
      [0x66894a,0x568347,0x416449,0x373e52],9);
    for(let layer=0;layer<rows;layer++){
      for(let i=0;i<8;i++) {
        const angle=(i+.46*layer)*tau/8;
        const f=polar(a,b,angle), t=polar(a,b,angle+Math.PI/2);
        const shade=between(0x82aa5b,0xadc168,rand());
        for(const [j,r,h,w,paint] of [
          [0,.10,-.436,.05,color(0x426f43)],[1,.25,-.271,.105,shade],
          [2,.286,-.19,.058,color(0x586747)],[3,.28,-.124,.005,color(0x533441)]]) {
          const mid=sum(origin,up,R*(h+layer*.126),f,R*(r-.018*layer));
          herb.row([sum(mid,t,-w*R),sum(mid,f,.036*R),sum(mid,t,w*R)],
            [paint.clone().multiplyScalar(.79),paint,paint],j/3,j===0);
        }
      }
    }
  }

  function flower(tip,normal,R,count,bud=false) {
    const up=v(...normal).normalize();
    const [a,b]=frame(up);
    const origin=sum(tip,up,.44*R);
    bracts(origin,up,a,b,R,bud);
    const offset=rand()*tau;
    for(let i=0;i<count;i++) {
      const angle=offset+tau*(i+.16*rand())/count;
      const f=polar(a,b,angle), t=polar(a,b,angle+Math.PI/2);
      const pitch=.015+rand()*.335;
      const length=.838+.21*rand();
      const shear=rand()*.23-.12;
      const shade=between(0x2a54ed,0x0579fe,rand());
      const tipShade=between(0x368cff,0x82afff,rand());
      const bands=[
        [.102,-.01,.066,color(0x292576)],
        [.45,.068,.094,shade.clone().multiplyScalar(.48)],
        [.744,.115,.187,shade],
        [1,.202,.221,tipShade]
      ];
      for(let k=0;k<4;k++){
        const [m,h,w,col]=bands[k];
        const P=[],C=[];
        for(let j=0;j<=6;j++) {
          const u=j/3-1, tooth=j%2;
          const l=m*length+(k<3?0:(tooth?.018:-.193)-.094*u*u);
          const depth=h+pitch*l+.083*m*u*u+shear*m*u+.042*tooth*m;
          const width=u*w*12/count+.073*l*l;
          P.push(sum(origin,up,R*(bud?depth*.64+l*.36:depth),
            f,R*(bud?l*.145+.047:l),t,width*R*(bud?.56:1)));
          C.push(col.clone().multiplyScalar(tooth?1.11:.7));
        }
        silk.row(P,C,k/3,k===0);
      }
    }
    if(bud)return;
    stem(heart,[.018,.114,.18].map(x=>sum(origin,up,x*R)),[.17*R,.29*R,.012*R],
      [0x24145a,0x382175,0x7239a7],10);
    // The disk has a dark purple rim and paler, powder-tipped florets within.
    for(let i=0;i<29;i++){
      const theta=i*2.399963+offset;
      const d=.331*Math.sqrt((i+.25)/29);
      const f=polar(a,b,theta), t=polar(a,b,theta+Math.PI/2);
      const length=.232+.085*rand()+.135*d;
      const shade=i>14?0x27236d:0x7849af;
      const top=i>14?0x7650c9:0xd1a3ed;
      const w=i>14?.067:.058;
      for(const [j,l,radius,width,c] of [[0,.025,.61,.48,0x2e2076],[1,length*.72,1.08,1,shade],
        [2,length,1.23,.27,top]]) {
        const mid=sum(origin,up,l*R,f,d*radius*R);
        const q=w*width*R;
        const co=color(c);
        heart.row([sum(mid,t,-q),sum(mid,f,.65*q,up,q*.54),sum(mid,t,q)],
          [co,co.clone().multiplyScalar(.63),co],j*.5,j===0);
      }
    }
  }

  const main=shoot([[0,0,0],[-.013,.124,.008],[.018,.257,-.019],[.01,.352,-.013],[.024,.402,.004]],
    .004,.00255,[[.17,3.15,.096,.013,.74,.19],[.38,.31,.072,.011,.59,.18],
      [.51,2.25,.078,.008,.77,.19],[.64,5.72,.071,.008,.64,.17],[.82,3.1,.051,.0068,.41,.14]]);
  const left=shoot([[-.011,.128,.007],[-.041,.182,.009],[-.082,.25,.032],[-.095,.302,.048]],
    .00275,.0021,[[.19,2.04,.059,.009,.84,.24],[.45,3.36,.077,.0095,.58,.19],
      [.72,.68,.046,.006,.88,.21]]);
  const right=shoot([[.004,0,-.004],[.023,.095,-.018],[.069,.167,.01],[.099,.23,.018],[.123,.26,.027]],
    .00335,.0021,[[.18,5.83,.094,.012,.62,.37],[.38,1.79,.067,.011,.92,.13],
      [.6,.53,.076,.008,.49,.23],[.76,3.38,.035,.0055,1.49,.13]]);
  const highBud=shoot([[.018,.258,-.018],[.065,.302,-.044],[.084,.351,-.052]],
    .00225,.00175,[[.52,5.98,.043,.006,.85,.14]]);
  const lowBud=shoot([[-.009,.094,.006],[-.059,.148,.016],[-.109,.195,-.019]],
    .0024,.00185,[[.55,2.71,.05,.006,.72,.16]]);
  for(let i=0;i<8;i++)leaf(v(0,.007,0),i*tau/8,.068+.046*rand(),.009+.006*rand(),.18+.44*rand(),.15+.19*rand());
  flower(main,[.27,.78,.68],.058,12);
  flower(left,[-.37,.78,.62],.048,11);
  flower(right,[.77,.83,.15],.044,11);
  flower(highBud,[.29,1,-.08],.033,8,true);
  flower(lowBud,[-.53,.94,-.26],.03,8,true);
  herb.finish(root,'Silver green folded leaves, stems and bracts',.84);
  silk.finish(root,'Cornflower blue trumpet rays',.72);
  heart.finish(root,'Violet florets with lilac pollen',.86);
  return root;
}

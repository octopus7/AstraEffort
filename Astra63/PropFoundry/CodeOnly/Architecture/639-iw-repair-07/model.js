import * as THREE from 'three';

// 4 m square mill floor. The walking plane is y=0, the street rim is at
// z=+2 m and joists span along Z. All four cut faces meet the 1 m grid.
export const view=[.46,1.27,1];

export function createProp(){
  const group=new THREE.Group();
  group.name='Broken mill floor with exposed joists';
  const v=(x,y,z)=>new THREE.Vector3(x,y,z);
  const tint=hex=>new THREE.Color(hex);
  const {cos,sin,PI}=Math;
  let seed=63925;
  const roll=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const rand=(a,b)=>a+(b-a)*roll();
  const choose=a=>a[Math.floor(roll()*a.length)];
  const parts=[];
  function layer(name,wood=false,metalness=0,roughness=.83){
    const b={name,wood,metalness,roughness,p:[],uv:[],c:[]};
    parts.push(b);
    return b;
  }
  const oak=layer('Scrubbed honey oak boards',true);
  const joist=layer('Heartwood joists with walnut stain',true);
  const split=layer('Fresh torn end grain',true);
  const checking=layer('Dark timber checks');
  const strap=layer('Gunmetal iron straps',false,.64,.55);
  const nail=layer('Forged nail heads',false,.72,.47);
  const rust=layer('Rust stained nail holes',false,.18);
  function vert(p,c,u=p.x,t=p.z){return {p,c,uv:[u,t]};}
  function tri(b,a,d,e){
    const n=d.p.clone().sub(a.p).cross(e.p.clone().sub(a.p));
    if(n.lengthSq()<1e-17)return;
    // Planar end-grain UVs on the sawn cross sections and beam caps.
    const end=Math.abs((d.uv[0]-a.uv[0])*(e.uv[1]-a.uv[1])-(d.uv[1]-a.uv[1])*(e.uv[0]-a.uv[0]))<1e-10;
    const x=Math.abs(n.x),y=Math.abs(n.y),z=Math.abs(n.z);
    for(const s of [a,d,e]){
      b.p.push(...s.p.toArray());
      b.c.push(...s.c.toArray());
      if(end)b.uv.push((x>Math.max(y,z)?s.p.z:s.p.x)/2.46,(y>=Math.max(x,z)?s.p.z:s.p.y)/.73);
      else b.uv.push(...s.uv);
    }
  }
  function quad(b,a,d,e,f){
    tri(b,a,d,e);tri(b,a,e,f);
  }
  function band(b,a,d){
    for(let j=0;j<a.length;j++){
      const k=(j+1)%a.length;
      quad(b,a[j],a[k],d[k],d[j]);
    }
  }
  function cap(b,list){
    for(let k=2;k<list.length;k++)tri(b,list[0],list[k-1],list[k]);
  }

  // Chamfer the four long arrises of a squared structural timber.
  function beam(a,d,width,height,shade,b=joist,bevel=.009){
    const axis=d.clone().sub(a),length=axis.length();
    axis.normalize();
    const up=v(0,1,0),side=axis.clone().cross(up);
    const h=height/2,w=width/2,r=bevel;
    const offset=roll(),shift=roll();
    const path=[[-h+r,-w],[h-r,-w],[h,-w+r],[h,w-r],[h-r,w],[-h+r,w],[-h,w-r],[-h,-w+r]];
    const ring=(s,q)=>path.map(([y,z])=>{
      const p=s.clone().addScaledVector(up,y).addScaledVector(side,z);
      const c=tint(shade).multiplyScalar(1+y*.82);
      return vert(p,c,offset+q/2.46,shift+(y+z)/.73);
    });
    const lo=ring(a,0),hi=ring(d,length);
    band(b,lo,hi);
    cap(b,lo.slice().reverse());cap(b,hi);
  }
  function stud(center,axis,radius,height,b,shade,sides=8){
    const u=(Math.abs(axis.y)>.91?v(1,0,0):v(0,1,0)).cross(axis).normalize();
    const w=axis.clone().cross(u);
    const ring=(k,h,shadeFactor)=>Array.from({length:sides},(_,i)=>{
      const angle=2*PI*i/sides;
      const x=cos(angle),y=sin(angle);
      const p=center.clone().addScaledVector(axis,h).addScaledVector(u,radius*k*x).addScaledVector(w,radius*k*y);
      return vert(p,tint(shade).multiplyScalar(shadeFactor),.5+.5*k*x,.5+.5*k*y);
    });
    const lo=ring(1,0,.64),hi=ring(.81,height,1.06);
    band(b,lo,hi);cap(b,hi);
  }
  const up=v(0,1,0);
  const positions=[-1.924,-1.29,-.645,0,.645,1.29,1.924];
  for(const x of positions){
    beam(v(x,-.209,-1.854),v(x,-.209,1.854),.151,.31,choose([0x775039,0x805139,0x66402e,0x895937]));
  }
  for(const side of [-1,1]){
    const z=side*1.924;
    beam(v(-2,-.209,z),v(2,-.209,z),.14,.31,0x76503a);
    for(const x of positions){
      const n=v(0,0,side);
      beam(v(x-.065,-.208,side*1.992),v(x+.065,-.208,side*1.992),.008,.229,
        0x38413f,strap,.0027);
      for(const y of [-.147,-.266]){
        stud(v(x,y,1.996*side),n,.032,.001,strap,0x98724a,8);
        stud(v(x,y,1.997*side),n,.021,.003,nail,0x68716e,6);
      }
    }
  }
  // Staggered noggins between the surviving joists, with black iron ties.
  for(let i=0;i<positions.length-1;i++){
    const a=positions[i]+.0755,d=positions[i+1]-.0755,z=[.3,-.57,-.67,.63,.535,-.26][i];
    beam(v(a,-.228,z),v(d,-.228,z),.1,.234,0x694531);
    for(const x of [a+.024,d-.024]){
      const b=x>a+.04?d:a;
      beam(v(b-.063,-.103,z),v(b+.063,-.103,z),.072,.016,0x414846,strap,.004);
      stud(v(x,-.095,z),up,.012,.005,nail,0x91928b,6);
    }
  }

  function fastener(x,z,old){
    const a=v(x,old?-.054:.0001,z);
    stud(a,up,old?.015:.021,.00034,rust,old?0x291e18:0x56351f,7);
    if(!old||roll()<.49){
      const shift=old?rand(.017,.047):.001;
      if(old)stud(a,up,.0058,shift,nail,0x584c36,5);
      stud(a.clone().addScaledVector(up,shift),up,.0125,.0034,nail,choose([0x6a6656,0x52514a,0x45433d]),6);
    }
  }

  // Cross-grain fractures are sampled along each torn end, with a darker
  // groove behind the exposed fibres and a pale slope from wear at the lip.
  const palette=[0xae7141,0xc18750,0xb97945,0xa5673f,0xa86a3c,0xc78b4d,0xb98855];
  function board(z,left,right,leftBroken,rightBroken,cell,tilt=0){
    const broken=leftBroken||rightBroken;
    const steps=broken?14:4;
    const c=tint(choose(palette));
    const phase=roll(),phaseZ=roll();
    const jag=(sign)=>Array.from({length:steps+1},(_,i)=>{
      const s=(i%2===0?.76:.23)*rand(.064,.328);
      return sign*(s-.098+.04*sin(i*1.17));
    });
    const L=leftBroken?jag(-1):null,R=rightBroken?jag(1):null;
    const rows=[];
    const thickness=.054;
    function drop(x){return -tilt*(x-left);}
    for(let i=0;i<=steps;i++){
      const edge=i===0||i===steps;
      const w=z+(edge?(i===0?-1:1)*(cell*.5-.003):((i-1)/(steps-2)-.5)*(cell-.019));
      const xa=left+(L?L[i]:0),xb=right+(R?R[i]:0);
      const shade=c.clone().multiplyScalar(edge?.54:1);
      const chip=(a,b)=>Math.min(.025,(b-a)*.16);
      const along=(x,y,col)=>vert(v(x,y+drop(x),w),col,x/2.46+phase,w/.73+phaseZ);
      const side=edge?.0055:0;
      const top=(x,y,col)=>along(x,-side-y,col);
      const bottom=(x,sign,ripped)=>{
        if(!ripped)return x;
        return x+sign*rand(.003,.078);
      };
      const a=bottom(xa,1,L),b=bottom(xb,-1,R);
      const ripped=tint(0xe2ae6b).multiplyScalar(rand(.78,1.13));
      const sub=c.clone().multiplyScalar(.56);
      rows.push([
        along(a,-thickness,sub),
        top(xa,leftBroken?rand(.005,.034):.005,L?ripped:shade),
        top(xa+(L?chip(xa,xb):.005),0,L?shade.clone().lerp(ripped,.32):shade),
        top(xb-(R?chip(xa,xb):.005),0,R?shade.clone().lerp(ripped,.32):shade),
        top(xb,rightBroken?rand(.005,.034):.005,R?ripped:shade),
        along(b,-thickness,sub)
      ]);
    }
    for(let i=0;i<steps;i++){
      const a=rows[i],b=rows[i+1];
      for(let j=0;j<6;j++){
        const k=(j+1)%6;
        const isSplit=(j<=1&&L)||(j>=3&&j<5&&R);
        quad(isSplit?split:oak,a[j],b[j],b[k],a[k]);
      }
    }
    cap(oak,rows[0]);cap(oak,rows[steps].slice().reverse());
    if(!tilt)for(const x of positions){
      if(x<left+(leftBroken?.128:0)||x>right-(rightBroken?.128:0))continue;
      const joint=Math.abs(x-left)<.09? .035: Math.abs(right-x)<.09?-.035:0;
      for(const dz of [-.043,.043])fastener(x+joint+rand(-.01,.01),z+dz+rand(-.007,.007),false);
    }
    for(const [hasBreak,sign,end] of [[L,1,left],[R,-1,right]]){
      if(!hasBreak)continue;
      for(let i=0;i<4;i++){
        const s=2+2*i;
        const x=end+hasBreak[s]+sign*.022;
        const w=rows[s][2].p.z;
        const len=sign*Math.min(rand(.08,.33),.48*(right-left));
        const cv=(a,b,cc=0x4f2c17)=>vert(v(a,drop(a)+.00076,b),tint(cc));
        const rootA=cv(x,w-.004*sign),rootB=cv(x,w+.004*sign);
        tri(checking,rootA,rootB,cv(x+len,w+.004*sign));
        // Thin broken splints still attached under the fracture.
        if(i%2===0){
          const origin=cv(x+sign*.02,w),endPt=cv(x-sign*rand(.04,.128),w+.007);
          origin.p.y-=.022;endPt.p.y+=rand(.015,.058);
          const other=vert(origin.p.clone().add(v(0,0,.018)),tint(0xb87740));
          origin.c=tint(0xd69855);endPt.c=tint(0xf0c383);
          const foot=vert(origin.p.clone().add(v(0,-.016,.005)),tint(0x8d562d));
          tri(split,origin,other,endPt);tri(split,foot,endPt,other);tri(split,foot,origin,endPt);
        }
      }
    }
  }
  const holes={
    3:[-.13,.48],4:[-.55,.9],5:[-.47,1.21],6:[-.95,1.46],
    7:[-1.19,1.28],8:[-1.32,1.07],9:[-1.17,1.49],10:[-1.54,1.39],
    11:[-1.04,1.19],12:[-.91,1.31],13:[-1.12,.92],
    14:[-.54,.67],15:[-.71,.53],16:[-.33,.31]
  };
  const cell=.2;
  for(let i=0;i<20;i++){
    const z=-1.9+i*cell;
    if(holes[i]){
      const [a,d]=holes[i];
      if(i===9){
        // The cracked section is caught by the last joist at its hinge.
        board(z,-2,-.57,false,false,cell);
        board(z,-.572,-.275,false,true,cell,.68);
      }else board(z,-2,a,false,true,cell);
      board(z,d,2,true,false,cell);
      for(const x of positions)if(x>(i===9?-.57:a)+.17&&x<d-.17&&roll()<.76)
        fastener(x+rand(-.03,.03),z+rand(-.055,.055),true);
    }else if([1,2,17,19].includes(i)){
      const x=positions[[1,2,17,19].indexOf(i)+1];
      board(z,-2,x-.002,false,false,cell);
      board(z,x+.002,2,false,false,cell);
    }else board(z,-2,2,false,false,cell);
  }

  function grainTexture(){
    const canvas=document.createElement('canvas');
    canvas.width=1024;canvas.height=512;
    const ctx=canvas.getContext('2d'),img=ctx.createImageData(1024,512);
    const eyes=[[.172,.16,.055],[.59,.33,.04],[.871,.73,.062],[.36,.845,.036]];
    const tau=2*PI;
    for(let j=0;j<512;j++)for(let i=0;i<1024;i++){
      const x=i/1024,z=j/512;
      let y=z+.0068*sin(2*tau*x+sin(7*tau*z))+.0031*cos(tau*x+z*12*tau);
      let knot=0;
      for(const [u,w,r] of eyes){
        const a=(x-u)*2.22,b=z-w;
        const d=Math.sqrt(a*a+b*b)/r;
        if(d<2.7){
          y+=b*.83*Math.exp(-d*d*.72);
          knot+=Math.exp(-d*d*2.7)*79+9*sin(d*20)*Math.exp(-d);
        }
      }
      const l=224+7*cos(y*tau*13)+9*sin(y*tau*34+sin(x*tau*2))
        -26*Math.pow(.5+.5*cos(y*tau*62+sin(y*tau*37)),6)
        +rand(-7,7)+9*cos(6*tau*y+cos(tau*x))-knot;
      const o=4*(i+j*1024);
      img.data[o]=l+5;img.data[o+1]=l;img.data[o+2]=l-3;img.data[o+3]=255;
    }
    ctx.putImageData(img,0,0);
    for(let i=0;i<1800;i++){
      const x=roll()*1024,y=roll()*512,w=roll()**2*224;
      ctx.strokeStyle=roll()<.43?'rgba(51,27,10,.18)':'rgba(255,248,223,.24)';
      ctx.lineWidth=rand(.5,1.7);
      ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+w*.4,y+rand(-6,6),x+w,y+rand(-3,3));ctx.stroke();
    }
    const map=new THREE.CanvasTexture(canvas);
    map.wrapS=map.wrapT=THREE.RepeatWrapping;
    map.name='Open grain oak with checks and knots';
    map.colorSpace=THREE.SRGBColorSpace;
    return map;
  }
  const map=typeof document==='undefined'?null:grainTexture();
  for(const b of parts){
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    geo.computeVertexNormals();
    const material=new THREE.MeshStandardMaterial({name:b.name,vertexColors:true,map:b.wood?map:null,
      roughness:b.roughness,metalness:b.metalness});
    const mesh=new THREE.Mesh(geo,material);
    mesh.name=b.name;
    group.add(mesh);
  }
  return group;
}

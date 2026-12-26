import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// 전투 후 화살더미. Full arrows are about 80 cm from point to nock.
// The axes are almost horizontal, with the lowest contact on the Y = 0 plane.
export const view=[.802,1.581,1];
const pi=Math.PI,TAU=2*pi;
const blend=(a,b,k)=>a.map((x,i)=>x+(b[i]-x)*k);
const shade=(hex,f)=>new THREE.Color(hex).multiplyScalar(f);

function grain(random){
  const c=document.createElement('canvas');c.width=512;c.height=128;
  const g=c.getContext('2d');
  g.fillStyle='#f7e9d7';g.fillRect(0,0,512,128);
  for(let i=0;i<390;i++){
    const x=random()*612-100,y=128*random(),w=random()*135+5;
    g.lineWidth=.5+random()*2;
    g.strokeStyle=i%4?'rgba(94,59,32,.135)':'rgba(255,247,214,.76)';
    g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+w*.42,y+random()*7-4,x+w,y+random()*4-2);g.stroke();
  }
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;
  return t;
}

// Sample the actual blade and quill silhouettes. Each new arrow settles onto the
// surface below it, balancing the highest contacts on either side of its center.
function supportSurface(){
  const res=480,N=624,mid=N/2,top=new Float32Array(N*N),high=new Float32Array(N*N);
  high.fill(-10);
  return function settle(parts,cx,cz,yaw,roll){
    const touch=[],cos=Math.cos(yaw),sin=Math.sin(yaw);
    const bins=new Float32Array(498);bins.fill(-10);
    const along=(x,z)=>(x-cx)*cos-(z-cz)*sin;
    function mark(x,value){
      const j=Math.round(x*res)+249;
      if(j>=0&&j<bins.length && bins[j]<value)bins[j]=value;
    }
    for(const [g] of parts){
      g.rotateX(roll);g.rotateY(yaw);g.translate(cx,0,cz);
      const p=g.attributes.position.array;
      for(let j=0;j<p.length;j+=3)mark(along(p[j],p[j+2]),-p[j+1]);
      for(let i=0;i<p.length;i+=9){
        const x=p[i]*res+mid,z=p[i+2]*res+mid;
        const u=p[i+3]*res+mid,v=p[i+5]*res+mid;
        const a=p[i+6]*res+mid,b=p[i+8]*res+mid;
        const det=(u-x)*(b-z)-(a-x)*(v-z);
        if(Math.abs(det)<1e-7)continue;
        const x0=Math.max(0,Math.ceil(Math.min(x,u,a))),x1=Math.min(N-1,Math.max(x,u,a));
        const z0=Math.max(0,Math.ceil(Math.min(z,v,b))),z1=Math.min(N-1,Math.max(z,v,b));
        for(let j=z0;j<=z1;j++)for(let k=x0;k<=x1;k++){
          const l=((k-x)*(b-z)-(j-z)*(a-x))/det,r=((j-z)*(u-x)-(k-x)*(v-z))/det;
          if(l<0||r<0||l+r>1)continue;
          const idx=j*N+k,h=p[i+1]+l*(p[i+4]-p[i+1])+r*(p[i+7]-p[i+1]);
          if(high[idx]===-10)touch.push(idx);
          high[idx]=Math.max(high[idx],h);
          if(top[idx]>0)mark(along((k-mid)/res,(j-mid)/res),top[idx]-h+.00035);
        }
      }
    }
    let lo=-.275,hi=.275,m=0,h=0;
    for(let n=0;n<19;n++){
      m=(hi+lo)/2;
      let left=-10,right=-10;
      for(let i=0;i<bins.length;i++){
        const r=bins[i]-m*(i-249)/res;
        if(i<249)left=Math.max(left,r);else right=Math.max(right,r);
      }
      h=Math.max(left,right);
      if(left>right)hi=m;else lo=m;
    }
    const mat=new THREE.Matrix4().set(1,0,0,0,m*cos,1,-m*sin,h-m*(cx*cos-cz*sin),0,0,1,0,0,0,0,1);
    for(const [g] of parts)g.applyMatrix4(mat);
    for(const i of touch){
      const x=(i%N-mid)/res,z=(Math.floor(i/N)-mid)/res;
      top[i]=Math.max(top[i],high[i]+h+m*along(x,z));high[i]=-10;
    }
  };
}

// A local buffer for convex facets, with a per-corner tint and cylindrical UVs.
class Surface{
  p=[];c=[];uv=[];
  tri(a,b,d,A,B=A,D=A,coords=null){
    this.p.push(...a,...b,...d);
    for(const c of [A,B,D])this.c.push(c.r,c.g,c.b);
    if(coords)this.uv.push(...coords);
    else this.uv.push(a[0],a[1]*10,b[0],b[1]*10,d[0],d[1]*10);
  }
  quad(a,b,c,d,A,B=A,C=A,D=A){
    this.tri(a,b,d,A,B,D);this.tri(b,c,d,B,C,D);
  }
  lathe(rings,n=9,twist=0){
    const point=([x,r],i)=>[x,Math.cos(i*TAU/n+twist)*r,Math.sin(i*TAU/n+twist)*r];
    for(let j=1;j<rings.length;j++){
      const a=rings[j-1],b=rings[j],A=a[2],B=b[2];
      for(let i=0;i<n;i++){
        const q=point(a,i),w=point(a,i+1),e=point(b,i+1),r=point(b,i);
        const s=a[0]*1.7,t=b[0]*1.7,v=i/n,h=(i+1)/n;
        if(a[1]>0)this.tri(q,w,e,A,A,B,[s,v,s,h,t,h]);
        if(b[1]>0)this.tri(q,e,r,A,B,B,[s,v,t,h,t,v]);
      }
    }
  }
  make(){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(this.uv,2));
    g.computeVertexNormals();return g;
  }
}

export function createProp(){
  const root=new THREE.Group(),settle=supportSurface();
  const ash=[],iron=[],thread=[],vane=[];
  let state=4843;
  const rnd=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  const choose=a=>a[Math.floor(rnd()*a.length)];
  const bronze=shade('#c48b4b',1),bright=shade('#eac77e',1),dark=shade('#432e28',1);
  const silver=shade('#b2ced7',1),steel=shade('#566373',1),shadow=shade('#394150',1);
  const neck=shade('#534744',1),wear=shade('#934c31',1);

  function arrow(x,z,angle,roll,blue=false,breakAt=0,tailOnly=false){
    const wood=new Surface(),point=new Surface(),silk=new Surface(),feather=new Surface();
    const length=.786+rnd()*.051,R=.00725+rnd()*.00089;
    const start=tailOnly?breakAt:0,end=breakAt&&!tailOnly?breakAt:length;
    const body=choose(blue?['#a47b55','#915a40','#89523c']:['#cb8950','#caa067','#c28354','#a66637']);
    const c=shade(body,1),d=shade(body,.66);
    const band=shade(blue?'#213d47':'#822d2b',1);
    const fresh=shade('#efbf7b',1);
    const shaftStart=tailOnly?start:.076;
    const shaftEnd=end===length?length-.014:end;
    wood.lathe([[shaftStart,R,d],[shaftStart+.024,R,c],[shaftEnd-.041,R*.98,c],[shaftEnd,R*.96,d]],10);
    if(breakAt){
      // Exposed ragged fibers graduate from old bark into pale broken heartwood.
      const dir=tailOnly?-1:1,t=breakAt;
      for(let i=0;i<10;i++){
        const a=TAU*i/10,b=TAU*(i+1)/10;
        const v=(r,a,u)=>[t+dir*u,r*Math.cos(a),r*Math.sin(a)];
        const A=v(R*.97,a,0),B=v(R*.97,b,0),tip=v(R*.88,(a+b)/2,.004+rnd()**2*.031);
        const core=v(0,0,-.003);
        wood.tri(A,B,tip,d,d,fresh);wood.tri(core,A,tip,fresh,d,fresh);wood.tri(B,core,tip,d,fresh,fresh);
      }
    }
    function wraps(t,w){
      const r=R+.00125;
      silk.lathe([[t,R,dark],[t+.002,r,dark],[t+w-.002,r,band],[t+w,R,dark]],9);
      for(const a of [t+.002,t+w-.006]){
        silk.lathe([[a,r,bronze],[a+.001,r+.0009,bright],[a+.0038,r,bronze]],9);
      }
    }
    if(!tailOnly){
      if(blue){
        point.lathe([[0,0,silver],[.058,.017,steel],[.063,.017,silver],[.079,.009,shadow]],6,pi/6);
      }else{
        // Forged broadhead with a center ridge, twin sharpened edges and two barbs.
        const W=.028+rnd()*.005,A=.083+rnd()*.012;
        for(const side of [-1,1]){
          const perimeter=[[0,0,0],[.032,0,side*W*.42],[.055,0,side*W*.73],
            [.059,0,side*W*(rnd()<.35?.71:.79)],[A,0,side*W],[.073,0,side*.012],[.088,0,side*.008]];
          for(const top of [-1,1]){
            const ridge=[.064,.0094*top,0];
            const bevel=perimeter.map((p,i)=>i===0?p:blend(p,ridge,.18));
            for(let j=1;j<perimeter.length;j++){
              const a=perimeter[j-1],b=perimeter[j],f=bevel[j-1],g=bevel[j];
              if(j===1)point.tri(a,b,g,silver,silver,steel);
              else point.quad(a,b,g,f,silver,silver,steel,steel);
              point.tri(f,g,ridge,j===4&&rnd()<.26?wear:steel,steel,side>0?shadow:silver);
            }
            point.tri(bevel.at(-1),ridge,[.088,0,0],steel,shadow,steel);
          }
        }
      }
      point.lathe([[.064,.006,shadow],[.081,.0093,steel],[.104,.0107,neck],[.106,R,steel]],9);
      point.lathe([[.091,.0102,neck],[.093,.0112,bronze],[.098,.0112,bright],[.1,.0106,bronze]],10);
      wraps(.107,.017);
    }
    if(end===length){
      const front=length-.221,back=length-.048;
      wraps(front-.016,.019);wraps(back-.002,.024);
      const fletch=blue?'#146a7d':choose(['#b0322e','#b83926','#a5282f']);
      const white=blue?'#d5ae6d':'#d6c3a2';
      for(const t of [front-.043,front-.035]){
        silk.lathe([[t,R*.978,dark],[t+.0005,R+.00024,band],
          [t+.0028,R+.00024,band],[t+.0035,R*.981,dark]],10);
      }
      for(let i=0;i<3;i++){
        const main=i===2?white:fletch,bar=i===2?fletch:white;
        const theta=i*TAU/3;
        const outline=[[0,.001],[.11,.006],[.19,.011],[.29,.017],[.34,.020],[.352,.012],
          [.365,.021],[.473,.025],[.587,.028],[.639,.029],[.716,.029],[.771,.029],
          [.786,.021],[.802,.029],[.878,.03],[.93,.03],[1,.028]];
        const hurt=rnd()<.36;
        const at=(t,h,radial)=>{
          const a=theta+t*.14+(h-.014)*1.86,r=R-.0006+h;
          return [front+t*(back-front)+radial,Math.cos(a)*r,Math.sin(a)*r];
        };
        const rim=outline.map(([t,h],k)=>{
          if(hurt&&k===12)h*=.31;
          if(hurt&&k>14)h*=.66;
          return at(t,h,.012*h/.03);
        });
        const edge=outline.map(([t])=>at(t,0,0));
        for(let k=1;k<outline.length;k++){
          const dye=k===10||k===11?bar:main;
          const light=shade(dye,1+rnd()*.22),base=shade(dye,.50+rnd()*.17);
          feather.quad(edge[k-1],edge[k],rim[k],rim[k-1],base,base,light,light);
          if((k===3||k===7||k===9||k===14)&&k<outline.length-1){
            const A=blend(edge[k],rim[k],.16),B=blend(edge[k],rim[k],.99);
            const C=blend(rim[k],rim[k+1],.225);
            for(const p of [A,B,C]){p[1]+=.00026*Math.sin(theta);p[2]-=.00026*Math.cos(theta)}
            feather.tri(A,B,C,shade(dye,1.7));
          }
        }
      }
      // Dark horn nock with a visible string groove.
      const n=length-.026;
      silk.lathe([[n,R,dark],[n+.006,.008,band],[n+.014,.0077,dark],[n+.014,0,dark]],10);
      for(const s of [-1,1]){
        for(let i=0;i<5;i++){
          const a=i*pi/5,b=(i+1)*pi/5;
          const v=(u,t)=>[n+.014+u,.0069*Math.cos(t),s*(.00155+.0057*Math.sin(t))];
          const A=v(0,a),B=v(0,b),D=v(.011,a),E=v(.011,b);
          silk.quad(A,B,E,D,dark,dark,band,band);
          silk.tri(D,E,[length-.001,0,.00155*s],bronze);
        }
        silk.quad([n+.014,.0069,.00155*s],[n+.014,-.0069,.00155*s],
          [length-.001,-.0069,.00155*s],[length-.001,.0069,.00155*s],dark);
      }
    }
    const parts=[];
    for(const [src,dst] of [[wood,ash],[point,iron],[silk,thread],[feather,vane]]){
      if(!src.p.length)continue;
      const g=src.make().translate(-(start+end)*.5,0,0);
      parts.push([g,dst]);
    }
    settle(parts,x,z,angle,roll);
    for(const [g,dst] of parts)dst.push(g);
  }

  arrow(-.206,-.189,-.245,.05,false,.272);
  arrow(.26,.183,-.274,.10,true,.463,true);
  arrow(-.006,-.135,-.047,.18);
  arrow(.064,-.069,pi-.101,1.06,true);
  arrow(-.094,.004,.057,-.11);
  arrow(.118,.071,pi+.085,.124);
  arrow(.018,.148,.058,.172);
  arrow(.152,-.177,-.138,-.11,false,.468,true);
  arrow(-.105,-.016,.445,.17,true);
  arrow(.113,-.021,pi+.515,-.14);
  arrow(.026,-.012,-.422,.015);
  arrow(-.089,-.064,pi-.21,.13,true);
  arrow(-.027,.033,.239,-.292);
  arrow(-.202,.065,.785,.194,false,.333);
  arrow(.057,.177,-.255,.22,false,.184);
  arrow(.091,-.036,pi-.067,-.148,false,.511,true);

  function finish(src,name,metalness,roughness,map=null){
    const geo=mergeGeometries(src),mat=new THREE.MeshStandardMaterial({
      color:0xffffff,metalness,roughness,vertexColors:true,map,side:THREE.DoubleSide
    });
    mat.name=name;root.add(new THREE.Mesh(geo,mat));
  }
  finish(ash,'Oiled ash shafts and broken fibers',.03,.73,grain(rnd));
  finish(iron,'Sharpened tempered iron and brass sockets',.68,.39);
  finish(thread,'Horn nocks and waxed linen bindings',.08,.62);
  finish(vane,'Split goose feather vanes',.04,.72);
  const box=new THREE.Box3().setFromObject(root,true),center=box.getCenter(new THREE.Vector3());
  for(const child of root.children)child.geometry.translate(-center.x,-box.min.y,-center.z);
  return root;
}

import * as THREE from 'three';

export const view=[1.08,.61,1.27];

// Six bolts of mill cloth. The warp runs round each roll, the weft along its length.
export function createProp(){
  const root=new THREE.Group(), tau=Math.PI*2, r=.147;
  let seed=104;
  const noise=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const mat=(name,color,extra={})=>new THREE.MeshStandardMaterial({name,color,roughness:.9,...extra});
  function fabricMap(width,height,paint){
    if(typeof document==='undefined') return null;
    const c=document.createElement('canvas'); c.width=width;c.height=height;
    const ctx=c.getContext('2d'); paint(ctx,width,height);
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
    return t;
  }
  const shades=['#355772','#75917c','#ac4938','#d9b77c','#436483','#177165'];
  const wool=fabricMap(1536,1536,(g,W,H)=>{
    for(let i=0;i<6;i++){
      g.save();g.translate(i%2*768,Math.floor(i/2)*512);
      const rect=(x,y,w,h,c,a=1)=>{g.globalAlpha=a;g.fillStyle=c;g.fillRect(x,y,w,h)};
      rect(0,0,768,512,shades[i]);
      if(i===5){
        // A two-colour check with a fine brass overcheck.
        for(let k=0;k<6;k++){
          const x=k*128;
          rect(x+18,0,45,512,'#0c2839',.55);
          rect(x+67,0,6,512,'#172534',.65);
          rect(x+8,0,5,512,'#122639',.7);
          rect(x+37,0,7,512,'#ceae78',.8);
          rect(x+99,0,3,512,'#ebd7a6',.9);
          rect(x+105,0,2,512,'#efc197',.72);
        }
        for(let y=0;y<512;y+=128){
          rect(0,y+16,768,45,'#132639',.55);
          rect(0,y+6,768,5,'#132333',.7);
          rect(0,y+65,768,6,'#132333',.7);
          rect(0,y+35,768,7,'#d9a46b',.8);
          rect(0,y+97,768,3,'#ffe0ac',.85);
          rect(0,y+103,768,2,'#ffe0ac',.72);
        }
      }else if(i===3||i===0){
        for(let x=32;x<768;x+=64){
          rect(x-4,0,8,512,i?'#96432f':'#18293b',.66);
          rect(x+8,0,2,512,i?'#9b4c2c':'#f4c891',.76);
          rect(x-9,0,2,512,i?'#9b4c2c':'#f4c891',.76);
        }
      }else if(i===2){
        for(let y=0;y<512;y+=64){
          rect(0,y+20,768,14,'#7a3028',.42);
          rect(0,y+22,768,2,'#ffbb76',.6);
          rect(0,y+31,768,2,'#ffbb76',.6);
        }
      }
      for(const x of [0,768]){
        let d=x?-1:1;
        rect(x,0,d*20,512,'#182833',.4);
        rect(x+d*3,0,d*11,512,'#f2d9ac',.93);
        rect(x+d*7,0,d*2,512,i===2?'#74281e':'#33535b');
        rect(x+d*24,0,d*3,512,'#f6d39e',.96);
        rect(x+d*31,0,d*1,512,'#e3be81',.84);
      }
      g.restore();
    }
    const im=g.getImageData(0,0,W,H),a=im.data;
    for(let y=0,j=0;y<H;y++) for(let x=0;x<W;x++,j+=4){
      const d=(noise()-.5)*20+((x+y)%5<2?6:-6)+(x%3===1?-3:1)+(y%3===1?3:-1);
      for(let q=0;q<3;q++)a[j+q]+=d;
    }
    g.putImageData(im,0,0);
  });
  const cut=fabricMap(512,512,(g,W,H)=>{
    const im=g.createImageData(W,H),a=im.data;
    for(let y=0,j=0;y<H;y++)for(let x=0;x<W;x++,j+=4){
      const t=Math.atan2(y-256,x-256),d=Math.hypot(x-256,y-256)/256;
      const p=d*10.2+t/tau+.039*Math.sin(7*t+d*13)+.031*Math.sin(11*t-d*3)+.024*Math.cos(2*t+41*d);
      const f=p-Math.floor(p);
      const c=221-87*Math.exp(-Math.pow(f/.082,2))-59*Math.exp(-Math.pow((1-f)/.04,2))
        +33*Math.sin(4.5*f)+9*Math.cos(7*t+d*72)+20*(noise()-.5)+5*Math.sin(22*p);
      a[j]=a[j+1]=a[j+2]=c*(.75+.25*Math.min(1,Math.max(0,(d-.2)*4)));a[j+3]=255;
    }
    g.putImageData(im,0,0);
  });
  const cloth=mat('Wool twill and woven selvedge',0xffffff,{map:wool,vertexColors:true,side:THREE.DoubleSide});
  const ends=mat('Soft cut edge of wound cloth',0xffffff,{vertexColors:true,map:cut,side:THREE.DoubleSide});
  const tube=mat('Rolled kraft paper core',0xd1965d,{vertexColors:true,side:THREE.DoubleSide});
  const tape=mat('Unbleached cotton binding',0xffffff,{vertexColors:true,side:THREE.DoubleSide});
  function grid(parent,m,n,h,fn){
    const pts=[],uv=[],rgb=[],idx=[];
    for(let j=0;j<=h;j++)for(let i=0;i<=n;i++){
      const [x,y,z,s,t,c]=fn(i/n,j/h,i,j);
      pts.push(x,y,z);uv.push(s,t);rgb.push(c.r,c.g,c.b);
      const k=i+j*(n+1);
      if(i<n&&j<h)idx.push(k,k+1,k+n+2,k,k+n+2,k+n+1);
    }
    const geo=new THREE.BufferGeometry();
    for(const [name,arr,count] of [['position',pts,3],['uv',uv,2],['color',rgb,3]])geo.setAttribute(name,new THREE.Float32BufferAttribute(arr,count));
    geo.setIndex(idx);geo.computeVertexNormals();
    parent.add(new THREE.Mesh(geo,m));
  }
  const grey=x=>new THREE.Color().setScalar(x);
  const pos=[
    [-.287,.145,-.027,1.246,.008],[0,.145,.044,1.205,.009],[.287,.145,.001,1.326,-.008],
    [-.142,.39,-.028,1.244,.014],[.142,.39,.054,1.21,.002],[.005,.636,.005,1.29,.002]
  ];
  pos.forEach(([x,y,z,L,yaw],i)=>{
    const b=new THREE.Group();root.add(b); b.position.set(x,y,z);b.rotation.y=yaw;
    const selvedge=new THREE.Color(shades[i]).lerp(new THREE.Color('#efd19b'),i===5?.035:.07);
    const uv=(u,v)=>[(i%2+.002+.996*u)/2,1-(Math.floor(i/2)+.002+.996*v)/3];
    const radius=(u,a)=>r-.002+ .0018*Math.sin(3*a+i+2*u)+.0014*Math.cos(5*a+i)+.0016*Math.sin(3*u+i)
      -(i===5?0:.0042*Math.exp(-Math.pow((Math.abs(u-.5)-.28)/.029,2)));
    const endZ=(a,d)=>d*(L/2+.002*Math.cos(5*a+2*i)+.0016*Math.sin(2*a-i));
    function point(u,a,extra=0){
      const R=radius(u,a)+extra,yy=R*Math.cos(a);
      return [R*Math.sin(a),i<3?Math.max(yy,-.145):yy,endZ(a,1)*(2*u-1)];
    }
    const base=wool?new THREE.Color('white'):new THREE.Color(shades[i]);
    grid(b,cloth,18,36,(u,v)=>{
      const a=tau*v+Math.PI;
      return [...point(u,a),...uv(u,v),base.clone().multiplyScalar(.91+.06*Math.sin(u*15+i+3*a)+.018*Math.sin(13*a))];
    });
    for(const sign of [-1,1]){
      const radial=[.029,.033,.049,.077,.105,.128,.138,.143,.145];
      grid(b,ends,36,radial.length-1,(u,v,k,j)=>{
        const a=tau*u+Math.PI,R=radial[j]+(radius((sign+1)/2,a)-.145)*v;
        const s=R*Math.sin(a),t=R*Math.cos(a);
        const d=endZ(a,sign)+sign*([-.003,.001,.002,.003,.004,.004,.003,.002,0][j]+.001*Math.sin(3*a+10*v)*Math.sin(Math.PI*v));
        return [s,i<3?Math.max(t,-.145):t,d,.5+s/.31,.5+t/.31,selvedge.clone().multiplyScalar([.5,.81,.94,1,1,.96,.84,.99,.7][j])];
      });
      // Paper lips protrude by a few millimetres, with deep shadow inside.
      const lip=[[.031,-.016,.56],[.031,.005,.85],[.0295,.008,1.03],[.023,.008,1.02],[.021,.006,.28],[.021,-.014,.06],[.021,-.09,.027],[.021,-L/2,.02]];
      grid(b,tube,24,lip.length-1,(u,v,k,j)=>{
        const [R,off,val]=lip[j],a=tau*u;
        return [R*Math.sin(a),R*Math.cos(a),sign*(L/2+off),u,v,grey(val)];
      });
    }
    if(i!==5)for(const center of [.22,.78]){
      const colors=['#7c4829','#d1a165','#edd0a0','#a55a3a','#f6dfad','#f3d9a7','#a45c36','#d8ac72','#8c5f38'];
      const edge=[-.016,-.015,-.011,-.009,-.007,.007,.009,.014,.016];
      grid(b,tape,8,32,(u,v,j)=>{
        const a=tau*v+Math.PI;
        const P=point(center+(edge[j]+.005*Math.cos(a+2*i+center))/L,a,j===0||j===8?.0018:.0045);
        return [...P,u,v,new THREE.Color(colors[j]).multiplyScalar(.76)];
      });
    }
    if(i===5){
      // The last yard has been pulled loose over the shoulder of the stack.
      const path=[
        [-.092,.108],[-.06,.135],[-.023,.147],[.018,.149],[.055,.14],[.09,.122],[.123,.088],[.145,.045],
        [.162,.006],[.19,-.031],[.224,-.068],[.257,-.113],[.281,-.154],[.3,-.206],[.308,-.256],[.309,-.292],[.306,-.3],[.301,-.301],[.298,-.292]
      ];
      const arc=[0];for(let j=1;j<path.length;j++)arc.push(arc[j-1]+Math.hypot(path[j][0]-path[j-1][0],path[j][1]-path[j-1][1]));
      grid(b,cloth,38,path.length-1,(u,v,k,j)=>{
        let [X,Y]=path[j];
        const f=Math.min(1,Math.max(0,(j-6)/9));
        const fold=Math.sin(26*u+v*3)+.32*Math.sin(45*u-v*5)+.45*Math.cos(34*u+v);
        X+=f*(.012*fold+.0025*Math.sin(u*63+5*v));
        Y+=f*(.044*(u-.3)+.019*Math.sin(u*8)+.008*Math.cos(23*u+v))+.0015*Math.sin(u*12);
        const Z=L*(u-.5)+.021*f*Math.cos(7*u+1.8*v);
        return [X,Y,Z,...uv(u,.04+arc[j]/.919),base.clone().multiplyScalar((.97+.07*fold)*(j===16?.65:1))];
      });
    }
  });
  return root;
}

import * as THREE from 'three';

// 검은 수액 식물 — pendulous nectar bells above a whorl of waxy, channelled leaves.
// The root collar is the origin. The oil has its own low-roughness material.
export const view = [.29,.235,1];
const PI=Math.PI, TAU=2*PI;
const {cos,sin,abs,max,min,pow}=Math;
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const Y=V(0,1,0);
const mix=(a,b,t)=>new THREE.Color(a).lerp(new THREE.Color(b),Math.max(0,Math.min(1,t)));
const col=(a,f=1)=>new THREE.Color(a).multiplyScalar(f);
const at=(p,...pairs)=>{
  const q=p.clone();
  for(let i=0;i<pairs.length;i+=2)q.addScaledVector(pairs[i],pairs[i+1]);
  return q;
};
const weight=(start,end,t)=>start+(end-start)*t;

function surface(root,name,roughness,metalness=0,double=false){
  const pos=[],shade=[],uv=[],wind=[],tri=[];
  function node(p,color,w,u=0,v=0){
    pos.push(p.x,p.y,p.z);
    shade.push(color.r,color.g,color.b);
    wind.push(min(1,max(0,w)));
    uv.push(u,v);
    return wind.length-1;
  }
  function patch(lines,wrap=true,reverse=false){
    const face=(a,b,c)=>reverse?tri.push(a,c,b):tri.push(a,b,c);
    for(let i=0;i<lines.length-1;i++){
      const a=lines[i], b=lines[i+1], n=max(a.length,b.length);
      for(let j=0;j<n-(wrap?0:1);j++){
        const l=a[j%a.length],r=a[(j+1)%a.length],s=b[j%b.length],t=b[(j+1)%b.length];
        if(l!==r)face(l,r,s);
        if(s!==t)face(r,t,s);
      }
    }
  }
  function finish(){
    const geometry=new THREE.BufferGeometry();
    for(const [key,values,size] of [['position',pos,3],['uv',uv,2],['color',shade,3],['windWeight',wind,1]])
      geometry.setAttribute(key,new THREE.Float32BufferAttribute(values,size));
    geometry.setIndex(tri);
    geometry.computeVertexNormals();
    const material=new THREE.MeshStandardMaterial({name,vertexColors:true,roughness,metalness,
      side:double?THREE.DoubleSide:THREE.FrontSide});
    const mesh=new THREE.Mesh(geometry,material);mesh.name=name;
    root.add(mesh);
    return material;
  }
  return {node,patch,finish};
}

export function createProp(){
  const plant=new THREE.Group();plant.name='검은 수액 식물';
  const green=surface(plant,'Deep malachite • ribbed canes and leaves',.485);
  const petals=surface(plant,'Vermilion • pleated nectar bells',.389,.016,true);
  const veins=surface(plant,'Sunlit leaf veins and sepals',.49,0,true);
  const tar=surface(plant,'Black sap • glossy blue-black oil',.177,.245);
  const sheen=surface(plant,'Oily reflections',.18,.17,true);
  const array=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
  const axes=d=>{
    const v=d.clone().cross(V(1,0,0)).normalize(),u=v.clone().cross(d).normalize();
    return [u,v];
  };

  function cane(points,start,end,low,high,n=8,steps=17){
    const curve=new THREE.CatmullRomCurve3(points.map(p=>V(...p)));
    const normal=curve.computeFrenetFrames(2,false).normals[0];
    green.patch(array(steps+1,j=>{
      const q=j/steps,t=q*(1.64-.64*q),p=curve.getPointAt(t);
      const tangent=curve.getTangentAt(t);
      normal.projectOnPlane(tangent).normalize();
      const binormal=tangent.clone().cross(normal);
      const base=mix(0x0b403e,0x619534,Math.sqrt(t));
      if(t>.78)base.lerp(col(0xb0c759),(t-.78)*2);
      const r=weight(start,end,Math.sqrt(t))*(1+.044*sin(13*t)+.032*cos(25*t));
      return array(n,i=>{
        const a=TAU*i/n, k=r*(1+.082*cos(a*4+.49));
        const pos=at(p,normal,k*cos(a),binormal,k*sin(a));
        return green.node(pos,base.clone().multiplyScalar(.88+.14*cos(a*4)+.26*sin(a+.5)),weight(low,high,t),i/n,t);
      });
    }));
  }
  const main=V(.122,1.238,-.011),left=V(-.396,.894,.077),right=V(.421,.816,.082);
  cane([[0,0,0],[.036,.302,-.035],[-.062,.596,-.056],[-.099,.874,-.086],
        [-.101,1.107,-.146],[-.057,1.269,-.112],[.04,1.326,-.064],[.101,1.293,-.033],main.toArray()],.054,.016,0,.59,10,30);
  cane([[-.045,.54,-.052],[-.127,.694,-.041],[-.265,.904,-.023],[-.329,.949,.001],[-.374,.941,.039],left.toArray()],.027,.013,.203,.52,8,20);
  cane([[.035,.29,-.04],[.167,.421,-.064],[.235,.674,-.063],[.288,.82,-.039],
        [.36,.883,.007],[.394,.876,.033],[.414,.849,.063],right.toArray()],.033,.012,.103,.46,8,21);
  const bud=V(-.225,1.072,.003);
  cane([[-.103,.941,-.106],[-.16,1.073,-.093],[-.205,1.104,-.044],bud.toArray()],.013,.007,.381,.56,6,8);
  function collar(origin,direction,r,w){
    const axis=direction.normalize(),[u,v]=axes(axis);
    const rings=[[-.63,.91,0x164d38],[-.24,1.09,0x449442],[.03,1.17,0x99bc49],[.19,1.13,0x82ad47],[.31,.89,0x1c6640]];
    green.patch(rings.map(([h,k,c],j)=>array(9,i=>{
      const a=TAU*i/9;
      const p=at(origin,axis,(h+.14*sin(2*a))*r,u,cos(a)*r*k,v,sin(a)*r*k);
      return green.node(p,col(c),w,i/9,j/4);
    })));
  }
  collar(V(.032,.323,-.038),V(-.13,1,-.06),.041,.121);
  collar(V(-.063,.603,-.057),V(-.26,1,-.11),.034,.237);
  collar(V(-.102,.948,-.104),V(-.05,1,-.24),.027,.382);
  // Crown and root sheaths splay into the ground rather than ending in a cut stem.
  const heart=[[0,.066,0x233835],[.019,.085,0x2d513a],[.064,.069,0x22653f],[.13,.043,0x568a39],[.19,.03,0x447537]];
  green.patch(heart.map(([h,r,c],j)=>array(14,i=>{
    const t=TAU*i/14,k=r*(1+.122*sin(t*7+.85));
    return green.node(V(k*cos(t)+.1*h,h,-k*sin(t)-.12*h),col(c,.9+.17*sin(7*t+1)),h*.28,i/14,j/4);
  })));
  green.patch([[green.node(V(0,0,0),col(0x273228),0)],array(14,i=>{
    const t=TAU*i/14,r=.066*(1+.122*sin(t*7+.85));
    return green.node(V(r*cos(t),0,-r*sin(t)),col(0x273228),0,i/14,1);
  })]);

  // A collar narrows into a filament before the heavy lower bead.
  function drop(p,len,r,w,phase,small=false){
    const profile=[[0,1.18],[.081,1.15],[.22,.719],[.4,.385],[.56,.491],[.69,.831],
      [.79,1],[.87,.94],[.95,.705],[.987,.38],[1,0]];
    const count=small?8:14;
    const point=(j,a,offset=0)=>{
      const [t,k]=profile[j];
      return V(p.x+r*.13*sin(t*4+phase)+cos(a)*(r*k+offset),p.y-t*len,p.z+r*.15*t+sin(a)*(r*k+offset));
    };
    tar.patch(profile.map(([t,k],j)=>array(k===0?1:count,i=>{
      const a=TAU*i/count;
      const color=mix(0x070819,0x314586,.08+.83*pow(.5+.5*cos(a-2.75),4));
      color.lerp(col(0x513066),.47*pow(t,5));
      return tar.node(point(j,a),color,weight(w,.965,t),i/count,t);
    })));
    if(!small){
      for(const [lo,hi,a,wide,c] of [[4,8,1.84,.168,0xaffafa],[5,9,.76,.081,0x7dabdc]]){
        sheen.patch(array(hi-lo+1,k=>{
          const t=k/(hi-lo),j=lo+k;
          return [-1,1].map(s=>sheen.node(point(j,a+.21*t+s*wide*(.05+sin(t*PI)),r*.022),col(c,.7+.24*sin(PI*t)),weight(w,.965,profile[j][0]),(s+1)*.5,t));
        }),false);
      }
    }
  }

  function bell(origin,dir,size,phase,stemWeight,closed=false){
    const d=dir.normalize(),[u,v]=axes(d), lobes=6, count=closed?18:36;
    const radial=a=>at(V(0,0,0),u,cos(a),v,sin(a));
    const position=(h,r,a)=>at(origin,d,h*size,radial(a),r*size);
    const flex=h=>weight(stemWeight,stemWeight+.14,h/.298);
    // Folds turn towards the lip. Each lobe has a warm ridge and a wine-red cleft.
    const rows=closed?
      [[0,.01,0x548d3b],[.049,.062,0x6e9531],[.105,.081,0xac532c],[.169,.068,0xc6273c],[.218,.034,0xeb4a31],[.262,0,0xffb03b]]:
      [[0,.017,0x832638],[.019,.059,0x84142e],[.054,.094,0xb71932],[.098,.119,0xd61d32],
       [.144,.121,0xe7332e],[.185,.109,0xf64e28],[.212,.108,0xff752f],[.231,.124,0xff9130],
       [.245,.14,0xffb442],[.251,.142,0xffd773],[.258,.14,0xffb645],
       [.252,.125,0xf47321],[.221,.098,0xb42a27],[.185,.086,0x63112d],[.161,0,0x4d1236]];
    function petalPoint(j,a,extra=0){
      const [h,r]=rows[j],lobe=.5+.5*cos((a-phase)*lobes);
      const curl=closed?0:min(1,max(0,(h-.17)/.074));
      const radius=r*(.845+.155*lobe+.073*curl*lobe)+extra;
      const length=h+curl*(.051*pow(lobe,1.38)-.021);
      return position(length,radius,a+.34*h);
    }
    petals.patch(rows.map(([h,r,c],j)=>array(r?count:1,i=>{
      const a=TAU*i/count+phase,l=.5+.5*cos((a-phase)*lobes);
      const tone=col(c,.52+.53*l+.065*cos(2*a));
      if(!closed&&j>2&&j<8)tone.lerp(col(0xffc339),.2*l**6);
      return petals.node(petalPoint(j,a),tone,flex(h),i/count,j/rows.length);
    })));
    for(let i=0;i<lobes;i++){
      const a=phase+TAU*i/lobes;
      const leafRows=[[.001,.004,.005],[.021,.056,.028],[.061,.096,.029],[.099,.119,.015],[.124,.14,.001]];
      veins.patch(leafRows.map(([h,r,b],j)=>[-1,0,1].map(k=>{
        const q=position(h,r+(k?0:.006),a);
        q.addScaledVector(radial(a+PI/2),k*b);
        const tone=mix(0x1e653c,0xbccc43,j/4);
        return veins.node(q,tone.multiplyScalar(k?.71:1.08),flex(h),(k+1)/2,j/4);
      })),false);
      if(closed)continue;
      // Thin nectar guides and paired freckles sit just proud of the petal folds.
      petals.patch([2,3,4,5,6].map((j,k)=>[-1,1].map(s=>{
        const b=a+s*[.003,.031,.057,.038,.002][k];
        return petals.node(petalPoint(j,b,.0018),mix(0xfc6536,0xffdc69,k*.25),flex(rows[j][0]),(s+1)/2,k*.25);
      })),false);
      for(const s of [-1,1]){
        const mid=petalPoint(5,a+.177*s,.0016);
        const side=radial(a+PI/2+.177*s), f=flex(.185);
        petals.patch([[petals.node(at(mid,d,-.009*size),col(0xffca57),f)],
          [-1,1].map(k=>petals.node(at(mid,side,.0052*k*size),col(0xffdb6c),f)),
          [petals.node(at(mid,d,.007*size),col(0xffcf52),f)]],false);
      }
    }
    if(closed)return;
    const reservoir=[[.205,.042,0x171323],[.227,.084,0x29192e],[.252,.099,0x232250],
      [.274,.092,0x0b1024],[.289,.071,0x090b1e],[.297,.038,0x141228],[.299,0,0x161028]];
    tar.patch(reservoir.map(([h,r,c])=>array(r?18:1,i=>{
      const a=TAU*i/18;
      return tar.node(position(h+.004*sin(4*a),r*(1+.046*sin(5*a)),a),col(c,.71+.29*cos(a*4)),flex(h),i/18,h);
    })));
    const bottom=at(origin,d,.277*size,v,.017*size);
    drop(bottom,.169*size,.036*size,flex(.277),phase);
    drop(position(.249,.081,2.87),.113*size,.021*size,flex(.25),phase+2,true);
    drop(position(.256,.078,.31),.087*size,.017*size,flex(.26),phase+1,true);
    // One side of the flower is lacquered with a heavier overflow.
    const spill=phase+PI/3;
    const overflow=[4,5,6,7,8,9,10];
    tar.patch(overflow.map((j,k)=>array(9,i=>{
      const a=TAU*i/9, r=[.004,.008,.01,.012,.017,.016,.014][k]*size;
      const p=at(petalPoint(j,spill),radial(spill+.07),r*.6*cos(a),radial(spill+PI/2+.07),r*sin(a));
      return tar.node(p,col(i===2?0x362e58:0x0a0b21),flex(rows[j][0]),i/9,k/6);
    })));
    drop(petalPoint(9,spill),.094*size,.014*size,flex(.25),phase+3,true);
  }
  bell(main,V(.12,-.899,.431),1.095,.36,.59);
  bell(left,V(-.242,-.899,.384),.792,.29,.52);
  bell(right,V(.196,-.839,.51),.686,.51,.46);
  bell(bud,V(-.42,-.84,.237),.392,.19,.56,true);

  // Rolled, cupped blades with dark undersides, a pale keel and branching veins.
  function blade(origin,angle,span,endHeight,arch,width,sweep,flex0,index,exude=false){
    const a=angle*PI/180,dir=V(cos(a),0,sin(a)),side=V(-sin(a),0,cos(a));
    const scale=index%2?1:-1, steps=10;
    const centre=t=>at(origin,dir,span*t*(1.12-.12*t),side,sweep*sin(t*2.27),Y,endHeight*t+arch*sin(PI*t)*(1.18-.42*t));
    const widths=[.049,.38,.653,.87,.976,1,.891,.707,.472,.246,.009];
    function point(t,k){
      const l=min(9,Math.floor(t*steps)),b=weight(widths[l],widths[l+1],t*steps-l);
      const w=width*b*(1+.058*sin(19*t+index+k));
      const roll=scale*(.32*sin(5*t+index)+.48*t);
      const cup=w*(.33*k*k-.125*abs(k)+.089*sin(t*16+index)*k*k+(k===0?.028:0));
      return at(centre(t),side,k*w*cos(roll),Y,cup+k*w*sin(roll),dir,.038*span*k*k*b);
    }
    const wind=t=>weight(flex0,.997,pow(t,1.36));
    const across=[-1,-.925,-.48,-.044,0,.044,.48,.925,1];
    for(const reverse of [false,true]){
      const sections=array(steps+1,i=>across.map(k=>{
        const t=i/steps,d=abs(k);
        let tone=mix(0x105052,index%2?0x19875f:0x258f63,min(1,t*1.48));
        if(t>.68)tone.lerp(col(0xaccb41),((t-.68)/.32)**1.35);
        if(d===1)tone.lerp(col(0xc1d556),.68);
        if(d===0)tone=mix(0x72983c,0xe7e672,t*.91);
        if(d===.044)tone.multiplyScalar(.83);
        tone.multiplyScalar((.58+.43*t)*(.94+.081*cos(index+t*18+k*2)));
        if(reverse)tone.lerp(col(0x167266),.4).multiplyScalar(1.17);
        return green.node(point(t,k),tone,wind(t),(k+1)*.5,t);
      }));
      green.patch(sections,false,reverse);
    }
    // Lateral veins follow the same triangles as the lamina.
    for(const s of [-1,1])for(const step of [2,4,6]){
      const coords=[[step,.044],[step+1,.48],[step+2,.925]];
      veins.patch(coords.map(([row,k],j)=>[-1,1].map(edge=>{
        const t=row/steps;
        const q=at(point(t,k*s),Y,.0011,dir,width*[.022,.016,.001][j]*edge);
        return veins.node(q,mix(0x7bb94b,0x93c854,j*.5),wind(t),(edge+1)/2,j*.5);
      })),false);
    }
    if(exude){
      const tip=centre(1);
      drop(at(tip,Y,.003),.061,.012,.91,index,true);
      const t=[.751,.81,.878,.91,.952,.988,1];
      tar.patch(t.map((f,j)=>array(8,i=>{
        const a=TAU*i/8,r=[.002,.01,.009,.014,.011,.009,.012][j];
        const tangent=centre(f+.001).sub(centre(f-.001)).normalize();
        const normal=side.clone().cross(tangent).normalize();
        return tar.node(at(centre(f),side,r*cos(a),normal,-r*.66*sin(a)),col(0x131329,.87+.22*sin(a)),wind(f),i/8,f);
      })));
    }
  }
  const rosette=[
    [-163,.483,.134,.156,.119,.042],[-126,.337,.395,.153,.098,-.048],
    [-67,.359,.459,.153,.122,.026],[-29,.501,.203,.189,.118,-.053],
    [10,.528,.105,.152,.109,.044],[46,.446,.077,.139,.138,-.075],
    [86,.421,.112,.207,.121,.069],[136,.489,.057,.142,.121,.061],[177,.514,.103,.162,.115,.038]
  ];
  rosette.forEach(([a,l,h,b,w,s],i)=>blade(V(0,.035,0),a,l,h,b,w,s,.008,i,i===6||i===8));
  blade(V(.036,.281,-.035),148,.405,.193,.145,.098,.047,.115,9);
  blade(V(.021,.365,-.039),34,.326,.078,.119,.093,-.042,.131,10,true);
  blade(V(-.063,.601,-.057),15,.248,-.013,.061,.057,.021,.233,18);
  blade(V(-.08,.722,-.068),161,.209,.122,.074,.056,.009,.272,12);
  blade(V(-.095,1.107,-.138),-154,.175,.138,.056,.041,-.015,.416,14);
  green.finish();petals.finish();veins.finish();tar.finish();sheen.finish();
  return plant;
}

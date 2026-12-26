import * as THREE from 'three';

const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const C=(s,k=1)=>new THREE.Color(s).multiplyScalar(k);
const mix=(a,b,t)=>a.clone().lerp(b,t);
const PI=Math.PI, TAU=2*PI;
function randomStream(seed){
  return (lo=0,hi=1)=>{
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    return lo+(hi-lo)*seed/4294967296;
  };
}

// Batch the hand-painted triangles by surface finish.
function surface(root,name,roughness=.85,metalness=0,double=false){
  const xyz=[],rgb=[],uv=[],norm=[];
  function tri(a,b,c,ca,cb=ca,cc=ca,na,nb,nc){
    const n=V(0,0,0).subVectors(b,a).cross(V(0,0,0).subVectors(c,a));
    if(n.lengthSq()<1e-19) return;
    n.normalize();
    const x=Math.abs(n.x),y=Math.abs(n.y),z=Math.abs(n.z);
    function add(p,col,N){
      xyz.push(p.x,p.y,p.z); rgb.push(col.r,col.g,col.b);
      norm.push(N.x,N.y,N.z);
      if(y>x&&y>z) uv.push(p.x,-p.z);
      else if(x>z) uv.push(-p.z,p.y);
      else uv.push(p.x,p.y);
    }
    add(a,ca,na||n); add(b,cb,nb||n); add(c,cc,nc||n);
  }
  function quad(a,b,c,d,c1,c2=c1,c3=c1,c4=c1){
    tri(a,b,c,c1,c2,c3);tri(a,c,d,c1,c3,c4);
  }
  function finish(){
    if(!xyz.length)return;
    const geo=new THREE.BufferGeometry();
    for(const [key,list,n] of [['position',xyz,3],['color',rgb,3],['normal',norm,3],['uv',uv,2]])
      geo.setAttribute(key,new THREE.Float32BufferAttribute(list,n));
    const mat=new THREE.MeshStandardMaterial({name,roughness,metalness,vertexColors:true,side:double?THREE.DoubleSide:THREE.FrontSide});
    const mesh=new THREE.Mesh(geo,mat);
    mesh.name=name;
    root.add(mesh);
  }
  return {tri,quad,finish};
}

// Cave mouth at the 4 x 3 m dungeon interface. The central web is 50 cm
// deep. Flaking rock, talus and plants project in front of the wall line.
// Center the walkable passage at local XZ = (0,0). Y=0 is the floor.
export const view=[.45,.24,1];
export function createProp() {
  const group=new THREE.Group();
  group.name='동굴 입구 바위 아치';
  const rnd=randomStream(270240),pick=arr=>arr[Math.floor(rnd(0,arr.length))];
  const rock=surface(group,'Weathered blue-grey and violet slate',.94);
  const greenery=surface(group,'Velvet moss, hart’s tongue fern and rushes',.82,0,true);
  const fungi=surface(group,'Burnt sienna shelf fungus',.78,0,true);
  const slate=[0x6a7082,0x6b7383,0x747886,0x7c7e88,0x686a7a,0x686f7f,0x827d86,0x637182];
  // A rock is made of a solid prism, two broken arrises and two gently
  // dipping faces. Individual ridges share some of their normals.
  function crag(outline,depth,z=0,color=pick(slate),green=false,bedding=.23){
    const area=outline.reduce((sum,[x,y],i,a)=>sum+x*a[(i+1)%a.length][1]-y*a[(i+1)%a.length][0],0);
    if(area<0)outline.reverse();
    const pts=outline.map(([x,y])=>V(x,y,z));
    const n=pts.length,center=pts.reduce((s,p)=>s.add(p),V(0,0,0)).divideScalar(n);
    const ymax=Math.max(...outline.map(p=>p[1])),ymin=Math.min(...outline.map(p=>p[1]));
    const span=ymax-ymin;
    const base=C(color);
    const stain=(p,light=1)=>C(base,light*(.71+.395*(p.y-ymin)/span));
    const outer=pts.map((p,i)=>mix(p,center,rnd(-.018,.018)));
    for(const p of outer)p.y=Math.max(0,p.y);
    const rings=[],faceDefs=[];
    for(const sign of [-1,1]){
      const yaw=rnd(-.082,.082)*depth/.28, pitch=rnd(-.091,.064)*depth/.28;
      const faceDepth=p=>z+sign*(depth+(p.x-center.x)*yaw+(p.y-center.y)*pitch);
      const loops=[[],[],[]];
      for(let i=0;i<n;i++){
        const p=outer[i];
        const arris=mix(p,center,rnd(.005,.077));
        const chip=mix(p,center,rnd(.08,.169));
        const inner=mix(p,center,rnd(.20,.373));
        arris.z=z+sign*depth*rnd(.43,.67);
        chip.z=faceDepth(chip)-sign*depth*rnd(.093,.259);
        inner.z=faceDepth(inner);
        if(pts[i].y===0)arris.y=0;
        loops[0].push(arris);loops[1].push(chip);loops[2].push(inner);
      }
      rings.push(loops);faceDefs.push(faceDepth);
      const front=loops[2], c=V(center.x,center.y,faceDepth(center));
      const faceNormal=V(-yaw,-pitch,sign).normalize();
      for(let i=0;i<n;i++){
        const j=(i+1)%n,p=front[i],q=front[j];
        const [a,b]=sign===1?[p,q]:[q,p];
        rock.tri(c,a,b,stain(c),stain(a),stain(b),faceNormal,faceNormal,faceNormal);
      }
      // Nonuniform chisel planes and compact fissures following the dip
      // of the surrounding formation. Confine the lines to the flat face.
      if(span>.285){
        function at(x,y){const p=V(x,y,0);p.z=faceDepth(p)+sign*.001;return p;}
        const lines=Math.floor(rnd(2,5));
        for(let i=0;i<lines;i++){
          const b=center.y-bedding*center.x+rnd(-.28,.33)*span;
          const hits=[];
          for(let j=0;j<n;j++){
            const a=front[j],q=front[(j+1)%n];
            const y=a.y-a.x*bedding-b,h=q.y-q.x*bedding-b;
            if(y*h<0)hits.push(a.x+(q.x-a.x)*y/(y-h));
          }
          if(hits.length!==2)continue;
          const x0=Math.min(...hits),x1=Math.max(...hits);
          const l=x0+(x1-x0)*rnd(.035,.38),r=x1-(x1-x0)*rnd(.011,.28);
          const h=Math.min(span*.025,(r-l)*rnd(.025,.08));
          const pt=(t,d)=>at(l+(r-l)*t,b+bedding*(l+(r-l)*t)+h*d);
          const t=pick([.81,.68,1.12,1.19]);
          const p=pt(.02,0),q=pt(.31,.67),u=pt(.9,.33),v=pt(.54,-.42);
          greenery.quad(p,q,u,v,stain(p,t),stain(q,t),stain(u,t),stain(v,t));
          if(rnd()<.55){
            const a=pt(.83,.98),b=pt(.93,1.47),c=pt(.986,.99);
            greenery.tri(a,b,c,stain(a,t*.92));
          }
        }
        if(rnd()<.48){
          const a=front[Math.floor(rnd(0,n))];
          let p=at(a.x,a.y);
          const edge=c.clone().sub(a);
          const step=V(-edge.y,edge.x,0).normalize();
          for(let i=0;i<4;i++){
            const k=rnd(-.07,.06)*span;
            const m=mix(a,c,.15*(i+1)).addScaledVector(step,k);
            const q=at(m.x,m.y),w=.014*(1-i/4);
            const v=at(p.x+step.x*w,p.y+step.y*w);
            greenery.tri(p,v,q,stain(p,.36));
            greenery.tri(p,q,at(q.x-.007*step.x,q.y-.007*step.y),stain(p,1.19));
            p=q;
          }
        }
      }
    }
    const loops=[rings[0][2],rings[0][1],rings[0][0],outer,...rings[1]];
    const lights=[1,1.03,.96,.89,.96,1.03,1];
    for(let k=1;k<loops.length;k++){
      const l=loops[k-1],r=loops[k];
      for(let i=0;i<n;i++){
        const j=(i+1)%n,a=l[i],b=l[j],c=r[j],d=r[i];
        const lum=rnd(.955,1.035);
        const face=V(0,0,0).subVectors(b,a).cross(V(0,0,0).subVectors(d,a)).normalize();
        const N=p=>mix(face,p.clone().sub(center).normalize(),.21).normalize();
        const t=lights[k-1]*lum,u=lights[k]*lum;
        rock.tri(a,b,c,stain(a,t),stain(b,t),stain(c,u),N(a),N(b),N(c));
        rock.tri(a,c,d,stain(a,t),stain(c,u),stain(d,u),N(a),N(c),N(d));
      }
    }
    if(!green)return;
    const turf=pick([0x769744,0x597e4a,0x629149,0x7fa04f]);
    for(let i=0;i<n;i++){
      const j=(i+1)%n,a=outer[i],b=outer[j],diff=a.clone().sub(b);
      const length=a.distanceTo(b);
      if(diff.x<length*.56 || length<.105)continue;
      const normal=V(-diff.y,diff.x,0).normalize();
      let last,cols;
      const steps=Math.max(5,Math.ceil(length/.066));
      for(let s=0;s<=steps;s++){
        const t=s/steps, lip=rnd(.24,.48), height=.048*rnd(.88,1.17);
        const col=C(turf,rnd(.87,1.049));
        const edge=loops.map((L,k)=>{
          const p=mix(L[i],L[j],t);
          const along=V(0,0,k-3).multiplyScalar(.39).add(normal).normalize();
          p.addScaledVector(along,s===0||s===steps?-.018:height);
          return p;
        });
        for(const f of [-1,1]){
          const u=f<0?0:edge.length-1;
          const p=mix(edge[u],center,lip*.77);
          p.z=faceDefs[f<0?0:1](p)+f*.027;
          const q=mix(p,center,.07);
          q.z=faceDefs[f<0?0:1](q)-f*.023;
          if(s===0||s===steps)p.z=q.z;
          if(f===-1)edge.unshift(q,p);
          else edge.push(p,q);
        }
        const shades=[.29,.61,.78,.94,.97,1.076,.97,.94,.78,.61,.29].map(val=>C(col,val));
        if(last)for(let k=1;k<edge.length;k++){
          greenery.quad(last[k-1],edge[k-1],edge[k],last[k],cols[k-1],shades[k-1],shades[k],cols[k]);
        }
        last=edge;cols=shades;
      }
    }
  }
  // Recessed rock behind the fractures; always leave a clear opening.
  const backing=0x3d4152;
  crag([[-1.73,0],[-1.02,0],[-1.125,1.79],[-1.62,1.79]],.207,0,backing);
  crag([[-1.62,1.42],[-1.17,1.43],[-.433,2.239],[-.538,2.666],[-1.415,2.404]],.196,0,backing);
  crag([[-.634,2.285],[.713,2.216],[.761,2.771],[-.618,2.685]],.215,0,backing);
  crag([[.363,2.339],[1.2,1.548],[1.67,1.813],[1.106,2.639],[.55,2.733]],.194,0,backing);
  crag([[1.104,0],[1.695,0],[1.711,2.113],[1.105,1.783]],.21,0,backing);
  // Radially fractured lintel, with a thick cap tilted down to the left.
  crag([[-1.428,1.971],[-1.021,1.688],[-.737,1.957],[-.444,2.119],[-.501,2.567],[-.831,2.666],[-1.255,2.499]],.353,0,0x6b6f80,true,.36);
  crag([[-.641,2.301],[-.429,2.063],[-.235,2.174],[.346,2.25],[.524,2.596],[.368,2.807],[-.408,2.825],[-.691,2.662]],.387,-.02,0x747787,false,.153);
  crag([[.301,2.279],[.719,1.977],[.906,1.945],[1.261,2.431],[1.068,2.677],[.514,2.765]],.342,.013,0x86828b,true,-.362);
  crag([[-.867,2.647],[-.462,2.538],[.303,2.681],[.601,2.864],[.461,3.025],[.062,3.093],[-.564,2.97]],.318,.025,0x808995,true,.153);
  crag([[-1.336,2.414],[-1.05,2.403],[-.642,2.589],[-.596,2.858],[-.818,2.867],[-1.163,2.738]],.274,-.018,0x767985,false,.351);
  // Western shoulder and broken foot.
  crag([[-1.868,.003],[-.968,.003],[-.914,.223],[-1.054,.756],[-1.321,1.161],[-1.763,.956],[-1.939,.538]],.36,.027,0x606472,false,.395);
  crag([[-1.879,.856],[-1.144,.611],[-.998,.983],[-1.133,1.413],[-1.364,1.561],[-1.809,1.39]],.334,-.031,0x777581,false,.199);
  crag([[-1.79,1.247],[-1.27,1.274],[-1.027,1.536],[-.948,1.85],[-1.364,2.204],[-1.687,2.089],[-1.835,1.614]],.367,0,0x636b7b,false,.35);
  crag([[-1.782,1.757],[-1.434,1.856],[-1.165,2.448],[-1.311,2.571],[-1.643,2.332],[-1.821,1.99]],.303,.016,0x7e828c,true,.46);
  crag([[-1.94,.486],[-1.73,.439],[-1.49,.732],[-1.678,1.232],[-1.799,1.307],[-1.937,1.052]],.288,.167,0x707580,true,.436);
  // The opposite ledge is high and stands further forward.
  crag([[.983,0],[1.86,0],[1.945,.434],[1.766,.804],[1.332,.868],[1.027,.603],[.91,.252]],.387,-.023,0x676b7b,false,-.17);
  crag([[1.21,.594],[1.68,.537],[1.871,.862],[1.818,1.388],[1.409,1.51],[1.211,1.201],[1.077,.778]],.363,-.027,0x808288,true,-.261);
  crag([[1.06,.766],[1.316,.689],[1.447,1.296],[1.353,1.81],[1.047,1.778],[.986,1.379]],.359,.091,0x626a7c,false,-.55);
  crag([[.722,1.999],[1.023,1.572],[1.475,1.51],[1.681,1.917],[1.467,2.35],[1.182,2.592],[.979,2.407]],.391,.003,0x727d90,true,-.343);
  crag([[1.31,1.27],[1.737,1.175],[1.88,1.599],[1.719,1.908],[1.365,2.197]],.315,.037,0x667589,false,-.51);
  crag([[1.372,1.103],[1.815,1.003],[1.996,1.152],[1.916,1.279],[1.433,1.412]],.38,.105,0x6e7383,true,-.29);
  crag([[-.594,2.369],[-.108,2.424],[.247,2.649],[-.033,2.739],[-.602,2.637]],.121,.31,0x777e8b,true,.32);
  crag([[-1.653,1.349],[-1.475,1.245],[-1.199,1.44],[-1.313,1.836],[-1.58,1.67]],.116,.277,0x656e7b,false,.28);
  crag([[1.175,1.836],[1.413,1.75],[1.496,2.052],[1.241,2.263],[1.036,2.385]],.112,.302,0x6b7381,false,-.32);

  // Talus at both jambs, with a small counterpoint on the inside edges.
  for(const f of [-1,1])for(const side of [-1,1]){
    for(const [x,z,w,h] of [[1.717,.31,.562,.718],[1.267,.354,.531,.477],[1.481,.487,.323,.231],[1.788,.542,.297,.282],[.984,.247,.271,.302],[1.235,.64,.19,.146],[1.593,.633,.129,.083],[1.89,.646,.163,.121],[.912,.458,.125,.073]]){
      const height=h*rnd(.746,1.17);
      const b=[[x-w*.41,0],[x+w*.35,0],[x+w*.51,height*.366],[x+w*.37,height*.802],[x-w*rnd(.081,.27),height],[x-w*.502,height*.413]];
      crag(b.map(([u,v])=>[u*side,v]),w*rnd(.365,.536),z*f,pick(slate),h>.56,side*-.3);
    }
  }
  function plant(x,y,z,s,count,fern=false){
    const origin=V(x,y,z);
    for(let i=0;i<count;i++){
      const a=TAU*i/count+rnd(-.32,.32);
      const out=V(Math.cos(a),0,Math.sin(a)),across=V(-out.z,0,out.x);
      const h=s*rnd(.57,1.165),w=s*rnd(.081,.148),bend=rnd(.45,1.1);
      const c=C(pick([0x8caa45,0xb2bb4e,0x659340,0x5f8c53,0x99b849,0x547945]));
      let last=origin,left,right,prev;
      for(let j=0;j<=5;j++){
        const t=j/5;
        const p=origin.clone().addScaledVector(out,h*bend*t**1.3);
        p.y+=h*(t*1.39-(fern?1.04:.562)*t*t);
        const color=mix(C(c,.218),C(c,1.46),Math.sqrt(t));
        const half=fern?.004:w*Math.sin(t*PI)**.646;
        const l=p.clone().addScaledVector(across,half),r=p.clone().addScaledVector(across,-half);
        p.y+=half*.5;
        if(j){
          greenery.quad(last,p,l,left,prev,color,C(color,.776),C(prev,.776));
          greenery.quad(last,p,r,right,prev,color,C(color,.978),C(prev,.978));
          if(fern){
            for(const side of [-1,1]){
              const mid=mix(last,p,.45),tip=p.clone().addScaledVector(across,side*s*.212*(1.3-t)).addScaledVector(out,s*.072);
              tip.y+=s*(.06-.108*t);
              greenery.tri(last,mid,tip,C(color,.85),color,C(color,1.14));
              greenery.tri(mid,p,tip,color,C(color,.74),C(color,.94));
            }
          }
        }
        left=l;right=r;prev=color;last=p;
      }
    }
  }
  for(const f of [-1,1]){
    plant(-1.294,.269,f*.544,.363,9,true);
    plant(-1.64,.468,f*.444,.315,10);
    plant(1.453,.142,f*.553,.394,11);
    plant(.956,.035,f*.414,.268,9);
    plant(1.766,1.29,f*.158,.321,9,true);
    plant(-1.646,2.316,f*.042,.252,8);
    plant(-.496,2.939,f*.123,.255,6);
  }
  plant(-1.785,1.247,.231,.246,8,true);
  plant(.447,2.989,.023,.153,9);
  plant(1.452,2.284,.058,.163,7);
  plant(-1.21,.275,.507,.316,9);
  plant(-1.672,1.195,.286,.237,9);
  plant(1.715,1.301,.281,.227,9);
  plant(1.847,.528,.426,.227,8);
  // Slim hanging fern fronds break the junction between two beds.
  function frond(x,y,z,len,drift){
    const base=V(x,y,z);
    const path=t=>V(x+drift*t,y+len*(.055*Math.sin(t*PI*2)-t*t),z+len*.467*Math.sin(PI*.814*t));
    for(let k=0;k<10;k++){
      const t=k/10,p=path(t),q=path(t+.1),c=C(k%2?0x87ab51:0x668c43,1.26-.54*t);
      greenery.quad(p,q,q.clone().add(V(.006,0,0)),p.clone().add(V(.006,0,0)),C(c,.61));
      for(const side of [-1,1]){
        const u=len*(1-t*.782)*side;
        const tip=q.clone().add(V(u*.186,-len*.07,0));
        const h=mix(tip,p,.54).add(V(.0,.008,.018));
        greenery.tri(p,h,tip,C(c,.74),c,C(c,1.26));
        greenery.tri(h,tip,q,c,C(c,1.26),C(c,.7));
      }
    }
  }
  frond(-1.696,1.241,.325,.354,-.133);
  frond(-1.608,1.216,.341,.265,.093);
  frond(1.643,1.293,.34,.428,.078);
  frond(1.608,1.312,.35,.264,-.061);
  frond(-.465,2.675,.338,.348,.043);
  frond(-.37,2.687,.333,.195,.103);
  // Small colonies of bracket fungi accent the damp side of the portal.
  function shelf(x,y,z,w,f){
    let prev,prevColor;
    const heights=[[-.21,.011,0x805038],[-.092,.97,0xe2af65],[-.022,1,0xffcf78],[.066,.893,0xc56828],[.143,.727,0xe3913d],[.191,.61,0xc5702c],[.248,.15,0x9d5023]];
    for(const [h,r,hue] of heights){
      const row=[];
      for(let i=0;i<=13;i++){
        const a=PI*i/13,k=1+.072*Math.sin(7*a)+.042*Math.sin(13*a);
        row.push(V(x+Math.cos(a)*w*k*r,y+w*(h+Math.sin(a*6)*.047*r),z+f*(w*(Math.sin(a)*k+.12)*r-.12*(1-r*Math.sin(a)))));
      }
      const color=C(hue);
      if(prev)for(let j=1;j<=13;j++)fungi.quad(prev[j-1],prev[j],row[j],row[j-1],prevColor,prevColor,color,color);
      prev=row;prevColor=color;
    }
    for(let i=1;i<=13;i++)fungi.tri(prev[i-1],prev[i],V(x,y+w*.255,z-f*.12),prevColor);
  }
  for(const [x,y,z,w] of [[-1.621,1.009,.387,.194],[-1.771,.902,.411,.122],[-1.578,.845,.382,.109],[-1.681,1.167,.37,.082],[1.268,.906,.42,.102],[1.142,1,.42,.143]])
    shelf(x,y,z,w,1);
  shelf(1.678,.87,-.305,.13,-1);
  shelf(1.587,.943,-.319,.12,-1);
  greenery.finish();rock.finish();fungi.finish();
  return group;
}

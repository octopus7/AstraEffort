import * as THREE from 'three';

export const view = [.66,.62,1];

export function createProp(){
  const group=new THREE.Group();
  group.name='Broken shale outcrop';
  const {sin,cos,PI}=Math;
  const v=(x,y,z)=>new THREE.Vector3(x,y,z);
  const color=c=>new THREE.Color(c);
  const lerp=(a,b,u)=>a+(b-a)*u;
  const clamp=t=>Math.min(1,Math.max(0,t));
  let seed=150383;
  const roll=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;

  const edges={p:[],c:[],uv:[]},planes={p:[],c:[],uv:[]};
  function triangle(bucket,a,b,c){
    if(b.p.clone().sub(a.p).cross(c.p.clone().sub(a.p)).lengthSq()<1e-14)return;
    for(const s of [a,b,c]){
      bucket.p.push(...s.p.toArray());
      bucket.c.push(...s.c.toArray());
      bucket.uv.push(...(bucket===edges?[s.u*1.5,s.h*1.52]:[s.p.x*1.2,s.p.z*1.2]));
    }
  }
  // Bedding dips towards the lighter, broken right shoulder.
  function bed(x,z){
    return -.285*x-.105*z+.016*sin(x*8+z*4)+.011*cos(x*4-z*9);
  }
  const hues=[0x424b58,0x485764,0x394450,0x606771,0x505e6e,0x63594d,0x435461];
  const hue=i=>color(hues[i%hues.length]);
  function outcrop(foot,crown,levels,tilt,variant){
    const n=foot.length,cap=levels[levels.length-1];
    const sample=(i,f,h)=>{
      const a=i%n,b=(i+1)%n;
      const t=clamp(h/cap);
      const at=k=>lerp(lerp(foot[a][k],foot[b][k],f),lerp(crown[a][k],crown[b][k],f),t);
      return [at(0),at(1)];
    };
    const edge=[];
    let length=0;
    for(let i=0;i<n;i++){
      const [x,z]=foot[i],[x1,z1]=foot[(i+1)%n];
      const len=Math.hypot(x1-x,z1-z);
      const end=Math.min(.17,.029/len);
      const list=[end,.24+roll()*.12,.52+roll()*.13,1-end];
      if(len<.29)list.splice(1,2);
      for(const t of list){
        edge.push({i,t,u:length+len*t,nick:(roll()-.5)*.034,oxide:roll()});
      }
      length+=len;
    }
    const center=h=>{
      let x=0,z=0;
      for(let i=0;i<n;i++){
        const p=sample(i,0,h);
        x+=p[0]/n;z+=p[1]/n;
      }
      return [x,z];
    };
    const dip=(x,z)=>bed(x,z)+tilt*x;
    let low=0;
    for(let part=0;part<levels.length;part++){
      const high=levels[part],d=high-low,last=part===levels.length-1;
      const edgeSize=Math.min(d*.25,last?.019:.009+roll()*.012);
      const hew=(roll()-.61)*.074;
      const slideX=(roll()-.5)*.056,slideZ=(roll()-.5)*.044;
      const base=hue(part+variant).lerp(color(0x776657),.04+roll()*.1);
      const chips=edge.map(()=>roll()**3*.074);
      const ledge=edge.map(()=>.4+roll());
      const shape=(h,shrink,tone,corner)=>{
        const [cx,cz]=center(h);
        return edge.map(({i,t,u,nick,oxide},j)=>{
          let [x,z]=sample(i,t,h);
          const dx=x-cx,dz=z-cz;
          const r=Math.hypot(dx,dz);
          const extra=hew+nick-shrink*ledge[j]-chips[j]*corner+.014*sin(17*h+u*6);
          x+=slideX+dx/r*extra;
          z+=slideZ+dz/r*extra;
          const stain=Math.max(0,oxide-.66)*.94+.095*cos(x*8+z*11);
          const split=.009*cos(u*11+h*7)*Math.min(1,d*10);
          const y=h===0?0:Math.max(.009,h+dip(x,z)+split);
          const c=base.clone().lerp(color(0xa47753),Math.max(0,stain))
            .multiplyScalar(tone*(.47+.53*clamp(y*3.35))*(.89+.18*oxide));
          return {p:v(x,y,z),u,h:h+split,c};
        });
      };
      const rings=[
        shape(low===0?0:low-.005,.036,.32,.27),
        shape(low===0?.051:low+edgeSize*.7,.006,.75,.02),
        shape(high-edgeSize,.0,1,.2),
        shape(high+.002,.027,last?1.33:1.28,1)
      ];
      if(part===0){
        // Keep the first vertical return above the ground on the down-dip side.
        rings[1].forEach((s,i)=>{s.p.y=rings[2][i].p.y*.25;s.h=s.p.y-dip(s.p.x,s.p.z);});
      }
      for(let j=0;j<edge.length;j++){
        const k=(j+1)%edge.length;
        for(let r=0;r<rings.length-1;r++){
          const a=rings[r][j],b=rings[r][k],c=rings[r+1][k],d=rings[r+1][j];
          const end=s=>k===0?{...s,u:s.u+length}:s;
          triangle(edges,a,end(b),d);
          triangle(edges,end(b),end(c),d);
        }
      }
      // Beds close even inside a joint. A recessed intermediate contour
      // breaks the highlights across the upper cleavage plane.
      for(const top of [false,true]){
        const contour=rings[top?3:0];
        const [x,z]=center(top?high:low);
        const y=top?high+dip(x,z):low===0?0:low+dip(x,z)-.006;
        const mid={p:v(x,y,z),c:base.clone().multiplyScalar(top?1:.53)};
        for(let j=0;j<edge.length;j++){
          const a=contour[j],b=contour[(j+1)%edge.length];
          if(top)triangle(planes,mid,a,b);
          else triangle(planes,mid,b,a);
        }
      }
      low=high;
    }
  }

  // Paired outlines are the sole and the crown of four separately displaced
  // pieces. The ledges line up across the cleft, but not across the slide.
  outcrop([
    [-1.08,-.38],[-.92,.16],[-.56,.23],[-.08,.32],[.19,.16],[.13,-.49],[-.23,-.72],[-.78,-.67]
  ],[
    [-.99,-.37],[-.79,.06],[-.49,.13],[-.26,.23],[.03,.088],[-.09,-.38],[-.24,-.55],[-.74,-.55]
  ],[.395,.478,.524,.724,.79,.837,.94,.973,1.147,1.203],0,0);
  outcrop([
    [.17,-.51],[.22,.165],[.42,.46],[.89,.35],[1.09,.02],[.88,-.5],[.57,-.63]
  ],[
    [.05,-.36],[.135,.067],[.31,.216],[.66,.085],[.8,-.134],[.65,-.41],[.41,-.483]
  ],[.397,.479,.523,.723,.79,.837,.89],-.02,2);
  outcrop([
    [-.92,.205],[-.91,.41],[-.67,.69],[-.395,.738],[-.354,.421],[-.399,.317]
  ],[
    [-.8,.185],[-.745,.389],[-.62,.535],[-.477,.593],[-.398,.356],[-.459,.241]
  ],[.313,.37,.478,.523,.647],.07,1);
  outcrop([
    [-.363,.321],[-.327,.46],[-.339,.745],[-.13,.805],[.255,.69],[.32,.46],[.18,.216],[-.035,.366]
  ],[
    [-.388,.259],[-.323,.424],[-.38,.632],[-.087,.701],[.14,.579],[.23,.391],[.144,.259],[-.094,.365]
  ],[.311,.374,.478,.522],.036,2);
  outcrop([
    [.371,.48],[.34,.688],[.652,.824],[.995,.592],[.934,.397],[.705,.437]
  ],[
    [.355,.383],[.459,.606],[.586,.72],[.887,.587],[.853,.446],[.654,.415]
  ],[.34,.406,.509],.061,3);

  function splinter(x,z,rx,rz,h,rotation,intercept=null){
    const c=cos(rotation),s=sin(rotation),jag=roll();
    const outline=[[-1,-.1],[-.9+.53*jag,.66],[.06+.4*jag,1],[1,.62-roll()*1.17],[.93-roll()*.72,-.83],[-.83*roll(),-.59-.4*jag]];
    const tone=hue(Math.floor(roll()*hues.length)).lerp(color(0x9a7357),roll()*.29);
    const slope=(roll()-.53)*1.27;
    const ring=(f,k,shade)=>{
      return outline.map(([i,j])=>{
        const u=i*rx*k,w=j*rz*k;
        const X=x+u*c-w*s,Z=z+w*c+u*s;
        const rise=intercept===null?0:intercept+bed(X,Z)-.02;
        return {p:v(X,rise+f*h*(1+i*slope+j*.17),Z),u:X*.65+Z*.35,h:f*h,
          c:tone.clone().multiplyScalar(shade*(1+j*.15))};
      });
    };
    const bottom=ring(0,.93,.43),side=ring(.72,1,.92),top=ring(1,.82,1.23);
    for(let i=0;i<top.length;i++){
      const j=(i+1)%top.length;
      for(const [lo,hi] of [[bottom,side],[side,top]]){
        triangle(edges,lo[i],lo[j],hi[j]);
        triangle(edges,lo[i],hi[j],hi[i]);
      }
      if(i>0&&i<top.length-1){
        triangle(planes,top[0],top[i],top[j]);
        triangle(planes,bottom[0],bottom[j],bottom[i]);
      }
    }
  }
  // Raised leaves of shale still fixed to the exposed bedding planes.
  splinter(-.46,-.24,.362,.24,.049,.2,1.197);
  splinter(-.584,-.18,.211,.127,.034,-.79,1.23);
  splinter(-.60,.36,.126,.145,.045,-.28,.632);
  splinter(.366,-.19,.193,.202,.059,.49,.88);
  splinter(.22,-.016,.126,.157,.043,1.87,.876);
  // Fallen platelets, including an overturned wedge at the foot of the split.
  splinter(-1.04,.338,.394,.176,.215,1.22);
  splinter(-.77,.765,.307,.138,.141,.43);
  splinter(.137,.858,.247,.135,.097,-.27);
  splinter(1.074,.372,.266,.108,.152,1.64);
  splinter(.954,-.439,.313,.165,.112,-1.73);
  for(let i=0;i<67;i++){
    const angle=roll()*PI*2,r=.96+roll()*.24;
    const width=.029+roll()**1.88*.167;
    const x=cos(angle)*r*1.13,z=sin(angle)*r*.893;
    splinter(x,z,width,width*(.28+roll()*.61),width*(.17+roll()*.28),angle+roll()*2.8);
  }

  function silt(banding){
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=512;
    const ctx=canvas.getContext('2d');
    const pix=ctx.createImageData(512,512);
    for(let y=0;y<512;y++)for(let x=0;x<512;x++){
      const t=x*(2*PI/512),u=y*(2*PI/512);
      const stain=sin(t*2+cos(3*u))+cos(t*6-u*5)+.45*sin(t*15+u*9);
      const veins=sin(34*u+sin(t*2)+sin(t+5*u))*.6+sin(19*u+cos(t*2)+.39*stain);
      const shade=230+22*(roll()-.5)+9*stain+(banding?7*veins:0);
      const b=(x+y*512)*4;
      pix.data[b]=shade;
      pix.data[b+1]=shade;
      pix.data[b+2]=shade;
      pix.data[b+3]=255;
    }
    ctx.putImageData(pix,0,0);
    for(let i=0;i<(banding?1200:4500);i++){
      const x=roll()*512,y=roll()*512,w=roll()*(banding?152:10);
      ctx.strokeStyle=roll()<.33?'rgba(255,246,224,.56)':'rgba(57,39,23,.21)';
      ctx.lineWidth=roll()*1.7+.28;
      ctx.beginPath();ctx.moveTo(x,y);
      ctx.lineTo(x+w,y+(roll()-.52)*(banding?4:6));
      ctx.stroke();
    }
    for(let i=0;i<(banding?23:9);i++){
      let x=roll()*512,y=roll()*512;
      const pitch=(roll()-.5)*2;
      const span=roll()*87+18;
      for(let k=0;k<10;k++){
        const xx=x+span*.1*(pitch+roll()-.5),yy=y+span*.1;
        ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(xx,yy);
        ctx.strokeStyle='rgba(40,33,28,.42)';
        ctx.lineWidth=1.52*(1-k/10);ctx.stroke();
        x=xx;y=yy;
      }
    }
    const map=new THREE.CanvasTexture(canvas);
    map.name=banding?'Silty lamination':'Cleavage flecks';
    map.colorSpace=THREE.SRGBColorSpace;
    map.wrapS=map.wrapT=THREE.RepeatWrapping;
    return map;
  }
  for(const surface of [edges,planes]){
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(surface.p,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(surface.c,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(surface.uv,2));
    geo.computeVertexNormals();
    const name=surface===edges?'Iron-streaked shale bedding':'Silvery shale cleavage';
    const material=new THREE.MeshStandardMaterial({name,vertexColors:true,roughness:surface===edges?.87:.68,
      map:typeof document==='undefined'?null:silt(surface===edges)});
    const mesh=new THREE.Mesh(geo,material);
    mesh.name=name;
    group.add(mesh);
  }
  const bounds=new THREE.Box3().setFromObject(group,true);
  const center=bounds.getCenter(v());
  group.children.forEach(mesh=>mesh.geometry.translate(-center.x,0,-center.z));
  return group;
}

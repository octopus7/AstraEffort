import * as THREE from 'three';

export const view=[.6,.97,1];

export function createProp(){
  const group=new THREE.Group();
  group.name='Cushion moss in fractured bluestone';
  let seed=30771;
  const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const span=(a,b)=>a+(b-a)*rand(),pick=a=>a[Math.floor(rand()*a.length)];
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
  const tint=(hex,k=1)=>new THREE.Color(hex).multiplyScalar(k);
  const TAU=Math.PI*2;

  // Periodic value noise at five scales. The stone shows tiny mineral
  // inclusions, the moss a fine, broken-up surface of pale leaf tips.
  function texture(plant){
    if(typeof document==='undefined')return null;
    const canvas=document.createElement('canvas');
    const size=512;
    canvas.width=canvas.height=size;
    const ctx=canvas.getContext('2d');
    let s=plant?87:1331;
    const r=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
    const field=new Float32Array(size*size);
    for(const [n,amplitude] of [[6,31],[13,16],[32,11],[95,16],[208,18]]){
      const values=new Float32Array(n*n);
      for(let i=0;i<values.length;i++)values[i]=r()-.5;
      for(let j=0;j<size;j++) {
        let u=j*n/size, y=Math.floor(u),next=(y+1)%n;
        u-=y;u=u*u*(3-2*u);
        for(let i=0;i<size;i++){
          let v=i*n/size,x=Math.floor(v),adj=(x+1)%n;
          v-=x;v=v*v*(3-2*v);
          field[j*size+i]+=amplitude*((1-u)*((1-v)*values[y*n+x]+v*values[y*n+adj])
            +u*((1-v)*values[next*n+x]+v*values[next*n+adj]));
        }
      }
    }
    const pixels=ctx.createImageData(size,size);
    for(let i=0;i<field.length;i++){
      const k=field[i];
      const f=222+k*(plant?1.74:1.03)+(r()-.5)*(plant?28:16);
      pixels.data.set([f+k*.21,f,f-k*.53,255],i*4);
    }
    ctx.putImageData(pixels,0,0);
    for(let i=0;i<(plant?9100:2800);i++){
      const x=r()*size,y=r()*size;
      ctx.fillStyle=i%3?'rgba(255,250,196,.44)':'rgba(68,70,43,.2)';
      ctx.beginPath();
      ctx.ellipse(x,y,plant?1.1:.7,1+r()*(plant?2:4),plant?r()*TAU:1.34+r()*.26,0,TAU);
      ctx.fill();
    }
    const map=new THREE.CanvasTexture(canvas);
    map.wrapS=map.wrapT=THREE.RepeatWrapping;map.colorSpace=THREE.SRGBColorSpace;
    map.anisotropy=4;
    return map;
  }
  const parts=[];
  function batch(name,roughness,map=null,twoSided=false,planar=false){
    const xyz=[],rgb=[],uv=[],id=[];
    const geo=new THREE.BufferGeometry();
    const mat=new THREE.MeshStandardMaterial({name,roughness,vertexColors:true,map,
      side:twoSided?THREE.DoubleSide:THREE.FrontSide});
    const mesh=new THREE.Mesh(geo,mat);mesh.name=name;group.add(mesh);
    const batch={
      vert(p,col,u=p.x*3,v=p.z*3){xyz.push(p.x,p.y,p.z);rgb.push(col.r,col.g,col.b);uv.push(u,v);return xyz.length/3-1;},
      tri(a,b,c){id.push(a,b,c);},
      quad(a,b,c,d){id.push(a,b,c,c,d,a);},
      finish(){
        geo.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
        geo.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
        geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
        geo.setIndex(id);geo.computeVertexNormals();
        if(planar){
          // Orthographic projection on the most face-on plane keeps mineral
          // flecks round on the cut sides as well as the sloping top.
          const flat=geo.toNonIndexed();
          const {position,uv}=flat.attributes;
          for(let i=0;i<position.count;i+=3){
            const p=V().fromBufferAttribute(position,i);
            const n=V().fromBufferAttribute(position,i+1).sub(p)
              .cross(V().fromBufferAttribute(position,i+2).sub(p));
            const x=Math.abs(n.x),y=Math.abs(n.y),z=Math.abs(n.z);
            for(let j=i;j<i+3;j++){
              const q=V().fromBufferAttribute(position,j);
              uv.setXY(j,(x>y&&x>z?q.z:q.x)*1.94,(y>=x&&y>=z?q.z:q.y)*1.94);
            }
          }
          mesh.geometry=flat;geo.dispose();
        }
      }
    };
    parts.push(batch);return batch;
  }
  const rock=batch('Bluestone • weathered mineral grain',.93,texture(false),false,true);
  const turf=batch('Velvet moss • damp skirt and sunlit crown',.98,texture(true));
  const leaf=batch('Star moss • young tips',.74,null,true);
  const stems=batch('Red-gold sporophyte stalks',.78);
  const pods=batch('Ochre spore capsules and papery caps',.59);

  // Three interlocking pieces, each with a different rake on its upper face.
  function slab(perimeter,cx,cz,h,sx,sz,gray) {
    const N=perimeter.length;
    const yAt=(x,z)=>h+sx*(x-cx)+sz*(z-cz);
    let prior;
    const knots=perimeter.map(([x,z],i)=>({
      x,z,w:span(.79,1.14),split:span(.29,.49),cut:i%4===1?span(.027,.048):span(.008,.023),
      edge:span(.77,1.23)
    }));
    const floor=rock.vert(V(cx,0,cz),tint(gray,.48));
    for(let r=0;r<=7;r++){
      const row=knots.map(({x,z,w,split,cut,edge},j)=>{
        const H=yAt(x,z);
        const d=[.024,.002,0,.004,0,.003,cut,cut+.011][r]*edge;
        const dx=(x-cx),dz=(z-cz),len=Math.hypot(dx,dz);
        const X=x-d*dx/len,Z=z-d*dz/len;
        const y=[0,.022*w,split*H,split*H+.004,split*H+.01,H-cut,H-.006*edge,yAt(X,Z)][r];
        const strength=[.32,.49,.74,.42,.79,1,1.18,1.02][r];
        const col=tint(gray,strength*(r===7?.63+.37*w:w));
        const seam=Math.min(Math.abs(Z+X*.23),Z>0?Math.abs(X-.45*Z-.072):1);
        const damp=Math.max(0,1-seam/.17);
        col.lerp(tint(0x4f594b),.74*damp);
        if(r===3)col.lerp(tint(0xb19975),.18);
        return rock.vert(V(X,y,Z),col,(X+Z*.58)*1.93,(Z+y*1.34)*1.93);
      });
      for(let j=0;j<N;j++){
        const k=(j+1)%N;
        if(r===0)rock.tri(floor,row[k],row[j]);
        else rock.quad(prior[j],prior[k],row[k],row[j]);
      }
      prior=row;
    }
    const top=rock.vert(V(cx,h,cz),tint(gray,1.08),(cx+cz*.58)*1.93,(cz+h*1.34)*1.93);
    for(let j=0;j<N;j++)rock.tri(top,prior[j],prior[(j+1)%N]);
  }
  slab([[-.488,.054],[-.37,.088],[-.28,.047],[-.18,.045],[-.141,.016],[-.066,.021],
    [.035,-.023],[.196,-.025],[.277,-.073],[.433,-.083],[.476,-.15],[.467,-.229],
    [.422,-.288],[.301,-.329],[.221,-.324],[.085,-.359],[-.157,-.349],
    [-.205,-.31],[-.342,-.312],[-.435,-.259],[-.497,-.158],[-.507,-.072]],-.014,-.152,.217,-.042,-.09,0x7c8688);
  slab([[-.457,.27],[-.39,.324],[-.308,.328],[-.267,.316],[-.232,.34],[-.052,.372],
    [.058,.357],[.125,.368],[.178,.317],[.161,.251],[.123,.188],[.126,.119],
    [.075,.069],[.042,.019],[-.07,.089],[-.159,.077],[-.287,.127],
    [-.398,.119],[-.478,.165]],-.15,.212,.161,.062,-.1,0x8a8380);
  slab([[.256,.337],[.396,.311],[.456,.273],[.493,.171],[.467,.115],[.475,.028],
    [.441,-.033],[.339,-.039],[.292,-.019],[.2,.011],[.137,.014],[.124,.05],
    [.182,.118],[.181,.201],[.228,.293]],.31,.141,.179,-.145,-.079,0x6f7c82);

  const palettes=[
    [0x233e2a,0x4b752b,0x8ea82f],
    [0x294733,0x376b39,0x639638],
    [0x293d2a,0x68862b,0xb1bf39],
    [0x304426,0x538437,0x7bb03d],
    [0x224437,0x3c7236,0x89a543]
  ];

  // Small rosettes break the outlines of the cushions, and turn outward
  // around their shoulders. Each blade has a folded keel and a pointed tip.
  function tuft(p,up,size,palette) {
    const side=V(0,0,1).cross(up).normalize(),along=up.clone().cross(side);
    const start=leaf.vert(p.clone().addScaledVector(up,-.007),tint(palette[1],.66));
    const angle=rand()*TAU;
    for(let i=0;i<6;i++){
      const a=angle+2.4*i,dx=side.clone().multiplyScalar(Math.cos(a)).addScaledVector(along,Math.sin(a));
      const w=up.clone().cross(dx);
      const l=size*span(.68,1.15);
      const top=p.clone().addScaledVector(up,l*(.64+i*.076)).addScaledVector(dx,l*(.78-i*.092));
      const mid=p.clone().lerp(top,.38).addScaledVector(up,.0018);
      const left=leaf.vert(mid.clone().addScaledVector(w,l*.178),tint(palette[2],.9));
      const right=leaf.vert(mid.clone().addScaledVector(w,-l*.178),tint(palette[2],.73));
      const tip=leaf.vert(top,tint(palette[2],1.3).lerp(tint(0xe5da66),.18));
      leaf.tri(start,left,right);leaf.tri(right,left,tip);
    }
  }
  function capsule(origin,H) {
    const direction=span(0,TAU);
    const side=V(Math.cos(direction),0,Math.sin(direction));
    const forward=V(-Math.sin(direction),0,Math.cos(direction));
    const lean=span(-.22,.45);
    function profile(batch,chain,sides){
      let last;
      for(let k=0;k<chain.length;k++){
        const [p,r,col]=chain[k];
        const axis=chain[Math.min(k+1,chain.length-1)][0].clone()
          .sub(chain[Math.max(k-1,0)][0]).normalize();
        const cross=axis.cross(forward).normalize();
        const ring=[];
        for(let j=0;j<sides;j++){
          const a=TAU*j/sides;
          ring.push(batch.vert(p.clone().addScaledVector(forward,r*Math.cos(a))
            .addScaledVector(cross,r*Math.sin(a)),tint(col,j%3?.97:1.15)));
        }
        if(last)for(let j=0;j<sides;j++){
          const next=(j+1)%sides;
          batch.quad(last[j],last[next],ring[next],ring[j]);
        }
        if(k===chain.length-1)for(let j=1;j<sides-1;j++)batch.tri(ring[0],ring[j],ring[j+1]);
        last=ring;
      }
    }
    const path=[];
    for(let i=0;i<5;i++){
      const t=i/4;
      path.push([origin.clone().addScaledVector(side,H*(t*lean+.27*t**3)).add(V(0,t*H,0)),
        .0021-t*.00067,[0x5e4020,0x924225,0xb15225,0xc35e2c,0xcb7538][i]]);
    }
    profile(stems,path,4);
    const tip=path[4][0],wide=span(.83,1.11),drop=span(-.15,.4);
    const head=[[0,0,.0017,0xb15929],[.004,.003,.0043,0x8b481f],[.011,.004,.0063,0xb56821],
      [.018,.004,.006,0xd0962d],[.021,.003,.005,0x8b481c],[.022,.0029,.00545,0xe9bd53],
      [.027,.002,.001,0xffdf79]];
    profile(pods,head.map(([x,y,r,c])=>[tip.clone().addScaledVector(side,x*wide)
      .add(V(0,(y+drop*x)*wide,0)),r*wide,c]),7);
  }

  function cushion(x,z,y,w,d,h,index,spores=0) {
    const pal=palettes[index],theta=span(0,TAU),size=Math.max(w,d);
    const cols=size>.077?18:12;
    const rings=size>.072?7:5;
    const top=turf.vert(V(x,y+h,z),tint(pal[2],1.02),(x+.29*y)*4.7,(z-.23*y)*4.7);
    let last;
    for(let j=1;j<=rings;j++) {
      const f=j/rings,a=f*2.29;
      const ring=[];
      for(let k=0;k<cols;k++){
        const b=k*TAU/cols+f*.14;
        const rad=Math.sin(a)*(1+.076*Math.cos(5*b+theta)+.11*Math.sin(3*b-theta)+span(-.037,.047));
        const px=x+Math.cos(b)*rad*w,pz=z-Math.sin(b)*rad*d;
        const py=y+h*(Math.cos(a)+span(-.057,.053)+.074*Math.sin(b*4+theta));
        const val=1.24*f;
        const c=val<.58?tint(pal[2]).lerp(tint(pal[1]),val/.58):
          tint(pal[1]).lerp(tint(pal[0]),Math.min(1,(val-.58)/.57));
        ring.push(turf.vert(V(px,py,pz),c.multiplyScalar(span(.89,1.11)),
          (px+py*.29)*4.7-h*1.363,(pz-py*.23)*4.7+h*1.081));
        if(j<rings*.73&&rand()<(size>.061?.275:.15)){
          const outward=V(Math.cos(b)*Math.sin(a),Math.cos(a)+.31,-Math.sin(b)*Math.sin(a)).normalize();
          tuft(V(px,py,pz),outward,Math.min(.017,size*.31)*span(.57,1.07),pal);
        }
      }
      for(let k=0;k<cols;k++){
        const n=(k+1)%cols;
        if(!last)turf.tri(top,ring[k],ring[n]);
        else turf.quad(last[k],ring[k],ring[n],last[n]);
      }
      last=ring;
    }
    const bottom=turf.vert(V(x,y-h*.86,z),tint(pal[0],.6));
    for(let k=0;k<cols;k++)turf.tri(bottom,last[(k+1)%cols],last[k]);
    for(let i=0;i<spores;i++){
      const t=TAU*i/spores+span(-.3,.3),r=span(.2,.65);
      capsule(V(x+w*Math.cos(t)*r,y+h*Math.sqrt(1-r*r)-.018,z+d*Math.sin(t)*r),span(.078,.131));
    }
  }
  // The three fingers follow the actual fissures between the stones.
  for(const a of [
    [-.474,.124,.14,.055,.056,.06,1],
    [-.411,.102,.162,.082,.071,.068,3,2],
    [-.34,.06,.184,.112,.133,.089,0,5],
    [-.241,.098,.169,.097,.113,.069,1],
    [-.189,.021,.19,.089,.089,.067,3,2],
    [-.107,.07,.173,.063,.081,.069,2],
    [-.018,.035,.183,.108,.124,.106,0,6],
    [.106,-.015,.184,.113,.106,.083,4],
    [.215,-.012,.181,.075,.074,.071,0,2],
    [.295,-.061,.167,.081,.067,.071,3],
    [.385,-.061,.146,.076,.051,.058,2],
    [.451,-.069,.126,.045,.042,.05,4],
    [.107,.085,.181,.081,.075,.064,1],
    [.143,.163,.163,.072,.095,.072,2,4],
    [.195,.225,.15,.103,.081,.065,0],
    [.182,.308,.126,.065,.092,.069,4,2],
    [.214,.353,.092,.062,.045,.049,0],
    [.197,.348,.054,.041,.048,.052,1],
    [.19,.373,.026,.044,.034,.028,3],
    [-.362,-.074,.215,.059,.083,.046,2],
    [-.304,-.132,.219,.035,.046,.038,3],
    [-.237,-.078,.206,.07,.071,.048,1],
    [-.227,.182,.158,.061,.059,.052,4],
    [-.296,.187,.147,.045,.048,.045,0],
    [-.169,.23,.15,.048,.053,.03,2],
    [-.128,.254,.151,.034,.035,.024,3],
    [.031,-.075,.203,.064,.062,.052,1],
    [.04,-.138,.207,.055,.049,.034,2],
    [.238,.094,.184,.062,.059,.048,3],
    [.301,.085,.171,.049,.038,.046,1],
    [.372,.018,.173,.04,.049,.028,0],
    [-.472,.149,.071,.043,.039,.067,1],
    [-.47,.162,.029,.042,.05,.033,3]
  ])cushion(...a);
  for(const [x,z,y] of [[-.177,.302,.148],[-.322,.234,.144],[-.257,.229,.144],
    [-.385,-.178,.228],[-.269,-.177,.229],[.087,-.198,.214],[.152,-.069,.198],
    [.347,.132,.168],[.314,.198,.169],[.134,.306,.149],[-.015,.142,.166]]){
    for(let i=0;i<3;i++){
      const r=span(.009,.024);
      cushion(x+span(-.025,.024),z+span(-.019,.02),y-.001,r,r*.78,r*.61,pick([1,2,3,0]));
    }
  }
  for(const b of parts)b.finish();
  const box=new THREE.Box3().setFromObject(group,true);
  const center=box.getCenter(V());
  for(const mesh of group.children)mesh.geometry.translate(-center.x,-box.min.y,-center.z);
  return group;
}

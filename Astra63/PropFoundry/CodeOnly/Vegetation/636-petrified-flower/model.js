import * as THREE from 'three';

// 석화된 거대 꽃. The whole plant, including the pollen, is fossil stone.
// Origin at the root crown, seated on y=0. All wind weights are rigid.
export const view=[.43,.49,1];
const V=(...p)=>new THREE.Vector3(...p);
const C=c=>new THREE.Color(c);
const TAU=2*Math.PI;
const lerp=(a,b,t)=>a+(b-a)*t;
const clamp=t=>Math.min(1,Math.max(t,0));
function gradient(stops,t){
  const s=clamp(t)*(stops.length-1),i=Math.min(stops.length-2,Math.floor(s));
  return C(stops[i]).lerp(C(stops[i+1]),s-i);
}
function random(seed) {
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
}

// Fine sediment streaks are deliberately quieter than the chiselled planes.
function strata(){
  const n=192,p=new Uint8Array(n*n*4);
  const rand=random(124);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const x=i/n*TAU,y=j/n*TAU;
    const r=5*x+2*y+.67*Math.sin(2*y-x)+.31*Math.cos(4*x+5*y);
    const a=Math.pow((1+Math.cos(r*2+.4*Math.sin(x*3)))*.5,13);
    const v=237+5*Math.sin(r)+6*Math.cos(x*2-y)-a*13+(rand()-.5)*11;
    const k=(j*n+i)*4;
    p[k]=v;p[k+1]=v;p[k+2]=v+2;p[k+3]=255;
  }
  const map=new THREE.DataTexture(p,n,n);
  map.name='Hairline mineral bedding';
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.magFilter=THREE.LinearFilter;
  map.minFilter=THREE.LinearMipmapLinearFilter;
  map.generateMipmaps=true;map.colorSpace=THREE.SRGBColorSpace;
  map.needsUpdate=true;
  return map;
}

// Patch rows follow growth, columns run across it. Keep the ragged stone
// cuts sharp and blend the normal a little on the long, folded surfaces.
class Batch{
  constructor(name,props={}){
    this.material=new THREE.MeshStandardMaterial({name,vertexColors:true,roughness:.86,...props});
    this.p=[];this.col=[];this.uv=[];this.indices=[];this.facets=[];
  }
  vertex(p,col,u,v){
    this.p.push(p.x,p.y,p.z);this.col.push(col.r,col.g,col.b);this.uv.push(u,v);
    return this.p.length/3-1;
  }
  tri(a,b,c,facets=1){
    this.indices.push(a,b,c);this.facets.push(facets);
  }
  sheet(points,colors,flip=false,facets=.48,offset=0){
    const rows=points.length,cols=points[0].length;
    const start=this.p.length/3;
    for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
      this.vertex(points[i][j],colors[i][j],offset+i/(rows-1),j/(cols-1)*.74);
      if(i&&j){
        const c=start+i*cols+j,a=c-cols-1,b=c-1,d=c-cols;
        if(flip){this.tri(a,c,b,facets);this.tri(a,d,c,facets);}
        else{this.tri(a,b,c,facets);this.tri(a,c,d,facets);}
      }
    }
  }
  cap(edge,center,col,flip=false){
    const h=this.vertex(center,col,.5,.5);
    const verts=edge.map((p,i)=>this.vertex(p,col,.5+.5*Math.cos(i*TAU/edge.length),.5+.5*Math.sin(i*TAU/edge.length)));
    for(let j=0;j<verts.length;j++){
      const a=verts[j],b=verts[(j+1)%verts.length];
      this.tri(h,flip?b:a,flip?a:b);
    }
  }
  finish(){
    const g=new THREE.BufferGeometry();
    for(const [name,data,size] of [['position',this.p,3],['color',this.col,3],['uv',this.uv,2]]){
      g.setAttribute(name,new THREE.Float32BufferAttribute(data,size));
    }
    g.setIndex(this.indices);g.computeVertexNormals();
    const out=g.toNonIndexed(),p=out.attributes.position,n=out.attributes.normal;
    const a=V(),b=V(),c=V(),normal=V();
    for(let j=0;j<p.count;j+=3){
      a.fromBufferAttribute(p,j);
      b.fromBufferAttribute(p,j+1).sub(a);
      c.fromBufferAttribute(p,j+2).sub(a);
      const face=b.cross(c).normalize();
      for(let k=j;k<j+3;k++){
        normal.fromBufferAttribute(n,k).lerp(face,this.facets[j/3]).normalize();
        n.setXYZ(k,normal.x,normal.y,normal.z);
      }
    }
    out.setAttribute('windWeight',new THREE.BufferAttribute(new Float32Array(p.count),1));
    g.dispose();
    const mesh=new THREE.Mesh(out,this.material);
    mesh.name=this.material.name;return mesh;
  }
}

// Barycentric placement keeps hairline faults on their folded host facets.
function surface(field,i,j){
  const r=Math.max(0,Math.min(field.length-1,i)),s=Math.max(0,Math.min(field[0].length-1,j));
  const a=Math.min(Math.floor(r),field.length-2),b=Math.min(Math.floor(s),field[0].length-2);
  const f=r-a,g=s-b,lo=field[a][b],hi=field[a+1][b+1];
  const mid=f>g?field[a+1][b]:field[a][b+1];
  return lo.clone().multiplyScalar(1-Math.max(f,g)).addScaledVector(mid,Math.abs(f-g)).addScaledVector(hi,Math.min(f,g));
}

export function createProp(){
  const root=new THREE.Group();root.name='석화된 거대 꽃';
  const rand=random(63626),jit=m=>(rand()-.5)*m*2;
  const rock=new Batch('Fossil slate and pale amethyst limestone',{map:strata()});
  const cut=new Batch('Oxidised fissures and pale broken rims',{roughness:.96,side:THREE.DoubleSide});
  const amber=new Batch('Honey calcite replacing the stamens',{roughness:.33,metalness:.08,emissive:0x783000,emissiveIntensity:.27});
  const ore=new Batch('Warm mineral seams',{emissive:0xff7a16,emissiveIntensity:.52,roughness:.54,side:THREE.DoubleSide});
  const axis=V(.12,.715,.69).normalize(),origin=V(.21,2.60,.18);
  const right=V(0,1,0).cross(axis).normalize(),top=axis.clone().cross(right);
  const polar=a=>right.clone().multiplyScalar(Math.cos(a)).addScaledVector(top,Math.sin(a));

  // A split is a dark wedge with one exposed bevel. Some seams carry amber.
  function fissure(field,path,width,lit=false){
    const cols=field[0].length,rows=field.length;
    const points=[],colors=[],seam=[],glints=[];
    let prev=V();
    for(let l=0;l<path.length-1;l++){
      const [a,b]=path[l],[c,d]=path[l+1];
      const n=Math.ceil(Math.max(Math.abs(c-a),Math.abs(d-b))*3.5);
      for(let k=l?1:0;k<=n;k++){
        const u=lerp(a,c,k/n),v=lerp(b,d,k/n);
        const i=Math.min(rows-1-.001,Math.max(.001,u)),j=Math.min(cols-1-.001,Math.max(.001,v));
        const deltaU=surface(field,i+.012,j).sub(surface(field,i-.012,j));
        const deltaV=surface(field,i,j+.012).sub(surface(field,i,j-.012));
        const normal=deltaU.cross(deltaV).normalize();
        const tangent=surface(field,u+.04*(c-a),v+.04*(d-b)).sub(surface(field,u-.04*(c-a),v-.04*(d-b))).normalize();
        const side=normal.clone().cross(tangent).normalize();
        if(prev.dot(side)<0)side.negate();
        prev=side;
        const p=surface(field,u,v).addScaledVector(normal,.0029);
        const w=width*(1-.87*(l+k/n)/(path.length-1))*(1+jit(.16));
        const scale=x=>p.clone().addScaledVector(side,x*w);
        points.push([scale(-.89),scale(.42),scale(.86)]);
        colors.push([C(0x383740),C(0x5d4a46),C(0xe4ceb0)]);
        if(lit){
          seam.push([scale(-.48).addScaledVector(normal,.002),scale(.12).addScaledVector(normal,.002)]);
          glints.push([C(0xf18b30),C(0xffdb6d)]);
        }
      }
    }
    cut.sheet(points,colors);if(lit)ore.sheet(seam,glints);
  }

  function trunk(line,radii,segments,stages,profile,flutes=0,hue=0){
    const curve=new THREE.CatmullRomCurve3(line);
    const rows=[],colors=[];
    for(let i=0;i<=stages;i++){
      const t=i/stages,p=curve.getPoint(t),T=curve.getTangent(t);
      const B=V(1,0,0).cross(T);
      if(B.lengthSq()<.015)B.copy(V(0,0,1).cross(T));
      B.normalize();
      const A=T.clone().cross(B).normalize();
      const j=Math.min(radii.length-2,Math.floor(t*(radii.length-1)));
      const radius=lerp(radii[j],radii[j+1],t*(radii.length-1)-j);
      const row=[],col=[];
      for(let s=0;s<segments;s++){
        const a=s*TAU/segments+t*flutes*.56;
        const ridge=(s%2===0?1:-1)*flutes;
        const r=radius*(1+ridge*.113+.064*Math.sin(3*a+4*t+hue)+jit(.053));
        const q=p.clone().addScaledVector(A,Math.cos(a)*r).addScaledVector(B,Math.sin(a)*r);
        q.y=Math.max(0,q.y);
        row.push(q);
        col.push(gradient(profile,t).multiplyScalar(1+jit(.13)+.17*ridge+.10*Math.cos(3*a+hue)));
      }
      row.push(row[0].clone());col.push(col[0].clone());rows.push(row);colors.push(col);
    }
    rock.sheet(rows,colors,false,.53,hue);
    rock.cap(rows[0].slice(0,-1),line[0],C(profile[0]));
    rock.cap(rows[stages].slice(0,-1),line.at(-1),C(profile.at(-1)),true);
    return rows;
  }
  const bole=trunk([V(0,0,0),V(-.067,.32,.023),V(-.198,.77,.025),V(-.154,1.37,-.11),V(.075,1.98,-.194),
    origin.clone().addScaledVector(axis,-.34),origin],
    [.329,.245,.197,.156,.151,.213,.302],16,19,[0x3a3c40,0x685f6b,0x605c68,0x717780],1);
  fissure(bole,[[4.3,1.15],[4.17,2.4],[4.8,3],[4.5,4.2],[5.42,6.4]],.032,true);
  fissure(bole,[[4.8,5],[6,4.86],[6.5,5.25],[8.35,5.1]],.014);
  fissure(bole,[[10.73,1.1],[10.9,1.74],[10.46,2.23],[10.61,3.68],[10.31,4.52],[10.42,5.71]],.034,true);
  fissure(bole,[[10.46,2.23],[11.3,2.46],[11.83,1.8],[12.81,1.98]],.019,true);
  fissure(bole,[[1.34,2.64],[2.09,2.15],[3.12,2.56],[3.64,1.89],[4.31,2.13]],.021,true);
  fissure(bole,[[6.83,1.21],[6.5,2.03],[6.78,2.48],[6.52,3.31],[7.11,4.46]],.026,true);
  fissure(bole,[[6.78,2.48],[7.31,2.59],[7.86,3.15],[8.62,2.9]],.013);
  for(let j=0;j<7;j++){
    const a=TAU*j/7+jit(.15),length=.67+jit(.15);
    const at=(r,h,turn=0)=>V(Math.cos(a+turn)*r-.043,h,Math.sin(a+turn)*r);
    const start=.29+jit(.10);
    trunk([at(.065,start),at(.225,.188,-.14),at(.37,.106,-.04),at(length*.86,.052,.08),at(length,0,.19)],
      [.16,.132,.103,.064,.016],8,6,[0x564c59,0x666562,0x454448],.72,j);
  }

  // A blade is a complete stone shell, with an underside and chipped end grain.
  function blade({frame,widths,width,depth,profile,offset,twist=.042,fracture=0,jag=.035,leaf=false,small=false}){
    const q=small?[-1,-.64,0,.64,1]:[-1,-.85,-.53,-.14,0,.15,.55,.86,1];
    const topRows=[],topCols=[],bottomRows=[],bottomCols=[];
    const steps=widths.length-1;
    const notch=fracture>0?(rand()<.5?2:6):-1;
    for(let i=0;i<=steps;i++){
      const t=i/steps,{p,side,up,forward}=frame(t);
      const shell=[],underside=[],color=[],dark=[];
      const shade=gradient(profile,t);
      const swell=Math.sin(t*Math.PI);
      for(let j=0;j<q.length;j++){
        const u=q[j],edge=Math.abs(u);
        const chip=i===steps&&j===notch;
        const clipped=fracture===2&&i===steps-1&&j===notch;
        const w=width*widths[i]*(1+jit(.041))*u;
        const bevel=edge>.99?.021:0;
        const curl=width*(leaf?.43:.26)*u*u*(.39+.61*swell);
        const rib=j===(q.length-1)*.5?depth*(leaf?.33:.12):0;
        const height=curl+rib+twist*u*(t+.13)-bevel+jit(.011);
        const tip=i===steps?jag*jit(.63)-(chip?.071:0):clipped?-.037:0;
        const lead=p.clone().addScaledVector(side,w).addScaledVector(forward,tip);
        const thick=depth*(.65+.39*swell-.24*edge)*(1+jit(.10));
        shell.push(lead.clone().addScaledVector(up,height));
        underside.push(lead.clone().addScaledVector(up,height-thick-rib*.75+bevel*.65));
        const plane=shade.clone().multiplyScalar(1+jit(.111)+.1*u+rib*5);
        if(edge>.82)plane.lerp(C(leaf?0x919e86:0xd9c6a5),edge>.99?.13:.22);
        if(chip)plane.multiplyScalar(.71);
        color.push(plane);
        dark.push(plane.clone().lerp(C(leaf?0x395259:0x645e75),.47).multiplyScalar(.76));
      }
      topRows.push(shell);topCols.push(color);
      bottomRows.push(underside);bottomCols.push(dark);
    }
    rock.sheet(topRows,topCols,false,.47,offset);
    rock.sheet(bottomRows,bottomCols,true,.62,offset);
    for(const j of [0,q.length-1]){
      const edge=topRows.map((row,i)=>[row[j],bottomRows[i][j]]);
      const col=topCols.map((row,i)=>[row[j].clone().multiplyScalar(.86),bottomCols[i][j]]);
      rock.sheet(edge,col,j===0,.87);
    }
    for(const i of [0,steps]){
      const cap=[topRows[i],bottomRows[i]];
      rock.sheet(cap,[topCols[i].map(c=>c.clone().multiplyScalar(.89)),bottomCols[i]],i===0,.85);
    }
    if(!small&&fracture){
      const n=notch===2?1:-1;
      const chaos=random(Math.floor(offset*9876543));
      const length=fracture===2?1.13:.68;
      const walk=chaos()*.8-.42;
      const pattern=[[steps,notch]];
      for(let j=1;j<=6;j++){
        const dx=(.45+.47*chaos())*length;
        const dy=(.21+.99*chaos())*(j%2?1:-1)+walk+.12;
        const [i0,j0]=pattern.at(-1);
        pattern.push([i0-dx,Math.min(7.76,Math.max(.24,j0+dy*n))]);
      }
      fissure(topRows,pattern,leaf?.022:.027,fracture===2);
      const [bi,bj]=pattern[3];
      if(chaos()<.72)fissure(topRows,[[bi,bj],[bi-.28,bj+.84*n],
        [bi+.06,bj+1.43*n],[bi-chaos(),bj+2.12*n]],.011);
    }
    return topRows;
  }
  // Sweeping veined leaves, already changed to muted green slate.
  function lance(points,width,roll,fracture,offset){
    const curve=new THREE.CatmullRomCurve3(points);
    const frame=t=>{
      const forward=curve.getTangent(t);
      const side=V(0,1,0).cross(forward).normalize().applyAxisAngle(forward,roll*(.2+.8*t));
      const up=forward.clone().cross(side).normalize();
      return {p:curve.getPoint(t),forward,up,side};
    };
    const stone=blade({frame,widths:[.16,.34,.59,.81,.98,1,.87,.63,.34,.075],width,depth:.098,
      profile:[0x303d45,0x3a5356,0x657f76,0x93937b],offset,leaf:true,fracture,twist:roll*.071,jag:.023});
    // The original vascular ribs are preserved as pale, raised mineral casts.
    const ribs=[],tones=[];
    for(let j=0;j<=28;j++){
      const t=j/28,u=.31+8.42*t,{up}=frame(u/9);
      const w=.49-.26*t;
      ribs.push([surface(stone,u,4-w),surface(stone,u,4).addScaledVector(up,.015*(1-t)+.004),surface(stone,u,4+w)]);
      const color=gradient([0x526460,0x9da988,0xc2bd8e],t);
      tones.push([color.clone().multiplyScalar(.75),color,color.clone().multiplyScalar(.81)]);
    }
    rock.sheet(ribs,tones);
    for(let n=0;n<3;n++)for(const side of [-1,1]){
      const start=1.63+n*1.57+side*.24;
      const rows=[],colors=[];
      for(let j=0;j<=12;j++){
        const t=j/12,u=start+1.92*t,v=4+side*(.18+3.18*Math.sin(t*1.34));
        const down=surface(stone,u-.035,v).sub(surface(stone,u+.035,v));
        const across=surface(stone,u,v-.035).sub(surface(stone,u,v+.035));
        const norm=down.cross(across).normalize();
        const p=surface(stone,u,v).addScaledVector(norm,.0028);
        const half=.128*(1-t)+.018;
        rows.push([surface(stone,u-half,v).addScaledVector(norm,-.0017),p.addScaledVector(norm,half*.034),
          surface(stone,u+half,v).addScaledVector(norm,-.0017)]);
        colors.push([C(0x637568),C(0x9ca984),C(0x506359)]);
      }
      rock.sheet(rows,colors,side>0);
    }
  }
  lance([V(-.17,.69,.03),V(-.61,.734,.145),V(-1.11,.935,.08),V(-1.54,1.14,-.115)],.347,-.64,2,.21);
  lance([V(-.15,.52,.021),V(.39,.695,.206),V(.94,.976,.098),V(1.39,1.015,-.21)],.354,.72,1,.42);
  lance([V(-.08,.264,.044),V(-.19,.445,.347),V(-.47,.545,.644),V(-.74,.397,.80)],.251,-.88,0,.9);
  lance([V(-.12,.38,-.02),V(-.41,.592,-.334),V(-.615,.913,-.63),V(-.559,1.08,-.903)],.251,.51,0,.12);

  // Seven sepals, seven outer tepals and a staggered inner whorl.
  for(let ring=0;ring<3;ring++){
    const count=ring===2?5:7;
    for(let j=0;j<count;j++){
      const a=TAU*j/count+[.41,-.057,.354][ring]+jit(.066);
      const r=polar(a),s=polar(a+Math.PI*.5);
      const extent=[.90,1.257,.828][ring]*(1+jit(.084));
      const lift=jit(.112);
      const position=t=>{
        const d=.107+extent*t;
        const y=ring===0?-.226-.15*t+.19*Math.sin(Math.PI*t):
          ring===1?-.096+.344*Math.sin(2.54*t)+lift*t-.086*t**6:
          .005+.42*Math.sin(1.94*t)+(.20+lift)*t;
        return origin.clone().addScaledVector(r,d).addScaledVector(axis,y)
          .addScaledVector(s,extent*(.118*t*t-.018*t));
      };
      const frame=t=>{
        const forward=position(t+.002).sub(position(t-.002)).normalize();
        const side=s.clone().addScaledVector(axis,.135*t);
        const up=forward.clone().cross(side).normalize();
        side.copy(up).cross(forward).normalize();
        return {p:position(t),forward,side,up};
      };
      const widths=ring===0?[.34,.67,.98,1,.63,.20]:
        ring===1?[.181,.36,.55,.72,.88,1,.97,.81,.587]:
        [.194,.375,.57,.765,.956,1,.94,.81,.378];
      const profile=ring===0?[0x464851,0x586964,0x778476,0x9f9a82]:
        ring===1?[0x41394e,0x5f5572,0x797892,0xa49fa6,0xc7bda9]:
        [0x644152,0x816368,0xa48787,0xbea48e,0xdac4a7];
      const fracture=ring===1?[1,2,0,1,2,0,2][j]:ring===2?[0,1,2,0,2][j]:0;
      blade({frame,widths,width:[.193,.46,.351][ring]*(1+jit(.067)),depth:[.091,.133,.108][ring],
        profile,offset:rand(),fracture,twist:.075+jit(.046),small:ring===0,jag:ring===0?.028:.056});
    }
  }
  // The inflorescence has recrystallised as short, faceted honey-coloured prisms.
  const heart=origin.clone().addScaledVector(axis,.196);
  trunk([origin.clone().addScaledVector(axis,.04),heart,origin.clone().addScaledVector(axis,.355)],
    [.26,.35,.229],15,5,[0x6d4740,0xb07845,0xefaa53],.4);
  function crystal(base,dir,height,width,k){
    const u=dir.clone().cross(right).normalize(),v=u.clone().cross(dir).normalize();
    const rows=[],colors=[],angle=rand()*TAU;
    const pal=k%3===1?[0x782f19,0xd46418,0xf49c22,0xffd46a]:[0x86401f,0xe47a18,0xffbb3c,0xffe196];
    for(const [t,w] of [[0,.73],[.29,1],[.74,.863],[.92,.45]]){
      const p=base.clone().addScaledVector(dir,height*t);
      const row=[],col=[];
      for(let j=0;j<6;j++){
        const a=angle+j*TAU/6;
        row.push(p.clone().addScaledVector(u,w*width*Math.cos(a)).addScaledVector(v,w*width*Math.sin(a))
          .addScaledVector(dir,jit(.014)));
        col.push(gradient(pal,t).multiplyScalar(.91+.2*Math.cos(a*2.6)+jit(.063)));
      }
      row.push(row[0]);col.push(col[0]);rows.push(row);colors.push(col);
    }
    amber.sheet(rows,colors,false,1);
    amber.cap(rows[0].slice(0,6),base,C(pal[0]));
    amber.cap(rows.at(-1).slice(0,6),base.clone().addScaledVector(dir,height).addScaledVector(u,.012),C(0xffe999),true);
  }
  for(let j=0;j<12;j++){
    const a=TAU*j/12+.29,radial=polar(a);
    crystal(heart.clone().addScaledVector(radial,.242),axis.clone().addScaledVector(radial,.65+jit(.29)).normalize(),.261+jit(.064),.063+jit(.009),j);
  }
  for(let j=0;j<6;j++){
    const radial=polar(TAU*j/6+.075);
    crystal(heart.clone().addScaledVector(radial,.138),axis.clone().addScaledVector(radial,.29).normalize(),.418+jit(.059),.076+jit(.012),j);
  }
  crystal(heart,axis,.557,.116,2);
  // A small outcrop of the same mineral is visible in a split at the root.
  const seedAt=V(.121,.191,.197);
  for(let i=0;i<5;i++){
    const a=i*TAU/5;
    const base=seedAt.clone().add(V(.068*Math.cos(a),.008,.042*Math.sin(a)));
    crystal(base,V(.37+.59*Math.cos(a),1,.4+.42*Math.sin(a)).normalize(),.19+jit(.053),.045+jit(.01),i+1);
  }
  for(const batch of [rock,cut,amber,ore])root.add(batch.finish());
  return root;
}

import * as THREE from 'three';

// 부서진 기둥 머리 • Ionic limestone capital. Shaft Ø 0.84 m, surviving abacus 1.80 × 1.50 m.
// The torn shaft sits on y=0. Both scroll faces are carved, with the impact at +X,+Z.
export const view = [.53,.423,1];

export function createProp() {
  const root=new THREE.Group();
  root.name='부서진 기둥 머리';
  const {cos,sin,PI,abs,min,max,exp}=Math, tau=PI*2;
  const v=(x,y,z)=>new THREE.Vector3(x,y,z);
  const hue=(a,b,f)=>new THREE.Color(a).lerp(new THREE.Color(b),f);
  const saturate=a=>max(0,min(1,a));
  const mottling=(x,y,z)=>.42*sin(x*13+y*11-z*3)+.35*cos(23*z-19*x+5*y)
    +.23*cos(x*49+y*43+z*22);
  function limestone(p,light=1,fracture=0) {
    const {x,y,z}=p, n=mottling(x,y,z);
    const tone=hue(0x727571,0xb6a68d,.57+.49*n);
    tone.lerp(new THREE.Color(0x626b41),saturate(.48*cos(x*6-z*3+y*7)+.32*n-.13));
    tone.lerp(new THREE.Color(0xc3af93),fracture);
    return tone.multiplyScalar(light*(.81+.15*y+.093*n));
  }
  function material(name,roughness) {
    const verts=[],colors=[],uvs=[],faces=[];
    function pt(p,k=1,f=0) {
      const c=k.isColor?k:limestone(p,k,f);
      verts.push(...p.toArray()); colors.push(c.r,c.g,c.b); uvs.push(p.x+.57*p.z,p.y-.64*p.z);
      return verts.length/3-1;
    }
    function tri(i,j,k,reverse=false) {
      if(reverse)faces.push(i,k,j); else faces.push(i,j,k);
    }
    function band(a,b,reverse=false,wrap=true) {
      for(let j=0; j<a.length-(wrap?0:1); ++j) {
        const k=(j+1)%a.length;
        tri(a[j],b[j],b[k],reverse); tri(a[j],b[k],a[k],reverse);
      }
    }
    function finish() {
      const g=new THREE.BufferGeometry();
      g.setIndex(faces);
      g.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
      g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(verts.length),3));
      g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
      g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
      g.computeVertexNormals();
      const m=new THREE.MeshStandardMaterial({name,roughness,vertexColors:true,side:THREE.DoubleSide});
      const mesh=new THREE.Mesh(g,m); mesh.name=name; root.add(mesh);
    }
    return {pt,tri,band,finish};
  }
  const stone=material('Weathered shell limestone',.86);
  const relief=material('Worn carved limestone',.78);
  const age=material('Moss, lichen and fissures',.96);
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i,tau*i/n));
  function cap(mat,row,p,k,rev=false) {
    const i=mat.pt(p,k);
    row.forEach((j,t)=>mat.tri(i,j,row[(t+1)%row.length],rev));
  }

  // The flute roots are chipped to different lengths, and expose a ragged underside.
  let last;
  const fractures=[.08,.173,.316,.219,.151,.068,0,.026,0,.089,.222,.135,.218,.113,.021,.036];
  for(const [t,r,flute,shade] of [[0,.374,.35,.85],[.045,.405,.7,1.12],[.12,.425,1,1],[.86,.422,1,.95],[.963,.423,.48,.81],[1,.425,0,.67]]) {
    const row=repeat(128,(i,a)=>{
      const lobe=(.5+.5*cos(16*a))**.44;
      const rough=.023*cos(i*9.11)+.013*cos(i*3.31);
      const chip=fractures[i>>3]+(fractures[((i>>3)+1)%16]-fractures[i>>3])*(i%8)/8;
      const y=max(0,(1-t)*max(0,chip+rough-.017)+.439*t);
      const rr=r-.039*flute*lobe+.005*sin(a*5)+rough*.45*(1-t);
      return stone.pt(v(rr*cos(a),y,rr*sin(a)),shade*(1-flute*lobe*.245),t<.1?.32:0);
    });
    if(last)stone.band(last,row);
    else cap(stone,row,v(0,.076,0),.68);
    last=row;
  }
  function collar(profile,n=64) {
    let old;
    for(const [y,r,k] of profile) {
      const row=repeat(n,(i,a)=>{
        const b=.003*sin(5*a)+.0022*cos(17*a+6*y);
        const crack=exp(-((a-1.03-.22*sin(24*y))**2)*430)*.034;
        return stone.pt(v((r+b-crack)*cos(a),y+b*.63,(r+b-crack)*sin(a)),k*(1-crack*12));
      });
      if(old)stone.band(old,row);
      old=row;
    }
    return old;
  }
  collar([[.417,.413,.67],[.431,.447,.96],[.443,.459,1.12],[.458,.459,.94],[.467,.45,.8],
    [.474,.427,.56],[.488,.426,.67],[.496,.457,.83],[.511,.483,1.11],[.543,.489,1.14],
    [.567,.47,.84],[.581,.461,.68],[.591,.493,1.04],[.607,.502,1.06],[.617,.482,.46],
    [.671,.504,.49],[.749,.538,.54],[.825,.552,.5],[.848,.584,.95],[.867,.604,1.07],
    [.882,.61,.92],[.892,.606,.72],[.9,.624,1.05],[.932,.624,.89],[1.017,.644,.75],[1.052,.659,.6]]);

  // Carve eggs, pointed tongues, and raised narrow rims around the echinus.
  for(let i=0;i<20;++i) {
    const angle=(i+.5)*tau/20;
    if(abs(cos(angle))>.73)continue;
    const local=(u,y,off,a=angle)=>{
      const rad=.505+.26*(y-.632)+off;
      return v(rad*cos(a)-u*sin(a),y,rad*sin(a)+u*cos(a));
    };
    let old;
    for(const [h,w,r] of [[0,.004,.003],[.16,.03,.021],[.45,.051,.034],[.74,.057,.043],[.88,.05,.039],[.98,.032,.021],[1,.006,.003]]) {
      const row=repeat(12,(j,a)=>relief.pt(local(w*cos(a),.632+.19*h,.009+r*sin(a)),.87+.2*sin(a)+.09*h));
      if(old)relief.band(old,row,true);
      old=row;
    }
    old=null;
    for(let j=0;j<=16;++j) {
      const a=PI*j/16;
      const row=repeat(7,(k,b)=>{
        const x=(.069+.01*cos(b))*cos(a), y=.833-(.209+.01*cos(b))*sin(a);
        return relief.pt(local(x,y,.025+.012*sin(b)),.87+.18*sin(b));
      });
      if(old)relief.band(old,row);old=row;
    }
    old=null;
    for (const [t,width,depth] of [[0,.002,.004],[.51,.014,.024],[.95,.023,.046],[1,.014,.02]]) {
      const row=[-1,0,1].map(l=>relief.pt(local(l*width,.628+.195*t,.005+depth*(1-.72*abs(l)),angle-PI/20),.81+.26*(1-abs(l))));
      if(old)relief.band(old,row,false,false);old=row;
    }
  }

  // One oblique shear passes through the abacus, the right bolster and its carving.
  function cut(x,y) {
    return .714-1.12*(x-.56)-1.32*(y-.8)+.033*sin(24*x+15*y)+.011*sin(52*x-37*y);
  }
  function worn(x,y,z) {
    const edge=cut(x,y);
    return v(x,y,min(z,edge-.007*max(0,.67-z)));
  }
  const bx=.57, by=.79;
  // Channel between scrolls and the bed behind it.
  for(const d of [-1,1]) {
    let old;
    for(const [y,z,k] of [[.838,.469,.6],[.89,.573,.74],[.904,.604,1],[.932,.609,.88],[.969,.592,.74],[1.055,.587,.71]]) {
      const row=repeat(19,(j)=>{
        const x=-.565+j*1.13/18;
        return stone.pt(worn(x,y+.024*x*x,d*z),k);
      });
      if(old)stone.band(old,row,d===1,false); old=row;
    }
  }
  // Carved roll follows a tapering, involute-like spiral back to the central eye.
  function scroll(path,d) {
    let old;
    for(let i=0;i<path.length;++i) {
      const [x,y,w]=path[i], p=path[max(0,i-1)], q=path[min(path.length-1,i+1)];
      const tangent=v(q[0]-p[0],q[1]-p[1],0).normalize();
      const row=[[-1,.588,.53],[-.85,.617,.68],[-.56,.639,1.07],[-.17,.641,1.11],
        [.21,.618,.68],[.54,.618,.72],[.71,.64,1.06],[.9,.642,1.14],[1,.587,.56]].map(([a,z,k])=>{
        const u=x-w*a*tangent.y,h=y+w*a*tangent.x;
        if(d>0 && z>cut(u,h)-.006)return null;
        return relief.pt(v(u,h,d*z),k);
      });
      if(old)for(let j=1;j<row.length;++j) {
        if(row[j-1]!=null && old[j-1]!=null && row[j]!=null)relief.tri(old[j-1],row[j-1],row[j],d<0);
        if(old[j-1]!=null && old[j]!=null && row[j]!=null)relief.tri(old[j-1],row[j],old[j],d<0);
      }
      old=row;
    }
  }
  for(const d of [-1,1]) {
    scroll(repeat(25,(i)=>[-bx+2*bx*i/24,1.015-.047*sin(i*PI/24)**2,.06]),d);
  }
  for(const side of [-1,1]) {
    const cx=side*bx;
    let old;
    const profile=[[0,.245,.88],[.017,.246,1.1],[.032,.222,.72],[.046,.217,.59],[.055,.235,1.07],[.069,.235,.87],[.082,.215,.72],[.18,.218,.86],[.29,.225,1],[.42,.247,.96],[.473,.254,.8],[.488,.241,.64],[.504,.26,1.07],[.523,.265,1],[.535,.249,.58],[.551,.26,.78],[.571,.274,1.08],[.598,.274,1.1],[.605,.263,1]];
    for(const [z,r,k] of [...profile.slice(1).reverse().map(([z,r,k])=>[-z,r,k]),...profile]) {
      const row=repeat(36,(j,a)=>{
        const rr=r+(abs(z)<.6?.002*cos(9*a+z*4):0)+(abs(z)>.09 && abs(z)<.49?.006*Math.cos(24*a):0);
        const x=cx+rr*cos(a),y=by+rr*sin(a);
        const nz=z>0?z*worn(x,y,.605).z/.605:z;
        return stone.pt(v(x,y,nz),k,z>cut(x,y)?.38:0);
      });
      if(old)stone.band(old,row,true);old=row;
    }
    for(const d of [-1,1]) {
      old=null;
      for(const [r,z,k] of [[.021,.655,1.16],[.033,.651,1.08],[.042,.621,.92],[.05,.608,.63],[.09,.608,.77],[.132,.608,.69],[.17,.608,.77],[.205,.608,.71],[.237,.607,.78],[.263,.605,.93]]) {
        const row=repeat(36,(i,a)=>{
          const x=cx+r*cos(a),y=by+r*sin(a);
          const broken=d>0 && cut(x,y)<z;
          return stone.pt(worn(x,y,d*z),broken?.91+.14*sin(i*4+r*213):k,broken?.46:0);
        });
        if(old)stone.band(old,row,d<0);
        else cap(stone,row,worn(cx,by,d*.658),1.07,d<0);
        old=row;
      }
      const curve=[];
      for(let j=0;j<=72;++j) {
        const t=j/72, r=.225-.181*t, a=t*tau*1.66;
        curve.push([cx+side*r*sin(a),by+r*cos(a),.056-.013*t]);
      }
      scroll(curve,d);
    }
  }

  // Irregular broken perimeter. Retain the hand-cut chamfers on intact parts only.
  const rim=[[-.855,.748],[-.729,.746],[-.695,.716],[-.636,.747],[-.398,.75],[-.314,.75],
    [-.282,.725],[-.256,.748],[-.119,.749],[.07,.745],[.128,.718],
    [.176,.657],[.152,.581],[.274,.536],[.367,.478],[.407,.39],[.554,.328],
    [.613,.245],[.58,.179],[.734,.167],[.775,.09],[.901,.055],
    [.9,-.17],[.881,-.238],[.899,-.266],[.896,-.609],[.872,-.715],[.804,-.747],
    [.58,-.746],[.471,-.73],[.423,-.747],[.09,-.744],[-.24,-.749],[-.54,-.748],
    [-.618,-.71],[-.743,-.748],[-.859,-.739],[-.893,-.69],[-.896,-.398],[-.879,-.312],
    [-.899,-.291],[-.899,.033],[-.894,.37],[-.865,.45],[-.893,.515],[-.897,.69]];
  let lower,top;
  const levels=[[1.011,.091,.67],[1.039,.066,.91],[1.052,.066,.95],[1.067,.084,.57],
    [1.079,.083,.63],[1.095,.042,.98],[1.119,.024,1.09],[1.126,.002,.91],
    [1.156,.002,1.01],[1.217,.001,.97],[1.242,.009,1.05],[1.266,.036,1.14]];
  levels.forEach(([h,inset,k],l)=>{
    const row=rim.map(([x,z],i)=>{
      const fractured=i>=10&&i<=21;
      let a=x*(1-inset/.89), b=z*(1-inset/.75), y=h;
      if(fractured) {
        const t=(h-1.011)/.255;
        const u=t+.184*sin(9*i+.41)*sin(PI*t);
        y=1.011+.255*u;
        a=x+(i===21?-.01:.053*(1-u))+.028*sin(PI*u)*cos(11*i);
        b=min(.746,z+.151*(1-u)+.042*sin(PI*u)*sin(4*i));
      }
      if(l===10 || l===11) {
        const chipped=[2,6,23,29,34,39,43].includes(i);
        if(chipped) {
          a*=.98;b*=.972;
          if(l===10)y-=.062;
        }
      }
      if(l===levels.length-1)y=1.266;
      return v(a,y,b);
    });
    if(lower) {
      row.forEach((p,i)=>{
        const j=(i+1)%row.length, isRough=i>=10&&i<21;
        const f=isRough?.51:0;
        const swatch=(q,n)=>stone.pt(q,isRough?.84+.20*cos(4*i)+.11*sin(7*i-l*.41):n,f);
        const a=swatch(lower[i],levels[l-1][2]),b=swatch(lower[j],levels[l-1][2]),c=swatch(p,k),d=swatch(row[j],k);
        stone.tri(a,b,c);stone.tri(b,d,c);
      });
    } else cap(stone,row.map(p=>stone.pt(p,.65)),v(0,1.011,0),.58,true);
    lower=row;top=row;
  });
  // Chiselled dowel pocket and small residual tooling facets across the upper bearing face.
  const corners=[[-.1,.104],[.1,.104],[.1,-.104],[-.1,-.104]];
  const aperture=corners.map(([x,z])=>v(x,1.266,z));
  const points2D=a=>a.map(p=>new THREE.Vector2(p.x,p.z));
  const tris=THREE.ShapeUtils.triangulateShape(points2D(top),[points2D(aperture)]);
  const pts=[...top,...aperture];
  function topTri(a,b,c,depth) {
    if(!depth) {
      stone.tri(stone.pt(a),stone.pt(b),stone.pt(c),v(0,0,0).subVectors(b,a).cross(c.clone().sub(a)).y<0);
      return;
    }
    const p=a.clone().lerp(b,.5),q=b.clone().lerp(c,.5),r=c.clone().lerp(a,.5);
    topTri(a,p,r,depth-1);topTri(p,b,q,depth-1);topTri(q,c,r,depth-1);topTri(p,q,r,depth-1);
  }
  for(const [i,j,k] of tris)topTri(pts[i],pts[j],pts[k],2);
  last=null;
  for(const [h,s,k] of [[1.266,1,.95],[1.247,.83,.77],[1.158,.82,.32],[1.146,.7,.19]]) {
    const row=corners.map(([x,z])=>stone.pt(v(x*s,h,z*s),k));
    if(last)stone.band(last,row,true);
    last=row;
  }
  cap(stone,last,v(0,1.146,0),.2);

  function split(path,axis,width) {
    let old;
    path.forEach(([x,y,z],i)=>{
      const t=i/(path.length-1),p=v(x,y,z);
      const row=[[-1.35,0xc1b296],[-.9,0x685e50],[-.64,0x483e35],[.59,0x514a40],[1,0x82765f]]
        .map(([u,c])=>age.pt(p.clone().addScaledVector(axis,u*width*(1-.93*t)),new THREE.Color(c)));
      if(old)age.band(old,row,false,false);
      old=row;
    });
  }
  const up=1.267;
  split([[.401,up,.391],[.281,up,.323],[.185,up,.34],[.114,up,.281],[-.025,up,.268],
    [-.104,up,.17],[-.147,up,.19],[-.21,up,.093],[-.302,up,.049],[-.293,up,-.064]],v(.46,0,-1),.022);
  split([[-.288,up,.682],[-.266,up,.603],[-.284,up,.545],[-.23,up,.4],[-.227,up,.307],[-.14,up,.216]],v(1,0,.2),.017);
  split([[.118,up,.289],[.072,up,.179],[.091,up,.103]],v(1,0,0),.008);
  split([[.637,up,-.711],[.61,up,-.58],[.53,up,-.49],[.56,up,-.374],[.508,up,-.31]],v(1,0,.1),.013);
  split([[-.314,1.244,.743],[-.355,1.209,.752],[-.343,1.168,.752],[-.391,1.129,.752]],v(1,0,0),.012);

  // Patches of moss collect on the damp, unbroken shoulders.
  function moss(x,y,z,rx,rz,seed,onFace=false) {
    const place=(u,h,w)=>onFace?v(x+u,y-w,z+h):v(x+u,y+h,z+w);
    const size=min(1,(rx+rz)*6);
    const center=age.pt(place(0,.029*size,0),hue(0x425828,0x8a9b36,.53+.36*cos(seed)));
    let old;
    for(const [s,h] of [[.53,.024],[.94,.006],[1,-.005]]) {
      const row=repeat(15,(i,a)=>{
        const r=s*(1+.18*cos(seed+a*5)+.11*sin(a*3-seed)+.08*cos(i*5));
        const p=place(rx*r*cos(a),size*(h+.005*cos(i*7+seed)),rz*r*sin(a));
        return age.pt(p,hue(0x3b4c25,0x8fa33c,.16+.14*sin(i*4+seed)+h*24));
      });
      if(old)age.band(old,row,true);
      else row.forEach((a,i)=>age.tri(center,row[(i+1)%row.length],a));
      old=row;
    }
  }
  [[-.665,.485,.128,.109],[-.553,.53,.105,.055],[-.752,.375,.079,.09],
    [-.51,.587,.037,.044],[-.653,.609,.064,.032],[-.613,.349,.042,.047],
    [-.71,.257,.04,.044],[-.371,.482,.038,.021],[-.437,.57,.031,.023],
    [-.48,-.504,.13,.106],[-.374,-.564,.093,.051],[-.475,-.362,.06,.048],
    [-.308,-.576,.055,.045],[.604,-.552,.138,.088],[.694,-.473,.068,.069],
    [.537,-.457,.058,.038],[.419,-.493,.027,.025]].forEach(([x,z,a,b],i)=>moss(x,1.266,z,a,b,i*21));
  [[-.63,.639,.112,.081],[-.588,.695,.064,.04],[-.491,.653,.06,.051],[-.437,.704,.035,.023],
   [-.475,.711,.04,.032],[-.378,.631,.021,.019]].forEach(([x,z,a,b],i)=>moss(x,1.266,z,a,b,i+43));
  [[-.61,1.219,.072,.036],[-.556,1.235,.034,.024],[-.626,1.167,.036,.032],[-.555,1.181,.02,.018],
   [-.463,1.225,.041,.028],[-.446,1.188,.024,.017]].forEach(([x,y,a,b],i)=>moss(x,y,.746,a,b,i+67,true));
  stone.finish();relief.finish();age.finish();
  return root;
}

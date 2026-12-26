import * as THREE from 'three';

// 낡은 식탁 • a farmhouse trestle table. Feet rest at y = 0, the boards
// reach y = 0.78 m. Place dishes on the level part between the worn edges.
export const view=[.57,.394,1];

export function createProp() {
  const table=new THREE.Group();
  table.name='낡은 식탁';
  const {sin,cos,PI,max,min,floor,abs}=Math,TAU=PI*2;
  const clamp=x=>min(1,max(0,x)),mix=(a,b,t)=>a+(b-a)*t;
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  let state=0x134aaf;
  const rng=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  const rand=(lo,hi)=>mix(lo,hi,rng());
  function lattice(cols,rows) {
    const data=Float32Array.from({length:cols*rows},rng);
    return (u,v)=>{
      const x=(u+4)*cols,y=(v+4)*rows;
      const i=floor(x),j=floor(y),dx=x-i,dy=y-j;
      const l=i%cols,r=(i+1)%cols,a=(j%rows)*cols,b=((j+1)%rows)*cols;
      const t=dx*dx*(3-2*dx);
      return mix(mix(data[a+l],data[a+r],t),mix(data[b+l],data[b+r],t),dy*dy*(3-2*dy));
    };
  }
  function image(name,w,h,bytes) {
    const tex=new THREE.DataTexture(new Uint8Array(bytes.buffer),w,h,THREE.RGBAFormat);
    tex.name=name;tex.colorSpace=THREE.SRGBColorSpace;
    tex.generateMipmaps=true;tex.magFilter=THREE.LinearFilter;tex.minFilter=THREE.LinearMipmapLinearFilter;
    tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
    tex.needsUpdate=true;
    return tex;
  }
  // Long split fibres, broad honey-coloured streaks and small elliptical
  // knots. The boards share the same grain on their front and underside.
  function grain(top) {
    const w=top?960:480,h=top?448:192,p=new Uint8ClampedArray(4*w*h);
    const swell=lattice(6,6),rough=lattice(14,26),ribbons=lattice(7,top?88:42);
    const sharp=lattice(25,top?164:77),stain=lattice(9,9);
    const knots=top?[[.121,.162,.035,.049],[.825,.092,.024,.019],[.405,.393,.036,.031],
      [.735,.614,.019,.027],[.238,.689,.048,.037],[.590,.897,.031,.035],
      [.33,.821,.023,.023],[.916,.34,.022,.035]]:[[.23,.755,.033,.055],[.61,.21,.062,.070],[.793,.604,.023,.036]];
    const rings=[[.326,.625,.051,1.40],[.337,.641,.051,.64],[.694,.171,.047,1.18]];
    for(let j=0;j<h;j++) for(let i=0;i<w;i++) {
      const u=i/w,v=j/h;
      const q=rough(u,v),spot=stain(u,v);
      let y=v+(.036*swell(u,v)+.009*q)*(top?1:1.85),knot=0;
      for(const [cx,cy,a,b] of knots) {
        if(abs(u-cx)>a*3||abs(v-cy)>b*3) continue;
        const dx=(u-cx)/a,dy=(v-cy)/b,d=dx*dx+dy*dy;
        if(d>8) continue;
        y+=.84*dy*b*(1-d/8)**4;
        const rr=Math.sqrt(d);
        knot+=(.18*sin(rr*23+.5*q)-.10)*clamp(1.52-rr)-.36*clamp(1-rr*3.1);
      }
      const band=ribbons(u,y),fine=sharp(u,y);
      const growth=sin(TAU*y*(top?63:34)+1.55*band+1.9*q);
      const split=clamp((growth-.81)*7)*clamp((.59-band)*5);
      let f=.79+.21*band+.106*fine+.058*spot+.055*growth-.136*split+knot;
      if(top) {
        f+=[.028,-.084,.019,-.051][min(3,floor(v*4))]+.055*cos(9*u+16*v);
        f-=clamp(1-min(u,1-u)*15)*(.16+.07*q);
        f-=clamp(1-abs(.50-(4*v%1))/.40)*clamp((spot-.63)*7)*.13;
        for(const [x0,y0,r,s] of rings) {
          const x=(u-x0)*2,b=(v-y0)*.96;
          if(abs(x)>.06||abs(b)>.06) continue;
          const d=abs(Math.sqrt(x*x+b*b)-r+(fine-.5)*.002);
          f-=s*clamp(1-d/.0057)*(.277+sin(x*112+b*7)*.119);
        }
        const handWear=clamp(1-min(v-.03,.97-v)*17);
        f+=.094*handWear*(.48+spot);
      }
      const index=4*(j*w+i);
      const streak=q*.47+spot*.53;
      p[index]=(top?142:119)*f+11*streak;
      p[index+1]=(top?85:64)*f+12*streak;
      p[index+2]=(top?45:33)*f+12*streak;
      p[index+3]=255;
    }
    if(top) {
      function mark(points,r,dark) {
        for(let j=0;j<points.length-1;j++) {
          const [x0,y0]=points[j],[x1,y1]=points[j+1];
          const n=Math.ceil(860*Math.hypot(x1-x0,y1-y0));
          for(let i=0;i<=n;i++) {
            const x=(mix(x0,x1,i/n)/2+.5)*w;
            const y=(mix(y0,y1,i/n)/.96+.5)*h;
            const width=r*(1-((i/n+j)/(points.length-1))*.94);
            for(let a=floor(x)-3;a<=x+3;a++) for(let b=floor(y)-3;b<=y+3;b++) {
              if(a<0||b<0||a>=w||b>=h) continue;
              const delta=Math.hypot(a-x,b-y);
              const ink=clamp(width+.52-delta);
              const worn=clamp(.77-abs(delta-width-.50))*(b>y?.39:.05);
              const k=4*(b*w+a);
              for(let m=0;m<3;m++) p[k+m]=mix(mix(p[k+m],dark[m],ink*.74),[214,151,85][m],worn);
            }
          }
        }
      }
      const fissure=[54,26,14];
      mark([[.989,.315],[.929,.314],[.884,.309],[.82,.316],[.762,.311],[.699,.316],[.651,.310],[.594,.314]],2.65,fissure);
      mark([[.80,.315],[.733,.328],[.692,.328]],.97,fissure);
      mark([[-.996,-.122],[-.902,-.128],[-.865,-.124],[-.810,-.133],[-.771,-.129],[-.706,-.137],[-.65,-.129]],2.12,fissure);
      mark([[.987,-.370],[.936,-.370],[.89,-.373],[.876,-.372]],1.39,fissure);
      mark([[-.987,.046],[-.932,.038],[-.866,.041]],1.55,fissure);
      for(let i=0;i<18;i++) {
        const x=rand(-.86,.88),z=rand(-.356,.356),a=rand(-1,1);
        const len=rand(.026,.101);
        for(let j=0;j<2;j++) {
          const d=rand(-.013,.013);
          mark([[x+d,z],[x+d+len,z+len*a+d*.67]],rand(.38,.93),[121,74,43]);
        }
      }
    }
    return image(top?'Stained and mended oak boards':'Dark rubbed oak stock',w,h,p);
  }
  function rings() {
    const n=160,p=new Uint8ClampedArray(n*n*4);
    const grain=lattice(8,5);
    for(let j=0;j<n;j++) for(let i=0;i<n;i++) {
      const x=i/n-.33,y=j/n+.57;
      const r=Math.sqrt(x*x+y*y*.48)+.013*grain(x,y);
      const a=.88+.120*sin(59*r)+.089*cos(136*r)+.112*grain(x,y);
      const k=(n*j+i)*4;
      p[k]=144*a;p[k+1]=85*a;p[k+2]=47*a;p[k+3]=255;
    }
    return image('Sawn annual growth rings',n,n,p);
  }
  const batches=[];
  function stock(name,color,roughness,map=null,metalness=0) {
    const material=new THREE.MeshStandardMaterial({name,color,roughness,map,metalness,vertexColors:true});
    const b={p:[],uv:[],col:[],idx:[],material};
    batches.push(b);return b;
  }
  const plain=grain(false);
  const boards=stock('Worn honey oak tabletop',0xffffff,.71,grain(true));
  const timber=stock('Aged walnut trestles',0xffffff,.76,plain);
  const cut=stock('Exposed oak end grain',0xffffff,.87,rings());
  const keys=stock('Walnut butterfly keys and wedges',0xb59585,.76,plain);
  const iron=stock('Blackened clinch nails',0x51473e,.56,null,.69);
  function add(b,p,u,v,k=1) {
    b.p.push(p.x,p.y,p.z);b.uv.push(u,v);b.col.push(k,k,k);return b.p.length/3-1;
  }
  function patch(b,a,c,d,e,flip=false) {
    if(flip) b.idx.push(a,d,c,c,d,e);
    else b.idx.push(a,c,d,d,c,e);
  }

  // Rectangular section with a worn arris and small end chamfers. Local X
  // is the run of the grain. Local Y and Z describe the cut section.
  const along=(x,y,z)=>V(x,y,z);
  const across=(x,y,z)=>V(-z,y,x);
  const upright=(x,y,z)=>V(-y,x,z);
  function rail(center,axis,sections,brightness=1,mat=timber) {
    const phase=rng(),offset=rng();
    const rings=sections.map(([x,lo,hi,w,b=.009,k=1])=>{
      const profile=[[lo+b,-w,.65],[hi-b,-w,.94],[hi,-w+b,1.12],[hi,w-b,1.17],
        [hi-b,w,.96],[lo+b,w,.91],[lo,w-b,.69],[lo,-w+b,.63]];
      return profile.map(([y,z,l])=>[axis(x,y,z).add(center),phase+x/1.31,offset+(y+z*.56)/.449,l*k*brightness]);
    });
    for(let j=0;j<8;j++) {
      const next=(j+1)%8;
      for(let i=0;i<rings.length;i++) {
        const n=add(mat,...rings[i][j]);
        add(mat,...rings[i][next]);
        if(i) patch(mat,n-2,n-1,n,n+1);
      }
    }
    for(const end of [0,1]) {
      const ring=rings[end?rings.length-1:0],off=cut.p.length/3;
      for(let j=0;j<8;j++) {
        const a=(j-2.5)*TAU/8;
        add(cut,ring[j][0],.5+.42*cos(a),.5+.42*sin(a),brightness*.84);
      }
      for(let j=1;j<7;j++) {
        if(end) cut.idx.push(off,off+j,off+j+1);
        else cut.idx.push(off,off+j+1,off+j);
      }
    }
  }
  function block(center,size,axis=along,b=.008,k=1,mat=timber) {
    const a=size[0]/2,h=size[1]/2,w=size[2]/2,r=b*.65;
    rail(center,axis,[[-a,-h+r,h-r,w-r,b,.86],[-a+r,-h,h,w,b],[a-r,-h,h,w,b],
      [a,-h+r,h-r,w-r,b,.88]],k,mat);
  }

  // The four tops are level; their side edges wander a little with the
  // grain. Broader, rubbed chamfers on the outside take the light.
  const heights=[.779,.777,.780,.778];
  const step=.225;
  for(let board=0;board<4;board++) {
    const h=heights[board],a=board*step-.45,edge=board===0||board===3;
    const left=-.978+rand(-.006,.004),right=.978+rand(-.004,.006);
    const rows=[];
    const xs=[left,left+.012];
    for(let i=1;i<=42;i++) xs.push(mix(left,right,i/43));
    xs.push(right-.013,right);
    for(let i=0;i<xs.length;i++) {
      const x=xs[i],end=i===0||i===xs.length-1;
      const drift=v=>.0019*sin(x*8+v*4)+.0013*cos(15*x+v);
      const chip=clamp(1-abs(x+.304)/.043)*.011+clamp(1-abs(x-.523)/.092)*.005;
      const b0=a+.0013+drift(board)+(board===0?.003*sin(x*14):0);
      const b1=a+step-.0013+drift(board+1)-(board===3?chip:0);
      const l=board===0?rand(.008,.013):.0038;
      const r=board===3?rand(.008,.014):.0039;
      const y=h-(end?.010:0);
      const bottom=.703+(end?.009:0)+.0015*sin(x*8+board*2);
      const sec=[
        [b0,bottom+.006,.67],[b0,y-l,board===0?.98:.64],[b0+l,y,edge?1.14:1.08],
        [b1-r,y,1.08],[b1,y-r,board===3?1.01:.69],[b1,bottom+.006,.72],
        [b1-.007,bottom,.53],[b0+.007,bottom,.50]
      ];
      rows.push(sec.map(([z,sy,k])=>{
        const dx=end?sin(62*z+board)*.0022:0;
        return [V(x+dx,sy,z),(x+dx)*.5+.5,z/.96+.5,k];
      }));
    }
    for(let j=0;j<8;j++) {
      const next=(j+1)%8;
      for(let i=0;i<rows.length;i++) {
        const pts=rows[i];
        const v=boards.p.length/3;
        for(const q of [j,next]) {
          const [p,u,z,k]=pts[q];
          const side=j===0||j===4;
          const level=side?(p.y-.704)*.93+z:k;
          const light=(j===1||j===3)?1.20:1;
          add(boards,p,u,side?level:z,k*light);
        }
        if(i) patch(boards,v-2,v-1,v,v+1);
      }
    }
    for(const end of [0,1]) {
      const pts=rows[end?rows.length-1:0],start=cut.p.length/3;
      for(const [v] of pts) add(cut,v,(v.z-a)/step,(v.y-.701)/.08,.97);
      for(let j=1;j<7;j++) {
        if(end) cut.idx.push(start,start+j,start+j+1);
        else cut.idx.push(start,start+j+1,start+j);
      }
    }
  }

  // Turned baluster supports, thick enough for the shouldered tenons. The
  // darker throats are the parts of the finish that hands seldom touch.
  function post(x) {
    const profile=[
      [.267,.089,.62],[.283,.092,.78],[.292,.096,1.17],[.306,.096,1.13],
      [.312,.089,.93],[.317,.072,.66],[.328,.070,.88],[.338,.079,1.18],
      [.353,.092,1.07],[.374,.097,1.10],[.394,.096,1.04],[.422,.087,1.03],
      [.454,.069,.94],[.491,.054,.92],[.521,.053,.87],[.536,.059,.74],
      [.542,.068,1.10],[.548,.068,1.25],[.553,.062,.68],[.562,.066,.74],
      [.579,.080,.92],[.588,.089,1.13],[.604,.089,.93],[.612,.075,.59]
    ];
    const n=24,phase=rng();
    let prev;
    for(const [y,r,k] of profile) {
      const first=timber.p.length/3;
      for(let j=0;j<=n;j++) {
        const a=TAU*j/n;
        add(timber,V(x+r*sin(a),y,r*cos(a)),y*.85+phase,j/n,k*(.98+.075*cos(3*a)));
        if(j&&prev!==undefined) patch(timber,prev+j-1,prev+j,first+j-1,first+j);
      }
      prev=first;
    }
  }
  const reflect=half=>[...half.slice(1).reverse().map(([x,...rest])=>[-x,...rest]),...half];
  const span=.647;
  for(const end of [-1,1]) {
    const x=end*span;
    rail(V(x,0,0),across,reflect([
      [0,.053,.168,.096,.012],[.103,.049,.168,.096,.012],[.139,.044,.152,.092,.012],
      [.188,.036,.128,.081,.011],[.233,.022,.116,.077,.011],[.253,.007,.112,.076,.009],
      [.271,0,.111,.078,.009],[.337,0,.111,.078,.009],[.356,.005,.109,.076,.009],
      [.378,.029,.099,.072,.009],[.389,.044,.084,.062,.008,.93]
    ]),.91);
    block(V(x,.212,0),[.146,.193,.194],upright,.011,.86);
    block(V(x,.165,0),[.032,.207,.207],upright,.008,1.05);
    post(x);
    block(V(x,.623,0),[.058,.194,.181],upright,.01,.92);
    rail(V(x,0,0),across,reflect([
      [0,.613,.707,.080,.009],[.104,.612,.707,.080,.009],[.149,.617,.707,.079,.009],
      [.187,.632,.707,.076,.008],[.217,.649,.707,.074,.008],[.284,.66,.707,.073,.008],
      [.353,.66,.707,.073,.009],[.384,.67,.707,.068,.008],[.397,.683,.701,.062,.004]
    ]),.89);
    // The wedge is driven through the protruding end of the central rail.
    block(V(end*.770,.216,0),[.143,.077,.077],along,.006,.86);
    rail(V(end*.781,0,0),upright,[
      [.146,-.009,.009,.024,.003],[.152,-.011,.011,.025,.003],
      [.297,-.020,.020,.033,.004],[.302,-.016,.016,.029,.003]
    ],1.08,keys);
  }
  block(V(0,.216,0),[1.128,.106,.108],along,.010,.79);
  // Short splayed knees stiffen the table under the long edges.
  for(const end of [-1,1]) {
    const ax=end*.350,bx=end*.611,ay=.664,by=.504;
    const len=Math.hypot(bx-ax,by-ay),dx=(bx-ax)/len,dy=(by-ay)/len;
    const local=(a,b,c)=>V(dx*a-dy*b,dy*a+dx*b,c);
    block(V((ax+bx)/2,(ay+by)/2,0),[len,.061,.068],local,.008,.88);
  }
  block(V(0,.674,0),[1.285,.062,.103],along,.006,.78);

  // Hand-forged heads sunk into the planks. The head rims catch just
  // enough light to set the dark iron apart from the grain.
  function nail(x,y,z) {
    const n=8,phase=rng()*TAU,r=rand(.0088,.0109);
    let prev;
    for(const [radius,h,k] of [[1.36,.0002,.37],[1.08,.0006,.66],[.94,.0022,1.08],[.76,.003,1.26]]) {
      const start=iron.p.length/3;
      for(let j=0;j<n;j++) {
        const a=phase+TAU*j/n;
        add(iron,V(x+r*radius*sin(a),y+h,z+r*radius*cos(a)),.5+.38*radius*sin(a),.5+.38*radius*cos(a),k);
        if(prev!==undefined) patch(iron,prev+j,prev+(j+1)%n,start+j,start+(j+1)%n);
      }
      prev=start;
    }
    const middle=add(iron,V(x,y+.0033,z),.5,.5,.95);
    for(let j=0;j<n;j++) iron.idx.push(prev+j,prev+(j+1)%n,middle);
  }
  for(const side of [-1,1]) for(let j=0;j<4;j++) {
    const z=-.45+(j+.50)*step+rand(-.02,.02);
    nail(side*span+rand(-.012,.012),heights[j],z);
  }

  function butterfly(x,y,z,l) {
    const pattern=[[-.64,-1],[-.255,0],[-.64,1],[.64,1],[.255,0],[.64,-1]];
    let last;
    for(const [s,dy,k] of [[1.05,.00025,.41],[.97,.0014,1.08],[.91,.0017,1.12]]) {
      const first=keys.p.length/3;
      for(let i=0;i<6;i++) {
        const [a,b]=pattern[i];
        add(keys,V(x+l*a*s,y+dy,z+l*b*s),.5+b*l*2,.28+a*l*3,k);
        if(last!==undefined) patch(keys,last+i,last+(i+1)%6,first+i,first+(i+1)%6);
      }
      last=first;
    }
    keys.idx.push(last,last+1,last+4,last,last+4,last+5,last+1,last+2,last+3,last+1,last+3,last+4);
  }
  butterfly(.807,heights[3],.315,.052);
  butterfly(-.839,heights[1],-.129,.041);
  for(const b of batches) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(b.col,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    g.setIndex(b.idx);g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,b.material);mesh.name=b.material.name;
    table.add(mesh);
  }
  return table;
}

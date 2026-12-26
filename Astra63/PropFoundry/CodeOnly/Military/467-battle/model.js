import * as THREE from 'three';

// 방어용 목마 — portable timber cheval de frise, +Z toward the approach.
// Long axis X. Lay end-to-end at 2.82 m centers, pivot y=0 between the feet.
export const view=[.585,.389,1];
export function createProp() {
  const root=new THREE.Group();root.name='방어용 목마';
  const V=THREE.Vector3,C=THREE.Color,{abs,cos,sin,PI,max,sqrt}=Math,T=2*PI;
  let seed=467013;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const tint=(c,f=1)=>new C(c).multiplyScalar(f);
  const batches=[];
  function mat(name,roughness,metalness=0){
    const b={p:[],c:[],uv:[],i:[],m:new THREE.MeshStandardMaterial({name,roughness,metalness,vertexColors:true})};
    batches.push(b);return b;
  }
  const oak=mat('Hewn dark oak',.78);
  const ash=mat('Cleft and sharpened ash',.75);
  const red=mat('Weathered red ochre',.8);
  const iron=mat('Rolled black iron',.43,.6);
  const bolt=mat('Hammered rivets',.33,.56);
  const rope=mat('Waxed hemp lashings',.91);
  ash.m.color.set(0xe9e2dd);
  oak.m.color.set(0xe7dbd7);
  red.m.color.set(0xecc7bd);
  function point(b,p,c,u=0,v=0){
    b.p.push(p.x,p.y,p.z);b.c.push(c.r,c.g,c.b);b.uv.push(u,v);return b.p.length/3-1;
  }
  function grid(b,n,m,fn,reverse=false){
    const k=b.p.length/3;
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      const u=i/n,v=j/m,[p,c]=fn(u,v,i,j);
      point(b,p,c,u,v);
      if(i*j){
        const d=k+j*(n+1)+i,a=d-n-2;
        if(reverse)b.i.push(a,d,a+1,a,d-1,d);
        else b.i.push(a,a+1,d,a,d,d-1);
      }
    }
  }
  function cap(b,center,ring,c,reverse=false){
    const k=point(b,center,tint(c),.5,.5);
    for(const p of ring)point(b,p,tint(c),.5+p.z,.5+p.y-center.y);
    for(let i=0;i<ring.length;i++){
      const a=k+i+1,d=k+1+(i+1)%ring.length;
      if(reverse)b.i.push(k,d,a);else b.i.push(k,a,d);
    }
  }
  function tube(b,pts,rad,c,n=20,m=6,closed=false){
    const curve=new THREE.CatmullRomCurve3(pts,closed);
    const {normals,binormals}=curve.computeFrenetFrames(n,closed),p=curve.getSpacedPoints(n);
    grid(b,m,n,(u,v,i,j)=>{
      const r=typeof rad==='function'?rad(v):rad;
      const q=p[j].clone().addScaledVector(normals[j],r*cos(T*u)).addScaledVector(binormals[j],r*sin(T*u));
      return [q,tint(c,.955+.08*cos(5*u+10*v))];
    });
  }
  function rivet(p,normal,w,h,c){
    const y=new V(1,0,0),z=normal.clone().cross(y).normalize();
    const q=(a,d,r)=>p.clone().addScaledVector(normal,d*h).addScaledVector(y,w*r*cos(a)).addScaledVector(z,w*r*sin(a));
    const rings=[[-.27,.96],[.39,1],[.84,.77],[1,.5]];
    grid(bolt,8,3,(u,v,i,j)=>[q(T*u,...rings[j]),tint(c,.72+.39*v)]);
    cap(bolt,q(0,1.1,0),Array.from({length:8},(_,i)=>q(T*i/8,1,.5)),c);
  }
  // Flat facets are divided at the long arrises. The grain lies on each facet
  // rather than wrapping across the corners of a hewn timber.
  function grain(b,pnt,number,cols,width=.042){
    for(let i=0;i<number;i++){
      const at=.12+.76*rand(),low=.036+rand()*.79,span=.055+.087*rand();
      const a=rand()*T,c=cols[i%cols.length];
      grid(b,1,5,(u,v)=>{
        const x=at+.04*sin(v*4+a)+.013*sin(v*11+a)+(u-.5)*width*(.039+sin(v*PI));
        return [pnt(x,low+span*v),tint(c,.887+.15*rand())];
      });
    }
  }
  function knot(b,pnt,at,h,w,d,cols){
    grid(b,13,cols.length-1,(u,v,i,j)=>{
      const a=T*u,s=.04+v*.96;
      return [pnt(at+w*(cos(a)+.15*sin(2*a))*s,h+d*sin(a)*s),tint(cols[j])];
    },true);
  }
  const cy=.698,beamHalf=1.322;
  const offsets=[[.168,-.119],[.178,-.093],[.178,.095],[.161,.131],[.117,.166],[.093,.172],
    [-.108,.172],[-.139,.16],[-.172,.115],[-.178,.091],[-.178,-.088],[-.168,-.121],[-.127,-.16],[-.094,-.172],[.101,-.172],[.125,-.164]];
  const beam=(k,x,r=1)=>{
    const [y,z]=offsets[(k+offsets.length)%offsets.length];
    return new V(x,cy+y*r+.003*sin(x*2.3),z*r);
  };
  const planks=[[-beamHalf,.92,0x774023],[-1.312,.976,0xae6233],[-1.295,1,0x895132],
    [-.938,1,0x714124],[-.65,1,0x8e4e2a],[0,1,0x7a4323],[.69,1,0x8b4e29],[.985,1,0x743d22],
    [1.294,1,0x85512a],[1.312,.972,0xad6935],[beamHalf,.921,0x8e5129]];
  for(let k=0;k<offsets.length;k++){
    const shade=.84+rand()*.33;
    grid(oak,1,planks.length-1,(u,v,i,j)=>{
      const [x,r,c]=planks[j];
      return [beam(k+i,x,r),tint(c,shade*(1+.059*i))];
    });
    const along=(u,v)=>{
      const x=(2*v-1)*1.284;
      return beam(k,x,1.016).lerp(beam(k+1,x,1.016),u);
    };
    if(k%4===1){
      grain(oak,along,21,[0x63331b,0x9e5d2c,0xa56333,0x703b1f],.026);
      for(let j=0;j<3;j++)knot(oak,along,.25+.5*rand(),.245+.252*j,.094,.025,[0x522918,0x5e321a,0xb47036,0x6f371d,0x9e5727]);
    }else grain(oak,along,3,[0x6e3718,0xa76435]);
  }
  for(const sign of [-1,1]){
    // End grain, star checks, hoop and a forged towing eye at each end.
    const ring=(i,r,dx)=>beam(i,sign*(beamHalf+dx),r);
    const faceCols=[0x9c5226,0xc07a40,0xaf6935,0xc48343,0xac6432,0xc48542,0xb27037,0xbd7c40,0x8f481f];
    const widths=[.085,.21,.24,.46,.484,.69,.724,.874,.922];
    grid(oak,16,8,(u,v,i,j)=>{
      const p=ring(i,widths[j]+.019*sin(T*3*u+j*.125),.0002);
      return [p,tint(faceCols[j])];
    },sign===1);
    cap(oak,new V(sign*beamHalf,cy,0),offsets.map((_,i)=>ring(i,.092,.0002)),0x743d21,sign<0);
    for(const k of [2,5,9,15])grid(oak,1,4,(u,v,i,j)=>{
      const p=ring(k,.871-.422*v,.001);
      p.y+=.0045*cos(j*3)+.009*(u-.5)*(1-v*.85)*offsets[k][1]*6;
      p.z-=.003*sin(j*2)+.009*(u-.5)*(1-v*.85)*offsets[k][0]*6;
      return [p,tint(0x58331f)];
    },sign<0);
    const hoop=[[1.142,.998,0x322b27],[1.144,1.06,0x42423f],[1.153,1.095,0x8c8370],[1.163,1.1,0x535657],
      [1.248,1.1,0x414347],[1.259,1.088,0x807665],[1.267,1.056,0x756750],[1.267,.99,0x332922]];
    for(let k=0;k<16;k++){
      grid(iron,1,7,(u,v,i,j)=>[beam(k+i,sign*hoop[j][0],hoop[j][1]),tint(hoop[j][2])],sign<0);
      if(k%4===1){
        const p=beam(k,sign*1.2,1.095).lerp(beam(k+1,sign*1.2,1.095),.5);
        const n=new V(0,p.y-cy,p.z).normalize();
        rivet(p,n,.031,.017,0xb9a078);
      }
    }
    const eye=(x,y,z)=>new V(sign*(beamHalf+x),cy+y,z);
    tube(iron,[eye(-.024,.006,-.041),eye(.04,.008,-.041),eye(.061,.006,0),eye(.04,.008,.041),eye(-.024,.006,.041)],.016,0x554d43,15,8);
    tube(iron,Array.from({length:14},(_,i)=>eye(.032+.019*cos(T*i/14),-.103+.105*cos(T*i/14),.087*sin(T*i/14))),.016,0x6d6555,30,8,true);
  }

  // Four X-pairs through staggered mortises. Both outside pairs have foot cuts,
  // and the inner pairs carry lower points as well.
  for(let pair=0;pair<4;pair++){
    const x0=(pair-1.5)*.637;
    for(const side of [-1,1]) {
      const supported=pair===0||pair===3;
      const slope=.77+rand()*.14;
      const c=1/sqrt(1+slope*slope),s=slope*c*side;
      const axis=new V(0,c,s),cross=new V(0,s,-c);
      const origin=new V(x0+side*.084,cy,0);
      const local=(x,y,z)=>origin.clone().addScaledVector(axis,z).addScaledVector(cross,y).add(new V(x,0,0));
      const radius=.077+.004*rand(),tip=1.05+.11*rand(),floor=-cy/c;
      const facets=9,phase=.14+rand()*.37,shade=.88+.18*rand();
      const sizes=Array.from({length:facets},()=>radius*(.936+rand()*.12));
      const cut=Array.from({length:facets},()=>tip-.311+.076*rand());
      const q=(a,z,r)=>local(r*cos(a),r*sin(a),z);
      const rings=[
        [floor,supported?.82:.07,0x674128],[floor+.025,supported?.94:.19,0x784924],
        [floor+.123,supported?.99:.63,0x9a6033],[floor+.224,1,0xb7783d],
        [-.462,1,0x935327],[-.25,1,0x7d4226],[0,1,0x6f3821],[.26,1,0x734326],
        [.501,1,0x9c5727],[tip-.369,1,0xa15a2a],[tip-.28,1,0xbf8445],
        [tip-.201,.819,0xecaa5a],[tip-.089,.441,0xe2a35e],[tip-.015,.107,0xd09350],[tip,.033,0xc38249]];
      const stake=(k,j)=>{
        const id=k%facets,a=T*id/facets+phase;
        const [z,r]=rings[j];
        const point=q(a,j===10?cut[id]:z,r*sizes[id]);
        if(j===0&&supported)point.y=0;
        if(j===1&&supported)point.y=.024;
        if(j===0&&!supported)point.y+=.009;
        if(j>=10)point.x+=.016*(j-10)/4*side;
        return point;
      };
      const facet=(k,u,z,dr=.001)=>{
        const a=T*k/facets+phase,b=T*(k+1)/facets+phase;
        return q(a,z,sizes[k%facets]+dr).lerp(q(b,z,sizes[(k+1)%facets]+dr),u);
      };
      for(let k=0;k<facets;k++){
        const dark=shade*(.85+rand()*.26);
        for(const [lo,hi] of [[0,3],[3,10],[10,14]]){
          grid(ash,1,hi-lo,(u,v,i,j)=>{
            const p=stake(k+i,j+lo);
            return [p,tint(j+lo===10&&lo===10?0xd3924b:rings[j+lo][2],dark*(.96+i*.066))];
          });
        }
        grain(ash,(u,v)=>facet(k,u,-.654+v*1.352),4,[0x673718,0x874420,0xb76b33,0xcb8443],.074);
        if(k%3===pair%3)knot(ash,(u,v)=>facet(k,u,v,.0014),.51,k%2?.486:-.499,.195,.045,[0x542914,0x763e19,0xca7738,0x783c1b]);
        // The paint leaves a broken edge where the bark was rough.
        const mark=tip-.424;
        const colors=[0x81301c,0x992e20,0xc54326,0x952f20,0x772417];
        const edge=[0,.01,.067,.077,.08];
        grid(red,3,4,(u,v,i,j)=>{
          const a=T*(u+k)/facets;
          const z=mark+edge[j]+.008*sin(3*a+pair)+.005*sin(7*a)+(i%3===1&&j===0?.016*rand():0);
          return [facet(k,u,z,.0016),tint(colors[j],dark)];
        });
        if((pair+side)%2)grid(red,1,1,(u,v)=>[facet(k,u,mark-.031+.012*v,.0017),tint(0xd18844,dark)]);
        if(k%2)grid(ash,1,4,(u,v)=>{
          const t=(.49+.045*(2*u-1)*sin(.01+v*PI));
          const p=stake(k,11).lerp(stake(k+1,11),t);
          p.lerp(stake(k,12).lerp(stake(k+1,12),t),v*.87);
          const a=T*(k+.5)/facets+phase;
          p.addScaledVector(cross,.001*sin(a));p.x+=.001*cos(a);
          return [p,tint(0xc78040,dark)];
        });
      }
      cap(ash,local(0,0,floor+(supported?0:.012)),Array.from({length:facets},(_,i)=>stake(i,0)),0x674029,true);
      cap(ash,local(.016*side,0,tip+.002),Array.from({length:facets},(_,i)=>stake(i,14)),0xbb7c3d);
      for(const end of [-1,1]){
        // Tight coils lock the timber on either side of its mortise.
        const wraps=Array.from({length:39},(_,i)=>{
          const a=T*3*i/38;
          return q(a,end*(.313+.069*i/38),.085);
        });
        tube(rope,wraps,.013,0xbc8b4d,39,6);
      }
    }
    for(const s of [-1,1]){
      // Cross lashings run behind the poles, and diagonally across the face of the beam.
      const at=(x,y,z)=>new V(x0+s*x,cy+y,s*z);
      for(let j=0;j<2;j++){
        const d=j*.022;
        const pts=[
          at(-.163-d*.45,-.205,.187),at(-.153-d*.62,-.245,.253),at(-.068-d,-.208,.286),
          at(.006-d,-.182,.243),at(.007-d,-.058,.225),at(.008-d,.033,.232),
          at(.006-d,.154,.249),at(.043-d,.199,.284),at(.121-d,.235,.274),
          at(.174-d*.5,.21,.208),at(.089-d,.117,.195),at(.015-d,.01,.193),
          at(-.095-d,-.119,.194)
        ];
        tube(rope,pts,.013,j?0xc99854:0xb68243,26,6,true);
      }
      const tie=Array.from({length:9},(_,i)=>at(-.006+.043*cos(T*i/9),0,.213+.032*sin(T*i/9)));
      for(let i=0;i<3;i++)tube(rope,tie.map(p=>p.clone().add(new V(0,(i-1)*.017,0))),.009,0x9e6b3d,9,5,true);
    }
  }
  for(const b of batches) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    g.setIndex(b.i);g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,b.m);mesh.name=b.m.name;root.add(mesh);
  }
  return root;
}

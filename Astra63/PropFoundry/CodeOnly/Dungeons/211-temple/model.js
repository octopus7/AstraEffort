import * as THREE from 'three';

// 신전 기둥 머리 — Ionic capital, Y up, scrolls face +Z / -Z.
// Seat on a 720 mm shaft at y=0. The upper bearing face is at y=.96 m.
export const view = [.48,.32,1];
export function createProp() {
  const root = new THREE.Group();
  root.name = '신전 기둥 머리';
  const {abs, cos, sin, min, max, PI, pow, sqrt} = Math, TAU=2*PI;
  const V=THREE.Vector3, C=THREE.Color, col=(c,f=1)=>new C(c).multiplyScalar(f);
  const parts=[];
  function material(name,rough=.81) {
    const a={verts:[],cols:[],inds:[],uvs:[],mat:new THREE.MeshStandardMaterial({name,vertexColors:true,roughness:rough})};
    parts.push(a); return a;
  }
  const body=material('Striated warm temple limestone');
  const detail=material('Honed ovolo and carved volutes',.69);
  const oxide=material('Remnants of blue mineral wash',.88);
  const fault=material('Fracture and socket shadows');
  body.mat.color.set(0xd1d6dc);
  detail.mat.color.set(0xd7dadb);
  oxide.mat.color.set(0xc0c7c5);
  function point(b,p,c,u,v){
    const i=b.verts.length/3;
    b.verts.push(p.x,p.y,p.z); b.cols.push(c.r,c.g,c.b);b.uvs.push(u,v);return i;
  }
  function grid(b,n,m,fn,invert=false){
    const start=b.verts.length/3;
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      const u=i/n,v=j/m,[p,c]=fn(u,v,i,j);
      point(b,p,c,u,v);
      if(i*j) {
        const d=start+j*(n+1)+i,a=d-n-2;
        if(invert) b.inds.push(a,d,a+1,a,d-1,d);else b.inds.push(a,a+1,d,a,d,d-1);
      }
    }
  }
  function fan(b,center,points,color,inv=false) {
    const k=point(b,center,col(color),.5,.5);
    for(const p of points)point(b,p,col(color),p.x*.75+.5,p.z*.75+.5);
    for(let i=0;i<points.length;i++){
      const a=k+i+1,d=k+1+(i+1)%points.length;
      if(inv)b.inds.push(k,d,a);else b.inds.push(k,a,d);
    }
  }
  const polar=(a,h,r)=>new V(sin(a)*r,h,cos(a)*r);
  // Pale bedding planes run through both the carved and the rubbed faces.
  const stone=(p,c,k=1)=>col(c,k*(.92+.045*sin(13*p.x+15*p.y+4*p.z)+.03*sin(45*p.y-5*p.x)+.024*cos(31*p.z+19*p.x+42*p.y)));
  function mill(b,profile,n=48){
    grid(b,n,profile.length-1,(u,v,i,j)=>{
      const [y,r,c]=profile[j], p=polar(u*TAU,y,r);
      return [p,stone(p,c)];
    });
  }
  // Twenty shallow concave flutes, closing out in round heads below the astragal.
  const flutes=20;
  const neck=(a,v)=>{
    let t=(a/TAU*flutes+1e-6)%1;
    const f=sqrt(max(0,1-((t-.5)/.41)**2));
    const r=[.351,.36,.36,.36,.36,.363][v]-f*[.018,.018,.018,.018,.009,0][v];
    return polar(a,([0,.009,.096,.13,.138,.146])[v]+f*[0,0,0,.032,.032,.032][v],r);
  };
  grid(body,flutes*10,5,(u,v,i,j)=>{
    const p=neck(u*TAU,j);
    return [p,stone(p,[0x837562,0xa99c83,0xb3a68e,0xb7ac96,0xc1b69d,0xac9c82][j],1-.26*sin(i*PI/10)**2)];
  });
  fan(body,new V(),Array.from({length:200},(_,i)=>neck(i*TAU/200,0)),0x998670,true);
  mill(body,[[.136,.359,0x8c7d6c],[.178,.367,0xa79b85],[.185,.378,0xbfae93],[.191,.381,0xd0bda1],
    [.201,.381,0xb2a287],[.204,.373,0x776652],[.211,.373,0x8c7c62],[.215,.39,0xb2a17f],
    [.222,.394,0xbfb096],[.229,.393,0x9b8e76],[.233,.387,0x77614d],[.266,.395,0x7d6d58],[.27,.411,0xbfb49c],
    [.274,.419,0xcbbfa6],[.283,.42,0xb4a689],[.289,.412,0x79644c]]);
  mill(oxide,[[.285,.41,0x584d40],[.297,.421,0x7f7861],[.33,.439,0x7f7056],[.39,.46,0x89785c],
    [.463,.469,0x857055],[.505,.465,0x5c5947]]);
  mill(body,[[.493,.447,0x715d47],[.511,.482,0xad9973],[.521,.487,0xb8ac90],[.536,.487,0x928362],
    [.544,.477,0x6c5943],[.55,.458,0x766a54],[.567,.447,0xa89d84],[.61,.44,0xbeb49a],[.75,.445,0x8f7c66],[.816,.45,0x79725e]]);
  // Echinus. Each egg is carved inside a U-shaped shell with sharply cleft darts.
  for(let j=0;j<20;j++){
    const a=TAU*j/20;
    const local=(x,y,r)=>polar(a+x/.462,y,r);
    const low=.297, high=.502;
    const R=t=>.422+.051*sin(t*1.5);
    const eggWidth=t=>.043*pow(sin(PI*(.005+.99*t)),.62)*(.72+.6*t);
    grid(detail,8,8,(u,v)=>{
      const x=cos(u*PI), round=sin(u*PI), t=.02+.98*v;
      const p=local(-x*eggWidth(t),low+(high-low)*t,R(t)+.007+.033*round*pow(sin(PI*(.003+t*.9)),.59));
      return [p,stone(p,0xc2b28d,.76+.22*round+.09*v)];
    });
    for(const side of [-1,1]){
      const q=[[0,.004,0x7d6b4d],[.003,.017,0xbbab85],[.009,.021,0xd8c79f],[.014,.014,0xb6a484],[.018,.002,0x897352]];
      grid(detail,q.length-1,7,(u,v,i)=>{
        const p=local(side*(.042*sqrt(v)*1.12+.005*sin(v*PI)+q[i][0]),low+(high-low)*v,R(v)+q[i][1]);
        return [p,stone(p,q[i][2])];
      },side===-1);
    }
    const dart=[[.314,.001,.002],[.355,.014,.018],[.374,.008,.014],[.463,.006,.011],[.499,.009,.017]];
    grid(detail,2,4,(u,v,i,k)=>{
      const [y,w,d]=dart[k];
      const p=polar(a+PI/20+(2*u-1)*w/.46,y,R((y-low)/(high-low))+.003+(i===1?d:0));
      return [p,stone(p,i===1?0xc9ba97:0x8f805f)];
    });
    // Bead and reel under the egg moulding.
    const profile=[[-.058,.008],[-.046,.008],[-.043,.018],[-.038,.018],[-.033,.009],
      [-.026,.011],[-.018,.018],[0,.021],[.018,.018],[.026,.011],[.033,.009],[.038,.018],[.043,.018],[.046,.008],[.058,.008]];
    grid(detail,profile.length-1,5,(u,v,k)=>{
      const [x,d]=profile[k],w=(v-.5)*PI;
      const p=polar(a+x/.399,.249+d*sin(w),.394+d*cos(w));
      return [p,stone(p,0xc2b18f,.85+.19*cos(w))];
    });
  }
  // Bolsters connect opposite volutes. Two rolls of stone gird the fluting.
  const axis=.454, centerY=.609;
  for(const s of [-1,1]) {
    const barrel=[[-.47,.181,0x938367],[-.457,.201,0xc3b392],[-.435,.205,0xd4c4a3],[-.42,.198,0x9b865f],
      [-.414,.18,0x716047],[-.395,.18,0xbcaa87],[-.378,.176,0x968260],[-.213,.16,0xad9d80],
      [-.082,.154,0x867254],[-.076,.159,0xbfa883],[-.069,.17,0xd7c6a1],[-.054,.17,0xb8a584],
      [-.045,.161,0x8a745a],[0,.162,0x648578],[.045,.161,0x8a745a],[.054,.17,0xb8a584],
      [.069,.17,0xd7c6a1],[.076,.159,0xbfa883],[.082,.154,0x867254],[.213,.16,0xad9d80],[.378,.176,0x968260],
      [.395,.18,0xbcaa87],[.414,.18,0x716047],[.42,.198,0x9b865f],[.435,.205,0xd4c4a3],[.457,.201,0xc3b392],[.47,.181,0x938367]];
    grid(body,45,barrel.length-1,(u,v,i,j)=>{
      const [z,d,c]=barrel[j];
      const f=abs(z)>.076&&abs(z)<.395?sin(u*PI*15)**2:0;
      const r=d-.008*f;
      const p=new V(s*axis+r*cos(TAU*u),centerY+.018+r*sin(TAU*u),z);
      return [p,stone(p,c,1-.17*f)];
    });
    for(const f of [-1,1]){
      const center=(x,y,z)=>new V(s*(axis+x),centerY+y,f*z);
      const face=Array.from({length:48},(_,i)=>center(.185*sin(TAU*i/48),.018+.185*cos(TAU*i/48),.47));
      fan(oxide,center(0,.018,.47),face,0x727563,s*f===1);
      // Carved, tapering spiral. A deep, weathered channel follows the raised fillet.
      const profile=[[0,.47,0x756750],[.09,.479,0x756a53],[.25,.487,0x787d65],[.46,.493,0x658b82],
        [.59,.50,0xb8ae8f],[.65,.514,0xcdb892],[.73,.525,0xe0cfab],[.88,.526,0xd7c39d],[.96,.516,0xbca985],[1,.483,0x87704f]];
      grid(detail,82,profile.length-1,(u,v,i,j)=>{
        const a=TAU*2.17*u, [t,z,c]=profile[j];
        const r=.014+.201*pow(1-u,1.28), q=.014+.201*pow(max(0,1-u-1/2.17),1.28);
        const radius=q+(r-q)*t;
        const p=center(radius*sin(a),radius*cos(a),.47+(z-.47)*(.68+.32*(1-u)));
        return [p,stone(p,c,.97+.045*sin(5*a))];
      },s*f===-1);
      const jewel=[[.032,.474,0x81775e],[.031,.504,0x998465],[.025,.514,0xc6b090],[.014,.517,0xd8c6a5]];
      grid(detail,20,jewel.length-1,(u,v,i,j)=>{
        const [r,z,c]=jewel[j],p=center(r*sin(TAU*u),r*cos(TAU*u),z);
        return [p,stone(p,c)];
      },s*f===1);
      fan(detail,center(0,0,.516),Array.from({length:20},(_,i)=>center(.014*sin(TAU*i/20),.014*cos(TAU*i/20),.514)),0xc3ae8f,s*f===1);
    }
  }
  // A slightly sagging fascia connects the two spirals, front and back.
  for(const f of [-1,1]){
    const band=[[.537,.406,0x897453],[.551,.485,0x968467],[.563,.504,0xc1b08f],[.581,.511,0xddcba8],
      [.598,.501,0xbbac8c],[.609,.479,0x716953],[.625,.481,0x496f67],[.662,.487,0x58847c],
      [.714,.47,0x55786f],[.724,.479,0x756a53],[.741,.487,0x787d65],[.765,.493,0x658b82],
      [.779,.5,0xb8ae8f],[.786,.514,0xcdb892],[.794,.525,0xe0cfab],
      [.811,.526,0xd7c39d],[.82,.516,0xbca985],[.824,.483,0x87704f]];
    grid(body,24,band.length-1,(u,v,i,j)=>{
      const [y,z,c]=band[j],t=u*2-1;
      const width=y>=.714?axis:y>.63?.356:.34;
      const edgeDrop=y>=.714?0:pow(abs(t),10)*.049;
      const p=new V(t*width,y+.019*(1-t*t)*(1-v),f*(z-edgeDrop));
      return [p,stone(p,c)];
    },f===-1);
    // Palmettes, cut in low relief out of the shallow blue frieze.
    for(const s of [-1,1]){
      const x0=s*.206;
      for(let k=-2;k<=2;k++){
        grid(detail,4,7,(u,v)=>{
          const w=(2*u-1)*(.0115+.001*cos(k))*(sin(v*PI)*.9+.1);
          const x=x0+.038*k*pow(v,1.28)+w;
          const y=.627+v*(.119-.012*abs(k))-.21*w*k;
          const p=new V(x,y,f*(.483+.115*(y-.628)+(.005+.017*sin(u*PI))*sin(.05+v*3.08)));
          return [p,stone(p,0xb5a483,.79+.25*sin(u*PI))];
        },f===-1);
      }
    }
  }
  // The abacus has uneven corner losses and two small stepped spalls in the front edge.
  const plan=[[-.657,-.502],[-.643,-.541],[-.613,-.553],[-.351,-.553],[-.171,-.552],[-.15,-.547],
    [-.136,-.553],[.181,-.553],[.55,-.553],[.617,-.544],[.657,-.501],[.657,-.242],[.657,.077],
    [.65,.119],[.657,.176],[.657,.463],[.633,.514],[.58,.553],[.35,.553],[.302,.553],[.277,.551],
    [.231,.553],[.202,.553],[-.212,.553],[-.467,.553],[-.497,.55],[-.536,.553],[-.61,.553],[-.654,.511],[-.657,.345],[-.657,-.221]];
  const layers=[[.801,.937,0x74664f],[.817,.946,0xa7997a],[.828,.975,0xc5b394],[.841,.98,0xd4c299],
    [.852,.977,0xa19273],[.857,.963,0x6f614e],[.87,.964,0x91816b],[.896,.993,0xbfb195],
    [.904,1,0xd5c5a8],[.944,1,0xc8b697],[.957,.987,0xdbc9a7],[.96,.977,0xceba9a]];
  const edge=(i,j)=>{
    const [x,z]=plan[i%plan.length], [y,s]=layers[j];
    const loss=({5:.016,9:.03,13:.018,15:.03,16:.047,17:.023,19:.008,20:.041,21:.013,25:.021,28:.024})[i%plan.length]||0;
    const w=(j>=8?(j-8)/3:j===4?.21:0);
    return new V(x*s-Math.sign(x)*loss*w*.54,y-(j===10?loss*.4:0),z*s-Math.sign(z)*loss*w);
  };
  for(let j=0;j<plan.length;j++){
    for(const [a,k] of [[0,4],[4,6],[6,8],[8,9],[9,11]]){
      grid(body,1,k-a,(u,v,i,t)=>{
        const p=edge(j+i,a+t);
        return [p,stone(p,layers[a+t][2])];
      },true);
    }
  }
  const plate=(j)=>plan.map((p,i)=>edge(i,j));
  fan(body,new V(0,.801,0),plate(0),0x86795f,false);
  // Square lead-dowel socket, sunk into the top of the slab.
  const rim=plate(11);
  function square(p,r,y) {
    const s=r/max(abs(p.x),abs(p.z));
    return new V(p.x*s,y,p.z*s);
  }
  grid(body,rim.length,1,(u,v,i,j)=>{
    const p=rim[i%rim.length],q=j?square(p,.075,.96):p;
    return [q,stone(q,0xc8b79e)];
  },true);
  const cut=[[.075,.96,0xb09f86],[.064,.953,0x928268],[.064,.91,0x5c5341]];
  grid(fault,rim.length,2,(u,v,i,j)=>{
    const [s,y,c]=cut[j];
    return [square(rim[i%rim.length],s,y),col(c)];
  },true);
  fan(fault,new V(0,.91,0),rim.map(p=>square(p,.064,.91)),0x504937,true);
  for(const path of [
    [[.257,.491],[.264,.442],[.239,.41],[.241,.37],[.228,.326],[.171,.285],[.174,.253]],
    [[.241,.37],[.198,.351],[.164,.356]], [[-.48,.514],[-.435,.46],[-.437,.438],[-.398,.408]],
    [[.56,-.504],[.549,-.445],[.522,-.405],[.528,-.375],[.49,-.318]], [[-.128,-.51],[-.089,-.453],[-.104,-.422]]
  ])grid(fault,1,path.length-1,(u,v,i,j)=>[new V(path[j][0]+(.5-u)*(.001+.006*(1-v)),.96045,path[j][1]),col(0x807258)],path[0][1]>0);
  for(const b of parts){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(b.verts,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(b.cols,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uvs,2));
    g.setIndex(b.inds);g.computeVertexNormals();
    const m=new THREE.Mesh(g,b.mat);m.name=b.mat.name;root.add(m);
  }
  return root;
}

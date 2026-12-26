import * as THREE from 'three';

// Roof parapet ornament. Seat at the center of a 1 m bay, fixing face y=0.
// 604 mm foot, 1.53 m high. The paired handles run along the street frontage X.
export const view=[.37,.24,1];
export function createProp(){
  const root=new THREE.Group();
  root.name='Civic roof | gadrooned urn finial';
  const buckets=new Map();
  const mat=(name,roughness,metalness=0)=>new THREE.MeshStandardMaterial({name,roughness,metalness,vertexColors:true});
  const vec=(...v)=>new THREE.Vector3(...v);
  const axis=vec(0,1,0);
  const tau=Math.PI*2;
  function add(g,m,tone){
    const src=g.index?g.toNonIndexed():g;
    const {position,normal,uv,color}=src.attributes;
    if(!buckets.has(m)) buckets.set(m,{position:[],normal:[],uv:[],color:[]});
    const b=buckets.get(m),p=vec(),n=vec(),c=new THREE.Color(tone);
    for(let i=0;i<position.count;i++){
      p.fromBufferAttribute(position,i);
      n.fromBufferAttribute(normal,i);
      b.position.push(...p);
      b.normal.push(...n);
      b.uv.push(uv.getX(i),uv.getY(i));
      b.color.push(c.r*(color?.getX(i)??1),c.g*(color?.getY(i)??1),c.b*(color?.getZ(i)??1));
    }
  }
  function build(){
    for(const [m,b] of buckets){
      const g=new THREE.BufferGeometry();
      for(const k in b)g.setAttribute(k,new THREE.Float32BufferAttribute(b[k],k==='uv'?2:3));
      const mesh=new THREE.Mesh(g,m);
      mesh.name=m.name;
      root.add(mesh);
    }
    return root;
  }
  function rod(a,b,r1,r2,m,col,segments=16){
    const u=vec(...a),v=vec(...b),dir=v.clone().sub(u),center=u.add(v).multiplyScalar(.5);
    const rot=new THREE.Quaternion().setFromUnitVectors(axis,dir.clone().normalize());
    add(new THREE.CylinderGeometry(r2,r1,dir.length(),segments).applyQuaternion(rot).translate(...center),m,col);
  }
  function line(points,r,m,c,n=18,k=8){
    const path=new THREE.CatmullRomCurve3(points.map(p=>vec(...p)));
    add(new THREE.TubeGeometry(path,n,r,k),m,c);
  }
  function bead(p,x,y,z,m,c,n=12,k=8){
    add(new THREE.SphereGeometry(1,n,k).scale(x,y,z).translate(...p),m,c);
  }

  const limestone=mat('Honey Bath stone',.86),granite=mat('Warm granite socket',.91);
  const copper=mat('Verdigris copper sheetwork',.53,.39),brass=mat('Rubbed bronze edges',.37,.76);
  const carved=mat('Carved limestone highlights',.81),gunmetal=mat('Browned bronze recesses',.5,.59);
  const bone=0xcbb796,pale=0xe3cbaa,green=0x38716b,blue=0x245553;
  const dark=0x4b4234,ochre=0xc08c45,gilt=0xe6b260;
  // Fine flecks in the stone and a softer mottled oxide on rolled copper.
  if(typeof document!=='undefined'){
    let seed=60791;
    const rnd=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
    const canvas=document.createElement('canvas');
    const W=canvas.width=canvas.height=384,ctx=canvas.getContext('2d');
    const data=ctx.createImageData(W,W);
    for(let i=0;i<W*W;i++){
      const x=i%W*tau/W,y=Math.floor(i/W)*tau/W;
      const cloud=Math.sin(7*x+Math.cos(y*13))+Math.cos(13*y+Math.sin(x*8))+Math.sin(x*15-y*22);
      const v=231+cloud*7+30*(rnd()-.5)-(rnd()<.024?58:0);
      data.data.set([v,v,v,255],4*i);
    }
    ctx.putImageData(data,0,0);
    const tex=new THREE.CanvasTexture(canvas);
    tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
    tex.repeat.set(2,1.4);
    for(const material of [limestone,carved,granite,copper]){
      material.map=tex;material.bumpMap=tex;material.bumpScale=.004;
    }
  }
  // The profile records radius, level, local value and optional flute amplitude.
  // Cylindrical UVs follow meridian arc-length. Weld the lighting across the seam.
  function turn(profile,m,tone,N=48,lobes=0){
    const v=[],uv=[],rgb=[],tri=[],s=N+1;
    let d=0;
    for(let j=0;j<profile.length;j++){
      const [r,y,f=1,h=0]=profile[j];
      if(j)d+=Math.hypot(r-profile[j-1][0],y-profile[j-1][1]);
      for(let i=0;i<=N;i++){
        const a=tau*i/N, petal=Math.pow(.5+.5*Math.cos(lobes*a),.62);
        const w=r+h*petal;
        v.push(w*Math.sin(a),y,w*Math.cos(a));
        uv.push(i/N,d);
        const wash=.026*Math.cos(a*5.0+y*40)+.016*Math.sin(a*12+y*33);
        const q=(f+wash)*(h ? .77+.29*petal:1);
        rgb.push(q*(1+wash),q,q*(1-wash));
        if(i&&j){
          const k=i+j*s;
          tri.push(k-s-1,k-s,k-1,k-1,k-s,k);
        }
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    g.setIndex(tri);g.computeVertexNormals();
    const n=g.attributes.normal;
    for(let k=0;k<v.length/3;k+=s){
      const t=vec().fromBufferAttribute(n,k).add(vec().fromBufferAttribute(n,k+N)).normalize();
      n.setXYZ(k,...t);n.setXYZ(k+N,...t);
    }
    add(g,m,tone);
  }
  function ring(r,y,h,m,c,n=48){
    add(new THREE.TorusGeometry(r,h,7,n).rotateX(Math.PI/2).translate(0,y,0),m,c);
  }
  // Integral weathering foot and deep scotia below the bowl.
  rod([0,0,0],[0,.045,0],.302,.302,granite,0x998f80,16);
  turn([[.302,.045],[.296,.061,1.1],[.271,.084],[.25,.085,.72],[.247,.096,.75],[.24,.1]],granite,0x998f80,16);
  turn([[.242,.099,.72],[.255,.107],[.258,.124],[.247,.137,1.06],[.228,.14],
        [.207,.146,.72],[.2,.153,.67],[.183,.185,.78],[.158,.22,.95],[.141,.254,1.05],
        [.14,.286,.82],[.155,.3,.67],[.17,.307,.77],[.177,.321],[.173,.333],[.15,.341,.7]],limestone,bone);
  ring(.236,.142,.007,carved,pale);
  ring(.151,.288,.009,brass,ochre);
  turn([[.151,.34,.65],[.169,.35,.82],[.18,.365],[.177,.389],[.165,.397,.65]],copper,green);
  ring(.171,.393,.009,brass,ochre);
  // Sixteen gadroons merge into a broad, rounded lip.
  turn([[.165,.395,.59],[.177,.412,.71,.01],[.204,.438,.82,.024],[.249,.474,.91,.031],
        [.303,.52,.93,.037],[.35,.588,1,.04],[.381,.659,1.02,.039],[.393,.716,1.04,.035],
        [.396,.753,1,.024],[.394,.777,.9,.012],[.395,.791,.79],[.393,.81,.85]],limestone,bone,128,16);
  ring(.397,.799,.013,carved,pale);
  turn([[.393,.806,.82],[.399,.816],[.4,.858],[.388,.877,1.06],[.36,.889,.84],
        [.31,.914,.87],[.275,.935,1],[.267,.969,.82],[.278,.99,.73],[.311,.998,.94],
        [.328,1.012],[.331,1.033],[.323,1.045,1.07],[.277,1.05,.96]],limestone,bone,64);
  ring(.396,.866,.009,brass,ochre);
  ring(.275,.978,.01,carved,pale);
  // Verdigris dome with folded seam ribs. The rim sheds water clear of the neck.
  turn([[.27,1.044,.57],[.302,1.056,.71],[.31,1.064],[.312,1.082],[.303,1.094,1.1],
        [.278,1.105,.78],[.269,1.124,.9,.006],[.254,1.163,1,.01],[.22,1.207,1.11,.01],
        [.17,1.239,1.04,.01],[.118,1.259,1,.009],[.081,1.278,.81,.005],[.077,1.29,.76]],copper,green,96,12);
  ring(.303,1.094,.007,brass,gilt);
  ring(.079,1.289,.009,brass,ochre,32);
  for(let k=0;k<12;k++){
    const a=tau*(k+.5)/12;
    const path=[[.280,1.104],[.271,1.124],[.254,1.163],[.22,1.207],[.17,1.239],[.118,1.259],[.081,1.278]];
    line(path.map(([r,y])=>[r*Math.sin(a),y,r*Math.cos(a)]),.005,copper,0x689688,9,5);
  }
  // Gilt terminal formed like a flame bud.
  turn([[.073,1.289,.62],[.065,1.31],[.052,1.327,.85],[.056,1.34,.85],[.078,1.356,.89,.008],
        [.085,1.388,1,.011],[.078,1.418,1.08,.011],[.057,1.451,1,.009],[.024,1.493,.98,.005],
        [.006,1.525,1.1]],brass,gilt,48,8);
  bead([0,1.525,0],.006,.006,.006,brass,gilt,8,5);
  ring(.061,1.335,.008,copper,blue,24);

  // Matching scroll handles. Round pads receive their weight on the shoulder.
  for(const side of [-1,1]){
    const curve=[[.357,.624],[.425,.657],[.507,.735],[.567,.843],[.562,.94],[.51,1.007],
                 [.441,1.035],[.378,1.021],[.34,.973],[.35,.918],[.394,.897],[.428,.919],[.423,.951]];
    line(curve.map(([x,y])=>[side*x,y,0]),.036,copper,blue,36,10);
    for(const face of [-1,1]){
      line(curve.map(([x,y])=>[side*x,y,face*.034]),.006,brass,ochre,34,6);
      const x=side*.412;
      rod([x,.936,0],[x,.936,.04*face],.053,.046,copper,green);
      rod([x,.936,.037*face],[x,.936,.05*face],.035,.031,brass,ochre);
      bead([x,.936,.049*face],.018,.018,.012,brass,gilt,10,6);
    }
    rod([side*.383,.648,0],[side*.428,.662,0],.08,.065,copper,green,20);
    rod([side*.425,.662,0],[side*.435,.665,0],.063,.056,brass,ochre,20);
    rod([side*.273,.929,0],[side*.355,.938,0],.043,.033,gunmetal,dark);
    rod([side*.284,.929,0],[side*.306,.932,0],.057,.045,brass,ochre,20);
    bead([side*.351,.934,0],.039,.046,.041,copper,blue);
  }
  // Raised wheel flowers in two opposed cartouches on the frieze.
  for(const side of [-1,1]){
    const y=.802;
    rod([0,y,.372*side],[0,y,.423*side],.106,.098,carved,pale,32);
    rod([0,y,.422*side],[0,y,.437*side],.087,.083,copper,blue,28);
    add(new THREE.TorusGeometry(.082,.006,6,28).translate(0,y,.437*side),brass,ochre);
    for(let k=0;k<8;k++){
      const a=tau*k/8;
      const g=new THREE.SphereGeometry(1,8,5).scale(.014,.025,.011).translate(0,.048,0).rotateZ(a);
      add(g.translate(0,y,.439*side),brass,k%2?ochre:gilt);
    }
    bead([0,y,.445*side],.022,.022,.015,brass,gilt,12,7);
  }
  return build();
}

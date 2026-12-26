import * as THREE from 'three';

// 연잎과 연꽃. Water line at y=0. Each petiole penetrates its own leaf centre.
export const view = [0.16, 0.78, 1];
export function createProp() {
  const root = new THREE.Group();
  root.name = '연잎과 연꽃';
  const V = (x,y,z)=>new THREE.Vector3(x,y,z);
  const C = c=>new THREE.Color(c);
  const {PI, sin, cos, pow, abs} = Math, turn = PI*2;
  const blend=(a,b,w)=>C(a).lerp(C(b), Math.max(0, Math.min(1,w)));
  const layers = [];
  function layer(name, roughness, metalness=0) {
    const b = {name, roughness,metalness,p:[],col:[],uv:[],idx:[]};
    layers.push(b); return b;
  }
  const leaves = layer('Lotus • jade leaves',.66);
  const ribs = layer('Lotus • raised veins and cut edges',.58);
  const stems = layer('Lotus • bottle green petioles',.67);
  const petals = layer('Lotus • blush and carmine silk',.46);
  const pollen = layer('Lotus • saffron stamens and pod',.66);
  const dew = layer('Lotus • pearlescent beads of water',.15,.23);
  function patch(b,W,H,sample) {
    // Collapse radial centres and sphere poles to a single vertex per fan.
    let last;
    for(let j=0;j<=H;j++) {
      const row=[], samples=[];
      for(let k=0;k<=W;k++)samples.push(sample(k/W,j/H,j,k));
      const pole=samples.every(([p])=>p.distanceToSquared(samples[0][0])<1e-20);
      for(let k=0;k<=W;k++){
        const [p,c]=samples[k];
        if(pole&&k)row.push(row[0]);
        else{
          row.push(b.p.length/3);
          b.p.push(p.x,p.y,p.z); b.col.push(c.r,c.g,c.b); b.uv.push(k/W,j/H);
        }
        if(j&&k){
          if(last[k-1]!==last[k])b.idx.push(last[k-1],last[k],row[k]);
          if(row[k-1]!==row[k])b.idx.push(last[k-1],row[k],row[k-1]);
        }
      }
      last=row;
    }
  }
  function oval(b,p,rad,base,top,n=8,h=5) {
    patch(b,n,h,(u,v)=>{
      const a=u*turn,s=sin(v*PI);
      return [p.clone().add(V(cos(a)*rad[0]*s,cos(v*PI)*rad[1],sin(a)*rad[2]*s)),blend(top,base,v)];
    });
  }
  function stalk(to,start,bend,r) {
    const mid = start.clone().lerp(to,.52).add(bend);
    const path=new THREE.QuadraticBezierCurve3(start,mid,to);
    patch(stems,8,9,(u,v)=>{
      const a=turn*u,w=r*(1.18-.26*sin(PI*v));
      const c=blend('#28533c','#95b950',v*.86+.1*cos(a*3));
      return [path.getPoint(v).add(V(w*cos(a),0,w*sin(a))),c];
    });
  }
  // A cupped, slightly ruffled disc with a radial pleat between each pair of veins.
  function leaf(o,r,rx,rz,tilt,curl,phase,dark,light,beads) {
    const count=13, edge='#b4d36d';
    function surface(a,t) {
      const q=a+phase;
      const rib=cos(count*q),notch=pow(Math.max(0,cos(q-1.75)),90);
      const d=r*t*(1+.033*cos(3*q)+.027*sin(5*q)+.013*sin(9*q)-.12*notch*pow(t,3));
      const rise=curl*(.69*t+.31*t*t) + t*t*(.032*sin(4*q)+.025*cos(3*q)+.015*sin(8*q))
          + .017*t*(1-rib) + tilt*t*sin(a) + .057*t*cos(a+phase);
      return o.clone().add(V(rx*d*cos(a),r*rise,rz*d*sin(a)));
    }
    const body=(u,v)=>{
      const a=turn*u-phase,q=a+phase;
      let c=blend(dark,light,.37+.32*(1-v)+.15*sin(q*3)+.10*cos(q*2)-.105*cos(count*q));
      if(v<.25)c.lerp(C('#bee474'),.7*(1-4*v));
      if(v>.86)c.lerp(C(edge),.18*(v-.86)/.14);
      return [surface(a,v),c];
    };
    patch(leaves,count*4,7,body);
    patch(ribs,count*4,1,(u,v)=>{
      const p=surface(u*turn-phase,1); p.y-=r*.016*v;
      return [p,blend(edge,dark,v)];
    });
    // Traced directly on the folded surface. Offset lines taper into the leaf.
    for(let n=0;n<count;n++){
      const a=turn*n/count-phase;
      patch(ribs,1,7,(u,v)=>{
        const t=.027+.94*v,w=(.012-.009*v);
        const p=surface(a,t).add(V(-sin(a),0,cos(a)).multiplyScalar((2*u-1)*w*r));
        p.y+=r*.006;
        return [p,blend('#9bd44c',light,v*.92)];
      });
    }
    oval(ribs,o,[r*.096,r*.032,r*.09],dark,'#b8dc69',10,4);
    stalk(o,V(o.x*.87,0,o.z*.92), V(.012,0,-.009),.006);
    for(const [a,t,s] of beads) {
      const p=surface(a,t); p.y+=.21*s;
      oval(dew,p,[s,s*.72,s],'#349f9b','#ccffff',9,5);
      oval(dew,p.clone().add(V(-.25,.52,.23).multiplyScalar(s)),[.24*s,.12*s,.24*s],'#cefafa','#ffffff',6,3);
    }
  }
  leaf(V(-.25,.11,-.097),.19,1.02,.98,-.255,.205,.47,'#0b403c','#51a84c',[[1.65,.55,.011],[1.48,.62,.005]]);
  leaf(V(.235,.081,-.172),.162,1.06,.94,-.16,.19,2.75,'#0b5046','#6bb541',[]);
  leaf(V(.115,.012,.177),.204,1.05,.87,-.045,.137,1.72,'#11453f','#39986c',[[1.2,.55,.013],[1.48,.6,.006],[2.96,.52,.008],[.49,.68,.0047]]);
  leaf(V(-.23,.012,.114),.113,1.1,.87,-.04,.14,1.08,'#136044','#81b646',[[2.7,.55,.006]]);

  function blossom(base,lean) {
    const rot=new THREE.Quaternion().setFromEuler(new THREE.Euler(lean,.12,-.11));
    const loc=(x,y,z)=>V(x,y,z).applyQuaternion(rot).add(base);
    const radial=(a,d,w,y)=>loc(d*cos(a)-w*sin(a),y,d*sin(a)+w*cos(a));
    // Boat-shaped petals. The keel sweeps up and the high shoulders curl under at each tip.
    function bloomRing(n,phase,R,Y,width,bowl,flare,green) {
      for(let k=0;k<n;k++){
        const a=turn*k/n+phase+.041*sin(k*8);
        const reach=R*(1+.055*cos(3*a)), high=Y*(1+.122*sin(1+5*a));
        patch(green?stems:petals,8,9,(u,v)=>{
          const x=u*2-1, f=sin(PI*v);
          const along=.014+(reach-.014)*v+flare*f;
          const w=width*(.037+pow(f,.77)*(1.1-.21*v));
          const y=high*v+f*(-bowl+x*x*width*.36)+.006*x*(.2+f)+.004*cos(3*a)*f;
          const p=radial(a+.062*v,along-.011*x*x*f,w*x,y);
          let c=blend('#e98f79','#ffd4c3',v*2.8);
          const q=pow(v,1.82)*(.86+.22*sin(a*3))+.22*x*x+.05*cos(u*19)*f;
          c.lerp(C('#ef3063'),Math.min(1,Math.max(0,q)));
          if(v>=.93)c.lerp(C('#ca1d57'),.32);
          if(green)c=blend('#366932','#a1bc53',v*.73+.2*x*x);
          return [p,c];
        });
      }
    }
    bloomRing(5,.37,.106,.011,.036,.009,.006,true);
    bloomRing(9,.11,.178,.052,.057,.012,.003,false);
    bloomRing(8,.47,.141,.097,.052,.017,.007,false);
    bloomRing(7,.91,.093,.113,.046,.012,.022,false);
    // Golden stamens, the flat-topped seed pod and its individual pips.
    for(let k=0;k<24;k++){
      const a=k*turn/24,h=.064+.005*cos(a*7),r=.038+.004*sin(a*9);
      patch(pollen,5,2,(u,v)=>{
        const w=turn*u;
        return [radial(a,.017+(r-.017)*v+.0024*cos(w),.0024*sin(w),h*v),blend('#f08427','#ffe167',v)];
      });
      oval(pollen,radial(a,r,0,h),[.0048,.008,.0048],'#ee7519','#ffdc4b',6,4);
    }
    patch(pollen,16,4,(u,v)=>{
      const r=[.014,.029,.030,.026,0][v*4], h=[.02,.061,.068,.071,.073][v*4];
      return [radial(u*turn,r,0,h),blend('#e38312','#ffdb4c',v)];
    });
    for(let i=0;i<8;i++)oval(pollen,radial(i*turn/7,i===7?0:.017,0,.072),[.004,.0024,.004],'#b75c0c','#cf9014',7,3);
    oval(stems,base,[.026,.014,.026],'#407647','#a4bc56');
  }
  const bloom=V(-.048,.20,.018);
  stalk(bloom,V(-.025,0,-.012),V(-.005,.02,-.021),.0083);
  blossom(bloom,.255);
  // A tightly furled second flower; the enclosing sepals are shorter than the petals.
  const bud=V(.218,.235,.003);
  stalk(bud,V(.156,0,-.034),V(.025,.01,-.006),.0057);
  oval(petals,bud.clone().add(V(.012,.056,-.006)),[.031,.052,.031],'#fbc4ab','#cf2453',10,7);
  for(let k=0;k<10;k++){
    const green=k>=5,a=k*turn/5+(green?.62:0);
    patch(green?stems:petals,5,9,(u,v)=>{
      const h=green?.066:.113, f=pow(sin(PI*pow(v,.86)),.7),w=2*u-1;
      const d=(green?.043:.039)*f+.0045*(1-v)+.0015;
      const b=a+.78*w+.55*v;
      const c=green?blend('#29704d','#adc849',v):blend('#ffe5cf','#eb235c',.16+.72*v*v+.24*w*w);
      return [bud.clone().add(V(d*cos(b)+h*v*.23,h*v,d*sin(b)-.013*v)),c];
    });
  }

  for(const b of layers){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(b.col,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    g.setIndex(b.idx); g.computeVertexNormals();
    const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:b.roughness,metalness:b.metalness,side:THREE.DoubleSide});
    mat.name=b.name; const m=new THREE.Mesh(g,mat);m.name=b.name;root.add(m);
  }
  return root;
}

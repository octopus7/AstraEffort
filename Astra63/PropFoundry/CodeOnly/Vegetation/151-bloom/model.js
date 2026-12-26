import * as THREE from 'three';

export const view = [.35, .255, 1];

export function createProp() {
  const plant = new THREE.Group();
  plant.name = '보라 엉겅퀴';
  const V = (x=0,y=0,z=0) => new THREE.Vector3(x,y,z);
  const {PI,sin,cos,pow,sqrt} = Math, tau=2*PI;
  let seed = 3215;
  const rand = () => ((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const C = h => new THREE.Color(h);
  const lerp = (a,b,s) => C(a).lerp(C(b), Math.max(0,Math.min(1,s)));
  const up = V(0,1,0);
  const dir = a => V(cos(a),0,sin(a));

  // Build the whole plant directly into two draw calls, with centimetre-local coordinates.
  function batch(name, roughness) {
    const vertices=[], colors=[], faces=[], uv=[];
    function patch(n,m,f) {
      const start=vertices.length/3;
      for (let i=0;i<=n;i++) for (let j=0;j<=m;j++) {
        const [p,c] = f(i/n,j/m,i,j);
        vertices.push(p.x*.01,p.y*.01,p.z*.01);
        colors.push(c.r,c.g,c.b);
        uv.push(i/n,j/m);
        if (i && j) {
          const k=start+i*(m+1)+j, h=k-m-2;
          faces.push(h,k-1,k, h,k,h+1);
        }
      }
    }
    function finish() {
      const g = new THREE.BufferGeometry();
      for (const [key,data,n] of [['position',vertices,3],['color',colors,3],['uv',uv,2]])
        g.setAttribute(key,new THREE.Float32BufferAttribute(data,n));
      g.setIndex(faces); g.computeVertexNormals();
      const material = new THREE.MeshStandardMaterial({name,roughness,vertexColors:true,side:THREE.DoubleSide});
      const mesh = new THREE.Mesh(g,material); mesh.name=name; plant.add(mesh);
    }
    return [patch,finish];
  }
  const [leafPatch,leaves] = batch('Sage thistle leaves and spiny bracts',.73);
  const [petalPatch,petals] = batch('Amethyst florets',.62);

  // Each toothed lobe curls out of the folded blade on its own shorter side vein.
  function blade(root,angle,length,width,rise,sag,shade,lobes=5) {
    const a = dir(angle), b = dir(angle+PI*.5);
    const twist = rand()*.76-.38, flex = rand()*.38-.19, count=lobes*3+3;
    const green = lerp(0x175141,0x5ba54b,shade);
    const pale = lerp(0x73b66d,0xcdcf69,shade);
    const edges = Array.from({length:2*count+2},()=>.85+.24*rand());
    leafPatch(count,6,(s,v,i,j)=>{
      const w = [-1,-.56,-.063,0,.063,.56,1][j], aw=Math.abs(w);
      const h = [.55,1,.39][i%3];
      const lobe = i===0 ? .1 : (i===count? .01:h*edges[i*2+(w<0?1:0)]);
      const volume = pow(Math.max(0,sin(PI*s)),.7);
      const side = w*width*(1.23-.51*s)*volume*(.54*(1-aw)+lobe*aw);
      const tip = h===1 && aw===1;
      const p=root.clone().addScaledVector(a,
        length*s+aw*aw*volume*(tip?.092:.016)*length)
        .addScaledVector(b,side+flex*length*s*s);
      p.y += s*rise+s*(1-s)*sag + Math.abs(side)*(.25+.09*sin(15*s))+
        side*twist*s + (j===3?.06*width*volume:0);
      let color=green.clone().multiplyScalar((.59+.51*s+.25*aw)*(.86+.12*h+.12*w));
      if (j===3) color.lerp(pale,.67);
      if (j===1||j===5) color.lerp(pale,.21*(h===1?1:.15));
      if (tip || i===count) color.lerp(pale,.80);
      return [p,color];
    });
  }

  function flower(root, normal, scale, bud) {
    const axis=normal.clone().normalize();
    const X=V(0,0,1).cross(axis).normalize(), Z=axis.clone().cross(X);
    function at(y,r,a,b=0) {
      return root.clone().addScaledVector(axis,scale*y)
        .addScaledVector(X,scale*(r*cos(a)-b*sin(a)))
        .addScaledVector(Z,scale*(r*sin(a)+b*cos(a)));
    }
    const base=[[0,.47],[.96,2.2],[2.53,3.34],[4.29,3.42],[6.11,2.78],[6.7,2.39],[6.79,.05]];
    leafPatch(base.length-1,11,(s,t,i)=>[at(base[i][0],base[i][1],t*tau),
      lerp(0x234339,0x658749,s*.71)]);
    const scales = [[.17,.7,3.12,3.36,7],[.9,1.95,4.25,4.48,9],
      [2.33,2.95,4.62,6.13,10],[4.24,3.16,3.81,7.55,10],[5.75,2.68,3.11,8.29,9]];
    for (let ring=0;ring<scales.length;ring++) {
      const [y,r,endR,endY,count]=scales[ring];
      for (let i=0;i<count;i++) {
        const a=(i+.45*(ring%2))*tau/count+.116*ring;
        const tipY=endY+.71*rand(), tipR=endR+.53+.65*(rand()-.4);
        const tint=.84+.25*rand();
        leafPatch(3,2,(s,t,j,l)=>{
          const w=2*t-1;
          const radius = [r, [2.54,3.43,3.98,3.83,3.21][ring],tipR*.985,tipR+.24][j];
          const h=[0,.41,.75,1][j];
          const pos=at(y+(tipY-y)*h,radius-(l===1?0:.34*(1-h)),a+.09*s,
            w*[.39,1.25,.65,.013][j]*(ring===4?.83:1));
          const color=lerp(0x234d43,ring>2?0x976188:0x7da443,.19+.75*s);
          if(j===3) color.lerp(C(0xffd78a),.86);
          return [pos,color.multiplyScalar(tint*(l===1?1.16:.84))];
        });
      }
    }
    // A dark purple core keeps the fine outer florets legible when viewed from above.
    const H=bud?3.06:7.76;
    const head=[[5.94,2.33],[6.6+H*.28,2.57],[6.6+H*.46,2.3],[6.6+H*.605,1.31],[6.6+H*.73,.02]];
    petalPatch(4,12,(s,t,i)=>[at(head[i][0],head[i][1],tau*t),lerp(0x461b58,0x9d40c1,s)]);
    const rows=bud?[12,9,5]:[16,14,11,8,4];
    for (let q=0;q<rows.length;q++) {
      const fraction=q/(rows.length-1);
      for (let i=0;i<rows[q];i++) {
        const a=tau*(i+rand()*.27)/rows[q]+q*.38;
        const height=H*(.69+.31*sqrt(fraction)+rand()*.18), r0=2.56-2.32*fraction;
        const rr=(bud?3.08:6.3)*(1-.88*fraction)*(.92+.17*rand());
        const width=(bud?.64:.99)*(.77+.41*rand()), drift=.19*rand()-.091;
        const shade=.86+.24*rand();
        const center=lerp(0x9428b4,0xd64cce,rand()*.71+fraction*.17);
        const tip=lerp(0xd285ff,0xffb0e8,rand());
        petalPatch(4,2,(s,t,j,l)=>{
          const w=2*t-1;
          const r=r0+(rr-r0)*(.98*s+.02*s*s);
          const p=at(6.35+s*height,r+(l===1?.26:0)*sin(PI*s),
            a+drift*s,width*w*[.27,.61,.81,.66,.02][j]);
          const c= j<=2?lerp(0x591960,center,s*1.92):lerp(center,tip,j===3?.37:1);
          return [p,c.multiplyScalar((l===1?1.12:.87)*shade)];
        });
      }
    }
  }

  function stalk(points,radius,scale,bud=false) {
    const curve=new THREE.CatmullRomCurve3(points.map(p=>V(...p)));
    leafPatch(10,8,(t,u)=>{
      const p=curve.getPoint(t), n=curve.getTangent(t);
      const a=V(0,0,1).cross(n).normalize(), b=n.clone().cross(a);
      const r=radius*(1-.46*t+.25*pow(t,10));
      p.addScaledVector(a,r*cos(tau*u)).addScaledVector(b,r*sin(tau*u));
      return [p,lerp(0x245e45,0xaac766,.24+.34*t+.146*cos(4*tau*u))];
    });
    flower(curve.getPoint(1),curve.getTangent(1),scale,bud);
    return curve;
  }

  for(let i=0;i<9;i++){
    const a=i*2.4;
    blade(V(0,1.08+i*.19,0),a,21+rand()*11,5.1+rand()*1.75,1.1+rand()*5.3,
      17+rand()*20,rand()*.59,5);
  }
  const main=stalk([[0,0,0],[-1,18,0],[-.63,33,-1],[-3,47,-.62],[-3.7,58,-.91],[-5.8,67,.89]],1.13,1.17);
  const right=stalk([[-1.16,24,-.47],[8,30.4,-.87],[15,38,-2],[17.6,46,-1],[20,51,1]],.82,.99);
  const left=stalk([[-.78,14.5,0],[-11,21.5,.15],[-17.7,29,3.6],[-20.2,39.9,6]],.84,.91);
  const small=stalk([[-1.21,18,0],[6.2,22.7,7],[9,29,11],[11.42,35,12.52]],.56,.66,true);
  for(const [stem,t,a,l,w,r] of [
    [main,.15,1.42,19,4.55,5],[main,.24,-1.46,22,4.36,8],
    [main,.36,.35,19,4.07,5.8],[main,.47,3.32,18,3.54,8.8],
    [main,.58,1.95,18.7,4.4,5],[main,.71,.35,15.6,3.6,9.4],
    [main,.82,3.54,11.4,2.63,8.74],[right,.43,-.9,17.3,3.61,10.3],
    [right,.66,.39,17.15,3.67,6.1],[right,.84,2.72,9.9,2.17,7.49],
    [left,.47,3.55,16.8,3.84,5.39],[left,.66,1.19,11.1,2.67,7.8],
    [small,.54,.77,12.8,3,5],[small,.71,2.47,9.4,2.7,4.18],
    [left,.33,1.96,19,4.77,2.55],[right,.34,1.22,19.3,4.37,2.93],
    [main,.64,3.12,15.1,4.03,7.63]
  ]) blade(stem.getPoint(t),a,l,w,r,l*.78,.23+rand()*.64,l>15?4:3);
  leaves(); petals();
  return plant;
}

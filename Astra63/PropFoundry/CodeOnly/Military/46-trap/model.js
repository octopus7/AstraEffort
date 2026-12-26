import * as THREE from 'three';

// The Red Pack • a retired huntsman's spring trap. Local dimensions in cm.
export const view = [0.47, 1.044, 1];

export function createProp() {
  const root = new THREE.Group();
  root.name = 'The Red Pack | sprung steel trap';
  root.scale.setScalar(0.01);
  const { sin, cos, PI, hypot } = Math;
  const TAU = 2 * PI, d = PI / 180;
  const X = [1,0,0], Y = [0,1,0], Z = [0,0,1];
  const add = (a,b,k=1) => [a[0]+b[0]*k, a[1]+b[1]*k, a[2]+b[2]*k];
  const mul = (a,k) => [a[0]*k, a[1]*k, a[2]*k];
  const sub = (a,b) => add(a,b,-1);
  const dot = (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const cross = (a,b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
  const unit = a => mul(a,1/(hypot(...a)||1));
  const through = a => a;
  const around = (t,r,h) => [r*cos(t),h,r*sin(t)];
  const yaw = t => ([x,y,z]) => [x*cos(t)+z*sin(t),y,z*cos(t)-x*sin(t)];
  let seed = 461377;
  const rand = () => (seed = (Math.imul(1664525,seed)+1013904223)>>>0) / 4294967296;

  const library = new Map();
  function finish(name, color, metalness, roughness, emissive=0) {
    const mat = new THREE.MeshStandardMaterial({color,metalness,roughness,emissive,vertexColors:true});
    mat.name = name;
    library.set(mat,{pos:[],n:[],uv:[],v:[]});
    return mat;
  }
  const iron    = finish('Oil blackened iron',       0x273047, .55,.46);
  const steel   = finish('Hammered indigo gunmetal', 0x435975, .54,.41);
  const steelHi = finish('Honed blue steel bevel',   0x859cb2, .65,.32);
  const ice     = finish('Cold tempered fang',       0xb5ced9, .62,.32);
  const edge    = finish('Honed fang edge',          0xe7eee7, .67,.26);
  const chain   = finish('Pewter washed links',      0x657992, .61,.39);
  const recess  = finish('Recessed dark patina',     0x191b29, .32,.53);
  const brown   = finish('Antiqued bronze recess',   0x85402a, .55,.42);
  const copper  = finish('Burnished copper spring',  0xd4793c, .64,.33);
  const gold    = finish('Honey brass',              0xe6a045, .60,.34);
  const glint   = finish('Polished gilt trim',       0xffda83, .60,.27);
  const red     = finish('Vermilion fired enamel',   0xb3221c, .24,.31);
  const redHi   = finish('Cut garnet',               0xfc4322, .31,.23,0x440801);
  const fire    = finish('Amber inlay',              0xffbb4c, .30,.23,0xec4506);

  // Emit a single mesh per finish. Use a small, independent planar chart
  // for each face so edges can remain crisp without split material groups.
  function tri(m,a,b,c,va=1,vb=1,vc=1,na,nb,nc) {
    const raw = cross(sub(b,a),sub(c,a));
    if (dot(raw,raw)<1e-14) return;
    const normal = unit(raw);
    const g = library.get(m);
    g.pos.push(...a,...b,...c);
    g.n.push(...(na||normal),...(nb||normal),...(nc||normal));
    g.v.push(va,va,va,vb,vb,vb,vc,vc,vc);
    const e1 = unit(sub(b,a)), e2 = cross(normal,e1);
    g.uv.push(0,0,dot(sub(b,a),e1)*.01,0,dot(sub(c,a),e1)*.01,dot(sub(c,a),e2)*.01);
  }
  function quad(m,a,b,c,e,va=1,vb=va,vc=vb,ve=va,na,nb,nc,ne) {
    tri(m,a,b,c,va,vb,vc,na,nb,nc);
    tri(m,a,c,e,va,vc,ve,na,nc,ne);
  }
  // Revolve a hand-drawn section. Rows carry the material of the following
  // interval and the local tint. The axis may point in any direction.
  function turn(at,axis,rows,steps=24,start=0,end=TAU,xf=through,smooth=steps>=32) {
    const u=unit(cross(axis,Math.abs(axis[2])<.9 ? Z : X)), v=cross(u,axis);
    const ring = (t,r,y) => xf(add(add(add(at,u,r*cos(t)),v,r*sin(t)),axis,y));
    const origin = xf([0,0,0]);
    for (let i=0; i<rows.length-1; i++) {
      const [r,h,m,w=1]=rows[i], [r2,h2,,w2=1]=rows[i+1];
      const normal = t => smooth ? unit(sub(xf(add(add(mul(u,cos(t)*(h2-h)),v,sin(t)*(h2-h)),axis,r-r2)),origin)) : undefined;
      const tint=t => (steps<12 ? 1 : .98 + .033*sin(5*t+.9) + .02*cos(9*t));
      for (let j=0; j<steps; j++) {
        const a=start+(end-start)*j/steps, b=start+(end-start)*(j+1)/steps;
        const n=normal(a), k=normal(b), l=tint(a), f=tint(b);
        quad(m,ring(a,r,h),ring(a,r2,h2),ring(b,r2,h2),ring(b,r,h),w*l,w2*l,w2*f,w*f,n,n,k,k);
      }
    }
  }
  function pin(at,axis,r,h,m,b=steelHi,sides=10) {
    turn(at,axis,[[0,0,iron],[r*.87,0,m,.64],[r,.12*h,m],[r,.66*h,b],[.74*r,h,m,1.1],[0,h]],sides);
  }
  function rivet(at,axis,r,m=gold,b=glint) {
    turn(at,axis,[[0,-.12*r,iron],[1.09*r,-.12*r,recess],[1.09*r,.04*r,iron],
      [.91*r,.17*r,m],[.79*r,.46*r,b],[.51*r,.64*r,m,1.15],[0,.71*r]],10);
  }
  // Bevel a flat forging, including the bottom. The list of points is its
  // silhouette in X,Z before fitting the part into place with xf.
  function forging(poly,y0,y1,bevel,wall,top,rim,xf=through) {
    let a=poly.slice();
    if (THREE.ShapeUtils.area(a.map(([x,z])=>new THREE.Vector2(x,z)))<0) a.reverse();
    const inset=a.map(([x,z],i)=>{
      const [xp,zp]=a[(i+a.length-1)%a.length], [xn,zn]=a[(i+1)%a.length];
      const p=unit([zp-z,0,x-xp]), n=unit([z-zn,0,xn-x]);
      const shift=mul(add(p,n),bevel/Math.max(.28,1+dot(p,n)));
      return [x+shift[0],z+shift[2]];
    });
    const layer=(q,y)=>q.map(([x,z])=>xf([x,y,z]));
    const bot=layer(inset,y0), lo=layer(a,y0+bevel), hi=layer(a,y1-bevel), face=layer(inset,y1);
    const triangles=THREE.ShapeUtils.triangulateShape(inset.map(([x,z])=>new THREE.Vector2(x,z)),[]);
    for(const [i,j,k] of triangles) {
      tri(wall,bot[i],bot[j],bot[k],.76,.76,.76);
      tri(top,face[k],face[j],face[i]);
    }
    for(let i=0; i<a.length; i++){
      const j=(i+1)%a.length;
      quad(wall,bot[i],lo[i],lo[j],bot[j],.64,.78);
      quad(wall,lo[i],hi[i],hi[j],lo[j],.78,1);
      quad(rim,hi[i],face[i],face[j],hi[j],.86,1.1);
    }
  }
  function wire(path,ref,r,m,sides,closed=false,shiny=undefined,shade=1) {
    const len=path.length;
    const rings=path.map((p,i)=>{
      const prev=path[(i+len-1)%len], next=path[(i+1)%len];
      const tangent=unit(sub(!closed && i===len-1?p:next,!closed && !i?p:prev));
      const u=unit(cross(tangent,ref)), v=cross(tangent,u);
      return Array.from({length:sides},(_,j)=>{
        const angle=(j+.5)*TAU/sides;
        const n=add(mul(u,cos(angle)),v,sin(angle));
        const tint=shade*(.88+.17*n[1]+.045*cos(i*.81)+.045*sin(j*.89));
        return [add(p,n,r),tint,n];
      });
    });
    for (let i=0; i<(closed?len:len-1); i++){
      const q=rings[i], w=rings[(i+1)%len];
      for (let j=0; j<sides; j++){
        const k=(j+1)%sides;
        const [p,t,n]=q[j], [p2,t2,n2]=q[k], [p3,t3,n3]=w[k], [p4,t4,n4]=w[j];
        const g=shiny && j===sides-1 ? shiny : m===chain && j===4 ? steel : m;
        const soften=(n,k)=>unit(add(n,k,m===chain ? .9 : .48));
        quad(g,p,p2,p3,p4,t,t2,t3,t4,soften(n,n2),soften(n2,n),soften(n3,n4),soften(n4,n3));
      }
    }
    if(!closed) for(let j=0;j<sides;j++) {
      const k=(j+1)%sides;
      tri(m,path[0],rings[0][k][0],rings[0][j][0]);
      tri(m,path[len-1],rings[len-1][j][0],rings[len-1][k][0]);
    }
  }
  const mirror = side => [...side,...side.slice().reverse().map(([x,z])=>[-x,z])];
  const cutBox = (x,z,h) => [[-x+h,-z],[x-h,-z],[x,-z+h],[x,z-h],[x-h,z],[-x+h,z],[-x,z-h],[-x,-z+h]];

  // Low, waisted backbone. Two transverse outriggers keep the foot and
  // recessed trigger paddle clear of the ground.
  const axisH=8.35, R=35.1;
  const ribs = [[9,-5.8],[15,-4.6],[24,-3.9],[32,-5.6],[37,-5.6],[39,-3.5],[39,3.5],[37,5.6],[32,5.6],[24,3.9],[15,4.6],[9,5.8]];
  forging(mirror(ribs),.28,3.32,.56,iron,steel,steelHi);
  forging(mirror([[3.7,-36],[5.7,-33.8],[5.7,-30.9],[3.3,-24],[3.8,-17],[5,-12],
    [5,12],[3.8,17],[3.3,24],[4.6,29.8],[4.6,32],[3.7,33.6]]),.02,2.39,.44,iron,steel,steelHi);
  turn([0,0,0],Y,[[0,.04,steel],[8,.04,steelHi],[8.6,.58,iron],[8.6,4.2,steelHi],[7.8,5,brown],
    [5.7,5,copper],[5.7,6.6,gold],[5.1,6.95,iron],[4.9,6.95,steel],[4.9,9.6,steel],[0,9.6]],32);
  pin([0,.05,0],[0,-1,0],3.3,.05,brown,gold,8);
  for (const sign of [-1,1]) {
    const here = ([x,y,z]) => [sign*x,y,sign*z];
    forging(cutBox(4,5.5,1.05),3.05,5.4,.4,brown,copper,gold,p=>here(add(p,X,34.2)));
    for (const s of [-1,1]) rivet(here([34.2,5.38,4.45*s]),Y,.78);
    // Folded fork ends with a pin underneath the jaw.
    const seat = sign===1 ? 30.7 : 32.25;
    const shoe=([x,y,z]) => [z*sign,y,sign*(-x+seat)];
    forging(sign===1 ? cutBox(3.7,4.78,1.2) : cutBox(4.9,5.7,1.4),2.18,4.6,.45,iron,steel,steelHi,shoe);
    pin([0,4.59,seat*sign],Y,2.24,1.35,brown,gold,8);
    rivet([0,5.85,seat*sign],Y,1.1,steelHi,ice);
    for(const s of [-1,1]) rivet([s*3.53,4.55,sign*seat],Y,.66,gold);
  }

  // Rocking plate and the small tongue between the heel and the rear jaw.
  const dog = [[-3.1,-31.9],[3.1,-31.9],[3.1,-28.4],[1.93,-25.2],[1.93,-19.7],
    [3,-17.7],[3,-13.4],[-3,-13.4],[-3,-17.7],[-1.93,-19.7],[-1.93,-25.2],[-3.1,-28.4]];
  forging(dog,5.6,7.61,.34,brown,copper,gold,([x,y,z])=>[x,y+(z+30)*.21,z]);
  const leaf = ([x,y,z])=>[x,y+(z+30)*.21,z];
  forging([[0,-27.8],[1.23,-25.1],[.62,-23.5],[0,-19.25],[-.62,-23.5],[-1.23,-25.1]],
    7.55,7.84,.09,brown,brown,gold,leaf);
  rivet(leaf([0,7.83,-25.12]),Y,.73,steelHi,ice);
  turn([0,6.5,-29.6],X,[[0,-4,steel], [1.5,-4,steelHi],[1.9,-3.55,steel],[1.9,3.55,steelHi],[1.5,4,steel],[0,4]],16);
  for(const s of [-1,1]) rivet([s*4,6.5,-29.6],[s,0,0],1.15);
  forging(cutBox(2.05,6.3,.75),2.31,3.13,.21,brown,copper,gold,p=>add(p,Z,21.3));
  rivet([0,3.13,25.2],Y,1.12,steelHi,ice);
  rivet([0,3.13,17.4],Y,1.12,steelHi,ice);
  const lift = .8;
  turn([0,lift,0],Y,[[0,8.6,iron],[11.5,8.6,steel],[14.8,9.5,steelHi],[15.65,10.35,iron],
    [15.65,11.6,brown],[15.95,11.85,gold],[15.95,12.48,glint],[15.38,13.02,gold],
    [13.86,13.02,brown],[13.4,12.55,recess],[13.12,12.53,copper],[12.9,12.83,glint],
    [12.62,12.83,brown],[12.38,12.52,red,.46],[11.63,12.54,red,.74],[9,12.57,red,1.14],[0,12.66]],64);
  for(let j=0;j<12;j++){
    const a=TAU*j/12+PI/4-Math.atan(view[0]);
    if(j%3===0) {
      rivet(around(a,14.65,13+lift),Y,.87,steel,ice);
    } else {
      pin(around(a,14.62,12.98+lift),Y,.39,.12,brown,copper,6);
    }
  }

  // A layered, chased brass wolf mask on a bed of fired red enamel.
  const align = yaw(Math.atan(view[0]));
  const front = p=>add(align(p),Y,lift);
  const crest = (outline,bot,top,b,face=gold,lip=glint,wall=brown) =>
    forging(outline,bot,top,b,wall,face,lip,front);
  const profile = [[0,-7.65],[3.55,-6.86],[8.65,-9.06],[8.32,-2.92],[7.16,-1.1],
    [10.22,2.54],[7.61,2.1],[8.49,5.5],[4.32,4.73],[2.02,9.33],[0,10.52]];
  crest([...profile,...profile.slice(1,-1).reverse().map(([x,z])=>[-x,z])],12.54,13.24,.18,recess,brown,iron);
  for(const s of [-1,1]) {
    const flank=points=>points.map(([x,z])=>[s*x,z]);
    crest(flank([[2.92,-6.23],[8.08,-8.36],[7.7,-3.11],[6.43,-1.29],[6.71,-6.0],[4.58,-4.08]]),13.18,13.98,.15,copper);
    crest(flank([[.16,-7.14],[3.47,-6.24],[6.8,-3.45],[6.02,-2.24],[3.52,-1.42],[1.22,.96],[.14,-1.65]]),13.21,14.18,.24);
    crest(flank([[6.57,-.89],[9.36,1.92],[6.21,1.08],[7.65,4.78],[4.02,3.91],[2.39,5.27],[2.07,3.32],[5.16,1.11]]),13.2,13.98,.15);
    crest(flank([[1.66,1.34],[3.88,-.71],[5.35,-1.17],[4.12,.82],[2.73,1.39]]),13.21,13.67,.104,fire,redHi);
    crest(flank([[.14,.08],[1.06,1.84],[1.84,4.15],[2.96,5.48],[2.14,7.33],[.14,6.5]]),13.18,14.22,.17);
  }
  crest([[0,-5.99],[1.16,-4.69],[0,-2.63],[-1.16,-4.69]],14.06,14.5,.12,redHi,glint);
  crest([[-2.42,6.55],[0,6],[2.42,6.55],[1.53,8.81],[0,9.8],[-1.53,8.81]],13.16,14.05,.17,copper);
  crest([[-2.22,6.23],[-1.64,5.63],[1.64,5.63],[2.22,6.23],[.7,7.65],[0,7.9],[-.7,7.65]],14,14.67,.18,iron,steel,recess);

  // Torsion springs, each on its own shouldered shaft.
  for(const s of [-1,1]) {
    const axis=[s,0,0], at=[0,axisH,0];
    turn(at,axis,[[0,12.2,iron],[2.87,12.2,steel],[2.87,16.2,steelHi],[4.77,16.2,steel],
      [5.06,16.65,iron],[5.06,17.26,steelHi],[4.68,17.6,steel],[2.89,17.6,iron],[2.89,30.31,steel],
      [4.88,30.31,steelHi],[5.2,30.63,iron],[5.2,31.56,steelHi],[4.7,32.1,steel],[4.7,38.4,steelHi],
      [5.03,38.74,iron],[5.03,39.42,copper],[4.67,39.9,gold],[4.67,40.55,glint],[4.11,40.9,steel],[0,40.9]],24);
    pin([s*40.84,axisH,0],axis,3.45,1.08,iron,steelHi,8);
    pin([s*41.89,axisH,0],axis,2.25,.94,copper,gold,6);
    pin([s*42.8,axisH,0],axis,1.16,.32,brown,glint,6);
    const wind=[];
    for(let j=0;j<=80;j++){
      const t=TAU*4*j/80+.12;
      wind.push([s*(18.87+10.27*j/80),axisH-4.02*cos(t),s*4.02*sin(t)]);
    }
    wire(wind,X,1.13,copper,10,false,gold);
    for (const a of [18.82,29.13]) {
      pin([s*a,3.16,0],Y,1.86,1.46,iron,steelHi,8);
    }
  }

  // Curved forgings are sections swept from one end of the jaw to the
  // other. Close the cut ends of the section as well as its long sides.
  function sweep(at,profile,a,b,steps,xf=through) {
    turn(at,Y,profile,steps,a,b,xf,true);
    const contour=profile.slice(0,-1).map(([x,y])=>new THREE.Vector2(x,y));
    const cap=THREE.ShapeUtils.triangulateShape(contour,[]);
    for(const t of [a,b]) {
      const face=contour.map(v=>xf(add(at,around(t,v.x,v.y))));
      for(const [i,j,k] of cap) {
        if(t===a) tri(profile[0][2],face[i],face[k],face[j]);
        else tri(profile[0][2],face[i],face[j],face[k]);
      }
    }
  }

  for (const sign of [1,-1]) {
    const phi = sign===1 ? 1.65*d : -8.3*d;
    const base=sign===1 ? 0 : PI;
    const rotate=([x,y,z])=>[x,y*cos(phi)+z*sin(phi),z*cos(phi)-y*sin(phi)];
    const swing=p=>add(rotate(p),Y,axisH);
    const place=t=>([x,y,z])=>swing(around(t-x/R,R+y,-z));
    const stock=[
      [32.65,-3,iron],[37.51,-3,steelHi,.72],[38.35,-2.26,steel,.8],
      [38.35,-1.96,gold],[38.19,-1.61,brown],[37.94,-1.5,steel,.60],
      [37.94,1.38,iron,1.23],[38.31,1.69,steelHi],[38.31,2.33,ice],
      [37.54,3.05,steelHi],[32.71,3.05,ice],[31.93,2.33,steelHi],
      [31.93,1.69,iron],[32.32,1.38,steel,1.27],[32.32,-1.59,iron,.53],
      [31.97,-1.92,steel],[31.97,-2.36,steelHi,.72],[32.65,-3]
    ];
    sweep([0,0,0],stock,base+.095,base+PI-.095,78,swing);
    const boss=[[32.04,-3.43,brown],[37.89,-3.43,copper],[38.95,-2.39,gold],
      [38.95,2.43,glint],[37.72,3.6,gold],[32.49,3.6,glint],[31.38,2.5,copper],[31.38,-2.6,brown],[32.04,-3.43]];
    for (const a of [base+.158,base+PI-.158]) {
      sweep([0,0,0],boss,a-.061,a+.061,4,swing);
      rivet(swing(around(a,38.89,0)), rotate(around(a,1,0)),1.42,steel,ice);
      rivet(swing(around(a,31.48,0)), rotate(around(a,-1,0)),1.24,steel,ice);
    }

    // Each blade has two hard ground edges, a broad off-centre fuller and
    // a ricasso fading from the blued root up into the pale cutting tip.
    const count=sign===1 ? 8 : 9;
    for (let i=0;i<count;i++) {
      const fraction=i/(count-1);
      const t=base+PI*.5+(i-(count-1)/2)*19*d;
      const lean=(.5-fraction)*2.8+.65*(rand()-.5);
      const height=(sign===1?10.96:15.3) + (i%2===0?.82:-.8) + 1.23*sin(PI*fraction)+.39*rand() - (sign===1&&i===4?.93:0);
      const hook=(sign===1?2.73:2.29)+rand()*.78, width=10.3+rand()*.68;
      const blade=([x,z],h,w,b)=>{
        const up=2.67+height*h, across=x*width*w+lean*(h*h);
        const r=R+4.42*z*b-hook*(.12*h+.88*h*h);
        return swing(around(t-across/R,r,up));
      };
      const section=[[-.5,0],[-.362,-.328],[-.04,-.49],[.372,-.324],[.5,0],
        [.368,.316],[.016,.5],[-.348,.337]];
      const stops=[[0,1,1,.22],[.103,.973,.97,.49],[.3,.705,.776,.86],
        [.61,.362,.52,1.11],[.85,.127,.255,1.35],[.977,.031,.063,1.55],[1,0,0,1.61]];
      const rows=stops.map(([h,w,b])=>section.map(q=>blade(q,h,w,b)));
      const finish=[edge,ice,ice,edge,edge,ice,ice,edge], shade=[1.1,.84,.43,1.22,1.1,.56,1.04,.88];
      const variation=.96+.09*rand();
      for(let j=0;j<section.length;j++){
        const k=(j+1)%section.length;
        const surf=rows.map((layer,r)=>{
          const ahead=rows[Math.min(stops.length-1,r+1)], behind=rows[Math.max(0,r-1)];
          const u=layer===rows.at(-1)?behind:layer;
          const n1=unit(cross(sub(ahead[j],behind[j]),sub(u[k],u[j])));
          const n2=unit(cross(sub(ahead[k],behind[k]),sub(u[k],u[j])));
          return [n1,n2];
        });
        for(let r=1;r<rows.length;r++){
          const lo=rows[r-1], hi=rows[r], m=r===1 ? steelHi : finish[j];
          const p=stops[r-1][3]*shade[j]*variation, q=stops[r][3]*shade[j]*variation;
          quad(m,lo[j],hi[j],hi[k],lo[k],p,q,q,p,surf[r-1][0],surf[r][0],surf[r][1],surf[r-1][1]);
        }
        tri(steel,blade([0,0],0,0,0),rows[0][j],rows[0][k]);
      }
      const mount=place(t);
      if(sign===1 || i!==4) {
        forging([[-3.5,-.04],[-1.23,-1.32],[1.23,-1.32],[3.5,-.04],[1.23,1.19],[-1.23,1.19]],
          2.73,3.11,.085,iron,iron,steelHi,mount);
        rivet(swing(around(t,38.16,0)),rotate(around(t,1,0)),1.14);
      }
      rivet(swing(around(t,32.32,0)),rotate(around(t,-1,0)),.8,steelHi,ice);
    }
    // Group little paired file marks where the cutting rail has been dressed.
    for(const u of [.49,.94,1.26,1.86,2.23,2.71]){
      const t=base+u+.06*rand();
      const mark=(h,w)=>swing(around(t+w/38,38.331-.77*h,2.35+.72*h));
      const run=1.2+rand()*.92;
      tri(steel,mark(0,0),mark(.99,run),mark(.03,.51),1.2,.91,1);
      tri(edge,mark(.03,.51),mark(.94,run),mark(.08,.83),1.4,1.1,1.4);
      tri(steelHi,mark(.1,1.07),mark(.72,run+1),mark(.09,1.54));
      const nick=(h,w)=>swing(around(t+w/38,38.34,1.7+.64*h));
      tri(steel,nick(.23,-.96),nick(1,0),nick(1,.47));
    }
    // Matching front and rear press-fitted shield bosses.
    const crestSeat=place(base+PI*.5);
    forging([[-4.78,-2.85],[-2.45,-3.53],[2.45,-3.53],[4.78,-2.85],[4.05,1.31],[0,4.92],[-4.05,1.31]],
      2.36,3.8,.36,brown,gold,glint,crestSeat);
    forging([[-3.85,-2.14],[0,-2.92],[3.85,-2.14],[3.2,1.04],[0,3.99],[-3.2,1.04]],
      3.67,4.19,.21,copper,iron,brown,crestSeat);
    forging([[0,-2.49],[2.77,-.04],[0,3.42],[-2.77,-.04]],4,4.62,.24,copper,gold,glint,crestSeat);
    const points=[[0,-1.77],[1.93,-.05],[0,2.57],[-1.93,-.05]].map(([x,z])=>crestSeat([x,4.58,z]));
    for(let i=0;i<4;i++){
      tri(i===2||i===1?red:redHi,points[i],crestSeat([.13,5.78,-.26]),points[(i+1)%4],.67,1.32,.64);
    }
  }

  // The swivel eye is below the right pivot, so the free chain can drag
  // without rising as far as the jaw. Each link is a closed oval forging.
  turn([42.92,3.66,0],Y,[[2.84,-1.08,brown],[4.08,-1.08,copper],[4.83,-.48,gold],
    [4.83,.54,glint],[4.12,1.23,gold],[2.85,1.23,copper],[2.55,.55,brown],[2.55,-.67,gold],[2.84,-1.08,brown]],24);
  const bearings=[11,38,72,90,104,116,126,138,150,159,168,174,185,196].map(t=>t*d);
  let px=42.92, pz=0;
  for(let i=0;i<bearings.length;i++) {
    const a=bearings[i], step=i===0?5.8:i===bearings.length-1?9.13:7.52;
    px+=step*cos(a); pz+=step*sin(a);
    if(i===bearings.length-1) break;
    const t=i===0?a+.09:(a+bearings[i+1])*.5, rot=(i===0?82:i%2===0 ? 59 : -31)*d+(rand()-.5)*.17;
    const along=around(t,1,0), across=around(t+PI/2,cos(rot),sin(rot));
    const center=[px,Math.max(3.28,1.14+3.01*Math.abs(sin(rot))),pz];
    const arc=[];
    for (const dir of [1,-1]) {
      for (let j=0;j<=10;j++){
        const q=PI*(j/10-.5);
        arc.push(add(add(center,along,dir*(2.12+3.01*cos(q))),across,dir*3.01*sin(q)));
      }
    }
    wire(arc,cross(along,across),1.15,chain,10,true,steelHi,.94+.13*rand());
  }
  const last=[px,3.09,pz];
  const settle=([x,y,z])=>[px+(x-px)*cos(.14)-(y-last[1])*sin(.14),last[1]+(x-px)*sin(.14)+(y-last[1])*cos(.14),z];
  const shank=[[5.25,-.82,steel],[6.08,-1.62,iron],[7.63,-1.62,steelHi],
    [8.54,-.76,steel],[8.54,.65,ice],[7.67,1.56,chain],[6.12,1.56,steelHi],[5.25,.76,steel],[5.25,-.82]];
  turn(last,Y,shank,40,0,TAU,settle);
  const binding=[[4.96,-.88,brown],[5.85,-1.8,copper],[7.82,-1.8,copper],[8.86,-.86,gold],
    [8.86,.91,glint],[7.79,1.99,gold],[5.94,1.99,glint],[4.96,.93,brown],[4.96,-.88]];
  for (const t of [1.24,3.31,5.39]) {
    sweep(last,binding,t-.23,t+.23,6,settle);
    rivet(settle(add(last,around(t,6.92,1.98))),[-sin(.14),cos(.14),0],.88,steel,ice);
  }

  for(const [mat,data] of library) {
    if(!data.pos.length) continue;
    const geometry = new THREE.BufferGeometry();
    for(const [key,array,stride] of [['position',data.pos,3],['normal',data.n,3],['color',data.v,3],['uv',data.uv,2]]) {
      geometry.setAttribute(key,new THREE.Float32BufferAttribute(array,stride));
    }
    const mesh = new THREE.Mesh(geometry,mat);
    mesh.name = mat.name;
    root.add(mesh);
  }
  return root;
}

import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

function workshop(title){
  const root=new THREE.Group(),batches=new Map(), origins=new Map();
  const V=(...a)=>new THREE.Vector3(...a);
  root.name=title;
  origins.set(root,V());
  function part(name,position,parent=root){
    const child=new THREE.Group(),origin=V(...position);
    child.name=name;
    child.position.copy(origin).sub(origins.get(parent));
    origins.set(child,origin);
    parent.add(child);
    return child;
  }
  function add(parent,mat,g,p=[0,0,0],q=null){
    const v=V(...p).sub(origins.get(parent));
    if(q)g.applyQuaternion(q);
    g.translate(v.x,v.y,v.z);
    if(g.index)g=g.toNonIndexed();
    if(!batches.has(parent))batches.set(parent,new Map());
    const bin=batches.get(parent);
    if(!bin.has(mat))bin.set(mat,[]);
    bin.get(mat).push(g);
  }
  function block(parent,m,p,w,h,d,r=.006,q=null){
    if(!r||q||r>.01){
      add(parent,m,r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),p,q);
      return;
    }
    // One flat chamfer per edge, without subdivisions across the broad faces.
    const size=[w/2,h/2,d/2],pos=[],uv=[];
    const corner=(s,k)=>s.map((v,i)=>v*(size[i]-(k===i?0:r)));
    function face(points){
      const [a,b,c]=points,A=V(...a),n=V(...b).sub(A).cross(V(...c).sub(A));
      if(n.dot(A)<0)points.reverse();
      const axes=[0,1,2].sort((i,j)=>Math.abs(n.getComponent(i))-Math.abs(n.getComponent(j)));
      for(let i=1;i<points.length-1;i++)for(const v of [points[0],points[i],points[i+1]]){
        pos.push(...v);uv.push(v[axes[0]],v[axes[1]]);
      }
    }
    const signs=[-1,1];
    for(let k=0;k<3;k++){
      const a=(k+1)%3,b=(k+2)%3;
      for(const v of signs){
        const point=(x,y,t,u)=>{const s=[];s[a]=x;s[b]=y;s[k]=t;return corner(s,u);};
        face([point(-1,-1,v,k),point(1,-1,v,k),point(1,1,v,k),point(-1,1,v,k)]);
        for(const u of signs)face([point(v,u,-1,a),point(v,u,-1,b),point(v,u,1,b),point(v,u,1,a)]);
      }
    }
    for(const x of signs)for(const y of signs)for(const z of signs)
      face([0,1,2].map(k=>corner([x,y,z],k)));
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();
    add(parent,m,g,p);
  }
  function rod(parent,m,p,q,r,t=r,n=10){
    const a=V(...p),dir=V(...q).sub(a);
    add(parent,m,new THREE.CylinderGeometry(t,r,dir.length(),n),a.addScaledVector(dir,.5).toArray(),
      new THREE.Quaternion().setFromUnitVectors(V(0,1,0),dir.normalize()));
  }
  function cord(parent,m,points,r,n=8,count=points.length*2){
    add(parent,m,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>V(...p))),count,r,n));
  }
  function plate(parent,m,points,z,d,b=.003){
    const shape=new THREE.Shape(points.map(p=>new THREE.Vector2(...p)));
    const g=new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:1});
    // Project each planar and bevel face in its own dominant plane at metre scale.
    const {position,normal,uv}=g.attributes;
    for(let i=0;i<position.count;i++){
      const x=Math.abs(normal.getX(i)),y=Math.abs(normal.getY(i)),z=Math.abs(normal.getZ(i));
      if(z>=x&&z>=y)uv.setXY(i,position.getX(i),position.getY(i));
      else if(x>=y)uv.setXY(i,position.getZ(i),position.getY(i));
      else uv.setXY(i,position.getX(i),position.getZ(i));
    }
    add(parent,m,g,[0,0,z-d/2]);
  }
  function finish(){
    for(const [parent,bin] of batches)for(const [mat,geos] of bin){
      const geom=mergeGeometries(geos);
      const mesh=new THREE.Mesh(geom,mat);
      mesh.name=parent.name+' · '+mat.name;
      parent.add(mesh);
    }
    return root;
  }
  return {root,add,part,block,rod,cord,plate,finish,V};
}
const material=(name,color,roughness=.56,metalness=.28)=>new THREE.MeshStandardMaterial({name,color,roughness,metalness});

// Twin-leaf drainage grille. The spring line is 1.15 m above the invert.
// Stone opening 2.00 m wide x 2.15 m high. Side pivots open toward +Z.
// Retract the bolt by 225 mm before swinging the leaves clear of the drain.
export const view=[.437,.27,1];
export function setState(root,active){
  root.getObjectByName('Draw bolt').position.x=.999-(active ? .225 : 0);
  root.getObjectByName('Left grate').rotation.y=active?-1.71:0;
  root.getObjectByName('Right grate').rotation.y=active?1.71:0;
}
export function createProp(){
  const {root,add,part,block,rod,cord,plate,finish,V}=workshop('Storm tunnel grille');
  const PI=Math.PI, spring=1.15;
  const stone=part('Cut stone tunnel collar',[0,0,0]);
  const casing=part('Fixed iron rebate',[0,0,0]);
  const left=part('Left grate',[-.999,0,.317]);
  const right=part('Right grate',[.999,0,.317]);
  const bolt=part('Draw bolt',[0,.941,.369],left);
  const granite=material('Bush-hammered warm granite',0x998f80,.89,.018),
        buff=material('Buff stone high courses',0xaa9e8b,.86,.01),
        grey=material('Cooler ashlar',0x89877d,.91,.01),
        soot=material('Smoke stained masonry',0x746f63,.92,.02),
        wet=material('Waterline granite',0x5b655d,.7,.03),
        moss=material('Olive lichen',0x6d7250,.94,.01),
        salt=material('Lime deposits',0xbaac91,.9,0),
        mortar=material('Damp lime mortar',0x645f56,.91,.025),
        brick=material('Red tunnel brick',0xa7543c,.84,.01),
        burnt=material('Overburnt red brick',0x89412e,.86,.01),
        base=material('Deep blue iron',0x28383e,.51,.58),
        flank=material('Salt grey rails',0x485b5f,.51,.53),
        teal=material('Weathered green enamel',0x255052,.48,.33),
        edge=material('Verdigris upper edges',0x527c74,.51,.31),
        rust=material('Oxidised iron',0x8c492e,.72,.18),
        oxide=material('Flaked red oxide',0xb86737,.67,.22),
        nickel=material('Worn steel nuts',0x97a2a0,.36,.68),
        dark=material('Tar black rebates',0x202b2b,.58,.44),
        bronze=material('Dull valve brass',0xb08040,.42,.67),
        brass=material('Burnished bronze',0xdca658,.32,.64);
  const pin=(p,m,x,y,z,r=.012,d=.01,n=8)=>rod(p,m,[x,y,z],[x,y,z+d],r,r*.79,n);
  const xy=(a,r)=>[r*Math.sin(a),spring+r*Math.cos(a)];
  function arch(p,m,r1,r2,a,b,z,d,n=8,bevel=.004){
    const outline=[];
    for(let j=0;j<=n;j++)outline.push(xy(a+(b-a)*j/n,r2));
    for(let j=n;j>=0;j--)outline.push(xy(a+(b-a)*j/n,r1));
    plate(p,m,outline,z,d,bevel);
  }
  // A return of brick behind a splayed ashlar face. All gaps have a mortar bed.
  arch(stone,mortar,1.015,1.24,-PI/2,PI/2,-.184,.583,42,0);
  for(let j=0;j<15;j++){
    const a=-PI/2+PI*j/15,b=a+PI/15,isKey=j===7;
    const colour=[grey,granite,buff,granite,grey,buff,granite][j%7];
    arch(stone,isKey?buff:colour,isKey?.985:1.003,isKey?1.339:1.258+(j%3)*.003,a+.014,b-.014,isKey?-.068:-.09+.005*Math.sin(j*5),isKey?.533:.481,3,.009);
  }
  for(let j=0;j<29;j++){
    const a=-PI/2+PI*j/29;
    arch(stone,j%4?brick:burnt,1.005,1.253,a+.009,a+PI/29-.009,-.421,.178,2,.003);
  }
  for(const s of [-1,1]){
    block(stone,mortar,[s*1.126,.575,-.184],.226,1.15,.583,0);
    for(let j=0;j<5;j++){
      const y=(j+.5)*.23;
      block(stone,[wet,soot,grey,granite,granite][j],[s*1.131,y,-.089],.262,.223,.485,.011);
    }
    for(let j=0;j<9;j++){
      const y=(j+.5)*spring/9;
      block(stone,j<2?soot:j%3?brick:burnt,[1.13*s,y,-.425],.25,spring/9-.008,.179,.005);
    }
    block(stone,grey,[s*1.137,spring-.039,-.076],.304,.076,.497,.009);
    block(stone,wet,[s*1.145,.061,-.079],.318,.122,.511,.012);
    // Run marks below the joints, and a few chips along the stone bed.
    for(let k=1;k<=4;k++){
      const x=s*(1.136+.037*Math.sin(7*k)),y=k*.23-.016;
      plate(stone,k<3?moss:soot,[[x-.036,y],[x+.061,y],[x+.033,y-.015],[x+.012,y-.016],[x,y-.085],[x-.011,y-.024],[x-.025,y-.041]],.154,.0017,0);
      const u=1.214*s;
      plate(stone,k<3?grey:salt,[[u-.023,y-.108],[u+.013,y-.101],[u+.028,y-.093],[u,y-.095]],.154,.0018,0);
    }
    for(let j=0;j<6;j++){
      const x=(1.06+j*.034)*s;
      const y=.157+.036*Math.sin(8*j);
      plate(stone,j%2?wet:moss,[[x-.021,.123],[x-.012,y],[x+.002,y+.008],[x+.013,y-.01],[x+.032,.123]],.155,.002,0);
    }
  }
  // Riveted stop angles and a continuous curved head lip.
  arch(casing,base,.92,1.075,-PI/2,PI/2,.164,.07,44,.006);
  arch(casing,teal,.964,1.064,-PI/2,PI/2,.205,.018,44,.004);
  arch(casing,edge,1.05,1.061,-PI/2,PI/2,.219,.009,44,.002);
  arch(casing,flank,.927,.948,-PI/2,PI/2,.112,.036,44,.003);
  for(const s of [-1,1]){
    block(casing,base,[s*.998,.575,.164],.156,1.15,.07,.008);
    block(casing,teal,[s*1.015,.651,.205],.101,.998,.023,.004);
    block(casing,edge,[s*1.056,.651,.219],.011,.998,.011,.003);
    block(casing,flank,[s*.936,.575,.113],.025,1.15,.036,.004);
    block(casing,rust,[s*.995,.077,.164],.161,.154,.099,.009);
    for(const y of [.1,.494,.69,1.11]){
      pin(casing,dark,s*1.014,y,.212,.024,.014,12);
      pin(casing,y<.49?oxide:nickel,s*1.014,y,.225,.015,.012,6);
    }
  }
  for(let j=0;j<15;j++){
    const a=PI*(j-7)/15,[x,y]=xy(a,1.009);
    pin(casing,dark,x,y,.217,.024,.009,9);
    pin(casing,nickel,x,y,.225,.015,.012,6);
  }
  // Cast waterworks crest pinned to the extended keystone.
  const cy=spring+1.168;
  pin(stone,dark,0,cy,.197,.137,.029,32);
  pin(stone,bronze,0,cy,.225,.111,.012,32);
  pin(stone,teal,0,cy,.235,.098,.008,32);
  add(stone,brass,new THREE.TorusGeometry(.093,.006,6,28),[0,cy,.241]);
  const drop=[[0,.077],[-.017,.044],[-.033,.019],[-.033,.001],[-.025,-.012],[-.009,-.021],[.009,-.021],[.025,-.012],[.033,.001],[.033,.019],[.017,.044]];
  plate(stone,brass,drop.map(([x,y])=>[x,cy+y]),.247,.006,.002);
  for(const [y,w] of [[-.038,.064],[-.058,.046]]){
    cord(stone,brass,[[-w,cy+y,.247],[-w*.5,cy+y+.004,.247],[0,cy+y-.004,.247],[w*.5,cy+y+.004,.247],[w,cy+y,.247]],.0045,6,10);
  }
  // Two light passing, debris-catching leaves, split on the vertical centreline.
  for(const s of [-1,1]){
    const p=s<0?left:right,P=(x,y,z)=>[s*x,y,z];
    const angles=s<0?[-PI/2,-.012]:[.012,PI/2];
    arch(p,teal,.864,.949,...angles,.262,.058,22,.005);
    arch(p,edge,.932,.942,...angles,.296,.009,22,.002);
    arch(p,flank,.873,.897,...angles,.229,.011,22,.003);
    block(p,teal,P(.906,.613,.262),.086,1.084,.073,.007);
    block(p,edge,P(.936,.604,.3),.012,1.069,.009,.003);
    block(p,teal,P(.047,1.068,.263),.078,2.041,.071,.008);
    block(p,edge,P(.025,1.081,.299),.011,1.982,.008,.003);
    for(const x of [.177,.324,.471,.618,.765]){
      const y=spring+Math.sqrt(.895*.895-x*x);
      const rot=new THREE.Quaternion().setFromAxisAngle(V(0,1,0),PI/4);
      block(p,flank,P(x,(.093+y)*.5,.258),.044,y-.093,.044,.005,rot);
      // Dark tidal line and an oxide-red boot on each vertical bar.
      block(p,rust,P(x,.169,.258),.048,.122,.048,.003,rot);
      block(p,x>.61?rust:base,P(x,.213+.013*Math.cos(19*x),.258),.052,.034,.052,.005,rot);
      block(p,base,P(x,y-.039,.26),.065,.042,.065,.006);
    }
    // Outer straps at the hinges and narrow cross-bars let water pass in both directions.
    for(const [j,[y,w,h]] of [[.096,.945,.087],[.312,.924,.071],[.622,.92,.046],[.941,.933,.11],[1.29,.901,.049],[1.616,.787,.059],[1.871,.557,.038]].entries()){
      const x=(w+.044)*.5;
      block(p,j===0?rust:j===3?teal:base,P(x,y,.301),w-.044,h,.043,.006);
      block(p,j===0?soot:flank,P(x,y,.228),w-.044,h*.75,.023,.004);
      if(j===0||j===3)block(p,j===0?oxide:edge,P(x,y+h*.37,.325),w-.067,.009,.007,.002);
      for(const a of [.049,.177,.324,.471,.618,.765,.903]){
        if(a>w-.012)continue;
        if(j===0||j===2||j===4||j===5||j===6||a<.051||a>.86){
          pin(p,j===0?oxide:nickel,a*s,y,.322,.012,.01,7);
          pin(p,base,a*s,y,.219,.011,-.008,6);
        }
      }
    }
    // Hinge stocks, stationary cheeks and tapered straps.
    for(const [k,y] of [.312,.941].entries()){
      const x=s*.999,z=.317;
      block(casing,base,P(1.07,y,.203),.164,.242,.064,.008);
      for(const v of [-1,1]){
        const h=y+.082*v;
        block(casing,rust,P(1.041,h,.272),.107,.063,.114,.008);
        rod(casing,base,[x,h-.032,z],[x,h+.032,z],.041,.041,14);
        pin(casing,nickel,1.116*s,h,.234,.016,.011,6);
      }
      rod(casing,bronze,[x,y-.129,z],[x,y+.127,z],.021,.021,12);
      rod(casing,brass,[x,y+.112,z],[x,y+.132,z],.034,.027,12);
      rod(p,flank,[x,y-.047,z],[x,y+.047,z],.044,.044,14);
      for(const v of [-1,1])rod(p,bronze,[x,y+.037*v,z],[x,y+.046*v,z],.045,.045,14);
      const tab=[[.998,.039],[.901,.051],[.859,.034],[.617,.022],[.583,0],[.617,-.022],[.859,-.034],[.901,-.051],[.998,-.039]];
      plate(p,k?flank:rust,tab.map(([x,t])=>[x*s,y+t]),.337,.023,.004);
      for(const u of [.625,.765,.9]){
        pin(p,dark,u*s,y,.351,.019,.006,10);
        pin(p,nickel,u*s,y,.356,.013,.009,6);
      }
    }
    for(const y of [.094,.479,.766,1.11,1.454,1.787,2.027]){
      if(y>.13)pin(p,bronze,.05*s,y,.298,.014,.011,8);
      pin(p,flank,.05*s,y,.23,.013,-.011,8);
    }
    for(let j=0;j<6;j++){
      const a=(j+.5)*PI/12,[x,y]=xy(s*a,.91);
      pin(p,base,x,y,.292,.018,.011,10);
    }
    // Linear water staining and exposed iron on the lower edge.
    for(let j=0;j<6;j++){
      const x=(.109+.14*j+.062*Math.cos(j*41+s*2))*s;
      const top=.104+.018*Math.cos(j*11+s),l=.023*(1+.7*Math.sin(j*2+s));
      plate(p,j%3?oxide:base,[[x-l,top],[x+l*.325,top-.005],[x+l,top-.011],[x,top-.009]],.324,.002,0);
    }
  }
  // Guided sliding bolt with hollow barrel keepers. Its ring moves with the bolt.
  const axis=new THREE.Quaternion().setFromAxisAngle(V(0,0,1),-PI/2);
  for(const x of [-.517,-.109,.127]){
    const p=x>0?right:left;
    block(p,flank,[x,.941,.331],.104,.151,.024,.006);
    const sleeve=[[.027,-.047],[.042,-.047],[.045,-.044],[.045,.044],[.042,.047],[.027,.047],[.027,-.047]];
    add(p,bronze,new THREE.LatheGeometry(sleeve.map(a=>new THREE.Vector2(...a)),20),[x,.941,.369],axis);
    for(const t of [-1,1]){
      pin(p,nickel,x,.941+.061*t,.342,.01,.01,6);
      add(p,brass,new THREE.TorusGeometry(.043,.004,5,18),[x+t*.035,.941,.369],new THREE.Quaternion().setFromAxisAngle(V(0,1,0),PI/2));
    }
  }
  rod(bolt,nickel,[-.625,.941,.369],[.181,.941,.369],.024,.024,16);
  rod(bolt,bronze,[-.64,.941,.369],[-.607,.941,.369],.034,.034,14);
  rod(bolt,brass,[-.223,.941,.369],[-.181,.941,.369],.038,.038,14);
  rod(bolt,bronze,[-.201,.941,.381],[-.201,.941,.461],.017);
  rod(bolt,brass,[-.201,.941,.43],[-.201,.941,.461],.024,.024,14);
  add(bolt,bronze,new THREE.TorusGeometry(.075,.013,8,24),[-.201,.865,.443]);
  return finish();
}

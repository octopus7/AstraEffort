import * as THREE from 'three';

// Factory carriage entrance. Set out on X, 4 m between cap edges, axis at Z=0.
// 2.82 m between brick cheeks. Stiles close against each other at X=0.
export const view=[.393,.265,1];
export function createProp(){
  const {material,add,faces,box,turned,rod,finish}=workshop();
  const bricks=['#a7543c','#a34d39','#b96043','#b75839','#944432','#ab573c']
    .map((c,i)=>material('Kiln red brick '+(i+1),c));
  const mortar=material('Recessed lime mortar','#988676');
  const stone=material('Honed limestone','#e5c694');
  const stone2=material('Smoked limestone edges','#b69671');
  const granite=material('Hewn granite plinth','#666562');
  const green=material('Bottle green forge paint','#255052',.33,.43);
  const edge=material('Rubbed green enamel','#3c716e',.39,.4);
  const deep=material('Blue black iron reveals','#173436',.42,.52);
  const brass=material('Aged naval brass','#b37436',.62,.41);
  const shine=material('Hand polished brass','#f4be60',.68,.34);
  const bronze=material('Dark patinated bronze','#6c4631',.57,.53);
  const pair=[-1,1], pi=Math.PI,tilt=pi*.5;
  const ring=(m,x,y,z,r,t,n=16)=>add(m,new THREE.TorusGeometry(r,t,6,n),x,y,z);
  function rivet(x,y,z,r=.014,m=shine){
    rod(m,[x,y,z-.009],[x,y,z+.009],r,8);
  }
  function segment(m,a,b,z,t,d){
    const dx=b[0]-a[0],dy=b[1]-a[1];
    box(m,(a[0]+b[0])/2,(a[1]+b[1])/2,z,Math.hypot(dx,dy),t,d,0,0,0,Math.atan2(dy,dx));
  }
  for(const side of pair){
    const X=1.67*side;
    const course=(m,y,h,w,r=.009)=>box(m,X,y+h/2,0,w,h,w,r);
    course(granite,0,.115,.646,.017);
    course(stone2,.115,.19,.583,.015);
    course(stone,.305,.068,.612);
    course(stone2,.373,.035,.55);
    course(mortar,.395,2.096,.493);
    for(let j=0;j<20;j++){
      const y=.405+(j+.5)*.105;
      for(const i of pair){
        const shift=i*.13;
        const m=bricks[(j*7+Math.floor(j/3)+2+i+side+6)%bricks.length];
        box(m,X+(j%2?0:shift),y,j%2?shift:0,j%2?.516:.254,.097,j%2?.254:.516,.006);
      }
    }
    course(stone2,1.956,.039,.534);
    course(stone,1.995,.074,.563);
    course(stone2,2.48,.059,.565);
    course(stone,2.539,.106,.623,.013);
    course(granite,2.645,.03,.592,.005);
    course(stone,2.675,.095,.66,.016);
    course(stone2,2.77,.075,.52,.022);
    // Forger's rosette, set on a separate projecting stone tablet.
    for(const f of pair){
      box(stone2,X,2.275,.264*f,.335,.318,.044,.012);
      box(stone,X,2.275,.289*f,.292,.275,.028,.009);
      rivet(X,2.275,.308*f,.112,deep);
      ring(brass,X,2.275,.321*f,.096,.012);
      box(shine,X,2.275,.327*f,.095,.095,.028,.009,0,0,pi/4);
      rivet(X,2.275,.346*f,.022,bronze);
    }
    turned(deep,X,2.835,0,[[.176,0],[.176,.027],[.134,.051],[.086,.055],[.074,.11]],16);
    turned(brass,X,2.915,0,[[.094,0],[.101,.022],[.099,.04],[.07,.043]],16);
    add(green,new THREE.SphereGeometry(.134,16,10),X,3.045,0);
    turned(shine,X,3.16,0,[[.061,0],[.061,.023],[.025,.039],[.002,.078]],12);
  }

  function crown(x){return 2.265+.242*Math.cos(pi*(x-.04)/1.285);}
  // Continuous rolled arch, constant section through the entire curve.
  function rail(m,dy,h,z,d) {
    const p=[],quad=(a,b,c,e)=>p.push(...a,...b,...c,...a,...c,...e);
    for(const s of pair){
      let last;
      for(let i=0;i<=18;i++){
        const x=(s===-1?-1.338:.009)+i*1.329/18,y=crown(Math.abs(x))+dy;
        const c=[[x,y-h/2,z+d/2],[x,y+h/2,z+d/2],[x,y+h/2,z-d/2],[x,y-h/2,z-d/2]];
        if(last) for(let j=0;j<4;j++)quad(last[j],c[j],c[(j+1)%4],last[(j+1)%4]);
        else quad(...c);
        if(i===18)quad(c[3],c[2],c[1],c[0]);
        last=c;
      }
    }
    faces(m,p);
  }
  rail(green,0,.068,0,.088);
  rail(brass,.04,.016,0,.081);
  rail(green,-.205,.05,0,.077);
  rail(edge,-.225,.014,0,.086);
  for(const s of pair){
    const mid=.69*s;
    // Pressed iron splash panel and inset framed panels on both faces.
    box(deep,mid,.369,0,1.29,.47,.047,.006);
    for(const y of [.142,.613]){
      box(green,mid,y,0,1.323,.092,.107,.009);
      box(edge,mid,y+.042,0,1.319,.022,.11,.004);
    }
    box(brass,mid,.544,0,1.26,.015,.066,.003);
    for(const f of pair) for(let n=0;n<3;n++){
      const X=s*(.286+n*.403);
      box(edge,X,.365,.029*f,.364,.284,.024,.009);
      box(green,X,.365,.043*f,.325,.248,.018,.006);
      box(deep,X,.365,.055*f,.135,.135,.013,.004,0,0,pi/4);
      box(brass,X,.365,.063*f,.086,.086,.018,.006,0,0,pi/4);
      rivet(X,.365,.078*f);
    }
    for(let j=0;j<=8;j++){
      const a=.048+.16*j,x=s*a,y=crown(a);
      const end=j===0 || j===8;
      const bottom=end?.096:.637,top=y+.105;
      box(green,x,(top+bottom)/2,0,end?.079:.036,top-bottom,end?.112:.049,end?.007:.003);
      box(brass,x,y+.074,0,end?.092:.065,.04,end?.116:.071,.005);
      const k=end?1.27:1;
      turned(end?shine:brass,x,y+.093,0,
        [[.028,0],[.026,.028],[.048*k,.072*k],[.002,.19*k]],5);
      if(j<8){
        const r=a+.08;
        ring(edge,s*r,crown(r)-.105,0,.064,.013,12);
      }
      for(const f of pair){
        for(const Y of [.143,.612])rivet(x,Y,f*(end?.061:.053),.012);
        rivet(x,y,f*(end?.056:.044),.013,brass);
      }
      if(!end && j>=3){
        box(edge,x,1.296,0,.069,.09,.065,.005);
        box(brass,x,1.295,0,.075,.033,.07,.004);
      }
    }
    box(green,mid,1.297,0,1.31,.047,.057,.004);
    for(const h of [.612,1.735]){
      // Hinged gate straps return under the stone pier's cheek.
      box(deep,1.426*s,h,0,.068,.244,.239,.009);
      box(green,s*1.382,h,0,.09,.129,.075,.006);
      rod(deep,[s*1.383,h-.134,0],[s*1.383,h+.134,0],.061);
      for(const f of pair){
        rod(brass,[s*1.383,h+.065*f,0],[s*1.383,h+.092*f,0],.065);
        box(green,1.195*s,h,.07*f,.353,.073,.038,.007);
        for(const i of [1.048,1.204,1.326])rivet(i*s,h,.094*f,.016,shine);
      }
    }
    // Central wrought-iron quadrant braces tie the roundel into each gate.
    for(const sign of pair){
      segment(green,[s*.188,1.297+sign*.249],[s*.68,1.297+sign*.56],0,.048,.071);
      ring(green,s*.556,1.297+sign*.426,0,.081,.018,14);
    }
  }
  // Raised eight-spoke foundry wheel on the right-hand overlapping leaf.
  const cy=1.297;
  rod(deep,[0,cy,.054],[0,cy,.082],.339,32);
  rod(green,[0,cy,.073],[0,cy,.095],.295,32);
  ring(brass,0,cy,.089,.325,.03,32);
  ring(shine,0,cy,.104,.253,.015,32);
  for(let j=0;j<8;j++){
    const a=(j+.5)*pi/4,x=Math.cos(a),y=Math.sin(a);
    box(brass,x*.155,cy+y*.155,.112,.204,.048,.032,.005,0,0,a);
    rivet(.326*x,cy+.326*y,.12,.017,shine);
  }
  turned(shine,0,cy,.092,[[.099,0],[.099,.043],[.083,.054],[.048,.054]],16,tilt);
  rivet(0,cy,.148,.057,bronze);
  rivet(0,cy,.159,.031,shine);
  // Sliding bolt and bottom drop rods on the yard side.
  for(const s of pair){
    box(brass,s*.15,1.296,-.061,.06,.12,.085,.006);
    rod(bronze,[s*.063,.031,-.083],[s*.063,.493,-.083],.017);
    rod(brass,[s*.063,.488,-.083],[s*.136,.488,-.083],.019);
    for(const y of [.143,.37])box(edge,s*.063,y,-.082,.073,.054,.059,.006);
  }
  rod(bronze,[-.27,cy,-.093],[.285,cy,-.093],.027);
  rod(brass,[.266,cy,-.093],[.266,cy-.117,-.093],.028);
  return finish();
}

function workshop(){
  const root=new THREE.Group(), batches=new Map(), V=THREE.Vector3;
  function material(name,color,metalness=0,roughness=.81){
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  }
  function add(m,g,x=0,y=0,z=0,rx=0,ry=0,rz=0){
    if(g.index) g=g.toNonIndexed();
    if(!g.attributes.normal) g.computeVertexNormals();
    if(rx) g.rotateX(rx);
    if(ry) g.rotateY(ry);
    if(rz) g.rotateZ(rz);
    g.translate(x,y,z);
    if(!batches.has(m)) batches.set(m,[]);
    batches.get(m).push(g);
  }
  function faces(m,pts,...transform){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
    add(m,g,...transform);
  }
  // Four sloped arrises, with diagonal facets meeting at each corner.
  function box(m,x,y,z,w,h,d,r=0,...angles){
    if(!r) return add(m,new THREE.BoxGeometry(w,h,d),x,y,z,...angles);
    const a=w/2,b=h/2,c=d/2, e=Math.min(r,.9*a,.9*b,.9*c), u=a-e,v=b-e,t=c-e;
    const corners=[[-u,-t],[u,-t],[u,t],[-u,t]];
    const ring=[[-u,-c],[u,-c],[a,-t],[a,t],[u,c],[-u,c],[-a,t],[-a,-t]];
    const layer=(list,Y)=>list.map(([X,Z])=>[X,Y,Z]);
    const p=layer(corners,-b),q=layer(corners,b),l=layer(ring,-v),k=layer(ring,v),pts=[];
    const quad=(a,b,c,d)=>pts.push(...a,...b,...c,...a,...c,...d);
    quad(...p);quad(q[3],q[2],q[1],q[0]);
    for(let i=0;i<8;i++){
      const j=(i+1)%8;
      quad(l[i],k[i],k[j],l[j]);
      const s=i>>1,n=(s+1)%4;
      if(i%2===0){quad(p[s],l[i],l[j],p[n]);quad(k[i],q[s],q[n],k[j]);}
      else pts.push(...p[n],...l[i],...l[j],...k[i],...q[n],...k[j]);
    }
    faces(m,pts,x,y,z,...angles);
  }
  function turned(m,x,y,z,profile,sides=12,rx=0,rz=0) {
    add(m,new THREE.LatheGeometry(profile.map(([r,h])=>new THREE.Vector2(r,h)),sides),x,y,z,rx,0,rz);
  }
  function rod(m,p,q,r,sides=10){
    const a=new V(...p),b=new V(...q),dir=b.clone().sub(a),mid=a.lerp(b,.5);
    const g=new THREE.CylinderGeometry(r,r,dir.length(),sides);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),dir.normalize()));
    add(m,g,...mid.toArray());
  }
  function finish(){
    for(const [m,parts] of batches){
      const geo=new THREE.BufferGeometry();
      for(const channel of ['position','normal']){
        const array=new Float32Array(parts.reduce((n,g)=>n+g.attributes.position.count*3,0));
        let offset=0;
        for(const g of parts){array.set(g.attributes[channel].array,offset);offset+=g.attributes[channel].array.length;}
        geo.setAttribute(channel,new THREE.BufferAttribute(array,3));
      }
      const obj=new THREE.Mesh(geo,m);obj.name=m.name;
      root.add(obj);
    }
    return root;
  }
  return {material,add,faces,box,turned,rod,finish};
}

import * as THREE from 'three';

export const view=[.292,.163,1];

// One hanging cutting, with a woody hook at the top and a free growing tip.
// All lateral shoots start at a node of the parent spline.
export function createProp(){
  const plant=new THREE.Group();
  plant.name='Quayside ivy • hanging spray';
  let seed=85213;
  const rand=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296);
  const span=(a,b)=>a+(b-a)*rand();
  const pick=a=>a[Math.floor(a.length*rand())];
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const TAU=Math.PI*2;
  const spline=path=>new THREE.CatmullRomCurve3(path.map(p=>p.isVector3?p:V(...p)));
  const ink=(hex,k=1)=>new THREE.Color(hex).multiplyScalar(k);
  // The leaf uses the same UV chart on both faces. Raised ribs, rippled
  // margins and the roll of the apex are modeled separately from the veins.
  const outline=[[0,0],[.118,-.077],[.26,-.097],[.243,-.063],[.435,-.068],
    [.419,-.04],[.589,-.036],[.536,.133],[.45,.168],[.567,.244],
    [.535,.26],[.665,.319],[.639,.338],[.73,.445],[.483,.461],
    [.315,.425],[.283,.601],[.241,.578],[.184,.783],[.151,.752],[0,1.063]];

  function leafInk(){
    if(typeof document==='undefined')return null;
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=512;
    const g=canvas.getContext('2d');
    g.setTransform(312,0,0,400,256,62);
    const grad=g.createRadialGradient(0,.13,.04,0,.22,.9);
    grad.addColorStop(0,'#e4eed7');grad.addColorStop(.67,'#d2e0cf');grad.addColorStop(1,'#edf2cf');
    g.fillStyle=grad;g.fillRect(-1,-.16,2,1.3);
    g.lineJoin='round';g.lineCap='round';
    function stroke(path,w,tone) {
      g.strokeStyle=tone;g.lineWidth=w;g.beginPath();
      g.moveTo(...path[0]);for(const p of path.slice(1))g.lineTo(...p);
      g.stroke();
    }
    for(const s of [-1,1]){
      stroke(outline.map(([x,y])=>[x*s,y]),.025,'#f9f7c8');
      for(const [x,y,weight] of [[.59,-.04,.012],[.722,.441,.017],[.005,1.065,.009]]){
        stroke([[0,0],[x*s*.54,y*.48],[x*s,y]],weight*1.65,'#a4b79e');
        stroke([[0,.004],[x*s*.54,y*.48+.006],[x*s,y]],weight,'#fff9ba');
        for(let i=1;i<5;i++){
          const t=i*.166;
          const b=x*t-.02, v=y*t;
          for(const sign of x<.01?[1]:[1,-1]){
            const u=sign*y*.12;
            stroke([[s*b,v],[s*(b+.11*x+u),v+y*.16-sign*x*.136]],.004,'#fffce3');
          }
        }
      }
    }
    const tex=new THREE.CanvasTexture(canvas);
    tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
    return tex;
  }
  function batch(name,roughness,texture=null,two=false){
    const xyz=[],rgb=[],uv=[],ix=[];
    const geom=new THREE.BufferGeometry();
    const mat=new THREE.MeshStandardMaterial({name,vertexColors:true,map:texture,roughness,
      side:two?THREE.DoubleSide:THREE.FrontSide});
    const mesh=new THREE.Mesh(geom,mat);
    plant.add(mesh);mesh.name=name;
    return {
      point(p,c,u=0,v=0){xyz.push(p.x,p.y,p.z);rgb.push(c.r,c.g,c.b);uv.push(u,v);return xyz.length/3-1;},
      tri(a,b,c){ix.push(a,b,c);},
      quad(a,b,c,d){ix.push(a,b,c,c,d,a);},
      finish(){
        geom.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
        geom.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
        geom.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
        geom.setIndex(ix);geom.computeVertexNormals();
      }
    };
  }
  const vine=batch('Chestnut runners and russet petioles',.82);
  const sheet=batch('Trident leaves • cream venation',.49,leafInk(),true);
  const fruit=batch('Prussian blue berries • powder bloom',.48);

  function rod(curve,count,sides,r0,r1,c0,c1){
    // Project the old frame into the next cross section, preserving bark grain.
    let normal=V(.01,.08,1),prior;
    for(let i=0;i<=count;i++){
      const t=i/count;
      const p=curve.getPointAt(t),axis=curve.getTangentAt(t);
      normal.addScaledVector(axis,-normal.dot(axis)).normalize();
      const bin=axis.clone().cross(normal);
      const ring=[];
      const r=(r0*(1-t)+r1*t)*(1+Math.sin(51*t)*.055);
      const tint=ink(c0).lerp(ink(c1),t);
      for(let j=0;j<sides;j++){
        const a=TAU*j/sides+.41*t;
        const q=p.clone().addScaledVector(normal,Math.sin(a)*r).addScaledVector(bin,-Math.cos(a)*r);
        ring.push(vine.point(q,tint.clone().multiplyScalar((j%2?1.21:.73)*span(.88,1.12))));
      }
      if(prior)for(let j=0;j<sides;j++){
        const h=(j+1)%sides;vine.quad(prior[j],prior[h],ring[h],ring[j]);
      }
      if(i===0||i===count){
        const k=vine.point(p,ink(i===0?0xcba368:0xa19443));
        for(let j=0;j<sides;j++){
          const h=(j+1)%sides;
          if(i===0)vine.tri(k,ring[h],ring[j]);else vine.tri(k,ring[j],ring[h]);
        }
      }
      prior=ring;
    }
  }

  function leaf(p,angle,yaw,pitch,size,col){
    const direction=V(Math.sin(angle),-Math.cos(angle),0);
    const transverse=V(Math.cos(angle),Math.sin(angle),0);
    const outward=V(0,0,1);
    direction.applyAxisAngle(transverse,pitch);
    outward.applyAxisAngle(transverse,pitch);
    transverse.applyAxisAngle(direction,yaw);
    outward.applyAxisAngle(direction,yaw);
    const broad=span(.8,1.06),cup=span(.1,.25),bend=span(.09,.31);
    const skew=span(-.085,.085),tip=span(.16,.39),waviness=span(.02,.066);
    function vertex(x,y,level,rim=false){
      const out=(.26-Math.abs(x))*cup*Math.sin(Math.PI*(y+.13))
        +Math.sin(y*3.28)*bend+skew*x*2-tip*y**4+(rim?waviness*Math.sin(15*x+9*y):0);
      const q=p.clone().addScaledVector(direction,(y+skew*x)*size)
        .addScaledVector(transverse,(x*broad+y*y*skew)*size).addScaledVector(outward,out*size);
      const tone=ink(col,level);
      if(rim)tone.lerp(ink(0xe9d473),.105);
      return sheet.point(q,tone,.5+x*312/512,1-(62+y*400)/512);
    }
    const base=vertex(0,0,.79),middle=vertex(0,.284,1.22),end=vertex(0,1.063,1.11,true);
    for(const s of [-1,1]){
      let previous=base;
      let prevMiddle=vertex(0,.142,1.04);
      for(let j=1;j<outline.length;j++){
        const [xx,y]=outline[j],x=xx*s;
        const a=j===outline.length-1?end:vertex(x,y,span(.87,1.03),true);
        const m=vertex(x*.54,y*.54+.284*.46,(s===1?.94:1.09)*(j%4===1?1.17:1));
        if(s===1){
          sheet.tri(middle,prevMiddle,m);sheet.quad(prevMiddle,previous,a,m);
        }else{
          sheet.tri(middle,m,prevMiddle);sheet.quad(prevMiddle,m,a,previous);
        }
        previous=a;prevMiddle=m;
      }
    }
  }

  const cool=[0x276651,0x307044,0x296245,0x245649,0x355f43];
  const sun=[0x489446,0x539241,0x4f8740,0x578a3d,0x378050];
  const bud=[0x97b144,0x8ab84c,0x70a741,0xb5bd50];
  const copper=[0xab5630,0xc16d31,0xd59836];
  function shoot(path,radius,count,scale,phase,bronze=false){
    const curve=spline(path);
    rod(curve,Math.ceil(curve.getLength()/.04),radius>.014?8:6,radius,.0021,0x65402b,0x907236);
    for(let j=0;j<count;j++){
      const t=(j+.26+span(-.18,.18))/count;
      const origin=curve.getPointAt(t),tangent=curve.getTangentAt(t);
      const s=(j+phase)%2===0?1:-1;
      const size=scale*span(.161,.214)*(1-.57*t**3.35);
      const front=(j+phase)%4!==3;
      const offset=span(.05,.141)*(1-.62*t**4)*s*scale;
      const p=origin.clone().add(V(-tangent.y*offset+span(-.034,.034),
        tangent.x*offset+span(-.01,.06),span(.03,.103)*(front?1:-1)));
      const elbow=origin.clone().lerp(p,.61).add(V(0,span(.014,.031),.006));
      rod(spline([origin,elbow,p]),3,4,.0048*scale,.0024*scale,0x86492b,0xaa7230);
      const angle=s*span(.145,.95)+tangent.x*.43;
      const col=bronze&&t>.68?pick(copper):t>.74?pick(bud):
        (!front||rand()<.34?pick(cool):pick(sun));
      leaf(p,angle,span(-.74,.74),span(-.51,.08),size,col);
    }
    return curve;
  }
  const main=shoot([[-.057,2.29,-.142],[-.095,2.345,-.007],[-.131,2.289,.098],
    [-.113,2.154,.108],[-.041,1.975,.038],[-.088,1.792,.017],[-.198,1.602,.071],
    [-.21,1.425,.04],[-.148,1.234,.023],[-.155,1.071,.094],[-.187,.91,.075],
    [-.124,.714,-.002],[-.056,.571,-.017],[-.055,.471,.012],[-.13,.281,.018],
    [-.101,.111,.018],[-.045,.061,.027]],.023,30,.99,1);
  const left=shoot([main.getPointAt(.095),[-.303,2.116,.061],[-.433,1.94,-.038],
    [-.476,1.735,.008],[-.422,1.559,.023],[-.424,1.362,-.029],[-.487,1.195,.031],
    [-.473,1.059,.097],[-.374,.904,.118]],.013,17,1,1,true);
  const right=shoot([main.getPointAt(.142),[.058,2.127,-.02],[.277,2.143,.039],
    [.374,2.018,.039],[.325,1.799,.101],[.253,1.646,.079],[.291,1.483,.053],
    [.386,1.35,.039],[.405,1.219,.068],[.364,1.103,.076],[.26,.912,.036],
    [.208,.756,.08],[.238,.572,.108]],.016,23,1.06,0);
  const over=shoot([main.getPointAt(.21),[.019,1.937,.198],[.061,1.782,.229],
    [.018,1.634,.193],[.082,1.492,.198],[.157,1.426,.224]],.011,8,.9,0);
  shoot([left.getPointAt(.18),[-.603,1.828,.011],[-.653,1.729,.063],[-.695,1.507,.079]],.007,6,.8,1);
  shoot([right.getPointAt(.26),[.551,1.908,.013],[.583,1.764,-.019],[.543,1.627,-.04],
    [.589,1.511,-.029]],.009,7,.9,0,true);
  shoot([main.getPointAt(.39),[-.169,1.476,-.15],[.001,1.296,-.095],[.062,1.176,-.058],
    [.077,1.03,-.001]],.008,7,.83,1);
  // Coiling, exploratory tendrils on several of the growing nodes.
  function curl(curve,t,sign,k){
    const p=curve.getPointAt(t),path=[p];
    for(const [x,y,z] of [[.096,.02,.02],[.155,-.02,.013],[.188,-.102,.041],
      [.24,-.124,.069],[.272,-.08,.079],[.257,-.025,.073],
      [.214,-.029,.059],[.215,-.069,.045],[.234,-.069,.045]]){
      path.push(p.clone().add(V(sign*x*k,y*k,z*k)));
    }
    rod(spline(path),24,5,.005,.00125,0x91592f,0xc7974b);
  }
  curl(right,.725,1,.91);curl(left,.72,-1,.78);curl(main,.879,-1,.63);curl(main,.59,1,.67);
  curl(over,.43,1,.63);

  function berry(p,r){
    const color=pick([0x434a77,0x34446a,0x382f52,0x3b4769]);
    const n=8;
    const bottom=fruit.point(p.clone().add(V(0,-r,0)),ink(color,.67));
    const top=fruit.point(p.clone().add(V(0,r,0)),ink(0x997446));
    let prev;
    for(let j=1;j<=4;j++){
      const y=-Math.cos(j*Math.PI/5),radius=Math.sin(j*Math.PI/5)*r;
      const row=[];
      for(let i=0;i<n;i++){
        row.push(fruit.point(p.clone().add(V(radius*Math.cos(TAU*i/n),y*r,radius*Math.sin(TAU*i/n))),
          ink(color,.96+.44*y)));
      }
      for(let i=0;i<n;i++){
        const k=(i+1)%n;
        if(j===1)fruit.tri(bottom,row[i],row[k]);
        else fruit.quad(prev[i],row[i],row[k],prev[k]);
        if(j===4)fruit.tri(top,row[k],row[i]);
      }
      prev=row;
    }
  }
  for(const [shoot,t,s] of [[over,.25,1],[left,.47,-1],[right,.56,-1]]){
    const p=shoot.getPointAt(t);
    const center=p.clone().add(V(.055*s,-.022,.166));
    rod(spline([p,p.clone().lerp(center,.5).add(V(.04*s,.035,0)),center]),6,5,.0047,.0029,0x904a2c,0xb24c29);
    for(let j=0;j<10;j++){
      const angle=j*2.4,dist=.055*Math.sqrt(1-(j/10)**2);
      const end=center.clone().add(V(Math.cos(angle)*dist,Math.sin(angle)*dist,j*.0064));
      rod(spline([center,end]),1,4,.0027,.002,0xa44220,0xcf612b);
      berry(end,span(.014,.021));
    }
  }
  for(const b of [vine,sheet,fruit])b.finish();
  const bounds=new THREE.Box3().setFromObject(plant,true);
  const center=bounds.getCenter(V());
  for(const part of plant.children)part.geometry.translate(-center.x,-bounds.min.y,-center.z);
  return plant;
}

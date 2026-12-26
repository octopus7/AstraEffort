import * as THREE from 'three';

export const view = [0.70,0.33,1];

// 병사 삼각 텐트 | Two-person wedge tent. Ridge runs along Z, entrance at +Z.
// The tent body occupies 2.64 × 2.84 m. Allow 3.9 × 3.6 m including pegs.
export function createProp() {
  const tent=new THREE.Group();
  tent.name='병사 삼각 텐트';
  const V=(x,y,z)=>new THREE.Vector3(x,y,z), up=V(0,1,0), front=V(0,0,1);
  const {abs,sin,cos,exp,pow,sqrt,max,min,PI}=Math, TAU=2*PI;
  const color=hex=>new THREE.Color(hex);
  const mix=(a,b,t)=>a*(1-t)+b*t;
  const smooth=t=>t*t*(3-2*t);
  let seed=5449;
  const rand=()=> (seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296;
  const R=(a,b)=>a+(b-a)*rand();

  // Hand-painted canvas selvedges, waxed seams and traces of mending.
  function duck(door) {
    const c=document.createElement('canvas');
    c.width=c.height=1024;
    const g=c.getContext('2d');
    function band(y,h,tint) {
      g.fillStyle=tint;g.fillRect(0,y,1024,h);
    }
    function line(x,y,X,Y,tint,w,dashes=[]) {
      g.strokeStyle=tint;g.lineWidth=w;g.setLineDash(dashes);
      g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke();
    }
    const shade=g.createLinearGradient(0,0,0,1024);
    for(const [y,tint] of [[0,'#e5c591'],[.12,'#f5deae'],[.58,'#edd3a1'],[.84,'#ceb07d'],[1,'#98785a']])
      shade.addColorStop(y,tint);
    band(0,1024,shade);
    for(let i=0;i<4;i++) {
      g.fillStyle=['#fff7d31a','#9457260d','#fffbdf09','#b7845912'][i];
      g.fillRect(i*256,0,256,1024);
    }
    if(!door) {
      band(0,27,'#264958');band(27,4,'#bb6533');
      band(33,3,'#ffebbd');
      line(0,19,1024,19,'#95a7a1',2,[5,4]);
    }
    band(807,6,'#c45832');
    band(818,3,'#e9cb86');
    band(824,200,'#284552');
    band(836,15,'#386073');
    band(851,2,'#d7af6c');
    band(859,4,'#cbb684');
    band(992,6,'#243841');
    band(998,26,'#182e38');
    for(const y of [804,831,983,1013])line(0,y,1024,y,'#ead6a3a1',2,[6,5]);
    for(const x of (door?[562,944]:[26,254,512,770,998])) {
      line(x-6,0,x-6,1024,'#472d2338',4);
      line(x,0,x,1024,'#fff7d153',8);
      line(x+5,0,x+5,1024,'#64433750',1.7);
      line(x,0,x,1024,'#9363348c',1.9,[4,4]);
    }
    if(door) {
      g.fillStyle='#a7422c';g.fillRect(0,0,92,1024);
      g.fillStyle='#dd8145';g.fillRect(3,0,21,1024);
      line(76,0,76,1024,'#f7db99',4,[7,4]);
      line(95,0,95,1024,'#8c5836aa',4);
    } else {
      g.save();g.translate(704,683);g.rotate(-.13);
      g.fillStyle='#734b3555';g.fillRect(-47,-40,97,73);
      g.fillStyle='#d9b983';g.fillRect(-46,-42,95,71);
      g.strokeStyle='#8a603e';g.lineWidth=2;g.setLineDash([6,5]);g.strokeRect(-40,-36,82,59);
      line(-34,-13,37,4,'#97643742',2.5);
      g.restore();
    }
    for(let i=0;i<1024;i+=3) {
      line(i,0,i,1024,'#5f371512',1);
      line(0,i,1024,i,'#fffbe41f',1);
    }
    for(let i=0;i<4200;i++) {
      const x=rand()*1024,y=rand()*1024;
      g.fillStyle=i%2?'#51321a19':'#fff8d42a';
      g.fillRect(x,y,R(.5,2.6),R(1,4));
    }
    for(let i=0;i<150;i++){
      const x=rand()*1024,y=R(888,1024),r=R(1,9);
      g.fillStyle='#825e4835';
      g.beginPath();g.ellipse(x,y,r,r*.44,0,0,TAU);g.fill();
    }
    const t=new THREE.CanvasTexture(c);
    t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
    t.name=door?'Bound edges of the tent doors':'Field canvas • indigo skirt and linen seam stitches';
    return t;
  }

  function batch(name,roughness,metalness,map,both) {
    const positions=[],colors=[],uv=[],ids=[];
    return {
      v(p,c,u=0,v=0) {
        positions.push(p.x,p.y,p.z);colors.push(c.r,c.g,c.b);uv.push(u,v);
        return positions.length/3-1;
      },
      f(...a){ids.push(...a);},
      done(){
        const mesh=new THREE.BufferGeometry();
        for(const [key,a,n] of [['position',positions,3],['color',colors,3],['uv',uv,2]]) {
          mesh.setAttribute(key,new THREE.Float32BufferAttribute(a,n));
        }
        mesh.setIndex(ids);mesh.computeVertexNormals();
        const mat=new THREE.MeshStandardMaterial({
          name,vertexColors:true,roughness,metalness,map:map||null,
          side:both?THREE.DoubleSide:THREE.FrontSide
        });
        tent.add(new THREE.Mesh(mesh,mat));
      }
    };
  }
  const cloth=batch('Sunbleached cotton duck • indigo hems',.98,0,duck(false),false);
  const doors=batch('Gathered canvas • madder binding',.97,0,duck(true),true);
  const trim=batch('Waxed leather, twine and groundsheet',.83,0,null,true);
  const wood=batch('Split ash • seasoned honey grain',.81,0);
  const brass=batch('Brass buckles and ferrules',.37,.68);
  const bark=0x87502c,grain=0xa86937,leather=0x915032, dark=0x522e23;
  const gold=0xd19a46, rope=0xdaba7d, indigo=0x314f5d;

  // A swept round section for poles, welts, brass rings, lashings and guy ropes.
  function sweep(bag,P,radii,tint,n=7,closed=false) {
    let last,first,axis;
    const striations=Array.from({length:n},()=>bag===wood?R(.62,1.35):1);
    for(let i=0;i<P.length;i++){
      const dir=P[min(i+1,P.length-1)].clone().sub(P[max(i-1,0)]).normalize();
      if(!axis)axis=abs(dir.y)<.92?up.clone():front.clone();
      axis.addScaledVector(dir,-axis.dot(dir)).normalize();
      const b=axis.clone().cross(dir);
      const row=[];
      for(let j=0;j<n;j++) {
        const a=j/n*TAU, radius=Array.isArray(radii)?radii[i]:radii;
        const p=P[i].clone().addScaledVector(axis,sin(a)*radius).addScaledVector(b,cos(a)*radius);
        p.y=max(p.y,0);
        const c=color(tint).multiplyScalar(striations[j]*(bag===wood?.69+.39*i/(P.length-1):1));
        row.push(bag.v(p,c,j/n,i/(P.length-1)));
      }
      if(last)for(let j=0;j<n;j++){
        const k=(j+1)%n;
        bag.f(last[j],last[k],row[j],row[j],last[k],row[k]);
      }
      if(!i)first=row;
      last=row;
    }
    if(!closed) {
      const a=bag.v(P[0],color(tint).multiplyScalar(.74));
      const b=bag.v(P[P.length-1],color(tint).multiplyScalar(1.15));
      for(let j=0;j<n;j++){
        const k=(j+1)%n;
        bag.f(a,first[k],first[j],b,last[j],last[k]);
      }
    }
  }
  function ring(bag,center,ax,bx,thick,tint,n=12) {
    const pts=[];
    for(let j=0;j<=n;j++){
      const a=j*TAU/n;
      pts.push(center.clone().addScaledVector(ax,cos(a)).addScaledVector(bx,sin(a)));
    }
    sweep(bag,pts,thick,tint,5,true);
  }
  function span(bag,a,b,r,tint,n=6) {sweep(bag,[a,b],r,tint,n);}
  function grid(bag,W,H,point,flip) {
    let last;
    for(let i=0;i<=H;i++){
      const row=[];
      for(let k=0;k<=W;k++) {
        const [p,c,u,v]=point(k/W,i/H);
        row.push(bag.v(p,c,u,v));
        if(i&&k){
          const a=last[k-1],b=last[k],d=row[k-1],e=row[k];
          if(flip)bag.f(a,d,b,b,d,e);
          else bag.f(a,b,d,b,e,d);
        }
      }
      last=row;
    }
  }

  // Sags between the upright posts. The lines of tension fan upwards
  // from each of the three reinforced tie points on a side.
  function fly(t,v,s) {
    const ripple=.016*sin(PI*(4.7*v+.43*t+s*.4))+.009*sin(PI*(8*v+.6*t));
    let strain=0;
    for(const tab of [-.94,0,.94]) {
      const d=sqrt((t-.78)**2+(v-tab)**2);
      const slope=(v-tab)*7/(.25+abs(t-.78));
      strain+=exp(-d*3.4)*(.049*cos(slope)+.027*cos(2*slope));
    }
    const curtain=pow(t,6)*(.012*cos(23*v+.2*s)+.021*sin(12*v-t));
    const fabric=(strain+ripple+curtain)*smooth(min(1,t*4));
    const x=1.32*t-.085*sin(PI*t)+fabric;
    const y=mix(1.986,.016,t)-.104*(1-v*v)*(1-t)+
      sin(PI*t)*(.46*fabric+.021*sin(7*v+2*t))+pow(t,7)*.011*(1+cos(14*v));
    const z=1.42*v-.026*sin(t*PI)*v*v*v;
    return V(s*x,y,z);
  }
  for(const s of [-1,1]) {
    for(const inside of [false,true])grid(cloth,46,27,(u,t)=>{
      const v=2*u-1;
      const val=inside?.095+.20*pow(u,4):(.97-.12*t-.25*pow(t,10))*(1-.06*cos(v*4*PI));
      return [fly(t,v,s),color(0xfffaf2).multiplyScalar(val),u,1-t];
    },(s<0)!==inside);
    for(const f of [-1,1]) {
      const edge=Array.from({length:26},(_,i)=>fly(i/25,f,s));
      sweep(trim,edge,.017,indigo,7);
    }
    const hem=Array.from({length:37},(_,i)=>fly(1,i/18-1,s));
    sweep(trim,hem,.013,0x253741,6);
  }
  const crest=Array.from({length:35},(_,i)=>fly(0,i/17-1,1));
  sweep(trim,crest,.033,indigo,9);

  // Front flaps are gathered around a leather cinch. The rear wall is laced shut.
  const waist=.619;
  function leaf(t,u,s,f) {
    const outer=fly(t,.966*f,s), d=abs(t-waist), frontDoor=f>0;
    const fullness=frontDoor?exp(-d*2.5):0;
    const open=t<waist?.804*(1-(1-t/waist)**2):mix(.804,s<0?.43:.57,smooth((t-waist)/(1-waist)));
    const edge=frontDoor?abs(outer.x)*open:.001;
    const q=sin(PI*u);
    const x=s*mix(edge,abs(outer.x),u);
    const lift=(1-u)*(.024+.051*sin(t*PI)+.022*t*t)*(frontDoor?1:0);
    const pinch=frontDoor?exp(-d*d/.005):0;
    const y=outer.y+lift*(1-pinch)+q*.008*sin(u*9*PI);
    const pleat=sin(6*PI*u+1.1*sin(t*4+s))*.031+cos(10*PI*u+t)*.018;
    const drape=.065*sin(t*PI)+pleat*(.31+.92*fullness)+.064*fullness;
    const z=mix(outer.z+f*(q*drape+(1-u)*.038*fullness),
      1.424+.055*sin(5.5*PI*u+1.1*(t-waist))+.012*(.5-u),pinch);
    return V(x,y,z);
  }
  for(const s of [-1,1])for(const f of [-1,1]) {
    grid(doors,22,24,(u,h)=>{
      const t=mix(.015,1,h);
      const l=(f>0?.86:.46)*(.89+.1*sin(10*u+7*t))*(.65+.35*sin(PI*t));
      const P=leaf(t,u,s,f);
      return [P,color(0xffefe0).multiplyScalar(l),u,1-t];
    },s*f>0);
    const lip=Array.from({length:26},(_,i)=>leaf(mix(.015,1,i/25),0,s,f));
    sweep(trim,lip,.012,f>0?0xa74b2d:dark,6);
    const bottom=Array.from({length:21},(_,i)=>leaf(1,i/20,s,f));
    sweep(trim,bottom,.011,indigo,5);
    if(f<0)continue;
    const anchor=leaf(waist,.5,s,1);
    anchor.z=1.425;
    const spanX=.084, spanZ=.076;
    // A visible copper stud and two pale stitched edges on each tie-back.
    grid(trim,20,2,(u,h)=>{
      const a=u*TAU;
      const p=anchor.clone().add(V(spanX*sin(a),.076*(h-.5)-.03*cos(a),spanZ*cos(a)));
      return [p,color(leather).multiplyScalar(.72+h*.43),u,h];
    },false);
    for(const d of [-.031,.031]){
      const pts=Array.from({length:19},(_,i)=>{
        const a=i/18*TAU;
        return anchor.clone().add(V(spanX*sin(a),d-.03*cos(a),spanZ*cos(a)));
      });
      sweep(trim,pts,.0054,0xdf9653,5,true);
    }
    const button=anchor.clone().add(V(0,-.029,spanZ));
    span(brass,button,button.clone().add(V(0,0,.019)),[.024,.016],gold,9);
    const strapEnd=button.clone().add(V(-s*.055,-.174,.024));
    sweep(trim,[button.clone().add(V(-s*.035,0,0)),button.clone().add(V(-s*.064,-.079,.019)),strapEnd],
       [.016,.018,.008],leather,5);
  }

  // Shaded interior and a folded-in waterproof ground cloth.
  grid(trim,16,36,(u,v)=>{
    const x=2*u-1,z=2*v-1;
    const p=V(mix(fly(1,z,-1).x,fly(1,z,1).x,u),mix(.009+.006*cos(x*13)*sin(z*15),
      fly(1,z,1).y,pow(x,12)),1.357*z);
    const c=color(0x45372b).multiplyScalar(.39+.57*pow(v,6));
    return [p,c,u,v];
  },true);
  for(let j=0;j<5;j++){
    const y=.28+j*.297;
    const a=V(-.067,y,-1.416), b=V(.067,y+.015,-1.425);
    span(trim,V(-.016,y,-1.36),a,.012,rope);
    span(trim,V(.016,y,-1.36),b,.012,rope);
    sweep(wood,[a,a.clone().lerp(b,.09),a.clone().lerp(b,.91),b],[.009,.017,.017,.009],grain);
  }
  // Shaped ridge beam, capped mast ends and simple camp lashings.
  sweep(wood,[-1.595,-1.56,-1.40,-.65,0,.65,1.40,1.56,1.595].map(z=>V(0,1.84-.087*(1-(z/1.6)**2),z)),
    [.045,.061,.049,.044,.043,.044,.049,.061,.045],grain,11);
  for(const f of [-1,1]){
    sweep(wood,[V(0,0,f*1.25),V(0,.06,f*1.25),V(.012,.79,f*1.244),V(0,1.772,f*1.25),V(0,1.819,f*1.25)],
        [.049,.057,.046,.052,.048],bark,10);
    for(const y of [.092,1.664,1.698,1.732]) {
      ring(trim,V(0,y,f*1.25),V(.052,0,0),V(0,0,.052),.016,y<1?dark:rope,11);
    }
    sweep(brass,[1.534,1.55,1.57].map(z=>V(0,1.834,f*z)),[.065,.072,.065],gold,12);
    for(let i=0;i<3;i++) {
      ring(trim,V(0,1.83,f*(1.445+.029*i)),V(.064,0,0),V(0,.064,0),.016,rope);
    }
  }

  // Leather tabs and brass grommets transfer the load into hemp guys.
  for(const s of [-1,1])for(const v of [-.94,0,.94]) {
    const surface=fly(.764,v,s), out=V(.845*s,.534,0);
    const eye=surface.clone().addScaledVector(out,.061);
    const tangent=V(.534*s,-.845,0);
    const gusset=[[-.076,0],[-.05,-.095],[.05,-.095],[.081,0],[.042,.094],[-.042,.094]];
    const center=trim.v(eye.clone().addScaledVector(out,-.014),color(leather));
    const edges=gusset.map(([a,b])=>{
      const p=fly(.764+a,v+b,s).addScaledVector(out,.014);
      return trim.v(p,color(a<0?0xab683b:dark));
    });
    for(let j=0;j<edges.length;j++)trim.f(center,edges[j],edges[(j+1)%edges.length]);
    ring(brass,eye,front.clone().multiplyScalar(.047),tangent.clone().multiplyScalar(.047),.012,gold,12);

    const foot=V(s*R(1.69,1.79),0,1.67*v);
    const pegDir=V(s*.33,1,.14*v);
    const at=h=>foot.clone().addScaledVector(pegDir,h);
    sweep(wood,[0,.07,.176,.246,.263].map(at),[.034,.041,.04,.046,.029],grain,7);
    sweep(trim,[at(.181),at(.217)],[.043,.045],dark,7);
    const tie=at(.145);
    const cross=V(.967,-s*.32,0);
    for(let i=0;i<2;i++)ring(trim,at(.128+i*.027),V(0,0,.041),cross.clone().multiplyScalar(.043),.014,rope,9);
    const line=t=>eye.clone().lerp(tie,t).addScaledVector(up,-.044*sin(t*PI));
    sweep(trim,[eye.clone().addScaledVector(front,.039),line(.06),line(.33),line(.67),tie],.014,rope,6);
    sweep(trim,[eye.clone().addScaledVector(front,-.039),line(.13).addScaledVector(front,-.034),line(.245)],.011,rope,5);
    const mid=line(.235);
    span(wood,mid.clone().add(V(-.023*s,.056,-.019)),mid.clone().add(V(.023*s,-.056,.019)),.024,grain,6);
    span(trim,at(.132),at(.132).add(V(.031*s,-.079,.11)),[.014,.009],rope);
  }

  for(const b of [cloth,doors,trim,wood,brass])b.done();
  return tent;
}

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// 도공의 돌림판. Kick wheel centred over the spindle, floor at zero.
export const view=[.59,.531,1];

export function createProp(){
  const model=new THREE.Group();
  model.name='도공의 돌림판';
  const {sin,cos,max,min,abs,PI,sqrt}=Math, tau=PI*2;
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
  const C=h=>new THREE.Color(h);
  const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
  const ring=(n,f)=>seq(n,i=>f(i*tau/n,i));
  let seed=447731;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);

  // Planed oak. A few knots interrupt a field of long, swaying fibres.
  function grain(end){
    const canvas=document.createElement('canvas');
    const w=canvas.width=256,h=canvas.height=end?256:512;
    const context=canvas.getContext('2d'),pixels=context.createImageData(w,h);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const u=x/w,v=y/h,t=tau*v;
      const bulge=(a,b)=>Math.exp(-((u-a)**2*141+(v-b)**2*454));
      const knot=bulge(.32,.29)+bulge(.72,.79);
      const bend=u+.024*sin(t+.63*sin(3*tau*u))+.007*cos(t*3+tau*u)
        +.047*knot*sin(tau*u)+.005*sin(t*5-4*tau*u);
      const a=end?tau*(9.3*Math.hypot(u-.12,v-.44)+.11*sin(28*u+v*8))
        :tau*(11*bend+.36*sin(4*tau*bend)+.13*sin(t+5*tau*bend));
      const waver=sin(a)+.44*cos(2.03*a+.22*sin(t))+sin(a*3.1)*.27;
      const vein=max(0,cos(a+.35*sin(a)))**7;
      const q=225+13*waver-26*vein+(rand()-.5)*6-45*knot;
      const i=(y*w+x)*4;
      pixels.data[i]=q+1;pixels.data[i+1]=q-3*vein;
      pixels.data[i+2]=q-7*vein;pixels.data[i+3]=255;
    }
    context.putImageData(pixels,0,0);
    if(!end)for(let i=0;i<155;i++){
      const x=rand()*w,y=rand()*h,dy=rand()*55+7,dx=rand()*4-2;
      context.beginPath();context.moveTo(x,y);
      context.quadraticCurveTo(x+dx,y+.57*dy,x+dx*1.5,y+dy);
      context.strokeStyle=rand()<.56?'rgba(136,85,44,.31)':'rgba(255,249,221,.38)';
      context.lineWidth=rand()*1.6+.45;context.stroke();
    }
    const map=new THREE.CanvasTexture(canvas);
    map.colorSpace=THREE.SRGBColorSpace;
    map.wrapS=map.wrapT=THREE.RepeatWrapping;
    map.name=end?'Oak end grain':'Planed oak fibres';
    return map;
  }
  const parts=[];
  function material(name,color,metalness,roughness,map=null){
    const mat=new THREE.MeshStandardMaterial({name,color,map,vertexColors:true,metalness,roughness,side:THREE.DoubleSide});
    const entry={mat,pos:[],normal:[],color:[],uv:[]};
    parts.push(entry);return entry;
  }
  const wood=material('Oiled oak joinery',0xffffff,.02,.59,grain(false));
  const end=material('Sawn ends of oak beams',0xffffff,.01,.7,grain(true));
  const iron=material('Hammered blue iron',0x485664,.66,.38);
  const brass=material('Worn yellow brass',0xd49951,.65,.31);
  const clay=material('Freshly thrown terracotta',0xffffff,.026,.413);
  const slip=material('Pale wet throwing slip',0xffffff,.03,.49);
  const teal=material('Blue green ceramic dip bowl',0x2d8583,.08,.245);
  const tan=C(0xc38748),oak=C(0xa85e32),brown=C(0x75412a);
  const mud=C(0xd2885b),cream=C(0xdeb78a);
  function put(m,p,n,c,u,v){
    m.pos.push(p.x,p.y,p.z);m.normal.push(n.x,n.y,n.z);
    if(typeof c==='number')m.color.push(c,c,c);else m.color.push(c.r,c.g,c.b);
    m.uv.push(u,v);
  }
  function mesh(m,rows,tone=1,closed=true,texture=null){
    const n=rows[0].length,h=rows.length,end=closed?n:n-1;
    const grid=rows.map((row,j)=>row.map((p,i)=>{
      const a=row[i===n-1&&!closed?i:(i+1)%n].clone().sub(row[!i&&!closed?i:(i+n-1)%n]);
      const b=rows[min(h-1,j+1)][i].clone().sub(rows[max(j-1,0)][i]);
      const c=typeof tone==='function'?tone(i,j,p):tone;
      return [p,a.cross(b).normalize(),c];
    }));
    function vertex(i,j){
      const pt=grid[j][i%n],uv=texture?texture(pt[0],i,j):[i/end,j/(h-1)];
      put(m,...pt,...uv);
    }
    for(let j=0;j<h-1;j++)for(let i=0;i<end;i++){
      vertex(i,j);vertex(i+1,j);vertex(i,j+1);
      vertex(i+1,j);vertex(i+1,j+1);vertex(i,j+1);
    }
  }
  const offset=(x,y,z)=>(a,b,c)=>V(x+a,y+b,z+c);
  const across=(x,y,z)=>(a,b,c)=>V(x+Math.sign(x)*b,y-Math.sign(x)*a,z+c);
  const front=(x,y,z)=>(a,b,c)=>V(x+Math.sign(z)*a,y-c,z+Math.sign(z)*b);
  const center=offset(0,0,0);
  function turn(m,place,rows,n=24,tone,texture){
    const rings=rows.map(([y,r],j)=>ring(n,(a,i)=>place(r*sin(a),y,r*cos(a),a,j,i)));
    mesh(m,rings,tone||((i,j)=>rows[j][2]??1),true,texture);
  }
  function box(x,y,z,w,h,d,col,rad=.009,angles=[0,0,0],m=wood){
    const g=new RoundedBoxGeometry(w,h,d,1,rad);
    const pos=g.getAttribute('position'),normal=g.getAttribute('normal');
    const mat=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...angles));
    const origin=V(x,y,z),axis=w>=h&&w>=d?'x':h>d?'y':'z';
    const [a,b]=axis==='x'?['z','y']:axis==='y'?['x','z']:['x','y'];
    const du=rand(),dv=rand();
    let cap=false;
    for(let i=0;i<pos.count;i++){
      const p=V().fromBufferAttribute(pos,i),n=V().fromBufferAttribute(normal,i);
      if(i%3===0)cap=m===wood&&abs(n[axis]+V().fromBufferAttribute(normal,i+1)[axis]+
        V().fromBufferAttribute(normal,i+2)[axis])>2.63;
      let u=du+(p[a]+.81*p[b])*4.7,v=dv+p[axis]*1.098;
      if(cap){u=.44+p[a]*3.75;v=.49+p[b]*3.75}
      p.applyMatrix4(mat).add(origin);
      n.transformDirection(mat);
      const k=(cap?.9:1)*(.83+.13*n.y+.15*min(1,p.y/.62)+.051*sin(p.z*12-p.x*17))
        *(p.y<.04?.72:1);
      put(cap?end:m,p,n,typeof col==='number'?k*col:col.clone().multiplyScalar(k),u,v);
    }
    g.dispose();
  }
  function pin(place,r,m=brass){
    turn(m,place,[[-.005,r*.92,.6],[0,r,.89],[r*.32,r*.88,1.18],
      [r*.63,r*.46,1.08],[r*.69,.00012,1]],9);
  }
  function frame(){
    // Two skids connect to the lower journal. Both revolving disks have
    // clear space inside the posts and over the central transverse beam.
    box(0,.041,0,.842,.082,.159,brown,.009);
    for(const s of [-1,1]){
      box(.418*s,.047,0,.131,.094,.874,oak,.012);
      box(.401*s,.567,0,.15,.121,.807,tan.clone().lerp(oak,.36),.013);
      for(const f of [-1,1]){
        const x=s*.411,z=f*.313;
        box(x,.301,z,.105,.473,.108,oak.clone().lerp(tan,rand()*.49),.008,
          [-.062*f,0,s*.042]);
        box(x+.008*s,.142,z+.011*f,.113,.041,.116,.88,.005,
          [-.062*f,0,s*.042],iron);
        pin(front(.418*s,.142,.394*f),.011);
        pin(across(.474*s,.142,z+.011*f),.011);
        box(s*.401,.567,.313*f,.157,.128,.065,1.04,.006,[0,0,0],iron);
        pin(across(.479*s,.564,.313*f),.016);
        pin(offset(.402*s,.631,f*.313),.014,brass);
        pin(front(.418*s,.049,.439*f),.018,iron);
      }
    }
    box(0,.554,0,.83,.128,.169,tan.clone().lerp(oak,.49),.01);
    box(0,.55,-.321,.737,.115,.093,oak,.009);
    for(const s of [-1,1]){
      box(.48*s,.565,0,.021,.077,.099,brown,.005);
      pin(across(.492*s,.565,0),.013,iron);
      for(const f of [-1,1]){
        box(.152*s,.552,.087*f,.038,.109,.01,.89,.003,[0,0,0],iron);
        pin(front(.152*s,.577,.093*f),.009);
        pin(front(.152*s,.525,.093*f),.009);
      }
    }
  }
  function drive(){
    turn(iron,center,[[.067,.061],[.083,.083,.72],[.097,.082,1.05],[.11,.062,.81],[.139,.056]],20);
    const axle=[[.222,.081,.47],[.256,.073,.78],[.266,.061,.8],
      [.286,.057,.99],[.322,.048,.95],[.398,.048,.87],[.449,.056,.77],
      [.458,.064,.88],[.482,.063,.71],[.502,.047,.66],[.662,.043,.63]];
    turn(wood,center,axle,24,(i,j)=>oak.clone().multiplyScalar(axle[j][2]),
      (p,i)=>[i/12,p.y*1.38]);
    turn(iron,center,[[.446,.05,.64],[.456,.068,.61],[.473,.071,.87],
      [.479,.084,1],[.502,.085,.87]],24);
    turn(brass,center,[[.42,.047,.63],[.424,.055,.98],[.431,.058,1.22],
      [.443,.058,.94],[.448,.054,1.03],[.451,.048,.82]],20);
    turn(iron,center,[[.596,.086],[.626,.096,.93],[.636,.091,1.17],
      [.644,.068,.74],[.657,.065,.88],[.665,.091,.81],[.674,.094,1.1],[.689,.13,.79]],24);
    turn(brass,center,[[.638,.063,.59],[.642,.078,1.1],[.652,.078,1.03],[.657,.064,.75]],20);
  }
  function flywheel(){
    const stock=[[.129,.002],[.129,.333],[.132,.35],[.14,.358],[.211,.358],[.219,.352],[.22,.001]];
    turn(wood,center,stock,48,(i,j)=>brown.clone().multiplyScalar(j<2?.69:.89),
      (p,i,j)=>[p.z*4.1,p.x]);
    // Tongued boards cut to a circle. Each exposed plank has a worn bevel.
    for(let j=0;j<7;j++){
      const lo=-.35+.1*j+.001,hi=lo+.0988,du=rand(),dv=rand();
      const spec=[[lo,.219],[lo+.002,.223],[lo+.005,.2255],
        [lo+.022,.226],[lo+.054,.226],[hi-.022,.226],[hi-.005,.2255],[hi-.002,.223],[hi,.219]];
      const rows=spec.map(([z,h])=>seq(4,i=>{
        const x=(i/3*2-1)*sqrt(.35*.35-z*z);
        return V(x*cos(.27)+z*sin(.27),h,-x*sin(.27)+z*cos(.27));
      }));
      const col=tan.clone().lerp(oak,.22+rand()*.72);
      mesh(wood,rows,(i,k)=>col.clone().multiplyScalar([.58,.86,1.14,1,.97,.95,1.07,.83,.62][k]),false,
        (p,i,k)=>[(spec[k][0]+du)*4.4,dv+p.x*1.02-.266*p.z]);
    }
    turn(iron,center,[[.126,.321,.62],[.126,.347,.72],[.129,.359,1.08],
      [.136,.366,1],[.149,.366,.97],[.153,.364,.74],[.16,.363,.9],
      [.194,.363,.93],[.199,.366,1.06],[.214,.366,1.1],[.224,.359,.89],
      [.227,.348,1.16],[.227,.339,1.13],[.224,.336,.71],[.215,.339,.63]],48);
    turn(iron,center,[[.214,.08,.65],[.224,.104,.66],[.235,.105,1.06],
      [.241,.095,.93],[.244,.071,.95],[.258,.068,.73],[.261,.064,.65]],20);
    for(let i=0;i<16;i++){
      const a=i*tau/16,x=sin(a),z=cos(a);
      pin((u,v,w)=>V((v+.363)*x+u*z,.176-w,(v+.363)*z-u*x),.011);
      if(i%2===0)pin(offset(x*.3,.225,z*.3),.009,iron);
      if(i%4===0)pin(offset(x*.086,.243,z*.086),.009);
    }
  }
  function head(){
    const shape=[[.663,.023,.55],[.668,.128,.65],[.681,.177,.89],[.684,.295,.73],
      [.69,.309,.95],[.701,.315,1.06],[.745,.315,.96],[.756,.31,.92],[.757,.001,.75]];
    turn(wood,center,shape,48,(i,j)=>tan.clone().multiplyScalar(shape[j][2]),
      (p,i,j)=>[i/8,p.y*4]);
    turn(iron,center,[[.688,.309,.87],[.694,.318,1.1],[.71,.318,.94],[.715,.313,.7],
      [.738,.313,.81],[.742,.321,1.07],[.756,.322,1.15],[.761,.318,.82],
      [.763,.288,.78]],48);
    const rows=[[.751,.316,0x804630],[.76,.322,0xb46840],[.772,.322,0xc89063],
      [.779,.315,0xe0b990],[.781,.306,0xd29b71],[.781,.29,0xb67d54],
      [.78,.273,0xc08a61],[.782,.267,0xd19d74],[.782,.262,0xc69775],
      [.781,.242,0xa46449],[.782,.229,0xd9aa83],[.781,.21,0xc18158],
      [.78,.199,0xd79e76],[.781,.185,0xc48b62],[.781,.159,0xc48861],
      [.783,.15,0xe5bb90],[.782,.128,0xc88958],[.787,.113,0xb56a46],
      [.79,.087,0xc17a53],[.791,.004,0x98604b]];
    turn(slip,(x,y,z,a,j)=>{
      const t=j===0?-.009*max(0,sin(6*a)+.81*cos(15*a)):0;
      const w=1+.005*sin(a*6+j*.69)+.003*cos(3*a);
      return V(x*w,y+t,z*w);
    },rows,56,(i,j)=>C(rows[j][2]).lerp(C(0xbbaa91),j>3?.322:.12)
      .multiplyScalar(.861+.104*cos(tau*i/56-j*.4)+.065*cos(tau*i/28+j)));
    // Slip concentrated in arcs where the potter's fingers swept the plate.
    for(let j=0;j<12;j++){
      const start=rand()*tau,len=.56+rand()*2.3,r=.121+rand()*.168;
      const w=.0018+rand()*.003;
      const arc=seq(25,i=>{
        const t=i/24,a=start+t*len;
        return [0,1].map(k=>V((r+w*(.01+sin(t*PI))*k)*sin(a),.784,(r+w*(.01+sin(t*PI))*k)*cos(a)));
      });
      mesh(slip,arc,j%3===0?C(0xad7048):cream,false);
    }
  }
  function vessel(){
    // A freshly pulled neck with a soft thumb roll. The growing wall and
    // interior are part of the same profile, open to the base of the pot.
    const rows=[
      [0,.052,0x884324],[.004,.091,0x934626],[.009,.105,0xac5631],
      [.015,.107,0xbe683c],[.024,.102,0xb05832],[.027,.098,0x984328],
      [.033,.096,0xa9532d],[.046,.099,0xae4f2e],[.067,.115,0xbb5d36],
      [.082,.128,0xc66838],[.097,.136,0xc6683c],[.107,.139,0xbf5a32],
      [.118,.144,0xcd6b3d],[.131,.146,0xd57849],[.139,.144,0xca6436],
      [.146,.145,0xd47547],[.155,.143,0xd67a4c],[.168,.135,0xcc6a3d],
      [.18,.125,0xd87d4c],[.198,.099,0xd67a48],[.212,.086,0xc5653a],
      [.218,.083,0xbd5832],[.226,.083,0xc76c3d],[.233,.089,0xc0572f],
      [.238,.098,0xd06f44],[.246,.104,0xe79059],[.253,.103,0xda8754],
      [.259,.097,0xe09968],[.26,.088,0xe69968],[.255,.08,0xc2693f],
      [.244,.074,0x9e4b30],[.222,.071,0x8f3a20],[.204,.073,0x89351e],
      [.181,.106,0x8c3c23],[.158,.118,0x874327],[.132,.124,0x8e4124],
      [.094,.111,0x7e351c],[.059,.082,0x78361f],[.035,.067,0x8e492c],
      [.031,.002,0x672812]
    ];
    turn(clay,(x,y,z,a,j)=>{
      const t=y/.26;
      const w=1+.011*sin(a*3+t*3.7)+.006*cos(a*6+t*8)+.007*t*sin(a*2-t*1.6);
      const rim=.0044*t*t*(.39*sin(a*4)+.72*cos(a*2-1.7)+.4*cos(a));
      return V(x*w-.003*t,.782+y+rim+sin(a+j*.3)*.0012,z*w+.002*t);
    },rows,48,(i,j)=>C(rows[j][2]).multiplyScalar(.845+.076*sin(i*tau/24+j*.28)+.03*cos(i*.74+j*.21)));
    for(let i=0;i<12;i++){
      const a=rand()*tau,r=.133+rand()*.15,w=.002+rand()*.006;
      turn(slip,offset(sin(a)*r,.783,cos(a)*r),[[0,w],[w*.38,w*.84],[w*.52,.0001]],7,
        i%2===0?mud:cream);
    }
  }
  function dip(){
    // A little finger bowl seated in a bored recess in the left rail.
    const stand=offset(-.403,.627,.196);
    turn(iron,stand,[[-.005,.068,.38],[.001,.076,.73],[.006,.073,.95],
      [.008,.061,1],[.004,.052,.72]],20);
    turn(teal,stand,[[.001,.039,.68],[.009,.054,.77],[.024,.063,.87],
      [.061,.076,1.04],[.084,.079,1.27],[.089,.081,1.13],
      [.094,.078,1.06],[.095,.073,1.35],[.091,.069,.73],
      [.079,.067,.66],[.043,.059,.63],[.019,.045,.51],[.017,.001,.58]],24);
    turn(slip,stand,[[.072,.067,C(0x88724e)],[.07,.062,C(0xd2ab81)],
      [.071,.042,C(0xc69670)],[.07,.027,C(0xc09363)],[.07,.001,C(0xd5ab7c)]],22);
    for(let i=0;i<11;i++){
      const x=-.409+rand()*.103-.046,z=-.053+rand()*.126,w=.003+.008*rand();
      turn(slip,offset(x,.626,z),[[0,w],[.002,w*.9],[.0024,w*.12]],8,i%2?mud:cream);
    }
  }
  frame();drive();flywheel();head();vessel();dip();
  for(const {mat,pos,normal,color,uv} of parts){
    const geometry=new THREE.BufferGeometry();
    for(const [key,data,size] of [['position',pos,3],['normal',normal,3],['color',color,3],['uv',uv,2]])
      geometry.setAttribute(key,new THREE.Float32BufferAttribute(data,size));
    const part=new THREE.Mesh(geometry,mat);
    part.name=mat.name;
    model.add(part);
  }
  return model;
}

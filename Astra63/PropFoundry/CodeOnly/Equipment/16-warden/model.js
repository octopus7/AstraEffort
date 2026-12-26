import * as THREE from 'three';

// The Watch at Sunfall. Draughting units are centimetres, +Z is the front.
export const view = [0.41, 0.265, 1];

const pi = Math.PI, tau = 2 * pi, { sin, cos, abs, sqrt, pow } = Math;
const vec = (x,y,z) => new THREE.Vector3(x,y,z);
const color = v => new THREE.Color(v);
const mix = (a,b,t) => a+(b-a)*t;
const clamp = (a,b=0,c=1) => Math.min(c,Math.max(b,a));
function curve(values,t) {
  const n=values.length-1, s=clamp(t)*n, i=Math.min(n-1,Math.floor(s)), f=s-i;
  const x=values[i], y=values[i+1], dx=.5*(y-values[Math.max(0,i-1)]), dy=.5*(values[Math.min(n,i+2)]-x);
  return x+(dx+((3*(y-x)-2*dx-dy)+(2*(x-y)+dx+dy)*f)*f)*f;
}

// Subtle directional marks in the finishing wax and the planished metal.
function patina(hide) {
  if (typeof document === 'undefined') return null;
  const board=document.createElement('canvas');
  board.width=board.height=512;
  const c=board.getContext('2d');
  c.fillStyle='#fcfaf8'; c.fillRect(0,0,512,512);
  let state=7534;
  const rand=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
  c.lineCap='round';
  for(let i=0;i<1800;i++){
    const x=rand()*512, y=rand()*512, len=rand()**2*(hide?18:80)+3;
    const dy=rand()*(hide?7:3)-2;
    c.strokeStyle=rand()<.15?'#ffffff':hide?'#64384a':'#49436a';
    c.globalAlpha=rand()*(hide?.15:.09);
    c.lineWidth=i<200?rand()*(hide?13:9)+1:rand()*(hide?2:1.2)+.15;
    c.beginPath(); c.moveTo(x,y); c.quadraticCurveTo(x+len*.44,y+dy*.3,x+len,y+dy);
    c.stroke();
  }
  const tex=new THREE.CanvasTexture(board);
  tex.colorSpace=THREE.SRGBColorSpace;
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  tex.anisotropy=4;
  tex.name=hide?'Saddle hide grain':'Fine burnishing marks';
  return tex;
}

export function createProp() {
  const group=new THREE.Group();
  group.name='The Watch at Sunfall';
  group.scale.setScalar(.01);
  const brush=patina(false), grain=patina(true);
  const material=(name,metalness,roughness,map=null)=>new THREE.MeshStandardMaterial({
    name,color:0xffffff,metalness,roughness,map,side:THREE.DoubleSide,vertexColors:true
  });
  const plate=material('Storm blue tempered plate',.56,.37,brush);
  const bright=material('Frosted steel edges',.64,.31,brush);
  const gold=material('Burnished fire gilding',.63,.3,brush);
  const bronze=material('Patinated bronze recesses',.57,.45,brush);
  const leather=material('Russet oak tanned straps',.045,.58,grain);
  const cloth=material('Garnet wool lining',.03,.8,grain);
  const dark=material('Midnight leather and shadowed joins',.13,.66,grain);
  const enamel=material('Peacock vitreous enamel',.24,.22);
  const ivory=material('Milk glass cloisonne',.24,.29);
  const gem=material('Cut lagoon tourmaline',.27,.16);
  gem.emissive.setHex(0x003437);
  const batches=new Map();
  function batch(mat) {
    if(!batches.has(mat)) batches.set(mat,{pos:[],rgb:[],uv:[],index:[]});
    return batches.get(mat);
  }
  // Retain UVs and separate normal islands while collecting like materials.
  function vertex(b,p,c,u,v) {
    const tint=c.isColor?c:color(c);
    const j=b.pos.length/3;
    b.pos.push(p.x,p.y,p.z); b.rgb.push(tint.r,tint.g,tint.b); b.uv.push(u,v);
    return j;
  }
  function grid(mat,n,m,fn,shade,rev=false,scaleX=1,scaleY=1) {
    const b=batch(mat), start=b.pos.length/3;
    for(let j=0;j<=m;j++) for(let i=0;i<=n;i++) {
      const u=i/n, v=j/m, p=fn(u,v,i,j);
      const c=typeof shade==='function'?shade(u,v,p,i,j):shade;
      vertex(b,p,c,u*scaleX,v*scaleY);
      if(i && j){
        const d=start+j*(n+1)+i, a=d-n-2;
        if(rev) b.index.push(a,d,a+1,a,d-1,d);
        else b.index.push(a,a+1,d,a,d,d-1);
      }
    }
  }
  const shade=(lo,hi,t)=>color(lo).lerp(color(hi),clamp(t));
  const radial=a=>vec(sin(a),0,cos(a));
  const offset=(p,d)=>p.clone().addScaledVector(vec(p.x*.78,0,p.z).normalize(),d);
  const gild=[0x804122,0xbf6729,0xffce69,0xffe9a4,0xf6b548,0xb66021];
  const steel=[0x1e324d,0x446180,0x99c3d4,0xd2e8f0,0x96bbcd,0x416281];
  const welt=[0x321723,0x552419,0x9f4023,0xd47035,0xa54422,0x5b241f];
  const ink=0x182032;
  // A rolled edge with a dark foot and two differently pitched bevels.
  function trim(fn,steps,mat=gold,colors=gild,reverse=false) {
    const w=[0,.06,.22,.38,.8,1], h=[-.06,.42,.95,1,.8,-.06];
    grid(mat,steps,5,(u,v,i,j)=>fn(u,w[j],h[j]),(u,v,p,i,j)=>color(colors[j]).multiplyScalar(.95+.055*sin(12*u+1)),reverse);
  }
  function ring(fn,steps,profile,mat,reverse=false) {
    grid(mat,steps,profile.length-1,(u,v,i,j)=>fn(tau*u,profile[j][0],profile[j][1]),
      (u,v,p,i,j)=>color(profile[j][2]).multiplyScalar(.96+.04*sin(7*tau*u+.06*p.y)),reverse,3,1);
  }
  // Domed peened fasteners, with an oxidised shoulder seated in the skin.
  function stud(p,n,r=.55,mat=gold) {
    n=n.clone().normalize();
    const x=vec(0,1,0).cross(n).normalize(), y=n.clone().cross(x);
    const w=[1.14,1,.85,.53,.04], h=[-.26,.05,.28,.48,.58];
    const col=mat===gold?[0x542821,0xa45926,0xe99a36,0xffdc8d,0xffefbd]:steel;
    grid(mat,9,4,(u,v,i,j)=>p.clone().addScaledVector(x,w[j]*r*cos(u*tau)).addScaledVector(y,w[j]*r*sin(u*tau)).addScaledVector(n,h[j]*r),
      (u,v,q,i,j)=>col[j]);
  }
  // Bevel an outline in its own developed plane, then form it against a curved support.
  function relief(points,map,bottom,top,bv,mat,colors,finish,step=2.8) {
    const poly=points.map(([x,y])=>new THREE.Vector2(x,y));
    if(THREE.ShapeUtils.isClockWise(poly)) poly.reverse();
    const n=poly.length, b=batch(mat);
    const inset=poly.map((p,i)=>{
      const a=p.clone().sub(poly[(i+n-1)%n]).normalize(), z=poly[(i+1)%n].clone().sub(p).normalize();
      return new THREE.Vector2(-a.y-z.y,a.x+z.x).multiplyScalar(bv/Math.max(.36,1+a.dot(z)));
    });
    const cut=poly.map((p,i)=>p.clone().add(inset[i]));
    const widths=[.12,0,.22,1], depths=[bottom,top-bv,top-bv*.44,top];
    for(let i=0;i<n;i++){
      const k=(i+1)%n;
      grid(mat,Math.max(1,Math.ceil(poly[i].distanceTo(poly[k])/step)),3,(u,v,l,j)=>{
        const p=poly[i].clone().lerp(poly[k],u).addScaledVector(inset[i].clone().lerp(inset[k],u),widths[j]);
        return map(p.x,p.y,depths[j]);
      },(u,v,p,l,j)=>colors[j]);
    }
    const lookup=new Map();
    function add(p) {
      const key=Math.round(p.x*10000)+','+Math.round(p.y*10000);
      if(lookup.has(key)) return lookup.get(key);
      const pos=map(p.x,p.y,top);
      const idx=vertex(b,pos,typeof finish==='function'?finish(p.x,p.y):finish,p.x/30,p.y/30);
      lookup.set(key,idx);
      return idx;
    }
    function tri(a,d,e,depth=0){
      const x=a.distanceToSquared(d), y=d.distanceToSquared(e), z=e.distanceToSquared(a);
      if(Math.max(x,y,z)<step*step || depth===8) { b.index.push(add(a),add(d),add(e)); return; }
      if(y>x && y>=z) [a,d,e]=[d,e,a];
      else if(z>x && z>=y) [a,d,e]=[e,a,d];
      const h=a.clone().lerp(d,.5);
      tri(a,h,e,depth+1); tri(h,d,e,depth+1);
    }
    for(const f of THREE.ShapeUtils.triangulateShape(cut,[])) tri(cut[f[0]],cut[f[1]],cut[f[2]]);
  }
  const chamfer=(x,y,w,h,s)=>[
    [x-w+s,y-h],[x+w-s,y-h],[x+w,y-h+s],[x+w,y+h-s],
    [x+w-s,y+h],[x-w+s,y+h],[x-w,y+h-s],[x-w,y-h+s]
  ];
  const goldFace=(x,y)=>shade(0xd78427,0xffdf87,.45+.42*cos(.52*x+.19*y));
  // A few tapered nicks catch the light along the lower rims.
  function nick(place,x,y,dx,dy,w) {
    grid(bright,3,2,(u,v)=>{
      const width=(.14+.86*sin(pi*u))*(v-.5)*w;
      return place(x+u*dx,y+u*dy+width,.064);
    },(u,v)=>shade(0xaccacf,0x304969,v));
  }

  // Chest and back use independent crowns and rim lines, meeting below the arm.
  const widths=[20.7,21.6,22.8,24.6,26.6,27.6,25.5,24.2,24.7];
  const arc=[1.51,1.51,1.51,1.51,1.5,1.35,1.05,.83,.82];
  const shoulders=[40.6,43.6,46.4,49.3,52.9,56.8,60.9,65.5,70.8];
  const crowns=[[34.2,37.8,42.4,47.1,52.1,56.4,60.6,64,66.3],[36.5,40,43.5,48,52.6,57,62,66.4,70.4]];
  const fronts=[[17.2,17.9,18.8,20.4,21.7,21.35,19.7,17.5,15.2],[14,14.3,14.8,15.1,15.5,15.2,14.5,12.55,10.2]];
  const edgeDepth=[.78,.82,.92,.96,1.3,4.6,8.45,9.15,7.1];
  function shell(side,u,v,d=0) {
    const rear=side<0?1:0, angle=curve(arc,v), a=angle*u, q=sin(a)/sin(angle);
    const y=mix(curve(crowns[rear],v),curve(shoulders,v),pow(abs(q),1.37));
    const edge=curve(edgeDepth,v)*(rear?.83:1);
    const z=mix(edge,curve(fronts[rear],v),(cos(a)-cos(angle))/(1-cos(angle)));
    const ridge=(rear?.46:1.33)*(1-.57*v)*pow(1-abs(q),4);
    return vec(q*curve(widths,v)+d*sin(a),y,side*(z+ridge+d*cos(a)));
  }
  function face(side) {
    return (x,y,h)=>{
      let lo=0,hi=1,t,p;
      for(let i=0;i<14;i++) {
        t=(lo+hi)*.5;
        const a=curve(arc,t),u=Math.asin(clamp(x/curve(widths,t),-1,1)*sin(a))/a;
        p=shell(side,u,t);
        if(p.y<y)lo=t;else hi=t;
      }
      return vec(x,y,p.z+side*h);
    };
  }
  const front=face(1), back=face(-1);
  // Flexible inner cuirass and the overlapping waist lames.
  ring((a,r,y)=>vec(r*sin(a),y,r*(cos(a)>0?.709:.554)*cos(a)),48,[
    [17,24,ink],[17.5,25,0x453337],[17.8,34,0x392734],[19.5,42,0x432e37],
    [22.3,49,0x543536],[23.9,52,0x351c26],[24.4,53.8,0x91624a],[22,54,0x211c28],
    [19,44,0x171624],[16.3,31,0x241c27],[16,24,0x110f1a]
  ],dark);
  for(let k=0;k<2;k++) {
    const y=29.1+4.18*k, r=19.35+k*.42;
    ring((a,t,h)=>vec((r+t)*sin(a),y+h+(.95+k*2.09)*abs(sin(a))+.93*k*Math.max(0,-cos(a)),
      ((cos(a)<0?12.31:15.27)+k*.46+t)*cos(a)),56,[
      [-1.7,.32,ink],[.31,0,ink],[.67,.37,0xaacae4],[.64,.89,0x617b95],
      [.17,2.18,0x385678],[-.02,4.71,0x1e3048],[-.18,7.6,ink],[-1.4,7.6,ink]
    ],plate);
  }
  for(const side of [1,-1]){
    const rear=side===-1, F=rear?back:front;
    grid(plate,52,24,(u,v)=>shell(side,u*2-1,v),(u,v,p)=>{
      const q=abs(2*u-1);
      const band=.12+.62*sin(v*2.8)+.16*cos(q*8+v*4)+.08*sin(q*15-v*7)+.045*sin(25*u+16*v);
      return shade(0x132d50,0x547fa9,band).multiplyScalar((rear?.93:1)*(1-.29*pow(q,8))*(1-.28*pow(1-v,6)));
    },rear,1.7);
    grid(dark,26,10,(u,v)=>shell(side,u*2-1,v,-1.3),(u,v)=>shade(0x191624,0x664039,v**3),!rear);
    for(const t of [0,1]) {
      grid(bronze,48,1,(u,v)=>shell(side,u*2-1,t,mix(-1.3,.17,v)),0x673728,!!t!==rear);
      trim((u,w,h)=>shell(side,u*2-1,t+(t?-1:1)*w*.044,.47*h),46,gold,gild,!!t!==rear);
      if(!t) trim((u,w,h)=>shell(side,u*2-1,.052+w*.012,h*.14),40,bright,steel,rear);
    }
    for(const s of [-1,1]){
      grid(bronze,24,1,(u,v)=>shell(side,s,u,mix(-1.3,.3,v)),0x633928,s===side);
      trim((u,w,h)=>shell(side,s*(1-.051*w),u,h*.53+.06),25,gold,gild,s!==side);
      trim((u,w,h)=>shell(side,s*(.939-.016*w),u,h*.18+.015),24,bright,steel,s!==side);
      // Raised wing-shaped flutes, chased with a narrow golden return.
      const wing=[[rear?3:6,rear?49.7:48],[14,51.4],[20,54.6],[24.4,58.9],[22,54.25],[17.8,50.5],[12.1,47.9],[rear?2.4:8,rear?47.2:46.4]];
      const place=(x,y,h)=>F(s*x,y,h);
      relief(wing,place,-.26,.53,.22,bright,steel,(x,y)=>shade(0x456787,0xabcbdb,(y-46)/12),2);
      relief([[rear?3:8,rear?46.4:46],[15.6,48.6],[20.6,51.7],[18.05,49.2],[14.6,47.25],[rear?2.4:8.1,rear?45.42:45.1]],place,-.18,.38,.115,gold,gild,goldFace,1.8);
      if(s===side) {
        nick(place,13,43.7,2.51,1.19,.21);
        nick(place,14.8,44.03,1.54,.71,.135);
        nick(place,17.1,43.4,.89,.41,.16);
      } else {
        nick(place,11.15,41.58,2.27,1.89,.17);
        nick(place,11.13,42.28,1.2,1.07,.14);
      }
      for(const v of [.115,.35,.55,.84]){
        const p=shell(side,.893*s,v,.05);
        stud(p,vec(s*.82,0,side*.48),.52);
      }
    }
  }

  // Four short straps clasp the breast and back plates under the arms.
  for(const s of [-1,1]) for(const v of [.13,.32]) {
    const base=shell(1,s,v);
    const clasp=(u,w,d)=>{
      const y=base.y+w*1.57, z=u*7.1, rear=u<0?1:0;
      let t=v+w*.065, a;
      for(let i=0;i<5;i++){
        const edge=curve(edgeDepth,t)*(rear?.83:1), cap=cos(curve(arc,t));
        a=Math.acos(clamp(mix(cap,1,(Math.max(abs(z),edge)-edge)/(curve(fronts[rear],t)-edge))));
        const h=mix(curve(crowns[rear],t),curve(shoulders,t),pow(sin(a)/sin(curve(arc,t)),1.37));
        t+=(y-h)/23;
      }
      return vec(s*(curve(widths,t)*sin(a)/sin(curve(arc,t))+.41+d),y,z);
    };
    grid(leather,14,4,(u,w)=>clasp(2*u-1,2*w-1,.05),(u,v)=>shade(0x54251e,0x9e4928,sin(pi*v)),s>0);
    for(const k of [-1,1]){
      grid(leather,14,1,(u,w)=>clasp(2*u-1,k,-w*.81),0x532416);
      grid(leather,5,1,(u,w)=>clasp(k,2*u-1,-w*.81),0x592a20);
      trim((u,w,h)=>clasp(u*2-1,k*(1-w*.21),h*.22),14,leather,welt);
      stud(clasp(.78*k,0,.09),vec(s,-.4,k*.53),.56);
    }
  }

  // The pauldrons are deliberately absent. A saddle of padded leather carries
  // the weight of the two shells across each shoulder.
  for(const s of [-1,1]) {
    function saddle(w,t,d) {
      const x=s*(18.7+w*5.3);
      const a=front(x,66.5,0), b=back(x,68.5,0);
      return vec(x,curve([66.5,69.9,71.25,71.75,71.4,70.6,68.5],t)+d*sin(pi*t),
        curve([a.z,a.z-.82,a.z*.54,1.5,b.z*.51,b.z+.42,b.z],t)+d*cos(pi*t));
    }
    grid(dark,8,16,(u,v)=>saddle(2*u-1,v,.03),(u,v)=>shade(0x462929,0x773624,sin(pi*u)),s<0);
    grid(dark,6,12,(u,v)=>saddle(2*u-1,v,-1.32),0x291c26,s>0);
    for(const k of [-1,1]){
      grid(leather,16,2,(u,v)=>saddle(k,u,mix(-1.32,0,v)),0x652a20,s===k);
      trim((u,w,h)=>saddle(k*(1-w*.122),u,h*.48),16,leather,welt,s!==k);
      trim((u,w,h)=>saddle(k*(.71-w*.11),u,h*.39),16,gold,gild,s!==k);
    }
    grid(leather,7,16,(u,v)=>saddle(1.34*u-.67,v,.36),(u,v)=>shade(0x763020,0xbd5929,sin(pi*u)),s<0);
    for(const k of [-1,1]) for(let i=0;i<13;i++) {
      grid(leather,2,2,(u,v)=>saddle(k*(.563+.036*v),.118+i*.063+u*.036,.39+.048*sin(v*pi)),
        (u,v)=>shade(0x6e2819,0xfeb961,sin(v*pi)));
    }
    for(const side of [1,-1]){
      const F=side===1?front:back;
      const centre=18.5, y0=side===1?62.7:63.9;
      const place=(x,y,h)=>F(s*(centre+x),y+y0,h);
      relief([[-3.28,6],[3.28,6],[3.28,-3.7],[2.94,-5.1],[0,-6.6],[-2.94,-5.1],[-3.28,-3.7]],
        place,-.32,.83,.41,leather,welt,(x,y)=>shade(0x69261c,0xbb552b,.56+.4*sin(x+y*.3)),1.5);
      if(side===1){
        relief(chamfer(0,.7,3.95,3.37,.91),place,.53,1.64,.34,gold,gild,goldFace,1.38);
        relief(chamfer(0,.7,3.02,2.51,.56),place,1.47,1.76,.1,bronze,[0x372026,0x633727,0x824b26,0x391b1e],0x371d1a,1.35);
        relief(chamfer(0,.78,2.46,2.46,.34),place,1.65,1.96,.19,leather,welt,0x973b1b,1.38);
        relief(chamfer(0,.86,.4,2.13,.19),place,1.74,2.39,.16,gold,gild,0xffc960,1.7);
        stud(place(0,-1.22,2.01),vec(s*.42,0,.91),.52,bronze);
      } else {
        for(const t of [-1,1]){
          relief(chamfer(0,t*2.24+.34,3.56,.73,.32),place,.35,1.58,.28,gold,gild,goldFace,1.6);
        }
      }
      stud(place(0,-4.37,.84),vec(s*.47,0,side*.9),.77);
    }
  }

  // Dished bevor with a reinforced lip and a second, softer lining inside it.
  function collar(a,v,d=0) {
    const f=Math.max(cos(a),0), b=Math.max(-cos(a),0);
    const bottom=69.7-8.55*f*f-2.46*b*b, top=75.8-4.3*f*f+1.45*b;
    const rx=curve([17.6+1.84*b,15.35+.89*b,13.68,13.12,13.38],v);
    const rz=curve([14.8+6.25*f+.76*b,13.53+3.7*f+1.08*b,11.75+1.88*f+1.37*b,10.7+.9*f+.61*b,10.84+.44*f],v);
    return vec((rx+d)*sin(a),mix(bottom,top,v),(rz+d)*(f-pow(b,.72+.28*v)));
  }
  grid(plate,56,10,(u,v)=>collar(tau*u,v),(u,v)=>shade(0x21334f,0x88aebe,.18+.7*v+.13*sin(21*u)),false,2);
  grid(dark,56,8,(u,v)=>collar(tau*u,v,-2.33),(u,v)=>shade(0x181623,0x783627,pow(v,3)),true,2);
  grid(dark,56,4,(u,v)=>{
    const p=collar(tau*u,0,-2.33);
    return p.lerp(vec(10*sin(tau*u),53,10*cos(tau*u)),1-v);
  },(u,v)=>shade(0x0e0d18,0x181623,v),true);
  grid(dark,56,1,(u,v)=>collar(tau*u,0,-2.33*v),0x221622);
  trim((u,w,h)=>collar(tau*u,.16*w,h*.54+.1),56);
  trim((u,w,h)=>collar(tau*u,.225+.05*w,h*.24+.05),56,bright,steel);
  trim((u,w,h)=>collar(tau*u,.772+.17*w,h*.47+.08),56);
  ring((a,d,h)=>collar(a,.978,d).add(vec(0,h,0)),56,[
    [.12,-.35,0x552923],[.52,-.1,0xb76827],[.59,.39,0xffbf57],[.29,.74,0xffe5a4],
    [-.42,.81,0xe59335],[-.75,.43,0x79381d]
  ],gold);
  ring((a,d,h)=>collar(a,1,d).add(vec(0,h,0)),56,[
    [-.55,-.3,0x331824],[-.7,.58,0x93422a],[-1.07,.86,0xc7653e],[-1.69,.73,0x923027],
    [-2.41,.22,0x542227],[-2.34,-.74,0x451822]
  ],leather);
  for(let i=0;i<12;i++){
    const a=tau*(i+.5)/12;
    stud(collar(a,.535,.06),radial(a).setY(.36),.41);
  }

  // The castle badge. Each colour is a separate, bevelled cell fired onto the
  // domed shield. Its tower openings expose the peacock-blue enamel beneath.
  const shield=[[0,-13.45],[5.65,-9.69],[9.16,-5.99],[11.41,-1.23],[12.13,6.39],[9.16,7.01],
    [5.69,8.28],[0,10.49],[-5.69,8.28],[-9.16,7.01],[-12.13,6.39],[-11.41,-1.23],[-9.16,-5.99],[-5.65,-9.69]];
  const esc=(x,y,h)=>front(x,y+52.73,h+.49*clamp(1-(x*x+y*y)/165));
  const badge=(scale,lo,hi,bevel,mat,col,paint)=>relief(shield.map(([x,y])=>[x*scale,y*scale]),esc,lo,hi,bevel,mat,col,paint,2.05);
  badge(1.04,-.56,.6,.35,bronze,[ink,0x653223,0x925126,0x371e1e],0x421e1d);
  badge(1,.42,1.39,.41,gold,gild,goldFace);
  badge(.889,1.21,1.62,.22,bronze,[0x502d23,0xbb692c,0x633526,0x1e3541],0x142336);
  badge(.842,1.53,1.86,.14,enamel,[0x072534,0x055170,0x178da0,0x44e4db],
    (x,y)=>shade(0x032245,0x089eae,.52+y*.038+.19*cos(x*.47+.58*y)));
  const castle=[[-8,4],[-6.95,4],[-6.95,2.99],[-5.82,2.99],[-5.82,4],[-4.72,4],[-4.72,2.09],
    [-5.05,1.51],[-5.05,.16],[-2.61,.16],[-2.61,3.58],[-3.29,4.27],[-3.29,6.4],
    [-1.99,6.4],[-1.99,5.25],[-.65,5.25],[-.65,6.4],[.65,6.4],[.65,5.25],[1.99,5.25],[1.99,6.4],
    [3.29,6.4],[3.29,4.27],[2.61,3.58],[2.61,.16],[5.05,.16],[5.05,1.51],[4.72,2.09],[4.72,4],
    [5.82,4],[5.82,2.99],[6.95,2.99],[6.95,4],[8,4],[8,2.09],[7.51,1.51],[7.51,-2.84],
    [4.85,-4.29],[2,-5.64],[2,-2.5],[1.72,-1.53],[1.04,-.78],[0,-.44],[-1.04,-.78],[-1.72,-1.53],
    [-2,-2.5],[-2,-5.64],[-4.85,-4.29],[-7.51,-2.84],[-7.51,1.51],[-8,2.09]];
  relief(castle,esc,1.69,2.44,.13,gold,gild,goldFace,1.45);
  const inlay=castle.map(([x,y],i)=>{
    const [a,b]=castle[(i+castle.length-1)%castle.length], [c,d]=castle[(i+1)%castle.length];
    const m=new THREE.Vector2(x-a,y-b).normalize(), n=new THREE.Vector2(c-x,d-y).normalize();
    const t=.154/(1+m.dot(n));
    return [x+(m.y+n.y)*t,y-(m.x+n.x)*t];
  });
  relief(inlay,esc,2.37,2.72,.1,ivory,[0x82531f,0xe0bc75,0xfffbdc,0xfffae5],
    (x,y)=>shade(0xe3c895,0xfffcef,.55+.09*y),1.56);
  relief([[-1.97,-5.55],[-1.97,-2.55],[-1.68,-1.59],[-.98,-.85],[0,-.48],
    [.98,-.85],[1.68,-1.59],[1.97,-2.55],[1.97,-5.55],[0,-6.55]],esc,1.78,2.23,.11,
    enamel,[0x926329,0x05515b,0x024c65,0x01253c],(x,y)=>shade(0x063e5c,0x101933,.5+y*.13));
  relief([[0,-1.31],[.35,-2.81],[1.43,-3.35],[.35,-3.8],[0,-5.42],[-.35,-3.8],[-1.43,-3.35],[-.35,-2.81]],
    esc,2.19,2.47,.073,gold,gild,0xffdf7f);
  for(const x of [-6.21,0,6.21]) {
    const y=x?-.85:2.3;
    relief([[x-.43,y-.99],[x+.43,y-.99],[x+.43,y+.54],[x,y+1.1],[x-.43,y+.54]],esc,
      2.59,2.82,.06,enamel,[0xd19b4a,0xb3833f,0x1f696b,0x122943],0x10334b);
  }
  const lozenge=[[0,1],[1,0],[0,-1],[-1,0]];
  relief(lozenge.map(([x,y])=>[x*1.09,-7.77+y*1.73]),esc,1.8,2.28,.18,gold,gild,0xffd982);
  for(const x of [-1,1]) for(const [u,v] of [[10.96,5.49],[8.39,-5.64]]){
    stud(esc(x*u,v,1.37),vec(x*.27,.04,1),.39);
  }
  // The back carries the raised spine of the forging and its gilt anchor.
  relief([[0,38.5],[-2.6,50.2],[-1.52,57.4],[0,66.8],[1.52,57.4],[2.6,50.2]],
    back,-.26,.93,.64,bright,steel,0x7294ad,2);
  relief([[0,44.6],[-5.73,51.1],[0,60.3],[5.73,51.1]],back,.02,1.45,.46,gold,gild,goldFace,1.7);
  relief([[0,46.35],[-4.29,51.2],[0,58.37],[4.29,51.2]],back,1.34,1.79,.27,enamel,[0x6c351a,0x164055,0x1eafb6,0x118593],0x0a657c,1.7);
  relief([[-2.46,53.4],[-1.55,53.4],[-1.55,52.46],[-.56,52.46],[-.56,54.57],[.56,54.57],
    [.56,52.46],[1.55,52.46],[1.55,53.4],[2.46,53.4],[2.46,51.3],[0,48.8],[-2.46,51.3]],
    back,1.74,2.33,.16,gold,gild,0xffdc85);

  // A wool split skirt showing through the articulated metal. The folds
  // become broader towards its weighty hem.
  function lining(a,t,d=0){
    const wave=(.21+.81*t)*(.67*cos(14*a+.37*t)+.36*cos(27*a-.6*t));
    const f=pow(abs(cos(a)),22);
    return vec((18.1+7.36*t+wave+d)*sin(a),27-(22.8+f*5.18-4*sin(a)**2)*t,
      (13.7+(4.18+3.21*f)*t+wave+d)*cos(a));
  }
  grid(cloth,112,8,(u,v)=>lining(tau*u,1-v),(u,v,p)=>
    shade(0x4c1427,0xc93c2c,.5+.32*cos(u*tau*14+.37-.37*v)-.26*v),false,3);
  grid(dark,80,4,(u,v)=>lining(tau*u,1-v,-.48),0x3a1d27,true);
  grid(cloth,112,1,(u,v)=>lining(tau*u,1,-.48*v),0x611f28,true);
  trim((u,w,h)=>lining(tau*u,.975-.018*w,h*.1),112,gold,gild);
  for(const s of [-1,1]) {
    trim((u,w,h)=>lining(s*(.075+w*.015),.99-u*.8,.13*h),18,gold,gild,s<0);
  }
  // Tassets are joined from the top down. The upper two lames overlap
  // the rebated heads of the next ones, leaving their hems in shadow.
  for(const s of [-1,1]) for(let part=0;part<3;part++) {
    const side=part===1, rear=part===2;
    for(let k=0;k<3;k++) {
      function platePoint(u,v,d=0) {
        const q=2*u-1, t=k*.31+.38*v;
        const inner=(rear?.027:.046)+(rear?.065:.155)*t*t;
        const edge=1.098-.076*t;
        const ang=side?mix(edge-.008,pi-edge+.008,u):mix(inner,edge,u);
        const a=s*(rear?pi-ang:ang);
        const corner=Math.max(0,(abs(q)-.72)/.28);
        const r=(side?1.14:0)+1.61*v-.17+.56*(1-abs(q))-.32*q*q;
        const yEdge=side?4.45:rear?1.2:.45;
        const y=mix(26.9,yEdge,t)+(.88+.83*t)*abs(q)
          +corner*v**3*(1.27+.73*t)+(side?-.12:1.54*u*t);
        return vec((21.05+9.33*t+r+d)*sin(a),y,(15.98+5.88*t+r+d)*cos(a));
      }
      const reverse=rear?s<0:s>0;
      grid(plate,14,6,(u,v)=>platePoint(u,v),(u,v,p)=>{
        const hill=sin(pi*u)*.28+(.18+.46*v)+.072*cos(3*u*pi+.12*p.y);
        return shade(0x122443,0x547ba0,hill).multiplyScalar((side?.82:1)*(k===2?.99:1));
      },reverse);
      grid(dark,10,3,(u,v)=>platePoint(u,v,-.93),0x242032,!reverse);
      grid(bronze,14,2,(u,v)=>platePoint(u,1,-v*.93),0x4b2b24,reverse);
      grid(dark,12,1,(u,v)=>platePoint(u,0,-v*.93),ink,!reverse);
      for(const a of [0,1]){
        grid(bronze,6,1,(u,v)=>platePoint(a,u,-v*.93),0x543223,!!a!==reverse);
        if(k===2 || (!side && a===0)){
          trim((u,w,h)=>platePoint(a+(a?-1:1)*w*.036,u,h*.23+.01),6,
            gold,gild,!!a!==reverse);
        }
        const p=platePoint(a?.886:.114,.55,.05);
        stud(p,vec(p.x/29,.27,p.z/21),k===2?.59:.46);
      }
      const terminal=k===2;
      if((part+2*k+s)%3===0 || (!side && k===1)) {
        nick(platePoint,.24,.64,.13,-.21,.023);
        nick(platePoint,.33,.566,.092,-.142,.017);
      }
      trim((u,w,h)=>platePoint(u,1-w*(terminal?.162:.084),.025+h*(terminal?.36:.24)),14,
        terminal?gold:bright,terminal?gild:steel,!reverse);
      if(terminal) {
        trim((u,w,h)=>platePoint(u,.786-w*.045,.035+h*.16),14,bright,steel,!reverse);
        // Raised chevron at each shield tip.
        const crest=(u,v,h)=>platePoint(.5+.144*u,.754-.485*v,h);
        relief([[-1,.01],[-.35,.48],[0,1.02],[.35,.48],[1,.01],[0,-.27]],
          crest,-.09,.37,.09,gold,gild,0xf5b84c,.4);
        relief([[0,.63],[.27,.17],[0,-.05],[-.27,.17]],
          crest,.31,.51,.05,enamel,[0xa96423,0x154052,0x0c616f,0x37bbc2],0x12647b,.46);
      }
    }
  }

  // Belt with a gently dropped front and twin rolled welts.
  function beltPoint(a,h,d=0) {
    return vec((21.58+d)*sin(a),28.94+h+1.24*sin(a)**2,(17.02+d)*cos(a));
  }
  ring(beltPoint,68,[
    [-1.74,-2.8,0x331921],[-.22,-3.45,0x38181a],[.22,-3.35,0x854322],[.42,-3.03,0xb65827],
    [.42,-2.57,0x8c3a1f],[.25,-2.28,0x61261c],[.38,-1.84,0x974326],[.47,.24,0xaf4b26],
    [.4,1.79,0x87321c],[.27,2.18,0x65291d],[.47,2.53,0xb2532c],[.45,2.95,0xdb7e3d],
    [.12,3.33,0x8c3518],[-1.71,3.27,0x331a1c]
  ].map(([d,h,c])=>[h,d,c]),leather);
  for(const a of [.58,1.28,2.08,2.75,-.58,-1.28,-2.08,-2.75]){
    // Narrow folded leather suspension loops, continued under the metal.
    const loop=(u,v,d)=>{
      const h=-7.47+11.15*v, tip=1.03*abs(u*2-1)*pow(1-v,5);
      return beltPoint(a+(u-.5)*.195,h+tip,curve([2.25,1.84,1.12,.98,1,.33],v)+d+
        Math.max(0,1-2.29*v)*1.86*pow(sin(a),4));
    };
    grid(leather,6,9,(u,v)=>loop(u,v,.12),(u,v)=>shade(0x61221a,0xb45022,.3+.5*sin(u*pi)+.17*v));
    for(const e of [0,1]){
      trim((u,w,h)=>loop(e+(e?-1:1)*w*.122,u,h*.31),10,leather,welt,!e);
      grid(leather,10,1,(u,v)=>loop(e,u,-.63*v+.11),0x632519);
      grid(leather,6,1,(u,v)=>loop(u,e,-.77*v+.11),0x642616);
    }
    trim((u,w,h)=>loop(u,w*.086+.774,h*.36+.12),7,gold,gild);
    stud(loop(.5,.157,.16),radial(a).setY(.19),.68);
    stud(loop(.5,.623,.14),radial(a),.54);
  }
  for(const a of [.93,1.68,2.44,-.93,-1.68,-2.44,pi]){
    stud(beltPoint(a,0,.47),radial(a),.53);
  }
  function buckle(x,y,h) {
    const a=Math.asin(x/22);
    return vec(x,28.92+y,17.5*cos(a)+h);
  }
  relief(chamfer(0,0,6.81,4.24,1.94),buckle,-.82,.83,.5,bronze,[ink,0x4b2821,0x954f24,0x502b26],0x693820,2);
  relief(chamfer(0,0,6.39,3.96,1.7),buckle,.64,1.76,.45,gold,gild,goldFace,1.89);
  relief(chamfer(0,0,5.37,2.85,1.35),buckle,1.64,1.95,.18,bronze,[0xa8551d,0x69341c,0x4a2c22,ink],0x32202a,1.79);
  relief(chamfer(0,0,4.95,2.51,1.14),buckle,1.87,2.09,.12,leather,welt,0x78291d,1.67);
  relief(chamfer(0,0,6.43,.59,.36),buckle,1.94,2.51,.22,gold,gild,goldFace);
  relief([[0,4.94],[3.98,0],[0,-4.94],[-3.98,0]],buckle,1.75,2.86,.53,gold,gild,0xffd579);
  relief([[0,3.65],[2.89,0],[0,-3.65],[-2.89,0]],buckle,2.77,3.06,.16,bronze,[0xb1631e,0xbd7834,0x65301c,ink],0x142d35);
  const cuts=[0x168789,0x083751,0x10607b,0x26d5d1];
  for(let i=0;i<4;i++){
    const [x1,y1]=lozenge[i], [x2,y2]=lozenge[(i+1)%4];
    grid(gem,1,1,(u,v)=>{
      const f=1-.63*v;
      return buckle(2.42*mix(x1,x2,u)*f,3.09*mix(y1,y2,u)*f,3.03+1.09*v);
    },cuts[i],true);
  }
  relief([[0,1.18],[.916,0],[0,-1.18],[-.916,0]],buckle,4.03,4.19,.08,gem,
    [0x2e99a2,0x51f8e2,0x73fff0,0x49eace],0x47dccb);
  for(const [mat,b] of batches){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(b.pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    g.setAttribute('color',new THREE.Float32BufferAttribute(b.rgb,3));
    g.setIndex(b.index);
    g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,mat);
    mesh.name=mat.name;
    group.add(mesh);
  }
  return group;
}

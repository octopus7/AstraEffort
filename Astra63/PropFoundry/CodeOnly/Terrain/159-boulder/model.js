import * as THREE from 'three';

// 절벽 돌출 모서리. Set the origin on the terrain. The lip projects toward +Z.
export const view = [1.78, .532, .66];
const V = (x,y,z)=>new THREE.Vector3(x,y,z);
const C = x=>new THREE.Color(x);
const tau = Math.PI*2;
const {sin, cos} = Math;
const mix = (a,b,t)=>a+(b-a)*t;
const sat = t=>Math.min(1, Math.max(0,t));

function bedrockMap(random) {
  const canvas = document.createElement('canvas');
  canvas.width=1024;
  canvas.height=512;
  const c=canvas.getContext('2d');
  c.fillStyle='#f9f7f2';
  c.fillRect(0,0,1024,512);
  // Broad translucent mineral runs weathered into the faces.
  for(let i=0;i<128;i++) {
    const x=1024*random(), y=512*random(), w=7+random()*46, h=26+random()*122;
    c.beginPath();
    c.moveTo(x,y);
    c.lineTo(x+w,y-5);
    c.lineTo(x+w*.83,y+h*.42);
    c.lineTo(x+12,y+h);
    c.lineTo(x,y+h*.74);
    c.closePath();
    c.fillStyle=i%2?'rgba(103,100,117,.046)':'rgba(203,118,66,.055)';
    c.fill();
  }
  for(let i=0;i<44;i++) {
    let y=random()*512;
    const x=random()*1200-200, width=74+random()*260, count=6;
    const pts=[];
    for(let j=0;j<=count;j++) {
      y+=random()*11-5.5;
      pts.push([x+j*width/count, y]);
    }
    c.beginPath();
    for(const p of pts) c.lineTo(...p);
    const thick=(i%4===0?21:5)*random()+1;
    for(let j=count;j>=0;j--) c.lineTo(pts[j][0],pts[j][1]+sin(Math.PI*j/count)*thick*random());
    c.fillStyle=i%3?'rgba(93,83,90,.19)':'rgba(183,137,71,.18)';
    c.fill();
  }
  const map = new THREE.CanvasTexture(canvas);
  map.wrapT=map.wrapS=THREE.RepeatWrapping;
  map.colorSpace=THREE.SRGBColorSpace;
  map.name='Cross bedding and rain wash';
  return map;
}

export function createProp() {
  const group=new THREE.Group();
  group.name='절벽 돌출 모서리';
  let state=17531;
  const rand=()=>((state=(1664525*state+1013904223)>>>0)/4294967296);
  const batches=[];
  function surface(name,opt={}) {
    const b={pos:[],color:[],uv:[],idx:[],material:new THREE.MeshStandardMaterial({
      name,vertexColors:true,roughness:.91,...opt})};
    batches.push(b);
    return b;
  }
  function vert(b, point, tint, u, v) {
    const i=b.pos.length/3;
    b.pos.push(point.x,point.y,point.z);
    b.uv.push(u,v);
    b.color.push(tint.r,tint.g,tint.b);
    return i;
  }
  const stone=surface('Warm slate | fractured beds',{map:bedrockMap(rand)});
  const split=surface('Deep slate | fissures',{side:THREE.DoubleSide});
  const turf=surface('Olive and sage lichen');
  const grass=surface('Wind-bent fescue',{side:THREE.DoubleSide});
  function bridge(b,row,next,side=true) {
    const n=row.length;
    for(let i=0;i<n-(side?0:1);i++) {
      const k=(i+1)%n;
      b.idx.push(row[i],next[i],row[k], next[i],next[k],row[k]);
    }
  }
  function close(b,row,p,c,top) {
    const center=vert(b,p,c,p.x*.25,p.z*.25);
    for(let i=0;i<row.length;i++) {
      const j=(i+1)%row.length;
      if(top) b.idx.push(center,row[j],row[i]);
      else b.idx.push(center,row[i],row[j]);
    }
  }
  // Each hand-shaped fracture polygon has a fault direction, a lean, an
  // irregular bevel and independent bedding. All coordinates are in metres.
  function layer(poly, low, high, tint, leanX=0, leanZ=0, slope=.05, moss=0) {
    const center=poly.reduce((p,[x,z])=>p.add(V(x,0,z)),V(0,0,0)).divideScalar(poly.length);
    const H=high-low, f=rand()*tau;
    const edge=Math.min(.13,.152*H);
    const tilt=(rand()-.5)*.132;
    const corners=poly.map(([x,z])=>({
      p:V(x,0,z),chip:rand(),sweep:rand()-.5,
      cap:(x-center.x)*slope+(z-center.z)*tilt+edge*1.08*(rand()-.5),
      foot:(x-center.x)*slope*.62+edge*1.19*(rand()-.5),
      shade:.79+.295*rand(), b:edge*(.45+1.32*rand())
    }));
    const points=[];
    for(let i=0;i<poly.length;i++) {
      const corner=corners[i], p=corner.p;
      const neighbor=(d)=>corners[(i+d+poly.length)%poly.length].p;
      const trim=(d)=>p.clone().lerp(neighbor(d),Math.min(.24,corner.b/p.distanceTo(neighbor(d))));
      const a=trim(-1), z=trim(1);
      const middle=a.clone().lerp(z,.5).lerp(p,.68);
      for (const q of [a,middle,z]) points.push({...corner,p:q});
    }
    const n=points.length, t=.414+.23*rand();
    const levels=[[0,.778,.32],[.045,.915,.48],[.161,.994,.77],
      [t-.057,1.018,.887],[t-.011,1.019,.958],[t+.013,1.016,.735],
      [.827,.993,.932],[.934,.96,1.10],[.991,.873,1.27],[1,.787,1.124]];
    const rows=[], positions=[], shifts=rand();
    const baseColor=C(tint);
    for (let k=0;k<levels.length;k++) {
      const [h,scale,bright]=levels[k], row=[], ps=[];
      let distance=0;
      for(let i=0;i<n;i++) {
        const a=points[i];
        if(i) distance+=a.p.distanceTo(points[i-1].p);
        const b=(k>=3&&k<=5)?h+.207*a.sweep:h;
        const taper=(scale-1)*(.52+a.chip*1.1);
        const wind=sin(b*Math.PI)*a.sweep*.29;
        const p=center.clone().lerp(a.p,1+taper+wind);
        p.x+=leanX*(1-b);
        p.z+=leanZ*(1-b);
        p.y=mix(low===0?0:low+a.foot,high+a.cap,b);
        const dark=sat(.92-p.y*.78);
        const shade=baseColor.clone().lerp(C(0x433b46),dark*.67)
          .lerp(C(0x36354a),.63*(1-h)*(1-h));
        if(h>.91) shade.lerp(C(0xdcbf91),.106);
        shade.multiplyScalar(bright*a.shade);
        row.push(vert(stone,p,shade,.139*distance+shifts,p.y*.32+.17*sin(f)));
        ps.push(p);
      }
      rows.push(row);
      positions.push(ps);
      if(k) bridge(stone,rows[k-1],row);
    }
    close(stone,rows[0],center.clone().add(V(leanX,low,leanZ)),baseColor.clone().multiplyScalar(.48),false);
    close(stone,rows[9],center.clone().add(V(0,high+.016,0)),baseColor.clone().multiplyScalar(1.05),true);
    // Hairline faults taper out just below the lip. Interpolate along the
    // existing triangles to sit flush with the changing slope of each plane.
    for(let j=0;j<poly.length;j++) {
      const i=j*3+2, k=(i+1)%n;
      if(rand()>.49 || positions[4][i].distanceTo(positions[4][k])<.46) continue;
      const start=.18+.56*rand(), base=2+Math.floor(rand()*4);
      let prev;
      for(let l=base;l<9;l++) {
        const a=positions[l][i], b=positions[l][k];
        const f=sat(start+(rand()-.5)*.155);
        const offset=positions[l][i].clone().sub(positions[l-1][i]).cross(b.clone().sub(a)).normalize().multiplyScalar(.0026);
        const row=[-.5,.5].map(sign=>{
          const width=.002+.028*((l-base)/(8-base));
          const p=a.clone().lerp(b,f+sign*width).add(offset);
          return vert(split,p,C(0x514352),sign+.5,l/9);
        });
        if(prev) bridge(split,prev,row,false);
        prev=row;
      }
    }
    if(!moss) return;
    // Lichen breaks along the crown, receding to expose the worn corners.
    const crown=center.clone().add(V(.01,high+.06,0));
    const green=C(moss).lerp(C(0x395c30),.37);
    let prev;
    const cover=points.map((p,i)=>1.048+.095*sin(i*.83+f)+.06*rand());
    for(let j=0;j<4;j++) {
      const row=positions[8].map((p,i)=>{
        const r=crown.clone().lerp(p,cover[i]*[.83,1,.968,.815][j]);
        r.y+=[-.15,-.092-.054*sin(i*1.4),.036,.092][j];
        const tint=green.clone().multiplyScalar([.16,.28,.695,1.12][j]*(.75+.35*rand()));
        return vert(turf,r,tint,r.x,r.z);
      });
      if(prev) bridge(turf,prev,row);
      prev=row;
    }
    crown.y+=.099;
    close(turf,prev,crown,green,true);
    for(let i=0;i<10;i++) {
      const target=positions[8][Math.floor(n*rand())];
      tuft(crown.clone().lerp(target,.29+.51*rand()).add(V(0,-.021,0)),.112+.192*rand());
    }
  }
  function tuft(root,h) {
    for(let blade=0;blade<7;blade++) {
      const a=blade*tau/7+.38*rand(), b=rand()*.84+.32;
      const w=h*(.098+.095*rand());
      const d=V(cos(a),0,sin(a)), across=V(-sin(a),0,cos(a));
      let prev;
      for(const t of [0,.51,.84,1]) {
        const p=root.clone().addScaledVector(d,h*(.08+.46*t*t*b)).add(V(-.33*h*t*t,h*t*(1.46-b*.8),0));
        const row=[-1,0,1].map(s=>{
          const q=p.clone().addScaledVector(across,w*(1.02-t)*s).addScaledVector(d,w*.49*(1-Math.abs(s))*(1-t));
          const tint=C(0x405030).lerp(C(blade%3===0?0xe4c263:0xbabd52),t).multiplyScalar(s<0?.78:1);
          return vert(grass,q,tint,(s+1)/2,t);
        });
        if(prev) bridge(grass,prev,row,false);
        prev=row;
      }
    }
  }
  const grey=0x8a8381, blue=0x777787, ochre=0xa18d76, clay=0x907970;
  layer([[-1.67,-1.26],[-.65,-1.57],[1.26,-1.35],[1.58,-.69],[1.21,.22],[-.09,.46],[-1.36,.22]],0,3.14,blue,.05,-.056);
  layer([[-1.64,-1.24],[-1,-1.62],[-.43,-1.52],[-.26,-.78],[-1.43,-.38]],0,2.74,grey,-.11,.016);
  layer([[.09,-1.41],[.94,-1.65],[1.6,-1.25],[1.63,-.67],[.36,-.39]],0,2.84,clay,.04,.065,-.13);
  layer([[-1.93,-1.09],[-1.51,-1.27],[-1.19,-.75],[-1.2,.43],[-1.7,.34],[-2.01,.06]],0,2.27,grey,-.088,.07,-.13);
  layer([[-1.61,-.38],[-.62,-.45],[-.41,.41],[-.84,.805],[-1.38,.72],[-1.74,.432]],0,2.46,clay,-.05,.172,.086);
  layer([[-.774,-.13],[.296,-.39],[.689,.28],[.424,.89],[-.146,1.028],[-.651,.697]],0,2.16,grey,.15,.181,.17);
  layer([[.41,-.365],[1.18,-.515],[1.52,.016],[1.36,.657],[.766,.889],[.38,.593]],0,1.998,blue,.079,.151,-.12);
  layer([[1.16,-.92],[1.63,-1.105],[1.934,-.673],[1.862,-.052],[1.457,.329],[1.066,.074]],0,2.537,grey,.008,.119,-.086);
  // Short wedges of resistant rock at the foot of the face.
  layer([[-1.37,.554],[-.69,.451],[-.429,.765],[-.688,1.124],[-1.199,1.06]],0,1.06,grey,-.077,.23,.27);
  layer([[.43,.568],[.842,.657],[1.067,.988],[.943,1.308],[.42,1.326],[.247,1.056]],0,.756,ochre,.062,.084,-.29);
  layer([[1.21,.49],[1.622,.081],[1.992,.362],[1.882,.755],[1.388,.883]],0,1.032,clay,.086,.217,-.22);
  layer([[-1.998,-.62],[-1.51,-.844],[-1.52,.038],[-1.834,.483],[-2.155,.117]],0,.737,ochre,-.032,0,.16);
  // The fault opens up to a pair of broad, cantilevered upper beds.
  layer([[-1.957,-.89],[-1.51,-1.157],[-.666,-.935],[-.428,.452],[-1.003,.969],[-1.725,.674],[-2.065,.259]],2.135,2.885,blue,.086,-.22,.136);
  layer([[-.891,-.408],[.38,-.676],[1.07,-.156],[1.296,.654],[.92,1.73],[.183,1.89],[-.799,.882]],1.828,2.896,ochre,-.05,-1.023,.164);
  layer([[.886,-.515],[1.731,-.696],[1.971,-.176],[1.732,.605],[1.258,.825],[.884,.517]],1.771,2.71,clay,-.09,-.21,-.21);
  layer([[-1.598,-1.354],[-.486,-1.674],[.884,-1.538],[1.654,-1.272],[1.39,-.41],[-.146,-.163],[-1.479,-.479]],2.61,3.62,grey,0,.03,.065,0x80833c);
  layer([[-2.001,-.964],[-1.466,-1.318],[-.472,-.771],[-.378,.627],[-.924,1.099],[-1.663,.779],[-2.154,.253]],2.688,3.483,ochre,.057,-.115,.077,0x8c913e);
  layer([[.931,-.875],[1.694,-1.092],[2.114,-.503],[1.986,.218],[1.403,.804],[1.022,.616]],2.505,3.512,grey,-.086,-.12,-.157,0x778540);
  layer([[-.793,-.679],[.607,-.83],[1.163,-.455],[1.505,.509],[1.09,1.87],[.69,2.875],[-.303,2.245],[-.993,.92]],2.706,3.706,0xa39180,-.063,-.461,.029,0x87903a);
  layer([[.89,.61],[1.436,.026],[1.57,.33],[1.348,.815],[1.09,.981]],0,1.37,grey,.13,.14,.34);
  layer([[.967,.87],[1.267,.637],[1.52,.86],[1.472,1.09],[1.212,1.189]],0,.401,ochre,.111,.086,.47);
  layer([[-.47,.814],[-.076,.793],[.134,1.173],[-.203,1.365],[-.392,1.292]],0,.52,clay,.061,.071,-.23);
  layer([[1.707,-.606],[1.93,-.95],[2.07,-.712],[2.15,-.17],[1.851,.11]],0,.963,grey,.076,-.088,-.64);
  // Sparse pockets of growth on the ledges and a few stems of trailing ivy.
  for(const [x,y,z,h] of [[.654,.697,1.029,.26],[.553,.719,1.1,.205],[1.567,1.01,.46,.258],
    [-.865,.995,.916,.205],[2.016,.786,-.436,.256],[-1.912,.698,.044,.233]]) tuft(V(x,y,z),h);
  function ivy(points,count,scale) {
    const curve=new THREE.CatmullRomCurve3(points.map(([x,y,z])=>V(x,y,z)));
    let prev;
    for(let i=0;i<=count;i++) {
      const t=i/count,p=curve.getPointAt(t),s=i%2===0?1:-1;
      const row=[-1,1].map(q=>vert(grass,p.clone().add(V(0,0,q*.011)),C(0x4d6431),q*.5+.5,t));
      if(prev) bridge(grass,prev,row,false);
      prev=row;
      const w=scale*(.655+.387*rand())*(1-.483*t);
      const blade=V(.021+.03*rand(),-.112,w*.612*s).normalize().multiplyScalar(w);
      const lateral=V(.99,.36,0).cross(blade).normalize();
      let last;
      for(const [r,d] of [[0,.01],[.191,.519],[.542,.441],[.995,.008]]) {
        const line=[-1,0,1].map(k=>{
          const q=p.clone().addScaledVector(blade,r).addScaledVector(lateral,k*d*w);
          q.x+=.22*w*d*(1-Math.abs(k));
          const tint=C(i%2===0?0x36633a:0x4c6b2a).lerp(C(0xa1b34b),r);
          return vert(grass,q,tint.multiplyScalar(k===0?1.21:.887),k*.5+.5,r);
        });
        if(last) bridge(grass,last,line,false);
        last=line;
      }
    }
  }
  ivy([[1.66,3.45,.24],[1.85,3.429,.348],[1.957,3.296,.378],
    [1.985,3.016,.328],[1.964,2.782,.445],[1.924,2.552,.391]],13,.195);
  ivy([[1.968,3.274,.375],[2.051,3.191,.137],[2.083,2.993,.032],
    [2.083,2.787,.048]],7,.169);
  for (const b of batches) {
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(b.pos,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(b.color,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    geo.setIndex(b.idx);
    geo.computeVertexNormals();
    // Keep the fractured planes legible while retaining a rounded chipped edge.
    const finalGeometry=b===stone?geo.toNonIndexed():geo;
    if(b===stone) {
      const original=finalGeometry.getAttribute('normal').clone();
      finalGeometry.computeVertexNormals();
      const normals=finalGeometry.getAttribute('normal');
      for(let i=0;i<normals.count;i++) {
        const val=V().fromBufferAttribute(normals,i).lerp(V().fromBufferAttribute(original,i),.335).normalize();
        normals.setXYZ(i,val.x,val.y,val.z);
      }
      geo.dispose();
    }
    finalGeometry.translate(-.05,0,-.57);
    const mesh=new THREE.Mesh(finalGeometry,b.material);
    mesh.name=b.material.name;
    group.add(mesh);
  }
  return group;
}

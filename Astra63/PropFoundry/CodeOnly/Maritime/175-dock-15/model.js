import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Timber landing. Mates at X = ±2, walking surface Y = 2.00, clear plank width 1.76 m.
export const view = [0.64,.566,1];
export function createProp() {
  const V = (x,y,z) => new THREE.Vector3(x,y,z);
  const PI = Math.PI, both = [-1,1];
  const group = new THREE.Group(), parts = new Map();
  let frame = new THREE.Matrix4();
  const paint = (name, color, roughness=.78, metalness=0, map=null) =>
    new THREE.MeshStandardMaterial({name, color, roughness, metalness, map, vertexColors:true});
  function put(m,g,p,q,shade=1) {
    if(g.index) g = g.toNonIndexed();
    if(q) g.applyQuaternion(q.isQuaternion ? q : new THREE.Quaternion().setFromEuler(new THREE.Euler(...q)));
    g.translate(...p).applyMatrix4(frame);
    const n = g.getAttribute('position').count;
    const c = new Float32Array(n*3).fill(shade);
    g.setAttribute('color',new THREE.BufferAttribute(c,3));
    if(!parts.has(m)) parts.set(m,[]);
    parts.get(m).push(g);
  }
  function box(m,p,w,h,d,b=0,q=null,s=1) {
    put(m,b ? new RoundedBoxGeometry(w,h,d,1,b) : new THREE.BoxGeometry(w,h,d),p,q,s);
  }
  function rod(m,a,b,r,n=10,r2=r,s=1) {
    const u=V(...a), v=V(...b), t=v.clone().sub(u);
    put(m,new THREE.CylinderGeometry(r2,r,t.length(),n),u.lerp(v,.5).toArray(),
        new THREE.Quaternion().setFromUnitVectors(V(0,1,0),t.normalize()),s);
  }
  function ring(m,p,r,t,q=null,n=20,k=6) {
    put(m,new THREE.TorusGeometry(r,t,k,n),p,q);
  }
  function finish() {
    for(const [m,geos] of parts) {
      const mesh = new THREE.Mesh(mergeGeometries(geos),m);
      mesh.name=m.name;
      mesh.castShadow=mesh.receiveShadow=true;
      group.add(mesh);
    }
    return group;
  }
  let seed=175;
  const rand=()=>(seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296;
  // Grain runs along each timber. The plank and log cuts use different UVs.
  function mill(cut) {
    if(typeof document==='undefined')return null;
    const canvas=document.createElement('canvas');
    const w=canvas.width=cut?512:1024,h=canvas.height=512;
    const c=canvas.getContext('2d');
    c.fillStyle='#f0dfce';c.fillRect(0,0,w,h);
    c.lineCap='round';
    function stroke(points,tone,width) {
      c.beginPath();
      for(const [x,y] of points)c.lineTo(x,y);
      c.strokeStyle=tone;c.lineWidth=width;c.stroke();
    }
    if(cut) {
      for(let i=1;i<23;i++) {
        const a=[];
        for(let j=0;j<=80;j++) {
          const q=j*PI/40,r=i*13+3*Math.sin(7*q+i*.28)+Math.sin(13*q+i*.5)+rand()*2;
          a.push([270+Math.sin(q)*r*.96,245+Math.cos(q)*r]);
        }
        stroke(a,'#9c623752',1+rand()*6);
        stroke(a.map(([x,y])=>[x+2,y+3]),'#fff3dcad',2);
      }
      for(let i=0;i<9;i++) {
        const a=rand()*2*PI;
        stroke([260,212,196,72+rand()*114].map(r=>[260+r*Math.cos(a)+rand()*11,251+r*Math.sin(a)+rand()*8]),'#602d0eb3',i%3?3:8);
      }
    } else {
      const knots=[[213,354],[536,157],[883,414],[780,65],[107,94],[524,435]];
      function grain(x,y) {
        let v=y+3.45*Math.sin(x*.011+y*.033)+1.42*Math.sin(x*.023+y*.061);
        for(const [u,z] of knots) {
          const r=(x-u)**2/3000+(y-z)**2/640;
          v+=Math.sign(y-z)*17*Math.exp(-r*.52);
        }
        return v;
      }
      for(let j=0;j<520;j++) {
        const x=rand()*1110-96,y=rand()*h;
        const pts=[];
        const len=(j%4===0?129:1+rand()*44);
        for(let i=0;i<=len;i++)pts.push([x+8*i,grain(x+8*i,y)+rand()*1.2]);
        stroke(pts,['#9f5b273d','#50270d54','#fff1dca5','#fffbf586'][j%4],1+rand()**3*6);
      }
      for(const [x,y] of knots) {
        for(let i=4;i>0;i--) {
          c.beginPath();c.ellipse(x,y,i*9,i*3.3,0,0,PI*2);
          c.fillStyle=['','#754d30','#a86d41','#e4c8ab','#b68053'][i];c.fill();
        }
        stroke([[x-50,y+3],[x,y],[x+81,y-2]],'#773b1c88',2.3);
      }
    }
    const tex=new THREE.CanvasTexture(canvas);
    tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
    tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
    return tex;
  }
  const grain=mill(false),endgrain=mill(true);
  const deck=paint('Honey larch sawn boards',0xd69b63,.78,0,grain);
  const oak=paint('Heart oak',0xa5643a,.81,0,grain);
  const timber=paint('Creosoted Douglas fir',0x805035,.85,0,grain);
  const damp=paint('Wet timber below tide line',0x504136,.56,0,grain);
  const ends=paint('Exposed tree rings',0xe8ac6e,.83,0,endgrain);
  const black=paint('Tarred iron straps',0x36444a,.49,.5);
  const brass=paint('Weathered bronze bolts',0xd2934c,.41,.53);
  const teal=paint('Marine green enamel',0x31716c,.57,.26);
  const rim=paint('Worn edge of paint',0x60928a,.52,.28);
  const paintMark=paint('Chalk white lead paint',0xe7d8b2,.7);
  const algae=paint('Tide mark',0x595839,.91,0,grain);
  const rope=paint('Three strand hemp',0xd4a462,.91);
  const twine=paint('Waxed marline',0x96603b,.93);
  // Plane local X is the long dimension on boards, local Y on piles.
  function plank(m,xyz,l,h,d,b=.011,q=null,s=1) {
    const g=b?new RoundedBoxGeometry(l,h,d,1,b):new THREE.BoxGeometry(l,h,d);
    const {uv,position}=g.attributes;
    const u=rand()*.12,v=rand()*.66;
    for(let i=0;i<uv.count;i++) {
      const y=position.getY(i), z=position.getZ(i);
      uv.setXY(i,u+(.5+position.getX(i)/l)*.87,v+(y+z)*.96);
    }
    put(m,g,xyz,q,s);
  }
  function brace(m,a,b,w,d,bevel=.01,s=1) {
    const u=V(...a),v=V(...b),t=v.clone().sub(u);
    plank(m,u.lerp(v,.5).toArray(),t.length(),w,d,bevel,
          new THREE.Quaternion().setFromUnitVectors(V(1,0,0),t.normalize()),s);
  }
  function log(m,x,z,b,t,r1,r2,s=1,rot=0) {
    const g=new THREE.CylinderGeometry(r2,r1,t-b,16);
    const uv=g.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getY(i),uv.getX(i));
    put(m,g,[x,(t+b)*.5,z],[0,rot,0],s);
  }
  function cable(m,points,r,n,k=7,closed=false) {
    const curve=new THREE.CatmullRomCurve3(points.map(u=>V(...u)),closed);
    put(m,new THREE.TubeGeometry(curve,n,r,k,closed),[0,0,0]);
  }
  function pile(x,z,high,s) {
    const radius=.171, top=high?2.758:2.365;
    const y=.515+rand()*.077;
    log(damp,x,z,0,y,.189,.18,s);
    log(algae,x,z,y,y+.089,.18,.191,s);
    log(timber,x,z,y+.089,1.793,.19,radius,s);
    log(oak,x,z,1.79,top-.03,radius,.163,s);
    log(black,x,z,.247,.336,.199,.199);
    log(black,x,z,1.217,1.316,.194,.194);
    log(teal,x,z,top-.243,top-.031,.176,.176);
    log(paintMark,x,z,top-.169,top-.084,.177,.177);
    log(black,x,z,top-.049,top-.014,.183,.183);
    log(rim,x,z,top-.015,top,.181,.174);
    rod(ends,[x,top-.005,z],[x,top+.008,z],.156,20, .151,.92);
    for(let j=0;j<8;j++) {
      const a=PI*j*.25;
      const pt=r=>[x+Math.cos(a)*r,top-.206,z+Math.sin(a)*r];
      rod(brass,pt(.164),pt(.187),.017,6,.014);
    }
    if(high) {
      for(let j=0;j<3;j++)ring(j===1?twine:rope,[x,2.308+j*.065,z],.181,.034,[PI/2,0,0],16);
    }
  }
  function bolt(x,y,z,dx,dz,r=.038) {
    const pt=t=>[x+dx*t,y,z+dz*t];
    rod(black,pt(-.005),pt(.012),r*1.39,10);
    rod(brass,pt(.008),pt(.036),r,6,r*.85);
  }
  group.name='Timber landing with tide ladder';
  const bay=1.235, off=1.051;
  for(const side of both) {
    const z=off*side;
    // Outer rubbing strakes sit proud of the pile faces.
    plank(oak,[0,1.766,.806*side],4,.255,.191,.015,null,1.015);
    plank(deck,[0,1.811,1.213*side],4,.209,.118,.014,null,.83);
    plank(timber,[0,1.672,1.213*side],4,.077,.125,.009);
    for(const end of both){
      const x=end*bay;
      pile(x,z,side<0,.88+rand()*.22);
      for(const h of [1.76,1.867])bolt(x,h,side*1.27,0,side,.028);
      bolt(x,end>0?1.354:.386,side*1.262,0,side,.039);
      bolt(x,end>0?.4:1.143,side*1.229,0,side,.035);
      plank(timber,[x,1.54,z],.406,.217,.32,.015);
      box(black,[x,1.49,side*1.22],.317,.299,.043,.015);
      bolt(x,1.494,side*1.241,0,side,.048);
    }
    // Cross braces are scarfed past one another on opposite sides of the bent.
    brace(oak,[-1.325,.352,side*1.211],[1.325,1.389,side*1.211],.169,.107);
    brace(timber,[-1.325,1.389,side*.886],[1.325,.352,side*.886],.169,.107);
    for(const a of both) {
      const x=bay*a;
      box(black,[x,1.771,side*.957],.194,.222,.259);
      brace(oak,[x,1.011,side*.941],[x+.546*a,1.656,side*.84],.165,.149);
    }
    const x=bay*side;
    plank(timber,[x,1.532,0],2.407,.216,.3,.018,[0,PI/2,0]);
    for(const i of both){
      const z=off*i;
      brace(oak,[x+.166*side,.482,z],[x+.166*side,1.439,i*.171],.183,.16);
      bolt(x+.249*side,.543,z-.039*i,side,0);
      bolt(x+.149*side,1.53,.237*i,side,0);
    }
  }
  plank(timber,[0,1.766,0],4,.255,.187,.013);
  for(let i=0;i<18;i++) {
    const tip=i===0||i===17;
    const x=(i-8.5)*4/18+(tip?(i===0?-.00225:.00225):0);
    const y=1.9465-(i===6?.004:0);
    plank(deck,[x,y,0],1.76+.013*(rand()-.5),.107,4/18-(tip?.0045:.009),.0085,[0,PI/2,0],.733+rand()*.357);
    for(const a of both)rod(black,[x,y+.05,.757*a],[x,y+.055,.757*a],.015,7);
  }
  // A handline and a seizing at either end, leaving the apron free on the ladder side.
  cable(rope,[[-bay,2.39,-off],[-.978,2.301,-off+.03],[0,2.157,-off+.06],[.99,2.327,-off+.029],[bay,2.421,-off]],.035,28);
  for(const a of both) {
    for(let i=0;i<4;i++) {
      ring(twine,[a*(.953+i*.018),2.31+i*.005,-off+.031],.039,.012,[0,PI/2,.257*a],9,4);
    }
  }
  // Bent tubular ladder rails with flat oak treads riveted onto iron cheeks.
  for(const end of both) {
    const x=-.27+end*.307;
    cable(teal,[[x,.26,1.479],[x,1.47,1.479],[x,2.127,1.479],[x,2.275,1.419],[x,2.326,1.177],[x,2.301,.94],[x,2.19,.78],[x,1.99,.78]],.045,32,9);
    rod(black,[x,1.99,.78],[x,2.022,.78],.093);
    rod(brass,[x,2.022,.78],[x,2.072,.78],.061);
    rod(black,[x,.244,1.479],[x,.325,1.479],.05,10,.057);
    box(black,[x,1.801,1.371],.114,.156,.24,.018);
    bolt(x,1.799,1.516,0,1,.029);
  }
  for(let i=0;i<6;i++) {
    const y=.359+.272*i;
    plank(deck,[-.27,y,1.482],.657,.065,.118,.01,null,.73+i*.052);
    for(const a of both) {
      const x=-.27+.311*a;
      box(black,[x,y,1.48],.076,.075,.14,.008);
      rod(brass,[x,y,1.53],[x,y,1.567],.023,6);
    }
  }
  // A pair of spare lines flaked on the deck.
  for(let j=0;j<4;j++) {
    const r=.117+j*.05;
    cable(j===0?twine:rope,Array.from({length:16},(_,i)=>{
      const t=PI*i/8;
      return [.976+r*1.37*Math.cos(t),2.026+.004*Math.sin(t),-.372+r*Math.sin(t)];
    }),.026,28,6,true);
  }
  cable(rope,[[1.34,2.029,-.373],[1.343,2.037,-.234],[1.171,2.042,-.115],[.968,2.03,-.076],[.739,2.026,.023],[.689,2.029,.15]],.025,16);
  return finish();
}

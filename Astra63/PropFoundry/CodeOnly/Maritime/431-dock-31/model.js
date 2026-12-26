import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Driven timber dolphin. Seven timber piles with a tapered bundle and hemp lashings.
export const view = [.562,.483,1];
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
  let seed=431;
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
  const twine=paint('Waxed marline',0x96603b,.93);
  function cable(m,points,r,n,k=7,closed=false) {
    const curve=new THREE.CatmullRomCurve3(points.map(u=>V(...u)),closed);
    put(m,new THREE.TubeGeometry(curve,n,r,k,closed),[0,0,0]);
  }
  group.name='Seven pile mooring dolphin';
  const oxide=paint('Oxide red channel marker',0xb84430,.61,.12);
  const shell=paint('Barnacle shells',0xb39e77,.9);
  // A small wrapping texture for the lay of the hawser.
  function hemp() {
    if(typeof document==='undefined')return null;
    const canvas=document.createElement('canvas');
    const w=canvas.width=512,h=canvas.height=128;
    const c=canvas.getContext('2d');
    c.fillStyle='#ffeaca';c.fillRect(0,0,w,h);
    for(let i=-4;i<=16;i++) {
      const x=i*32;
      for(let j=0;j<6;j++) {
        c.beginPath();c.moveTo(x+j*5,-.5);c.lineTo(x+j*5+96,h+.5);
        c.strokeStyle=['#8f5932','#d59654','#efc081','#fff0c4','#fff4cd','#e6b374'][j];
        c.lineWidth=7.7;c.stroke();
      }
    }
    for(let i=0;i<1400;i++) {
      c.fillStyle=rand()>.3?'#6d341c30':'#fffbe960';
      c.fillRect(rand()*w,rand()*h,rand()*6,rand()*6);
    }
    const tex=new THREE.CanvasTexture(canvas);
    tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
    tex.anisotropy=4;tex.colorSpace=THREE.SRGBColorSpace;tex.repeat.set(5,1);
    return tex;
  }
  const lay=hemp();
  const rope=paint('Hand-laid hemp hawser',0xeac88b,.92,0,lay);
  const rough=paint('Tar stained hawser',0xc49e70,.9,0,lay);
  const polar=(a,r,y)=>[Math.sin(a)*r,y,Math.cos(a)*r];
  const spread=y=>.469+(2-y)*.061;
  const rad=y=>.24-y*.012;
  const postHeights=[2.011,1.954,2.264,2.061,1.999,2.255];
  // Straight cut feet and heads despite the outward rake of the side piles.
  function post(i,h) {
    const king=i<0,a=i*PI/3, shade=.8+rand()*.31;
    const core=y=>king?0:spread(y);
    const size=y=>king?.254:rad(y);
    const pin=(b,y,r)=>V(...polar(a,core(y),y)).add(V(...polar(b,r,0))).toArray();
    const dry=.612+rand()*.073;
    function part(m,b,t,inset=0,offset=inset,s=1){
      const g=new THREE.CylinderGeometry(size(t)+offset,size(b)+inset,t-b,king?24:16);
      const {uv,position}=g.attributes;
      const v=rand();
      for(let j=0;j<position.count;j++) {
        const y=position.getY(j)+(t+b)*.5;
        const d=core(y);
        position.setXYZ(j,position.getX(j)+d*Math.sin(a),y,position.getZ(j)+d*Math.cos(a));
        if(m.map===grain)uv.setXY(j,y*.568,uv.getX(j)+v);
      }
      g.computeVertexNormals();
      put(m,g,[0,0,0],null,s);
    }
    part(damp,0,dry,.003,0,shade);
    part(algae,dry,dry+.059,.007,.001,shade*.926);
    part(king?oak:i%2?timber:oak,dry+.059,h-.034,0,0,shade);
    if(king) {
      part(black,2.633,2.681,.015);
      part(paintMark,2.678,2.817,.005);
      part(oxide,2.817,3.012,.008);
      part(black,3.012,3.055,.019);
      part(teal,3.053,h-.028,.014);
      part(rim,h-.028,h,.017,.012);
    } else {
      part(black,h-.181,h-.144,.012);
      part(i===0||i===3?teal:black,h-.145,h-.008,.016);
      part(i===0||i===3?rim:teal,h-.029,h,.02,.017);
      if(i===2||i===5)part(paintMark,h-.273,h-.18,.001);
    }
    part(ends,h-.006,h+.012,.001,-.008,.934);
    for(let j=0;j<(king?12:8);j++) {
      const b=king?j*PI/6:a+j*.25*PI;
      const r=size(h-.088);
      rod(brass,pin(b,h-.085,r+.009),pin(b,h-.085,r+.027),king?.021:.017,6);
    }
    if(king)return;
    for(let j=0;j<5;j++) {
      const b=a+(rand()-.5)*1.671;
      for(let k=0;k<3;k++) {
        const az=b+(rand()-.5)*.296,cy=dry-.032+rand()*.117,r=.012+rand()*.02;
        rod(shell,pin(az,cy,rad(cy)-.004),pin(az,cy,rad(cy)+r*.73),r,6,r*.4,.55+rand()*.63);
      }
    }
  }
  post(-1,3.167);
  postHeights.forEach((h,i)=>post(i,h));
  // Equidistant arc segments over each pile, connected by the tangent spans.
  function girdle(height,r,tilt=0) {
    const points=[];
    for(let i=0;i<6;i++) {
      const a=i*PI/3;
      for(let j=0;j<=4;j++) {
        const b=a+(j-2)*PI/12;
        const y=height+tilt*Math.sin((i+(j-2)/6)*PI/3)+.004*Math.sin(3*b);
        const center=V(...polar(a,spread(y),y));
        const end=V(...polar(b,rad(y)+r,0));
        const p=center.add(end);
        points.push(p.toArray());
        if(j===4){
          const next=V(...polar(a+PI/3,spread(y),y)).add(end);
          points.push(p.clone().lerp(next,.33).toArray(),p.clone().lerp(next,.66).toArray());
        }
      }
    }
    return points;
  }
  // A continuous riveted wrought iron band above the tide line.
  const path=new THREE.CatmullRomCurve3(girdle(.917,.007).map(a=>V(...a)),true);
  const extrude=new THREE.Shape();
  extrude.moveTo(-.075,-.012);extrude.lineTo(.075,-.012);extrude.lineTo(.075,.012);extrude.lineTo(-.075,.012);extrude.closePath();
  put(black,new THREE.ExtrudeGeometry(extrude,{steps:72,bevelEnabled:false,extrudePath:path}),[0,0,0]);
  for(const y of [.839,.992])cable(teal,girdle(y,.018),.014,72,5,true);
  for(let i=0;i<6;i++){
    const a=i*PI/3,d=spread(.917)+rad(.917);
    box(teal,polar(a,d+.018,.917),.128,.201,.039,.011,[0,a,0]);
    for(const y of [.871,.964])rod(brass,polar(a,d+.031,y),polar(a,d+.063,y),.031,6,.027);
  }
  // Wrapping turns, two crossing turns and the short whipped fall.
  for(let j=0;j<5;j++)cable(j===0||j===4?rough:rope,girdle(1.292+j*.095,.042,.018),.049,84,8,true);
  for(const side of both)cable(rope,girdle(1.466,.13,.203*side),.047,84,8,true);
  for(let i=0;i<4;i++){
    const x=-.064+i*.048;
    cable(i%2?twine:rope,[[x,1.312,.788],[x,1.35,.846],[x,1.466,.897],[x,1.586,.846],[x,1.651,.78]],.029,10,6);
  }
  cable(twine,[[-.062,1.38,.774],[-.171,1.351,.813],[-.207,1.284,.848],[-.115,1.214,.881],[-.11,1.116,.846]],.035,16);
  for(let i=0;i<4;i++)ring(rope,[-.109,1.13+i*.016,.853],.033,.011,[PI/2,0,0],10,5);
  // Swivel mooring ring in a through-bolted saddle on the central king pile.
  for(const s of both) {
    box(teal,[0,2.476,s*.25],.234,.243,.052,.026);
    rod(black,[0,2.476,s*.257],[0,2.476,s*.329],.092,12,.074);
    for(const a of both)for(const b of both)
      rod(brass,[a*.076,2.476+b*.078,s*.264],[a*.076,2.476+b*.078,s*.302],.023,6);
  }
  ring(brass,[0,2.466,.379],.077,.029,[0,PI/2,0],18);
  ring(black,[0,2.249,.417],.176,.036,[.086,0,0],28,8);
  rod(brass,[0,2.476,-.303],[0,2.476,-.359],.056,6);
  return finish();
}

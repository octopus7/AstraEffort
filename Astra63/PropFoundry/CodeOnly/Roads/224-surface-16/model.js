import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.63,.34,1];

// A freestanding street hoarding. Two bays of thick sawn planks are trapped
// between the painted strongbacks and the rear walers on raking shores.
export function createProp(){
  const root=new THREE.Group(), batches=new Map();
  root.name='Heavy timber hoarding';
  const V=(...a)=>new THREE.Vector3(...a), Q=()=>new THREE.Quaternion();
  let seed=4521;
  const rnd=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  function finish(name,color,map=null,metalness=0,roughness=.84){
    return new THREE.MeshStandardMaterial({name,color,map,metalness,roughness});
  }

  // Grain, knots, and broad brush marks. The warning band is painted by hand
  // over the entire front rail, keeping the grain visible through the limewash.
  function sawn(kind){
    const canvas=document.createElement('canvas');
    const W=1536,H=384;
    canvas.width=W;canvas.height=H;
    const g=canvas.getContext('2d');
    g.fillStyle=['#ffefdb','#326361','#aa4933'][kind];g.fillRect(0,0,W,H);
    if(kind===2){
      g.fillStyle='#f7e3b5';
      for(let i=-1;i<=7;i++){
        const x=230*i-14;
        g.beginPath();g.moveTo(x,0);g.lineTo(x+111,0);g.lineTo(x+248,H);g.lineTo(x+141,H);g.closePath();g.fill();
      }
    }
    if(kind===0){
      for(let j=0;j<19;j++){
        const x=rnd()*W,y=rnd()*H;
        for(let i=5;i>=1;i--){
          const d=i*5;
          g.fillStyle='rgba(89,46,18,.14)';
          g.beginPath();
          g.ellipse(x,y,d*1.4,d*.5,.065,0,2*Math.PI);g.fill();
          for(const s of [-1,1]){
            g.beginPath();g.moveTo(x-d*6,y+s*d*.22);
            g.bezierCurveTo(x-d,y+s*d*.3,x-d*1.2,y+s*d*.8,x,y+s*d*.75);
            g.bezierCurveTo(x+d,y+s*d*.8,x+d,y+s*d*.22,x+d*5,y+s*d*.22);
            g.strokeStyle='rgba(113,65,21,.23)';g.lineWidth=.8;g.stroke();
          }
        }
      }
    }
    for(let i=0;i<1370;i++){
      const x=rnd()*W-240,y=rnd()*H,l=21+rnd()**2*720,t=rnd();
      g.strokeStyle=t<.47?'rgba(47,29,15,.14)':'rgba(255,244,215,.14)';
      g.lineWidth=.5+rnd()**4*6;
      g.beginPath();g.moveTo(x,y);
      g.bezierCurveTo(x+l*.18,y+3,x+l*.62,y+rnd()*10-6,x+l,y+rnd()*6-4);g.stroke();
    }
    if(kind!==0){
      for(let i=0;i<670;i++){
        const x=rnd()*W,y=rnd()*H;
        g.fillStyle=i%3?'rgba(203,140,80,.61)':'rgba(86,53,30,.44)';
        g.fillRect(x,y,rnd()**3*16+1,rnd()*2+.5);
      }
    }
    const tex=new THREE.CanvasTexture(canvas);
    tex.colorSpace=THREE.SRGBColorSpace;tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.anisotropy=4;
    return tex;
  }
  const grain=sawn(0),green=sawn(1),stripe=sawn(2);
  const timbers=[0xd7a574,0xbb8050,0xc78c59,0xc39365,0xad754d].map((color,i)=>
    finish(['Pale larch','Red larch','Heartwood','Seasoned pine','Tannin stained fir'][i],color,grain));
  const marine=finish('Worn petrol green paint',0xffffff,green);
  const stripeWood=finish('Oxide red and limewashed slashes',0xffffff,stripe);
  const foot=finish('Tar stained oak',0x825334,grain);
  const iron=finish('Oxidised iron fittings',0x485156,null,.53,.54);
  const ironDark=finish('Blackened square washers',0x303c40,null,.38,.6);
  const bright=finish('Forged bolt heads',0xad9d7f,null,.66,.38);
  const crack=finish('Deep end checks',0x53311f);

  function add(g,m,p,q){
    if(q)g.applyQuaternion(q);
    if(p)g.translate(...p.toArray());
    if(!batches.has(m))batches.set(m,[]);
    batches.get(m).push(g.index?g.toNonIndexed():g);
  }
  function bolt(a,b,r,m,n=8){
    const p=V(...a),d=V(...b).sub(p);
    add(new THREE.CylinderGeometry(r,r,d.length(),n),m,p.addScaledVector(d,.5),Q().setFromUnitVectors(V(0,1,0),d.normalize()));
  }
  // Long axis is local X. Individual cuts can rake slightly at their top.
  function timber(a,b,H,D,mat,bevel=.01,rake=0){
    const A=V(...a),X=V(...b).sub(A),L=X.length();X.normalize();
    const Y=(Math.abs(X.z)<.001?V(0,0,1).cross(X):X.clone().cross(V(1,0,0))).normalize();
    const Z=X.clone().cross(Y);
    const h=H*.5,d=D*.5,c=Math.min(h*.48,d*.48,bevel,L*.18);
    const p=[],uv=[],u0=.017+rnd()*(.966-L/3.92),v0=.257+rnd()*.486;
    const frame=(s,e)=>{
      return [[h-c,d-e],[-h+c,d-e],[-h+e,d-c],[-h+e,-d+c],[-h+c,-d+e],[h-c,-d+e],
        [h-e,-d+c],[h-e,d-c]].map(([t,w])=>[s+t*rake*(s/L),t,w]);
    };
    const F=[frame(0,c*.7),frame(c,0),frame(L-c,0),frame(L,c*.7)];
    function tri(a,b,c,face){
      for(const [s,t,w] of [a,b,c]){
        p.push(s,t,w);
        if(mat===stripeWood)uv.push(s/L,.5-t*1.34-w*.2);
        else uv.push(u0+(face?t:s)/3.92,v0+(t+w*.76)/.9);
      }
    }
    for(let j=0;j<3;j++){
      const f=F[j],g=F[j+1];
      for(let i=0;i<8;i++){
        const k=(i+1)%8;
        tri(f[i],f[k],g[k]);tri(f[i],g[k],g[i]);
      }
    }
    for(let i=1;i<7;i++){
      tri(F[0][0],F[0][i+1],F[0][i],true);tri(F[3][0],F[3][i],F[3][i+1],true);
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geo.computeVertexNormals();
    add(geo,mat,A,Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X,Y,Z)));
  }
  function square(x,y,z,w,h,d,m,b=.006){
    timber([x-w/2,y,z],[x+w/2,y,z],h,d,m,b);
  }
  function fastener(x,y,z,s=1,r=.026){
    bolt([x,y,z-s*.003],[x,y,z+s*.011],r*1.43,ironDark,12);
    bolt([x,y,z+s*.01],[x,y,z+s*.029],r,bright,6);
    bolt([x,y,z+s*.028],[x,y,z+s*.036],r*.48,iron,9);
  }

  // Upright sawn planks, with checked ends and blacksmith's clout nails.
  const bays=[-1.65,0,1.65];
  for(let bay=0;bay<2;bay++){
    const pitch=1.443/7;
    for(let i=0;i<7;i++){
      const x=bays[bay]+.1035+pitch*(.5+i),top=1.969+.065*rnd(),base=.142+.033*rnd();
      const d=.135+rnd()*.012, t=timbers[[0,1,2,3,1,0,2,1,4,0,2,3,1,0][7*bay+i]];
      timber([x,base,0],[x,top,0],pitch-.006,d,t,.008,rnd()*.13-.065);
      for(const s of [-1,1]){
        const face=s*d*.5;
        for(const y of [.27,1.815]){
          const a=x+.013*rnd()-.006;
          bolt([a,y,face-s*.003],[a,y,face+s*.007],.011,ironDark,8);
        }
        if(rnd()>.39){
          const o=x+(rnd()-.5)*.12,l=.049+rnd()*.15;
          const pts=[o-.003,top-.006,face+s*.0007,o+.009,top-l,face+s*.0007,o+.004,top-.006,face+s*.0007];
          const g=new THREE.BufferGeometry();
          g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
          g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,0,1,1,0],2));
          g.computeVertexNormals();crack.side=THREE.DoubleSide;add(g,crack);
        }
      }
    }
  }
  for(const y of [.285,1.814]){
    square(0,y,-.159,3.586,.179,.122,timbers[4],.012);
    for(const x of bays)fastener(x,y,-.22,-1);
  }
  // Diagonal backing nailed in both bays.
  for(const s of [-1,1]){
    timber([s*.14,.349,-.267],[s*1.544,1.769,-.267],.148,.095,timbers[1],.008);
    for(const a of [.19,1.5]){
      const y=.349+(a-.14)*1.012;
      bolt([s*a,y,-.307],[s*a,y,-.33],.023,iron,9);
    }
  }

  // Skids and rakers extend behind the screen to resist wind.
  for(const x of bays){
    const end=x?2.128:2.108;
    timber([x,.081,0],[x,end,0],.201,.202,marine,.014);
    square(x,end-.105,0,.215,.069,.215,iron);
    square(x,end-.011,0,.212,.029,.213,iron,.008);
    fastener(x,end-.103,.108,1,.014);
    timber([x,.073,-1.083],[x,.073,.471],.146,.223,foot,.013);
    for(const z of [-.989,.38]){
      square(x,.075,z,.234,.15,.063,iron,.005);
      bolt([x,.147,z],[x,.16,z],.022,bright,6);
    }
    timber([x,.155,-.883],[x,1.685,-.129],.156,.125,timbers[4],.011);
    square(x,.212,-.938,.19,.14,.111,timbers[1]);
    square(x,.211,.094,.21,.142,.051,ironDark);
    square(x,.155,.232,.209,.021,.235,iron);
    fastener(x,.216,.12,1,.019);
    bolt([x,.163,.296],[x,.182,.296],.025,bright,6);
    for(const s of [-1,1]){
      square(x+s*.107,.176,.015,.017,.201,.277,iron);
      for(const z of [-.073,.106]){
        bolt([x+s*.107,.16,z],[x+s*.13,.16,z],.021,bright,6);
      }
    }
  }

  // Two through-bolted front rails clamp the raw planks clear of wet paving.
  square(0,.433,.161,3.64,.172,.12,marine,.011);
  square(0,1.485,.162,3.64,.25,.123,stripeWood,.012);
  for(const x of bays){
    for(const [h,y] of [[.187,.433],[.269,1.485]]){
      square(x,y,.235,.102,h,.027,iron,.007);
      for(const s of [-1,1])fastener(x,y+s*h*.279,.249,1,.018);
    }
  }
  for(const side of [-1,1]){
    for(const y of [.433,1.485]){
      square(side*1.803,y,.161,.046,y<1?.18:.259,.132,iron,.004);
      bolt([side*1.817,y,.16],[side*1.84,y,.16],.024,bright,8);
    }
  }
  for(const [m,parts] of batches){
    const mesh=new THREE.Mesh(mergeGeometries(parts,false).translate(0,0,.306),m);
    mesh.name=m.name;root.add(mesh);
  }
  return root;
}

import * as THREE from 'three';

export const view=[.13,.59,1];

export function createProp(){
  const group=new THREE.Group();
  group.name='Shoreline • waterworn driftwood';
  const V=(...p)=>new THREE.Vector3(...p),C=n=>new THREE.Color(n);
  const {sin,cos,PI,pow,abs}=Math, tau=PI*2;
  const clamp=x=>Math.min(1,Math.max(x,0));
  let seed=614027;
  function random(){return (seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296}
  const up=V(0,1,0);
  function layer(name,roughness){
    const verts=[],colors=[],indices=[];
    return {
      vertex(p,c){
        verts.push(p.x,Math.max(0,p.y),p.z);colors.push(c.r,c.g,c.b);
        return verts.length/3-1;
      },
      face(...f){indices.push(...f)},
      bridge(a,b){
        for(let i=0;i<a.length;i++){
          const k=(i+1)%a.length;
          indices.push(a[i],a[k],b[k],a[i],b[k],b[i]);
        }
      },
      build(){
        const g=new THREE.BufferGeometry();
        g.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
        g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
        g.setIndex(indices);g.computeVertexNormals();
        const m=new THREE.MeshStandardMaterial({side:THREE.DoubleSide,vertexColors:true,roughness});
        m.name=name;
        const o=new THREE.Mesh(g,m);o.name=name; group.add(o);
      }
    };
  }
  const timber=layer('Sun-bleached silver sapwood with wet lower grain',.87);
  const scars=layer('Eroded channels and torn heartwood',.93);
  const lichen=layer('Sage and ochre crustose lichen',.96);

  // Broad rings, worn ridges and torn ends share a transported local frame.
  function piece(nodes,n,finish='splinter',flatten=.88){
    const path=new THREE.CatmullRomCurve3(nodes.map(p=>V(p[0],p[1],p[2])));
    const count=(nodes.length-1)*3, phase=random()*tau;
    const cuts=Array.from({length:n},(_,j)=>.87*random()+.13*cos(j*2.36));
    const tear=Array.from({length:n},()=>pow(random(),2.1));
    let u=abs(path.getTangent(0).y)>.85?V(0,0,1):up.clone();
    const rings=[], centers=[],ids=[],radii=[],normals=[];
    const broken=finish==='splinter', hole=finish==='knot';
    for(let i=0;i<=count;i++){
      const t=i/count, pos=path.getPoint(t),dir=path.getTangent(t);
      const k=Math.min(nodes.length-2,Math.floor(i/3));
      const r=nodes[k][3]+(nodes[k+1][3]-nodes[k][3])*(i/3-k);
      u.addScaledVector(dir,-u.dot(dir)).normalize();
      const side=dir.clone().cross(u);
      const points=[],row=[],norm=[];
      const twist=phase+1.28*t+.19*sin(t*tau+phase);
      for(let j=0;j<n;j++){
        const a=j*tau/n+twist, b=a-phase;
        const heave=sin(a*3+t*5)*.115+cos(a*5+t*3.4)*.057+sin(a*9-t*6)*.033;
        const groove=.18*pow(clamp(cuts[j]+.18*sin(6*t+j)),2);
        const width=r*(1+heave*(hole?.42:1)-groove+.035*cos(26*t+j*.41));
        const offset=u.clone().multiplyScalar(cos(a)*flatten).addScaledVector(side,sin(a));
        const q=pos.clone().addScaledVector(offset,width);
        const pull=pow(Math.max(0,(i-count+3)/3),2);
        q.addScaledVector(dir,r*pull*((broken?.69:.074)*tear[j]+.19*sin(b+.61)));
        q.y=Math.max(0,q.y);
        let tone=.54+heave*1.27-.68*cuts[j]+.18*cos(2.5*b+t*4.1)+.17*offset.y;
        const paint=C(0x6a432c).lerp(C(0xbda57f),clamp(tone+.11));
        paint.lerp(C(0x9d8f79),clamp(.30*offset.y+.31*cos(3*b+2*t)));
        if(groove>.073)paint.lerp(C(0x513227),3.32*groove);
        const patina=cos(3*b+2.4*t)+.51*cos(7*t+2.3*a)+.32*cos(12*a-7*t);
        paint.lerp(C(0x604737),clamp((patina-.72)*1.4)*.82);
        const wet=clamp((.137+.019*sin(8*q.x+q.z*7)-q.y)*10.5);
        paint.lerp(C(0x4b392e),wet*.67);
        paint.multiplyScalar((.79+.15*random())*(1-.34*clamp(1-q.y*17)));
        row.push(timber.vertex(q,paint));points.push(q);norm.push(offset.normalize());
      }
      if(i)timber.bridge(ids[i-1],row);
      rings.push(points);centers.push(pos);ids.push(row);normals.push(norm);radii.push(r);
    }
    // Rounded annual ridges open onto a dark recess in old broken branch collars.
    function end(start){
      const i=start?0:count,p=centers[i],r=radii[i];
      const dir=path.getTangent(start?0:1).multiplyScalar(start?-1:1);
      const ring=rings[i], recessed=hole&&!start;
      const steps=recessed?
        [[.87,.049,0xc4a273],[.71,.045,0xe0c798],[.605,-.012,0xb17e52],[.573,-.061,0x845a39],
          [.54,-.22,0x4a3024],[.36,-.50,0x321e17],[.2,-.58,0x221816]]:
        [[.908,.024,0xcfa979],[.825,.014,0xb28552],[.76,.0,0xc19b68],[.61,-.037,0x966944],
          [.53,-.042,0xb38658],[.37,-.07,0x906240],[.31,-.07,0xb18456],[.15,-.097,0x865537]];
      let prev=ids[i];
      for(const [scale,z,hue] of steps){
        const row=[];
        for(let j=0;j<n;j++){
          const diff=ring[j].clone().sub(p), leng=diff.dot(dir);
          const point=p.clone().addScaledVector(diff,scale)
            .addScaledVector(dir,r*z-leng*scale*(1-scale)*.27)
            .addScaledVector(normals[i][1],(1-scale)*r*.102);
          const shade=.84+.13*sin(j*1.1)+.08*random();
          row.push(timber.vertex(point,C(hue).multiplyScalar(shade)));
        }
        if(start)timber.bridge(row,prev);else timber.bridge(prev,row);
        prev=row;
      }
      const center=p.clone().addScaledVector(dir,r*(recessed?-.66:-.11));
      const id=timber.vertex(center,C(recessed?0x231913:0x6e432d));
      for(let j=0;j<n;j++){
        const k=(j+1)%n;
        if(start)timber.face(id,prev[k],prev[j]);
        else timber.face(id,prev[j],prev[k]);
      }
    }
    end(true);end(false);

    // Grain ribbons follow the actual ring edges, tapering into the wood at both ends.
    const lineCount=Math.floor(n*1.03);
    for(let s=0;s<lineCount;s++){
      const j=(s*7+1)%n, next=(j+1)%n, back=(j+n-1)%n;
      const start=Math.floor(random()*count*.7);
      const span=Math.min(count-start,Math.ceil((.27+.65*random())*count));
      const split=s%4===0, pale=s%4===1;
      const shade=split?0x432a20:pale?0xc2a583:0x76523b;
      let last;
      for(let k=0;k<=span;k++){
        const i=start+k,t=k/span, taper=.014+sin(t*PI);
        const w=taper*(split?.31:pale?.122:.166)*(.59+.63*random());
        const a=rings[i][j],axis=normals[i][j];
        const offset=axis.clone().multiplyScalar(Math.min(radii[i]*.026,.0028));
        const q=a.clone().lerp(rings[i][back],w*.51).add(offset);
        const r=a.clone().lerp(rings[i][next],w).add(offset);
        const pigment=C(shade).multiplyScalar(.62+.38*clamp(5*a.y));
        const row=[scars.vertex(q,pigment),scars.vertex(r,pigment)];
        if(last)scars.face(last[0],last[1],row[1],last[0],row[1],row[0]);
        last=row;
      }
    }

    // Irregular remnants of darker bark in the channels of the main shaft.
    if(n===44){
      for(let h=0;h<12;h++){
        const j=(h*11+Math.floor(h/4)*3+5)%n, next=(j+1)%n,back=(j+n-1)%n;
        const start=(5*h+3)%21, span=Math.min(count-start,6+(h*7)%15);
        let last;
        for(let k=0;k<=span;k++){
          const i=start+k,t=k/span;
          const axis=normals[i][j],center=rings[i][j];
          const w=.016+pow(Math.max(0,sin(t*PI)),.62);
          const strip=[];
          for(const [side,x,height,tint] of [
            [back,.95,.001,0x826249],[back,.65,.004,0x5a412f],[back,.33,.004,0x7f624a],
            [next,0,.006,0x89684b],[next,.52,.003,0x533626],[next,.74,.001,0x7e5940]
          ]){
            const variation=.72+.24*sin(4*i+side+h);
            const q=center.clone().lerp(rings[i][side],x*w*variation).addScaledVector(axis,height*w+.0008);
            strip.push(scars.vertex(q,C(tint).multiplyScalar(.83+.13*cos(h+i*.7))));
          }
          if(last)for(let k=0;k<strip.length-1;k++){
            scars.face(last[k],last[k+1],strip[k+1],last[k],strip[k+1],strip[k]);
          }
          last=strip;
        }
      }
    }
    // Thin colonies at the damp transition between grey, dry wood and the wet foot.
    if(n>=22){
      for(let c=0;c<Math.round(n*.43);c++){
        const i=Math.floor(2+random()*(count-3)),j=Math.floor(random()*n);
        const origin=rings[i][j], normal=normals[i][j];
        if(origin.y<.061||origin.y>.42||normal.y<-.18)continue;
        const dir=path.getTangent(i/count),side=normal.clone().cross(dir).normalize();
        const a=random()*tau;
        const max=Math.min(.027,radii[i]*.115);
        for(let b=0;b<4;b++){
          const l=max*(b===0?1:.21+random()*.47);
          const p=origin.clone().addScaledVector(dir,max*(b===0?0:1.5*random()-.7))
            .addScaledVector(side,max*(b===0?0:1.55*random()-.76)).addScaledVector(normal,.002);
          const hue=C(0x59603a).lerp(C(0xa39e4e),random());
          const center=lichen.vertex(p.clone().addScaledVector(normal,.002),hue);
          const edge=[];
          for(let k=0;k<8;k++){
            const theta=a+tau*k/8;
            const q=p.clone().addScaledVector(dir,l*cos(theta)*(.86+.38*random()))
              .addScaledVector(side,.82*l*sin(theta)).addScaledVector(normal,-l*.067);
            edge.push(lichen.vertex(q,hue.clone().multiplyScalar(.71+.24*random())));
          }
          for(let k=0;k<8;k++)lichen.face(center,edge[k],edge[(k+1)%8]);
        }
      }
    }
  }

  // A worn main bole running from the root flare to a forked, shattered tip.
  piece([[-.92,.273,-.096,.20],[-.743,.288,-.07,.289],[-.53,.31,-.006,.267],
    [-.306,.326,.034,.22],[-.054,.29,.087,.206],[.194,.23,.099,.186],
    [.408,.198,.057,.173],[.646,.156,-.033,.163],[.852,.131,-.12,.134],
    [1.055,.144,-.166,.107],[1.236,.173,-.186,.083]],44,'splinter',.93);
  piece([[.612,.159,-.009,.116],[.79,.154,.038,.103],[.95,.106,.072,.079],
    [1.104,.074,.102,.056],[1.23,.068,.116,.026]],19);
  piece([[.818,.143,-.107,.067],[.957,.234,-.158,.061],[1.057,.257,-.188,.026]],12);

  // Washed-out root crown: one high curl, one low rail and a short split toe.
  piece([[-.57,.267,-.06,.214],[-.712,.376,-.129,.182],[-.75,.515,-.194,.149],
    [-.845,.655,-.229,.122],[-1.002,.718,-.187,.102],[-1.163,.784,-.13,.068],
    [-1.26,.889,-.107,.038]],29);
  piece([[-.936,.687,-.211,.086],[-1.038,.702,-.272,.073],[-1.198,.678,-.295,.035]],16);
  piece([[-.748,.21,-.045,.177],[-.886,.157,.094,.15],[-1.027,.122,.177,.119],
    [-1.145,.085,.243,.102],[-1.264,.068,.386,.070],[-1.27,.103,.471,.045]],24);
  piece([[-1.075,.099,.2,.077],[-1.217,.106,.213,.053],[-1.345,.147,.16,.029]],13);
  piece([[-.74,.24,-.146,.184],[-.89,.173,-.257,.132],[-1.025,.132,-.346,.107],
    [-1.17,.09,-.376,.09],[-1.311,.073,-.35,.045]],22);
  piece([[-.872,.245,-.059,.135],[-1.032,.318,-.065,.095],[-1.152,.349,.015,.075]],19,'knot');

  // Two old knot hollows, the first in the root crown.
  piece([[-.65,.324,.024,.178],[-.708,.392,.116,.175],[-.736,.442,.187,.157],
    [-.79,.479,.248,.137]],32,'knot',.86);
  piece([[.459,.184,.062,.103],[.493,.231,.132,.096],[.507,.258,.208,.069]],22,'knot');

  // A split antler-like branch with a second shorter tine.
  piece([[-.30,.304,.021,.158],[-.191,.464,-.023,.136],[-.047,.575,-.085,.107],
    [.126,.621,-.137,.086],[.252,.712,-.145,.068],[.35,.842,-.099,.052],
    [.413,.938,-.086,.038]],23);
  piece([[-.067,.553,-.072,.087],[.018,.670,-.028,.073],[.041,.795,.061,.041],
    [.029,.869,.101,.021]],16);
  piece([[.101,.611,-.135,.052],[.215,.644,-.239,.04],[.355,.626,-.285,.024]],13);

  // A lower branch catches on the bank and supports the arch above the ground.
  piece([[-.315,.259,.117,.134],[-.166,.195,.263,.128],[-.056,.107,.36,.098],
    [.106,.073,.396,.088],[.242,.063,.461,.063],[.391,.074,.511,.041],
    [.515,.117,.514,.022]],21);
  piece([[.124,.078,.401,.063],[.222,.099,.409,.047],[.307,.177,.427,.032]],13);
  piece([[.18,.181,.034,.104],[.311,.166,-.118,.099],[.397,.154,-.272,.077],
    [.512,.123,-.392,.061],[.647,.076,-.453,.033]],18);
  timber.build();scars.build();lichen.build();
  return group;
}

import * as T from 'three';

// 맹독 가스 주머니 식물. The crown is rooted at the origin. The thicker bladders
// move with their petioles, while the leaf tips, vents and resin move more freely.
export const view = [.25,.294,1];
const {PI,sin,cos,abs,pow,sqrt}=Math;
const TAU=2*PI, V=(x,y,z)=>new T.Vector3(x,y,z), C=hex=>new T.Color(hex);
const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1);
const clamp=t=>Math.min(1,Math.max(0,t));
const fade=t=>clamp(t)**2*(3-2*clamp(t));
const polar=a=>V(sin(a),0,cos(a));
const mix=(a,b,t)=>C(a).lerp(C(b),clamp(t));

class Surface {
  constructor(name,roughness,extra={}) {
    this.material=new T.MeshStandardMaterial({name,vertexColors:true,roughness,...extra});
    this.p=[];this.uv=[];this.c=[];this.w=[];this.idx=[];this.seams=[];
  }
  grid(w,h,fn,flip=false,wrap=false) {
    const start=this.w.length;
    for(let j=0;j<=h;j++) {
      if(wrap)this.seams.push([this.w.length,this.w.length+w]);
      for(let i=0;i<=w;i++){
        const [p,c,weight]=fn(i/w,j/h,i,j);
        this.p.push(...p);this.c.push(...c);this.w.push(clamp(weight));this.uv.push(i/w,j/h);
        if(i&&j) {
          const d=start+j*(w+1)+i;
          if(flip)this.idx.push(d-w-2,d,d-w-1,d-w-2,d-1,d);
          else this.idx.push(d-w-2,d-w-1,d,d-w-2,d,d-1);
        }
      }
    }
  }
  mesh(){
    const g=new T.BufferGeometry();
    for(const [name,data,size] of [['position',this.p,3],['color',this.c,3],['uv',this.uv,2],['windWeight',this.w,1]]) {
      g.setAttribute(name,new T.Float32BufferAttribute(data,size));
    }
    g.setIndex(this.idx);
    g.computeVertexNormals();
    const n=g.getAttribute('normal');
    for(const [a,b] of this.seams) {
      const v=V().fromBufferAttribute(n,a).add(V().fromBufferAttribute(n,b)).normalize();
      n.setXYZ(a,...v); n.setXYZ(b,...v);
    }
    const mesh=new T.Mesh(g,this.material);
    mesh.name=this.material.name;
    return mesh;
  }
}

export function createProp(){
  const plant=new T.Group();
  plant.name='맹독 가스 주머니 식물';
  const stalk=new Surface('Waxed plum petioles and rootstock',.61);
  const leaf=new Surface('Glaucous serrated foliage',.57,{side:T.DoubleSide,color:0xabc2bc});
  const bladder=new Surface('Sulphur green bladder membranes',.39,{emissive:0x0d1702,color:0xe0ead6});
  const sepals=new Surface('Fluted wine red calyx and valves',.61,{side:T.DoubleSide,color:0xe7d5df});
  const resin=new Surface('Luminous venom resin',.21,{emissive:0x709a09,emissiveIntensity:.74});

  function shoot(points,m,n,k,radius,tint,wind){
    const path=new T.CatmullRomCurve3(points);
    const rows=[];
    let side=X.clone();
    for(let i=0;i<=k;i++) {
      const t=i/k, pos=path.getPoint(t), axis=path.getTangent(t);
      side=side.clone().addScaledVector(axis,-axis.dot(side)).normalize();
      const back=side.clone().cross(axis);
      rows.push([pos,side,back]);
    }
    m.grid(n,k,(u,t,i,j)=>{
      const [p,x,z]=rows[j],a=TAU*u,r=radius(t,a);
      return [p.clone().addScaledVector(x,r*sin(a)).addScaledVector(z,r*cos(a)),tint(t,a),wind(t)];
    },false,true);
  }

  // Buttress roots taper into the earth, radiating out of a single woody crown.
  for(let i=0;i<6;i++){
    const a=i*TAU/6+.24;
    const target=polar(a),drift=polar(a+PI*.5);
    const rootAt=(r,h,b)=>target.clone().multiplyScalar(r).addScaledVector(Y,h).addScaledVector(drift,b);
    shoot([rootAt(.013,.089,0),rootAt(.065,.052,.013),rootAt(.12,.024,.017),
      rootAt(.186+.035*sin(5*i),-.008,-.017)],stalk,7,4,
      (t,a)=>(.042-.038*t)*(1+.08*sin(3*a)),(t,a)=>mix(0x4e2e4b,0x77452f,.58*t+.1*sin(a*3)),()=>0);
  }
  shoot([V(0,-.01,0),V(0,.046,0),V(-.012,.123,-.01)],stalk,12,4,
    t=>.073-.026*t,(t,a)=>mix(0x3a243b,0x964353,t*.76+.14*sin(6*a)),t=>.046*t);

  // The low rosette has an arched midrib, recurved shoulders and saw-toothed margins.
  function blade(index,angle,length,lift,end,wide,young=false) {
    const out=polar(angle), right=polar(angle+PI/2);
    const bend=.12*sin(4.6*index+1),twist=.44*cos(3.73*index+2);
    const base=young?.074:.041;
    const at=(r,h,t)=>out.clone().multiplyScalar(r*length).addScaledVector(right,bend*t*length).addScaledVector(Y,h);
    const path=new T.CatmullRomCurve3(Array.from({length:15},(_,i)=>{
      const t=i/14;
      const h=base+(end-base)*t+(lift-(base+end)*.5)*sin(t*PI)+.039*t**12;
      return at(.038+.962*t,h,t*t*.8);
    }));
    const axisRows=[];
    const steps=14;
    for(let j=0;j<=steps;j++) {
      const t=j/steps,axis=path.getTangent(t);
      const side=right.clone().addScaledVector(axis,-axis.dot(right)).normalize()
        .applyAxisAngle(axis,twist*(.18+t)+.16*sin(index*5+t*5));
      axisRows.push([path.getPoint(t),axis,side,axis.clone().cross(side).normalize()]);
    }
    const across=[-1,-.906,-.52,-.093,0,.093,.52,.906,1];
    const start=leaf.w.length;
    leaf.grid(across.length-1,steps,(u,t,i,j)=>{
      const [center,axis,side,normal]=axisRows[j],s=across[i],k=abs(s);
      const tip=j===steps,fullness=.005+.96*pow(Math.max(0,sin(PI*t)),.83)*(1.16-.52*t);
      const tooth=k>.99 && j%2===1 && j>2&&j<13;
      const w=.91*wide*fullness*(1+.09*s*cos(8*t+index));
      const roll=(.22*k*k-.06+(.17*cos(t*10+index+3*s))*k*k)*w;
      const p=center.clone().addScaledVector(side,w*s*(tooth?1.13:1))
        .addScaledVector(normal,roll+(i===4?.008:0)*fullness)
        .addScaledVector(axis,tooth?.022:-.009*k);
      const shaded=young?0x236857:0x155253, sunny=young?0x91b852:0x42a481;
      const color=mix(0x132e3a,shaded,fade(t*3.7)).lerp(C(sunny),clamp(.68*t+.18*s+.11*sin(8*t+index)));
      color.multiplyScalar(.97+.14*cos(t*PI*7-k*2+index)*sin(PI*t));
      if(i===4)color.lerp(C(young?0xc2d95b:0x9ed96c),.46+.34*t);
      if(k>.88)color.lerp(C(0x653453),.48+.24*sin(t*PI));
      if(k>.98)color.lerp(C(tooth?0xf4bb46:0xe27055),.23+.38*t+.38*tooth);
      if(tip)color.lerp(C(0xf4bb46),.94);
      return [p,color,.035+.965*pow(t,1.49)];
    },true);
    // Follow the triangulated blade for the paired, tapering lateral veins.
    const get=(i,j)=>start+9*j+i;
    for(const side of [-1,1])for(let j=4;j<=10;j+=3){
      const coords=[get(4,j),get(4+side,j),get(4+2*side,j+1),get(4+3*side,j+2)];
      leaf.grid(1,3,(u,t,i,k)=>{
        const index=coords[k], [,axis,,normal]=axisRows[j+Math.max(0,k-1)];
        const p=V().fromArray(leaf.p,index*3).addScaledVector(normal,.00065)
          .addScaledVector(axis,(u-.5)*.0044*(1-.97*t));
        return [p,mix(0x73bf75,0x339574,t),leaf.w[index]];
      });
    }
  }
  const leaves=[
    [.015,.475,.188,.035,.112],[.8,.534,.165,.043,.098],[1.43,.551,.225,.125,.104],
    [2.07,.527,.258,.184,.098],[2.78,.448,.327,.226,.109],[3.43,.476,.35,.263,.085],
    [4.07,.576,.235,.156,.109],[4.64,.54,.23,.14,.112],[5.26,.489,.181,.056,.111],
    [5.75,.356,.211,.115,.073,true],[.41,.349,.222,.084,.071,true],
    [1.84,.446,.329,.274,.075,true],[3.71,.38,.322,.264,.078,true]
  ];
  leaves.forEach((params,i)=>blade(i,...params));

  // The climbing tendrils remain green at the base and harden into hooked
  // yellow tips. Their smaller curls counter the weight of the mature pods.
  for(const points of [
    [V(-.058,.131,.009),V(-.139,.24,-.096),V(-.148,.458,-.132),V(-.182,.582,-.141),
      V(-.263,.617,-.118),V(-.307,.577,-.108),V(-.275,.544,-.089),V(-.257,.563,-.073)],
    [V(.032,.103,-.025),V(.175,.236,-.091),V(.378,.307,-.124),V(.469,.412,-.138),
      V(.456,.508,-.115),V(.401,.52,-.092),V(.387,.476,-.072),V(.415,.469,-.065)]
  ]){
    shoot(points,leaf,7,32,t=>.017*pow(1-t,.82)+.0004,
      (t,a)=>mix(0x1c6356,0x85ba47,t+.17*cos(a*2)).lerp(C(0xfaba44),t**4),
      t=>.105+.895*t**1.5);
  }

  function pod(which,points,direction,scale,phase,bud=false) {
    const foot=points.at(-1),ey=direction.normalize();
    const ex=ey.clone().cross(Z).normalize(),ez=ex.clone().cross(ey).normalize();
    const settle=[.294,.232,.207][which];
    const weight=h=>settle+h*(bud?.84:1.02);
    shoot(points,stalk,11,10,(t,a)=>scale*(.046+.019*pow(2*t-1,2))*(1+.08*sin(5*a+3*t)),
      (t,a)=>mix(0x492748,0x963e60,.12+.72*t+.13*cos(4*a+t))
        .lerp(C(0xd88859),.22*pow(.5+.5*cos(5*a+t*3),4)),t=>settle*pow(t,1.32));

    const section=[
      [0,.036,0x563350],[.033,.086,0x58435c],[.074,.132,0x356f5d],
      [.109,.162,0x52843b],[.153,.186,0x76aa31],[.203,.199,0x9cc729],
      [.251,.201,0xb4d934],[.302,.193,0xcbe738],[.349,.175,0xd8df37],
      [.389,.148,0xd8ca2d],[.426,.111,0xad7435],[.449,.09,0x91394a],[.47,.074,0x682340]
    ];
    const ribs=5,steps=[40,30,25][which];
    function radius(h) {
      const i=section.findIndex(row=>row[0]>h);
      if(i<=0)return section.at(-1)[1];
      const [a,r]=section[i-1],[b,s]=section[i];
      return r+(s-r)*(h-a)/(b-a);
    }
    // Curve the throat forward for a trumpet-like profile, keeping each
    // cross-section perpendicular to its centreline.
    const curve=bud?.9:2.42;
    function point(h,a,r){
      const turn=Math.max(h-.405,0)*curve;
      const forward=(1-cos(turn))/curve+r*cos(a)*cos(turn);
      const up=Math.min(h,.405)+sin(turn)/curve-r*cos(a)*sin(turn);
      return foot.clone().addScaledVector(ex,scale*(r*sin(a)+.013*sin(8*h)))
        .addScaledVector(ey,scale*up).addScaledVector(ez,scale*forward);
    }
    const twist=h=>phase+.44*sin(3*h);
    const bodyPoint=(h,a,d=0)=>{
      const rad=radius(h)*(1-.057*pow(.5+.5*cos(5*a),2)+.018*cos(3*a+h*11));
      return point(h,a+twist(h),rad+d);
    };
    bladder.grid(steps,section.length-1,(u,t,i,j)=>{
      const [h,,shade]=section[j],a=u*TAU;
      const shadow=pow(.5+.5*cos(ribs*a),7);
      const c=C(shade).lerp(C(bud?0x316e51:0x336d24),.68*shadow);
      c.multiplyScalar(.90+.11*sin(a*3+5*h)+.06*cos(a*9-11*h));
      if(bud)c.lerp(C(0x4cb271),.32);
      return [bodyPoint(h,a),c,weight(h)];
    },false,true);
    // Five pointed sepals clasp the lower half of each bladder. The apex
    // peels away, revealing a gold-green spine against the dark hood.
    for(let j=0;j<5;j++){
      const centre=j*TAU/5,high=(bud?.273:.216)+.03*cos(j*5+phase);
      sepals.grid(6,8,(u,t)=>{
        const s=2*u-1,a=centre+s*(.553*(1-t**1.41)+.004)+.05*t*t;
        const h=.008+(high-.008)*t;
        const d=.008-.015*(1-fade(8*t))+.008*(1-abs(s))*sin(t*PI)+.027*t**5;
        const c=mix(0x4a243e,0x692c58,t).lerp(C(0xb34263),abs(s)*.77);
        if(abs(s)<.01)c.lerp(C(0xd56162),.84);
        c.lerp(C(0xf2bc3c),t**8);
        return [bodyPoint(h,a,d),c,weight(h)+.068*t*t];
      });
    }

    // Groups of resin glands break up the membrane. Each uses a sunken
    // aubergine surround and one distinctly coloured, domed centre.
    for(let j=0;j<5;j++) {
      const a=(j+.56)*TAU/5;
      const middle=.302+.053*sin(j*4.203+phase*7);
      const radiusSpot=(bud?.014:.022)+.006*cos(j*4+phase);
      const cluster=bud?[[0,0,1]]:[[0,0,1],[.194,-.023,.46],[-.13,.04,.40]];
      for(const [da,dh,k] of cluster) {
        const h0=middle+dh,r=radiusSpot*k;
        const rows=[[1.12,-.0045,0x7f9421],[.89,.004,0x674037],[.53,.007,0x9d472d],[.001,.011,0xffbb36]];
        bladder.grid(9,3,(u,t,i,l)=>{
          const [factor,out,c]=rows[l];
          const spread=r*factor*(1+.11*sin(3*TAU*u+j));
          const h=h0+spread*sin(TAU*u)*1.16;
          const angle=a+da+spread*(cos(TAU*u)+.19*sin(TAU*u))/radius(h0);
          return [bodyPoint(h,angle,out*(.76+.24*k)),k===1?C(c):C(c).lerp(C(0xb4bc27),.38),weight(h)];
        },false,true);
      }
    }

    if(bud) {
      // The juvenile valve is still folded shut.
      sepals.grid(30,9,(u,t)=>{
        const a=u*TAU+phase+.98*t,fold=.5+.5*cos(u*5*TAU);
        const h=.398+.165*t-.043*fold*(1-t);
        const r=h<=.47?radius(h)+.011+.021*fold:((.563-h)/.093)*(.085+.021*fold)+.0001;
        const c=mix(0xbd6631,0x7d2044,fade(3*t)).lerp(C(0xee8555),clamp(fold**4*.7+t**6));
        return [point(h,a,r),c,weight(h)];
      },false,true);
      return;
    }
    // Rippling, everted valve. The last rings turn back into the dark throat.
    const mouth=[
      [.47,.074,0x6c2449],[.479,.072,0x6c2449],[.487,.073,0x5b2346],
      [.508,.078,0x82224a],[.533,.098,0xa82a50],[.547,.116,0xc53952],
      [.56,.124,0xdb394e],[.57,.125,0xee5e46],[.578,.117,0xf79538],
      [.578,.103,0xf3da44],[.568,.094,0x85304d],[.551,.087,0x541e44],
      [.536,.074,0x301632],[.507,.054,0x1e1229],[.483,.03,0x160e22],[.483,.0004,0x160e22]
    ];
    function rim(h,r,a) {
      const wave=cos(5*a+phase),open=fade((h-.495)/.085);
      return point(h+(.013*wave+.006*sin(a*3))*open,a,
        r*(1+.121*wave*open+.041*sin(3*a-.4)));
    }
    sepals.grid(steps,mouth.length-1,(u,t,i,j)=>{
      const [h,r,col]=mouth[j],a=TAU*u+twist(.47);
      const c=C(col).multiplyScalar(.95+.12*cos(5*a+phase)+.07*sin(a*3));
      return [j===0?bodyPoint(.47,TAU*u):rim(h,r,a),c,weight(h)];
    },false,true);
    // Small luminescent pin glands around the inside of the valve.
    for(let j=0;j<10;j++){
      const a=j*TAU/10-phase*.2;
      const p=rim(.55,.0855,a);
      const r=.0074*scale*(j%2?.78:1);
      resin.grid(6,4,(u,t)=>{
        const horizontal=r*sin(PI*t);
        const q=p.clone().addScaledVector(polar(TAU*u),horizontal).addScaledVector(Y,-r*cos(PI*t));
        return [q,C(0xe1f137),weight(.55)];
      },false,true);
    }
    function drip(a,len) {
      const origin=rim(.559,.123,a);
      const rows=[[0,.012],[.18,.008],[.54,.005],[.708,.011],[.847,.014],[.954,.01],[1,.001]];
      resin.grid(8,rows.length-1,(u,v,i,j)=>{
        const [t,r]=rows[j];
        const p=origin.clone().addScaledVector(Y,-t*len*scale)
          .addScaledVector(polar(TAU*u),r*scale);
        return [p,mix(0x97c621,0xebff51,t),weight(.559)+.105*t];
      },true,true);
    }
    drip(which===0?.014:-.17,which===0?.092:.071);
  }
  pod(0,[V(0,.024,0),V(-.023,.096,-.026),V(.009,.21,-.096),V(.051,.286,-.091)],
    V(.183,.965,.181),1,.123);
  pod(1,[V(-.01,.032,0),V(-.041,.117,.026),V(-.115,.179,.044),V(-.18,.224,.057)],
    V(-.568,.789,.248),.748,.62);
  pod(2,[V(.012,.04,.01),V(.094,.129,.058),V(.187,.172,.108),V(.232,.218,.113)],
    V(.556,.807,.248),.622,1.711,true);
  for(const surface of [stalk,leaf,bladder,sepals,resin])plant.add(surface.mesh());
  return plant;
}

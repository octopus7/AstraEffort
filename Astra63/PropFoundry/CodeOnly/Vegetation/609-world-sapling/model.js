import * as THREE from 'three';

// 별빛을 머금은 세계수 묘목. The gold cambium begins in the root flares,
// splits at the branch collars and terminates in a single star flower.
// Ground pivot at the root crown. The tallest point is about 1.2 metres.
export const view = [.29,.226,1];
const {sin,cos,PI,pow}=Math, tau=2*PI;
const V=(x,y,z)=>new THREE.Vector3(x,y,z),up=V(0,1,0);
const mix=(x,y,f)=>x+(y-x)*f;
const color=(hex)=>new THREE.Color(hex);
const fade=(a,b,t)=>a.clone().lerp(b,t);
const tint=(a,f)=>a.clone().multiplyScalar(f);
const smooth=t=>t*t*(3-2*t);
const polar=(phi,r,h)=>V(r*sin(phi),h,r*cos(phi));

// Four individually painted sets of secondary veins. The little figures
// of light are on the lamina itself and follow its curvature and wind.
function veins(R) {
  const w=196,h=420;
  function sheet(fill) {
    const c=document.createElement('canvas');
    c.width=4*w;c.height=h;
    const g=c.getContext('2d');
    g.fillStyle=fill;g.fillRect(0,0,c.width,c.height);
    g.lineCap='round';return g;
  }
  const g=sheet('#eceef1'),light=sheet('#000000');
  function dab(ctx,u,v,x,y,ink){
    ctx.beginPath();ctx.ellipse(u,v,x,y,0,0,tau);ctx.fillStyle=ink;ctx.fill();
  }
  for(let k=0;k<4;k++){
    for(const b of [g,light]){
      b.save();b.translate(w*k+w*.5,h);b.scale(1,-1);
      b.beginPath();b.rect(-w/2,0,w,h);b.clip();
    }
    for(let i=0;i<110;i++) {
      const x=w*(R()-.5),y=h*R();
      g.beginPath();g.ellipse(x,y,2+R()*8,3+R()*56,-Math.sign(x)*.51,0,tau);
      g.fillStyle=R()>.45?'rgba(101,142,179,.075)':'rgba(255,251,230,.28)';g.fill();
    }
    for(const s of [-1,1]){
      for(let i=0;i<5;i++){
        const a=45+i*54+R()*19,b=75+R()*27;
        const vein=(ctx,offset,col,width)=>{
          ctx.beginPath();ctx.moveTo(0,a+offset);
          ctx.bezierCurveTo(20*s,a+31+offset,69*s,a+b*.57+offset,97*s,a+b+offset);
          ctx.lineWidth=width;ctx.strokeStyle=col;ctx.stroke();
        };
        vein(g,-2,'rgba(47,78,132,.32)',4.3);
        vein(g,0,'#fffaf0',3.4);
        vein(light,0,'#357c78',1.9);
      }
      for(const b of [g,light]){
        b.beginPath();b.moveTo(s*95,0);b.lineTo(s*95,h);
        b.strokeStyle=b===g?'#fff6d1':'#6fb48d';b.lineWidth=6;b.stroke();
      }
    }
    for(const b of [g,light]){
      b.beginPath();b.moveTo(-6,0);b.quadraticCurveTo(-4,278,0,h);
      b.quadraticCurveTo(4,290,6,0);b.closePath();
      b.fillStyle=b===g?'#fff7c3':'#ffe19e';b.fill();
    }
    for(let j=0;j<15;j++){
      const s=(j+k)%2?1:-1,x=s*(18+R()*57),y=88+R()*242,r=j<2?7+R()*6:1+R()*2.2;
      if(j>=2) dab(light,x,y,r,r,'#93e9eb');
      else{
        const grad=light.createRadialGradient(x,y,0,x,y,2*r);
        grad.addColorStop(0,'rgba(120,244,234,.65)');grad.addColorStop(1,'rgba(70,187,226,0)');
        dab(light,x,y,r*2,r*2,grad);
        light.beginPath();
        for(let i=0;i<8;i++){
          const a=i*PI/4,l=i%2?.3:1;
          light.lineTo(x+sin(a)*r*l,y+cos(a)*r*l*1.72);
        }
        light.fillStyle='#fff5b7';light.fill();
      }
    }
    g.restore();light.restore();
  }
  function texture(ctx,name){
    const map=new THREE.CanvasTexture(ctx.canvas);
    map.name=name;map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
    return map;
  }
  return {map:texture(g,'Willow silk and leaf venation'),emissiveMap:texture(light,'Starlight in the xylem')};
}

// Silver ash has long overlapping fibres and tiny lenticels.
function fibres(){
  let seed=4861;
  const R=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const c=document.createElement('canvas');c.width=384;c.height=768;
  const b=c.getContext('2d');
  b.fillStyle='#eee2ed';b.fillRect(0,0,c.width,c.height);
  for(let j=0;j<156;j++){
    const x=R()*384,y=R()*1060-265,l=56+R()**2*476,a=1+R()**2*20;
    for(const delta of [-384,0,384]){
      if(x+delta<-40||x+delta>424)continue;
      b.beginPath();b.moveTo(x+delta,y);
      b.bezierCurveTo(x+delta+a*.4,y+l*.16,x+delta-a*.3,y+l*.64,x+delta+8,y+l);
      b.bezierCurveTo(x+delta-8-a*.52,y+l*.48,x+delta-a,y+l*.32,x+delta,y);
      b.fillStyle=j%3===0?'rgba(255,247,214,.46)':'rgba(78,55,101,.19)';b.fill();
    }
  }
  for(let j=0;j<60;j++){
    const x=R()*384,y=R()*768;
    b.beginPath();b.ellipse(x,y,1+R()*8,.9+R(),-.19,0,tau);
    b.fillStyle='rgba(85,45,63,.37)';b.fill();
  }
  const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;
  map.name='Silvery ash bark fibres';map.anisotropy=4;return map;
}

export function createProp(){
  let seed=72609;
  const R=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const root=new THREE.Group();root.name='별빛을 머금은 세계수 묘목';
  function batch(name,properties){
    const p=[],uv=[],c=[],index=[],weight=[];
    return {
      v(q,col,w,u=0,v=0){
        p.push(q.x,Math.max(0,q.y),q.z);uv.push(u,v);c.push(col.r,col.g,col.b);
        weight.push(q.y<=.001 ? 0:Math.min(1,w));return weight.length-1;
      },
      tri(a,b,d,flip=false){index.push(a,flip?d:b,flip?b:d)},
      quad(a,b,d,e,flip=false){this.tri(a,b,d,flip);this.tri(a,d,e,flip)},
      join(a,b){
        for(let j=0;j<a.length;j++){
          const k=(j+1)%a.length;this.quad(a[j],a[k],b[k],b[j]);
        }
      },
      finish(){
        const geo=new THREE.BufferGeometry();
        for(const [key,data,n] of [['position',p,3],['color',c,3],['uv',uv,2],['windWeight',weight,1]])
          geo.setAttribute(key,new THREE.Float32BufferAttribute(data,n));
        geo.setIndex(index);geo.computeVertexNormals();
        const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({name,vertexColors:true,...properties}));
        m.name=name;root.add(m);
      }
    };
  }
  const bark=batch('Moon ash | folded silvery bark',{roughness:.69,map:fibres()});
  const cambium=batch('Gilded sap | old gold to lemon',{roughness:.34,metalness:.43,emissive:0xf39d38,emissiveIntensity:.26});
  const blade=batch('Celestial leaves | star veins',{roughness:.53,...veins(R),emissive:0xfff6de,emissiveIntensity:.83});
  const pollen=batch('Mature star | warm starlight',{roughness:.31,emissive:0xffbb4f,emissiveIntensity:.78});
  const heart=batch('Star heart | pearl white',{roughness:.27,emissive:0xfff2c5,emissiveIntensity:1.62});
  const cream=color(0xffdd8e),bronze=color(0xa96435),ivory=color(0xfffadc);

  // Parallel transport along each branch. Joined fluting and a separate
  // bright ridge follow the twist all the way around the growing wood.
  function limb(knots,{sides=8,detail=2,spiral=0,radicle=false,vein=.12,young=false}={}){
    const n=knots.length-1;
    const curve=new THREE.CatmullRomCurve3(knots.map(([x,y,z])=>V(x,y,z)));
    const count=n*detail,rows=[];
    let prev,frame=V(0,0,1),lastLine;
    const offset=.8+R()*4;
    for(let j=0;j<=count;j++){
      const t=j/count,i=Math.min(n-1,Math.floor(t*n)),f=t*n-i;
      const w=mix(knots[i][4],knots[i+1][4],f);
      const radius=mix(knots[i][3],knots[i+1][3],f);
      const center=curve.getPoint(t),axis=curve.getTangent(t);
      if(Math.abs(axis.dot(frame))>.985)frame=V(1,0,0);
      const side=axis.clone().cross(frame).normalize();
      frame=side.clone().cross(axis).normalize();
      const a0=spiral*t+.13*sin(5*t+offset);
      function point(a,r){
        const l=r*(1+.061*sin(3*a+offset)+.044*cos(5*a-1.2*t));
        const pt=center.clone().addScaledVector(frame,l*cos(a+a0)).addScaledVector(side,l*sin(a+a0));
        if(radicle)pt.y=center.y+(pt.y-center.y)*.82;
        return pt;
      }
      const row=[];
      for(let k=0;k<sides;k++){
        const a=tau*k/sides;
        const high=(.5+.5*cos(a*4+offset-.72*t));
        const shade=fade(color(young?0x653b59:0x47365d),color(young?0xd49f70:0xc19687),.025+high*.93);
        const tinting=radicle?.88-.45*t:.91+.085*t;
        row.push(bark.v(point(a,radius),tint(shade,tinting*(.74+.29*Math.min(1,center.y*6))),w,k/sides,t));
      }
      if(prev)bark.join(prev,row);
      if(!j||j===count){
        const cap=bark.v(center,color(0x73506b),w,.5,.5);
        for(let k=0;k<sides;k++)bark.tri(cap,row[k],row[(k+1)%sides],!j);
      }
      if(vein>0){
        const line=[];
        for(const [s,m,b] of [[-1,.979,.61],[0,1.062,1],[1,.979,.48]]){
          const angle=s*vein*(.47+.53*sin(PI*t));
          line.push(cambium.v(point(angle,radius*m),fade(bronze,cream,b),w,(s+1)/2,t));
        }
        if(lastLine)for(let k=0;k<2;k++)cambium.quad(lastLine[k],lastLine[k+1],line[k+1],line[k]);
        lastLine=line;
      }
      prev=row;rows.push({p:center,w,axis});
    }
    return {at:k=>rows[k*detail],end:rows.at(-1)};
  }
  const main=limb([
    [0,0,0,.083,0],[-.026,.099,-.008,.053,.01],[-.024,.212,-.004,.038,.046],
    [.035,.322,.006,.035,.098],[.049,.391,.012,.032,.147],[.005,.474,.018,.028,.219],
    [-.052,.562,.008,.023,.286],[-.068,.651,-.012,.019,.35],[-.022,.75,-.023,.016,.428],
    [.047,.811,0,.013,.495],[.075,.886,.018,.011,.557],[.067,.949,.025,.009,.61]
  ],{sides:15,detail:3,spiral:2.87,vein:.162});
  for(let i=0;i<7;i++){
    const a=i*tau/7-.16+R()*.22,L=.135+R()*.097;
    const knots=[[-.025,.108,-.005,.034,.01]];
    for(const [r,h,width,turn] of [[.26,.066,.036,-.35],[.51,.032,.029,-.06],[.83,.016,.016,.095],[1,.004,.005,.2]]) {
      const q=polar(a+turn,L*r,h);
      knots.push([q.x-.01,q.y,q.z,width,0]);
    }
    limb(knots,{sides:8,detail:2,radicle:true,vein:i%2?.14:0});
  }
  function fork(base,knots,sides=8){
    const inherited=base.p.clone().addScaledVector(base.axis,-knots[0][3]*.92);
    return limb([[...inherited.toArray(),knots[0][3]*1.19,base.w],...knots],
      {sides,detail:3,vein:sides>6?.18:0,spiral:.84,young:true});
  }
  const left=fork(main.at(4),[[-.061,.44,.032,.018,.219],[-.165,.438,.041,.014,.284],
    [-.274,.472,.056,.011,.376],[-.357,.557,.061,.006,.484]]);
  const right=fork(main.at(6),[[.069,.587,-.015,.016,.369],[.175,.572,-.011,.013,.442],
    [.28,.618,-.027,.01,.519],[.343,.701,-.057,.005,.595]]);
  const front=fork(right.at(2),[[.222,.558,.086,.008,.521],[.291,.566,.166,.005,.604]],7);
  const high=fork(main.at(7),[[-.157,.682,-.086,.011,.427],[-.226,.734,-.162,.008,.494],
    [-.217,.813,-.166,.004,.586]]);
  const rear=fork(main.at(3),[[.108,.355,-.113,.014,.204],[.198,.436,-.218,.006,.365]]);
  const low=fork(main.at(2),[[-.068,.258,.074,.009,.163],[-.124,.278,.116,.004,.263]],7);
  const small=fork(left.at(2),[[-.2,.477,.139,.007,.37],[-.226,.534,.181,.004,.463]],6);

  const leaves=[
    [0x162858,0x166895,0x21bda5,0xbdf9bc],
    [0x282258,0x384796,0x44acc8,0xb8fbf0],
    [0x2c2763,0x534495,0x8986dc,0xf4c9ee],
    [0x113857,0x147d87,0x50c9a0,0xf1f4a3],
    [0x285872,0x46ac94,0xacdd83,0xffce66],
    [0x3b2c7f,0x3575c9,0x5be5dd,0xfff9be]
  ].map(ramp=>ramp.map(color));

  function leaf(base,az,angle,len,width,hue,arc=.28,bank=0,special=false){
    const a=az*PI/180,el=angle*PI/180;
    const f=polar(a,cos(el),sin(el)),r=V(cos(a),0,-sin(a));
    const normal=f.clone().cross(r).normalize();
    const curl=R()-.5,twist=(R()-.5)*.6,skew=R()-.5;
    const atlas=Math.floor(R()*4),palette=leaves[hue];
    const limit=special?1:mix(.825,1,R());
    let last;
    const profile=special?[.034,.31,.72,.99,.87,.54,.29,.13,0]:[.041,.49,.86,1,.89,.69,.405,.199,0];
    for(let step=0;step<=8;step++){
      const s=step/8,phase=sin(PI*s);
      const center=base.p.clone().addScaledVector(f,len*s)
        .addScaledVector(up,len*arc*phase)
        .addScaledVector(r,len*(curl*.22*phase+.09*skew*s*s));
      const across=r.clone().applyAxisAngle(f,bank+twist*s);
      const out=normal.clone().applyAxisAngle(f,bank+twist*s);
      const row=[[],[]];
      const mid=s<.4?fade(palette[0],palette[1],s/.4):s<.82?fade(palette[1],palette[2],(s-.4)/.42):fade(palette[2],palette[3],(s-.82)/.18);
      const weight=mix(base.w,limit,smooth(s));
      for(let j=-2;j<=2;j++){
        if(step===8&&j!==0)continue;
        const u=j*.5,k=Math.abs(u),h=profile[step]*width*.5;
        const q=center.clone().addScaledVector(across,u*h*(1+u*skew*.19));
        const fold=h*(.22*k-.3*k**3+.095*sin(7*s+u*1.5)*k*k+.06*(1-k));
        q.addScaledVector(out,fold);
        const lit=tint(mid,(j<0?.78:1.08)*(k===1?1.21:1));
        const upper=blade.v(q,lit,weight,(atlas+.5+u*.492)/4,.01+.98*s);
        const lower=blade.v(q,fade(tint(lit,.67),palette[0],.21),weight,(atlas+.5+u*.492)/4,.01+.98*s);
        row[0].push(upper);row[1].push(lower);
      }
      if(last)for(let flip=0;flip<2;flip++){
        const A=last[flip],B=row[flip];
        for(let i=0;i<4;i++){
          if(step===8)blade.tri(A[i],A[i+1],B[0],!flip);
          else blade.quad(A[i],A[i+1],B[i+1],B[i],!flip);
        }
      }
      last=row;
    }
  }
  // Angle around the stem, inclination, leaf length, maximum width,
  // colour family, arch height and rotation about the midrib.
  function spray(node,items){for(const args of items)leaf(node,...args);}
  spray(left.end,[
    [-91,-14,.233,.098,1,.21,-.2],[-116,18,.242,.102,0,.28,.08],
    [-95,56,.187,.078,3,.16,.39],[-48,-37,.21,.095,2,.2,-.41],
    [-19,2,.185,.078,0,.26,.38],[-147,44,.193,.079,1,.19,-.38],
    [144,29,.165,.083,2,.19,.07]
  ]);
  spray(small.end,[[-33,-16,.178,.085,3,.17,-.46],[23,-39,.166,.072,1,.18,-.16],
    [46,2,.14,.067,0,.21,-.47],[-9,42,.154,.065,5,.22,.28]]);
  spray(right.end,[
    [99,4,.239,.104,3,.25,-.34],[135,31,.205,.083,1,.21,.42],
    [72,51,.194,.089,0,.18,-.19],[39,7,.189,.101,1,.21,-.31],
    [61,-29,.213,.088,0,.19,.32],[170,19,.166,.069,2,.29,.25],
    [97,68,.159,.068,4,.11,.16]
  ]);
  spray(front.end,[[47,-34,.194,.098,2,.2,-.48],[75,-5,.202,.096,0,.27,.32],
    [14,4,.171,.082,3,.18,-.58],[-34,-22,.156,.069,1,.17,.41]]);
  spray(high.end,[[-84,10,.223,.092,0,.18,-.4],[-113,42,.209,.083,2,.16,.25],
    [-62,63,.168,.067,3,.15,-.26],[-19,-29,.201,.091,1,.15,.6],
    [43,7,.166,.082,0,.26,-.4],[176,-21,.194,.09,2,.27,.17]]);
  spray(rear.end,[[140,-16,.209,.092,1,.26,-.35],[78,-23,.193,.091,0,.25,.24],
    [173,26,.153,.07,2,.26,-.07],[-138,-14,.167,.073,3,.19,-.37]]);
  spray(low.end,[[-76,-19,.177,.074,0,.25,.2],[-29,-44,.157,.066,1,.25,-.4],
    [26,-15,.144,.068,3,.27,-.13],[-88,32,.143,.066,4,.19,.04]]);
  spray(main.at(9),[[95,-12,.214,.088,1,.23,-.47],[146,19,.159,.074,3,.13,.49],
    [-84,-5,.178,.079,0,.21,.43],[-34,-43,.147,.063,2,.2,.57],[41,-55,.131,.064,0,.19,-.47]]);
  for(let i=0;i<6;i++){
    const back=i>=2&&i<=4;
    leaf(main.at(10),i*60+9,back?41:18,back?.187:.158,.068,i%2?5:4,back?.087:.016,(R()-.5)*.84,true);
  }
  // Curving involucral bracts. Two longer lateral ones cradle the star
  // and let its underside and attachment be seen through the gap.
  for(const side of [-1,1]){
    leaf(main.end,90*side,31,.181,.056,5,-.135,-side*.57,true);
    leaf(main.end,120*side,66,.116,.049,4,-.08,side*.63,true);
  }
  const east=fork(right.at(2),[[.177,.658,.014,.007,.507],[.21,.741,.044,.005,.581]],7);
  spray(east.end,[[83,14,.194,.091,1,.24,-.48],[116,55,.186,.083,5,.23,.42],
    [42,-23,.18,.074,0,.16,-.15],[-19,-32,.178,.076,3,.24,.45],
    [59,64,.129,.067,4,.064,-.33]]);
  const west=fork(left.at(1),[[-.136,.487,.065,.009,.31],[-.163,.579,.083,.005,.424]],7);
  spray(west.end,[[-92,22,.189,.094,1,.26,.22],[-53,59,.158,.063,3,.18,-.41],
    [16,17,.172,.092,0,.16,-.42],[-142,-44,.169,.076,2,.14,.21]]);
  const lower=fork(rear.at(1),[[.156,.33,-.094,.006,.267],[.191,.301,-.038,.004,.334]],7);
  spray(lower.end,[[88,-21,.193,.09,1,.23,-.32],[50,-47,.159,.073,0,.21,.38],
    [119,11,.164,.066,3,.18,.36],[12,-4,.124,.054,4,.19,.04]]);
  const shoot=fork(main.at(1),[[.045,.11,.043,.006,.048],[.078,.14,.074,.004,.114]],6);
  spray(shoot.end,[[66,10,.135,.07,0,.24,-.33],[38,-38,.134,.059,3,.21,.47],
    [74,44,.112,.054,4,.15,.12]]);
  // A pair of unfurling sepals cup the base of the luminous bud.
  for(const side of [-1,1])
    leaf(main.end,43*side,50,.089,.042,4,-.11,-side*.62,true);

  function star(node,scale=1,hanging=false){
    const yAxis=V(0,hanging?-1:1,0),xAxis=V(.968,0,-.25).normalize(),zAxis=xAxis.clone().cross(yAxis);
    const origin=node.p.clone().addScaledVector(yAxis,.092*scale);
    function spike(a,rad,d){
      const point=origin.clone().addScaledVector(xAxis,sin(a)*rad*scale).addScaledVector(yAxis,cos(a)*rad*scale).addScaledVector(zAxis,d*scale);
      return point;
    }
    for(const face of [-1,1]){
      const rim=[],mid=[],inner=[];
      for(let i=0;i<16;i++){
        const a=i*PI/8,ray=i%2?.031:(i%4?.062:i===0?.152:i===8?.097:.114);
        const p=spike(a,ray,0),q=spike(a,i%2?.024:ray*.64,.012*face);
        const r=spike(a,i%2?.014:i%4?.028:i%8?.051:.068,.022*face);
        const f=mix(node.w,1,(1+cos(a))*.49);
        rim.push(cambium.v(p,i%2?bronze:cream,f,.5+sin(a)*.5,.5+cos(a)*.5));
        mid.push([cambium.v(q,cream,f),pollen.v(q,cream,f)]);
        inner.push([pollen.v(r,ivory,f),heart.v(r,ivory,f)]);
      }
      const cp=heart.v(spike(0,0,.042*face),ivory,mix(node.w,1,.5));
      for(let i=0;i<16;i++){
        const j=(i+1)%16;
        cambium.quad(rim[i],rim[j],mid[j][0],mid[i][0],face>0);
        pollen.quad(mid[i][1],mid[j][1],inner[j][0],inner[i][0],face>0);
        heart.tri(cp,inner[i][1],inner[j][1],face>0);
      }
    }
  }
  star(main.end);
  const pendant=fork(left.at(3),[[-.318,.445,.081,.004,.445],[-.326,.366,.088,.002,.54]],6);
  const second=fork(right.at(3),[[.388,.611,-.044,.005,.62],[.472,.561,-.002,.003,.693],[.506,.465,.017,.002,.758]],6);
  star(pendant.end,.29,true);star(second.end,.23,true);

  // Clusters of pollen filaments repeat the pale centre of the flower.
  // Each one shares the wind value of its own leaf axil at the foot.
  function filament(node,offset,thickness){
    const axis=offset.clone().normalize(),u=axis.clone().cross(V(0,0,1)).normalize(),v=axis.clone().cross(u);
    const nodeWeight=node.w,tipWeight=mix(node.w,1,.57);
    let last;
    for(const [t,r] of [[0,.0021],[.55,.0016],[.96,.00125]]){
      const q=node.p.clone().addScaledVector(offset,t).addScaledVector(up,sin(t*PI)*.009);
      const row=[];
      for(let i=0;i<5;i++){
        const a=tau*i/5;
        row.push(cambium.v(q.clone().addScaledVector(u,cos(a)*r).addScaledVector(v,sin(a)*r),
          fade(bronze,cream,t),mix(nodeWeight,tipWeight,t),i/5,t));
      }
      if(last)cambium.join(last,row);last=row;
    }
    const base=node.p.clone().addScaledVector(offset,.9),top=base.clone().addScaledVector(axis,thickness*2.64);
    const cp=pollen.v(base,bronze,mix(nodeWeight,tipWeight,.9),.5,0);
    const point=pollen.v(top,ivory,tipWeight,.5,1);
    last=null;
    for(const [t,r] of [[.98,1],[1.71,.88]]){
      const q=base.clone().addScaledVector(axis,thickness*t),row=[];
      for(let i=0;i<7;i++){
        const a=tau*i/7;
        row.push(pollen.v(q.clone().addScaledVector(u,cos(a)*thickness*r).addScaledVector(v,sin(a)*thickness*r),
          t>1?ivory:cream,tipWeight,i/7,t/2.64));
      }
      if(!last)for(let i=0;i<7;i++)pollen.tri(cp,row[(i+1)%7],row[i]);
      else {
        pollen.join(last,row);
        for(let i=0;i<7;i++)pollen.tri(point,row[i],row[(i+1)%7]);
      }
      last=row;
    }
  }
  for(const [node,az,l] of [[left.end,-.3,.066],[right.end,.27,.057],[high.end,-1.03,.072],
    [west.end,.7,.058],[front.end,.66,.047],[east.end,-.81,.067],[low.end,-.89,.048]]){
    filament(node,polar(az,l*.63,l),.009);
    filament(node,polar(az-.83,l*.69,l*.59),.0062);
    filament(node,polar(az+.94,l*.52,l*.72),.0053);
  }
  for(const m of [bark,cambium,blade,pollen,heart])m.finish();
  return root;
}

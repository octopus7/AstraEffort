import * as THREE from 'three';

// 석순 무리 — a group of dripstone columns. Place the mineral apron at y = 0.
export const view = [.31,.30,1];

export function createProp() {
  const group=new THREE.Group();
  group.name='석순 무리';
  const {PI,cos,sin,pow,exp,min,max}=Math, TAU=PI*2;
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  let seed=124988;
  const rand=()=> (seed=Math.imul(16807,seed)>>>0)/4294967296;
  const rnd=(a,b)=>a+(b-a)*rand(),any=a=>a[Math.floor(rand()*a.length)];
  const smooth=(a,b,t)=>THREE.MathUtils.smoothstep(t,a,b);
  const buffers=[[],[]];
  const palette=[
    [0,0x35434b],[.065,0x44585e],[.16,0x536f71],[.28,0x647b7b],
    [.37,0x707971],[.49,0x887760],[.72,0x9f8b73],[.88,0xbfb195],[1,0xe1d7b6]
  ].map(([t,c])=>[t,new THREE.Color(c)]);
  function gradient(t) {
    t=THREE.MathUtils.clamp(t,0,1);
    let i=1;
    while(i<palette.length-1 && palette[i][0]<t)i++;
    const [a,c]=palette[i-1],[b,d]=palette[i];
    return c.clone().lerp(d,(t-a)/(b-a));
  }
  function face(a,b,c,wet,faceting) {
    const normal=b.pt.clone().sub(a.pt).cross(c.pt.clone().sub(a.pt)).normalize();
    if(!normal.lengthSq())return;
    const buf=buffers[wet?1:0];
    for(const {pt,col,u,v,n} of [a,b,c]){
      const mixed=n.clone().lerp(normal,faceting).normalize();
      buf.push(...pt.toArray(),...mixed.toArray(),...col.toArray(),u,v);
    }
  }
  // Uneven drips coalesce into small flutes. The tip grows more smoothly
  // than the apron of layered flowstone at the bottom of each column.
  function deposit(x,z,r,h,dx,dz,quality,age=1) {
    const N=[11,16,24,32][quality],f=TAU/N;
    const poly=[3,5,6,8][quality];
    const phase=rnd(0,TAU),bend=rnd(.05,.19),stretch=rnd(.81,1.13),base=rnd(.69,.96);
    const strength=rnd(.8,1.08), mineral=any([0xf4d4a2,0xdaaf87,0xe2c0a0,0xc6c8b1]);
    const color=new THREE.Color(mineral);
    const t0=rnd(.19,.26),t1=rnd(.47,.58),t2=rnd(.72,.83);
    const times=quality===0?
      [0,.08,.24,.37,.5,.65,.79,.9,.968,.999]:
      [0,.025,.068,.096,.145,t0-.032,t0-.011,t0,t0+.024,t0+.065,
      .34,.39,t1-.04,t1-.01,t1,t1+.017,t1+.054,.646,t2-.028,t2-.009,t2,t2+.018,
      t2+.056,.905,.935,.96,.977,.989,.997];
    const q=Array.from({length:N},(_,i)=>{
      const a=i*f;
      return {
        a:a+f*rnd(-.13,.13),
        bulge:rnd(.96,1.04)+.088*cos(a*3+phase)+.041*sin(a*5-phase),
        flume:Math.pow(.5+.5*sin(poly*a+phase+.49*sin(3*a)),1.34),
        flute:Math.pow(.5+.5*cos((poly-1)*a-phase-.65*cos(2*a)),1.6),
        tone:rnd(.91,1.03),
        fac:rnd(.006,.019),
      };
    });
    const rows=[];
    for(let j=0;j<times.length;j++) {
      const t=times[j],ring=[];
      const phase2=phase+2.2*t;
      const ramp=smooth(.11,.72,t);
      const slim=cos(phase*3.3)*.20;
      const main=(.58*pow(1-t,1.13+slim)+.26*exp(-t*12)+.16*Math.sqrt(max(0,1-pow(t,10))));
      const width=r*(main+(.1-.1*age)*sin(t*PI));
      const top=1-smooth(.83,.997,t);
      const center=V(x+dx*t+r*bend*sin(phase+t*4)*sin(PI*t),h*t,z+dz*t+r*.075*sin(t*PI*2));
      for(let i=0;i<N;i++) {
        const {a,bulge,flume,flute,tone,fac}=q[i];
        const drape=.56*sin(a*3+phase2)+.21*sin(a*2-phase2)+.25*cos(a*5+.3*phase);
        const fall=(flume*.046+flute*.021)*top;
        const y=(.038*drape-fall)*smooth(0,.18,t)*top;
        const ripple=.032*sin(t*34+phase+.52*sin(a*2+phase2))+.017*sin(t*62+a*3);
        const channel=flume*(1-ramp)+flute*ramp;
        let flow=.32*channel-.19+.102*cos(poly*a+phase+t*5)+.09*sin(3*a+phase+t*5);
        let band=0,bandColor=0;
        for(const level of [t0,t1,t2]){
          const off=t-level;
          const lip=exp(-pow(off/.024,2)),seam=exp(-pow((off+.026)/.021,2));
          band+=.058*lip-.017*seam;
          bandColor+=.126*lip-.225*seam;
        }
        const factor=1+(bulge-1)*(.63+.37*top)+(flow+ripple+band+rnd(-fac,fac))*top;
        const angle=a+.056*top*sin(phase+t*5);
        const pt=center.clone().add(V(width*factor*cos(angle),h*y,width*factor*stretch*sin(angle)));
        const exposure=t*(.26+.74*age)+.053*drape+.096*channel;
        const col=gradient(exposure);
        const oxide=pow(.5+.5*sin(3*a+phase+.64*sin(t*3)),5)*smooth(.04,.45,t)*top;
        col.lerp(color,.37*oxide).multiplyScalar(strength*tone*(.78+.32*channel+bandColor*top+rnd(-.04,.04)));
        ring.push({pt,col,n:V(0,0,0),u:i/N,v:t});
      }
      rows.push(ring);
    }
    const last=rows.length-1;
    function normal(ring,j,i) {
      const before=ring[(i+N-1)%N].pt,after=ring[(i+1)%N].pt;
      const above=rows[min(last,j+1)][i].pt,below=rows[max(0,j-1)][i].pt;
      return above.clone().sub(below).cross(after.clone().sub(before)).normalize();
    }
    rows.forEach((row,j)=>row.forEach((v,i)=>v.n=normal(row,j,i)));
    const top={pt:V(x+dx,h,z+dz),n:V(0,1,0),col:gradient(.26+.74*age).multiplyScalar(strength),u:.5,v:1};
    const bottom={pt:V(x,0,z),n:V(0,-1,0),col:gradient(0),u:.5,v:0};
    for(let i=0;i<N;i++){
      const k=(i+1)%N;
      const next=j=>k?rows[j][k]:{...rows[j][k],u:1};
      for(let j=0;j<last;j++) {
        const a=rows[j][i],b=rows[j+1][i],c=next(j+1),d=next(j);
        const damp=times[j]>.72 && age>.7;
        const fac=quality===0?.64:.34;
        face(a,b,c,damp,fac);face(a,c,d,damp,fac);
      }
      face(rows[last][i],top,next(last),age>.7,.24);
      face(bottom,rows[0][i],next(0),false,1);
    }
  }
  // Asymmetric family, from old columns to little fresh mineral buds.
  deposit(-.226,-.094,.573,2.08,-.073,.048,3);
  deposit(.406,-.26,.424,1.435,.095,-.055,2,.97);
  deposit(-.651,.014,.405,1.185,-.056,.004,2,.89);
  deposit(.14,.291,.355,.851,.044,.038,2,.94);
  deposit(-.188,-.538,.308,.975,-.055,-.086,1,.8);
  deposit(.717,.119,.282,.48,.039,.037,1,.63);
  deposit(-.437,.371,.25,.525,-.035,.019,1,.8);
  deposit(.748,-.288,.25,.922,.035,.035,1,.91);
  deposit(-.949,-.179,.203,.426,-.061,.004,1,.67);
  deposit(.102,-.507,.304,.564,.027,-.047,1,.68);
  for(const [x,z,r,h] of [
    [-.69,.343,.198,.288],[-.795,.31,.166,.384],[-.937,.175,.167,.248],
    [-.238,.425,.186,.362],[-.318,.543,.134,.144],[.013,.476,.152,.22],
    [.31,.452,.207,.268],[.458,.348,.185,.407],[.548,.23,.155,.245],
    [.877,.04,.173,.299],[.965,-.129,.129,.198],[.976,-.258,.104,.264],
    [.52,-.513,.176,.367],[-.583,-.369,.219,.351],[-.733,-.381,.153,.246],
    [-.84,-.316,.158,.26],[-.437,-.565,.158,.288],[.238,-.644,.136,.275]
  ]) deposit(x,z,r,h,rnd(-.035,.035),rnd(-.035,.035),0,rnd(.33,.69));
  deposit(-.092,.083,.228,1.547,-.015,.007,1,.93);
  deposit(-.434,-.158,.232,1.748,-.064,.041,1,.92);
  deposit(.395,-.074,.187,1.16,.082,.05,1,.83);
  deposit(-.682,.123,.174,.82,-.107,.027,1,.82);
  deposit(.639,-.024,.16,.724,.037,.028,1,.8);
  // Iron staining and fine horizontal calcite laminations.
  const canvas=document.createElement('canvas');
  canvas.width=256;canvas.height=512;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#f5f4f3';ctx.fillRect(0,0,256,512);
  for(let i=0;i<190;i++) {
    const x0=rnd(0,256),z=rnd(0,512),rise=rnd(35,280);
    const brush=ctx.createLinearGradient(x0,z,x0,z+rise);
    brush.addColorStop(0,'rgba(130,87,64,0)');
    brush.addColorStop(.4,'rgba(144,99,57,.16)');
    brush.addColorStop(1,'rgba(144,99,57,0)');
    ctx.fillStyle=brush;
    const w=rnd(.45,5);
    ctx.beginPath();ctx.moveTo(x0,z);
    ctx.quadraticCurveTo(x0-w,z+rise*.27,x0+1,z+rise);
    ctx.quadraticCurveTo(x0+w,z+rise*.27,x0,z);
    ctx.fill();
  }
  for(let i=0;i<79;i++) {
    const y0=rnd(15,512),phase=rnd(0,TAU),amp=rnd(2,7);
    ctx.lineWidth=rnd(.5,3);
    ctx.strokeStyle=i%4?'rgba(130,95,75,.12)':'rgba(255,255,255,.54)';
    ctx.beginPath();
    for(let x=0;x<=256;x+=4) {
      const a=x/256*TAU;
      ctx.lineTo(x,y0+amp*sin(a*5+phase)+3*cos(3*a+phase));
    }
    ctx.stroke();
  }
  const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;map.wrapS=THREE.RepeatWrapping;
  buffers.forEach((data,i)=>{
    const geom=new THREE.BufferGeometry();
    const buf=new THREE.InterleavedBuffer(new Float32Array(data),11);
    for(const [key,length,start] of [['position',3,0],['normal',3,3],['color',3,6],['uv',2,9]])
      geom.setAttribute(key,new THREE.InterleavedBufferAttribute(buf,length,start));
    const mat=new THREE.MeshStandardMaterial({name:i?'Damp calcite • cream crowns':'Flowstone • blue-grey mineral layers',map,vertexColors:true,roughness:i?.43:.79});
    const mesh=new THREE.Mesh(geom,mat);mesh.name=mat.name;group.add(mesh);
  });
  return group;
}

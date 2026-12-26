import * as THREE from 'three';

// 바오밥나무 • an African baobab carrying the last of its summer foliage.
// Y is vertical. Plant the centre of the root flare at (0,0,0).
export const view=[.284,.136,1];

export function createProp() {
  const tree=new THREE.Group();
  tree.name='바오밥나무';
  const {PI,sin,cos,sqrt,abs,min,max,floor}=Math, TAU=2*PI;
  const v=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
  const col=x=>new THREE.Color(x);
  const mix=(a,b,t)=>a+(b-a)*t;
  const sat=t=>min(1,max(0,t));
  const smooth=t=>{const a=sat(t);return a*a*(3-2*a);};
  let seed=15413577;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const range=(a,b)=>mix(a,b,rand());
  const up=v(0,1,0);
  const breeze=(p,r=0)=>sat((p.y-4.7)*.053+Math.hypot(p.x,p.z)*.046-r*.21);

  function painted(name,n,bytes) {
    const tex=new THREE.DataTexture(new Uint8Array(bytes.buffer),n,n,THREE.RGBAFormat);
    tex.name=name; tex.colorSpace=THREE.SRGBColorSpace;
    tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
    tex.generateMipmaps=true;
    tex.minFilter=THREE.LinearMipmapLinearFilter; tex.magFilter=THREE.LinearFilter;
    tex.needsUpdate=true;
    return tex;
  }
  function noise(cols,rows) {
    const map=Float32Array.from({length:cols*rows},rand);
    return (u,w)=>{
      const x=(u+4)*cols,y=(w+4)*rows;
      const i=floor(x),j=floor(y),a=i%cols,b=(i+1)%cols,c=j%rows*cols,d=(j+1)%rows*cols;
      const f=smooth(x-i);
      return mix(mix(map[c+a],map[c+b],f),mix(map[d+a],map[d+b],f),smooth(y-j));
    };
  }
  // Smooth, silvery skin over a warmer inner bark. Elongated old scars
  // and small, almost horizontal lip-shaped wrinkles follow the swell.
  function skin() {
    const n=512,pixels=new Uint8ClampedArray(4*n*n);
    const broad=noise(9,6),flakes=noise(27,18),scrape=noise(91,22),fine=noise(49,90);
    for(let j=0;j<n;j++) for(let i=0;i<n;i++) {
      const u=i/n,w=j/n;
      const a=broad(u,w),b=flakes(u,w);
      const x=u+.013*a+.009*b;
      const c=scrape(x,w),d=fine(x,w);
      const silver=smooth((a*.37+b*.43+d*.20-.50)*5);
      const f=170+32*a+26*b+21*c+15*d+22*silver;
      const k=4*(j*n+i);
      pixels[k]=f;pixels[k+1]=f*(.922+.134*silver);pixels[k+2]=f*(.827+.318*silver);pixels[k+3]=255;
    }
    for(let i=0;i<178;i++) {
      const x0=rand()*n,y0=rand()*n,len=range(4,24),angle=range(-.45,.4);
      const vertical=i%5===0,width=range(.56,1.51);
      for(let j=0;j<len;j++) {
        const t=j/len,a=sin(t*PI),d=sin(t*4.8)*.76+j*angle;
        const x=x0+(vertical?d:j),y=y0+(vertical?j*1.5:d);
        for(let s=-2;s<=3;s++) {
          const l=floor(x+(vertical?s:0)+n)%n,r=floor(y+(vertical?0:s)+n)%n;
          const k=(l+n*r)*4;
          const value=(s<0?.095:s===0?-.215:s<2?-.071:.011)*width*a;
          for(let c=0;c<3;c++) pixels[k+c]*=1+value;
        }
      }
    }
    return painted('Satin bark streaks and healed lenticels',n,pixels);
  }
  // Small compound leaf fans painted in three layers. A second, larger
  // geometric set breaks up the outlines and turns up toward the sun.
  function flecks() {
    const n=256,pixels=new Uint8ClampedArray(n*n*4);
    for(let i=0;i<n*n;i++) pixels.set([153,180,181,255],i*4);
    for(let k=0;k<310;k++) {
      const x=rand()*n,y=rand()*n,a0=range(-PI,PI);
      const scale=range(11,24)*(1-k*.001);
      const value=mix(175,239,k/310)+range(-19,16);
      for(let j=-2;j<=2;j++) {
        const a=a0+j*.64,dx=sin(a),dy=cos(a),len=scale*(1-.127*abs(j));
        const w=len*range(.20,.33);
        for(let s=0;s<len;s+=.73) {
          const t=s/len,ww=w*sin(t*PI);
          for(let q=-ww;q<=ww;q+=.67) {
            const px=floor(n+x+s*dx+q*dy)%n,py=floor(n+y+s*dy-q*dx)%n;
            const l=4*(py*n+px),f=value*(.88+.18*t+(q>0?.039:0));
            pixels[l]=f*(.865+.19*t);pixels[l+1]=f;pixels[l+2]=.95*f;
          }
        }
      }
    }
    return painted('Dapple of palmate baobab leaflets',n,pixels);
  }
  const batches=[];
  function material(name,roughness,map=null,twoSided=false) {
    const mat=new THREE.MeshStandardMaterial({name,roughness,map,vertexColors:true,
      side:twoSided?THREE.DoubleSide:THREE.FrontSide});
    const b={mat,p:[],uv:[],color:[],wind:[],idx:[],seams:[],poles:[]};
    batches.push(b);return b;
  }
  const bark=material('Silver and cinnamon baobab bark',.88,skin());
  const leaves=material('Sage green canopy in sun and shade',.93,flecks());
  const fronds=material('Yellow-green palmate leaf tips',.83,null,true);
  const pods=material('Velvety ochre baobab fruit',.96);
  function point(b,p,c,u,w,wind) {
    b.p.push(p.x,p.y,p.z);b.color.push(c.r,c.g,c.b);b.uv.push(u,w);b.wind.push(sat(wind));
    return b.p.length/3-1;
  }
  const join=(b,old,ring,n)=>{
    for(let j=0;j<n;j++) b.idx.push(old+j,old+j+1,ring+j,ring+j,old+j+1,ring+j+1);
  };
  function close(b,first,p,c,w,n,down=false) {
    const i=point(b,p,c,.5,.5,w);
    for(let j=0;j<n;j++) {
      if(down) b.idx.push(first+j+1,first+j,i);
      else b.idx.push(first+j,first+j+1,i);
    }
  }
  // Healed furrows are formed in the section itself, so the root buttresses
  // and the great shoulder below the forks read from every side.
  const foot=col(0x785338),body=col(0xa5755a),silver=col(0xad9989),bough=col(0x986b51);
  const trunk=[
    [0,0,0,2.36],[-.019,.225,.005,2.224],[-.068,.54,.025,2.112],
    [-.145,1.073,.072,2.049],[-.197,1.74,.073,2.052],[-.179,2.32,.04,2.099],
    [-.139,2.99,.01,2.090],[-.114,3.68,-.06,2.032],[-.076,4.37,-.084,1.932],
    [.004,4.98,-.052,1.792],[.072,5.54,-.024,1.671],[.126,6.08,.009,1.588],
    [.174,6.49,.036,1.53],[.212,6.82,.043,1.493],[.245,7.23,.036,1.282],
    [.233,7.55,.003,1.010],[.208,7.78,-.019,.69],[.200,7.95,-.021,.338]
  ];
  let prev,first;
  const N=48;
  for(let i=0;i<trunk.length;i++) {
    const [cx,y,cz,size]=trunk[i],start=bark.p.length/3;
    const roots=(1-sat(y/2.23))**2;
    const shoulders=smooth((y-4.35)/2.62);
    for(let j=0;j<=N;j++) {
      const a=TAU*j/N,theta=a+.039*sin(y*.94+.63)+.021*y;
      const roll=.039*sin(3*theta-.19*y)+.021*cos(7*theta+.24*y)+.019*sin(5*theta+.54*y);
      const folds=(.5+.5*cos(8*a+.9*sin(5*theta)+y*.41))**1.6;
      const flare=roots*(.29*folds-.094)+shoulders*(.052*sin(6*a-.73)+.054*folds);
      const channel=.5+.5*cos(a*16-.52*y);
      const wound=smooth(1-abs(y-1.32)/1.72)*smooth(1-abs(a-5.68)/.26);
      const r=size*(1+roll+flare+.008*channel-.121*wound);
      const py=y+(i?.042*cos(4*a+y*.82):0);
      const p=v(cx+r*sin(theta),py,cz+r*cos(theta)*.94);
      const c=foot.clone().lerp(body,smooth(y/1.61)).lerp(silver,smooth((y-1.55)/4.1))
        .lerp(bough,.79*shoulders);
      c.multiplyScalar((.95+.092*sin(a*11-y*.3)+.041*channel+.22*flare)*(1-.59*wound));
      point(bark,p,c,j/N,y/8.51+.013*cos(5*theta+y),.034*shoulders);
    }
    bark.seams.push([start,start+N]);
    if(i) join(bark,prev,start,N);else first=start;
    prev=start;
  }
  close(bark,first,v(),foot,0,N,true);
  close(bark,prev,v(.2,8.04,-.02),bough,.038,N);

  // Carry the rounded trunk normals a short distance into the broad unions.
  const joins=[];
  function graft(p) {
    let i=1;
    while(i<trunk.length-1 && p.y>trunk[i][1]) i++;
    const [x0,y0,z0,r0]=trunk[i-1],[x1,y1,z1,r1]=trunk[i];
    const t=sat((p.y-y0)/(y1-y0)),r=mix(r0,r1,t);
    const x=p.x-mix(x0,x1,t),z=(p.z-mix(z0,z1,t))/.94;
    const weight=1-smooth((Math.hypot(x,z)-r+.14)/.76);
    return [v(x,(r0-r1)*r/(y1-y0),z).normalize(),weight];
  }

  // Parallel transport keeps the grain and the rolled knuckles in line
  // through the elbows of each limb. Endpoints are used to grow the fans.
  function branch(path,n=8,thin=false) {
    const centres=path.map(([x,y,z])=>v(x,y,z));
    const a0=range(0,TAU),offset=rand(),wood=col(thin?0x725038:0x996e55);
    let e=v(0,0,1),d=0,before;
    for(let k=0;k<centres.length;k++) {
      const p=centres[k],r=path[k][3];
      const axis=centres[min(k+1,centres.length-1)].clone().sub(centres[max(0,k-1)]).normalize();
      e.addScaledVector(axis,-e.dot(axis));
      if(e.lengthSq()<.0001) e.copy(up).cross(axis);
      e.normalize();
      const h=axis.clone().cross(e),weight=breeze(p,r);
      const ring=bark.p.length/3;
      if(k) d+=p.distanceTo(centres[k-1]);
      for(let j=0;j<=n;j++) {
        const theta=TAU*j/n+a0;
        const normal=e.clone().multiplyScalar(cos(theta)).addScaledVector(h,sin(theta));
        const bulge=1+.049*cos(3*theta+d)+.042*sin(5*theta-.69*d);
        const pos=p.clone().addScaledVector(normal,bulge*r);
        const c=wood.clone().lerp(silver,.27*sat(normal.y)+.19*sat(r-.1))
          .multiplyScalar((.92+.125*normal.y+.067*sin(theta*3+d))*(k===0?.75:1));
        if(!thin && path[0][3]>.43 && pos.y<7.85 && k<4) {
          const [normal,t]=graft(pos);
          const shoulder=smooth((pos.y-4.35)/2.62);
          c.lerp(silver.clone().lerp(bough,.79*shoulder),t*.91);
          joins.push([bark.p.length/3,normal,t*.90]);
        }
        point(bark,pos,c,offset+j/n*(n>8?.34:.14),.10*d+.03*sin(theta),weight);
      }
      bark.seams.push([ring,ring+n]);
      if(k) join(bark,before,ring,n);
      before=ring;
    }
    const end=centres[centres.length-1];
    close(bark,before,end,wood,breeze(end),n);
    return end;
  }
  // The large limbs grow out and then turn upwards, leaving an open lattice
  // of wood between the water-storing bole and the separate leaf cushions.
  const ends=[];
  function arm(s,n,points) {
    const p=branch(points,n);
    if(s) ends.push([p,s]);
  }
  arm(1.12,11,[[-.68,5.41,.26,.79],[-1.06,6.17,.34,.819],[-1.61,6.79,.47,.721],
    [-2.42,7.23,.56,.612],[-3.02,7.62,.55,.49],[-3.37,8.19,.53,.412],
    [-3.28,8.84,.51,.31],[-3.54,9.32,.71,.253],[-4.21,9.69,.94,.171],[-4.38,10.19,1.01,.091]]);
  arm(.85,9,[[-2.82,7.56,.55,.384],[-3.59,7.76,.24,.36],[-4.21,8.13,.09,.304],
    [-4.96,8.31,-.055,.214],[-5.58,8.37,.198,.18],[-5.91,8.92,.50,.137],[-6.36,9.21,.63,.068]]);
  arm(.88,7,[[-4.82,8.31,-.04,.194],[-5.13,8.81,-.29,.157],[-5.12,9.22,-.43,.116],
    [-5.42,9.72,-.67,.083],[-5.39,10.09,-.74,.058]]);
  arm(1.18,8,[[-3.31,8.33,.52,.259],[-2.97,8.88,.07,.23],[-2.36,9.21,-.12,.169],
    [-2.03,9.95,-.11,.12],[-2.03,10.40,.04,.082]]);
  arm(1.02,12,[[.91,5.28,-.22,.73],[1.27,6.09,-.19,.76],[1.77,6.59,.04,.665],
    [2.43,6.96,.12,.555],[3.10,7.15,.165,.48],[3.91,7.20,.25,.397],
    [4.45,7.68,.26,.306],[4.62,8.24,.07,.24],[5.09,8.52,-.07,.178],
    [5.59,8.77,-.19,.118],[5.67,9.45,-.21,.072]]);
  arm(.89,8,[[3.81,7.19,.24,.275],[4.40,7.22,.81,.252],[4.86,7.42,1.17,.204],
    [5.51,7.55,1.32,.182],[6.11,8.05,1.69,.131],[6.27,8.56,1.72,.092]]);
  arm(1.14,9,[[2.51,6.99,.12,.417],[2.83,7.52,-.19,.366],[2.94,8.11,-.38,.299],
    [3.40,8.64,-.68,.233],[3.89,9.03,-.74,.204],[4.08,9.58,-.51,.113],[3.94,10.23,-.52,.065]]);
  arm(1.05,7,[[2.94,8.03,-.37,.20],[2.72,8.67,-.19,.18],[2.27,9.11,-.09,.122],
    [2.38,9.77,.14,.093],[2.65,10.02,.30,.052]]);
  arm(1.20,11,[[-.09,6.72,.05,.73],[.34,7.63,.21,.686],[.82,8.27,.06,.484],
    [.9,8.83,-.21,.378],[.58,9.32,-.5,.303],[.64,10.05,-.54,.228],
    [1.32,10.53,-.64,.161],[1.54,11.15,-.57,.089]]);
  arm(1.14,8,[[.61,9.27,-.5,.223],[.19,9.78,-.36,.195],[-.42,10.01,-.19,.16],
    [-.87,10.65,.03,.113],[-.76,11.23,.17,.071]]);
  arm(1.11,10,[[-.51,6.72,.08,.591],[-.97,7.49,-.43,.52],[-1.30,8.18,-.78,.406],
    [-1.09,8.93,-1.58,.291],[-1.22,9.53,-2.08,.196],[-1.90,9.89,-2.48,.115],[-2.13,10.62,-2.62,.078]]);
  arm(1.11,8,[[-1.34,8.17,-.82,.282],[-1.99,8.32,-1.53,.243],[-2.42,8.97,-1.99,.15],
    [-3.37,9.15,-2.48,.121],[-3.88,9.55,-2.71,.073]]);
  arm(1.16,10,[[.12,6.20,-.83,.63],[.06,7.07,-1.44,.58],[.44,7.9,-2.14,.432],
    [.28,8.16,-2.97,.336],[-.15,8.53,-3.41,.247],[-.13,9.11,-4.06,.153],[.27,9.71,-4.32,.074]]);
  arm(.94,8,[[.23,8.13,-2.93,.238],[-.55,8.18,-3.12,.22],[-1.28,8.29,-3.65,.161],
    [-1.91,8.82,-3.77,.111],[-2.35,9.04,-4.25,.062]]);
  arm(1.10,9,[[.41,7.88,-2.14,.355],[1.01,8.20,-2.42,.296],[1.81,8.36,-2.68,.251],
    [2.17,8.83,-3.01,.212],[2.91,9.15,-3.81,.152],[3.14,9.70,-3.98,.072]]);
  arm(.86,7,[[1.57,8.31,-2.63,.198],[2.41,8.36,-2.66,.153],[3.27,8.22,-2.54,.121],
    [3.87,8.46,-2.46,.087],[4.13,8.87,-2.43,.047]]);
  arm(1.02,10,[[-.24,5.94,.86,.685],[-.35,6.51,1.39,.60],[-.85,7.08,2.04,.459],
    [-1.41,7.65,2.48,.344],[-1.57,8.27,2.98,.296],[-1.26,8.87,3.64,.167],[-1.38,9.42,3.89,.083]]);
  arm(.89,8,[[-1.46,7.86,2.76,.23],[-1.98,8.07,3.01,.21],[-2.82,8.08,3.33,.157],
    [-3.40,8.35,3.52,.123],[-3.73,8.92,3.53,.066]]);
  arm(1.04,9,[[.63,6.57,.94,.505],[1.02,7.13,1.83,.441],[1.29,7.58,2.47,.324],
    [1.82,7.72,3.18,.259],[1.94,8.34,3.73,.194],[2.53,8.63,3.99,.146],[2.74,9.31,4.23,.067]]);
  arm(.881,7,[[1.29,7.58,2.47,.23],[2.02,7.90,2.37,.16],[2.61,8.04,2.49,.144],
    [3.24,8.47,2.88,.104],[3.77,9.15,3.13,.059]]);
  arm(.97,8,[[.79,8.28,.04,.254],[.53,8.64,.69,.263],[.77,9.05,1.43,.196],
    [.43,9.48,1.96,.111],[.36,10.14,2.41,.065]]);

  // Small bare forks visible beneath the leaf line and at its outer edge.
  function spur(from,dx,dy,dz,s=.095) {
    const p=v(...from),w=v(dx,dy,dz);
    const a=p.clone().addScaledVector(w,.48).add(v(.088,-.058,.06));
    const b=p.clone().addScaledVector(w,.71).add(v(.032,.013,-.045));
    const c=p.clone().add(w);
    const d=b.clone().add(v(.21*Math.sign(dx),.136,-.19));
    branch([[...p,s],[...a,s*.85],[...b,s*.47],[...c,.014]],5,true);
    branch([[...b,s*.56],[...d,.017]],4,true);
  }
  spur([-5.58,8.37,.198],-1.04,.43,-.35);
  spur([-5.10,9.23,-.437],.12,.78,.03,.066);
  spur([-3.37,8.19,.53],-.76,.82,.41,.136);
  spur([-1.30,8.18,-.78],-.36,.92,.38,.118);
  spur([5.51,7.55,1.32],.86,.43,-.22,.108);
  spur([4.45,7.68,.26],.85,.48,.75);
  spur([3.42,8.64,-.68],.33,1.1,.49,.12);
  spur([2.53,8.63,3.99],.38,.41,.67,.082);
  spur([-1.57,8.27,2.98],-.61,.65,.03,.116);
  spur([.58,9.32,-.5],.8,.91,.26,.106);
  spur([.28,8.16,-2.97],-.22,.52,-.94,.112);

  // A folded leaflet uses four triangles. Usually five radiate from the
  // end of the same petiole, leaving a little air between the outer two.
  function palm(p,theta,shade,length,weight) {
    const forward=v(sin(theta),range(-.84,.58),cos(theta)).normalize();
    const right=v(cos(theta),0,-sin(theta)).applyAxisAngle(forward,range(-.56,.56));
    const normal=forward.clone().cross(right);
    for(let i=-2;i<=2;i++) {
      const a=.585*i+range(-.07,.07),d=forward.clone().multiplyScalar(cos(a)).addScaledVector(right,sin(a));
      const u=normal.clone().cross(d),l=length*(1-.106*abs(i))*range(.85,1.09);
      const m=shade.clone().multiplyScalar(range(.91,1.21));
      const at=(x,y,h)=>p.clone().addScaledVector(d,l*y).addScaledVector(u,l*x).addScaledVector(normal,l*h);
      const start=point(fronds,p,shade,.5,0,weight);
      point(fronds,at(-.232,.54,.07),m,0,.55,mix(weight,1,.53));
      point(fronds,at(0,.61,.18),m.clone().multiplyScalar(1.17),.5,.60,mix(weight,1,.62));
      point(fronds,at(.24,.6,.051),m,1,.60,mix(weight,1,.60));
      point(fronds,at(.075,1,-.064),m.clone().multiplyScalar(1.1),.56,1,1);
      fronds.idx.push(start,start+2,start+1,start,start+3,start+2,
        start+1,start+2,start+4,start+2,start+3,start+4);
    }
  }
  const forest=col(0x1d5140),olive=col(0x608731),sunlit=col(0xb1bd45);
  function pad(center,rx,ry,rz,tone,phase,small=false) {
    const n=9;
    const lower=forest.clone().lerp(olive,.23*tone);
    const middle=olive.clone().lerp(sunlit,.26*tone);
    const upper=olive.clone().lerp(sunlit,.79*tone);
    const fixed=breeze(center);
    const firstWind=mix(fixed,1,.27);
    let prev;
    for(let j=0;j<3;j++) {
      const [h,r,tint]=[[-.64,.64,lower],[.02,1,middle],[.70,.77,upper]][j];
      const ring=leaves.p.length/3;
      for(let i=0;i<n;i++) {
        const a=phase+TAU*(i+.31*j)/n,H=h+range(-.28,.20)+.14*sin(a*3+.3);
        const radius=r*range(.804,1.194);
        const p=center.clone().add(v(rx*radius*sin(a),ry*H,rz*radius*cos(a)));
        const c=tint.clone().multiplyScalar(range(.85,1.07));
        const wind=mix(firstWind,.936,.43*r+.053*j);
        point(leaves,p,c,(i+.31*j)/n+phase,.28+.17*j,wind);
        if(!small&&j===1&&(i===1||i===5||i===7&&rand()<.38)) palm(p,a,c,range(.208,.39),wind);
      }
      const duplicate=point(leaves,v().fromArray(leaves.p,ring*3),
        col(0).fromArray(leaves.color,ring*3),leaves.uv[ring*2]+1,leaves.uv[ring*2+1],leaves.wind[ring]);
      leaves.seams.push([ring,duplicate]);
      if(j) join(leaves,prev,ring,n);
      if(j!==1) {
        const top=j===2,sign=top?1:-1,tip=center.clone().add(v(.03,ry*sign,0));
        const c=top?upper.clone().multiplyScalar(1.12):lower;
        for(let i=0;i<n;i++) {
          const pin=point(leaves,tip,c,leaves.uv[(ring+i)*2]+.5/n,top?.82:.11,top?.83:firstWind);
          leaves.poles.push([pin,sign]);
          if(top) leaves.idx.push(ring+i,ring+i+1,pin);
          else leaves.idx.push(ring+i+1,ring+i,pin);
        }
      }
      prev=ring;
    }
  }
  for(const [p,size] of ends) {
    const a0=range(0,TAU),tone=range(.53,1.03);
    const c=p.clone().add(v(0,.12,0));
    pad(c,size*1.01,size*.51,size*.83,tone,a0);
    if(size>=1) {
      const crown=c.clone().add(v(.32*size*sin(a0),.336*size,.29*size*cos(a0)));
      pad(crown,.575*size,.344*size,.563*size,tone*1.105,a0+1.4,true);
    }
    for(const sign of [-1,1]) {
      const a=a0+(sign<0?PI:0)+range(-.60,.6);
      const elbow=p.clone().add(v(.5*size*sin(a),range(-.28,.03),.5*size*cos(a)));
      const end=elbow.clone().add(v(.48*size*sin(a+.26),range(.23,.55),.48*size*cos(a+.26)));
      branch([[...p,.073],[...elbow,.053],[...end,.021]],5,true);
      pad(end,size*range(.54,.81),size*range(.27,.405),size*range(.47,.72),
        tone*range(.84,1.08),a);
    }
  }
  // Pendulous fruit are carried on long flexible stalks, with a small,
  // persistent calyx at the neck and a dark former blossom scar at the tip.
  function pod(x,y,z,len,size) {
    const p=v(x,y,z),anchor=breeze(p),dx=range(-.061,.061),dz=range(-.074,.074);
    const n=7,a=range(0,TAU);
    const tint=range(.81,1.07);
    const base=y-len;
    const sections=[
      [-.49,.077,0x633827],[-.438,.163,0x995f30],[-.33,.216,0xbd7d3b],[-.05,.263,0xd69c46],
      [.216,.247,0xba8f40],[.39,.164,0x978537],[.437,.117,0x78542d],[.475,.041,0x714827]
    ];
    let bottom,before;
    for(const [h,r,t] of sections) {
      const ring=pods.p.length/3;
      for(let j=0;j<=n;j++) {
        const angle=a+j*TAU/n;
        const q=v(x+dx+size*(r*sin(angle)-h*.06),base+h*size,z+dz+size*r*cos(angle));
        point(pods,q,col(t).multiplyScalar(tint*(1+.065*sin(3*angle))),j/n,h+.5,.78-.05*h);
      }
      if(before!==undefined) join(pods,before,ring,n); else bottom=ring;
      before=ring;
    }
    close(pods,bottom,v(x+dx+.03*size,base-.499*size,z+dz),col(0x60432b),.817,n,true);
    for(let k=1;k<=2;k++) {
      const ring=pods.p.length/3;
      for(let j=0;j<=n;j++) {
        const angle=a+j*TAU/n;
        const q=v(x+dx*(1-.5*k)+.013*sin(angle),mix(base+.475*size,y,k*.5),z+dz*(1-.5*k)+.013*cos(angle));
        point(pods,q,col(0x765136),j/n,k*.5,mix(.755,anchor,k*.5));
      }
      join(pods,before,ring,n);before=ring;
    }
  }
  pod(-5.61,8.46,.25,.89,.43);
  pod(-4.28,9.85,.95,1.02,.41);
  pod(-3.38,8.35,3.52,.91,.451);
  pod(-3.1,8.21,3.416,.72,.36);
  pod(-1.34,9.15,3.79,1.01,.41);
  pod(.49,9.39,1.89,.86,.437);
  pod(2.54,8.65,3.996,.79,.42);
  pod(4.99,7.45,1.19,.89,.40);
  pod(5.59,8.77,-.19,1.12,.394);
  pod(-1.87,8.79,-3.76,.87,.424);
  pod(3.52,8.35,-2.48,.81,.402);
  for(const b of batches) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    g.setAttribute('color',new THREE.Float32BufferAttribute(b.color,3));
    g.setAttribute('windWeight',new THREE.Float32BufferAttribute(b.wind,1));
    g.setIndex(b.idx);g.computeVertexNormals();
    const normals=g.getAttribute('normal');
    for(const [a,c] of b.seams) {
      const normal=v().fromBufferAttribute(normals,a).add(v().fromBufferAttribute(normals,c)).normalize();
      normals.setXYZ(a,...normal);normals.setXYZ(c,...normal);
    }
    for(const [a,sign] of b.poles) normals.setXYZ(a,0,sign,0);
    if(b===bark) for(const [i,normal,t] of joins) {
      const value=v().fromBufferAttribute(normals,i).lerp(normal,t).normalize();
      normals.setXYZ(i,...value);
    }
    const mesh=new THREE.Mesh(g,b.mat);mesh.name=b.mat.name;tree.add(mesh);
  }
  return tree;
}

import * as T from 'three';

// Longbow, an amphibious eight-wheel field transport. The bow faces +Z.
export const view = [1, .617, .93];

export function setState(root, active) {
  root.getObjectByName('Cupola lid hinge').rotation.x = active ? -1.81 : 0;
}

export function createProp() {
  const root = new T.Group();
  root.name = 'Longbow • 8×8 amphibious personnel carrier';
  const PI = Math.PI, tau = PI * 2, q = PI / 2;
  const paint = (name, color, metalness=.14, roughness=.64) =>
    new T.MeshStandardMaterial({ name, color, metalness, roughness });
  const sand = paint('Ochre enamel', 0xc29d6c);
  const pale = paint('Sun-bleached armor', 0xd9b983);
  const lip = paint('Worn edges', 0xe8cc96);
  const shadow = paint('Earth undercoat', 0x92724f);
  const bronze = paint('Brown frame', 0x786249, .35);
  const iron = paint('Parkerized steel', 0x414848, .56, .55);
  const bright = paint('Polished hardware', 0x87918a, .68, .41);
  const dark = paint('Recess', 0x141b21, .24);
  const tire = paint('Tire casing', 0x23282b, .02, .87);
  const lug = paint('Dusty cleats', 0x353939, .01, .93);
  const canvas = paint('Waxed canvas', 0x68745a, 0, .96);
  const strap = paint('Webbing', 0x394336, .1, .82);
  const glass = paint('Ballistic glass', 0x295564, .41, .23);
  const sky = paint('Sky in glass', 0x5895a3, .26, .21);
  const red = paint('Signal red', 0xb73926, .15, .39);
  const amber = paint('Amber lens', 0xff891e, .21, .29);
  const white = paint('Ivory paint', 0xf6e7c2, .06);
  const lamp = paint('Headlamp', 0xf9f1d7, .23, .27);
  lamp.emissive.setHex(0x806e44);

  // Each assembly batches static polygons by finish. Local frames allow details
  // and their fasteners to share the slope of the plate they're mounted on.
  const vec = (x,y,z) => new T.Vector3(x,y,z);
  let frame = new T.Matrix4(), batch;
  function pose(x,y,z,rot,fn) {
    const prev = frame;
    frame = prev.clone().multiply(new T.Matrix4().makeRotationFromQuaternion(rot).setPosition(x,y,z));
    fn();
    frame = prev;
  }
  function at(x,y,z,rx,ry,rz,fn) {
    pose(x,y,z,new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),fn);
  }
  function part(name,fn,x=0,y=0,z=0) {
    const group = new T.Group();
    group.name = name;
    group.position.set(x,y,z);
    root.add(group);
    batch = new Map();
    fn();
    for (const [m, pos] of batch) {
      const g = new T.BufferGeometry(), uv = [];
      g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      g.computeVertexNormals();
      const norm = g.getAttribute('normal');
      for (let i=0; i<pos.length; i+=9) {
        const a = Math.abs(norm.getX(i/3)), b = Math.abs(norm.getY(i/3)), c = Math.abs(norm.getZ(i/3));
        const u = a>b && a>c ? 2 : 0, v = b>=a && b>c ? 2 : 1;
        for (let j=i; j<i+9; j+=3) uv.push(pos[j+u],pos[j+v]);
      }
      g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      const obj = new T.Mesh(g,m);
      obj.name = name + ' · ' + m.name;
      group.add(obj);
    }
    return group;
  }
  function face(m,...points) {
    if (!batch.has(m)) batch.set(m,[]);
    const arr = batch.get(m);
    const p = points.map(([x,y,z])=>vec(x,y,z).applyMatrix4(frame));
    for (let i=2; i<p.length; i++) {
      for (const v of [p[0],p[i-1],p[i]]) arr.push(v.x,v.y,v.z);
    }
  }
  // Rings follow the counter-clockwise direction when viewed from their tip.
  function bridge(m,a,b) {
    for (let i=0;i<a.length;i++) {
      const j = (i+1)%a.length;
      face(m,a[i],a[j],b[j],b[i]);
    }
  }
  function solid(m,rings) {
    face(m,...rings[0].slice().reverse());
    for (let i=1;i<rings.length;i++) bridge(m,rings[i-1],rings[i]);
    face(m,...rings.at(-1));
  }
  function rect(w,h,c) {
    const x=w/2, y=h/2;
    return c ? [[-x+c,-y],[x-c,-y],[x,-y+c],[x,y-c],[x-c,y],[-x+c,y],[-x,y-c],[-x,-y+c]]
      : [[-x,-y],[x,-y],[x,y],[-x,y]];
  }
  function slab(m,points,z,d) {
    solid(m,[z-d/2,z+d/2].map(k=>points.map(([x,y])=>[x,y,k])));
  }
  function box(m,x,y,z,w,h,d,c=0) {
    slab(m,rect(w,h,c).map(([a,b])=>[a+x,b+y]),z,d);
  }
  function ring(r,z,n) {
    return Array.from({length:n},(_,i)=>[r*Math.cos(i*tau/n),r*Math.sin(i*tau/n),z]);
  }
  function disc(m,x,y,z,r,d,n=12) {
    at(x,y,z,0,0,0,()=>solid(m,[ring(r,-d/2,n),ring(r,d/2,n)]));
  }
  function rod(m,p1,p2,r,n=6) {
    const a=vec(...p1), delta=vec(...p2).sub(a);
    const len=delta.length(), rot=new T.Quaternion().setFromUnitVectors(vec(0,0,1),delta.normalize());
    pose(...a.toArray(),rot,()=>solid(m,[ring(r,0,n),ring(r,len,n)]));
  }
  function pipe(m,pts,r,n=6) {
    for (let i=1;i<pts.length;i++) rod(m,pts[i-1],pts[i],r,n);
  }
  function loop(m,x,y,z,w,h,r=.018) {
    const a=x-w/2, b=x+w/2;
    pipe(m,[[a,y,z],[a,y,z+h],[b,y,z+h],[b,y,z]],r);
  }
  function deck(y,w,b,f,c) {
    return [[w-c,y,f],[w,y,f-c],[w,y,b+c],[w-c,y,b],
      [-w+c,y,b],[-w,y,b+c],[-w,y,f-c],[-w+c,y,f]];
  }
  const signs=[-1,1];
  const axles=[-2.37,-.83,.83,2.37];

  part('Displacement hull and wheel wells',()=>{
    solid(iron,[deck(.42,.71,-3.17,2.95,.26),deck(.64,.98,-3.41,3.22,.32),
      deck(1.26,1.002,-3.43,3.70,.31),deck(1.385,1.39,-3.44,3.74,.32)]);
    solid(shadow,[deck(1.345,1.25,-3.43,3.72,.31),deck(1.395,1.545,-3.47,3.79,.40),
      deck(1.466,1.545,-3.47,3.79,.40)]);
    solid(sand,[deck(1.46,1.506,-3.44,3.74,.39),deck(1.80,1.428,-3.39,2.72,.29),
      deck(2.253,1.156,-3.24,2.13,.239)]);
    solid(pale,[deck(2.24,1.178,-3.25,2.16,.245),deck(2.294,1.117,-3.19,2.09,.214)]);
    for(const z of axles) {
      rod(iron,[-1.3,.66,z],[1.3,.66,z],.166,10);
      for(const s of signs) {
        rod(bronze,[s*.73,.49,z+.38],[s*1.15,.65,z],.074);
        rod(dark,[s*.88,.89,z-.325],[s*1.11,.62,z],.096);
      }
    }
    for(const s of signs) {
      // The narrow lip below the shoulder and flared individual wheel arches.
      at(s*1.30,0,0,0,s*q,0,()=>{
        box(iron,0,1.38,0,6.39,.055,.595);
        for(const z of axles) {
          for(const k of signs) {
            at(z+k*.615,1.20,0,0,0,-k*.758,()=>{
              box(bronze,0,.012,.018,.518,.096,.521);
              box(shadow,0,.028,.297,.515,.113,.071);
            });
          }
          box(shadow,z,1.401,.299,.933,.108,.07);
        }
        for(const z of [-1.595,0,1.595]) {
          box(dark,z,.971,-.062,.115,.781,.4);
          box(bronze,z,1.226,.201,.113,.313,.22);
        }
        // Short bow deflectors leave the leading tread visible from the front.
        box(iron,-s*3.126,1.218,-.014,.083,.308,.524);
        box(tire,s*3.126,.882,-.014,.083,.98,.524);
        for(const z of [-1.595,0,1.595]) {
          slab(shadow,[[z-.228,1.316],[z,1.079],[z+.228,1.316]],.251,.048);
          disc(bronze,z,1.226,.301,.072,.085,6);
          disc(bright,z,1.226,.348,.033,.023,6);
        }
      });
      at(1.286*s,.495,-3.171,0,PI,0,()=>{
        box(lug,0,0,0,.443,.094,.025);
        for(let j=-2;j<=2;j++) box(lug,.091*j,.171,-.003,.026,.268,.022);
      });
    }
  });

  // A single, directional V cleat wraps the shoulders of each rounded casing.
  const cleats = 20;
  const wheelY = .663*Math.cos(tau/cleats)+.107*Math.sin(tau/cleats);
  for(const s of signs) for(let k=0;k<4;k++) {
    part((s>0?'Starboard':'Port')+' wheel '+(4-k),()=>{
      at(0,0,0,0,s*q,0,()=>{
        const profile = [[.336,-.225],[.53,-.222],[.598,-.178],[.617,-.116],
          [.617,.141],[.586,.214],[.50,.249],[.367,.244],[.323,.198]];
        solid(tire,profile.map(([r,z])=>ring(r,z,cleats)));
        for(let i=0;i<cleats;i++) {
          at(0,0,0,0,0,i*tau/cleats,()=>{
            at(0,.620,0,q,0,0,()=>{
              // Three straight sections keep the V-shaped crown faceted.
              const span=[-.236,-.05,.05,.236], step=[-.044,.033,.033,-.044];
              const band=(j,dx,h)=>[s*step[j]+dx,span[j],h];
              for(let j=0;j<3;j++) {
                const a=band(j,-.063,-.043), b=band(j,.063,-.043);
                const c=band(j+1,.063,-.043),d=band(j+1,-.063,-.043);
                const g=band(j,-.063,.049), h=band(j,.063,.049);
                const e=band(j+1,.063,.049),f=band(j+1,-.063,.049);
                face(lug,d,c,b,a);
                face(lug,g,f,d,a); face(lug,b,c,e,h);
                if(j===0)face(lug,a,b,h,g);
                if(j===2)face(lug,d,f,e,c);
              }
            });
          });
        }
        bridge(lug,ring(.435,.257,cleats),ring(.408,.244,cleats));
        bridge(tire,ring(.458,.243,cleats),ring(.435,.257,cleats));
        solid(bronze,[[.373,.194],[.373,.247],[.347,.266],[.31,.264]].map(([r,z])=>ring(r,z,16)));
        solid(pale,[[.341,.259],[.341,.281],[.301,.274],[.245,.239]].map(([r,z])=>ring(r,z,16)));
        disc(iron,0,0,.264,.235,.028);
        disc(sand,0,0,.292,.157,.054,10);
        disc(shadow,0,0,.325,.097,.019,8);
        for(let n=0;n<8;n++) {
          const a=n*tau/8;
          disc(bright,.194*Math.cos(a),.194*Math.sin(a),.287,.028,.025,5);
          if(n%2===k%2) {
            at(.273*Math.cos(a),.273*Math.sin(a),.266,0,0,a,()=>box(bronze,0,0,0,.032,.072,.01));
          }
        }
      });
    },s*1.287,wheelY,axles[k]);
  }

  // Reflective slit ports, deeply set in chamfered surrounds.
  function windowPort(x,y,z,w,h) {
    const c=Math.min(.064,h*.24);
    box(iron,x,y,z,w,h,.07,c);
    box(dark,x,y,z+.031,w-.043,h-.045,.026,c*.76);
    box(glass,x,y,z+.047,w-.091,h-.079,.016,c*.56);
    const a=x-w/2+.055, b=x+w/2-.055, t=y+h/2-.049;
    slab(sky,[[a,t-h*.16],[b-h*.3,t-h*.16],[b,t-.011],[b-.011,t],[a+.025,t]],z+.056,.005);
    box(bronze,x,y+h/2,z+.039,w+.027,.034,.104);
    box(pale,x,y+h/2+.019,z+.059,w+.044,.022,.102);
  }
  function rivet(x,y,z,r=.022,m=bright) {
    disc(m,x,y,z,r,.023,6);
  }
  function scuff(x,y,z,w,a) {
    // Slivers of exposed primer and a bright edge on the most used surfaces.
    at(x,y,z,0,0,a,()=>{
      face(bronze,[-w/2,0,0],[w*.12,-.014,0],[w/2,.008,0],[-w*.14,.015,0]);
      face(lip,[-w/2,0,.001],[w*.12,-.022,.001],[w*.12,-.014,.001]);
    });
  }
  for (const s of signs) {
    part(s>0?'Starboard applique armor':'Port applique armor',()=>{
      at(1.47*s,1.628,0,-.226,s*q,0,()=>{
        for (let i=0;i<5;i++) {
          const x=-s*(-2.51+i*1.095);
          box(bronze,x,0,.019,1.084,.40,.068,.037);
          box(i===1||i===4?pale:sand,x,0,.065,1.064,.387,.055,.042);
          box(lip,x,.18,.093,1.001,.013,.014);
          for (const k of signs) for(const j of signs) rivet(x+k*.453,j*.125,.099,.024,bronze);
          if(i===2) {
            // The two bars become a bold angular field marking.
            for (const k of signs) at(x+k*.116,0,.094,0,0,-k*.56,
              ()=>box(white,0,0,0,.080,.302,.007));
          } else if(i===0) {
            for (let j=-1;j<=1;j++) box(iron,x+.115*j,.026,.1,.057,.111,.025);
            box(bronze,x,-.061,.115,.401,.072,.051,.015);
          } else if(i===3) {
            for (const k of signs) box(pale,x+k*.288,.021,.126,.079,.224,.077);
            loop(iron,x,.051,.115,.565,.091,.021);
          } else {
            box(shadow,x,-.062,.096,.626,.021,.008);
          }
        }
        const prow=[[2.418,-.187],[3.258,-.187],[3.258,-.115],[2.478,.177],[2.418,.177]]
          .map(([z,y])=>[-s*z,y]);
        slab(pale,s>0 ? prow.reverse() : prow,.054,.072);
        box(amber,-s*2.60,-.062,.097,.139,.061,.034);
        scuff(-s*1.604,-.135,.095,.211,-.056*s);
        scuff(-s*1.797,-.134,.095,.08,.081*s);
        scuff(s*.676,.043,.095,.111,.34*s);
        scuff(s*2.264,-.126,.095,.164,-.21*s);
      });
      at(s*1.627,1.119,0,0,s*q,0,()=>{
        for(const k of signs) {
          box(iron,.101*k,-.226,-.046,.044,.526,.069);
          rod(bronze,[.101*k,.053,-.077],[.101*k,.053,.038],.033);
        }
        for(const y of [-.202,-.469]) {
          box(iron,0,y,-.031,.267,.048,.138);
          box(bright,0,y+.016,.038,.204,.022,.012);
        }
      });
      at(1.294*s,2.025,0,-.541,s*q,0,()=>{
        for(let i=0;i<5;i++) {
          const x=-s*(-2.465+1.0*i);
          box(i===0||i===3?shadow:sand,x,0,.012,.984,.475,.049,.062);
          if(i===2) {
            box(iron,x,.017,.047,.815,.287,.052,.048);
            for(let j=-3;j<=3;j++)at(x+.102*j,.023,.082,0,.29,0,
              ()=>box(bronze,0,0,0,.058,.261,.046));
          } else if(i===4) {
            windowPort(x,.019,.051,.924,.373);
          } else {
            box(pale,x,-.018,.058,.953,.395,.073,.032);
            windowPort(x,.032,.115,.592,.199);
            for(const k of signs) box(bronze,x+k*.298,-.194,.121,.121,.071,.076);
          }
        }
      });
    });
  }
  part('Pilot cabin and divided armored windscreen',()=>{
    at(0,2.0265,2.425,-Math.atan2(.59,.453),0,0,()=>{
      box(shadow,0,.002,.018,1.907,.691,.063,.061);
      for(const s of signs) {
        const x=s*.464;
        windowPort(x,.012,.075,.88,.549);
        slab(sky,[[x-.345,-.144],[x-.26,-.144],[x+.059,.176],[x-.030,.176]],.134,.006);
        pipe(iron,[[x+s*.214,-.278,.167],[x-s*.11,-.02,.161]],.012,5);
        rod(dark,[x-s*.292,-.021,.158],[x+s*.055,-.021,.158],.019,5);
        disc(iron,x+s*.214,-.275,.147,.039,.071,6);
        for(const k of signs)box(iron,x+k*.248,.33,.135,.124,.065,.11);
      }
      box(pale,0,0,.141,.082,.606,.079);
      box(pale,0,-.326,.096,1.826,.056,.111);
    });
    for(const s of signs) {
      box(bronze,s*1.39,1.85,2.245,.146,.119,.227,.036);
      pipe(iron,[[s*1.4,1.854,2.24],[s*1.76,1.995,2.24],[s*1.76,2.179,2.22]],.029);
      at(s*1.76,2.254,2.225,-.037,.11*s,.058*s,()=>{
        box(iron,0,0,0,.221,.339,.098,.035);
        box(sand,0,.012,.049,.192,.288,.046,.036);
        box(sky,0,0,-.053,.178,.297,.019,.033);
        box(bronze,0,-.085,.078,.126,.037,.025);
      });
    }
  });

  part('Raised bow and flotation shield',()=>{
    solid(sand,[deck(.66,.86,3.08,3.24,.054),deck(1.035,1.157,3.13,3.562,.156),
      deck(1.33,1.452,3.254,3.78,.258),deck(1.413,1.451,3.275,3.795,.3)]);
    at(0,1.03,3.539,.656,0,0,()=>{
      box(shadow,0,0,.028,1.787,.84,.078,.095);
      box(sand,0,0,.073,1.701,.776,.067,.089);
      for(const s of signs) {
        box(bronze,s*.739,.013,.129,.113,.728,.068);
        box(lip,s*.739,.06,.159,.066,.548,.026);
        box(iron,s*.568,.195,.128,.196,.195,.108,.025);
        loop(red,s*.568,.174,.164,.142,.145,.037);
        for(const k of signs)rivet(s*.739,k*.287,.184,.029);
      }
      box(bronze,0,-.273,.107,.932,.065,.042);
    });
    at(0,1.63,3.23,-Math.atan(3),0,0,()=>{
      box(bronze,0,0,.036,1.478,1.02,.081,.083);
      box(pale,0,.002,.089,1.408,.97,.063,.062);
      box(sand,0,-.014,.125,1.152,.696,.045,.078);
      box(shadow,0,-.438,.133,1.331,.067,.059);
      for(const s of signs) {
        box(shadow,.476*s,0,.156,.047,.589,.061);
        box(iron,.39*s,.463,.145,.255,.106,.1);
        rod(bright,[s*.245,.469,.197],[s*.534,.469,.197],.031,8);
        for(const k of signs)rivet(.646*s,.332*k,.135,.028,bronze);
        box(bronze,s*.994,.289,.02,.384,.309,.071,.042);
        loop(iron,s*.994,.273,.065,.243,.096,.024);
      }
      box(white,0,-.173,.149,.444,.065,.008);
      box(white,0,-.077,.149,.262,.044,.008);
      scuff(.294,-.294,.149,.134,-.25);
      scuff(-.552,.186,.149,.040,.308);
      scuff(-.247,.012,.149,.084,.58);
      scuff(-.378,-.44,.165,.195,.033);
    });
    for (const s of signs) {
      at(s*1.063,1.553,3.54,-.117,.18*s,0,()=>{
        box(shadow,0,0,-.079,.571,.318,.396,.065);
        box(iron,0,.013,.112,.529,.269,.073,.046);
        box(dark,0,.013,.152,.472,.218,.039,.031);
        disc(bright,-s*.09,.013,.185,.098,.046,10);
        disc(lamp,-s*.09,.013,.211,.076,.025,10);
        box(amber,s*.127,.011,.18,.127,.126,.042,.023);
        box(pale,0,.172,.048,.586,.063,.418,.015);
        for(const k of [-.195,.027,.205]) rod(bronze,[s*k,-.13,.232],[s*k,.16,.232],.016);
        box(bronze,0,-.117,.132,.498,.036,.212);
      });
    }
  });

  part('Rear ramp, safety rails and water jets',()=>{
    at(0,0,-3.483,0,PI,0,()=>{
      box(shadow,0,1.47,-.165,1.639,1.536,.462,.146);
      box(iron,0,1.463,.061,1.512,1.498,.067,.13);
      box(sand,0,1.47,.092,1.442,1.389,.069,.115);
      box(bronze,0,1.445,.133,1.036,1.254,.042,.092);
      box(pale,0,1.445,.156,.971,1.196,.036,.086);
      box(sand,0,1.275,.174,.786,.533,.031,.067);
      scuff(.185,1.183,.192,.171,-.46);
      scuff(.153,1.145,.192,.074,-.18);
      windowPort(0,1.788,.203,.675,.254);
      box(iron,-.39,1.48,.211,.112,.172,.066,.019);
      box(bright,-.297,1.506,.259,.237,.049,.058);
      for(const j of [1.147,1.726]) {
        box(bronze,.472,j,.184,.26,.117,.067);
        rod(iron,[.504,j-.09,.243],[.504,j+.09,.243],.035);
      }
      for (const s of signs) {
        box(shadow,s*.52,.789,.142,.246,.154,.169,.023);
        rod(iron,[s*.323,.765,.219],[s*.717,.765,.219],.071,8);
        for(const v of [.44,.616]) box(sand,s*v,.802,.231,.059,.128,.122);
        box(bronze,s*.532,.602,.136,.102,.168,.392);
        box(bronze,s*1.055,1.57,-.151,.485,1.155,.44,.095);
        box(pale,s*1.055,1.744,.055,.436,.787,.129,.068);
        box(iron,s*1.068,1.693,.123,.371,.257,.074,.046);
        box(red,s*1.068,1.741,.169,.278,.094,.057,.022);
        box(amber,s*1.141,1.634,.169,.111,.064,.046,.016);
        box(white,s*.997,1.634,.169,.104,.064,.045,.013);
        loop(iron,s*1.043,1.973,.101,.267,.136,.022);
        for(const k of signs)rivet(s*.638,1.488+.465*k,.136,.032,bright);
        // Recessed water jet with angled guide vanes.
        at(1.082*s,1.041,.018,0,0,0,()=>{
          solid(shadow,[ring(.266,-.374,12),ring(.342,-.138,12),ring(.342,.128,12)]);
          disc(iron,0,0,.142,.315,.069,12);
          disc(dark,0,0,.187,.268,.034,12);
          for (let j=-2;j<=2;j++) {
            const x=j*.096;
            at(x,0,.216,0,-.469*s,0,()=>box(iron,0,0,0,.042,2*Math.sqrt(.256**2-x*x),.072));
          }
          for(const k of signs)rivet(k*.291,0,.184,.025);
        });
      }
      box(iron,0,.561,.255,1.258,.091,.355,.021);
      for (let j=-5;j<=5;j++) box(bright,j*.104,.609,.27,.043,.015,.274);
      box(shadow,0,2.167,.123,.774,.072,.198);
      box(red,0,2.155,.23,.369,.044,.026);
    });
  });

  const hatchZ=.332;
  part('Command cupola and open coaming',()=>{
    at(0,2.294,hatchZ,-q,0,0,()=>{
      solid(bronze,[ring(.829,-.022,12),ring(.848,.074,12),ring(.826,.121,12)]);
      solid(sand,[ring(.824,.117,12),ring(.766,.19,12),ring(.729,.339,12),ring(.673,.385,12)]);
      disc(dark,0,0,.391,.578,.027,20);
      for(let i=0;i<12;i++) {
        const a=(i+.5)*tau/12;
        at(0,0,0,0,0,a,()=>{
          if(i!==2 && i!==3) {
            box(iron,0,.719,.242,.351,.086,.151,.031);
            box(glass,0,.756,.245,.292,.054,.094,.022);
            box(sky,0,.78,.271,.263,.022,.024);
            box(pale,0,.723,.331,.363,.137,.059,.027);
          }
          rivet(0,.766,.141,.028,bright);
        });
      }
      bridge(shadow,ring(.668,.382,20),ring(.633,.454,20));
      bridge(pale,ring(.633,.454,20),ring(.574,.457,20));
      bridge(iron,ring(.574,.457,20),ring(.54,.481,20));
      bridge(iron,ring(.54,.481,20),ring(.477,.479,20));
      bridge(bronze,ring(.477,.479,20),ring(.462,.404,20));
      disc(iron,0,-.192,.41,.129,.012);
      for(const s of signs) {
        box(bronze,s*.293,.542,.488,.127,.197,.174,.018);
        rivet(s*.293,.548,.589,.031);
        loop(bright,.344*s,-.013,.403,.09,.048,.019);
      }
      rod(iron,[-.442,.579,.536],[.442,.579,.536],.049,8);
    });
  });

  part('Cupola lid hinge',()=>{
    at(0,0,.579,-q,0,0,()=>{
      solid(iron,[ring(.52,-.051,20),ring(.544,-.031,20),ring(.544,-.01,20)]);
      solid(pale,[ring(.559,-.009,20),ring(.559,.044,20),ring(.492,.109,20)]);
      disc(sand,0,0,.115,.404,.031,16);
      for(let i=0;i<16;i++) {
        const a=i*tau/16;
        if(i%4!==0) {
          const arc=(r,t)=>[r*Math.cos(t),r*Math.sin(t),.132];
          face(i>8 && i<12?amber:white,arc(.357,a),arc(.357,a+tau/16),
            arc(.294,a+tau/16),arc(.294,a));
        }
      }
      disc(bronze,0,0,.146,.164,.049,10);
      disc(iron,0,0,.183,.098,.061,8);
      box(bright,0,0,.215,.336,.065,.048,.017);
      loop(iron,0,-.416,.109,.234,.085,.024);
      for (const s of signs) {
        box(bronze,s*.164,.517,.04,.123,.223,.086);
        rod(sand,[s*.076,.579,0],[s*.229,.579,0],.075,8);
      }
      disc(shadow,0,0,-.061,.433,.044,16);
      disc(pale,0,0,-.084,.367,.024,16);
      disc(iron,0,0,-.133,.087,.079,8);
      for (let j=0;j<3;j++) {
        at(0,0,0,0,0,j*tau/3,()=>box(bronze,0,.191,-.118,.054,.336,.045));
      }
      box(red,.034,0,-.171,.428,.059,.049,.015);
      loop(bright,0,.263,-.096,.226,-.101);
    });
  },0,2.83,hatchZ-.579);

  part('Deck access panels and engine vents',()=>{
    at(0,2.296,0,-q,0,0,()=>{
      // Two forward maintenance covers with shallow flush handles.
      for(const s of signs) {
        const x=.465*s;
        box(bronze,x,-1.569,.008,.864,.657,.038,.063);
        box(sand,x,-1.569,.037,.813,.608,.055,.071);
        box(shadow,x,-1.736,.064,.32,.106,.027,.015);
        loop(iron,x,-1.736,.076,.235,.054,.014);
        for(const k of signs) {
          box(bronze,x+k*.228,-1.282,.074,.104,.154,.056);
          rivet(x+k*.322,-1.77,.066,.021,bright);
        }
        box(iron,.888*s,-1.967,.054,.308,.144,.12,.016);
        box(amber,.888*s,-1.991,.119,.224,.104,.043,.022);
      }
      box(shadow,0,1.339,.018,1.849,1.329,.076,.1);
      box(pale,0,1.339,.061,1.782,1.292,.057,.095);
      for(const s of signs) {
        const x=s*.419;
        box(dark,x,1.339,.09,.713,1.102,.043,.039);
        for(let i=0;i<10;i++) {
          at(x,.856+.106*i,.131,-.418,0,0,()=>{
            box(iron,0,0,0,.626,.085,.043);
            box(bright,0,-.033,.023,.612,.014,.01);
          });
        }
        for(const k of signs) {
          box(sand,x+k*.305,1.339,.173,.034,1.105,.051);
          rivet(x+k*.321,.744,.097,.025,bronze);
          rivet(x+k*.321,1.929,.097,.025,bronze);
        }
        at(1.006*s,1.142,0,0,0,q,()=>{
          loop(iron,0,0,0,1.582,.196,.023);
          for(const k of signs) box(bronze,k*.788,0,.054,.119,.149,.114,.013);
          rod(iron,[0,0,0],[0,0,.197],.026);
        });
      }
      box(bronze,0,.23,.038,1.659,.241,.091,.063);
      for(const s of signs) {
        box(sand,.579*s,.249,.104,.521,.234,.116,.036);
        box(iron,.596*s,.249,.168,.242,.063,.031);
      }
      disc(bronze,-.933,.046,.071,.134,.154,8);
      disc(iron,-.933,.046,.175,.076,.083,8);
      for(let k=0;k<4;k++)disc(k%2?iron:bright,-.933,.046,.242+.035*k,.043,.04,8);
      rod(iron,[-.933,.046,.35],[-.955,.146,.984],.014,6);
      rod(iron,[-.955,.146,.981],[-.979,.253,1.421],.011,6);
      rod(amber,[-.979,.253,1.419],[-.982,.265,1.509],.017,6);
      // A guarded searchlight on the clear deck shoulder.
      box(bronze,.939,-.537,.041,.27,.321,.105,.051);
      disc(iron,.939,-.537,.129,.085,.142,8);
      at(.939,-.537,.271,q,0,.09,()=>{
        disc(iron,0,0,-.047,.143,.207,10);
        disc(pale,0,0,.049,.155,.102,10);
        disc(dark,0,0,.107,.133,.046,10);
        disc(lamp,0,0,.133,.101,.028,10);
        for(const k of signs) box(iron,k*.134,-.072,-.028,.045,.246,.078);
      });
    });
  });

  part('Aft luggage rack and expedition gear',()=>{
    at(0,2.296,-2.591,-q,0,0,()=>{
      box(bronze,0,0,.037,2.01,.902,.091,.099);
      box(iron,0,0,.078,1.959,.853,.041,.076);
      for (const s of signs) {
        for (const j of [-.977,0,.977]) rod(iron,[j,.396*s,.078],[j,.396*s,.362],.024);
        rod(iron,[-.997,.396*s,.341],[.997,.396*s,.341],.023);
        rod(iron,[.977*s,-.396,.341],[.977*s,.396,.341],.024);
      }
      box(strap,-.455,0,.268,.838,.651,.361,.054);
      box(canvas,-.455,0,.456,.842,.662,.105,.059);
      for (const s of signs) {
        box(strap,-.455+s*.283,0,.419,.055,.67,.196);
        box(bronze,-.455+s*.283,-.331,.37,.123,.055,.142,.016);
        box(bright,-.455+s*.283,-.357,.388,.065,.029,.075);
      }
      box(strap,-.455,0,.512,.282,.161,.018,.03);
      loop(iron,-.455,0,.517,.229,.058);
      // Paired tightly strapped canvas rolls with folded rims.
      at(.451,0,.256,0,q,0,()=>{
        for(const y of [-.167,.169]) {
          disc(canvas,0,y,0,.172,.89,10);
          disc(strap,0,y,.447,.145,.026,10);
          disc(canvas,0,y,.466,.115,.033,10);
          disc(strap,0,y,.488,.047,.013,8);
          for(const k of signs) disc(strap,0,y,.279*k,.182,.067,10);
        }
      });
    });
  });

  return root;
}

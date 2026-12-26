import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.72,.355,1];

export function setState(root, active) {
  root.getObjectByName('Searchlight turntable').rotation.y = active ? 1.3 : .22;
  root.getObjectByName('Searchlight barrel').rotation.x = active ? .42 : .09;
  const lens = root.getObjectByName('Fresnel lens').material;
  lens.color.setHex(active ? 0xfff4cd : 0x4d97ad);
  lens.emissive.setHex(active ? 0xffd67e : 0x174156);
  lens.emissiveIntensity = active ? 2.4 : .27;
  const rings = root.getObjectByName('Lens fluting').material;
  rings.color.setHex(active ? 0xffcc74 : 0x83c1c4);
  rings.emissive.setHex(active ? 0xffae42 : 0x28515e);
  rings.emissiveIntensity = active ? .9 : .2;
}

export function createProp() {
  const root = new T.Group();
  root.name = 'Highland steel observation tower';
  const pi = Math.PI, half = pi/2, signs = [-1,1];
  const v = (...p) => new T.Vector3(...p);
  const up = v(0,1,0);
  function finish(name,color,metalness=.35,roughness=.56) {
    return new T.MeshStandardMaterial({name,color,metalness,roughness});
  }
  const frame = finish('Graphite steel',0x344348,.49);
  const deep = finish('Brunished steel',0x202e33,.43);
  const zinc = finish('Dull galvanizing',0x75868a,.59,.46);
  const rim = finish('Edge wear',0xb8c0b8,.72,.36);
  const alloy = finish('Blue slate enamel',0x516469);
  const foot = finish('Precast aggregate',0x978e79,.03,.93);
  const concrete = finish('Chalky concrete',0xc2b7a0,.03,.9);
  const olive = finish('Field olive',0x687359);
  const sage = finish('Sun bleached paint',0x89906b);
  const pine = finish('Deep green undercoat',0x414f40);
  const gold = finish('Safety ochre',0xe9a842,.24);
  const cream = finish('Ivory marking',0xf3e5bc,.1);
  const rust = finish('Red oxide',0xb44827,.23);
  const canvas = finish('Oilskin',0xa58e66,.03,.94);
  const cable = finish('Black cable',0x1c2323,.05,.86);
  const lens = finish('Fresnel lens',0x4d97ad,.25,.17);
  const flutes = finish('Lens fluting',0x83c1c4,.45,.26);
  const beacon = finish('Marker lamp',0xdf4b2d,.13,.25);
  beacon.emissive.setHex(0xeb4714);
  beacon.emissiveIntensity=.42;

  // Keep groups for major assemblies, batch the static parts in their local space.
  let part = root;
  function group(name,x=0,y=0,z=0,parent=root) {
    const g = new T.Group();
    g.name = name;
    g.position.set(x,y,z);
    parent.add(g);
    return g;
  }
  function section(name,build,x=0,y=0,z=0,yaw=0,parent=root) {
    const old = part;
    const g = part = group(name,x,y,z,parent);
    g.rotation.y=yaw;
    build();
    part=old;
    const buckets=new Map();
    for (const mesh of g.children) {
      mesh.updateMatrix();
      const geom=mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry;
      geom.applyMatrix4(mesh.matrix);
      if(!buckets.has(mesh.material)) buckets.set(mesh.material,[]);
      buckets.get(mesh.material).push(geom);
    }
    g.clear();
    for(const [material, geometries] of buckets){
      const geometry=mergeGeometries(geometries);
      const mesh=new T.Mesh(geometry,material);
      mesh.name=material===lens||material===flutes ? material.name : name+' · '+material.name;
      g.add(mesh);
    }
  }
  function add(geometry,material,x,y,z,rx=0,ry=0,rz=0){
    const m=new T.Mesh(geometry,material);
    m.position.set(x,y,z);
    m.rotation.set(rx,ry,rz);
    part.add(m);
    return m;
  }
  const box=(m,w,h,d,...args)=>add(new T.BoxGeometry(w,h,d),m,...args);
  function wheel(m,r,h,x,y,z,rx=0,rz=0,n=12,rTop=r) {
    return add(new T.CylinderGeometry(rTop,r,h,n),m,x,y,z,rx,0,rz);
  }
  function ring(m,r,t,x,y,z,n=20){
    return add(new T.TorusGeometry(r,t,5,n),m,x,y,z);
  }
  function rod(m,w,a,b,d=0,n=8){
    const p=v(...a),q=v(...b),len=p.distanceTo(q);
    const mid=p.clone().lerp(q,.5);
    const seg=d ? box(m,w,len,d,...mid) : wheel(m,w,len,...mid,0,0,n);
    seg.quaternion.setFromUnitVectors(up,q.sub(p).normalize());
    return seg;
  }
  // Extruded cut corners, also used for the folded gable and gusset plates.
  function plate(m,contour,depth,x,y,z,rx=0,ry=0,rz=0){
    const shape = new T.Shape(contour.map(([a,b])=>new T.Vector2(a,b)));
    const g=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false});
    g.translate(0,0,-depth/2);
    return add(g,m,x,y,z,rx,ry,rz);
  }
  function chamfer(m,w,h,d,c,x,y,z){
    const a=w*.5,b=d*.5;
    return plate(m,[[-a+c,-b],[a-c,-b],[a,-b+c],[a,b-c],[a-c,b],[-a+c,b],[-a,b-c],[-a,-b+c]],h,x,y,z,-half);
  }

  const lo=.36, hi=5.08, level=5.30;
  const L = y => 2.07-.32*(y-lo)/(hi-lo);
  const D = y => 2.02-.34*(y-lo)/(hi-lo);
  section('Four anchors and splayed columns',()=>{
    for (const sx of signs) for(const sz of signs){
      const loc=y=>[sx*L(y),y,sz*D(y)];
      const x=sx*L(lo),z=sz*D(lo);
      chamfer(foot,.71,.092,.71,.09,x,.046,z);
      chamfer(concrete,.65,.216,.65,.09,x,.195,z);
      chamfer(foot,.54,.027,.54,.07,x,.31,z);
      chamfer(deep,.5,.066,.5,.057,x,.354,z);
      for(const ax of signs)for(const az of signs)
        wheel(zinc,.038,.057,x+.18*ax,.411,z+.18*az,0,0,6);
      rod(frame,.233,loc(.38),loc(hi+.014),.233);
      rod(alloy,.128,[x,.46,z+sz*.101],[sx*L(5),5,sz*(D(5)+.101)],.052);
      rod(alloy,.052,[x+sx*.101,.46,z],[sx*(L(5)+.101),5,sz*D(5)],.128);
      for(const y of [.56,2.56,4.9]){
        chamfer(deep,.319,.336,.319,.03,...loc(y));
        chamfer(alloy,.34,.07,.34,.035,...loc(y+.136));
        chamfer(zinc,.331,.038,.331,.036,...loc(y-.134));
        for(const offset of [-.056,.048]){
          wheel(rim,.029,.021,sx*L(y),y+offset,sz*(D(y)+.162),half,0,6);
          wheel(rim,.029,.021,sx*(L(y)+.162),y+offset,sz*D(y),0,half,6);
        }
      }
      for(const [y,h,m] of [[.845,.157,gold],[.996,.061,cream],[1.112,.05,gold]]){
        chamfer(m,.269,h,.269,.022,...loc(y));
      }
    }
  });
  // Bracing sits outside the clear width of the stair flights.
  section('Truss belts and X stays',()=>{
    for(const y of [2.55,4.96]){
      for(const s of signs){
        box(frame,2*L(y),.169,.143,0,y,D(y)*s);
        box(alloy,2*L(y),.043,.177,0,y+.08,D(y)*s);
        box(deep,2*L(y),.039,.18,0,y-.08,D(y)*s);
        box(frame,.143,.169,2*D(y),L(y)*s,y,0);
        box(alloy,.177,.043,2*D(y),L(y)*s,y+.08,0);
        box(deep,.18,.039,2*D(y),L(y)*s,y-.08,0);
      }
    }
    for(const s of signs){
      // The back stays and the two side trusses cross on paired fishplates.
      for(const [a,b] of [[.57,2.55],[2.55,4.93]]){
        rod(alloy,.118,[s*L(a),a,-D(a)+s*.035],[-s*L(b),b,-D(b)+s*.035],.065);
        rod(zinc,.065,[-L(a)+s*.035,a,s*D(a)],[-L(b)+s*.035,b,-s*D(b)],.113);
      }
      rod(zinc,.072,[L(.62)+s*.04,.62,D(.62)*s],[L(4.91)+s*.04,4.91,-D(4.91)*s],.124);
      rod(alloy,.124,[s*L(2.54),2.54,D(2.54)+s*.04],[-s*L(4.94),4.94,D(4.94)+s*.04],.072);
      rod(alloy,.137,[s*L(1.61),1.61,D(1.61)],[s*.96,2.5,D(2.5)],.107);
      // Corner knees carry the projecting gallery.
      rod(frame,.124,[s*L(4.3),4.3,D(4.3)],[s*2.22,5.12,1.78],.145);
      rod(frame,.124,[s*L(4.3),4.3,-D(4.3)],[s*2.22,5.12,-1.78],.145);
    }
    for(const [y,s] of [[1.64,-1],[3.8,-1],[3.8,1]]){
      box(frame,.309,.241,.062,0,y,s*(D(y)+.081));
      for(const x of [-.087,.087])wheel(rim,.039,.036,x,y,s*(D(y)+.122),half,0,6);
    }
    for(const [y,s] of [[1.64,-1],[3.8,-1],[2.946,1]]){
      box(frame,.062,.241,.309,s*(L(y)+.086),y,0);
      for(const z of [-.087,.087])wheel(rim,.039,.036,s*(L(y)+.124),y,z,0,half,6);
    }
  });

  section('Switchback stairs and landing',()=>{
    box(deep,2.76,.127,.915,0,2.564,-1.362);
    for(let k=0;k<7;k++)box(zinc,2.7,.043,.121,0,2.628,-.968-.13*k);
    for(const s of signs){
      box(frame,.106,.179,.922,s*1.29,2.521,-1.36);
      rod(frame,.11,[s*L(1.65),1.65,-D(1.65)],[s*1.248,2.51,-1.49],.127);
      box(alloy,.154,.158,.25,s*1.285,2.445,-1.49);
      for(const z of [-1.73,-.94])wheel(alloy,.036,1.02,s*1.254,3.141,z);
      for(const h of [.483,.959])rod(alloy,.034,[s*1.254,2.65+h,-1.73],[s*1.254,2.65+h,-.94]);
    }
    for(const h of [.2,.483,.959])rod(alloy,.034,[-1.254,2.65+h,-1.73],[1.254,2.65+h,-1.73]);
    for (const first of [true,false]){
      const cx=first?.68:-.68, base=first?0:2.65;
      const z0=first?1.68:-.906, z1=first?-.906:1.27;
      const dz=(z1-z0)/13, dy=2.65/14;
      for(const side of signs){
        const x=cx+side*.526;
        rod(deep,.093,[x,base+.069,z0],[x,base+2.528,z1],.18);
        for(const t of [0,.5,1]){
          const y=base+.155+13*dy*t,z=z0+(z1-z0)*t;
          wheel(frame,.037,1.032,x,y+.444,z);
          wheel(zinc,.05,.098,x,y+.025,z);
        }
        for(const h of [.51,1.103])
          rod(h>.8?gold:alloy,.035,[x,base+h,z0],[x,base+h+13*dy,z1]);
      }
      for(let i=0;i<13;i++){
        const y=base+(i+1)*dy,z=z0+dz*(i+.5);
        box(i%2===0?zinc:alloy,1.065,.064,Math.abs(dz)+.018,cx,y-.032,z);
        box(i%4===0?gold:rim,1.011,.045,.038,cx,y-.021,z-dz*.49);
      }
    }
    for(const s of signs)box(deep,.227,.052,.238,.68+s*.526,.026,1.68);
  });

  section('Gallery deck and hatch',()=>{
    // Clear the entire second flight with a real opening in the deck.
    const floor = new T.Shape([[-1.9,-2.25],[1.9,-2.25],[2.34,-1.81],[2.34,1.81],
      [1.9,2.25],[-1.9,2.25],[-2.34,1.81],[-2.34,-1.81]].map(p=>new T.Vector2(...p)));
    floor.holes.push(new T.Path([[-1.319,-1.29],[-1.319,1.02],[-.04,1.02],[-.04,-1.29]].map(p=>new T.Vector2(...p))));
    add(new T.ExtrudeGeometry(floor,{depth:.147,bevelEnabled:false}),zinc,0,5.153,0,-half);
    for(const x of [-1.44,.067,1.45]) box(deep,.139,.166,4.38,x,5.093,0);
    for(const z of [-1.413,1.43])box(deep,4.56,.17,.135,0,5.074,z);
    // Handrail on the stairwell return.
    for(const x of [-1.37,.016]){
      box(gold,.065,.062,2.391,x,5.323,.143);
      wheel(frame,.036,1.01,x,5.803,-1.096);
      rod(zinc,.034,[x,6.29,-1.096],[x,6.355,1.27]);
      wheel(frame,.036,1.055,x,5.824,1.27);
    }
    for(const h of [5.808,6.29])rod(zinc,.033,[-1.37,h,-1.096],[.016,h,-1.096]);
    for(const x of [.862,1.777])box(alloy,.04,.012,4.212,x,5.301,0);
    for(const z of [-1.32,1.928])box(alloy,4.313,.009,.04,0,5.301,z);
  });

  const rails = [
    ['Fore',0,2.201,0,3.747],
    ['Starboard',2.291,0,half,3.567],
    ['Aft',0,-2.201,pi,3.747],
    ['Port',-2.291,0,-half,3.567]
  ];
  for(const [name,x,z,yaw,w] of rails){
    const front=name==='Fore';
    section(name+' gallery screen',()=>{
      box(deep,w+.045,.249,.121,0,-.103,0);
      box(alloy,w+.05,.133,.06,0,-.113,.057);
      box(zinc,w+.045,.032,.158,0,-.21,0);
      box(pine,w,.139,.084,0,.072,0);
      box(frame,w,.078,.078,0,.973,0);
      box(zinc,w,.056,.095,0,1.1,0);
      for(let i=0;i<=3;i++){
        const px=w*(i/3-.5);
        box(frame,.088,1.13,.108,px,.564,.002);
        box(zinc,.127,.199,.092,px,.07,.031);
        box(deep,.128,.119,.134,px,1.051,0);
        wheel(rim,.029,.022,px,.108,.083,half,0,6);
      }
      for(let i=-1;i<=1;i++){
        const px=w*i/3, span=w/3-.077;
        const grating=front?i===0:i!==0;
        if(grating){
          for(let k=1;k<8;k++)box(alloy,.021,.824,.022,px+span*(k/8-.5),.542,0);
          for(let k=1;k<6;k++)box(alloy,span,.022,.024,px,.14+.8*k/6,.013);
          box(olive,span,.156,.063,px,.217,.042);
          box(olive,span,.061,.063,px,.92,.042);
        }else{
          box(pine,span,.844,.084,px,.542,.011);
          box(olive,span-.035,.76,.067,px,.545,.046);
          box(sage,span-.058,.038,.043,px,.901,.079);
          box(pine,span-.047,.05,.037,px,.183,.086);
          for(const s of signs){
            const dx=px+s*(span*.5-.091);
            box(sage,.056,.655,.034,dx,.542,.081);
            for(const h of [.268,.816])wheel(rim,.023,.018,dx,h,.103,half,0,6);
          }
          if(front&&i===-1 || name==='Port'){
            // Two abstract identification stripes on the folded shield.
            for(const offset of [-.14,.14])box(cream,.143,.398,.011,px+offset,.544,.084,0,0,-.49);
          }else{
            for(const h of [.38,.532,.684]){
              box(pine,.563,.045,.022,px,h,.088);
              box(sage,.581,.035,.048,px,h+.025,.102,-.18);
            }
          }
        }
        for(const s of signs)wheel(rim,.025,.025,px+s*span*.36,-.117,.096,half,0,6);
      }
      for(const side of signs){
        for(let i=0;i<3;i++)box(i===1?gold:cream,.095,.141,.013,side*(w*.5-.156-.185*i),-.106,.099,0,0,-.49);
      }
    },x,level,z,yaw);
  }
  section('Folded corner shields',()=>{
    for(const sx of signs)for(const sz of signs){
      const x=sx*2.083,z=sz*1.993,yaw=Math.atan2(sx,sz);
      box(frame,.61,.251,.127,x,5.198,z,0,yaw);
      box(pine,.585,1.014,.115,x,5.798,z,0,yaw);
      box(olive,.539,.887,.136,x,5.802,z,0,yaw);
      box(zinc,.619,.073,.116,x,6.395,z,0,yaw);
      box(gold,.57,.112,.047,x+sx*.05,6.081,z+sz*.05,0,yaw);
      const postX=1.784*sx,postZ=1.713*sz;
      box(deep,.17,2.45,.17,postX,6.497,postZ);
      box(olive,.185,1.085,.186,postX,6.938,postZ);
      for(const h of [5.409,6.401,7.522])box(frame,.22,.167,.22,postX,h,postZ);
      rod(frame,.114,[postX,7.005,postZ],[postX,7.6,sz*1.103],.117);
      rod(frame,.117,[postX,7.005,postZ],[sx*1.162,7.6,postZ],.114);
    }
  });
  section('Lookout canopy and gable vents',()=>{
    for(const s of signs){
      box(frame,.16,.174,4.737,s*1.781,7.634,0);
      box(deep,4.842,.175,.154,0,7.634,s*1.711);
      const shape=[[-2.438,7.645],[2.438,7.645],[0,8.078]];
      plate(olive,shape,.123,0,0,s*2.306);
      box(pine,4.937,.156,.178,0,7.656,s*2.317);
      for(let i=0;i<3;i++)box(deep,1.285-i*.245,.039,.033,0,7.784+.076*i,s*2.377);
      for(let i=0;i<3;i++)box(sage,1.332-i*.245,.031,.062,0,7.809+.076*i,s*2.395);
      for(const dx of signs)box(zinc,.294,.148,.061,dx*2.117,7.655,s*2.413);
      // Standing seams with folded edge caps.
      const slope=-s*.175;
      box(olive,2.501,.118,4.882,s*1.228,7.899,0,0,0,slope);
      box(pine,.11,.209,4.931,s*2.459,7.661,0);
      box(sage,.122,.061,4.961,s*2.459,7.749,0);
      for(let i=-5;i<=5;i++)box(i%5===0?sage:pine,2.492,.049,.066,s*1.238,7.974,i*.482,0,0,slope);
      for(const zEnd of signs)box(sage,2.549,.145,.083,s*1.241,7.914,zEnd*2.454,0,0,slope);
      for(const x of [-1.756,1.756])box(gold,.166,.077,.218,x,7.543,2.257*s);
    }
    box(pine,.283,.116,5.004,0,8.168,0);
    box(sage,.183,.057,5.018,0,8.239,0);
  });

  section('Warning beacon and radio whip',()=>{
    const x=-1.922,z=-1.572;
    // Brackets secure the antenna to the corner post and the roof flashing.
    box(alloy,.279,.494,.281,x,7.849,z);
    wheel(deep,.112,.211,x,8.145,z);
    wheel(zinc,.079,.122,x,8.269,z);
    wheel(frame,.039,1.157,x,8.865,z,0,0,8,.017);
    for(const h of [8.59,8.811])wheel(cream,.039,.098,x,h,z);
    wheel(rust,.033,.143,x,9.4,z);
    wheel(cable,.041,.065,x,9.479,z);
    const bx=.014,bz=1.829;
    wheel(frame,.149,.102,bx,8.303,bz);
    wheel(zinc,.125,.06,bx,8.361,bz);
    wheel(beacon,.107,.162,bx,8.469,bz,0,0,12,.086);
    wheel(cream,.082,.023,bx,8.55,bz);
  });

  section('Floodlight cantilever and distribution box',()=>{
    const x=1.306;
    for(const s of signs){
      const dx=x+s*.247;
      box(frame,.088,.725,.122,dx,6.044,2.345);
      rod(frame,.087,[dx,5.724,2.335],[dx,6.291,2.83],.093);
      wheel(rim,.038,.066,dx,5.797,2.415,half,0,6);
    }
    box(deep,.72,.096,.817,x,6.32,2.527);
    box(zinc,.739,.042,.866,x,6.382,2.527);
    wheel(frame,.22,.071,x,6.431,2.621);
    box(frame,.496,.646,.315,2.009,1.578,2.189);
    box(olive,.44,.573,.045,2.009,1.58,2.362);
    box(sage,.545,.067,.394,2.009,1.908,2.218);
    box(deep,.364,.157,.052,2.009,1.717,2.395);
    wheel(rust,.052,.063,1.933,1.718,2.423,half);
    wheel(gold,.041,.033,2.076,1.718,2.427,half);
    for(let i=0;i<3;i++)box(pine,.278,.028,.045,2.003,1.379+.065*i,2.392,-.21);
    for(const i of [0,1]){
      const start=2.146-.111*i;
      rod(cable,.026,[start,1.32,2.266],[start,1.126-i*.115,2.266]);
      rod(cable,.026,[start,1.126-i*.115,2.266],[2.114,1.106-i*.115,2.041]);
    }
    rod(cable,.031,[2.21,1.78,2.142],[1.977,4.98,1.866]);
    for(const y of [2.23,3.35,4.48])box(zinc,.139,.057,.181,L(y)+.15,y,D(y)+.149);
    box(frame,.198,.188,.199,1.934,5.007,1.834);
  });

  const turn = group('Searchlight turntable',1.306,6.459,2.621);
  const barrel = group('Searchlight barrel',0,.557,0,turn);
  section('Cast fork',()=>{
    wheel(zinc,.193,.063,0,.034,0);
    for(const s of signs){
      rod(gold,.109,[s*.108,.051,0],[s*.493,.193,0],.144);
      box(gold,.114,.432,.143,s*.492,.371,0);
      wheel(frame,.114,.138,s*.467,.557,0,0,half);
      wheel(zinc,.081,.043,s*.553,.557,0,0,half,8);
      wheel(deep,.046,.041,s*.584,.557,0,0,half,6);
    }
  },0,0,0,0,turn);
  section('Searchlight housing',()=>{
    wheel(olive,.369,.528,0,0,-.038,half,0,20,.402);
    wheel(pine,.277,.144,0,0,-.368,half,0,20,.368);
    wheel(deep,.243,.052,0,0,-.451,half,0,16);
    for(let i=-2;i<=2;i++)box(zinc,.357-Math.abs(i)*.047,.031,.033,0,i*.074,-.479);
    wheel(sage,.392,.062,0,0,-.222,half,0,20);
    wheel(gold,.41,.095,0,0,.182,half,0,20);
    wheel(deep,.442,.158,0,0,.297,half,0,20);
    wheel(zinc,.45,.068,0,0,.37,half,0,20);
    wheel(deep,.404,.038,0,0,.414,half,0,20);
    wheel(lens,.366,.033,0,0,.439,half,0,24);
    ring(rim,.375,.017,0,0,.454,24);
    for(const r of [.161,.259,.313])ring(flutes,r,.008,0,0,.456,24);
    wheel(flutes,.098,.017,0,0,.456,half,0,16);
    wheel(cream,.067,.012,0,0,.463,half,0,12);
    for(const s of signs){
      box(alloy,.074,.095,.165,s*.409,0,-.009);
      for(const t of signs){
        wheel(rim,.023,.033,s*.297,t*.297,.412,half,0,6);
        box(pine,.045,.057,.413,s*.244,t*.304,-.009,0,0,-s*t*.681);
      }
    }
    box(cream,.114,.036,.013,-.159,.19,.469,0,0,.573);
    box(cream,.045,.026,.013,-.082,.234,.469,0,0,.573);
  },0,0,0,0,barrel);

  section('Field radio and rolled weather screen',()=>{
    const x=1.175;
    box(pine,.715,.886,.457,x,5.743,-1.664);
    box(sage,.759,.052,.513,x,6.197,-1.664);
    box(frame,.595,.295,.346,x,6.369,-1.667);
    box(deep,.358,.166,.029,x-.052,6.37,-1.483);
    for(const i of signs)wheel(zinc,.049,.047,x+i*.237,6.38,-1.477,half);
    wheel(gold,.02,.027,x-.025,6.373,-1.455,half);
    wheel(cable,.018,.391,x+.172,6.682,-1.722);
    for(const side of signs){
      const z=side*1.531;
      wheel(canvas,.145,2.622,0,7.377,z,0,half,10);
      for(const a of [-1.105,-.333,.816,1.18]){
        wheel(pine,.161,.102,a,7.377,z,0,half,10);
        box(pine,.1,.152,.14,a,7.521,z);
      }
    }
  });
  setState(root,false);
  return root;
}

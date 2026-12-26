import * as THREE from 'three';

// 쌓은 볏짚단 · six harvested rice straw sheaves, cut heels toward +Z.
export const view = [1.16, 0.58, 1];

export function createProp() {
  const stack = new THREE.Group();
  stack.name = '쌓은 볏짚단';
  const V=THREE.Vector3, C=THREE.Color, tau=2*Math.PI;
  let seed = 6658328;
  function rand() {
    seed=(1664525*seed+1013904223)>>>0;
    return seed/4294967296;
  }
  const range = (a,b) => a+(b-a)*rand();
  const pick = colors => new C(colors[Math.floor(rand()*colors.length)]);
  const shade = (c,x) => c.clone().multiplyScalar(x);
  const straw=[0xc5812c,0xe7ae48,0xecbb55,0xefbd59,0xd29930,0xedc975,0xbf8832,0xd89539];
  const honey = new C('#f7cf77'), amber = new C('#905223');
  const core = new C('#a26927'), husk=new C('#8a5428');
  const jute = new C('#934525'), flax = new C('#df9753');
  const teal = new C('#216267'), cordLight = new C('#72b0a1');
  function builder(name,roughness) {
    const p=[], c=[], uv=[], indices=[];
    return {
      vert(point,color,u,v) {
        // The lower sheaves compress against the ground.
        p.push(point.x,point.y<0.025 ? 0.025*Math.exp((point.y-0.025)*34) : point.y,point.z);
        c.push(color.r,color.g,color.b);
        uv.push(u,v);
        return p.length/3-1;
      },
      tri(a,b,c) { indices.push(a,b,c); },
      quad(a,b,c,d) { indices.push(a,b,c,a,c,d); },
      join(a,b) {
        for(let i=0;i<a.length;i++) {
          const j=(i+1)%a.length;
          this.quad(a[i],b[i],b[j],a[j]);
        }
      },
      finish() {
        if (name.startsWith('Dry')) {
          let minY=Infinity;
          for(let i=1;i<p.length;i+=3) minY=Math.min(minY,p[i]);
          for(let i=1;i<p.length;i+=3) p[i]-=minY;
        }
        const g=new THREE.BufferGeometry();
        g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
        g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
        g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
        g.setIndex(indices);
        g.computeVertexNormals();
        stack.add(new THREE.Mesh(g,new THREE.MeshStandardMaterial({
          name,roughness,vertexColors:true,side:THREE.DoubleSide,
        })));
      }
    };
  }
  const stalk = builder('Dry rice straw | honey, ochre and split husks',0.84);
  const string = builder('Flax binding | polished coir and indigo hitch',0.86);

  function tube(path,radius,colour,sides,closed=false) {
    let prev,first,axis;
    for(let k=0;k<path.length;k++) {
      const tangent=path[closed ? (k+1)%path.length : Math.min(k+1,path.length-1)].clone()
        .sub(path[closed ? (k+path.length-1)%path.length : Math.max(k-1,0)]).normalize();
      if(!axis || closed) axis=Math.abs(tangent.z)>0.92 ? new V(0,1,0) : new V(0,0,1);
      const cross = tangent.clone().cross(axis).normalize();
      axis = cross.clone().cross(tangent).normalize();
      const ring=[];
      for(let i=0;i<sides;i++) {
        const a=i*tau/sides;
        const r=typeof radius==='number'?radius:radius[k];
        const p=path[k].clone().addScaledVector(axis,Math.cos(a)*r)
          .addScaledVector(cross,Math.sin(a)*r);
        ring.push(string.vert(p,shade(colour,0.91+0.11*Math.cos(a+1.86*k)),i/sides,k/path.length));
      }
      if(prev) string.join(ring,prev);
      else first=ring;
      prev=ring;
    }
    if(closed) string.join(first,prev);
    else for(let i=1;i<sides-1;i++) {
      string.tri(first[0],first[i+1],first[i]);
      string.tri(prev[0],prev[i],prev[i+1]);
    }
  }
  function sheaf(cx,cy,cz,yaw,len,scale,light,knot) {
    const spin=range(0,tau), bow=range(-0.022,0.017), lean=range(-0.02,0.018);
    const cs=Math.cos(yaw),sn=Math.sin(yaw);
    const transform=(x,y,z) => {
      const X=scale*x + bow*(1-2*z*z), Z=z*len;
      return new V(cx+X*cs+Z*sn,cy+0.897*scale*y+lean*z-0.021*z*z,cz+Z*cs-X*sn);
    };
    const around=(a,r,z) => transform(r*Math.cos(a),r*Math.sin(a),z);
    const variation=(a,z)=>0.0065*Math.sin(5*a+spin+2*z)+0.004*Math.cos(3*a+spin);
    const value = (a,z) => (0.86+0.11*Math.sin(a)+0.04*Math.sin(4*a+z))*light;
    // Pinched necks under the cords and a little crown between the two wraps.
    const slices=[
      [0.567,0.189,0.91],[0.42,0.177,1],[0.305,0.149,0.78],
      [0.221,0.149,0.77],[0.012,0.178,0.99],[-0.194,0.15,0.78],
      [-0.28,0.15,0.74],[-0.462,0.178,0.98],[-0.572,0.183,0.96],
    ];
    // Dark underlayer visible only between the splayed individual strips.
    let prev;
    for(let k=0;k<slices.length;k++) {
      const [z,r,bright]=slices[k];
      const ring=[];
      for(let i=0;i<20;i++) {
        const a=i*tau/20;
        ring.push(stalk.vert(around(a,r+variation(a,z)-0.003,z),
          shade(core,bright*value(a,z)),i/20,k/8));
      }
      if(prev) stalk.join(prev,ring);
      if (!k || k===slices.length-1) {
        const j = stalk.vert(around(0,0,z),husk,0.5,0.5);
        for(let i=0;i<20;i++) {
          if(!k) stalk.tri(j,ring[i],ring[(i+1)%20]);
          else stalk.tri(j,ring[(i+1)%20],ring[i]);
        }
      }
      prev=ring;
    }
    // Folded longitudinal strips, with loose split leaves at the far end.
    for(let i=0;i<22;i++) {
      const a = spin+i*tau/22+range(-0.027,0.027);
      const color=pick(straw), half=range(0.119,0.184);
      const drift=range(-0.135,0.135);
      const splay=range(0.185,0.248);
      const tail=range(-0.825,-0.662);
      const root=range(0.569,0.608);
      let old, previousLine;
      for(let k=0;k<11;k++) {
        const [z,r,fade]=k===9 ? [tail*0.86,splay*0.92,1] : k===10 ? [tail,splay,1.1] : slices[k];
        const R=r+variation(a,z)+0.008 + range(-0.002,0.002);
        const at=a+z*drift+0.018*Math.sin(5*z+spin)+ (k===10?range(-0.16,0.16):0);
        const h=half*(k===10?0.105:k===9?0.64:1);
        const t=shade(color,value(a,z)*fade);
        const p=[];
        for (let q=-1;q<=1;q++) {
          const v=around(at+h*q,R+(q===0 ? 0.008 : -0.004), k===0?root:z);
          if (k>8) v.y-=k===10?0.037:0.012;
          p.push(stalk.vert(v,shade(t,q===0?1.17:q===1?0.84:0.7),q*0.5+0.5,k/10));
        }
        if (old) for(let j=0;j<2;j++) stalk.quad(old[j],p[j],p[j+1],old[j+1]);
        old=p;
        // A slender, broken parallel rib on each gathered strip. Vary the
        // start and direction so the straw does not read as machined ridges.
        if(k>=(i%3===2 ? 4 : 0) && k<=(i%3===1 ? 4 : 9)) {
          const sign=i%2?1:-1, s=sign*(0.3+0.12*Math.cos(i+k*0.69));
          const tint=i%2 ? shade(t,0.64) : t.clone().lerp(honey,0.53);
          const ridge=[];
          for(const f of [s-0.088,s+0.088]) {
            const v=around(at+h*f,R+0.0088-0.0115*Math.abs(f),k===0?root:z);
            if(k===9) v.y-=0.012;
            ridge.push(stalk.vert(v,tint,f,k/9));
          }
          if(previousLine) stalk.quad(previousLine[0],ridge[0],ridge[1],previousLine[1]);
          previousLine=ridge;
        }
      }
      if(i%3===0) {
        const dir=range(-0.53,0.53);
        const part = i%2 ? 0 : 1;
        const start=part ? -0.297 : 0.209;
        const p=around(a,0.148,start);
        const q=around(a+dir*0.35,0.213,start-0.13);
        const l=around(a+dir,0.237,start-range(0.183,0.312));
        l.y-=0.049;
        const j=stalk.vert(p,amber,0.5,0);
        stalk.vert(q,honey,0,0.5);
        stalk.vert(around(a+dir*0.35+0.076,0.206,start-0.14),color,1,0.5);
        stalk.vert(l,honey,0.5,1);
        stalk.quad(j,j+1,j+3,j+2);
      }
    }
    // Faceted cut clusters provide a dense, ragged heel. Each cluster gets a
    // short interior wall and its own lighter, obliquely cut end grain.
    for(let row=0;row<4;row++) {
      const count=[1,6,12,18][row];
      const offset = spin + row*1.11;
      for(let i=0;i<count;i++) {
        const a=offset+i*tau/count;
        const rr=row*0.056+(row===0 ? 0 : range(-0.004,0.005));
        const heel=range(0.598,0.682);
        const color=pick(straw), endColor=color.clone().lerp(honey,range(0.14,0.53));
        const x=rr*Math.cos(a), y=rr*Math.sin(a);
        const r=range(0.028,0.037);
        const collar=[],end=[],cap=[];
        const tilt=range(0,tau);
        for(let j=0;j<6;j++) {
          const b=tilt+tau*j/6;
          const dx=Math.cos(b)*r, dy=Math.sin(b)*r;
          collar.push(stalk.vert(transform(x*0.91+dx,y*0.91+dy,0.535),husk,j/6,0));
          const p=transform(x+dx,y+dy,heel+dx*0.31);
          end.push(stalk.vert(p,shade(color,light),j/6,1));
          cap.push(stalk.vert(p,shade(endColor,light),0.5+dx/(r*2),0.5+dy/(r*2)));
        }
        stalk.join(end,collar);
        const hub=stalk.vert(transform(x,y,heel-0.001),shade(color,0.53*light),0.5,0.5);
        for(let j=0;j<6;j++) stalk.tri(hub,cap[j],cap[(j+1)%6]);
        // Tapered split straw tips inside the far end, not a smooth cap.
        if(row<3) {
          const apex=transform(x*1.36+range(-0.025,0.025),y*1.34-0.037,range(-0.846,-0.676));
          const root=[], tip=[];
          for(let q=0;q<5;q++) {
            const b=q*tau/5;
            const dx=0.053*Math.cos(b), dy=0.053*Math.sin(b);
            root.push(stalk.vert(transform(x+dx,y+dy,-0.54),husk,q/5,0));
            tip.push(stalk.vert(apex.clone().add(new V(dx*0.24,dy*0.26,0)),color,q/5,1));
          }
          stalk.join(root,tip);
          for(let q=1;q<4;q++) stalk.tri(tip[0],tip[q+1],tip[q]);
        }
      }
    }

    for(let wrap=0;wrap<2;wrap++) {
      const neck=wrap ? -0.236 : 0.265;
      const slip=wrap?-0.009:0.008;
      const loop=(offset,rad,tone,thick) => {
        const path=[];
        for(let s=0;s<20;s++) {
          const a=tau*s/20;
          const z=neck+offset+slip*Math.sin(a+spin);
          path.push(around(a,rad+variation(a,z),z));
        }
        tube(path,thick,tone,6,true);
      };
      loop(-0.025,0.166,jute,0.015);
      loop(0.025,0.166,jute,0.015);
      loop(0,0.171,teal,0.018);
      // A crossing hitch with two uneven, loose tails.
      const t=knot+(wrap ? Math.sin(spin)*0.34 : 0);
      const at=(da,r,u) => around(t+(t>1.6 ? -da : da),r,neck+u+slip*Math.sin(t+spin));
      tube([at(-0.135,0.175,-0.038),at(0.06,0.193,-0.023),
        at(0.067,0.191,0.024),at(-0.075,0.173,0.039)],0.014,flax,6);
      tube([at(0.14,0.178,-0.027),at(0,0.203,0),at(-0.111,0.197,0.024),
        at(-0.33,0.206,0.067),at(-0.626,0.214,0.074)], [0.011,0.015,0.013,0.01,0.007],teal,6);
      tube([at(0,0.203,0.005),at(-0.16,0.202,-0.04),at(-0.41,0.214,-0.063),
        at(-0.49,0.219,-0.113)],[0.012,0.011,0.008,0.006],cordLight,5);
    }
  }
  sheaf(-0.373,0.176,-0.021,-0.029,1.015,0.96,0.92,2.88);
  sheaf(0.007,0.172,0.059,0.007,1.004,0.984,0.86,1.46);
  sheaf(0.389,0.17,-0.016,0.035,0.954,0.97,0.98,0.29);
  sheaf(-0.19,0.461,0.009,0.02,1.052,0.987,0.96,2.72);
  sheaf(0.188,0.464,0.07,-0.039,0.996,0.971,1,0.093);
  sheaf(-0.032,0.749,0.009,0.069,1.036,1.038,1.02,0.87);
  stalk.finish();
  string.finish();
  return stack;
}

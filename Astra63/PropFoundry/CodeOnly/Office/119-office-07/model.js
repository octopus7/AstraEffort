import * as THREE from 'three';

export const view = [.53,.19,1];

// Green cased-glass desk lamp. Turning profiles and fittings are dimensioned in mm.
export function createProp() {
  const root = new THREE.Group();
  root.scale.setScalar(.001);
  const V = (x,y,z)=>new THREE.Vector3(x,y,z), tau = Math.PI*2;
  function finish(name,color,metalness,roughness,rest={}) {
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness,...rest});
  }
  const brass=finish('Aged honey brass',0xc38b48,.74,.31);
  const edge=finish('Bright brass burnish',0xf2bf6c,.8,.21);
  const bronze=finish('Browned bronze recesses',0x694122,.68,.38);
  const patina=finish('Oxidised olive bronze',0x50452d,.54,.48);
  const rubber=finish('Felt and hard rubber',0x302929,.04,.78);
  const liner=finish('Opaline white glass',0xffedc7,.02,.19,{emissive:0xffc774,emissiveIntensity:.19});
  const bulb=finish('Warm frosted pear bulb',0xffedd3,.04,.15,{emissive:0xffb84b,emissiveIntensity:.55});
  const shade=finish('Emerald over white cased glass',0xd5ebef,.04,.245,{vertexColors:true,emissive:0x00391e,emissiveIntensity:.17});
  const jade=finish('Bottle green glass edging',0x00754e,.08,.17);
  const pore=finish('Glazed porcelain socket',0xf2ddbb,.02,.26);
  function put(g,m,x=0,y=0,z=0,host=root) {
    const o = new THREE.Mesh(g,m);
    o.position.set(x,y,z); host.add(o); return o;
  }
  function turn(m,profile,x=0,y=0,z=0,n=36,host=root) {
    return put(new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),n),m,x,y,z,host);
  }
  function ring(m,r,t,y,n=44) {
    const o=put(new THREE.TorusGeometry(r,t,7,n),m,0,y,0);
    o.rotation.x=Math.PI/2;return o;
  }
  function tube(m,pts,r,n=24,k=10) {
    const spline=new THREE.CatmullRomCurve3(pts.map(v=>V(...v)));
    return put(new THREE.TubeGeometry(spline,n,r,k,false),m);
  }
  function bead(m,x,y,z,r,u=14,v=9,host=root){
    return put(new THREE.SphereGeometry(r,u,v),m,x,y,z,host);
  }

  // Stepped, spun-metal foot with a fluted shoulder and raised fillets.
  turn(rubber,[[0,0],[71,0],[72,.8],[72,4],[0,4]],0,0,0,48);
  turn(bronze,[[0,3],[77,3],[80,4],[81,6],[81,8],[79,11],[76,12],[74,15],[0,15]],0,0,0,56);
  ring(edge,80,1.1,6.6,56);
  turn(brass,[[76,11],[76,14],[75,15],[71,16],[69,17],[69,19],[68,20],[62,21],
    [59,22],[55,25],[45,30],[36,33],[26,35],[22,35],[0,35]],0,0,0,56);
  ring(edge,69,1.15,18.6);
  ring(bronze,61,.85,21.3);
  ring(edge,26,1.65,35.5);
  for(let i=0;i<24;i++) {
    const a=i*tau/24,s=Math.sin(a),c=Math.cos(a);
    tube(i%2 ? brass:edge,[[31*s,34,c*31],[41*s,31.6,c*41],[49*s,28.4,49*c],
      [56*s,24,56*c]],.76,5,5);
  }
  turn(patina,[[0,33],[23,33],[23,38],[22,40],[17,41],[17,44],[0,44]]);
  turn(brass,[[0,39],[17,39],[19,42],[19,44],[18,46],[14,48],[12,52],[12,56],[15,61],
    [15,64],[12,67],[10,73],[8.4,91],[8.4,156],[10,160],[12,161],[13,164],[12,168],[8,171],
    [10,178],[15,184],[16,191],[15,197],[12,202],[9,205],[0,205]]);
  ring(edge,17.5,1.65,44);
  ring(bronze,14.3,1.3,63);
  ring(edge,11.3,1.35,68);
  ring(bronze,9,1,87);
  ring(edge,8.7,.65,93);
  ring(edge,8.6,.7,152);
  ring(bronze,11.8,1.55,165);
  ring(edge,14.75,1.35,197);
  turn(edge,[[0,203],[10,203],[10,206],[6,208],[5,210],[7,214],[6,218],[3,221],[0,222]],0,0,0,24);

  // A single bowed yoke, fed by the hollow stem. A separate tightening screw on each pivot.
  const axisY=342;
  for(const d of [-1,1]) {
    tube(brass,[[9,191,0],[34,200,0],[77,216,0],[107,236,0],[126,261,0],
      [134,288,0],[135,318,0],[135,342,0]].map(([x,y,z])=>[x*d,y,z]),5.2,32,12);
    turn(bronze,[[5,303],[6.1,306],[6.1,313],[7,314],[7.5,317],[6,319],[6,329],[9,335]],
      d*135,0,0,20);
    turn(edge,[[5.5,313],[7.7,313],[7.7,315],[6,316]],135*d,0,0,20);
    const cap=(m,p,n=26)=>{const o=turn(m,p,0,axisY,0,n);o.rotation.z=-d*Math.PI/2;return o;};
    cap(bronze,[[0,104],[17,105],[18,110],[18,113],[16,115],[13,116],[10,121],[9,130],[0,130]]);
    cap(edge,[[15,112],[17,112],[17,115],[16,116],[13,117],[12,117]]);
    cap(brass,[[0,127],[13,127],[15,129],[15,140],[14,142],[11,143],[9,145],[0,145]]);
    cap(edge,[[12,140],[13.7,141],[13.7,142],[12.2,143],[11,143]]);
    cap(patina,[[0,144],[9,144],[9,146],[7,147],[0,147]]);
    cap(edge,[[0,146],[6.5,146],[6.5,150],[5,152],[0,152]],8);
    const slot=put(new THREE.BoxGeometry(.65,7.2,1.15),bronze,d*152,axisY,0);
    slot.rotation.x=.72;
  }

  // Flared superelliptic mouth, rolled glass lip, barrel crown and full ivory interior.
  const body=new THREE.Group();root.add(body);
  body.position.y=axisY;body.rotation.x=-.34;
  function glass(m,rows) {
    const n=64,pos=[],col=[],idx=[];
    rows.forEach(([x,h,z,e,c],j)=>{
      const rgb=new THREE.Color(c??0xffffff);
      const signed=t=>Math.sign(t)*Math.pow(Math.abs(t),e);
      for(let i=0;i<n;i++){
        const a=tau*i/n;
        pos.push(x*signed(Math.sin(a)),h,z*signed(Math.cos(a)));
        col.push(rgb.r,rgb.g,rgb.b);
        const p=n*j+i,q=n*j+(i+1)%n;
        if(j)idx.push(p-n,q-n,p,p,q-n,q);
      }
    });
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
    geo.setIndex(idx);geo.computeVertexNormals();put(geo,m,0,0,0,body);
  }
  glass(shade,[
    [116,-47,67,.42,0x005a38],[119,-48,70,.42,0x04985f],[121,-47,72,.42,0x15a662],
    [122,-45,73,.42,0x029252],[121,-42,72,.42,0x01613a],[119,-40,70,.42,0x005237],
    [115,-32,66,.42,0x008454],[112,-19,62,.43,0x009b5f],[111,-6,59,.44,0x00a361],
    [110,8,56,.45,0x009859],[109,21,51,.46,0x00834c],[107,33,44,.48,0x007448],
    [104,43,34,.48,0x006d44],[100,49,24,.48,0x006139],[94,53,13,.5,0x005c39],
    [84,54.4,5,.53,0x00683f],[76,54.7,0,.53,0x00623e]
  ]);
  glass(liner,[
    [74,51,0,.5],[88,50,10,.5],[96,46,23,.49],[101,39,34,.48],[104,30,42,.46],
    [107,12,50,.45],[108,-4,55,.43],[111,-25,60,.42],[117,-43,67,.42],
    [117,-46,68,.42],[116,-47,67,.42]
  ]);
  function fixture(m,p){
    const o=turn(m,p,0,-11,0,26,body);o.rotation.z=-Math.PI/2;
  }
  fixture(pore,[[0,43],[19,43],[20,45],[20,50],[18,51],[16,66],[20,70],[20,80],[13,85],[10,111],[0,111]]);
  fixture(bronze,[[0,32],[12,32],[14,35],[14,43],[0,43]]);
  fixture(bulb,[[0,-75],[12,-72],[22,-65],[27,-55],[29,-41],[28,-29],
    [23,-15],[15,1],[13,12],[13,33],[0,33]]);
  // The ball-chain enters the socket through its small bell.
  turn(bronze,[[0,297],[5,297],[4,301],[4,309],[7,311],[7,328],[0,328]],75,0,4,16);
  tube(bronze,[[75,297,4],[75,235,4],[75,151,4]],.52,2,6);
  for(let i=0;i<35;i++)bead(edge,75,296-i*4.2,4,1.5,8,5);
  turn(edge,[[0,125],[4,125],[5,127],[5,130],[3.7,131],[3.7,149],[5,150],[4,153],[2,155],[0,155]],75,0,4,20);
  turn(jade,[[0,129],[5,129],[6,134],[5,138],[3.6,147],[4,150],[0,150]],75,0,4,20);
  // Cloth lead and brass cord grip tucked behind the foot.
  const grip=turn(patina,[[0,67],[6,67],[6,79],[7,80],[7,84],[5,85],[4,91],[0,91]],0,9,0,16);
  grip.rotation.x=-Math.PI/2;
  tube(rubber,[[0,9,-89],[0,8,-104],[-14,4,-120],[-43,3.1,-124],[-81,3.1,-108],
    [-107,3.1,-80],[-109,5,-51],[-103,10,-24]],3,28,8);
  const plug=turn(rubber,[[0,0],[4,0],[5,2],[5,9],[7,12],[10,14],[10,20],[9,21],[0,21]],-103,10,-25,18);
  plug.rotation.x=Math.PI/2;
  for(const x of [-108,-98]) put(new THREE.BoxGeometry(1.7,5,13),brass,x,10,2);
  return root;
}

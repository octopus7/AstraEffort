import * as THREE from 'three';

export const view = [.4142, .223, 1];

export function createProp() {
  // Four-way gasolier. Dimensions are in millimetres from the acorn pendant.
  const group=new THREE.Group();
  group.name='Rose opal four-arm gasolier';
  group.scale.setScalar(.001);
  const pi=Math.PI, tau=pi*2;
  const vec=(...p)=>new THREE.Vector3(...p);
  function material(name,color,metalness,roughness,extra={}) {
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness,...extra});
  }
  const brass=material('Brushed gas pipe brass',0xd69851,.78,.32);
  const gilt=material('Wiped gold edges',0xf2bd65,.79,.255);
  const bronze=material('Aged bronze unions',0x895330,.74,.41);
  const verde=material('Verdigris over blackened bronze',0x205052,.57,.38);
  const teal=material('Chased oxide in cast foliage',0x286566,.64,.34,{vertexColors:true});
  const vent=material('Blackened vent sleeve',0x372c29,.36,.68);
  const opal=material('Cranberry flashed opal glass',0xffffff,.055,.27,
    {vertexColors:true,side:THREE.DoubleSide,emissive:0x3b1a09});
  const lip=material('Thick cranberry glass lip',0xbb403b,.16,.22,{emissive:0x230904});
  const mantle=material('Incandescent gas mantle',0xfff1ae,.04,.7,{emissive:0xffc373});
  const Y=vec(0,1,0);
  function add(parent,geometry,mat,pos=[0,0,0],axis=Y) {
    const obj=new THREE.Mesh(geometry,mat);
    parent.add(obj);
    obj.position.fromArray(pos);
    obj.quaternion.setFromUnitVectors(Y,axis);
    return obj;
  }
  function turned(parent,mat,profile,n=20,pos,axis) {
    return add(parent,new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),n),mat,pos,axis);
  }
  // The petal count divides the number of meridians. The glass swells
  // horizontally, while the crest has a lift and a small outward roll.
  function chased(parent,mat,profile,n,flutes,pos) {
    const pts=[], faces=[], colors=[];
    const rows=profile.length;
    for(let i=0;i<n;i++) {
      const a=tau*i/n, lobe=(1+Math.cos(flutes*a))*.5;
      for(let j=0;j<rows;j++) {
        const [r,y,relief=0,wave=0,tint=0xffffff]=profile[j];
        const radius=r+relief*lobe**.65;
        pts.push(radius*Math.sin(a),y+wave*lobe,radius*Math.cos(a));
        if(mat.vertexColors) {
          const c=new THREE.Color(tint);
          const k=(mat===teal ? .44 : .145)*(1-lobe)**3;
          colors.push(c.r*(1-k),c.g*(1-k),c.b*(1-k));
        }
        if(j===0) continue;
        const p=i*rows+j, q=((i+1)%n)*rows+j;
        faces.push(p-1,q-1,p,p,q-1,q);
      }
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
    if(colors.length) geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    geo.setIndex(faces);
    geo.computeVertexNormals();
    return add(parent,geo,mat,pos);
  }
  function bent(parent,mat,profile,radius,divisions,sides) {
    const curve=new THREE.CatmullRomCurve3(profile.map(p=>vec(...p)));
    return add(parent,new THREE.TubeGeometry(curve,divisions,radius,sides,false),mat);
  }
  function ferrule(parent,mat,x,y,length,radius,axis=Y,z=0) {
    const a=length*.5,b=radius*.83;
    return turned(parent,mat,[[b,-a],[radius,-a*.66],[radius,a*.66],[b,a]],12,[x,y,z],axis);
  }

  // Ceiling rose and the rigid gas supply through its centre.
  turned(group,bronze,[[0,834],[101,834],[105,837],[105,844],[102,848],[0,848]],36);
  turned(group,gilt,[[87,826],[96,828],[101,831],[101,834],[97,837]],36);
  chased(group,teal,[[25,767],[37,775,1],[40,786,3],[49,798,7],[65,810,8],
    [81,817,5],[91,822,2],[95,828],[95,831]],60,12);
  turned(group,brass,[[18,758],[29,758],[34,763],[35,768],[32,772],[41,776],[42,781],[32,781]]);
  turned(group,verde,[[12,730],[17,730],[22,739],[22,748],[26,754],[27,761]]);
  turned(group,gilt,[[13,726],[20,727],[21,733],[17,737]]);
  turned(group,brass,[[14,237],[14,744]],20);
  // Forged knuckle, long drop and open upper braces.
  turned(group,verde,[[12,439],[23,445],[28,454],[31,478],[28,492],[23,500],
    [20,524],[18,533],[16,534]]);
  turned(group,brass,[[17,428],[23,433],[27,443],[28,449],[25,452],[24,456]]);
  turned(group,gilt,[[13,522],[21,522],[24,525],[24,531],[21,535],[13,535]]);
  turned(group,gilt,[[20,483],[31,484],[32,489],[30,493],[25,494]]);
  turned(group,bronze,[[16,260],[18,264],[18,277],[16,283],[15,348],[12,352]]);
  turned(group,gilt,[[14,342],[18,343],[19,347],[17,352],[13,353]],16);
  // Reservoir-shaped distribution body with a fluted pinecone drop.
  turned(group,gilt,[[0,0],[6,2],[11,7],[11,13],[8,19],[15,23],[19,29],[0,32]]);
  chased(group,teal,[[10,18],[15,23,2],[26,35,5],[29,46,6],[30,57,4],[30,63],[24,68]],36,9);
  turned(group,brass,[[18,55],[32,58],[35,62],[35,67],[26,72],[23,82],[27,92],[34,99],[39,107],[0,110]]);
  turned(group,gilt,[[26,90],[36,93],[39,97],[38,102],[32,104]]);
  chased(group,teal,[[26,97],[43,106,1],[54,116,5],[66,132,9],[73,149,6],[76,161,2],[76,168]],60,12);
  turned(group,bronze,[[65,161],[76,163],[80,168],[80,203],[79,210],[73,216],[0,216]],36);
  turned(group,gilt,[[72,157],[79,160],[83,164],[83,168],[79,172]],36);
  turned(group,gilt,[[79,202],[83,205],[83,210],[81,214],[71,216]],36);
  turned(group,verde,[[73,210],[76,216],[72,224],[65,232],[52,238],[38,241],[29,246],[25,255],[23,265],[14,268]],36);
  turned(group,brass,[[23,240],[38,240],[40,244],[39,248],[33,251],[28,260],[27,268],[23,272],[17,272]]);
  turned(group,gilt,[[16,275],[22,275],[24,279],[23,284],[17,286],[13,286]]);

  // All connections in the following block use the local X axis as radial.
  const reach=404;
  const X=vec(1,0,0);
  for(let i=0;i<4;i++) {
    const arm=new THREE.Group();
    arm.name='Branch and gas valve '+(i+1);
    arm.rotation.y=pi*i/2;
    group.add(arm);
    // Large, swept gas tube with two cast unions. The smaller, rising scroll
    // triangulates it against the feed pipe and terminates in a curled bud.
    turned(arm,brass,[[0,70],[28,70],[28,83],[25,87],[20,89],[17,96],[17,108],[10,109]],
      16,[0,186,0],X);
    bent(arm,brass,[[94,186,0],[131,180,0],[172,151,0],[222,125,0],[275,114,0],[329,123,0],
      [371,148,0],[397,188,0],[404,229,0],[404,253,0]],12,27,9);
    ferrule(arm,gilt,105,185,9,18,vec(.98,-.2,0).normalize());
    ferrule(arm,bronze,320,120,20,17,vec(.974,.23,0).normalize());
    ferrule(arm,gilt,333,125,9,16,vec(.948,.32,0).normalize());
    bent(arm,verde,[[23,470,0],[49,448,0],[70,393,0],[94,311,0],[130,239,0],[171,208,0],
      [232,189,0],[280,165,0],[316,123,0]],7.8,23,7);
    bent(arm,brass,[[111,268,0],[163,210,0],[221,193,0],[262,199,0],[280,221,0],[277,245,0],
      [262,256,0],[246,250,0],[243,236,0],[253,229,0]],5.8,24,6);
    add(arm,new THREE.SphereGeometry(10,8,5),gilt,[254,231,0]);
    // A double-sided pierced almond at the neck of each brace.
    bent(arm,brass,[[36,457,0],[72,431,0],[91,393,0],[86,343,0]],4.4,10,6);
    ferrule(arm,gilt,86,340,12,11,vec(-.29,.96,0).normalize());
    // Needle valve, removable key and pierced burner socket.
    const head=new THREE.Group();
    head.position.x=reach;
    arm.add(head);
    turned(head,bronze,[[10,207],[17,209],[18,213],[16,219],[14,225],[19,230],
      [20,236],[20,250],[17,256],[14,259],[14,269],[27,277],[29,281],[0,281]],14);
    ferrule(head,gilt,0,217,8,19);
    ferrule(head,gilt,0,259,7,18);
    turned(head,brass,[[0,12],[11,12],[11,25],[8,29],[4,29],[4,43],[0,43]],12,[0,242,0],X);
    const key=add(head,new THREE.TorusGeometry(11,3.9,6,16),gilt,[53,242,0]);
    key.scale.y=.77;
    turned(head,vent,[[0,276],[31,279],[31,301],[0,301]],16);
    turned(head,gilt,[[23,274],[32,275],[34,278],[34,282],[29,284]],18);
    for(let slot=0;slot<14;slot++) {
      const a=tau*slot/14;
      const bar=add(head,new THREE.BoxGeometry(7,17,4),brass,[31.6*Math.sin(a),290,31.6*Math.cos(a)]);
      bar.rotation.y=a;
    }
    turned(head,brass,[[28,296],[35,297],[37,302],[39,304],[43,306],[43,313],[38,315],[27,315],[0,310]],18);
    ferrule(head,gilt,0,308,7,44);
    turned(head,mantle,[[0,309],[14,309],[17,319],[16,359],[12,371],[5,377],[0,377]],10);

    // Warm and cool colour stops under a ten-lobed shade.
    // Small fourth-column displacements give the lip its undulating edge.
    chased(head,opal,[
      [33,308,0,0,0xefa566],[36,318,1,0,0xffbf83],[48,325,2,0,0xffd493],
      [64,334,5,0,0xffe6b7],[77,347,7,0,0xffedd2],[84,366,8,0,0xfff4dc],
      [84,387,8,2,0xffedd3],[80,409,7,5,0xffdcba],[79,423,6,8,0xf7b391],
      [82,436,6,11,0xe68169],[88,446,6,14,0xd25448],[97,455,7,18,0xae3739]
    ],60,10);
    chased(head,lip,[[97,452,7,18],[100,455,7,18],
      [97,458,7,18],[94,455,7,18],[97,452,7,18]],60,10);
    // A fired gilt line below the flared crest.
    chased(head,gilt,[[82,434,6,10.6],[83.6,436.5,6,11.1],[83.7,438,6,11.6]],60,10);
  }
  return group;
}

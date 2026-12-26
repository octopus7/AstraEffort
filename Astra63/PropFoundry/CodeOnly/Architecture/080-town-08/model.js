import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.40,.265,1];

// Four metres from coping to coping. Hang both leaves on the X axis at Z=0.
// The brick reveals leave a clear opening of 2.68 m.
export function createProp(){

  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const mat=(name,color,metalness=0,roughness=.77)=>new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  // Keep each finish in one draw call, including small rivets and mouldings.
  const parts=new Map();
  function add(g,m,x=0,y=0,z=0) {
    g.translate(x,y,z);
    if(!parts.has(m)) parts.set(m,[]);
    parts.get(m).push(g.index?g.toNonIndexed():g);
  }
  function finish(){
    const group=new THREE.Group();
    for(const [m,gs] of parts){
      const mesh=new THREE.Mesh(mergeGeometries(gs),m);
      mesh.name=m.name;
      group.add(mesh);
    }
    return group;
  }
  // Plane-cut arrises, including a triangular mitre at each corner.
  function hewn(w,h,d,r){
    if(!r)return new THREE.BoxGeometry(w,h,d);
    const a=[w/2,h/2,d/2],pos=[],uv=[];
    function face(...p){
      const [v,b,c]=p.map(q=>V(...q));
      if(b.sub(v).cross(c.sub(v)).dot(v)<0)p.reverse();
      for(const i of p.length===4?[0,1,2,0,2,3]:[0,1,2]){
        const [x,y,z]=p[i]; pos.push(x,y,z);
        uv.push(.5+x/w+.04*z/d,.5+y/h+.04*z/d);
      }
    }
    const pt=(i,s)=>a.map((n,k)=>(n-(i===k?0:r))*s[k]);
    const signs=[-1,1];
    for(let i=0;i<3;i++){
      const j=(i+1)%3,k=(i+2)%3;
      for(const t of signs){
        const s=[1,1,1]; s[i]=t;
        const ring=[];
        for(const [u,v] of [[1,1],[1,-1],[-1,-1],[-1,1]]){
          s[j]=u;s[k]=v;ring.push(pt(i,s));
        }
        face(...ring);
        for(const u of signs){
          s[j]=u;s[k]=1; const p=pt(i,s),q=pt(j,s);
          s[k]=-1; face(p,q,pt(j,s),pt(i,s));
          if(i===0)for(const v of signs){s[k]=v;face(pt(0,s),pt(1,s),pt(2,s));}
        }
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.computeVertexNormals();
    return g;
  }
  function box(m,x,y,z,w,h,d,r=.004,rz=0){
    add(hewn(w,h,d,r).rotateZ(rz),m,x,y,z);
  }

  const iron=mat('Blued wrought iron','#234145',.54,.46);
  const edge=mat('Verdigris enamel','#326262',.34,.5);
  const brass=mat('Polished yellow bronze','#d3a25c',.7,.32);
  const patina=mat('Aged gunmetal','#594a36',.61,.54);
  const brick=['#ac563d','#b86449','#a24d39','#944538','#c06c4d'].map((c,i)=>mat('Fired red brick '+(i+1),c));
  const boards=['#94512e','#a96135','#914829','#af663b'].map((c,i)=>mat('Honey chestnut '+(i+1),c));
  const joint=mat('Recessed lime joints','#a08a72');
  const stone=mat('Cut sandstone','#dbbd90');
  const water=mat('Weathered sandstone','#ad8f69');
  const dark=mat('Letterbox interior','#282d2d');
  const pi=Math.PI;
  function turned(m,x,y,z,profile,n=12){
    add(new THREE.LatheGeometry(profile.map(([r,h])=>new THREE.Vector2(r,h)),n),m,x,y,z);
  }
  function stud(m,x,y,z,r=.017,s=1){
    add(new THREE.CylinderGeometry(r*.78,r,.012,8).rotateX(s*pi/2),m,x,y,z);
  }
  function ring(m,x,y,z,r,t,n=16){
    add(new THREE.TorusGeometry(r,t,6,n),m,x,y,z);
  }
  function rod(m,path,r,steps=22){
    const curve=new THREE.CatmullRomCurve3(path);
    add(new THREE.TubeGeometry(curve,steps,r,6,false),m);
  }
  // A cut, four-sided roof to shed rain off each cap.
  function cap(x){
    const g=new THREE.CylinderGeometry(.195,.47,.133,4,1,false,pi/4);
    add(g,stone,x,2.604,0);
    box(water,x,2.677,0,.30,.035,.30,.009);
    turned(stone,x,2.69,0,[[0,0],[.124,0],[.123,.027],[.085,.044],[.071,.069],
      [.110,.110],[.126,.16],[.120,.213],[.089,.260],[.05,.285],[0,.296]],16);
  }
  const curve=x=>2.295-.275*x*x;
  for(const s of [-1,1]){
    const p=1.63*s;
    box(water,p,.058,0,.69,.116,.685,.013);
    box(stone,p,.209,0,.62,.204,.62,.016);
    box(water,p,.326,0,.65,.067,.65,.01);
    box(joint,p,1.343,0,.557,1.995,.557,.006);
    // English garden wall bond with alternating headers and stretchers.
    for(let row=0;row<16;row++){
      const y=.414+row*.124;
      for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
        if((row%2?b:a)===0)continue;
        const i=row%2?a:b;
        const color=brick[(row*13+a*11+b*7+s*2+43)%5];
        const h=i===0?.272:.136;
        const d=i===0?0:i*.216;
        const j=(row+3*a+2*b+5)%3*.001;
        box(color,p+(row%2?d:a*.145),y,row%2?b*.145:d,
          row%2?h:.282+j,.114,row%2?.282+j:h,.005);
      }
    }
    box(water,p,2.334,0,.616,.08,.616,.01);
    box(stone,p,2.396,0,.665,.062,.665,.007);
    box(water,p,2.442,0,.638,.046,.638,.005);
    box(stone,p,2.492,0,.74,.1,.74,.014);
    cap(p);

    // Recessed posting slot in a projecting stone surround.
    box(stone,p,1.22,.286,.51,.273,.07,.018);
    box(iron,p,1.22,.327,.42,.183,.026,.011);
    box(dark,p,1.201,.342,.305,.062,.013,.004);
    box(brass,p,1.245,.352,.347,.048,.036,.007);
    box(patina,p,1.167,.346,.338,.014,.022,.003);
    box(stone,p,1.22,-.285,.51,.273,.054,.012);
    box(iron,p,1.22,-.32,.39,.195,.022,.008);
    for(const sign of [-1,1]){
      stud(brass,p+sign*.184,1.213,.345,.012);
      stud(brass,p+sign*.159,1.22,-.335,.013,-1);
    }

    // Haunched stiles, low timber panelling and hinges.
    for(const x of [.055,1.215]){
      const h=curve(x);
      box(iron,s*x,.5*(.076+h),0,.09,h-.076,.107,.007);
      turned(iron,s*x,h-.04,0,[[.067,0],[.071,.08],[.059,.102],[.037,.113],[.037,.133],[0,.133]]);
      turned(brass,s*x,h+.086,0,[[0,0],[.053,.012],[.05,.037],[.028,.06],[.048,.1],[0,.21]],8);
    }
    for(let i=0;i<8;i++){
      const x=s*(.168+i*.1339);
      box(boards[(i*3+5+s)%4],x,.487,0,.131,.645,.054,.005);
    }
    for(const y of [.137,.846]){
      box(iron,s*.635,y,0,1.245,.119,.113,.008);
      for(const side of [-1,1]){
        box(edge,s*.635,y,side*.059,1.175,.056,.012,.003);
        for(let i=0;i<5;i++)stud(brass,s*(.091+.272*i),y,side*.067,.014,side);
      }
    }
    for(const y of [.218,.766])box(edge,s*.634,y,0,1.073,.05,.075,.006);
    for(const y of [.27,1.68]){
      box(iron,s*1.304,y,0,.128,.078,.097,.005);
      turned(iron,s*1.292,y,0,[[0,-.117],[.045,-.117],[.054,-.093],[.054,.092],[.045,.117],[0,.117]]);
      for(const k of [-1,1])turned(brass,s*1.292,y+k*.066,0,[[.054,-.01],[.058,-.01],[.058,.01],[.054,.01]]);
    }
    // Arch rail, composed of interlocking short mitred spans with a bronze bead.
    for(let i=0;i<11;i++){
      const a=.01+i*.114,b=a+.114;
      const len=Math.hypot(b-a,curve(b)-curve(a));
      const angle=s*Math.atan2(curve(b)-curve(a),b-a);
      const x=s*(a+b)*.5,y=(curve(a)+curve(b))*.5;
      box(iron,x,y,0,len+.003,.096,.101,.002,angle);
      box(edge,x,y-.065,0,len+.006,.026,.082,0,angle);
      box(brass,x,y+.005,0,len+.001,.016,.106,0,angle);
    }
    for(let i=0;i<7;i++){
      const x=s*(.175+i*.153),y=curve(x);
      box(iron,x,(.898+y)/2,0,.038,y-.788,.038,.003,pi*.0);
      turned(edge,x,y+.045,0,[[.041,0],[.041,.029],[.028,.045],[.028,.061]],8);
      turned(brass,x,y+.1,0,[[0,0],[.028,0],[.03,.016],[.048,.042],[0,.163]],6);
      for(const h of [.927,curve(x)-.116]){
        box(edge,x,h,0,.063,.06,.062,.005);
        box(brass,x,h,0,.067,.014,.066,.002);
      }
    }
    // Facing double volutes and a six-lobed boss on each leaf.
    for(const side of [-1,1]){
      const c=s*.634;
      const z=side*.036;
      for(const sign of [-1,1]){
        const volute=[[.056,1.332],[.148,1.3],[.288,1.182],[.391,1.169],[.456,1.233],
          [.445,1.305],[.388,1.337],[.339,1.307],[.341,1.263],[.373,1.251]];
        rod(edge,volute.map(([x,y])=>V(c+sign*x,y,z)),.018,19);
        stud(brass,c+sign*.373,1.251,z+side*.019,.023,side);
        const foot=[[.051,1.221],[.124,1.16],[.207,1.081],[.215,.99],[.168,.96],[.117,.984],[.121,1.044],[.158,1.056]];
        rod(iron,foot.map(([x,y])=>V(c+sign*x,y,z)),.015,16);
      }
      ring(iron,c,1.284,z,.151,.024,22);
      ring(brass,c,1.284,z+side*.019,.15,.01,22);
      for(let j=0;j<6;j++){
        const a=j*pi/3;
        box(edge,c+.093*Math.sin(a),1.284+.093*Math.cos(a),z,.041,.111,.041,.006,-a);
      }
      stud(brass,c,1.284,z,.066,side);
      stud(patina,c,1.284,z+side*.012,.044,side);
      stud(brass,c,1.284,z+side*.023,.03,side);
    }
    box(iron,s*.055,1.061,0,.105,.278,.119,.011);
    for(const side of [-1,1]){
      stud(brass,s*.055,1.126,side*.066,.036,side);
      ring(brass,s*.055,1.08,side*.089,.05,.01);
    }
  }
  return finish();
}

import * as THREE from 'three'

// Integrate occlusion from the actual surface triangles at three distances.
// The temporary grid is CPU only. Just a scalar shade is retained per vertex.
function cavities(geo){
  const pos=geo.attributes.position.array,normal=geo.attributes.normal.array,I=geo.index.array
  const N=212,M=206,K=N*M,vol=new Int32Array(K*253)
  const shade=new Float32Array(pos.length/3)
  function stamp(x,y,z){
    const i=106+Math.floor(x/6)+(15+Math.floor(y/6))*N+(126+Math.floor(z/6))*K
    vol[i]=1
  }
  for(let i=0;i<I.length;i+=3){
    const a=3*I[i],b=3*I[i+1],c=3*I[i+2]
    const x=pos[a],y=pos[a+1],z=pos[a+2]
    const u=pos[b]-x,v=pos[b+1]-y,w=pos[b+2]-z
    const l=pos[c]-x,m=pos[c+1]-y,n=pos[c+2]-z
    const k=Math.ceil(Math.sqrt(Math.max(u*u+v*v+w*w,l*l+m*m+n*n))/5)
    stamp(x,y,z)
    for(let j=1;j<=k;j++)for(let t=0;t<=j;t++)stamp(x+(u*t+l*(j-t))/k,y+(v*t+m*(j-t))/k,z+(w*t+n*(j-t))/k)
  }
  for(let i=1;i<vol.length;i++)if(i%N)vol[i]+=vol[i-1]
  for(let i=N;i<vol.length;i++)if(i%K>=N)vol[i]+=vol[i-N]
  for(let i=K;i<vol.length;i++)vol[i]+=vol[i-K]
  for(let i=0;i<shade.length;i++){
    const j=i*3,x=106+pos[j]/6,y=15+pos[j+1]/6,z=126+pos[j+2]/6
    const nx=normal[j],ny=normal[j+1],nz=normal[j+2]
    const len=Math.min(1.6,Math.abs(nx)+Math.abs(ny)+Math.abs(nz))
    function gather(r){
      const h=r*len+.44
      const a=Math.round(x+h*nx)-r,b=Math.round(y+h*ny)-r,c=Math.round(z+h*nz)-r
      if(a<0||b<0||c<0||a+2*r>=N||b+2*r>=M||c+2*r>=253)return 0
      const i0=a+N*b+K*c,X=r*2,Y=X*N,Z=X*K
      const sum=vol[i0+X+Y+Z]-vol[i0+X+Y]-vol[i0+X+Z]-vol[i0+Y+Z]+vol[i0+X]+vol[i0+Y]+vol[i0+Z]-vol[i0]
      return Math.min(1.45,sum/(X*X))
    }
    shade[i]=Math.min(1.4,.44*gather(2)+.34*gather(4)+.29*gather(9))
  }
  geo.setAttribute('cavity',new THREE.BufferAttribute(shade,1))
}

const shared=`
varying vec3 vLocation;
varying vec3 vTraits;
varying vec3 vGrain;
varying float vCavity;
varying vec2 vAtlas;
`

const paint=`
#include <shadowmask_pars_fragment>
uniform sampler2D artwork;
vec3 samplePaint(){
  vec2 dU=dFdx(vAtlas),dV=dFdy(vAtlas);
  // A maximum footprint smaller than the reserved border avoids cross-talk
  // between the atlas quadrants, even at grazing angles.
  float k=min(1.,.005/max(.000001,max(length(dU),length(dV))));
  return textureGrad(artwork,vAtlas,k*dU,k*dV).rgb;
}
float randomCell(vec2 p){
  vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
// Piecewise triangular interpolation gives the facets a broken brush edge.
float field(vec2 p){
  vec2 i=floor(p),a=fract(p);
  vec2 k=a.x>a.y ? vec2(1.,0.) : vec2(0.,1.);
  return (1.-max(a.x,a.y))*randomCell(i)+min(a.x,a.y)*randomCell(i+1.)
        +abs(a.x-a.y)*randomCell(i+k)-.5;
}
float cut(float v,float size){
  return 1.-smoothstep(size,size+max(.012,.65*fwidth(v)),abs(v));
}
vec3 finishPaint(vec3 N,float shade){
  vec3 P=vLocation;
  vec3 sampleRGB=samplePaint();
  vec2 q=vec2(1.03*P.x+.91*P.z+.17*P.y,1.*P.y-.17*P.x-.87*P.z);
  int m=int(vTraits.x+.5);
  if(m==4)q=vec2((P.x+P.z)*.85+.18*P.y,P.y-.19*(P.x+P.z));
  if(m==9)q=P.xz;
  float id=vTraits.y;
  vec2 uv=vGrain.xy+id;
  float edge=vGrain.z;
  float chip=field(q*.115)+.41*field(q*.31)+.24*field(q*.8);
  float grain=field(q*.5);
  float body=field(q*.028)+.51*field(q.yx*.077)+.31*chip;
  float planes=floor(body*8.)/8.;
  float brush=planes*.103+chip*.062+.031*grain;
  vec3 col=vec3(.24,.14,.09);
  vec3 glint=vec3(0.);
  if(m==1||m==2||m==3){
    bool clay=m==3;
    bool flatTile=clay && vGrain.x>=4.49 && vGrain.x<=5.51 && abs(vGrain.y)<.501;
    if(flatTile)uv=vec2(114.*vGrain.x,164.*vGrain.y)+id;
    vec3 oak=mix(vec3(.665,.385,.182),sampleRGB*vec3(.912,.966,1.04)+vec3(.003,.01,.028),.71);
    if(m==2)oak*=vec3(.96,.837,.787);
    vec3 clayDelta=sampleRGB-vec3(.799,.341,.169);
    vec3 baked=vec3(.766,.32,.191)+clayDelta*vec3(1.07,1.14,1.18);
    baked+=vec3(.078,.072,.041)*smoothstep(.10,.245,clayDelta.g);
    col=clay?baked:oak;
    float flow=field(uv*vec2(.019,.027));
    uv.y+=flow*5.+2.*field(uv*vec2(.023,.08))+.58*chip;
    float streak=field(uv*vec2(.021,.25));
    float wash=field(uv*vec2(.009,.082));
    float hair=field(uv*vec2(.051,.74));
    float line=uv.y*.083+wash*.34+flow*.37+id;
    float ring=cut(fract(line)-.49,.026)*smoothstep(-.33,.32,streak);
    float knot=field(uv*vec2(.006,.029));
    float split=cut(fract(line*.27)-.5,.013)*smoothstep(.10,.31,knot);
    float fine=clay?.18:.42;
    float tooth=smoothstep(.24,.46,chip+.48*streak);
    float rim=smoothstep(.46,.93,edge+.54*chip);
    float scuff=rim*smoothstep(-.18,.32,chip+wash+flow);
    float fiber=(.103*streak+.144*wash+.055*hair-.106*ring-.29*split)*fine;
    col+=vec3(1.,.90,.73)*(fiber+brush*.42+.025*floor(5.*flow)*.29);
    col+=vec3(.18,.15,.104)*(rim*.51+scuff*.78+tooth*.31);
    col-=vec3(.11,.061,.024)*smoothstep(.416,.56,-chip-.34*flow+.18*edge);
    glint=vec3(.10,.069,.041)*scuff;
    if(flatTile){
      float x=abs(vGrain.y);
      float crack=1.-smoothstep(.0,.013,abs(x+.005*chip));
      col*=1.-.32*smoothstep(.42,.5,x+.012*chip)-.24*crack;
      float lap=smoothstep(.17,.72,vGrain.x-4.5+.046*body);
      col*=mix(vec3(.74,.69,.73),vec3(1.038,1.047,1.081),lap);
      col+=vec3(.07,.058,.044)*smoothstep(.89,.98,vGrain.x-4.5+.07*chip);
      col+=vec3(.115,.068,.04)*smoothstep(.09,.39,chip)*cut(x-.027,.009);
      col+=vec3(.052,.035,.018)*smoothstep(.25,.44,flow+wash);
    }
  }else if(m==4){
    col=sampleRGB*vec3(1.007,.981,.89)+vec3(.013,.003,.009);
    float wash=field(q*.012)+body*.59+chip*.18;
    float broken=wash+.27*field(P.xz*.008)+.00038*(190.-P.y);
    float peel=smoothstep(.537,.574,broken);
    float bare=1.-smoothstep(.51,.685,sampleRGB.b);
    col+=vec3(.073,.095,.127)*(sampleRGB.g-.822)*2.66;
    col+=vec3(brush*.65+.039*wash);
    col-=vec3(.062,.08,.075)*bare;
    col=mix(col,vec3(.831,.613,.38)+brush*1.43,peel*.39);
    col+=vec3(.043,.033,.025)*cut(broken-.525,.011);
    col-=vec3(.046,.036,.028)*cut(broken-.583,.008);
    col-=vec3(.105,.143,.139)*(1.-smoothstep(109.,213.,P.y+32.*body));
  }else if(m==5){
    float warm=field(q*.019+id)+chip*.36;
    col=mix(vec3(.506,.421,.405),vec3(.683,.517,.38),smoothstep(-.24,.51,warm));
    vec3 rockDelta=sampleRGB-vec3(.587,.465,.381);
    vec3 tintedRock=vec3(.52,.451,.426)+rockDelta*vec3(1.13,1.087,1.03);
    col=mix(col,tintedRock,.79);
    col+=vec3(.111,.064,.012)*smoothstep(.135,.295,sampleRGB.r-sampleRGB.g+.084*chip);
    col+=vec3(brush*.72+planes*.041);
    col+=vec3(.187,.146,.098)*smoothstep(.37,.95,edge+.53*chip);
    col+=vec3(.07,.051,.034)*cut(body-.15,.014);
    col-=vec3(.101,.093,.071)*smoothstep(.40,.54,-chip);
  }else if(m==6||m==7){
    col=(m==7 ? vec3(.88,.552,.14) : vec3(.31,.25,.224))+brush;
    float shine=max(0.,dot(reflect(-normalize(vec3(.11,.7,1.1)),N),normalize(cameraPosition-.01*P)));
    glint=vec3(.88,.74,.51)*(pow(shine,15.)*.54+pow(shine,55.));
  }else if(m==8){
    float heat=1.-smoothstep(7.,65.,length(P.xy-vec2(163.,287.)));
    col=vec3(1.,.687,.161)+vec3(.42,.272,.226)*(body*.31+.31*N.z+.55*heat);
  }else if(m==9){
    float lush=field(P.xz*.017)+body*.64+chip*.43;
    lush+=.65*(1.-smoothstep(8.,140.,max(abs(P.x)-329.,abs(P.z)-425.)));
    lush-=.68*(1.-smoothstep(66.,144.,abs(P.x+91.)+body*48.))*step(392.,P.z);
    col=mix(vec3(.722,.511,.325),vec3(.474,.443,.135),smoothstep(.03,.29,lush));
    col+=vec3(brush*.79+.052*chip+.052*grain);
    col+=vec3(.081,.091,.016)*smoothstep(.31,.46,chip);
  }else if(m==10){
    col=mix(vec3(.275,.308,.048),vec3(.78,.79,.167),vGrain.x)+brush;
    col+=.055*vec3(vGrain.y);
  }else col=vec3(.172,.084,.046);
  col*=vTraits.z;

  float facing=dot(N,normalize(vec3(.47,.97,.66)));
  float sun=smoothstep(-.1,.67,facing)*shade;
  vec3 illum=vec3(.875,.844,.86)+.063*N.y+vec3(.155,.153,.14)*sun;
  if(m==4)illum+=vec3(.138,.155,.182);
  if(m==4)illum-=.098*abs(N.x);
  if(m==10)illum=mix(illum,vec3(.97),.57);
  float contact=smoothstep(.042,1.134,vCavity);
  illum*=1.-vec3(.395,.486,.508)*contact;
  vec3 result=col*illum+glint*(.26+.74*shade);
  if(m==3)result*=1.-.204*smoothstep(.2,.7,-N.y);
  float glow=length((P-vec3(163.,295.,430.))*vec3(1.,.94,1.21));
  result+=vec3(.34,.142,.01)*(1.-smoothstep(34.,98.,glow));
  return m==8 ? col : max(vec3(.004),result);
}
`

export function finish(geo,atlas) {
  cavities(geo)
  const mat=new THREE.MeshLambertMaterial({side:THREE.DoubleSide})
  mat.shadowSide=THREE.DoubleSide
  // The paint stage composes in sRGB and converts once before the output pass.
  const art=new THREE.Texture(atlas)
  art.flipY=false
  art.colorSpace=THREE.NoColorSpace
  art.needsUpdate=true
  mat.artwork=art
  mat.onBeforeCompile=shader=>{
    shader.uniforms.artwork={value:art}
    shader.vertexShader=shared+'attribute vec3 traits, grain; attribute float cavity;\n'+shader.vertexShader
      .replace('#include <project_vertex>',`
        #include <project_vertex>
        vLocation=position;vAtlas=uv;
        vTraits=traits;vGrain=grain;vCavity=cavity;
        // Gentle convergence towards the far eaves, keeping the orbit pivot fixed.
        gl_Position.xy*=34.5/max(10.,-mvPosition.z);
        gl_Position.x+=.43*projectionMatrix[0].x;
      `)
    shader.fragmentShader=shared+shader.fragmentShader
      .replace('void main() {',paint+'\nvoid main() {')
      .replace('#include <opaque_fragment>',`
        vec3 worldN=inverseTransformDirection(normal,viewMatrix);
        vec3 facet=normalize(cross(dFdx(vLocation),dFdy(vLocation)));
        worldN=normalize(mix(worldN,facet,abs(vTraits.x-5.) < .25 ? .87 : .51));
        vec3 painted=finishPaint(worldN,getShadowMask());
        outgoingLight=sRGBTransferEOTF(vec4(painted,1.)).rgb;
        #include <opaque_fragment>
      `)
  }
  return mat
}

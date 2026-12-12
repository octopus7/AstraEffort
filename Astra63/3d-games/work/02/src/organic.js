import {membrane,frond} from './film.js'

// The floor and scenery read the same mip-filtered noise and heartbeat.
// Keep the colours and normals from the low-poly meshes, including their
// depth and shadow passes. Nothing here is applied to actors or warnings.
const trees=`
  vec2 bark=vec2(X.x+.69*X.z,X.y*.24);
  float swirl=g(bark*.81)+.21*sin(X.y*1.8+X.z);
  vec2 strip=bark*vec2(5.1,1.2)+vec2(1.93*swirl,0.);
  float wall=g(strip),cracks=g(strip*vec2(3.3,2.7)+wall);
  float flecks=g(vec2(X.x+X.y*.62,X.z-X.y)*9.);
  float pads=g(vec2(X.x+.3*X.z,X.y+.5*X.z)*1.36);
  float margin=abs(leaf.y*2.-1.);
  float visible=1.-smoothstep(.011,.051,max(fwidth(leaf.x),fwidth(leaf.y)));
  float nearDetail=1.-smoothstep(6.,21.,length(cameraPosition-X));
  vec2 pore=vec2(X.x-.83*X.y+.44*X.z,X.z+.57*X.y);
  float speck=g(pore*43.);
  if(leaf.x>0.){
    vec3 ribs=texture2D(tissueMap,leaf).rgb*visible*nearDetail;
    ribs.b*=smoothstep(.31,.73,pads+.19*flecks);
    float shine=pow(max(dot(reflect(-V,N),normalize(vec3(-.54,.71,-.44))),0.),8.);
    outgoingLight*=.42+.54*flecks+.57*leaf.x-.17*margin+.28*nearDetail*(speck-.5);
    outgoingLight*=1.-.76*ribs.r;
    outgoingLight+=vec3(.087,.163,.14)*shine*(speck+.28)*nearDetail;
    outgoingLight+=vec3(.17,.29,.069)*ribs.g*(.66+.67*pads);
    outgoingLight+=vec3(.27,.52,.63)*ribs.b*(.68+shine+speck);
    outgoingLight+=vec3(.037,.093,.108)*pow(max(0.,1.-abs(dot(N,V))),3.)*pads;
  }else if(leaf.y>0.){
    float around=(255.*leaf.y-1.)/254.;
    float knots=g(pore*1.4);
    float phase=around*128.+3.15*knots+.75*sin(X.y*3.+X.z*1.8)+.31*flecks;
    float grain=g(vec2(phase,.64*X.x+X.y+.45*X.z));
    float splits=g(vec2(phase*2.+grain,dot(X,vec3(2.3,-1.7,1.7))));
    float ridge=.55+.45*sin(phase*.638+grain*.86);
    float crack=smoothstep(.17,.65,grain*.57+splits*.26+.17*ridge);
    float velour=g(pore*16.+2.9*pads);
    float moss=smoothstep(.43,.69,.44*pads+.16*flecks+.13*speck+.11*knots+.16*velour-X.y*.052+.144);
    float flake=g(vec2(4.4*phase,8.*(X.y+.26*X.x+.38*X.z))+.75*velour);
    float groove=smoothstep(.38,.72,.49*flake+.33*splits+.18*speck);
    vec3 wetN=normalize(N+vec3(.12*(flake-.5),.25*(grain-.5),.19*(splits-.5)));
    float sheen=pow(max(0.,dot(reflect(-V,wetN),normalize(vec3(-.71,.68,-.34)))),18.);
    float edge=pow(max(0.,1.-abs(dot(N,V))),3.);
    outgoingLight*=vec3(.76,.95,1.13)*(.19+crack*(.24+.85*splits+.41*ridge))*(.63+.93*groove);
    outgoingLight+=vec3(.25,.41,.48)*(sheen+.26*edge)*crack*(.23+speck+.55*groove);
    vec3 matting=vec3(.061,.135,.014)*(.13+1.35*speck+.69*velour);
    matting+=vec3(.13,.21,.015)*smoothstep(.56,.87,.6*velour+.4*flecks);
    outgoingLight=mix(outgoingLight,matting,moss*.94);
  }else{
    float trunk=smoothstep(.39,.60,diffuseColor.r/diffuseColor.g);
    float crevice=smoothstep(.18,.62,wall*.68+cracks*.32);
    float moss=smoothstep(.45,.85,.64*pads+.36*flecks-.073*X.y+.18);
    vec3 wood=outgoingLight*vec3(1.47,.95,.78)*(.24+crevice*(.36+cracks*1.06));
    float wet=pow(max(dot(reflect(-V,N),normalize(vec3(-.6,.7,.36))),0.),6.);
    wood+=vec3(.11,.21,.21)*wet*crevice*cracks;
    outgoingLight=mix(outgoingLight*(.56+.89*flecks),wood,trunk);
    outgoingLight+=vec3(.048,.137,.016)*moss*(.32+flecks);
  }
`

const shell=`
  vec2 uvS=vec2(X.x*.62+X.z,X.y-.43*X.x);
  float lump=g(uvS*1.6);
  float thread=uvS.x*2.6+uvS.y*.33+lump*.43+.64*sin(uvS.y*2.7+.67*uvS.x);
  float ridge=g(vec2(thread*3.3,uvS.y*1.5));
  float line=abs(fract(thread+.22*ridge)-.5);
  float strand=(1.-smoothstep(.02,.112,line))*(1.-smoothstep(.15,.61,fwidth(thread)));
  float sheen=pow(max(0.,dot(reflect(-V,N),normalize(vec3(-.39,.81,.58)))),9.);
  float rim=pow(max(0.,1.-abs(dot(N,V))),2.);
  float pump=.5+.5*sin(pulse+X.z-.95*X.y);
`
const sacs=shell+`
  float light=signal*(.62+pump*.55);
  if(leaf.x>0.){
    vec2 uvP=vec2((leaf.x*255.-1.)/254.,leaf.y);
    vec3 mask=texture2D(tissueMap,uvP).rgb;
    float flecks=g(uvP*vec2(128.,51.));
    float inner=pow(max(0.,dot(N,V)),3.)*(1.-smoothstep(.74,1.,uvP.y));
    float fill=smoothstep(.16,.79,uvP.y+.17*ridge);
    float flash=.5+.5*sin(pulse-uvP.y*6.3+X.z*.58);
    float spark=pow(max(0.,dot(reflect(-V,N),normalize(vec3(-.25,.92,.32)))),42.);
    outgoingLight*=vec3(.49,.19,.49)*(.13+.66*fill)*(.24+light)*(.43+lump*.64+flecks*.26);
    outgoingLight+=vec3(.82,.062,.159)*light*inner*(.45+lump*.8+flash*.3);
    outgoingLight=mix(outgoingLight,vec3(.061,.003,.046)*(.22+light),.94*mask.r);
    outgoingLight+=vec3(.52,.039,.216)*signal*(.11+flash*flash)*mask.g;
    outgoingLight+=vec3(.75,.24,.46)*light*rim;
    outgoingLight+=vec3(1.,.66,.83)*(1.28*spark+.45*sheen+.63*mask.b)*(.48+flecks);
  }else outgoingLight*=.22+light*(.43+.77*ridge);
`
const chitin=shell+`
  float lines=g(vec2(thread*13.,uvS.y*8.2));
  float skin=g(uvS*29.+lines*.72);
  outgoingLight*=.26+ridge*.64+lump*.39+.41*lines+.27*(skin-.5);
  outgoingLight+=vec3(.24,.006,.067)*signal*(.17+.83*pump)*strand;
  outgoingLight+=vec3(.38,.15,.34)*(sheen+.18*rim)*(.05+.6*ridge+.71*lines*skin);
`

export function organic(scene,forest){
  return scene.userData.palette.map((base,i)=>{
    if(forest&&i)return base
    const mat=base.clone()
    const head='varying vec3 worldPt,worldN;'+(forest||i?'varying vec2 leaf;':'')+'\n'
    let tex=i?membrane():null
    if(tex||forest)mat.addEventListener('dispose',()=>tex?.dispose())
    if(forest)mat.defaultAttributeValues={uv:[0,0]}
    mat.customProgramCacheKey=()=>forest?'bark':'chitin'+i
    mat.onBeforeCompile=s=>{
      Object.assign(s.uniforms,scene.userData.lighting.uniforms)
      if(forest&&!tex)tex=frond()
      if(tex)s.uniforms.tissueMap={value:tex}
      s.vertexShader=head+s.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        worldPt=(modelMatrix*vec4(position,1.)).xyz;
        worldN=mat3(modelMatrix)*normal;
        ${forest||i?'leaf=uv;':''}`)
      s.fragmentShader=head+`
        uniform sampler2D grainMap,tissueMap;
        uniform float signal,pulse;
        float g(vec2 p){return texture2D(grainMap,p/128.).r;}
      `+s.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 X=worldPt,N=normalize(worldN),V=normalize(cameraPosition-X);
        ${forest?trees:i?sacs:chitin}
        #include <opaque_fragment>`)
    }
    return mat
  })
}

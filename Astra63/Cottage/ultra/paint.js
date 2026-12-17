// Direct surface painting in object space. Each module supplies only coordinates,
// vertex tints and short-range occlusion. There are no material samplers.
import * as THREE from 'three';

const common = /* glsl */`
varying vec3 point;
varying vec2 grain;
varying float occlusion;
varying float bevelDistance;

float hash21(vec2 p) {
    vec3 h=fract(p.xyx*vec3(.1031,.1030,.0973));
    h+=dot(h,h.yzx+33.33);
    return fract((h.x+h.y)*h.z);
}
float noise2(vec2 p) {
    vec2 a=floor(p), b=fract(p);
    b=b*b*(3.-2.*b);
    return mix(mix(hash21(a),hash21(a+vec2(1,0)),b.x),
               mix(hash21(a+vec2(0,1)),hash21(a+1.),b.x),b.y);
}
// Triangular lattice gives the dry, broken borders of the short brush strokes.
float planes(vec2 p) {
    p.x+=.36*p.y;
    vec2 a=floor(p), b=fract(p);
    float h=step(b.y,b.x);
    return dot(vec3(hash21(a),hash21(a+vec2(h,1.-h)),hash21(a+1.)),
               vec3(1.-max(b.x,b.y),abs(b.x-b.y),min(b.x,b.y)));
}
float broken(vec2 p) {
    return planes(p)*.56+planes(p*2.32+4.)*.27+planes(p*5.31+7.)*.17;
}
float band(float x,float lo,float hi,float fade) {
    return smoothstep(lo-fade,lo+fade,x)-smoothstep(hi-fade,hi+fade,x);
}
float splotch(vec2 p,vec2 ctr, vec2 r) {
    return 1.-length((p-ctr)/r);
}
`;

const brush = {
  timber: /* glsl */`
    vec2 g=grain*vec2(.79,.69);
    vec2 broad=vec2(g.x*.95,g.y*3.8);
    // A little curl and runout, with the finer fibres following the same bends.
    float curl=(noise2(broad)-.5)*.104+(planes(broad*vec2(2.,1.45))-.5)*.026;
    g.y+=curl;
    float stain=broken(g*vec2(1.43,8.));
    float fibre=broken(g*vec2(3.,27.));
    float hatch=planes(g*vec2(9.,65.));
    float wash=broken(g*vec2(3.,8.)+55.);
    float dye=(stain-.5)*.61+(fibre-.5)*.49+(wash-.5)*.33+(hatch-.5)*.256;
    float ring=g.y*8.+.44*noise2(g*vec2(1.,6.))+.2*fibre;
    float scratch1=fract(ring);
    float scratch2=fract(ring*.56+4.*wash*.15);
    float wear=planes(g*vec2(4.,6.));
    float cut=band(scratch1,.13,.24,.042)*smoothstep(.42,.66,wear);
    float glint=band(scratch1,.26,.39,.046)*smoothstep(.45,.69,wear);
    cut+=band(scratch2,.04,.105,.04)*smoothstep(.46,.73,stain);
    glint+=band(scratch2,.12,.20,.05)*smoothstep(.45,.8,stain);
    float fleck=smoothstep(.719,.817,hatch)*smoothstep(.5,.79,stain);
    diffuseColor.rgb*=max(.32,1.+dye-.481*cut+.384*glint);
    diffuseColor.rgb+=vec3(.15,.092,.037)*(glint*.29+fleck*.65);
    float stroke=planes(g*vec2(2.3,10.2))*.42+stain*.43+wash*.15;
    diffuseColor.rgb*=.914+.142*smoothstep(.496,.51,stroke);
    diffuseColor.rgb+=vec3(.063,.036,.012)*band(stroke,.55,.575,.018);
    float rimNoise=bevelDistance+.59*(hatch-.5)+.42*(wear-.5);
    float edgeCatch=band(rimNoise,.626,.927,.09)*smoothstep(.282,.625,stain);
    diffuseColor.rgb+=vec3(.174,.103,.043)*edgeCatch;
    diffuseColor.rgb*=1.-.26*band(rimNoise,.91,1.19,.085)*smoothstep(.473,.73,stain);
    float rebate=length(vec2(point.x+1.02,max(point.y-3.505,0.)));
    if(point.z>3.78 && point.z<3.93 && rebate<1.18){
      diffuseColor.rgb*=mix(vec3(.39,.306,.215),vec3(1.),smoothstep(0.,.196,1.19-rebate));
    }
  `,
  fired: /* glsl */`
    vec2 g=grain*vec2(.76,.89);
    float swath=broken(g*3.);
    vec2 d=g+vec2(.02, .04)*(swath-.5);
    float dry=planes(d*vec2(12.,28.)+.5);
    float wash=broken(d*vec2(5.,9.));
    float worn=planes(g*vec2(21.,57.));
    float flake=smoothstep(.68,.72,swath*.4+.38*wash+dry*.22);
    float glaze=smoothstep(.42,.47,wash);
    diffuseColor.rgb*=.90+(swath-.5)*.81+(wash-.5)*.58+(dry-.5)*.18+.105*glaze+.112*(worn-.5);
    diffuseColor.rgb+=vec3(.13,.067,.028)*(flake+smoothstep(.86,.93,worn));
    float clayRim=band(bevelDistance+.52*(dry-.5),.42,.94,.08);
    diffuseColor.rgb+=vec3(.201,.098,.041)*clayRim*smoothstep(.32,.718,swath);
    diffuseColor.rgb*=vec3(.906,.957,1.097);
  `,
  stone: /* glsl */`
    vec2 g=grain*.747;
    float fleck=planes(g*35.);
    float n=broken(g*4.);
    float br=planes(g*13.+n*.5);
    float big=planes(g*2.+12.);
    float m=br*.228+n*.451+big*.321;
    float vein=smoothstep(.495,.536,m);
    float ridge=band(m,.54,.575,.015)*smoothstep(.48,.86,br);
    diffuseColor.rgb*=.9+(m-.5)*.822+(fleck-.5)*.367+vein*.126;
    diffuseColor.rgb+=vec3(.119,.081,.042)*ridge;
    diffuseColor.rgb+=vec3(.068,.038,.012)*smoothstep(.56,.72,n);
    diffuseColor.rgb+=vec3(.10,.071,.039)*smoothstep(.83,.89,fleck);
    float chip=bevelDistance+(br-.5)*.36+(fleck-.5)*.293;
    diffuseColor.rgb+=vec3(.181,.109,.057)*band(chip,.56,.80,.074)*smoothstep(.32,.58,n);
    diffuseColor.rgb+=vec3(.013,.021,.04)*smoothstep(.35,.57,1.-n);
    float low=1.-smoothstep(.02,.51,point.y+.3*(m-.5));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.20,.153,.043),low*smoothstep(.3,.64,br)*.65);
  `,
  lime: /* glsl */`
    vec2 g=grain*.631;
    vec2 d=vec2(g.x-.47*g.y,g.y);
    float a=broken(d*vec2(3.4,2.));
    float b=planes(d*vec2(6.1,4.8)+.5);
    float c=planes(d*vec2(14.,11.)+b*.2);
    float speck=planes(d*vec2(42.,40.));
    float flecks=.44*a+.28*b+.18*c+.10*speck;
    float wash=smoothstep(.48,.505,flecks);
    diffuseColor.rgb*=1.226+.184*wash+(flecks-.5)*1.07+.157*(speck-.5);
    // Stipple a narrow penumbra where lime meets the raised jambs and sash.
    float contact=point.y-1.45;
    if(abs(point.x)<3.49){
      contact=min(contact,3.26-abs(point.x));
      if(point.z>3.){
        float arch=length(vec2(point.x+1.02,max(point.y-3.505,0.)))-1.659;
        vec2 offset=abs(point.xy-vec2(1.955,3.52))-vec2(.921,1.047);
        contact=min(contact,min(arch,length(max(offset,vec2(0.)))));
        contact=min(contact,abs(point.y-5.60)-.327);
        if(point.y>5.68)contact=min(contact,abs(point.x+.266)-.365);
      }
    }else{
      contact=min(contact,3.12-abs(point.z));
    }
    diffuseColor.rgb*=mix(vec3(.55,.453,.359),vec3(1.),smoothstep(-.038,.231,contact+.08*(flecks-.5)));
    // Patches deliberately cluster by the damp sill, the door and the corners.
    vec2 p=vec2(abs(point.x)>3.49?point.z:point.x,point.y);
    float field=max(max(splotch(p,vec2(1.25,1.43),vec2(.62,.35)),
                        splotch(p,vec2(-2.86,1.59),vec2(.28,.46))),
                    max(splotch(p,vec2(3.29,3.02),vec2(.32,.26)),
                        splotch(p,vec2(.49,3.81),vec2(.20,.22))));
    field=max(field,splotch(p,vec2(-1.25,6.38),vec2(.33,.23)));
    float edge=field+(a-.5)*1.47+(b-.5)*.63+(c-.5)*.59+(speck-.5)*.36;
    vec3 exposed=vec3(.55,.266,.097)*(.58+flecks*.84);
    exposed+=vec3(.142,.083,.019)*smoothstep(.48,.54,b);
    float peel=smoothstep(.28,.34,edge);
    diffuseColor.rgb=mix(diffuseColor.rgb,exposed,peel);
    diffuseColor.rgb*=1.-.42*band(edge,.34,.49,.047);
    diffuseColor.rgb+=vec3(.20,.176,.11)*band(edge,.175,.29,.034);
  `,
  earth: /* glsl */`
    vec2 g=point.xz;
    float a=broken(g*2.05);
    float b=broken(g*4.2);
    float c=planes(g*10.);
    float dust=planes(g*30.);
    float mixf=.44*a+.24*b+.22*c+.10*dust;
    float path=1.-smoothstep(.77,1.88,abs(g.x+1.+.28*sin(g.y*2.)+.36*(b-.5)));
    path*=smoothstep(3.4,4.45,g.y);
    float field=min(max(abs(g.x)-3.8,abs(g.y)-3.8),1.8);
    float clearance=.146*field+.52*path;
    float lawn=smoothstep(.34,.49,mixf-clearance+.12);
    vec3 dirt=mix(vec3(.344,.153,.058),vec3(.655,.333,.126),smoothstep(.28,.70,mixf));
    vec3 grass=mix(vec3(.189,.146,.023),vec3(.343,.312,.039),smoothstep(.43,.7,mixf));
    diffuseColor.rgb*=mix(dirt,grass,lawn);
    diffuseColor.rgb*=(.83+.41*(dust-.5)+.24*(c-.5)+.166*(smoothstep(.50,.53,b)-.5));
  `,
  leaves: /* glsl */`
    diffuseColor.rgb*=.9+planes(grain*vec2(15.,36.))*.2;
  `,
  glass: /* glsl */`
    float light=.59+.41*broken(grain*6.);
    float lip=1.-smoothstep(.2,3.1,bevelDistance);
    diffuseColor.rgb*=vec3(1.,1.-.32*lip,1.-.48*lip);
    diffuseColor.rgb*=light;
  `
};

export function finish(kind) {
  if (kind==='iron'||kind==='gold') {
    return new THREE.MeshStandardMaterial({vertexColors:true,roughness:kind==='gold' ? .34:.49,metalness:kind==='gold' ? .58:.30});
  }
  const mat=new THREE.MeshLambertMaterial({
    vertexColors:true,side:kind==='leaves'?THREE.DoubleSide:THREE.FrontSide
  });
  mat.customProgramCacheKey=()=>kind;
  mat.onBeforeCompile=(shader)=>{
    shader.vertexShader=`
      attribute float ao;
      attribute float rim;
      varying vec3 point;
      varying vec2 grain;
      varying float occlusion;
varying float bevelDistance;
    `+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        point=position;
        grain=uv;
        occlusion=ao;
        bevelDistance=rim;
    `);
    shader.fragmentShader=common+shader.fragmentShader
      .replace('#include <color_fragment>',`
          #include <color_fragment>
          ${brush[kind]}
      `)
      .replace('#include <normal_fragment_begin>',`
          #include <normal_fragment_begin>
          vec3 flatN=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));
          normal=normalize(mix(normal,flatN,${kind==='stone'?'0.85':kind==='earth'?'0.12':'0.53'}));
      `)
      .replace('#include <opaque_fragment>',kind==='glass'?`
          outgoingLight=diffuseColor.rgb*1.08;
          #include <opaque_fragment>
      `:`
          float aoWeight=clamp(occlusion,.117,1.);
          outgoingLight*=mix(vec3(.082,.025,.012),vec3(1.),vec3(aoWeight,aoWeight*aoWeight*.40+aoWeight*.60,aoWeight*aoWeight*.54+aoWeight*.46));
          vec3 delta=(point-vec3(1.97,3.46,3.68))*vec3(1.,.97,1.8);
          float amber=exp(-2.45*dot(delta,delta));
          outgoingLight+=vec3(1.,.207,.014)*amber*.225;
          ${kind==='leaves'?'outgoingLight=outgoingLight*.66+diffuseColor.rgb*.53;':''}
          #include <opaque_fragment>
      `);
  };
  return mat;
}

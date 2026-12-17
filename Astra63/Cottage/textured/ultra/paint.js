// Atlas albedo, carved edge wear and contact shading. Only the timber, wall,
// clay and masonry materials use a sampler.
import * as THREE from 'three';

const quadrant={
  timber:'vec2(0.,0.)', lime:'vec2(1.,0.)', fired:'vec2(0.,1.)', stone:'vec2(1.,1.)'
};
const blendInputs=/* glsl */`
  varying vec3 stockUV;
  varying vec3 coverage;
`;
const atlasFunctions=/* glsl */`
  // Leave a guard band and cap filter footprints inside each 627px quadrant.
  // Gradients stay in the original UVs, so no seam or mip jump from wrapping.
  vec3 swatch(sampler2D sheet,vec2 cell,vec2 st) {
    vec2 q=.5*(cell+.048+.904*clamp(st,0.,1.));
    vec2 dx=dFdx(q),dy=dFdy(q);
    float cap=min(1.,.0058/max(.000001,max(length(dx),length(dy))));
    return textureGrad(sheet,q,dx*cap,dy*cap).rgb;
  }
  // Use the measured mean in each quadrant to preserve the timber species,
  // clay firing colour or stone tint already chosen for an individual piece.
  vec3 tones(vec3 readout,vec3 average,float chroma,float gain) {
    vec3 rgb=readout/average;
    vec3 neutral=vec3(dot(rgb,vec3(.56,.37,.07)));
    return mix(vec3(1.),clamp(mix(neutral,rgb,chroma),.19,2.64),gain);
  }
`;
// Very shallow relief recovered from the filtered pigment, without a second
// image or offset samples. Clamp the slope at steep silhouettes.
function brushRelief(kind) {
  const height={timber:.0065,stone:.0078,lime:.0105,fired:.012}[kind];
  if(!height)return '';
  return /* glsl */`
    float relief=${height}*dot(pigment,vec3(1.38,.95,.11));
    vec3 du=dFdx(-vViewPosition),dv=dFdy(-vViewPosition);
    vec3 orthoU=cross(dv,normal),orthoV=cross(normal,du);
    float det=dot(du,orthoU);
    vec3 grad=(dFdx(relief)*orthoU+dFdy(relief)*orthoV)*sign(det)/max(abs(det),.000001);
    normal=normalize(normal-grad*min(1.,.177/max(length(grad),.0001)));
  `;
}
function samplePaint(kind){
  if(kind==='lime')return /* glsl */`
    // One elevation per wall. The transitions are under the corner timbers.
    vec2 wh=point.z>0.?vec2(.5+point.x/7.51,(9.66-point.y)/8.92):
                       vec2(.5-point.x/7.83,(8.54-point.y)/8.09);
    if(abs(point.x)>3.49){
      wh=point.x>0.?vec2(.5+point.z/7.39,(5.97-point.y)/6.82):
                     vec2(.5-point.z/7.43,(6.37-point.y)/6.18);
    }
    vec3 pigment=swatch(map,${quadrant.lime},wh);
  `;
  if(!quadrant[kind])return '';
  return /* glsl */`
    vec3 w=coverage*coverage;
    w/=max(.0001,w.x+w.y+w.z);
    vec2 cell=${quadrant[kind]};
    vec3 pigment=swatch(map,cell,stockUV.yz)*w.x
                +swatch(map,cell,stockUV.xz)*w.y
                +swatch(map,cell,stockUV.xy)*w.z;
  `;
}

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
    vec2 g=grain;
    // The long axis of the board is always the horizontal axis of the oak.
    vec3 oak=tones(pigment,vec3(.564,.155,.0195),.365,.761);
    float worn=planes(g*vec2(5.,17.));
    float fleck=planes(g*vec2(16.,49.));
    float stain=planes(g*vec2(1.6,6.));
    diffuseColor.rgb*=oak*(1.+.088*(worn-.5)+.067*(fleck-.5));
    float rimNoise=bevelDistance+.48*(fleck-.5)+.26*(worn-.5);
    float edgeCatch=band(rimNoise,.62,.94,.115)*smoothstep(.28,.651,stain);
    diffuseColor.rgb+=vec3(.214,.133,.055)*edgeCatch;
    diffuseColor.rgb*=1.-.207*band(rimNoise,.918,1.19,.092)*smoothstep(.44,.75,stain);
    // Long tapered splits in the most exposed fibres have a dark inner
    // edge and a narrow golden lip on the side of the torn grain.
    float ribbon=planes(g*vec2(1.25,6.5));
    float cambium=fract(4.1*g.y+.19*stain+.23*ribbon+.055*worn);
    float opening=smoothstep(.427,.723,planes(g*vec2(1.42,4.17)+11.));
    float incised=band(cambium,.145,.146+.121*opening,.043);
    float glint=band(cambium,.147+.127*opening,.214+.131*opening,.034);
    diffuseColor.rgb*=1.-.56*incised*opening;
    diffuseColor.rgb+=vec3(.226,.133,.041)*opening*glint;
    float rebate=length(vec2(point.x+1.02,max(point.y-3.505,0.)));
    if(point.z>3.78 && point.z<3.93 && rebate<1.18){
      diffuseColor.rgb*=mix(vec3(.39,.306,.215),vec3(1.),smoothstep(0.,.196,1.19-rebate));
    }
  `,
  fired: /* glsl */`
    vec3 clay=tones(pigment,vec3(.563,.0806,.0195),.231,.93);
    float swath=planes(grain*3.1);
    float dry=planes(grain*vec2(9.,16.));
    float scratch=planes(grain*vec2(23.,42.));
    diffuseColor.rgb*=clay*vec3(.88,.961,1.133);
    diffuseColor.rgb*=1.+.234*(swath-.5)+.142*(dry-.5);
    float clayRim=band(bevelDistance+.5*(dry-.5),.39,.97,.087);
    diffuseColor.rgb+=vec3(.253,.134,.059)*clayRim*smoothstep(.29,.73,swath);
    diffuseColor.rgb+=vec3(.18,.068,.024)*smoothstep(.811,.919,scratch)*smoothstep(.53,.74,dry);
  `,
  stone: /* glsl */`
    vec3 rock=tones(pigment,vec3(.334,.195,.121),.83,.89);
    vec2 g=grain*.75;
    float fleck=planes(g*31.);
    float n=planes(g*3.);
    float br=planes(g*12.);
    float chip=bevelDistance+(br-.5)*.31+(fleck-.5)*.34;
    diffuseColor.rgb*=rock*(1.031+.194*(fleck-.5));
    diffuseColor.rgb+=vec3(.267,.181,.095)*band(chip,.56,.847,.061)*smoothstep(.3,.57,n);
    diffuseColor.rgb+=vec3(.013,.020,.035)*smoothstep(.37,.59,1.-n);
    float low=1.-smoothstep(.02,.51,point.y+.35*(n-.5));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.20,.153,.043),low*smoothstep(.26,.71,br)*.62);
  `,
  lime: /* glsl */`
    vec3 plaster=tones(pigment,vec3(.848,.647,.412),.75,1.07);
    vec2 g=grain*.631;
    vec2 d=vec2(g.x-.47*g.y,g.y);
    float a=broken(d*vec2(3.4,2.));
    float b=planes(d*vec2(6.1,4.8)+.5);
    float c=planes(d*vec2(14.,11.)+b*.2);
    float speck=planes(d*vec2(42.,40.));
    float flecks=.44*a+.28*b+.18*c+.10*speck;
    diffuseColor.rgb*=plaster*(1.291+.49*(flecks-.5)+.097*(speck-.5));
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
    field=max(field,splotch(p,vec2(-1.73,6.14),vec2(.271,.157)));
    float edge=field-.174+(a-.5)*1.47+(b-.5)*.63+(c-.5)*.59+(speck-.5)*.36;
    vec3 exposed=vec3(.55,.266,.097)*(.58+flecks*.84);
    exposed+=vec3(.142,.083,.019)*smoothstep(.48,.54,b);
    float peel=smoothstep(.28,.34,edge);
    diffuseColor.rgb=mix(diffuseColor.rgb,exposed*plaster,peel*.727);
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

export function finish(kind,paint) {
  if (kind==='iron'||kind==='gold') {
    return new THREE.MeshStandardMaterial({vertexColors:true,roughness:kind==='gold' ? .34:.49,metalness:kind==='gold' ? .58:.30});
  }
  const mapped=kind in quadrant;
  const projected=mapped&&kind!=='lime';
  const mat=new THREE.MeshLambertMaterial({
    map:mapped?paint:null,
    vertexColors:true,side:kind==='leaves'?THREE.DoubleSide:THREE.FrontSide
  });
  mat.customProgramCacheKey=()=>kind;
  mat.onBeforeCompile=(shader)=>{
    shader.vertexShader=`
      ${projected?'attribute vec3 stock; attribute vec3 axes;'+blendInputs:''}
      attribute float ao;
      attribute float rim;
      varying vec3 point;
      varying vec2 grain;
      varying float occlusion;
      varying float bevelDistance;
    `+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        ${projected?'stockUV=stock;coverage=axes;':''}
        point=position;
        grain=uv;
        occlusion=ao;
        bevelDistance=rim;
    `);
    shader.fragmentShader=common+(mapped?atlasFunctions:'')+(projected?blendInputs:'')+shader.fragmentShader
      .replace('#include <map_fragment>',samplePaint(kind))
      .replace('#include <color_fragment>',`
          #include <color_fragment>
          ${brush[kind]}
      `)
      .replace('#include <normal_fragment_begin>',`
          #include <normal_fragment_begin>
          vec3 flatN=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));
          normal=normalize(mix(normal,flatN,${kind==='stone'?'0.85':kind==='earth'?'0.12':'0.53'}));
          ${brushRelief(kind)}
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

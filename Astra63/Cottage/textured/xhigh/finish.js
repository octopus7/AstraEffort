import * as THREE from 'three';

// A matte gouache finish. All color mixing here is in display-referred RGB,
// so the small highlights on cut edges keep their warm pigment.
export function finish(atlas) {
  // The shader works in display RGB. Keep these samples in the same space.
  const paintAtlas = new THREE.Texture(atlas);
  paintAtlas.colorSpace=THREE.NoColorSpace;
  paintAtlas.flipY=false;
  paintAtlas.minFilter=THREE.LinearMipmapLinearFilter;
  paintAtlas.magFilter=THREE.LinearFilter;
  paintAtlas.anisotropy=2;
  paintAtlas.needsUpdate=true;
  const material = new THREE.ShaderMaterial({
    uniforms: {
      swatches:{ value:paintAtlas },
      atlasPixel:{ value:new THREE.Vector2(1/atlas.naturalWidth,1/atlas.naturalHeight) }
    },
    side:THREE.DoubleSide,
    vertexShader:`
      attribute vec4 pigment;
      attribute vec4 brush;
      attribute float sky;
      varying vec3 P,N;
      varying vec4 C,B;
      varying float ambient;
      void main(){
        P=position;
        N=normal;
        C=pigment;
        B=brush;
        ambient=sky;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }
    `,
    fragmentShader:`
      uniform sampler2D swatches;
      uniform vec2 atlasPixel;
      varying vec3 P,N;
      varying vec4 C,B;
      varying float ambient;
      float sat(float x){return clamp(x,0.,1.);}
      float rnd(vec2 p){
        vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
        q+=dot(q,q.yzx+33.33);
        return fract((q.x+q.y)*q.z);
      }
      // Split a skew lattice into irregular triangular strokes. Some pigment
      // sits flat across each triangle, some is blended between its corners.
      float dab(vec2 p){
        p=mat2(.91,-.36,.48,.82)*p;
        vec2 a=floor(p), b=fract(p);
        vec2 mid=b.x>b.y?vec2(1.,0.):vec2(0.,1.);
        float x=rnd(a), y=rnd(a+mid), z=rnd(a+1.);
        float v=x*(1.-max(b.x,b.y))+y*abs(b.x-b.y)+z*min(b.x,b.y);
        return mix(v,(x+y+z)*.33333,.29)-.5;
      }
      float paper(vec2 p){
        float a=dab(p);
        p=mat2(1.48,1.69,-1.69,1.48)*p;
        return a+.58*dab(p)+.34*dab(p*2.4)+.24*dab(p*5.1);
      }
      // Derivatives use continuous chart coordinates. Guard each quadrant on
      // all four sides and cap the mip footprint before neighboring dyes leak.
      vec3 samplePaint(vec2 chart,vec2 corner){
        vec2 dU=dFdx(chart)*.46/atlasPixel;
        vec2 dV=dFdy(chart)*.46/atlasPixel;
        dU*=min(.94,7.0/max(.00001,length(dU)));
        dV*=min(.94,7.0/max(.00001,length(dV)));
        vec2 fold=1.-abs(mod(chart,2.)-1.);
        vec2 uv=.5*corner+.02+.46*fold;
        return textureGrad(swatches,uv,dU*atlasPixel,dV*atlasPixel).rgb;
      }
      mat2 turn(float a){ return mat2(cos(a),sin(a),-sin(a),cos(a)); }
      float value(vec3 rgb){return dot(rgb,vec3(.26,.61,.13));}
      vec3 stonePaint(vec3 p,vec3 n,float seed){
        vec3 s=p*(.325+.047*sin(seed*9.52))+vec3(2.51,3.27,7.03)*seed;
        mat2 r=turn(.57*sin(seed*8.2));
        vec3 w=pow(abs(n),vec3(4.));
        w/=max(.001,w.x+w.y+w.z);
        return samplePaint(r*s.zy,vec2(1,1))*w.x+
               samplePaint(r*s.xz,vec2(1,1))*w.y+
               samplePaint(r*s.xy,vec2(1,1))*w.z;
      }
      float scar(vec2 uv, float seed){
        vec2 cell=floor(uv);
        float a=rnd(cell+seed);
        vec2 f=fract(uv)-.5;
        float h=f.y+.22*(a-.5);
        float width=.49-abs(h)*1.11;
        float d=f.x+(.44-a)*.52-.18*h-.31*h*h;
        d+=.06*dab(f*vec2(6.,14.)+cell);
        return smoothstep(-.006,.012,width*.115-abs(d))*smoothstep(.51,.82,a);
      }
      void main(){
        float id=C.a, seed=B.w;
        vec3 albedo=C.rgb;
        float gloss=0.;
        vec3 V=normalize(cameraPosition-P);
        vec3 ng=normalize(cross(dFdx(P),dFdy(P)));
        vec3 n=normalize(N);
        ng*=sign(dot(ng,n));
        float rock=step(1.5,id)*(1.-step(2.5,id));
        n=normalize(mix(n,ng,.50+.34*rock));
        // Broad lime walls keep the light soft across small trowel ridges.
        if(id>2.5&&id<3.5) {
          vec3 axis=abs(N.x)>.6?vec3(sign(N.x),0.,0.):vec3(0.,0.,sign(N.z));
          n=normalize(mix(n,axis,.41+.34*abs(axis.x)));
        }
        vec3 light=normalize(vec3(.45,.79,.52));
        float lambert=dot(n,light);
        float sun=sat(lambert);
        float edge=smoothstep(.61,1.,B.z);
        float glint=0.;
        vec2 surface=vec2(P.x+.71*P.z-.22*P.y,P.y+.49*P.z+.17*P.x);
        vec2 p=surface+vec2(4.3*seed,1.88*seed);
        float grain=rnd(floor(p*171.))-.5;
        float brush=paper(p*5.3);
        float rimLight=pow(1.-abs(dot(n,V)),4.);
        if(id<.5){
          vec3 oak=samplePaint(B.xy,vec2(0,0));
          vec2 w=B.yx*vec2(2.84,4.68)+seed;
          float streak=dab(w*vec2(18.,2.1));
          float line=dab(w*vec2(51.,5.3));
          float grainValue=value(oak)-.436;
          float strength=.91-.22*smoothstep(.06,.154,grainValue);
          albedo+=strength*(.823*(oak-vec3(.706,.357,.114))+.245*grainValue);
          albedo+=vec3(.017,.014,.004);
          albedo+=(.066*streak+.034*line+.053*brush+grain*.02)*vec3(1.,.94,.73);
          float cut=scar(w*vec2(2.65,1.35),seed);
          float lip=scar((w+vec2(.012,0.))*vec2(2.65,1.35),seed);
          albedo+=vec3(.138,.111,.048)*lip*(1.-cut);
          albedo*=1.-.31*cut;
          float flake=.65*streak+1.7*grainValue+.51*brush;
          glint+=edge*sat(.51+flake*1.89)*.237;
          albedo+=vec3(.057,.048,.032)*smoothstep(.194,.254,flake)*(.28+edge);
          gloss=.019;
        }else if(id<1.5){
          vec2 tile=B.xy-vec2(.5,.76);
          mat2 rotation=turn(.46*sin(seed*5.73));
          vec2 chart=rotation*tile*(.32+.049*cos(seed*5.19));
          chart+=vec2(.5)+.21*sin(vec2(3.87,5.16)*seed);
          vec3 clay=samplePaint(chart,vec2(0,1));
          float fired=value(clay)-.438;
          float run=dab(B.xy*vec2(7.,2.)+seed);
          float flake=run*.31+brush*.5+1.65*fired;
          albedo+=.95*(clay-vec3(.761,.312,.129))+.27*fired;
          albedo+=vec3(.99,.77,.59)*(.084*flake+.051*run+.016*grain);
          float scuff=smoothstep(.245,.345,clay.b+.05*run+.054*brush);
          float rub=smoothstep(.105,.127,edge*.118+flake*.082+.029*run);
          albedo+=vec3(.067,.048,.037)*rub;
          albedo+=vec3(.03,.04,.036)*scuff;
          glint+=edge*sat(.58+1.85*flake)*.274;
          gloss=.018;
        }else if(id<2.5){
          vec3 rockColor=stonePaint(P,normalize(N),seed);
          float quartz=value(rockColor)-.497;
          float mineral=paper(p*2.36);
          albedo+=.86*(rockColor-vec3(.557,.463,.392))+.21*quartz;
          albedo+=.074*brush+.062*mineral+.024*grain+vec3(.009,.012,.023);
          albedo+=vec3(.066,.047,.029)*smoothstep(.092,.141,quartz+.20*brush);
          glint+=edge*.313*sat(.38+1.24*brush+mineral+quartz)*(.56+.67*sun);
          gloss=.02;
        }else if(id<3.5){
          // Front and back share no visible seams across the split gables.
          // Local X is the horizontal coordinate on each of the four walls.
          vec2 chart;
          if(abs(N.z)>.6){
            chart=vec2(.5+.131*B.x,(9.45-B.y)*.114);
            if(P.z<0.)chart=vec2(1.-chart.x,.936-chart.y*.84);
          }else{
            chart=vec2(.53+.14*B.x,.067+(5.94-B.y)*.186);
            if(P.x<0.)chart=vec2(.961-chart.y,.10+.82*chart.x);
          }
          vec3 lime=samplePaint(chart,vec2(1,0));
          vec2 st=vec2(P.x+P.z,P.y);
          float wash=paper(st*2.26)+.74*brush;
          albedo+=1.12*(lime-vec3(.946,.812,.641));
          albedo+=vec3(.68,.91,1.)*(.077*wash+.027*grain-.013);
          float low=1.-smoothstep(1.3,2.5,P.y);
          float exposure=smoothstep(.368,.451,lime.r-lime.b+.018*brush+.027*low);
          float rim=smoothstep(.006,.041,fwidth(exposure))*(1.-exposure);
          albedo-=vec3(.067,.089,.096)*exposure;
          albedo+=rim*vec3(.055,.043,.035);
          float bare=paper(st*1.31+3.3)+.31*brush+.115*dab(st*39.)+.117*low;
          float island=smoothstep(.508,.538,bare);
          albedo=mix(albedo,vec3(.847,.604,.341)+.14*wash+.055*grain,island);
          albedo-=vec3(.154,.138,.111)*island*(1.-smoothstep(.536,.581,bare));
          float beside=abs(P.x);
          float h=5.09-.55*(3.12-P.z)/6.63;
          float join=max(0.,min(abs(beside-3.19)+max(0.,3.04-abs(P.z)),abs(P.y-h)));
          float occlude=.19*exp(-9.*join);
          if(P.z>3.03&&beside<3.37){
            vec2 arch=vec2(P.x+1.141,max(0.,P.y-3.524));
            float door=max(0.,length(arch)-1.66);
            vec2 gap=abs(P.xy-vec2(1.931,3.461));
            float window=length(max(vec2(0),gap-vec2(.93,1.012)));
            occlude+=.42*exp(-door*15.)+.36*exp(-window*12.);
            albedo+=vec3(.066,.06,.018)*(1.-smoothstep(4.74,5.4,P.y));
          }
          albedo*=1.071-occlude;
          albedo*=1.-.157*smoothstep(3.29,3.52,beside)*smoothstep(1.42,4.5,P.y);
        }else if(id<4.5){
          vec2 g=P.xz;
          float soil=paper(g*4.);
          float moss=paper(g*1.24)+.45*soil+.33*brush;
          float path=1.-smoothstep(.94,2.1,abs(g.x+1.12+.18*(g.y-4.2))+.45*soil);
          path*=smoothstep(3.8,4.63,g.y);
          float green=smoothstep(-.08,.21,moss+.11-path*.55);
          albedo=mix(vec3(.73,.514,.327),vec3(.545,.516,.193),green);
          albedo+=.16*soil+.11*brush+.068*grain;
          albedo+=vec3(.112,.081,.032)*smoothstep(.14,.21,soil);
        }else if(id<6.5){
          albedo+=.138*brush+.041*grain;
          gloss=id>5.5?.92:.4;
          glint+=edge*.16;
        }else if(id<7.5){
          vec2 win=vec2(P.x-1.91,P.y-3.47);
          vec3 pane=vec3(1.,.758,.207)+vec3(.015,.181,.15)*(1.-length(win)*1.39);
          pane+=.075*brush+.03*grain;
          gl_FragColor=vec4(pane*(.84+.22*ambient),1.);
          return;
        }else{
          albedo+=.095*brush+.04*grain; if(id<8.5)albedo*=1.26;
        }
        float ao=sat(ambient);
        vec3 shade=mix(vec3(.63,.57,.57),vec3(1.107,1.087,1.077),.28+.72*sun);
        shade+=vec3(.045,.046,.056)*n.y;
        shade+=vec3(.03,.05,.082)*sat(dot(n,normalize(vec3(-.62,.3,-.58))));
        shade*=mix(vec3(.294,.165,.121),vec3(1.084,1.086,1.071),pow(ao,.96));
        if(id>7.5&&id<8.5)shade=mix(shade,vec3(.865,.855,.786),.60);
        vec3 paint=albedo*shade+vec3(.012,.009,.007);
        paint+=glint*vec3(1.,.875,.62)*(.28+.85*sun)*ao;
        if(id<3.5)paint*=1.-rimLight*.12;
        if(id<.5 && P.z>3.15 && P.z<3.32 && abs(P.x+1.141)<1.227 && P.y<4.79){
          float relief=max(0.,1.214-length(vec2(P.x+1.141,max(0.,P.y-3.58))));
          paint*=1.-.4*exp(-relief*11.);
        }
        vec3 H=normalize(V+light);
        float spec=pow(sat(dot(n,H)),25.);
        paint+=vec3(1.,.92,.74)*gloss*spec*(ao+.1);
        if(id>5.5&&id<6.5)paint+=vec3(1.,.76,.31)*.24*pow(1.-sat(dot(n,V)),2.);
        vec3 gap=abs(P-vec3(1.91,3.47,3.42));
        gap.xy=max(gap.xy-vec2(.55,.54),vec2(0.));
        paint+=vec3(.516,.209,.014)*exp(-length(gap)*6.1);
        gl_FragColor=vec4(paint,1.);
      }
    `
  });
  material.addEventListener('dispose',()=>paintAtlas.dispose());
  return material;
}

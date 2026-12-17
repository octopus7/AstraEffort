import * as THREE from 'three';

// A matte gouache finish. All color mixing here is in display-referred RGB,
// so the small highlights on cut edges keep their warm pigment.
export function finish() {
  return new THREE.ShaderMaterial({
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
          vec2 w=B.xy+vec2(2.1,4.7)*seed;
          float bend=.032*dab(w*vec2(3.,2.))+.022*dab(w*vec2(9.,3.));
          vec2 knot=fract(w*vec2(1.8,.65))-.5;
          float center=exp(-dot(knot,knot)*57.);
          w.x+=bend+center*knot.x*.36;
          float streak=dab(w*vec2(16.,1.85));
          float line=dab(w*vec2(45.,4.));
          float fiber=dab(w*vec2(99.,8.));
          float wood=sin(w.x*84.+3.9*streak+1.65*line);
          float cut=scar(w*vec2(2.65,1.35),seed);
          float lip=scar((w+vec2(.012,0.))*vec2(2.65,1.35),seed);
          float split=scar(w*vec2(5.,.69),seed+3.6);
          float fade=sat(1.8-48.*fwidth(w.x));
          albedo+=(.12*streak+.079*line+.042*fiber+.086*brush+grain*.022-.041*center)*vec3(1.,.94,.73);
          albedo+=(.016*wood+.025*smoothstep(.91,1.,wood))*fade;
          albedo+=vec3(.16,.126,.067)*lip*(1.-cut);
          albedo*=1.-.38*cut-.23*split;
          float flake=streak+.31*line+.57*brush;
          glint+=edge*sat(.54+flake*1.39)*.234;
          albedo+=vec3(.071,.061,.029)*smoothstep(.22,.3,flake)*(.58+edge);
          albedo*=1.-.12*smoothstep(.39,.53,-flake);
          gloss=.018;
        }else if(id<1.5){
          vec2 w=B.xy+seed;
          float run=dab(w*vec2(8.,2.))+.56*dab(w*vec2(28.,4.));
          float flake=run*.44+brush;
          albedo+=vec3(.99,.77,.59)*(.116*flake+.081*run+.034*grain);
          float gap=scar(w*vec2(2.8,1.3),seed);
          albedo*=1.-.18*gap;
          glint+=edge*sat(.57+1.65*flake)*.24;
          albedo+=vec3(.09,.079,.034)*smoothstep(.29,.35,flake);
          gloss=.023;
        }else if(id<2.5){
          float mineral=paper(p*2.36);
          float vein=paper(p*13.);
          float lichen=smoothstep(.18,.32,mineral+.51*brush);
          albedo+=vec3(.086,.035,-.024)*lichen;
          albedo+=.131*brush+.093*mineral+.055*vein+grain*.046;
          albedo+=vec3(.065,.051,.047)*smoothstep(.19,.23,brush+vein*.37);
          glint+=edge*.26*sat(.41+1.4*brush+mineral)*(.62+.61*sun);
          gloss=.028;
        }else if(id<3.5){
          vec2 st=vec2(P.x+P.z,P.y);
          float plaster=paper(st*2.26);
          float wash=plaster+.74*brush;
          albedo+=vec3(.68,.91,1.)*(.124*wash+.039*grain-.027);
          albedo+=vec3(.05,.066,.07)*smoothstep(.135,.156,wash);
          // The warm clay scratch coat shows through a ragged lime edge.
          float low=1.-smoothstep(1.3,2.53,P.y);
          float bare=paper(st*1.31+3.3)+.31*brush+.115*dab(st*39.)+.13*low;
          float island=smoothstep(.465,.486,bare);
          float rim=smoothstep(.405,.454,bare)*(1.-island);
          albedo+=rim*vec3(.097,.102,.089);
          albedo=mix(albedo,vec3(.772,.526,.317)+.20*wash+.07*grain,island);
          albedo-=vec3(.18,.144,.13)*island*(1.-smoothstep(.498,.547,bare));
          albedo+=vec3(.07,.051,.03)*smoothstep(.066,.12,plaster)*.68;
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
          albedo*=1.061-occlude;
          albedo*=1.-.143*smoothstep(3.29,3.52,beside)*smoothstep(1.42,4.5,P.y);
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
        paint+=vec3(.50,.201,.018)*exp(-length(gap)*6.88);
        gl_FragColor=vec4(paint,1.);
      }
    `
  });
}

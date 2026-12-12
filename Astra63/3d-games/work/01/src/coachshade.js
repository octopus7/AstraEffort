// Car-space visibility for lacquered panels. The panorama contains
// the valley, but not the car. A ray can meet the rear window, the wing
// or either upright before reaching that panorama. All lengths are metres.
export const deckGL=`
  float strip(float a,float b,float height){
    vec2 u=vec2(a,b);
    vec2 extent=u*inversesqrt(u*u+height*height);
    return .5*(extent.y-extent.x);
  }
  // Projected GGX slope CDF across an edge. The reflected cone is about
  // twice as wide as the slope distribution at normal incidence.
  vec2 openEdge(float d,float t,vec2 angle){
    vec2 w=.004+t*angle;
    return .5+.5*d*inversesqrt(d*d+w*w);
  }
  // The aerial is thinner than the glossy lobe. Subtract two edge
  // integrals so its reflection fades out instead of turning into a wire.
  vec2 aerial(vec3 p,vec3 r,vec2 cone){
    vec2 k=vec2(.075,.542);
    vec2 o=p.xz-vec2(.5,.45)-(p.y-1.665)*k,v=r.xz-r.y*k;
    float t=max(0.,-dot(o,v)/max(.0001,dot(v,v)));
    float d=length(o+t*v),h=abs(p.y+t*r.y-1.932)-.267;
    return 1.-(openEdge(d+.0065,t,cone)-openEdge(d-.0065,t,cone))*(1.-openEdge(h,t,cone));
  }
  void crop(inout vec4 hit,float d,float v){
    float rate=max(abs(v),.0001);
    float t=d/rate;
    if(v<0.){if(t>hit.x)hit.xz=vec2(t,rate);}
    else if(-t<hit.y)hit.yw=vec2(-t,rate);
  }
  // Support planes along the rounded intake rows in panels.js. The two
  // active slopes turn the overlap along the ray into a surface distance.
  vec3 roofView(vec3 p,vec3 r,vec2 rough){
    vec2 cone=2.*rough*rough;
    vec2 pad=max(abs(p.xz-vec2(.5,.45))-vec2(.026,.037),0.);
    float ao=1.-.78*.00067/(.00067+dot(pad,pad));
    float rim=max(abs(p.x)+.18*p.z-.37,abs(p.z-.076)-.31);
    float rise=clamp(1.772-.208*p.z-p.y,.008,.11);
    ao*=1.-.61*(rise/(rise+2.2*max(rim,0.)))*smoothstep(.005,.065,rise);
    vec2 sky=aerial(p,r,cone);
    if(r.z<-.04){
      vec4 hit=vec4(0.,1.7,1.,1.);
      crop(hit,-.217-p.z,-r.z);
      crop(hit,p.z-.383,r.z);
      crop(hit,p.y-1.782,r.y);
      crop(hit,p.y+.32*p.z-1.796,r.y+.32*r.z);
      crop(hit,p.y+.16*p.z-1.765,r.y+.16*r.z);
      for(int i=0;i<2;i++){
        float x=i==0?p.x:-p.x,v=i==0?r.x:-r.x;
        crop(hit,x-.07*p.z-.402,v-.07*r.z);
        crop(hit,x+.2*p.z-.374,v+.2*r.z);
        crop(hit,x+p.y+.27*p.z-2.092,v+r.y+.27*r.z);
        crop(hit,x+p.y+.49*p.z-2.101,v+r.y+.49*r.z);
        crop(hit,.42*x+p.y-.24*p.z-1.941,.42*v+r.y-.24*r.z);
        crop(hit,.43*x+p.y+.34*p.z-1.899,.43*v+r.y+.34*r.z);
        crop(hit,.22*x+p.y+.37*p.z-1.852,.22*v+r.y+.37*r.z);
        crop(hit,.11*x+p.y+.36*p.z-1.824,.11*v+r.y+.36*r.z);
      }
      float weight=hit.z/(hit.z+hit.w);
      float t=clamp(mix(hit.y,hit.x,weight),0.,1.7);
      sky*=openEdge((hit.x-hit.y)*weight*hit.w,t,cone);
    }
    return vec3(ao,sky);
  }
  vec3 deckView(vec3 p,vec3 r,vec2 rough){
    vec2 cone=2.*rough*rough;
    float x=abs(p.x),u=min(x/1.22,1.),u2=u*u;
    float rise=.026*u2+.046*u2*u2*u2;
    float height=1.477+rise-p.y;
    float a=1.728+.05*u2*u2-p.z;
    // Cosine-weighted integral of a strip subtended by the underside.
    float foil=strip(a,a+.443,height)*strip(-1.22-x,1.22-x,height);
    vec2 foot=max(abs(vec2(x-.718,p.z-1.862))-vec2(.072,.169),0.);
    float joint=dot(foot,foot);
    float ambient=(1.-.85*foil)*(1.-.8*.0014/(joint+.0014));
    ambient*=1.-.21*(1.-smoothstep(1.36,1.91,p.z))*smoothstep(1.08,1.16,p.y);
    vec2 sky=aerial(p,r,cone);
    // Quadratic backlight from panels.js, clipped to the pillars. The
    // two mouldings matter even near the centre at grazing angles.
    if(r.z<-.04){
      float v=(p.y-1.191)/.396,d=r.y/.396;
      float t=clamp(-(.5*r.z+(.2975+.188*v)*d+.23*p.x*r.x)/max(.188*d*d+.23*r.x*r.x,.0001),0.,2.);
      float side=sign(p.x+r.x*t);
      float limit=max(0.,1.029-side*p.x-.62*(p.y-1.142))/max(side*r.x+.62*r.y,.001);
      t=min(t,limit);
      vec3 q=p+r*t;
      float f=v+d*t;
      float glass=q.z-1.589+(.595+.188*f)*f+.23*q.x*q.x;
      float clearance=glass*.5;
      vec2 dist=vec2(1.529,1.432)-p.z;
      vec2 w=p.x+r.x*dist/r.z;
      vec2 dt=max((dist-.121*w*w)/r.z,0.);
      w=abs(p.x+dt*r.x);
      vec2 ribs=max(p.y+dt*r.y-vec2(1.265,1.323)+.055*w*w,w-vec2(.882,.851));
      float rib=min(ribs.x,ribs.y);
      sky*=openEdge(min(clearance,rib),mix(t,min(dt.x,dt.y),1.-smoothstep(-.012,.012,rib-clearance)),cone);
    }
    // The foil sweeps back and rises towards the ends. Intersect its
    // slanted lower skin, then correct the height at the hit point.
    float rate=r.y-.056*r.z;
    if(rate>.03){
      float t=(height+.056*(p.z-1.97))/rate;
      float span=clamp((p.x+t*r.x)/1.22,-1.,1.);
      float b=span*span;
      t=(1.486+.026*b+.046*b*b*b+.056*(p.z-1.97-.05*b*b)-p.y)/rate;
      vec3 q=p+t*r;
      float front=(1.728+.05*b*b-p.z)*r.y-(1.483+.026*b+.046*b*b*b-p.y)*r.z;
      front+=min(0.,min(.017*(r.y+r.z),.055*r.y+.028*r.z));
      float gap=max(abs(q.x)-1.22,max(front,(q.z-2.171-.05*b*b)*rate));
      sky*=openEdge(gap,t,cone);
    }
    if(abs(r.x)>.06){
      float t=(1.197-sign(r.x)*p.x)/abs(r.x);
      vec2 d=p.zy+t*r.zy-vec2(1.967,1.579);
      vec2 edge=abs(vec2(d.x,d.y-.17*d.x))-vec2(.288,.133+.128*d.x);
      sky*=openEdge(max(edge.x,edge.y),t,cone);
    }
    // Two sloping uprights with a lightening hole and a broad base.
    for(int i=0;i<2;i++){
      float side=i==0?-1.:1.;
      vec3 v=vec3(side*r.x-.19*r.y,r.y,r.z-.33*r.y);
      vec3 o=vec3(side*p.x-.752-.19*(p.y-1.324),p.y-1.324,p.z-1.926-.33*(p.y-1.324));
      vec3 av=abs(v),extent=vec3(.023,.166,.104);
      vec3 offset=abs(cross(o,v));
      vec3 d=(offset-av.yzx*extent.zxy-av.zxy*extent.yzx)*inversesqrt(av.yzx*av.yzx+av.zxy*av.zxy+.0001);
      float t=clamp(-dot(o,v)/dot(v,v),0.,1.67);
      vec2 hole=(vec2(.087,.05)*av.x-offset.zy-.018*av.yz)/max(av.x,.08);
      float gap=max(max(d.x,d.y),max(d.z,min(hole.x,hole.y)));
      vec3 away=sign(v)*o-extent;
      sky*=openEdge(max(gap,max(away.x,max(away.y,away.z))),t,cone);
      vec3 pad=vec3(side*p.x-.718,p.y-1.189,p.z-1.862);
      float base=clamp(-pad.y/max(r.y,.03),0.,.22);
      vec3 delta=abs(pad+base*r)-vec3(.065,.009,.154);
      sky*=openEdge(max(delta.y,max(delta.x,delta.z)),base,cone);
    }
    // A small return represents dim tinted glass and the carbon underside.
    return vec3(ambient,mix(vec2(.048),vec2(1.),sky));
  }`

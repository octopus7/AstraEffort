// StageLight.z is unset in the portrait studio, including menu thumbnails.
if(Studio.z<.5)return Albedo;
float morning=DayMix.r, noon=DayMix.g, dusk=DayMix.b;
float night=saturate(1.-dot(DayMix,float3(1.,1.,1.)));
float winter=Studio.x>2.5?1.:0.;
float hearth=max(winter,Weather.z);
float storm=saturate(dot(Weather,float3(.18,.64,.48)));
float clear=1.-saturate(dot(Weather,float3(.74,.25,.43)));
float lamp=Studio.y*saturate(night+.32*dusk+storm);

// +X is camera right in salon space. The lamp sits at left, the grate at
// right. Retain some illumination across the face as the player turns.
float3 n=SurfaceNormal.yxz;
float side=saturate(.5+n.x*.6+LocationCM.y*.011);
float height=smoothstep(24.,150.,LocationCM.z);
float warm=side*(.22+.78*hearth)*Studio.y;
float3 sky=noon*lerp(float3(.99,.994,1.),float3(.94,.97,1.034),winter)
          +morning*float3(1.,.942,.912)+dusk*float3(1.,.834,.749);
// Overcast light fills the shadows, with a cooler tint in rain. Snow
// reflects some of that skylight back into the room from below.
sky*=1.-Weather.x*float3(.164,.119,.047)-Weather.y*float3(.069,.048,.026)
       +Weather.z*float3(.028,.046,.063);
float3 fill=sky+night*lerp(float3(.51,.576,.855),float3(.91,.635,.561),warm)*(.81+.19*height);
float fire=warm*(.14*hearth+.21*storm+.22*dusk)*(1.-night);
fill+=fire*float3(.43,.132,.009)+lamp*(1.-side)*height*float3(.105,.04,.011);
// Keep the eye glints, eyebrows and mouth decals readable. Their painted
// highlights already follow the eyelid and expression morphs.
if(Part==2 || Part==3 || Part==5)
    return Albedo*lerp(fill,float3(1.,1.,1.),Part==2 ? .32 : .13);

float luma=dot(Albedo,float3(.22,.69,.09));
float paint=smoothstep(.108,.268,luma);
float facing=saturate(abs(dot(n,EyeDir.yxz)));
float rim=(1.-facing)*(1.-facing);
float lateral=.29-.64*morning-.52*dusk;
float tilt=saturate(.34+.49*abs(n.x)+.36*n.z+.34*lateral*n.x);
float3 window=noon*lerp(float3(1.,.834,.556),float3(.67,.86,1.),winter)
             +morning*float3(1.16,.78,.51)+dusk*float3(1.62,.794,.334);
window=lerp((1.-night)*float3(.454,.58,.817),window,clear)
       +night*lerp(float3(.559,.863,1.38),float3(1.57,.714,.257),warm);
window+=(lamp*(1.-side)*.31+fire)*float3(1.,.437,.13);

// Princess_5 carries only the locks and braid. Add a broad, soft glint
// where those curves turn upwards, then a narrow backlit edge. The ink
// shells use Paint/White and never receive the hair highlight.
if(Part==6)
{
    float bend=saturate(.38+.61*n.z+.22*n.x*lateral);
    float crest=bend*bend;
    float sheen=(.082*crest*crest+.044*bend)*(.62+.38*clear);
    float edge=tilt*(.365*rim+.093*(1.-facing));
    return Albedo*fill*(.947+.073*bend)+window*paint*(edge+sheen);
}

float3 lit=Albedo*fill;
float edge=tilt*rim;
if(Part==1)
{
    float cheek=saturate(.33+.46*abs(n.x)-.27*n.z);
    float3 blush=float3(.055,.021,.014)*cheek*(.42+.58*night);
    return lit+(blush+.092*edge*window)*paint;
}

// Only the face has a Skin master. Forearms and legs are painted vertex
// colors, so give warm light pigments a softer response than the dress.
float skin=smoothstep(.12,.29,Albedo.r-Albedo.g)*smoothstep(.17,.43,Albedo.g);
// Follow the modeled pleats. The lit ridge and the darker return face
// rotate with each fold, leaving embroidery and the drawn outlines intact.
float ridge=saturate(.47+.58*n.z+.43*n.x*lateral);
float outward=saturate(dot(n.xy,LocationCM.yx)*.059);
float fabric=1.-skin;
float satin=ridge*ridge*outward;
float fold=(ridge-.55)*.164+(outward-.62)*.067;
lit*=1.+paint*fabric*fold;
lit+=window*paint*(edge*lerp(.204,.107,skin)+fabric*satin*(Part==4 ? .113 : .061));
// Reflect the blue rug onto the lower edges, keeping the soles in contact.
float contact=smoothstep(.34,4.8,LocationCM.z);
float rug=(1.-smoothstep(3.,29.,LocationCM.z))*saturate(.45-n.z);
lit+=paint*rug*float3(.006,.017,.034)*(.98-.47*night);
return lit*(.752+.248*contact);

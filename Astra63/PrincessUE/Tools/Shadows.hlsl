// Parallel rays in room metres. Evaluate the silhouettes on the receiving
// surface, so a ray crosses the rug and the lower oak floor continuously.
[branch] if(k==1 || k==2)
{
    float2 rayXY=lightDir.xy/lightDir.z;
    float invRay2=rcp(dot(rayXY,rayXY));
    float occlusion=0., blocked=0.;
    // Cull by the swept footprint. The extra margin covers the penumbra
    // and the broad indirect pool around the soles.
    [branch] if(Options.z>1.5 && P.y<.61 && abs(P.x+.71*rayXY.x)<.77+.71*abs(rayXY.x))
    {
        float2 soles=P.xy+float2(.018,.044);
        float heel=abs(soles.x)-.084;
        occlusion=.32*exp2(-dot(soles*soles,float2(16.,42.)))
                 +.45*exp2(-258.*heel*heel-155.*soles.y*soles.y);
        // Follow both legs up to the hem. The wider skirt narrows towards
        // the waist, while the higher parts have a broader penumbra.
        [unroll] for(int leg=-1;leg<=1;leg+=2)
        {
            float2 ankle=P.xy-float2(.077*leg,0.);
            float rise=clamp(-dot(ankle,rayXY)*invRay2,0.,.56-P.z);
            float width=.025+.14*rise;
            float d=length(ankle+rayXY*rise)-.054;
            blocked=max(blocked,1.-smoothstep(-width,width,d));
        }
        float bodyZ=clamp(P.z-dot(P.xy,rayXY)*invRay2,.56,1.42);
        float radius=.153+.115*(1.-smoothstep(.57,1.,bodyZ))+.039*smoothstep(1.06,1.36,bodyZ);
        float softness=.036+.138*bodyZ;
        float bodyD=length(P.xy+rayXY*(bodyZ-P.z))-radius;
        blocked=max(blocked,1.-smoothstep(-softness,softness,bodyD));
    }
    if(FurnitureOn>.5)
    {
        // Broad indirect occlusion and carved feet now disappear together
        // when the player hides the furniture. The floor paint stays clean.
        float ambientShadow=0.;
        float nearest2=1.;
        [branch] if(P.x<-.42 && P.x>-2.95 && P.y<2.47 && P.y>-.99)
        {
            float2x2 chairAxes=float2x2(.690222,.723597,-.723597,.690222);
            float2 chair=mul(chairAxes,P.xy-float2(-1.461,1.233));
            float2 sun=mul(chairAxes,rayXY);
            float2 cushion=chair-float2(0.,.263);
            ambientShadow=.63*exp2(-dot(cushion*cushion,float2(4.6,4.1)));
            // Either pair of chair legs has disjoint shadow capsules.
            // Select the near contact and the near projected leg separately.
            [unroll] for(int j=0;j<2;++j)
            {
                float2 toe=j==0?float2(.306,-.011):float2(.318,.568);
                float2 contact=float2(abs(chair.x),chair.y)-toe;
                nearest2=min(nearest2,dot(contact,contact));
                float height=(j==0?.235:.27)-P.z;
                float signX=chair.x+.5*sun.x*height<0.?-1.:1.;
                toe.x*=signX;
                float2 q=chair-toe;
                float2 top=j==0?float2(.308*signX,-.032):float2(.299*signX,.513);
                float2 span=top-toe-sun*height;
                float u0=saturate(dot(q,span)/max(.0001,dot(span,span)));
                float blur=.012+.046*u0;
                float dist=length(q-u0*span)-.024;
                blocked=max(blocked,1.-smoothstep(-blur,blur,dist));
            }
            // Two rounded rectangles swept along the projected thickness of
            // the seat and the tall upholstered back.
            [unroll] for(int b=0;b<2;++b)
            {
                float2 rel=chair-float2(0.,b==0?.252:.591);
                float2 extent=b==0?float2(.355,.295):float2(.33,.095);
                float2 boundsZ=b==0?float2(.245,.51):float2(.48,1.08);
                float height=clamp(P.z-dot(rel,sun)*invRay2,boundsZ.x,boundsZ.y);
                float2 edge=abs(rel+sun*(height-P.z))-extent+.067;
                float dist=length(max(edge,0.))+min(max(edge.x,edge.y),0.)-.067;
                float blur=.048+.135*height;
                blocked=max(blocked,1.-smoothstep(-blur,blur,dist));
            }
        }
        [branch] if(P.x>.46 && P.x<2.4 && P.y<1.68 && P.y>-1.10)
        {
            float2 table=P.xy-float2(1.395,.737);
            ambientShadow=.51*exp2(-dot(table*table,float2(9.0,9.9)));
            [unroll] for(int j=0;j<3;++j)
            {
                // Three paws, spaced by 120 degrees from a yaw of .36 rad.
                float2 tip=j==0?float2(.174077,.065523):
                    (j==1?float2(-.143783,.117993):float2(-.030294,-.183516));
                float2 q=table-tip;
                nearest2=min(nearest2,dot(q,q));
                float2 span=-.90*tip-rayXY*(.177-P.z);
                float u0=saturate(dot(q,span)/max(.0001,dot(span,span)));
                float blur=.012+.042*u0;
                float dist=length(q-u0*span)-.024;
                blocked=max(blocked,1.-smoothstep(-blur,blur,dist));
            }
            float stemZ=clamp(P.z-dot(table,rayXY)*invRay2,.145,.595);
            float stemD=length(table+rayXY*(stemZ-P.z));
            float topD=length(table+rayXY*(.625-P.z));
            float shade=max(.86*(1.-smoothstep(.008,.105,stemD)),1.-smoothstep(.21,.45,topD));
            blocked=max(blocked,shade);
        }
        float feet=.53*exp2(-660.*nearest2)+.23*exp2(-102.*nearest2);
        occlusion=max(occlusion,ambientShadow+(1.-ambientShadow)*feet);
        // Occlusion immediately below the solid plinths on the two side walls.
        if(P.y>1.2 && abs(P.x)>1.1)
        {
            float2 offset=P.xy-(P.x>0.?float2(2.055,3.051):float2(-1.646,3.28));
            float sn=P.x>0.?-.669102:.669102;
            float2 local=mul(float2x2(.74317,sn,-sn,.74317),offset);
            float2 edge=P.x>0.?abs(local-float2(.7025,-.033))-float2(.8425,.379):
                               abs(local-float2(-.953,.092))-float2(.987,.178);
            float gapToBase=length(max(edge,0.));
            occlusion=max(occlusion,.41*exp2(-23.*gapToBase)+.32*exp2(-5.*gapToBase));
        }
    }
    // Remove the intercepted fraction of direct light, preserving bounce
    // from the fireplace and lamp. Keep the unlit shade soft and shallow.
    radiance-=min(.79*radiance,.88*blocked*direct);
    radiance*=1.-min(.79,max(occlusion,(.125-.068*night)*blocked*sunStrength));
}
// Architectural contact survives the furniture toggle. The cornice shades
// both the top of the paper and the ceiling where the return meets it.
[branch] if((k==0 || k==4) && sidewall<1.12)
{
    float lip=min(abs(3.61-P.z),abs(.802-P.z));
    float rail=exp2(-19.*lip)*(1.-smoothstep(.018,.12,sidewall));
    float cove=exp2(-6.9*abs(sidewall-.452))*smoothstep(3.95,4.,P.z);
    radiance*=1.-.225*rail-.33*cove;
}
[branch] if(FurnitureOn>.5 && (k==0 || k==4) && abs(sidewall)<.165)
{
    // Contact on the wallpaper, including the small gap behind the frame.
    float wallX=P.x>0.?dot(P.xy-float2(2.055,3.051),float2(.74317,-.669102)):
                       dot(P.xy-float2(-1.646,3.28),float2(.74317,.669102));
    float2 wallUV=float2(wallX,P.z);
    float2 edge=P.x>0.?abs(wallUV-float2(.7025,.75))-float2(.737,.75):
                       abs(wallUV-float2(-.953,1.275))-float2(1.002,1.275);
    float dist=length(max(edge,0.));
    float wallShade=.24*exp2(-13.*dist)+.12*exp2(-4.3*dist);
    if(P.x>0.)
    {
        float2 frame=abs(wallUV-float2(.857,2.566))-float2(.488,.618);
        float gapFrame=length(max(frame,0.));
        wallShade=max(wallShade,.24*exp2(-23.*gapFrame)+.125*exp2(-8.*gapFrame));
    }
    radiance*=1.-wallShade;
}
if(FurnitureOn>.5 && k==6)
{
    // Limestone folds under the projecting mantel lip and meets the slab.
    float2 stone=mul(float2x2(.74317,-.669102,.669102,.74317),P.xy-float2(2.055,3.051));
    if(abs(stone.x-.7025)<.79 && stone.y>-.205 && stone.y<.35 && P.z<1.43)
    {
        float lip=exp2(-20.*abs(1.398-P.z))*smoothstep(-.187,-.067,stone.y);
        float sill=exp2(-18.*abs(P.z-.027))*(1.-up);
        radiance*=1.-.26*max(lip,sill);
    }
}

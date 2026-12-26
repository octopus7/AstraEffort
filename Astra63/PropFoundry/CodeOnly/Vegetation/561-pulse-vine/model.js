import * as THREE from 'three';

// 마력 맥박 덩굴 — the hot sap of the stem reappears in the lanterns.
// Terrestrial vine. The crown of the roots sits at (0,0,0) metres.
export const view = [0.235, 0.149, 1];

const {sin,cos,PI,pow,min,max,abs} = Math;
const tau=PI*2;
const v=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const C=(hex,k=1)=>new THREE.Color(hex).multiplyScalar(k);
const mix=(a,b,t)=>C(a).lerp(C(b),t);
const lerp=(a,b,t)=>a+(b-a)*t;
const clamp=x=>max(0,min(1,x));
const vec=a=>a.isVector3?a:v(...a);
const at=(p,a,d)=>p.clone().addScaledVector(a,d);
const radial=(frame,a)=>v().addScaledVector(frame.x,cos(a)).addScaledVector(frame.z,sin(a));
const curveThrough=path=>new THREE.CatmullRomCurve3(path.map(vec));
const step=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));

function batch(name,roughness,emissive=0,back=false) {
    const pos=[],colors=[],uv=[],wind=[],index=[];
    function vert(p,c,w,u,t) {
        pos.push(p.x,p.y,p.z);colors.push(c.r,c.g,c.b);
        wind.push(p.y<=0?0:clamp(w));uv.push(u,t);
        return wind.length-1;
    }
    function tri(a,b,c) {index.push(a,b,c);}
    function quad(a,b,c,d) {tri(a,b,c);tri(a,c,d);}
    function bridge(a,b,closed=true) {
        for(let i=0;i<a.length-(closed?0:1);i++) {
            const j=(i+1)%a.length;
            quad(a[i],a[j],b[j],b[i]);
        }
    }
    function lid(row,reverse=false) {
        for(let i=1;i<row.length-1;i++)tri(row[0],row[reverse?i+1:i],row[reverse?i:i+1]);
    }
    function finish(root) {
        const geo=new THREE.BufferGeometry();
        for(const [key,arr,n] of [['position',pos,3],['color',colors,3],['uv',uv,2],['windWeight',wind,1]]) {
            geo.setAttribute(key,new THREE.Float32BufferAttribute(arr,n));
        }
        geo.setIndex(index);geo.computeVertexNormals();
        const mat=new THREE.MeshStandardMaterial({name,vertexColors:true,roughness,emissive,
            side:back?THREE.DoubleSide:THREE.FrontSide});
        const mesh=new THREE.Mesh(geo,mat);
        mesh.name=name;mesh.castShadow=true;mesh.receiveShadow=true;root.add(mesh);
    }
    return {vert,tri,quad,bridge,lid,finish};
}

export function createProp() {
    const root=new THREE.Group();
    root.name='마력 맥박 덩굴';
    const rind=batch('Indigo bark · twisted flutes and roots',.61);
    const foliage=batch('Waxed leaves · peacock and sea green',.56);
    const calyx=batch('Recurved bracts · violet to pomegranate',.54,0,true);
    const nectar=batch('Mana sap · coral pulses and amber hearts',.31,0x951135);
    const pollen=batch('Luminous golden anthers',.35,0xbd4812);
    let seed=771561;
    function rnd() {
        seed=(Math.imul(1664525,seed)+1013904223)>>>0;
        return seed/4294967296;
    }
    function axes(direction) {
        const axis=direction.clone().normalize();
        const ref=abs(axis.z)<.965?v(0,0,1):v(0,1,0);
        const x=ref.cross(axis).normalize(),z=axis.clone().cross(x).normalize();
        return {x,z,axis};
    }

    // Tubular petioles, root spurs, filaments and tendrils. A transported
    // frame lets the very thin ends continue through a complete turn.
    function shoot(mat,path,steps,sides,radius,color,wind,rooted=false,coil=false) {
        const spline=curveThrough(path),frames=spline.computeFrenetFrames(steps,false);
        let last;
        for(let i=0;i<=steps;i++) {
            const t=i/steps,center=coil?spline.getPoint(t):spline.getPointAt(t), r=radius(t);
            const tangent=coil?axes(spline.getTangent(t)):null;
            const row=step(sides,j=>{
                const a=tau*j/sides;
                const p=at(center,coil?tangent.x:frames.normals[i],cos(a)*r)
                    .addScaledVector(coil?tangent.z:frames.binormals[i],sin(a)*r);
                if(rooted)p.y=max(0,p.y);
                return mat.vert(p,color(t,a),wind(t),j/sides,t);
            });
            if(last)mat.bridge(last,row);else mat.lid(row,true);
            last=row;
        }
        mat.lid(last);
    }
    function drop(mat,p,direction,len,width,base,crest,tip,wind,n=7) {
        const frame=axes(direction);
        let last;
        for(const [t,r,c] of [[0,.17,base],[.36,.91,base],[.68,1,crest],[.92,.64,tip],[1,.16,tip]]) {
            const ring=step(n,i=>mat.vert(at(p,frame.axis,t*len).addScaledVector(radial(frame,i*tau/n),width*r),C(c),wind,i/n,t));
            if(last)mat.bridge(last,ring);else mat.lid(ring,true);
            last=ring;
        }
        mat.lid(last);
    }

    // The glowing channel is part of the skin, edged by two rolled lips.
    // Each rhythmic swelling widens the channel and carries a bead of sap.
    function stem(knots,baseRadius,tipRadius,startWeight,endWeight,pulses,phase) {
        const curve=curveThrough(knots), sections=(knots.length-1)*5;
        function point(t){return curve.getPoint(t);}
        function weight(t){return lerp(startWeight,endWeight,pow(t,1.23));}
        function section(t) {
            const frame=axes(curve.getTangent(t));
            const wave=pow(.5+.5*cos(tau*(pulses*t-phase)),4);
            const a=PI*.5+.69*sin(tau*t*2.36+.46+phase);
            const radius=lerp(baseRadius,tipRadius,pow(t,.623))*(1+.151*wave);
            return {frame,radius,center:point(t),wave,a};
        }
        let previous,channel,returnChannel;
        for(let i=0;i<=sections;i++) {
            const t=i/sections,w=weight(t);
            const {frame,radius,center,wave,a}=section(t);
            const cut=.114+wave*.164;
            const bark=[
                [cut,1.04,0xb95098],[cut+.119,1.135,0x774484],[.791,1.038,0x303563],
                [1.343,.917,0x222544],[1.885,1.063,0x297479],[2.462,1.01,0x234a5f],
                [PI-.78*cut,1.02,0x993e7d],[PI+.78*cut,1.02,0x884484],[3.958,.96,0x3a4778],
                [4.74,1.043,0x296476],[5.411,.907,0x292f57],[tau-cut-.127,1.127,0x70468f],
                [tau-cut,1.04,0xd85894]
            ];
            const rim=bark.map(([da,r,c],j)=>{
                const p=at(center,radial(frame,a+da),radius*r);
                if(i===0&&startWeight===0)p.y=0;
                return rind.vert(p,C(c,.76+.24*t+.175*wave),w,j/(bark.length-1),t);
            });
            const pulse=step(3,j=>{
                const p=at(center,radial(frame,a+(j-1)*cut),radius*(j===1?1.101:1.04));
                if(i===0&&startWeight===0)p.y=0;
                const c=j===1?mix(0xff376e,0xffec85,wave):mix(0x982365,0xff8745,wave);
                return nectar.vert(p,c,w,j/2,t);
            });
            const echo=step(3,j=>{
                const p=at(center,radial(frame,a+PI+.78*(j-1)*cut),radius*(j===1?1.101:1.02));
                if(i===0&&startWeight===0)p.y=0;
                const c=j===1?mix(0xc3226a,0xffd04d,wave):mix(0x46174d,0xff4560,wave);
                return nectar.vert(p,c,w,j/2,t);
            });
            if(previous) {
                for(let j=0;j<rim.length-1;j++)if(j!==6)rind.quad(previous[j],previous[j+1],rim[j+1],rim[j]);
                nectar.bridge(channel,pulse,false);
                nectar.bridge(returnChannel,echo,false);
            } else rind.lid(rim,true);
            previous=rim;channel=pulse;returnChannel=echo;
        }
        rind.lid(previous);
        for(let k=0;k<pulses;k++) {
            const t=(k+phase)/pulses;
            if(t<.065||t>.948)continue;
            const {center,radius,frame,a}=section(t),N=radial(frame,a);
            const p=at(center,N,radius*1.035).addScaledVector(frame.axis,-radius*.67);
            drop(nectar,p,frame.axis,radius*1.3,radius*.327,0xfa335d,0xffae49,0xffec9e,weight(t),6);
        }
        return {p:i=>vec(knots[i]),w:i=>weight(i/(knots.length-1))};
    }
    const main=stem([[0,0,0],[-.063,.135,.018],[-.021,.27,.048],[.097,.405,.026],
        [.156,.544,-.011],[.096,.701,-.058],[-.038,.897,-.049],[-.115,1.073,.026],
        [-.078,1.257,.084],[.048,1.427,.114],[.248,1.551,.074],[.45,1.543,.004],
        [.544,1.427,-.018],[.545,1.343,0]],.082,.023,0,.735,8,.449);
    const west=stem([main.p(3),[-.071,.582,.116],[-.247,.791,.124],[-.447,.867,.075],
        [-.589,.787,.055],[-.603,.702,.07]],.044,.018,main.w(3),.702,4,.322);
    const east=stem([main.p(2),[.124,.246,.093],[.327,.221,.052],[.521,.263,.015],
        [.633,.371,.04],[.66,.474,.062]],.041,.015,main.w(2),.584,4,.28);
    for(let i=0;i<7;i++) {
        const a=tau*i/7+.31*rnd(),d=.134+.131*rnd();
        const spread=(r,y,f)=>[r*cos(a+f),y,r*sin(a+f)];
        shoot(rind,[[-.047,.137,0],spread(.071,.075,-.2),spread(d*.68,.031,.086),spread(d,.006,.31)],
            6,6,t=>.045-.039*t,(t,a)=>mix(0x252143,0x6c4073,.34+.27*cos(a)+.26*t),()=>0,true);
    }

    // Stems terminate in searching coils rather than cut-off stubs.
    function tendril(parent,index,points,r,shade) {
        const origin=parent.p(index),w=parent.w(index);
        const path=[origin,...points];
        shoot(rind,path,points.length*4,6,t=>r*(.105+.895*pow(1-t,.765)),
            (t,a)=>mix(mix(0x282a5c,0x248483,.31+.265*cos(a+t*tau)),shade,t*t),
            t=>lerp(w,1,t),false,true);
        const p=vec(points.at(-1)),axis=p.clone().sub(vec(points.at(-2))).normalize();
        drop(nectar,at(p,axis,-.004),axis,.021,.0068,0xfc447c,0xff7c51,0xffdd88,1,5);
    }
    tendril(main,7,[[-.288,1.165,-.055],[-.448,1.282,-.068],[-.487,1.439,.002],
        [-.397,1.536,.069],[-.279,1.534,.13],[-.23,1.455,.141],[-.281,1.387,.144],
        [-.352,1.405,.138],[-.345,1.461,.136]],.026,0xe64997);
    tendril(main,11,[[.608,1.618,-.105],[.763,1.564,-.111],[.791,1.441,-.074],
        [.724,1.386,-.027],[.671,1.433,-.036],[.71,1.474,-.047]],.018,0xdb4f99);
    tendril(west,1,[[-.188,.516,.194],[-.255,.394,.191],[-.351,.392,.182],
        [-.396,.471,.17],[-.357,.544,.18],[-.295,.523,.187],[-.302,.469,.187]],.017,0xff5f71);
    tendril(east,3,[[.638,.236,-.036],[.771,.288,-.077],[.809,.371,-.025],
        [.777,.418,.019],[.736,.384,.05]],.015,0x8f68db);

    const palettes=[
        [0x132f4e,0x086467,0x2ab99a,0xb4ee85,0x172b52],
        [0x212248,0x204877,0x377f9e,0x51edc4,0x221e4f],
        [0x222256,0x454388,0x8871d3,0xef96c3,0x351e57],
        [0x14354a,0x0a7565,0x57b46e,0xffcc6d,0x2a2b61]
    ];
    // Each blade has a raised midrib, cordate shoulders, a back-folded
    // margin and a thinner cool underside. Petioles follow the same bend.
    function leaf(parent,index,vector,breadth,roll,palette,back=false) {
        const origin=parent.p(index),w0=parent.w(index), delta=vec(vector);
        const L=delta.length(),axis=delta.clone().normalize();
        const n0=v(.18,.72,back?-1:1).normalize();
        const side=axis.clone().cross(n0).normalize().applyAxisAngle(axis,roll);
        const normal=side.clone().cross(axis).normalize();
        const petiole=at(origin,axis,L*.165).addScaledVector(normal,.054*L);
        const W=breadth*L, twist=rnd()*.42-.21, drift=.09*(rnd()-.5);
        const [base,mid,highlight,rib,shade]=palettes[palette];
        const w=t=>lerp(w0,.89+.11*clamp(w0+.23),t*.87);
        shoot(rind,[origin,at(origin,axis,L*.082).addScaledVector(normal,.013*L),petiole],
            3,5,t=>L*(.033-.015*t),(t,a)=>mix(0x393166,rib,.14+.43*t+.12*sin(a)),t=>w(t*.16));
        const contour=[[0,.024,0],[.105,.682,-.067],[.248,1,.081],[.41,.974,.302],
            [.589,.788,.522],[.758,.468,.713],[.893,.201,.881],[1,.012,1]];
        const rows=[];
        let last,under;
        contour.forEach(([t,width,outer],i)=>{
            const blade=mix(t<.4?base:mid,t<.4?mid:highlight,t<.4?t/.4:(t-.4)/.6);
            const active=w(.16+t*.84), vein=mix(highlight,rib,.65+.35*t);
            const positions=[],face=[];
            for(const f of [-1,-.52,-.048,0,.048,.52,1]) {
                const u=abs(f),s=f*W*width*(1+f*.071);
                const length=L*(.835*lerp(t,outer,u)+twist*u*u*f*.139);
                const arch=L*(.159*sin(t*PI)-.102*pow(t,5));
                const fold=W*width*(.23*u*u+.055*u+.038*sin(t*14+3*f)*u+twist*f);
                const p=at(petiole,axis,length).addScaledVector(side,s+drift*L*sin(t*PI))
                    .addScaledVector(normal,arch-fold+(u===0?W*.035:0));
                p.y=max(.009,p.y);
                positions.push(p);
                const c=u===0?vein:u===1?mix(blade,highlight,.38):u===.048?mix(blade,vein,.16):blade;
                face.push(foliage.vert(p,C(c,f<0?.857:1.034),active,.5+.5*f,t));
            }
            if(last)foliage.bridge(last,face,false);
            const lower=[0,2,3,4,6].map(j=>{
                const p=j===0||j===6?positions[j]:at(positions[j],normal,-W*((j===3?.076:.036)+.14*width));
                const back=j===3?mix(mid,highlight,.72):j===0||j===6?mix(shade,highlight,t*.62+.18):mix(shade,mid,t*.68);
                return foliage.vert(p,back,active,j/6,t);
            });
            if(under)foliage.bridge(lower,under,false);
            rows.push({positions,active});
            last=face;under=lower;
        });
        // A tapered, arcing pair of lateral veins comes off each main fork.
        for(const k of [2,4]) for(const sign of [-1,1]) {
            const out=sign<0?0:6, inner=sign<0?1:5;
            const age=rows[k].active;
            const points=[rows[k].positions[3],rows[k+1].positions[inner],
                rows[k+1].positions[inner].clone().lerp(rows[k+1].positions[out],.724)];
            let old;
            points.forEach((p,j)=>{
                const c=mix(highlight,rib,.62-j*.28);
                const center=at(p,normal,L*.0048);
                const half=L*[.009,.007,.0011][j];
                const row=[-1,1].map(s=>foliage.vert(at(center,axis,half*s),c,
                    j===0?age:rows[k+1].active,(s+1)/2,j/2));
                if(old) {
                    if(sign===-1)foliage.bridge(old,row,false);else foliage.bridge(row,old,false);
                }
                old=row;
            });
        }
    }

    // Basal fans, mature leaves and then smaller spring growth near the tips.
    leaf(main,1,[-.352,-.021,.188],.308,.27,0);
    leaf(main,1,[-.226,.118,-.312],.33,-.36,1,true);
    leaf(main,1,[.194,-.07,.324],.312,-.23,3);
    leaf(main,1,[.252,.056,-.28],.284,.31,0,true);
    leaf(main,2,[-.348,.02,.163],.297,-.193,1);
    leaf(main,3,[.28,.135,-.205],.31,.34,2,true);
    leaf(main,4,[.285,-.118,.151],.337,.113,0);
    leaf(main,5,[-.05,.157,-.315],.294,-.266,0,true);
    leaf(main,5,[.328,.088,.056],.296,.396,1);
    leaf(main,6,[.225,.169,.147],.358,-.336,0);
    leaf(main,7,[-.203,-.102,-.217],.311,-.096,1,true);
    leaf(main,7,[-.221,.049,.214],.377,.074,3);
    leaf(main,7,[-.239,.211,-.021],.278,-.224,2);
    leaf(main,8,[.299,.052,.137],.332,-.319,1);
    leaf(main,9,[-.137,.257,.003],.334,-.154,0);
    leaf(main,9,[.071,.245,-.183],.325,.32,1,true);
    leaf(main,10,[.19,.226,.032],.32,.114,0);
    leaf(main,10,[.191,-.13,.174],.315,.492,2);
    leaf(main,11,[.093,.155,-.167],.312,.042,3,true);
    leaf(west,2,[-.121,-.211,.042],.288,.069,0);
    leaf(west,3,[-.139,.233,.091],.331,-.314,1);
    leaf(west,3,[-.039,.216,-.225],.332,.303,0,true);
    leaf(west,4,[-.228,.072,.115],.299,.192,0);
    leaf(west,4,[-.139,-.08,-.094],.278,-.183,2,true);
    leaf(east,2,[.223,-.087,.124],.318,.325,1);
    leaf(east,3,[.193,-.079,-.138],.311,-.106,3,true);
    leaf(east,4,[-.112,.132,.091],.296,-.184,0);

    // Each bloom encloses the luminous receptacle in five recurved shields.
    // The younger east bud has yet to open and has no exposed stamens.
    function lantern(parent,index,vector,length,width,bud=false) {
        const origin=parent.p(index), start=parent.w(index);
        const frame=axes(vec(vector)), axis=frame.axis, phase=-.256+rnd()*.077;
        const wind=t=>lerp(start,.979,clamp(t*.749));
        const point=(a,t,r)=>at(origin,axis,length*t).addScaledVector(radial(frame,a),width*r);
        const profile=[
            [0,.104,0x702065],[.125,.542,0xab1961],[.258,.871,0xf02c53],
            [.436,1,0xff793b],[.566,.946,0xffdb76],[.682,.807,0xff9b3b],
            [.823,.512,0xff3d40],[.942,.211,0xd51560],[1,.059,0x811951]
        ];
        let last;
        for(const [t,r,c] of profile) {
            const n=20;
            const row=step(n,i=>{
                const a=tau*i/n,groove=.5-.5*cos(5*(a-PI/2-phase));
                const p=point(a,t,r*(1-.105*groove));
                return nectar.vert(p,C(c,1-.273*groove),wind(t),i/n,t);
            });
            if(last)nectar.bridge(last,row);else nectar.lid(row,true);
            last=row;
        }
        nectar.lid(last);
        const long=[
            [.014,.184,.51,0x24254c],[.122,.663,.612,0x3c2769],[.254,.984,.573,0x712971],
            [.423,1.12,.437,0xba316e],[.579,1.073,.321,0xe64d70],
            [.741,.942,.178,0xd42162],[.891,1.026,.012,0xfb8953]
        ];
        const short=[
            [-.042,.092,.336,0x2c264e],[.014,.377,.678,0x284069],
            [.097,.761,.433,0x207581],[.146,1.017,.307,0x229687],
            [.119,1.224,.191,0x57c9a4],[.017,1.426,.012,0xb2f397]
        ];
        function sepal(theta,shape,outer) {
            let previous;
            const size=.95+rnd()*.097;
            for(let i=0;i<shape.length;i++) {
                let [t,r,b,c]=shape[i];
                const portion=i/(shape.length-1);
                if(bud) {
                    if(outer) { t+=portion*.23;r*=.91; }
                    else { t+=.094*portion;r-=.77*pow(portion,4);b*=1.13; }
                }
                const row=[-1,-.72,0,.72,1].map((f,j)=>{
                    const angle=theta+f*b+sin(portion*PI)*.094;
                    const k=abs(f), tip=r*(1+portion*(size-1));
                    const elevation=t+pow(k,2)*sin(portion*PI)*(outer?.026:.058);
                    const p=point(angle,elevation,tip+(.056-.094*k)*sin(portion*PI));
                    let tone=C(c,f<0?.737:1);
                    if(j===0||j===4)tone=mix(c,outer?0x8bdcbc:0xff9166,outer?.22:.36);
                    if(j===2)tone=mix(c,outer?0x43efc4:0xff608b,outer?.36:.26);
                    return calyx.vert(p,tone,wind(elevation),j/4,portion);
                });
                if(previous)calyx.bridge(previous,row,false);
                previous=row;
            }
        }
        for(let j=0;j<5;j++) {
            const theta=PI/2+phase+tau*(j+.5)/5;
            sepal(theta,long,false);sepal(theta+PI/5,short,true);
        }
        if(bud)return;
        for(let i=0;i<4;i++) {
            const a=i*tau/4+.639;
            const end=1.124+[.071,.142,.038,.097][i], s=.14+.129*rnd();
            const path=[point(a,.897,.096),point(a,.991,.142),point(a+.066,1.06,s*.93),point(a+.18,end,s)];
            shoot(nectar,path,5,5,t=>length*(.018-.012*t),
                t=>mix(0xcd2462,0xff9750,t),t=>wind(.897+t*(end-.897)));
            drop(pollen,path.at(-1),axis,length*.128,width*.094,0xff6a21,0xffbd44,0xffee90,wind(end));
        }
    }
    lantern(main,13,[.096,-1,.033],.365,.166);
    lantern(west,5,[-.116,-1,.049],.272,.122);
    lantern(east,5,[.391,1,.106],.206,.071,true);
    for(const surface of [rind,foliage,calyx,nectar,pollen])surface.finish(root);
    return root;
}

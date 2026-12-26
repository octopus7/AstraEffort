import * as THREE from 'three';

// The Amber Way.  The boards are cut from the same oak as the post.
export const view = [0.455, 0.245, 1];

const pi = Math.PI, tau = 2 * pi;
const { cos, sin, sqrt, max, min, abs, pow } = Math;
const vec = (x=0, y=0, z=0) => new THREE.Vector3(x,y,z);
const col = (s, f=1) => s.isColor ? s.clone().multiplyScalar(f) : new THREE.Color(s).multiplyScalar(f);
const tint = (s,t,f) => col(s).lerp(col(t),f);
const local = (m, p=[0,0,0], a=[0,0,0], scale=[1,1,1]) => m.clone().multiply(
    new THREE.Matrix4().compose(vec(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...a,'YXZ')), vec(...scale))
);

function rng(seed) {
    return () => {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        return seed / 4294967296;
    };
}

// Long tapered strokes bent around the eyes of the timber, with a narrow
// bright edge on the deepest cuts. The painted faces have worn-through ends.
function oak(seed, colors, eyes, paint = false) {
    const r = rng(seed), w = 1152, h = 384;
    const canvas = document.createElement('canvas');
    canvas.width=w; canvas.height=h;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createLinearGradient(0,0,0,h);
    colors.forEach((c,i) => grad.addColorStop(i/(colors.length-1),c));
    ctx.fillStyle=grad; ctx.fillRect(0,0,w,h);
    const knots = eyes.map(([x,y,k])=>[x*w,y*h,k]);
    function bent(x, y) {
        let a = y + 6*sin(x*.009+y*.018+seed) + 2.5*sin(x*.023-y*.012+seed);
        for (const [kx,ky,k] of knots) {
            const dy=(a-ky)/(32*k), dx=(x-kx)/(85*k);
            a+=32*k*Math.sign(dy)*Math.exp(-dx*dx-abs(dy)*.72);
        }
        return a;
    }
    function streak(x0,y0,len,size,slant,offset,c,alpha) {
        const steps=max(4,Math.ceil(len/16));
        ctx.beginPath();
        for (let i=0; i<=steps*2; i++) {
            const t=1-abs(1-i/steps), x=x0+t*len;
            const b=sin(t*pi)*(i<=steps ? -1 : 1)*(1+.2*sin(t*8+x0));
            const y=bent(x,y0) + b*size*.5+t*slant + offset;
            ctx.lineTo(x,y);
        }
        ctx.closePath();
        ctx.globalAlpha=alpha; ctx.fillStyle=c; ctx.fill();
    }
    const dark = paint ? '#111724' : '#3a150e';
    for (let i=0;i<96;i++) {
        streak(-370+r()*1500,-40+r()*(h+80),130+r()*910,7+26*r(),12*r()-6,0,
            r()>.45 ? '#fff1bb' : dark, .026+r()*.055);
    }
    for (let i=0;i<164;i++) {
        const x=-160+r()*1340, y=r()*h, len=30+360*r(), width=1.5+5*pow(r(),2), slope=10*r()-5;
        if (i%5===0) streak(x,y,len,width*.48,slope,width*.64,'#ffe9b3',.38);
        streak(x,y,len,width,slope,0,i%4 ? dark : '#ffe3ae',(.09+r()*.27)*(paint?.74:1));
    }
    for (const [x,y,k] of knots) {
        ctx.save(); ctx.translate(x,y); ctx.scale(k,k); ctx.rotate(.06);
        for(let i=0;i<5;i++) {
            const q=1-i*.185;
            ctx.beginPath();
            ctx.moveTo(-81*q,0); ctx.bezierCurveTo(-36*q,-5*q, -36*q,-30*q,-2*q,-29*q);
            ctx.bezierCurveTo(33*q,-28*q, 36*q,-6*q,69*q,-2*q);
            ctx.bezierCurveTo(23*q,9*q,19*q,26*q,-6*q,26*q);
            ctx.bezierCurveTo(-31*q,27*q,-32*q,6*q,-81*q,0);
            ctx.fillStyle = i%2 ? '#f8bd78' : dark;
            ctx.globalAlpha = (i%2?.26:.5)*(paint?.63:1);
            ctx.fill();
        }
        ctx.restore();
    }
    for(let i=0;i<(paint?65:25);i++) {
        const x=-30+r()*1150, y=h*(i%2 ? .23+pow(r(),2)*.1 : .77-pow(r(),2)*.1);
        const s=20+90*r(), a=2+5*r(), slope=r()*7-3;
        streak(x,y,s,a,slope,-1,dark,.58);
        streak(x,y,s,a*.68,slope,2,'#ffba6a',.63);
    }
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    return map;
}

// Bake each little piece directly into its material's mesh.
function graphics(root) {
    const batches = [], cache = new Map();
    function finish() {
        for (const {position,normal,uv,color,material} of batches) {
            if (!position.length) continue;
            const g = new THREE.BufferGeometry();
            for(const [k,values,n] of [['position',position,3],['normal',normal,3],['uv',uv,2],['color',color,3]])
                g.setAttribute(k,new THREE.Float32BufferAttribute(values,n));
            const mesh = new THREE.Mesh(g,material);
            mesh.name=material.name; mesh.castShadow=mesh.receiveShadow=true;
            root.add(mesh);
        }
    }
    function stock(name, roughness, metalness=0, map=null) {
        const material=new THREE.MeshStandardMaterial({name, vertexColors:true, roughness,metalness,map});
        const batch={material,position:[],normal:[],uv:[],color:[]};
        batches.push(batch); return batch;
    }
    function pen(m,b) {
        const nm = new THREE.Matrix3().getNormalMatrix(m);
        function pt(x,y,z,tone,u=x+.5,v=y+.5,n=null) {
            if (!tone.isColor) {
                if(!cache.has(tone)) cache.set(tone,col(tone));
                tone = cache.get(tone);
            }
            return {p:vec(x,y,z).applyMatrix4(m),c:tone,u,v,n:n&&n.clone().applyNormalMatrix(nm)};
        }
        function tri(a,d,e) {
            const face = vec().subVectors(d.p,a.p).cross(vec().subVectors(e.p,a.p));
            if (face.lengthSq()<1e-18) return;
            face.normalize();
            for(const {p,c,u,v,n} of [a,d,e]) {
                const normal=n||face;
                b.position.push(p.x,p.y,p.z);
                b.normal.push(normal.x,normal.y,normal.z);
                b.color.push(c.r,c.g,c.b);
                b.uv.push(u,v);
            }
        }
        function quad(a,b,c,d) { tri(a,b,c); tri(a,c,d); }
        function join(a,b,close=true) {
            for (let i=0;i<a.length-(close?0:1);i++) {
                const j=(i+1)%a.length;
                quad(a[i],a[j],b[j],b[i]);
            }
        }
        return {pt,tri,quad,join};
    }
    return {finish, stock, pen};
}

const ccw = outline => {
    let area=0;
    outline.forEach(([x,y],i) => {
        const [a,b]=outline[(i+1)%outline.length]; area+=x*b-y*a;
    });
    return area<0 ? outline.slice().reverse() : outline;
};
function inset(points,radius) {
    return points.map(([x,y],i) => {
        const [u,v]=points[(i+points.length-1)%points.length], [a,b]=points[(i+1)%points.length];
        const e=new THREE.Vector2(x-u,y-v).normalize(), f=new THREE.Vector2(a-x,b-y).normalize();
        const d=radius/max(.43,1+e.dot(f));
        return [x-(e.y+f.y)*d, y+(e.x+f.x)*d];
    });
}
const boardUV=(x,y)=>[(x+.39)/1.76,y/.64+.5];
function flat(brush, poly, z, tone, holes=[], front=true, uv=boardUV) {
    const asVectors = path => path.map(([x,y])=>new THREE.Vector2(x,y));
    const indices=THREE.ShapeUtils.triangulateShape(asVectors(poly),holes.map(asVectors));
    const verts=[poly,...holes].flat().map(([x,y])=>brush.pt(x,y,z,typeof tone==='function'?tone(x,y):tone,...uv(x,y)));
    for(const [a,b,c] of indices) brush.tri(verts[a],verts[front?b:c],verts[front?c:b]);
}
function band(brush, outer, inner, z0, z1, c0, c1=c0) {
    const line=(poly,z,c) => poly.map(([x,y])=>brush.pt(x,y,z,c,...boardUV(x,y)));
    brush.join(line(outer,z0,c0),line(inner,z1,c1));
}
const circ = (x,y,rx,ry=rx,n=12) =>
    Array.from({length:n},(_,i)=>[x+cos(tau*i/n)*rx,y+sin(tau*i/n)*ry]);

export function createProp() {
    const root=new THREE.Group();
    root.name='The Amber Way • crossroads sign';
    const M=new THREE.Matrix4(), {finish,stock,pen}=graphics(root);
    const rand=rng(5027);
    const oakFace=stock('Quarter-sawn honey oak · heartwood and grain',.78,0,
        oak(51,['#f8bc60','#e69b45','#d78330','#ac5426','#75301b'],[[.25,.32,.57],[.51,.625,.8],[.91,.4,.45]]));
    const oakPost=stock('Oiled crooked oak · split trunk',.8,0,
        oak(32,['#cb763b','#ac5526','#cf783c','#944323','#71321d'],[[.175,.46,1.24],[.48,.61,1],[.82,.35,.72]]));
    const teal=stock('Castle way · weathered kingfisher enamel',.68,0,
        oak(45,['#4ccdc1','#23a8a1','#128585','#0a626f','#114356'],[[.115,.43,.59],[.663,.645,.42]],true));
    const red=stock('Inn way · madder lake milk paint',.71,0,
        oak(77,['#ff9c68','#ec6d46','#be4230','#9e2929','#79212d'],[[.36,.64,.52],[.868,.42,.66]],true));
    const wood=stock('Freshly hewn sapwood · cut bevels and splits',.83);
    const iron=stock('Blued wrought iron · rubbed facets',.52,.48);
    const brass=stock('Hand-hammered amber brass',.39,.54);
    const paint=stock('Hand-cut pictograms · buttercream and midnight blue',.66);
    const flax=stock('Golden flax · twisted three-ply cord',.87);
    const greens=stock('Climbing ivy · folded leaves and veins',.76);
    const froth=stock('Ale charm · ivory-glazed carved foam',.48);
    froth.material.color.set(0xedd9bb);

    // The rotation axis is Y. Duplicate the rim to keep the side UV seam tidy.
    function turn(m,mat,profile,sides=12,start=0,closed=true) {
        const p=pen(m,mat);
        let prev=null;
        profile.forEach(([y,r,c],k) => {
            const ring=[];
            for(let i=0;i<=sides;i++) {
                const theta=start+tau*i/sides;
                ring.push(p.pt(r*cos(theta),y,-r*sin(theta),c,i/sides,k/(profile.length-1)));
            }
            if (prev) p.join(prev,ring,false);
            if(closed && (k===0 || k===profile.length-1)) {
                const mid=p.pt(0,y,0,c);
                for(let i=0;i<sides;i++) p.tri(mid,ring[k?i:i+1],ring[k?i+1:i]);
            }
            prev=ring;
        });
    }
    function rivet(m, pos, r, front=0, gilded=true) {
        const pin=local(m,pos,[pi/2,front,0],[r,r,r]);
        turn(pin,iron,[[-.08,1.14,0x342022],[.12,1.13,0x34242a],[.23,.97,0x526072],[.25,.85,0x26313c]],9,.26);
        turn(pin,gilded?brass:iron,[[.21,.75,gilded?0xab551f:0x2e3444],[.45,.72,gilded?0xd88732:0x606f80],
            [.69,.49,gilded?0xffd174:0x9bb1b6],[.75,.34,gilded?0xffe6a1:0xb1c4c8]],7,.13);
    }

    // Swept rounded vine, forged bar, or twisting rope. The helical flutes
    // are modeled into the cross section of the cord.
    function sweep(m,mat,path,r,c,segments=24,sides=7,twist=0,closed=false) {
        const p=pen(m,mat);
        const curve=new THREE.CatmullRomCurve3(path.map(v=>vec(...v)),closed);
        const pts=curve.getSpacedPoints(segments), frames=curve.computeFrenetFrames(segments,closed);
        let last;
        for(let i=0;i<=segments;i++) {
            const f=i/segments, radius=typeof r==='function'?r(f):r;
            const center=pts[i], normal=frames.normals[i], bitan=frames.binormals[i];
            const main=typeof c==='function'?c(f):c;
            const row=[];
            for(let j=0;j<=sides;j++) {
                const a=j*tau/sides, phase=a*3-twist*f*tau;
                const q=twist ? pow(.5+.5*cos(phase),2) : 0;
                const n=normal.clone().multiplyScalar(cos(a)).addScaledVector(bitan,sin(a));
                const v=center.clone().addScaledVector(n,radius*(1-.155*q));
                const t=twist? .48*sin(phase)*(.5+.5*cos(phase)):0;
                const norm=n.addScaledVector(normal,t*sin(a)).addScaledVector(bitan,-t*cos(a)).normalize();
                row.push(p.pt(v.x,v.y,v.z,col(main,1-.55*q),j/sides,f,norm));
            }
            if(last) p.join(last,row,false);
            if(!closed && (i===0||i===segments)) {
                const ctr=p.pt(center.x,center.y,center.z,col(main,.62));
                for(let j=0;j<sides;j++) p.tri(ctr,row[i?j:j+1],row[i?j+1:j]);
            }
            last=row;
        }
    }

    function sign(m,d,index) {
        const L=path=>ccw(path.map(([x,y])=>[d*x,y]));
        const coast=[
            [-.347,-.169],[-.32,-.199],[-.17,-.201],[-.122,-.187],[-.1,-.202],
            [.24,-.197],[.56,-.211],[.62,-.197],[.806,-.199],[.864,-.194],
            [.842,-.267],[.864,-.284],[1.106,-.156],[1.129,-.12],[1.158,-.126],
            [1.31,-.026],[1.315,.009],[1.276,.044],[.889,.28],[.853,.279],
            [.873,.197],[.687,.204],[.419,.207],[.381,.191],[.343,.205],
            [.06,.199],[-.221,.207],[-.317,.183],
            [-.336,.137],[-.32,.087],[-.217,.062],[-.335,.051],
            [-.305,-.061],[-.321,-.095]
        ];
        const border=[
            [-.271,-.141],[-.18,-.156],[.084,-.15],[.559,-.166],[.701,-.156],
            [.922,-.151],[.913,-.206],[1.23,-.016],[1.244,.001],[1.217,.021],
            [.921,.204],[.929,.151],[.608,.161],[.189,.159],[-.23,.158],
            [-.269,.14],[-.262,.111],[-.144,.073],[-.271,.014],[-.26,-.056]
        ];
        if(index===1) {
            coast[28]=[-.319,.128]; coast[29]=[-.27,.094]; coast[30]=[-.205,.08];
            coast[31]=[-.308,.033]; coast[32]=[-.352,-.135]; coast[33]=[-.34,-.156];
            coast[24]=[.351,.207]; coast[5]=[.2,-.206];
            border[17]=[-.121,.082]; border[18]=[-.259,-.012];
        }
        if(index===2) {
            coast[1]=[-.27,-.205]; coast[2]=[-.206,-.204]; coast[3]=[-.17,-.174];
            coast[29]=[-.333,.108]; coast[30]=[-.211,.053]; coast[31]=[-.304,.062];
            coast[32]=[-.337,-.028]; coast[33]=[-.326,-.09]; coast[23]=[.383,.206];
            border[17]=[-.128,.04]; border[18]=[-.262,.009];
        }
        const outline=L(coast), inside=L(border);
        const back=inset(outline,.012), front=inset(outline,.014);
        const hp=pen(m,wood), raw=pen(m,oakFace), face=pen(m,[teal,red,oakFace][index]), carving=pen(m,paint);
        // Deep edges. End grain is dark where the jaw of the axe bit in.
        flat(raw,back,-.076,0xd3b5a2,[],false);
        band(hp,back,outline,-.076,-.063,0x8e4926,0xc67437);
        for(let i=0;i<outline.length;i++) {
            const [x0,y0]=outline[i], [x1,y1]=outline[(i+1)%outline.length];
            const shade=.72+rand()*.27;
            const a=col(0xa05127,shade), b=col(0xde8f47,shade);
            hp.quad(hp.pt(x0,y0,-.063,a), hp.pt(x1,y1,-.063,a), hp.pt(x1,y1,.057,b),hp.pt(x0,y0,.057,b));
        }
        band(hp,outline,front,.057,.074,0xc67a36,0xffc674);
        flat(raw,front,.074,0xfff3df,[inside]);
        const panel=inset(inside,.012);
        band(hp,inside,panel,.074,.065,0x89441d,0x46211e);
        flat(hp,inside,-.077,0x804120,[],false);
        // The reverse plank carries exposed raw wood and two clinched nail ends.
        flat(raw,panel,-.0776,0xfbe1c3,[],false);

        const ivory=0xffefab, cream=0xfff4ce, gold=0xffca52, blue=0x172f40;
        const ink=index===2?blue:ivory, glyphs=[], details=[];
        function symbol(path,c=ink,edge=.006) {glyphs.push([L(path),c,edge]);}
        function cut(path,c=0x482225) {details.push([L(path),c]);}
        function spark(x,y,a,h,c=ink) {
            symbol([[x,y+h],[x+a*.33,y+h*.22],[x+a,y],[x+a*.31,y-h*.18],[x,y-h],
                [x-a*.32,y-h*.22],[x-a,y],[x-a*.27,y+h*.16]],c,.0038);
        }
        symbol([[.79,.087],[.844,.089],[.964,.001],[.841,-.088],[.788,-.081],[.89,0]],ink);
        symbol([[.936,.111],[1.018,.092],[1.158,.002],[1.002,-.096],[.925,-.11],[1.059,.001]],index===2?blue:gold);
        spark(-.129,-.043,.048,.065,index===2?blue:gold);
        if(index===0) {
            // Crenellated citadel with an open gate and three arrow slits.
            symbol([
                [.25,-.119],[.25,-.092],[.264,-.081],[.262,.001],[.246,.019],[.246,.071],
                [.281,.071],[.281,.046],[.31,.046],[.31,.071],[.339,.071],[.339,.047],
                [.368,.047],[.368,.071],[.39,.071],[.39,.093],[.371,.102],[.371,.135],
                [.417,.135],[.417,.109],[.45,.109],[.45,.135],[.492,.135],[.492,.109],
                [.525,.109],[.525,.135],[.571,.135],[.571,.101],[.553,.092],[.553,.071],
                [.577,.071],[.577,.046],[.606,.046],[.606,.071],[.635,.071],[.635,.046],
                [.664,.046],[.664,.071],[.699,.071],[.699,.02],[.685,.001],
                [.683,-.081],[.699,-.096],[.699,-.119],[.519,-.119],[.519,-.063],[.511,-.042],
                [.49,-.025],[.471,-.015],[.447,-.026],[.43,-.045],[.425,-.063],[.425,-.119]
            ],cream,.0055);
            for(const x of [.324,.471,.622]) {
                const y=x===.471?.044:-.028;
                cut([[x-.015,y-.024],[x-.015,y+.011],[x,y+.029],[x+.015,y+.011],[x+.015,y-.024]],0x17404a);
            }
            spark(.174,.024,.034,.047,gold);
            spark(.748,.084,.021,.033,gold);
        } else if(index===1) {
            // Foaming tankard. The dark spaces between the parts are intact paint.
            symbol([[.316,.033],[.56,.033],[.573,-.081],[.561,-.128],[.321,-.128],
                [.306,-.093]],gold);
            symbol([[.588,.026],[.65,.026],[.687,.004],[.692,-.038],[.67,-.067],
                [.594,-.106],[.591,-.071],[.643,-.039],[.649,-.01],[.589,-.007]],ivory,.004);
            symbol([[.306,.052],[.284,.073],[.298,.105],[.337,.115],[.362,.107],
                [.397,.139],[.44,.137],[.471,.112],[.515,.124],[.565,.103],
                [.58,.077],[.56,.052]],cream);
            for(const x of [.383,.453,.521]) cut([[x-.009,.017],[x+.004,.016],[x+.012,-.098],[x-.006,-.093]],0x9f4d25);
            spark(.206,.019,.046,.067,ivory);
            spark(.716,.08,.032,.042,gold);
            spark(.237,-.087,.018,.026,gold);
        } else {
            // The twin summits of the Nightpass, with a rising sun behind.
            symbol([[.188,-.1],[.318,.072],[.389,-.008],[.504,.138],[.738,-.104]],blue,.006);
            cut([[.417,-.025],[.51,.098],[.612,-.017],[.548,.016],[.51,-.025],[.482,.011]],cream);
            cut([[.269,-.039],[.319,.035],[.367,-.034],[.322,-.012]],cream);
            symbol(circ(.205,.077,.049,.052,14),cream,.004);
            spark(.707,.07,.037,.048);
        }
        flat(face,panel,.065,(x,y)=>col(index===2?0xfff7dd:0xfff8f5,.91+.08*d*x+.54*y),glyphs.map(v=>v[0]));
        for(const [shape,c,r] of glyphs) {
            const core=inset(shape,r);
            const dark=index===0?0x0a3336:index===1?0x641d20:0x612811;
            band(carving,shape,core,.065,.056,dark,dark);
            const crest=inset(shape,r+.0022);
            band(carving,core,crest,.056,.061,col(c,.62),c);
            flat(carving,crest,.061,(_,y)=>col(c,1+y*.95));
        }
        for(const [shape,c] of details) flat(carving,shape,.0615,c);
        // The lower rim of each board has a handful of long gouges.
        for(let i=0;i<9;i++) {
            const x=-.194+rand()*.924,y=i%2?-.182:.18,k=.016+rand()*.066;
            flat(hp,L([[x,y],[x+k*.34,y+.004],[x+k,y-.001],[x+k*.72,y-.004]]),.0745,i%3?0x994d28:0xffce7c);
        }
        for (const y of [-.092,.086]) {
            const x=(y>0?.013:-.009)*d;
            const scallop=circ(x,y-.004,.044,.043,9);
            flat(hp,scallop,.0656,[0x134849,0x77211b,0x874421][index]);
            rivet(m,[x,y,.065],.035,0,false);
        }
    }

    const upper=local(M,[-.037,2.074,.193],[0,.09,.175]);
    const middle=local(M,[.041,1.552,.199],[0,.014,-.092],[1.085,.985,1]);
    const lower=local(M,[-.065,1.067,.196],[0,.191,-.079],[.94,.96,1]);
    sign(upper,1,0);
    sign(middle,-1,1);
    sign(lower,1,2);

    const shaft=[
        [.009,.055,.124,.112], [.027,.052,.151,.133],[.19,.021,.148,.136],
        [.361,-.039,.135,.13],[.585,-.104,.139,.129],[.824,-.113,.132,.132],
        [1.075,-.065,.133,.135],[1.321,.001,.13,.126],[1.552,.041,.128,.131],
        [1.848,.013,.14,.133],[2.074,-.037,.134,.127],[2.28,-.076,.129,.128],[2.503,-.109,.123,.124]
    ];
    function section(y) {
        let k=1;
        while(k<shaft.length-1&&shaft[k][0]<y) k++;
        const bottom=shaft[k-1],top=shaft[k], f=(y-bottom[0])/(top[0]-bottom[0]);
        return bottom.map((value,i)=>value*(1-f)+top[i]*f);
    }
    // Front, right, back and left faces separated by broad axe-cut chamfers.
    const oct=[[.72,1],[1,.74],[1,-.69],[.69,-1],[-.72,-1],[-1,-.7],[-1,.72],[-.7,1]];
    function shaftRing([y,x,w,h],extra=0) {
        return oct.map(([a,b])=>[x+(w+extra)*a,y,(h+extra)*b]);
    }
    {
        const p=pen(M,oakPost), end=pen(M,wood);
        for(let j=0;j<8;j++) {
            const base= j%2?1:.98+rand()*.24;
            let last;
            const rows=shaft.map(s=>s[0]).concat([.24,.295,.625,.651,.852,.931,1.216,1.348,1.742,1.871,2.226,2.32]);
            for(const y of rows.sort((a,b)=>a-b)) {
                const segment=section(y);
                const pts=shaftRing(segment),u=segment[0]/2.508;
                const shadow=(center,falloff)=>Math.exp(-pow((y-center)/falloff,2));
                const bands=shadow(.212,.055)+shadow(.732,.107)+shadow(2.388,.115);
                const boards=j===7||j===6||j===0 ? shadow(1.067,.254)+shadow(1.552,.252)+shadow(2.074,.248) : 0;
                const shade=base*(segment[0]<.03?.54:1)*(1-.53*bands)*(1-.56*boards);
                const color=col(j%2?0xffecd7:0xfffbdf,shade);
                const side=[p.pt(...pts[j],color,u,.03),p.pt(...pts[(j+1)%8],color,u,.99)];
                if(last) p.join(last,side,false);
                last=side;
            }
        }
        for(const k of [0,shaft.length-1]) {
            const ring=shaftRing(shaft[k]).map(v=>end.pt(...v,0x753826));
            for(let i=1;i<7;i++) end.tri(ring[0],ring[k?i:i+1],ring[k?i+1:i]);
        }
        // Checks in exposed timber below the low rope collar.
        for(const [j,u,y,h,w] of [[7,.63,.302,.272,.029],[7,.19,.236,.19,.017],[1,.34,.39,.23,.023],[3,.49,.232,.336,.024],[5,.77,.26,.288,.013]]) {
            let last=null;
            for(const [f,k] of [[0,.8],[.23,1],[.38,.59],[.48,.64],[.64,.32],[.79,.21],[1,0]]) {
                const ring=shaftRing(section(y+f*h),.0014);
                const a=vec(...ring[j]),b=vec(...ring[(j+1)%8]);
                const step=u+sin(f*8)*.062 + (f>.48?.055:0);
                const pts=[-.5,.26,.5].map((v,i)=>{
                    const P=a.clone().lerp(b,step+v*k*w/.2);
                    return end.pt(P.x,P.y,P.z,[0x401e1c,0x4e2117,0xffb055][i]);
                });
                if(last) end.join(last,pts,false);
                last=pts;
            }
        }
    }
    // Tapered forged washers spread the load of the clinched spikes across
    // the back of the post, clear of its bevels.
    for(const y of [1.067,1.552,2.074]) {
        const [,x,,depth]=section(y);
        const plate=local(M,[x,y,-depth],[0,pi,0]);
        const p=pen(plate,iron), outline=ccw([[0,-.142],[.049,-.111],[.043,-.071],[.027,0],
            [.043,.072],[.049,.109],[0,.145],[-.049,.109],[-.043,.072],[-.027,0],[-.043,-.071],[-.049,-.111]]);
        const face=inset(outline,.006);
        band(p,outline,outline,-.015,.011,0x241b1f,0x443740);
        band(p,outline,face,.011,.018,0x394051,0x7c8c9b);
        flat(p,face,.018,0x3a4b5c);
        for(const dy of [.089,-.089]) rivet(plate,[0,dy,.018],.028);
        flat(p,ccw([[0,.03],[.013,0],[0,-.03],[-.013,0]]),.019,0x171b24);
    }
    function collar(profile,mat=iron) {
        const p=pen(M,mat);
        let last;
        for(const [y,r,c] of profile) {
            const row=shaftRing(section(y),r).map(([x,y,z],i)=>p.pt(x,y,z,c,i/8,y));
            if(last) p.join(last,row);
            last=row;
        }
    }
    collar([[.059,-.004,0x292232],[.067,.02,0x382d2b],[.079,.026,0x526071],[.091,.026,0x67767d],
        [.103,.018,0x353949],[.204,.016,0x38475b],[.213,.025,0x596980],[.23,.023,0x84939a],[.238,-.003,0x39252a]]);
    collar([[.106,.017,0x994a20],[.109,.021,0xffc95a],[.117,.021,0xe7983a],[.12,.016,0x512519]],brass);
    for(let j=0;j<4;j++) {
        const a=j*pi/2;
        rivet(M,[.026+sin(a)*.162,.166,cos(a)*.152],.025,a);
    }

    // Slightly bent copper cap. The eaves project well beyond the rope.
    const cap=local(M,[-.1,2.439,0],[-.036,.032,.112]);
    function roof(mat,profile) {
        const p=pen(cap,mat);
        let last;
        for(const [y,r,c] of profile) {
            const row=oct.map(([x,z],i)=>p.pt(x*r,y+r*.1*(abs(x*z)-.5),z*r,c,i/8,y));
            if(last) p.join(last,row);
            last=row;
        }
    }
    roof(iron,[[.002,.108,0x23181c],[-.016,.162,0x292534],[-.011,.185,0x566179],
        [.028,.193,0x354255],[.05,.214,0x344556],[.065,.219,0x65818e],[.089,.169,0x496176],
        [.136,.117,0x334956],[.191,.072,0x476177],[.224,.044,0x375461],[.242,.024,0x83949b]]);
    roof(brass,[[.026,.192,0x784422],[.039,.219,0xb66d27],[.052,.228,0xefaa43],[.066,.225,0xffcf65],[.074,.201,0x873e18]]);
    for(let i=0;i<4;i++) {
        const angle=pi*.5*i;
        const diag=local(cap,[0,0,0],[0,angle,0]);
        sweep(diag,brass,[[.156,.069,.158],[.118,.093,.119],[.083,.141,.083],[.051,.194,.051],[.024,.235,.024]],
            f=>.009-.003*f,0xe39c49,10,6);
        rivet(diag,[0,.013,.19],.021);
    }
    turn(cap,brass,[[.219,.031,0x90481d],[.238,.047,0xffc449],[.248,.047,0xd88d2e],
        [.259,.032,0xa95120],[.309,.013,0xffcf5a],[.323,.004,0xffe082]],8,pi/8);

    function binding(lo,turns,r,offset) {
        const path=[];
        for(let i=0;i<=turns*32;i++) {
            const theta=i*tau/32+offset, y=lo+i/32*r*1.92;
            const [,x,w,h]=section(y), a=cos(theta),b=sin(theta);
            const edge=pow(pow(abs(a),5)+pow(abs(b),5),-.2);
            path.push([x+(w+r*.85)*edge*a,y+.007*sin(2*theta)+.003*sin(theta*.24),(h+r*.85)*edge*b]);
        }
        sweep(M,flax,path,r,f=>tint(0xbe722f,0xffcd71,.3+f*.7),Math.ceil(turns*149),15,turns*28);
    }
    binding(.665,4,.0198,pi*.76);
    binding(2.297,3,.021,pi*.82);
    function tie(x,y,z,flip) {
        const knot=local(M,[x,y,z],[0,flip<0?-.62:.54,flip*.41]);
        sweep(knot,flax,[[-.069,-.058,-.037],[-.048,-.049,.021],[.001,-.035,.054],
            [.05,-.002,.052],[.055,.045,.012],[.019,.072,-.036]],.019,0xf4b95c,36,12,8);
        sweep(knot,flax,[[.068,-.061,-.037],[.027,-.054,.018],[-.025,-.012,.069],
            [-.056,.027,.041],[-.041,.074,-.031]],.018,0xffce71,37,12,8);
    }
    tie(-.208,2.358,.116,-1);
    tie(.016,.728,.132,1);
    sweep(M,flax,[[-.21,2.362,.163],[-.286,2.383,.162],[-.335,2.341,.148],[-.372,2.249,.143],
        [-.405,2.207,.17],[-.476,2.189,.184]],.018,0xdf9840,62,12,13);
    sweep(M,flax,[[.024,.712,.171],[.088,.679,.182],[.099,.592,.183],[.079,.52,.147],[.099,.46,.137]],
        .016,0xe89b3e,47,12,10);
    for(const [x,y,z] of [[-.476,2.189,.184],[.099,.46,.137]]) {
        const left=x<0;
        for(let i=0;i<4;i++) {
            const a=tau*i/4,dx=left?-.036:.02*cos(a),dy=left?.021*cos(a):-.044;
            sweep(M,flax,[[x,y,z],[x+dx*.38,y+dy*.44,z+.01*sin(a)],[x+dx,y+dy,z+.024*sin(a)]],
                f=>.009*(1-.7*f),0xffc66a,5,5);
        }
    }

    function oval(m,mat,rx,ry,r,c) {
        const path=[];
        for(let i=0;i<12;i++) path.push([rx*cos(tau*i/12),ry*sin(tau*i/12),0]);
        sweep(m,mat,path,r,c,24,7,0,true);
    }
    function bud(m,mat,pos,scale,c,n=12,h=7) {
        const p=pen(local(m,pos,[0,0,0],scale),mat);
        let prev;
        for(let i=0;i<=h;i++) {
            const a=pi*(i/h-.5), ring=[];
            for(let j=0;j<=n;j++) {
                const b=tau*j/n, x=cos(b)*cos(a),z=-sin(b)*cos(a),y=sin(a);
                ring.push(p.pt(x,y,z,col(c,.92+.13*y),j/n,i/h,vec(x,y,z)));
            }
            if(prev)p.join(prev,ring,false);
            prev=ring;
        }
    }

    // The inn's little wooden ale charm swings from articulated oval links.
    const anchor=local(middle,[-.908,-.205,.086],[0,0,.092],[.922,1.014,1]);
    {
        const forge=pen(anchor,iron);
        const pad=ccw([[-.034,-.023],[-.04,.033],[0,.072],[.04,.033],[.034,-.023]]);
        const top=inset(pad,.007);
        band(forge,pad,pad,-.048,.004,0x201a20,0x34333e);
        band(forge,pad,top,.004,.013,0x404d62,0x758498);
        flat(forge,top,.013,0x485368);
        rivet(anchor,[0,.025,.013],.021);
        for(let i=0;i<5;i++) {
            const angle=i%2?.96:-.61;
            oval(local(anchor,[0,-.032-.052*i,0],[0,angle,0]),i===0?iron:brass,.0255,.039,.009,
                i===0?0x435266:0xe39b49);
        }
    }
    const bail=local(anchor,[0,-.264,0],[0,.068,-.141]);
    const mug=local(bail,[0,-.29,0]);
    sweep(mug,iron,[[-.132,.089,.03],[-.151,.138,.03],[-.134,.224,.017],[-.076,.267,.005],
        [0,.291,0],[.076,.267,.005],[.134,.224,.017],[.151,.138,.03],[.132,.089,.03]],
        .009,0x526377,38,8);
    // Round-bellied staves with a chamfer on each side.
    turn(mug,wood,[[-.146,.111,0x582616],[-.126,.117,0x482023],[0,.124,0x49211c],[.145,.108,0x743818]],12);
    {
        const p=pen(mug,oakFace), n=12;
        for (let i=0;i<n;i++) {
            let prev;
            const light=.84+rand()*.26;
            for(const [y,r] of [[-.139,.122],[-.111,.126],[-.063,.133],[.008,.136],[.091,.13],[.142,.12]]) {
                const row=[-.488,-.407,.407,.488].map((k,j)=>{
                    const theta=(i+k)*tau/n,edge=j===0||j===3;
                    const radius=r-(edge?.007:0);
                    return p.pt(radius*cos(theta),y,-radius*sin(theta),col(edge?0xae5623:0xffc172,light),
                        y*2.3+.46,.44+k*.28);
                });
                if(prev)p.join(prev,row,false);
                prev=row;
            }
        }
    }
    const cask=local(mug,[0,0,0],[0,pi/12,0]);
    for(const [lo,r] of [[-.145,.133],[.081,.136]]) {
        turn(cask,iron,[[lo,r-.014,0x2a1a20],[lo+.005,r,0x604231],[lo+.011,r+.003,0xac7341],
            [lo+.018,r+.002,0x455572],[lo+.049,r+.002,0x5f7783],[lo+.053,r+.004,0x958060],
            [lo+.061,r+.001,0x49302a],[lo+.066,r-.013,0x372623]],12);
        for(const y of [lo+.008,lo+.052]) {
            turn(cask,brass,[[y,r+.001,0x99652f],[y+.003,r+.006,0xffc35d],[y+.009,r+.006,0xf4ad4b],[y+.011,r,0x8e5124]],12);
        }
        for(let j=0;j<6;j++) {
            const a=tau*j/6;
            rivet(mug,[sin(a)*(r-.003),lo+.034,cos(a)*(r-.003)],.012,a);
        }
    }
    turn(mug,brass,[[.135,.122,0x703823],[.143,.139,0xda812d],[.153,.14,0xffd269],[.161,.13,0xffd588],[.161,.118,0xc67730]],16);
    turn(mug,wood,[[-.152,.098,0xae5424],[-.144,.119,0xee9c4b]],12);
    turn(mug,brass,[[-.155,.045,0x98541c],[-.15,.06,0xeb9847]],12);
    sweep(mug,brass,[[-.114,.083,0],[-.183,.102,0],[-.224,.083,0],[-.24,.038,0],
        [-.222,-.012,0],[-.161,-.062,0],[-.117,-.079,0]],f=>.021+.009*pow(abs(2*f-1),4),
        f=>tint(0xc46d22,0xffcb60,1-f),26,9);
    for (const side of [-1,1]) {
        rivet(mug,[side*.14,.1,.03],.021,side*pi/2);
    }
    for(const sign of [-1,1]) {
        const medal=pen(local(mug,[0,0,.134*sign],[0,sign<0?pi:0,0]),brass);
        const star=ccw([[0,.063],[.015,.026],[.054,.005],[.015,-.013],[0,-.055],[-.015,-.013],[-.054,.005],[-.015,.026]]);
        const relief=inset(star,.006);
        band(medal,star,star,-.015,.004,0x783818,0xbd6526);
        band(medal,star,relief,.004,.01,0xf09e3a,0xffdf88);
        flat(medal,relief,.01,0xffcb51);
    }
    // A carved, glazed foam head with two runnels past the lip.
    bud(mug,froth,[.002,.163,0],[.128,.038,.13],0xffe5ab,18,8);
    for(const [x,y,z,r] of [[-.064,.18,.018,.062],[.004,.191,-.029,.069],[.068,.172,.028,.052],
        [-.032,.176,.081,.048],[.043,.176,.092,.046],[.093,.17,-.057,.036],[-.05,.166,-.086,.042]]) {
        bud(mug,froth,[x,y,z],[r,r*.84,r],0xffefd1);
    }
    for(const a of [.45,-2.6]) {
        const drip=local(mug,[0,0,0],[0,a,0]);
        sweep(drip,froth,[[0,.187,.084],[.003,.172,.128],[.007,.156,.145],[0,.118,.145],[0,.099,.144]],
            f=>.024-.011*f,0xffeabe,12,9);
        bud(drip,froth,[0,.097,.144],[.014,.018,.014],0xffe9ae,8,5);
    }

    // Lobed ivy leaves. The blade folds back on both sides of the pale
    // midrib, then curls forward towards the point.
    const leafPalette=[
        [0x205444,0x3d9960,0x9ac846],[0x315c33,0x76ae37,0xd2de55],
        [0x165247,0x207964,0x71bf58],[0x32583b,0x489142,0xafe04b]
    ];
    function leaf(m,origin,length,tilt,yaw,scheme) {
        const leafM=local(m,origin,[rand()*.59-.41,yaw,tilt],[length*1.12,length*1.067,length]);
        const p=pen(leafM,greens),[base,mid,tip]=leafPalette[scheme];
        const form=[
            [0,.012,.008,.022],[-.038,.203,.092,.124],[.039,.362,.083,.174],
            [.192,.34,.114,.192],[.47,.478,.069,.181],[.418,.249,.066,.157],
            [.661,.171,.045,.122],[.896,.066,.126,.151],[1,.002,.221,.225]
        ];
        const rows=[];
        for(let k=0;k<form.length;k++) {
            const [y,w,edge,height]=form[k];
            const t=k/(form.length-1),curl=pow(t,2)*.062;
            const row=[];
            const green=t<.5?tint(base,mid,t*2):tint(mid,tip,t*2-1);
            for(const x of [-1,-.41,0,.41,1]) {
                const u=abs(x);
                const z=height*(1-u)+edge*u+.022*x*t;
                row.push([x*w+curl,-y*u-t*(1-u)+.042*x*t,z,
                    col(green,x<0?.82:x===0?1.18:1.1),x*.49+.5,1-t]);
            }
            rows.push(row);
        }
        let front,back;
        for(const row of rows) {
            const points=row.map(v=>p.pt(...v));
            const reverse=row.map(([x,y,z,c,u,v])=>p.pt(x,y,z-.004,col(c,.71),u,v));
            if(front) {
                p.join(points,front,false); p.join(back,reverse,false);
                for(const j of [0,4]) {
                    if(j===0) p.quad(points[j],reverse[j],back[j],front[j]);
                    else p.quad(points[j],front[j],back[j],reverse[j]);
                }
            }
            front=points; back=reverse;
        }
        for(let k=1;k<rows.length-1;k++) {
            const width=.018*(1-k/9),color=tint(tip,0xf9ec99,.18);
            const rib=(i,w)=>{
                const [x,y,z]=rows[i][2];
                return [p.pt(x-w,y,z+.008,color),p.pt(x+w,y,z+.008,color)];
            };
            p.join(rib(k+1,width*.87),rib(k,width),false);
        }
        for(const k of [2,4]) {
            for(const side of [-1,1]) {
                const [x,y,z]=rows[k][2], [a,b,c]=rows[k][2+2*side];
                const pale=tint(mid,tip,.48);
                const v=p.pt(x,y+.014,z+.008,pale), w=p.pt(x,y-.013,z+.008,pale);
                p.tri(side>0?v:w,side>0?w:v,p.pt(x+(a-x)*.78,y+(b-y)*.78,z+(c-z)*.78+.006,pale));
            }
        }
    }
    function vine(m,path,sprigs,r=.014) {
        sweep(m,greens,path,t=>r*(1-t*.72),f=>tint(0x474627,0x77a134,f),max(16,path.length*4),7);
        for (const [i,length,a,yaw,scheme] of sprigs) {
            const [x,y,z]=path[i];
            const stem=[x+.025*sin(a),y-.02*cos(a),z+.028*cos(yaw)];
            sweep(m,greens,[[x,y,z],[(x+stem[0])*.5,y+.012,(z+stem[2])*.5],stem],.005,0x8da635,4,5);
            leaf(m,stem,length,a,yaw,scheme);
        }
    }
    vine(M,[
        [.143,.196,-.039],[.147,.26,.095],[.103,.292,.154],[.039,.328,.16],[-.066,.378,.162],
        [-.16,.403,.144],[-.225,.472,.114],[-.266,.534,.054],[-.259,.608,-.09],
        [-.178,.661,-.172],[-.097,.738,-.201],[.04,.831,-.104],[.055,.92,.081]
    ],[[1,.138,1.02,.89,1],[2,.174,.37,.39,2],[3,.126,-.26,-.33,1],[4,.168,-.77,-.21,0],
        [5,.135,.46,.43,1],[6,.185,-.72,-.31,2],[7,.131,-.2,-1.34,1],[8,.181,-1.22,-.92,0],
        [9,.183,-.55,-2.48,1],[10,.184,.15,2.86,2],[11,.15,1.21,2.17,0]],.017);
    vine(M,[[-.228,.787,-.038],[-.271,.742,.105],[-.215,.67,.156],[-.163,.627,.161],
        [-.065,.598,.163],[.011,.544,.155],[.075,.478,.114],[.104,.371,.077]],
        [[1,.144,-1.11,-.69,1],[2,.188,-.58,-.19,0],[3,.167,.4,.36,2],
            [4,.172,-.31,-.25,1],[5,.129,.82,.55,0],[6,.148,.58,.7,1],[7,.099,.07,1.15,2]]);
    vine(lower,[[.043,.049,-.119],[.351,.103,-.11],[.59,.15,-.096],[.716,.237,-.077],
        [.763,.24,.044],[.743,.185,.101],[.771,.093,.109],[.776,-.058,.117],[.741,-.172,.112],
        [.75,-.253,.098],[.803,-.327,.077],[.793,-.437,.042],[.741,-.487,.057],[.679,-.449,.079]],
        [[2,.17,.73,2.91,1],[3,.151,-1.32,-2.28,0],[4,.128,.63,.28,1],[5,.124,-1.34,-.15,0],
            [7,.129,.13,.25,1],[8,.153,-1.07,-.51,0],[9,.175,.86,.13,2],
            [10,.116,-.14,-.36,1],[11,.13,.71,.4,0],[12,.1,-.66,-.19,1]],.012);
    vine(lower,[[.103,.019,-.126],[.238,-.121,-.129],[.31,-.225,-.107],[.441,-.291,-.085],
        [.59,-.312,-.049],[.697,-.281,.032],[.75,-.253,.098]],
        [[1,.158,-.43,-2.72,0],[2,.179,-.44,-.52,1],[3,.127,.56,2.81,1],[4,.121,-.35,-.21,2]],.01);
    vine(upper,[[.026,.127,-.166],[-.155,.182,-.122],[-.274,.216,-.074],[-.352,.185,.032],
        [-.34,.153,.074],[-.298,.082,.098],[-.311,-.035,.1],[-.365,-.108,.092],[-.412,-.157,.077],[-.438,-.128,.055]],
        [[1,.177,.48,2.51,2],[2,.164,-1.32,-2.02,1],[3,.173,-.97,-.78,0],[4,.155,.84,.27,1],
            [5,.17,-.56,-.27,2],[6,.137,.5,.24,1],[7,.126,-.56,-.29,0],[8,.076,-1.12,-.55,1]],.013);
    vine(M,[[-.124,2.394,-.116],[-.231,2.255,-.146],[-.236,2.14,-.143],[-.143,2.024,-.173],
        [.031,1.935,-.172],[.161,1.864,-.163],[.213,1.744,-.128],[.27,1.597,-.103]],
        [[1,.18,-.79,-2.58,0],[2,.162,.72,2.68,1],[3,.133,-.32,-2.84,1],
            [4,.202,.75,2.29,2],[5,.145,-.14,2.71,0],[6,.192,1.05,2.29,1],[7,.13,.24,2.7,0]],.012);
    // A few clusters of the gold ivy's fruit peep out between the leaves.
    function berries(m,pos,scale) {
        const cluster=local(m,pos,[0,0,0],[scale,scale,scale]);
        sweep(cluster,greens,[[0,0,0],[.019,-.012,.027],[.025,-.035,.063]],.005,0x738032,5,5);
        for(const [x,y,z,r,c] of [[.004,-.038,.059,.021,0xe79022],[.044,-.029,.064,.023,0xffb425],[.02,-.066,.075,.019,0xf57317]]) {
            bud(cluster,wood,[x,y,z],[r,r*1.1,r],c,9,6);
            bud(cluster,wood,[x+.002,y-.011,z+r*.93],[.004,.004,.003],0x703419,5,3);
        }
    }
    berries(upper,[-.353,.126,.103],.9);
    berries(lower,[.747,-.224,.093],.87);
    berries(M,[-.229,.598,.164],1.04);
    berries(M,[.057,.341,.161],.77);
    finish();
    return root;
}


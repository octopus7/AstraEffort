import * as THREE from 'three';

// 눈 쌓인 가문비나무. Pivot at the centre of the root flare, y=0.
export const view = [0.67, 0.152, 1];

const {sin, cos, max, min, pow, PI} = Math;
const tau = 2*PI;
const color = (c, factor=1) => new THREE.Color(c).multiplyScalar(factor);
const blend = (a,b,f) => color(a).lerp(color(b), f);

// Each connected ribbon has its own normals, including the rolled snow edges.
// Ribbons with the same finish share one indexed geometry.
function stock(name,roughness,base=1) {
    const positions=[], colors=[], uv=[], faces=[];
    function ribbon(rows,point=false,basePoint=false) {
        function tip(ring,v) {
            const count=ring.length, cap=positions.length/3;
            const shade=new THREE.Color(0,0,0);
            let x=0,y=0,z=0;
            for(const [a,b,c,tint] of ring) {
                x+=a; y+=b; z+=c; shade.add(tint);
            }
            positions.push(x/count,y/count,z/count);
            colors.push(shade.r/count,shade.g/count,shade.b/count);
            uv.push(.5,v);
            return cap;
        }
        const start=basePoint?tip(rows.shift(),0):-1;
        const end=point?tip(rows.pop(),1):-1;
        const base=positions.length/3, n=rows[0].length;
        for(let i=0;i<rows.length;i++) {
            for(let j=0;j<n;j++) {
                const [x,y,z,c]=rows[i][j];
                positions.push(x,y,z); colors.push(c.r,c.g,c.b);
                uv.push(j/n,(i+Number(basePoint))/(rows.length-1+Number(basePoint)+Number(point)));
                const k=base+i*n+j, l=base+i*n+(j+1)%n;
                if(i) faces.push(k-n,l-n,l,k-n,l,k);
                if(i===0&&basePoint) faces.push(start,l,k);
                if(i===rows.length-1&&point) faces.push(end,k,l);
                if(i===0&&!basePoint&&j>0&&j<n-1) faces.push(base,k+1,k);
                if(i===rows.length-1&&!point&&j>0&&j<n-1) faces.push(k-j,k,k+1);
            }
        }
    }
    function finish(group,crisp=false) {
        const g=new THREE.BufferGeometry();
        g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
        g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
        g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
        g.setIndex(faces);
        g.computeVertexNormals();
        const mat=new THREE.MeshStandardMaterial({name,roughness,vertexColors:true,flatShading:crisp});
        mat.color.setScalar(base);
        const mesh=new THREE.Mesh(g,mat);
        mesh.name=name;
        mesh.castShadow=true;
        mesh.receiveShadow=true;
        group.add(mesh);
    }
    return {ribbon,finish};
}

export function createProp() {
    const tree=new THREE.Group();
    tree.name='눈 쌓인 가문비나무';
    const timber=stock('Spruce bark · warm cinnamon ridges',.92);
    const green=stock('Spruce boughs · blue-green needles',.89,.61);
    const snow=stock('Deep snow · cool shadow and sunlit crust',.93,.62);
    let seed=74177;
    function rnd() {
        seed=(Math.imul(seed,1664525)+1013904223)>>>0;
        return seed/4294967296;
    }
    const drift=y=>[.052*sin(1.77*y)+.009*y-.128*max(0,y-4.03),.033*sin(y*2.8)];
    function radial(n,fn) {return Array.from({length:n},(_,i)=>fn(tau*i/n,i));}
    const flutes=radial(18,(_,i)=>[i%3===0?.075+rnd()*.085:.014*rnd(),
        .93+rnd()*.13,[0xac5d36,0x6c372a,0x8b452b,0x9d5232,0x6c3023,0x834028][i%6]]);
    timber.ribbon([[0,.217,.95,.68],[.079,.202,.94,.96],[.203,.192,.61,1.16],
        [.375,.185,.23,1.1],[.587,.18,.08,.84],[.93,.167,.04,.55],[1.62,.145,0,.6],
        [2.63,.118,0,.6],[3.75,.085,0,.66],[4.55,.059,0,.64],[5.36,.034,0,.84]]
        .map(([y,r,f,light])=>radial(18,(a,i)=>{
            const [offset,s,c]=flutes[i], [x,z]=drift(y);
            const radius=(r*s+offset*f), angle=a+.14*sin(y*3)+.03*sin(i*5);
            return [x+radius*cos(angle),y,z-radius*sin(angle),color(c,light)];
        })));

    // Anchor height, reach, load deflection, breadth, depth and bough count.
    const whorls=[
        [1.31,1.72,.574,.534,.367,9],[1.88,1.63,.613,.506,.369,9],
        [2.427,1.451,.587,.478,.354,8],[2.965,1.304,.542,.433,.34,8],
        [3.485,1.105,.532,.391,.321,7],[3.95,.954,.481,.343,.278,7],
        [4.379,.753,.431,.302,.26,6],[4.77,.566,.393,.257,.224,5],
        [5.107,.39,.326,.218,.183,5]
    ];
    function bough(level,angle,origin,reach,fall,w,h) {
        const [x,z]=drift(origin), dx=cos(angle),dz=sin(angle);
        const twist=(rnd()-.5)*.69, sway=(rnd()-.5)*.48, uptick=.053+rnd()*.173;
        const exposure=.85+.17*rnd()+level*.028;
        const ice=blend(0x9cb9dd,0xd9eaf6,.2+.65*rnd());
        function place(t,s,r,shade) {
            const u=reach*t, side=w*(s+sway*t*t);
            const y=origin-fall*(.24*t+.89*sin(t*1.71)-uptick*t*t*t*t)
                +h*(r+twist*s*(.44+t*.5));
            return [x+dx*u-dz*side,y,z+dz*u+dx*side,shade];
        }
        const dark=0x093742, fir=blend(0x104d50,0x196458,rnd()),light=blend(0x236d5f,0x51936a,rnd());
        const needleSection=[
            [0,.83,light],[.68,.48,fir],[1,-.206,light],[.65,-.49,fir],
            [0,-.635,dark],[-.59,-.51,fir],[-1,-.181,light],[-.63,.49,fir]
        ];
        const silhouette=[[0,.192,.34],[.2,.748,.86],[.415,1,1],[.622,.936,.973],
            [.806,.74,.819],[.924,.412,.576],[1.028,.026,.026]];
        green.ribbon(silhouette.map(([t,width,radius],k)=>needleSection.map(([s,y,c])=>{
            const edge=(s>0?.98:1.03)*width;
            const cool=.54+.58*t;
            return place(t,edge*s,y*radius-.123*pow(t,4),color(k===6?light:c,cool*exposure));
        })),true);
        // Lateral sprays continue past the snow lip and dip under their own weight.
        for(const side of [-1,1]) {
            const teeth=level<=2?3:2;
            for(let i=0;i<teeth;i++) {
                const a=.153+.492*i/(teeth-1)+rnd()*.065;
                const spread=(.71-.104*i+.34*rnd())*(1.05-.16*level/8);
                const sweep=.265+rnd()*.081;
                const down=-.183-rnd()*.318;
                const profile=[[0,.43],[.35,.08],[.192,-.22],[-.214,-.23],[-.36,.084]];
                green.ribbon([[0,.8],[.475,1],[1,.025]].map(([t,size])=>profile.map(([d,b],j)=>{
                    const sidePos=side*(.415+spread*t*.858)+size*d;
                    const c=t===1?light:j===0?fir:j===1||j===4?light:dark;
                    return place(a+sweep*t-.055*size*d*side,sidePos,b*size+down*t-.109,
                        color(c,exposure*(.73+.37*t)));
                })),true,true);
            }
        }
        const cover=.835+.172*rnd();
        const mass=.939+.221*rnd();
        const crossSection=[
            [0,1.416,0xebf6ff],[.547,1.247,0xe0f0ff],[.87,.817,0xc4e3f8],
            [.956,.357,ice],[.828,.064,0x72a6cf],[0,.197,0x5282aa],
            [-.83,.043,0x75a0ca],[-.953,.375,ice],[-.845,.857,0xcde5f8],[-.51,1.242,0xe1efff]
        ];
        const snowProfile=[[.015,.16,.31],[.245,.773,.916],[.479,1.011,1],[.672,.984,.95],
            [.836,.812,.801],[.951,.431,.532],[1.028,.094,.211]];
        snow.ribbon(snowProfile.map(([t,width,depth])=>{
            const jitter=.958+.076*rnd(), offset=.045*sin(t*tau+level);
            return crossSection.map(([s,y,c])=>{
                const bulge=pow(Math.abs(s),2)*(.1*sin(13*t+sidePhase(s))-.041);
                const elevation=(y*(y>1?mass:1)-bulge)*depth+.081+.018*pow(t,3);
                const f=min(1,t*1.31+.025*level);
                const tint=blend(0x436496,c,.13+.87*f);
                return place(t*cover,s*width*jitter+offset,elevation,tint.multiplyScalar(.81+.021*level));
            });
        }),true);
        function sidePhase(s) {return angle+s*1.8;}
    }
    let start=.18;
    whorls.forEach(([y,r,fall,w,h,n],level)=>{
        start+=PI/n+.14;
        for(let i=0;i<n;i++) {
            const theta=start+tau*i/n+(rnd()-.5)*.149;
            bough(level,theta,y+(rnd()-.5)*.45*h,r*(.9+rnd()*.211),fall*(.886+rnd()*.248),
                w*(.912+rnd()*.14),h*(.785+rnd()*.169));
        }
    });

    // Wind-bent terminal leader above the last whorl.
    function leader(mat,profile) {
        mat.ribbon(profile.map(([y,r,c,flute])=>radial(13,(a,i)=>{
            const [x,z]=drift(y),rib=i%2===0?1:.76;
            return [x+.113*(y-5.12)+r*cos(a)*(.85+.15*rib),y+(rib-.92)*flute,
                z-r*sin(a),color(c,rib)];
        })));
    }
    leader(green,[[4.925,.176,0x114842,.35],[5.027,.279,0x226958,.23],
        [5.191,.194,0x3f9873,.08],[5.42,.105,0x1b6b58,.09],[5.607,.008,0x61ad86,0]]);
    leader(snow,[[5.048,.195,0x6499bd,.18],[5.111,.257,0x98c8e1,.224],
        [5.211,.248,0xc2e0f2,.106],[5.357,.184,0xe1f1fb,.094],
        [5.544,.107,0xf0f7fc,.03],[5.647,.051,0xedf6fc,.009],[5.654,.012,0xf9fbff,0]]);
    timber.finish(tree,true);
    green.finish(tree,true);
    snow.finish(tree);
    return tree;
}

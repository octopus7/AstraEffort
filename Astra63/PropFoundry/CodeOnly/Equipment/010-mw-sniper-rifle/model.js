import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.85, .65, 1];

const pitch = .055, splay = .565, rake = .21;
const pivotX = 218, pivotY = -55, toeX = -362 - Math.SQRT2, toeY = -180;
const heel = 10;
// Keep the grip heel and both deployed shoes in the same ground plane.
const reach = ((pivotX - toeX) * Math.sin(pitch) + (pivotY - toeY) * Math.cos(pitch) - heel)
    / (Math.cos(splay) * Math.cos(rake + pitch));

export function setState(root, active) {
    const body = root.getObjectByName('Rifle');
    const a = active ? 0 : pitch;
    body.rotation.z = a;
    body.position.y = -(toeX * Math.sin(a) + toeY * Math.cos(a)) * .001;
    for (const s of [-1, 1]) {
        const leg = root.getObjectByName('Leg ' + s);
        leg.rotation.set(-s * (active ? .059 : splay), 0, active ? Math.PI / 2 : rake, 'ZXY');
        const shoe = leg.getObjectByName('Shoe');
        shoe.rotation.set(active ? 0 : s * splay, 0, active ? 0 : -rake - pitch, 'XYZ');
    }
    root.updateMatrixWorld(true);
}

export function createProp() {
    const root = new T.Group();
    root.name = 'Dune | Precision rifle';
    function part(name, parent, x = 0, y = 0, z = 0) {
        const group = new T.Group();
        group.name = name;
        group.position.set(x, y, z);
        parent.add(group);
        return group;
    }
    const body = part('Rifle', root);
    body.scale.setScalar(.001);
    const paint = (name, color, metalness = .2, roughness = .57) =>
        new T.MeshStandardMaterial({name, color, metalness, roughness});
    const tan = paint('Sahara cerakote', 0xc4a16b);
    const light = paint('Sandstone', 0xe1c08a);
    const gold = paint('Oiled ochre', 0x967244, .31);
    const brown = paint('Umber', 0x5a4534, .17);
    const steel = paint('Blued gunmetal', 0x364248, .62, .37);
    const alloy = paint('Exposed alloy', 0x82918e, .73, .32);
    const black = paint('Graphite', 0x202929, .42, .42);
    const rubber = paint('Grip rubber', 0x242629, .04, .79);
    const dark = paint('Recess', 0x10171c, .11, .72);
    const brass = paint('Anodized brass', 0xd59137, .57, .35);
    const flame = paint('Safety orange', 0xff6329, .14, .42);
    const ivory = paint('Enamel', 0xffe9bc, .1, .52);
    const glass = paint('Optical coating', 0x20758c, .35, .16);
    const blue = paint('Deep optical coating', 0x16374b, .38, .16);
    const glint = paint('Optical glints', 0x89d4d6, .21, .19);
    const pi = Math.PI;
    // Combine rigid pieces by finish without joining either pivot to the frame.
    const batches = new Map();
    function put(group, mat, geometry) {
        if (!batches.has(group)) batches.set(group, new Map());
        const bucket = batches.get(group);
        if (!bucket.has(mat)) bucket.set(mat, []);
        bucket.get(mat).push(geometry.index ? geometry.toNonIndexed() : geometry);
    }
    function prism(points, width, bevel = 0) {
        const shape = new T.Shape(points.map(([x,y]) => new T.Vector2(x,y)));
        return new T.ExtrudeGeometry(shape, {
            depth: width - 2 * bevel, bevelEnabled: bevel > 0,
            bevelSegments: 1, bevelSize: bevel, bevelThickness: bevel,
            curveSegments: 1
        }).translate(0, 0, bevel - width / 2);
    }
    function panel(g, mat, points, w, z = 0, b = 0) {
        put(g, mat, prism(points,w,b).translate(0,0,z));
    }
    function oct(w, h, c) {
        const x = w / 2, y = h / 2;
        return [[-x+c,y],[x-c,y],[x,y-c],[x,-y+c],[x-c,-y],[-x+c,-y],[-x,-y+c],[-x,y-c]];
    }
    function plate(g, m, x,y,z, w,h,d, c, b=0, angle=0) {
        put(g,m,prism(oct(w,h,c),d,b).rotateZ(angle).translate(x,y,z));
    }
    function beam(g, m, x1,x2,y, h,d, c,b=0) {
        put(g,m,prism(oct(d,h,c),x2-x1,b).rotateY(pi/2).translate((x1+x2)/2,y,0));
    }
    function box(g, m, x,y,z, w,h,d, angle = 0) {
        put(g,m,new T.BoxGeometry(w,h,d).rotateZ(angle).translate(x,y,z));
    }
    function cylinder(g, m, axis,x,y,z, r,length, n=12, r2=r) {
        const geo = new T.CylinderGeometry(r2,r,length,n);
        if (axis === 'x') geo.rotateZ(-pi/2);
        if (axis === 'z') geo.rotateX(pi/2);
        put(g,m,geo.translate(x,y,z));
    }
    function tube(g,m,y, profile,n = 20) {
        const geo = new T.LatheGeometry(profile.map(([x,r]) => new T.Vector2(r,x)),n)
            .rotateZ(-pi/2).translate(0,y,0).toNonIndexed();
        geo.computeVertexNormals();
        put(g,m,geo);
    }
    function stud(g, x,y,z, r, m=black) {
        cylinder(g,m,'z',x,y,z,r,3,10);
        cylinder(g,dark,'z',x,y,z+Math.sign(z)*1.5,r*.52,1.15,6);
    }
    function link(g,m,from,to,r, n=10) {
        const a=new T.Vector3(...from), b=new T.Vector3(...to);
        const geo=new T.CylinderGeometry(r,r,a.distanceTo(b),n);
        geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0), b.clone().sub(a).normalize()));
        put(g,m,geo.translate(...a.lerp(b,.5).toArray()));
    }

    const stock = part('Open frame stock',body);
    panel(stock, rubber, [[-646,2],[-637,14],[-621,13],[-614,-24],[-612,-120],[-618,-132],[-638,-130],[-645,-117],[-641,-93],[-641,-29]],49,0,2);
    panel(stock, tan, [[-618,14],[-605,14],[-593,-5],[-587,-99],[-596,-126],[-612,-128]],43,0,2);
    for(let i=0;i<9;i++) box(stock,black,-642,-10-12*i,0,5,5,44);
    for (const y of [-21,-92]) {
        cylinder(stock,steel,'x',-579,y,0,10,56);
        cylinder(stock,alloy,'x',-583,y,0,10.6,10);
    }
    // A negative-space strut leaves the silhouette of the thumb rest readable.
    panel(stock,tan,[[-574,-11],[-547,-6],[-407,-6],[-383,7],[-354,7],[-351,-48],
        [-398,-52],[-456,-79],[-502,-109],[-567,-109],[-577,-97],[-570,-80],
        [-517,-80],[-486,-58],[-458,-43],[-567,-43]],44,0,2.5);
    beam(stock,brown,-378,-347,-21,61,54,8,1);
    beam(stock,gold,-372,-360,-21,63,56,9,1);
    for (const x of [-540,-433]) {
        cylinder(stock,alloy,'y',x,-1,0,8,32);
        cylinder(stock,black,'y',x,-7,0,11,8);
    }
    panel(stock,light,[[-578,8],[-568,19],[-419,18],[-402,12],[-404,3],[-568,3]],49,0,1.5);
    panel(stock,rubber,[[-585,15],[-569,29],[-434,29],[-411,24],[-400,16],[-405,12],[-568,12]],54,0,2);
    for (const s of [-1,1]) {
        plate(stock,gold,-505,-25,s*22,117,19,3,5);
        plate(stock,brown,-511,-25,s*24,92,8,2.5,3);
        for(let i=0;i<5;i++) box(stock,ivory,-549+i*9,-25,s*25.4,2,i%2?4:7,1);
        plate(stock,gold,-441,-63,s*22,85,12,3,4,0,.46);
        plate(stock,black,-543,-93,s*22,37,12,4,5);
        plate(stock,brown,-543,-93,s*24,23,5,1,2);
        stud(stock,-420,-24,s*24,10,steel);
        stud(stock,-396,-24,s*23,4);
        stud(stock,-602,-97,s*22,5,steel);
        stud(stock,-602,-28,s*22,5,steel);
        panel(stock,light,[[-562,-105],[-558,-102],[-549,-105]],1,s*22);
        panel(stock,gold,[[-570,5],[-564,7],[-553,5]],1,s*24.5);
    }

    const lower = part('Grip and trigger guard',body);
    panel(lower,gold,[[-343,-44],[-291,-41],[-286,-57],[-300,-73],[-307,-112],[-318,-128],[-355,-117],[-336,-70]],42,0,2);
    panel(lower,rubber,[[-335,-77],[-304,-74],[-300,-83],[-303,-97],[-310,-111],[-310,-129],
        [-316,-150],[-312,-167],[-321,-174],[-362,-173],[-365,-163],[-343,-104]],46,0,2);
    plate(lower,steel,-339,-173,0,56,12,49,4,1);
    for (const s of [-1,1]) {
        panel(lower,black,[[-335,-92],[-311,-91],[-324,-158],[-351,-159]],3,s*23);
        for(let i=0;i<5;i++) box(lower,steel,-323-i*3,-103-i*11,s*24.5,22,3,2,-.25);
        stud(lower,-316,-83,s*24,4,alloy);
    }
    panel(lower,black,[[-302,-58],[-292,-57],[-287,-89],[-277,-94],[-229,-94],[-218,-83],[-216,-55],
        [-204,-56],[-207,-88],[-223,-103],[-283,-103],[-298,-94]],25,0,1.3);
    panel(lower,brass,[[-278,-52],[-259,-52],[-269,-66],[-268,-76],[-260,-84],[-266,-83],[-277,-74]],11,0,1);
    const mag = part('Box magazine',body);
    panel(mag,steel,[[-204,-61],[-127,-61],[-120,-161],[-127,-174],[-204,-174],[-210,-158]],51,0,2);
    plate(mag,black,-165,-171,0,95,14,56,4,2);
    for(const s of [-1,1]) {
        plate(mag,black,-165,-122,s*26,70,74,3,7);
        for(let i=0;i<3;i++) {
            const x=-188+i*23;
            plate(mag,steel,x,-122,s*28,15,64,3,5,.6);
        }
        box(mag,gold,-165,-170,s*28,46,3,1.4);
        panel(mag,alloy,[[-204,-175],[-201,-173],[-192,-175]],1,s*28);
    }
    const rec=part('Faceted receiver',body);
    beam(rec,tan,-358,-52,-4,60,57,10,2);
    panel(rec,tan,[[-353,-18],[-103,-20],[-79,-40],[-102,-55],[-115,-79],[-211,-79],
        [-227,-58],[-297,-58],[-310,-67],[-336,-65],[-343,-54],[-356,-50]],51,0,2);
    beam(rec,gold,-221,-107,-76,10,60,3,1);
    for(const s of [-1,1]) {
        plate(rec,light,-276,-39,s*26,140,26,5,6,.8);
        plate(rec,brown,-155,-51,s*26,77,25,3,6);
        plate(rec,gold,-155,-51,s*28,70,19,2,4);
        for(let i=0;i<3;i++) box(rec,light,-178+i*11,-51,s*29,6,13,1.5,-.37);
        plate(rec,gold,-283,2,s*29,113,30,3,7);
        for (const x of [-335,-224]) stud(rec,x,-39,s*29,5);
        stud(rec,-88,-16,s*30,5);
        stud(rec,-120,-51,s*30,4);
        stud(rec,-326,1,s*31,5,steel);
        plate(rec,black,-300,-39,s*29,36,12,5,4,.6,.17);
        cylinder(rec,steel,'z',-310,-41,s*32,8,4);
        cylinder(rec,flame,'z',-286,-29,s*30,3.4,2.5,8);
    }
    plate(rec,black,-175,3,29,130,31,5,7);
    plate(rec,dark,-175,3,32,115,21,2,4);
    cylinder(rec,steel,'x',-188,3,31,9,85,12);
    cylinder(rec,alloy,'x',-150,3,31,9.7,10,12);
    box(rec,alloy,-193,7,39,65,2,1.6);
    plate(rec,gold,-173,3,-29,126,28,4,6);
    plate(rec,tan,-173,3,-31,110,20,2,4);
    const bolt=part('Swept bolt handle',body);
    cylinder(bolt,black,'z',-267,1,35,14,18);
    link(bolt,steel,[-267,1,39],[-277,-20,59],8);
    link(bolt,steel,[-277,-20,59],[-291,-53,70],7);
    link(bolt,alloy,[-286,-42,66],[-289,-48,69],10);
    put(bolt,black,new T.DodecahedronGeometry(17,0).translate(-294,-58,72));
    cylinder(bolt,steel,'z',-294,-58,86,8,4,10);

    const shroud=part('Vented fore-end',body);
    beam(shroud,steel,-69,274,0,65,57,12,1);
    beam(shroud,tan,-70,259,-2,72,64,14,2);
    beam(shroud,gold,-76,-57,-1,74,68,14,1);
    beam(shroud,light,249,266,-1,71,66,14,1);
    for(const s of [-1,1]) {
        plate(shroud,gold,92,-1,s*33,285,38,4,6);
        plate(shroud,light,92,-1,s*35,282,35,3,6,.6);
        for(let i=0;i<7;i++) {
            const x=-24+i*38;
            plate(shroud,gold,x,0,s*37,32,17,2,5);
            plate(shroud,dark,x,1,s*38,28,12,2,4);
            box(shroud,steel,x,-3,s*39,17,2,.8);
        }
        for(const x of [-66,256]) {
            stud(shroud,x,12,s*35,5,steel);
            stud(shroud,x,-14,s*35,4,black);
        }
        for (let i=0;i<2;i++) box(shroud,flame,218+7*i,0,s*37,4,16,1.8,-.32);
    }
    const rail=part('Sight rail',body);
    beam(rail,black,-348,262,30,13,31,3);
    for(let i=0;i<34;i++) {
        const x=-345+i*18;
        beam(rail,i<16?steel:gold,x,x+12,38,9,38,3);
    }
    beam(shroud,brown,-44,242,-40,10,37,3);
    for(let i=0;i<13;i++) beam(shroud,gold,-41+i*17,-30+i*17,-46,7,43,2);
    const barrel=part('Long fluted barrel',body);
    cylinder(barrel,steel,'x',413,0,0,17.5,306,16,14.8);
    tube(barrel,black,0,[[270,23],[280,23],[292,20],[297,17]],16);
    cylinder(barrel,gold,'x',282,0,0,23.5,7,16);
    for(let i=0;i<8;i++) {
        const a=2*pi*i/8;
        put(barrel,black,new T.BoxGeometry(157,2,4).rotateZ(-.009)
            .translate(389,16,0).rotateX(a));
    }
    tube(barrel,black,0,[[517,14.8],[522,19],[539,19],[544,14.6]],16);
    cylinder(barrel,alloy,'x',535,0,0,19.5,4,16);
    const muzzle=part('Ported muzzle',body);
    beam(muzzle,steel,548,644,0,54,51,12,2);
    beam(muzzle,black,550,564,0,57,53,13,1);
    for(const s of [-1,1]) {
        for(let i=0;i<3;i++) {
            const x=578+i*23;
            plate(muzzle,black,x,0,s*27,16,30,2,4,0,-.22);
            plate(muzzle,dark,x,0,s*28,11,24,2,3,0,-.22);
            box(muzzle,dark,x,28,0,10,2.5,18);
        }
    }
    tube(muzzle,alloy,0,[[643,22],[647,22],[648,20],[648,16],[645,14]],18);
    cylinder(muzzle,dark,'x',645,0,0,15,1,18);

    const optic=part('Long-range optic',body);
    const h=94;
    for(const x of [-264,-64]) {
        plate(optic,black,x,46,0,53,13,48,3,1);
        plate(optic,steel,x,58,0,34,23,34,4,1);
        cylinder(optic,tan,'x',x,h,0,32,28,16);
        cylinder(optic,gold,'x',x,h,0,33,14,16);
        for(const s of [-1,1]) {
            plate(optic,black,x,h,s*31,31,15,11,3,.7);
            stud(optic,x,47,s*25,6,alloy);
            for(const dx of [-8,8]) stud(optic,x+dx,h,s*37,4,steel);
        }
    }
    cylinder(optic,steel,'x',-161,h,0,23,338,20);
    tube(optic,black,h,[[-393,26],[-389,32],[-332,32],[-308,24],[-305,22]],20);
    cylinder(optic,rubber,'x',-391,h,0,34,17,20);
    cylinder(optic,brass,'x',-376,h,0,33,5,20);
    cylinder(optic,black,'x',-344,h,0,35,25,20);
    for(let i=0;i<16;i++) put(optic,steel,new T.BoxGeometry(21,4,6).translate(-344,35,0).rotateX(i*pi/8).translate(0,h,0));
    cylinder(optic,blue,'x',-400,h,0,25,3,20);
    cylinder(optic,glass,'x',-401,h,0,18,2,20);
    tube(optic,black,h,[[-42,22],[-37,25],[12,44],[20,45],[73,45],[77,42],[77,37],[69,36]],24);
    cylinder(optic,tan,'x',38,h,0,46,39,24);
    cylinder(optic,brass,'x',12,h,0,45,5,24);
    cylinder(optic,steel,'x',64,h,0,46,9,24);
    cylinder(optic,blue,'x',68,h,0,37,2.5,24);
    cylinder(optic,glass,'x',69,h+1,0,32,1.3,24);
    cylinder(optic,blue,'x',69.6,h-4,1,25,1,24);
    put(optic,glint,prism([[-25,7],[-15,22],[-4,26],[12,24],[1,19],[-10,16]],1.4)
        .rotateY(pi/2).translate(70.2,h,0));
    cylinder(optic,glint,'x',70.5,h+4,17,3,1.2,8);

    const dials=part('Optic controls',body);
    plate(dials,black,-161,h,0,59,48,52,8,2);
    cylinder(dials,steel,'y',-161,124,0,23,21,16);
    cylinder(dials,brass,'y',-161,131,0,24,5,16);
    cylinder(dials,black,'y',-161,142,0,28,18,16);
    cylinder(dials,steel,'y',-161,152,0,20,4,16);
    for(let i=0;i<16;i++) {
        const a=i*pi/8;
        put(dials,i%4?steel:ivory,new T.BoxGeometry(3,12,3).translate(0,142,27).rotateY(a).translate(-161,0,0));
    }
    for(const s of [-1,1]) {
        cylinder(dials,steel,'z',-161,h,s*31,21,19,16);
        cylinder(dials,black,'z',-161,h,s*44,24,14,16);
        cylinder(dials,steel,'z',-161,h,s*52,17,4,16);
        cylinder(dials,black,'z',-161,h,s*54,10,3,12);
        box(dials,flame,-161,h+15,s*54,3,10,2,-.08);
    }

    const yoke=part('Bipod yoke',body);
    beam(yoke,black,188,248,-47,21,54,7,2);
    cylinder(yoke,steel,'z',pivotX,pivotY,0,19,84,14);
    for(const s of [-1,1]) {
        cylinder(yoke,gold,'z',pivotX,pivotY,s*31,22,13,14);
        const leg=part('Leg '+s,body,pivotX,pivotY,s*43);
        cylinder(leg,black,'z',0,0,0,18,23,14);
        cylinder(leg,steel,'z',0,0,s*13,13,6,12);
        cylinder(leg,brass,'z',0,0,s*17,7,4,10);
        cylinder(leg,dark,'z',0,0,s*19,3.5,2,6);
        cylinder(leg,steel,'y',0,-60,0,12,105,12,14);
        cylinder(leg,tan,'y',0,-55,0,15,69,10,16);
        cylinder(leg,black,'y',0,-23,0,17,11,12);
        plate(leg,gold,0,-57,s*14,12,49,4,3);
        plate(leg,brown,0,-57,s*16,5,39,2,2);
        cylinder(leg,black,'y',0,-102,0,16,26,12);
        cylinder(leg,brass,'y',0,-93,0,16.5,5,12);
        cylinder(leg,alloy,'y',0,-(reach+106)/2,0,9,reach-106,12);
        for(let j=0;j<4;j++) cylinder(leg,black,'y',0,-126-9*j,0,9.5,3,12);
        cylinder(leg,black,'y',0,-reach+17,0,12,25,12,10);
        const foot=part('Shoe',leg,0,-reach,0);
        plate(foot,rubber,0,1,0,40,18,32,5,2);
        plate(foot,steel,0,8,0,29,12,25,4,1);
        stud(foot,0,7,s*14,4,alloy);
        for(const x of [-12,0,12]) box(foot,black,x,-8,0,7,4,32);
    }
    for (const [g, bins] of batches) {
        for (const [mat, list] of bins) {
            const mesh=new T.Mesh(mergeGeometries(list),mat);
            mesh.name=g.name+' | '+mat.name;
            g.add(mesh);
        }
    }
    setState(root,false);
    return root;
}

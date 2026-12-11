#[test]
#[ignore]
fn tree_check_render() {
    use crate::mesh::*;
    use crate::terrain;
    let mut mesh=Mesh::default();
    let forest = crate::trees::build(&mut mesh);
    terrain::build(&mut mesh);
    let pose=forest.pose(2.);
    let w=1280i32; let h=720i32;
    for nb in [0,7,8,9,10,11,12,13,14,18,23,24,27,38] {
        let camera=if nb<=14 {crate::camera::preset(nb)} else {crate::camera::film(nb as f32)};
        let eye=camera.eye();
        let focus=camera.target;
        let zoom=0.5/(0.5*camera.fov.to_radians()).tan();
        let dir=(focus-eye).normalize();
        let u=dir.cross(Vec3::Y).normalize(); let v=dir.cross(u).normalize();
        let mut buf=vec![f32::INFINITY;(w*h) as usize];
        let mut im=image::RgbImage::from_pixel(w as u32,h as u32,image::Rgb([153,204,225]));
        for tri in mesh.vertices.chunks_exact(3) {
            let [a,b,c]:[Packed;3]=tri.try_into().unwrap();
            let [a,b,c]=[a,b,c].map(|val|{
                let bind=Vec3::from_array(val.p);
                let [i,j,k,_]=val.motion;
                let p=pose[i as usize].transform_point3(bind).lerp(pose[j as usize].transform_point3(bind),k);
                let rel=p-eye;
                let z=dir.dot(rel);
                let coords=vec2(w as f32*0.5,h as f32*0.5)+vec2(u.dot(rel),v.dot(rel))*h as f32*zoom/z;
                let [r,g,b,mat]=val.pigment;
                let n=Vec3::from_array(val.n);
                let mut color=vec3(r as f32,g as f32,b as f32);
                if mat==Mat::Grass as u8 {
                    color=vec3(183.,130.,74.).lerp(color,val.data[0]);
                    if p.y<=terrain::level(p.x,p.z){color=vec3(53.,151.,159.);}
                }
                let lit=0.76+0.50*n.dot(vec3(0.4,0.73,0.44)).max(0.);
                (coords,z,color*lit)
            });
            if a.1.min(b.1).min(c.1)<0.01 {continue;}
            let lo=a.0.min(b.0).min(c.0).floor().as_ivec2().max(IVec2::ZERO);
            let hi=a.0.max(b.0).max(c.0).ceil().as_ivec2().min(ivec2(w-1,h-1));
            let e=b.0-a.0; let f=c.0-a.0;
            let area=1./e.perp_dot(f); if !area.is_finite(){continue;}
            for y in lo.y..=hi.y {for x in lo.x..=hi.x{
                let p=vec2(x as f32+0.5,y as f32+0.5)-a.0;
                let s=p.perp_dot(f)*area; let t=e.perp_dot(p)*area;
                if s<0. || t<0. || s+t>1. {continue;}
                let beta=(1.-s-t)/a.1; let gamma=s/b.1; let delta=t/c.1;
                let z=1./(beta+gamma+delta);
                let px=&mut buf[(y*w+x) as usize];
                if z<*px {
                    *px=z;
                    let col=(a.2*beta+b.2*gamma+c.2*delta)*z;
                    im.put_pixel(x as u32,y as u32,image::Rgb(col.to_array().map(|c|c as u8)));
                }
            }}
        }
        im.save(format!("target/trees-work/tree{nb}.png")).unwrap();
    }
}

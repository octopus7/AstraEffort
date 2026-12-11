use super::*;

impl Shop<'_> {
    /// Only the portal and a few courses of the spring house have survived.
    /// Keep the sightline open from both the footbridge and the creek.
    pub(super) fn washhouse(&mut self) {
        let spring=1.136;
        let r=0.619;
        let band=0.326;
        let z=-1.048;
        let old=0xc3ac8c;
        self.arch(vec3(-0.085,spring,z),r,band,0.411,0xd4b794,Mat::Stone,9);
        for sign in [-1.,1.] {
            let x=-0.085+sign*(r+band*0.5);
            let mut y=-0.087;
            for (i,h) in [0.348,0.305,0.276,0.294].into_iter().enumerate() {
                let w=band+if i==0 {0.091}else{self.r(-0.006,0.021)};
                let d=if i==0 {0.483}else{0.412};
                let p=vec3(x+self.r(-0.011,0.011),y+h*0.5,z+self.r(-0.009,0.009));
                self.ashlar(p,vec3(w,h-0.005,d),old,Mat::Stone,0.74-i as f32*0.181);
                y+=h;
            }
            let x0=x+sign*(band*0.5+0.017);
            let x1=sign*1.538;
            self.at(Z*z,0.,|s|s.course(x0.min(x1),x0.max(x1),0.32,0.046,0.291,0.331,false,old));
        }
        // Partial return walls. The change in course heights is intentional:
        // the sill is broken down to foundation level on the path side.
        for sign in [-1.,1.] {
            let center=vec3(1.368*sign,0.,0.);
            self.at(center,FRAC_PI_2,|s| {
                for (x,w) in s.joints(-1.175,0.879,0.409,sign<0.) {
                    let h=s.r(0.222,0.413);
                    let z=s.r(-0.038,0.023);
                    let p=vec3(x,h*0.5-0.105,z);
                    let yaw=s.r(-0.057,0.057);
                    s.at(p,yaw,|s|s.ashlar(Vec3::ZERO,vec3(w-0.012,h,0.307),old,Mat::Stone,0.721));
                }
            });
        }
        self.at(Z*1.143,0.,|s| {
            s.course(-1.219,-0.251,0.36,0.052,0.306,0.302,false,old);
            s.course(0.886,1.222,0.36,0.048,0.258,0.29,true,old);
            s.stone(vec3(-1.037,0.325,0.009),vec3(0.321,0.248,0.309),old);
        });
        self.stone(vec3(-0.061,-0.006,z),vec3(1.239,0.086,0.373),0xa8947a);
        for (x,z,w,d) in [(-0.117,-0.692,0.626,0.301),(-0.353,-0.316,0.417,0.379),(0.133,-0.337,0.493,0.387),
                           (0.012,0.043,0.603,0.323),(-0.378,0.512,0.421,0.408),(0.328,0.891,0.543,0.329),
                           (0.309,1.232,0.606,0.361),(0.534,1.58,0.49,0.368)] {
            let yaw=self.r(-0.17,0.17);
            self.at(vec3(x,-0.024,z),yaw,|s|s.ashlar(Vec3::ZERO,vec3(w,0.09,d),0xa69273,Mat::Stone,0.541));
        }
        for (x,z,r) in [(-1.413,0.934,0.156),(-1.16,1.357,0.163),(-0.743,1.383,0.077),
                         (0.968,-0.667,0.119),(0.803,-0.636,0.127),(1.069,-0.442,0.156),(0.783,-0.222,0.068),
                         (1.134,1.139,0.121),(1.257,1.263,0.106),(1.426,0.251,0.088)] {
            let yaw=self.r(-0.4,0.4);
            let seed=self.r(5.,73.);
            let c=self.patina(0xa49172,0.129);
            self.m.rock(vec3(x,0.051,z),vec3(r*1.33,r,r*0.861),Quat::from_rotation_y(yaw),seed,c,Mat::Stone);
        }
        self.ivy(vec3(-0.724,1.812,z+0.246),-1.389,-0.19,6);
        self.ivy(vec3(-0.799,1.734,z+0.267),-0.652,0.21,3);
        self.at(vec3(-0.832,1.716,z-0.232),PI,|s|s.ivy(Vec3::ZERO,-1.065,0.131,4));
        self.at(vec3(-1.032,1.571,z),-FRAC_PI_2,|s|s.ivy(Vec3::ZERO,-1.023,-0.136,3));
        self.ivy(vec3(-1.025,0.474,1.359),-0.464,0.123,4);
        self.ivy(vec3(1.208,0.268,0.577),-0.229,-0.127,3);
        self.stone(vec3(-0.321,2.083,z-0.037),vec3(0.212,0.112,0.22),0x9f985f);

        // Broken iron pump with a remnant of the wash trough. They tuck
        // against the return, leaving the centre of the old floor grassed.
        self.at(vec3(-1.14,0.,-0.489),0.333,|s|s.pump());
    }

    fn pump(&mut self) {
        let metal=0x435954;
        self.stone(vec3(0.,0.011,0.),vec3(0.337,0.136,0.316),0xa69984);
        self.m.cylinder(Y*0.084,Y*0.222,0.131,0.077,12,rgb(metal),Mat::Metal);
        self.round(Y*0.186,Y*0.825,0.079,metal,Mat::Metal);
        for h in [0.204,0.613,0.789] {
            self.round(Y*(h-0.021),Y*(h+0.022),0.094,0x455d54,Mat::Metal);
        }
        self.m.cylinder(Y*0.811,Y*0.912,0.085,0.042,12,rgb(0x384d4e),Mat::Metal);
        self.tube(&[vec3(0.015,0.694,0.),vec3(0.131,0.701,0.),vec3(0.201,0.677,0.),
                   vec3(0.228,0.641,0.),vec3(0.234,0.565,0.)],0.046,9,metal,Mat::Metal);
        self.round(vec3(0.234,0.562,0.),vec3(0.234,0.58,0.),0.052,RUST,Mat::Metal);
        self.round(vec3(0.234,0.56,0.),vec3(0.234,0.565,0.),0.039,0x2a2d2b,Mat::Metal);
        self.round(Y*0.889,Y*0.977,0.022,RUST,Mat::Metal);
        self.tube(&[Y*0.968,vec3(0.,1.026,0.069),vec3(0.,1.008,0.123),vec3(0.,0.842,0.247),
                   vec3(0.,0.772,0.374)],0.019,7,0x514c41,Mat::Metal);
        self.round(vec3(0.,0.786,0.343),vec3(0.,0.709,0.482),0.031,0x7b533a,Mat::Wood);
        self.round(vec3(-0.064,0.899,0.071),vec3(0.064,0.899,0.071),0.02,RUST,Mat::Metal);
        self.at(vec3(0.449,0.,0.026),0.,|s| {
            s.stone(Y*0.033,vec3(0.636,0.144,0.426),0x998873);
            for sign in [-1.,1.] {
                s.ashlar(vec3(0.,0.201,0.177*sign),vec3(0.638,0.274,0.094),0xad9c82,Mat::Stone,0.53);
                s.ashlar(vec3(0.273*sign,0.203,0.),vec3(0.098,0.277,0.294),0xa39480,Mat::Stone,0.682);
            }
            s.m.quad(vec3(-0.243,0.229,-0.14),vec3(-0.243,0.229,0.14),vec3(0.243,0.229,0.14),
                     vec3(0.243,0.229,-0.14),rgb(0x38685c),Mat::WellWater);
        });
    }
}


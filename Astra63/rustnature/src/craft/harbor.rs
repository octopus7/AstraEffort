//! Maritime fittings, craft and independent pieces of a working waterfront.
use super::*;
mod buoy;
mod sloop;
pub(crate) use buoy::SWELLS;
mod creel;
mod helm;
mod lighthouse;
mod pier;
mod ring_float;
mod skiff;

pub fn models() -> Vec<Model> {
    vec![
        Bench::exhibit("Rowing skiff", 0.983, 0.49, skiff::make)
            .interactive(["Spread oars", "Ship oars"]),
        Bench::exhibit("Lighthouse", 0.593, 0.177, lighthouse::make)
            .interactive(["Switch off", "Light beacon"])
            .animated(lighthouse::pose, vec![])
            .lit(lighthouse::SOURCE, 1.318, vec3(2.57, 1.226, 0.379), 0.),
        Bench::exhibit("Life ring", 0.473, 0.286, ring_float::make),
        Bench::exhibit("Ship's wheel", 0.472, 0.214, helm::make)
            .interactive(["Turn wheel", "Center wheel"]),
        Bench::exhibit("Lobster pot", 0.771, 0.392, creel::make)
            .interactive(["Raise hatch", "Close hatch"]),
        Bench::exhibit("Timber jetty", 0.695, 0.437, pier::make).animated(pier::pose, vec![]),
        Bench::exhibit("Bell buoy", 0.162, 0.341, buoy::make)
            .interactive(["Switch off", "Light beacon"])
            .animated(buoy::pose, buoy::sweep())
            .lit(buoy::LAMP, 0.49, vec3(0.237, 1.655, 0.971), 0.)
            .track_light(0),
        Bench::exhibit("Coastal sloop", 1.086, 0.21, sloop::make)
            .interactive(["Trim sail", "Ease sail"]),
    ]
}

/// A laid rope follows an arbitrary centreline. Parallel transport avoids
/// twisting the frame at inflections. The pitch uses arc length, including
/// the submerged segments that disappear inside a socket or splice.
fn hawser(b: &mut Bench, line: &[Vec3], radius: f32, c: Finish) {
    if line.len() < 2 {
        return;
    }
    let mut path = vec![line[0]];
    for pair in line.windows(2) {
        let d = pair[0].distance(pair[1]);
        if d < 0.00001 {
            continue;
        }
        let steps = (d / (radius * 0.872)).ceil() as usize;
        for i in 1..=steps {
            path.push(pair[0].lerp(pair[1], i as f32 / steps as f32));
        }
    }
    if path.len() < 2 {
        return;
    }
    let mut strands: [Vec<Vec3>; 3] = std::array::from_fn(|_| Vec::with_capacity(path.len()));
    let mut last_t = (path[1] - path[0]).normalize();
    let mut u = last_t.any_orthonormal_vector();
    let mut arc = 0.;
    for (i, &p) in path.iter().enumerate() {
        let prev = path[i.saturating_sub(1)];
        let next = path[(i + 1).min(path.len() - 1)];
        let t = (next - prev).normalize_or(last_t);
        u = (Quat::from_rotation_arc(last_t, t) * u).normalize();
        let v = t.cross(u);
        arc += p.distance(prev);
        let phase = arc * TAU / (radius * 9.58);
        for (j, strand) in strands.iter_mut().enumerate() {
            let (s, d) = (phase + j as f32 * TAU / 3.).sin_cos();
            strand.push(p + radius * 0.491 * (u * d + v * s));
        }
        last_t = t;
    }
    for (i, strand) in strands.iter().enumerate() {
        b.tube(strand, radius * 0.532, c.tint(0.949 + 0.043 * i as f32), 6);
    }
}

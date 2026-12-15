// Directional transmittance of one ply of jersey. Coefficients are studio
// tuning, not a measured fit for a particular denier or brand. The same
// extinction applies to primary rays and to rays refracted by the water.
struct FNylonOptics
{
    float Transmission(float cosine, float across, float opening, float liftAmount,
        float apparentDensity, float fibersHere, float resolution, float ivory)
    {
        float mu=saturate(cosine);
        // Finite bundle diameter rounds the grazing limit. Thread overlap
        // varies with the projected view azimuth as well as polar angle.
        float overlap=rsqrt(.034+.966*mu*mu);
        overlap*=1.+.125*(1.-mu*mu)*(2.*across-1.);
        float volume=max(.24,apparentDensity)*(1.-.62*opening);
        float yarnDetail=lerp(1.,.42+.94*fibersHere,resolution*(.36+.53*opening));
        // A fitted dark weave attenuates illumination on the underlying form.
        // The illumination term falls as light can enter from the sides.
        float lighting=lerp(.66,.41,liftAmount);
        float tau=(lighting+1.035*overlap)*volume*yarnDetail*lerp(1.,1.24,ivory);
        return exp(-tau);
    }
};
FNylonOptics Nylon;

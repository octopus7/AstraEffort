#include "StockingStage.h"
#include "FluidHull.h"

namespace
{
using namespace Knit;

struct FProfile
{
    double Length=0, Width=0, Lower=0, Thickness=0;
    FProfile(const FDrop& Drop,const FSample& S)
    {
        const auto Downhill=FVector::VectorPlaneProject(FVector::DownVector,S.N).GetSafeNormal();
        const auto Lateral=S.N^Downhill;
        TArray<double> Along,Across;
        for(const auto& A:Drop.Fluid)
        {
            Along.Add((A.P-Drop.P)|Downhill);
            Across.Add((A.P-Drop.P)|Lateral);
            Thickness=FMath::Max(Thickness,(A.P-S.P)|S.N);
        }
        Along.Sort(); Across.Sort();
        // Ignore isolated spray when measuring the two ends of the body.
        const int Last=Along.Num()-1,Trim=Along.Num()/50;
        Length=Along[Last-Trim]-Along[Trim]+Drop.Pitch;
        Width=Across[Last-Trim]-Across[Trim]+Drop.Pitch;
        const double Middle=(Along[Last-Trim]+Along[Trim])*.5;
        for(double X:Along) Lower+=X>=Middle?1.:0.;
        Lower/=Along.Num();
    }
};
}

void AStockingStage::VerifyFluid(Knit::FStudy& Study)
{
    using namespace Knit;
    Study.Clear(); Study.Repair();
    const int Flow=Study.Add({0,{.47,.15}},ELiquid::Water,.47);
    auto* Body=Study.Find(Flow);
    Body->RestTime=0.;
    const int Count=Body->Fluid.Num();
    Expect(Count>250,TEXT("A 4.7 mm radius water drop contains hundreds of fluid samples"));
    const auto& Cloth=Study.Cloth[0];
    FFluidHull Hull;
    Hull.Extract(*Body,Cloth,140.);
    const auto Vertices=Hull.Points.Num();
    int Outward=0;
    bool Finite=Vertices>1000 && Hull.Indices.Num()>0;
    for(int I=0;I<Hull.Indices.Num();I+=3)
    {
        const int A=Hull.Indices[I],B=Hull.Indices[I+1],C=Hull.Indices[I+2];
        const FVector Normal=Hull.Normals[A]+Hull.Normals[B]+Hull.Normals[C];
        const FVector Cross=(Hull.Points[B]-Hull.Points[A])^(Hull.Points[C]-Hull.Points[A]);
        Finite&=!Cross.ContainsNaN() && !Normal.ContainsNaN();
        Outward+=(Normal|Cross)<0;
    }
    Expect(Finite && Outward>.98*Hull.Indices.Num()/3,TEXT("Density surface forms finite outward facing triangles"));
    // Shift a small part of the free surface, keeping every aggregate
    // attribute fixed. A renderer driven by just the centroid would fail.
    auto Test=*Body;
    auto Top=[&]()
    {
        double Max=-100.;
        for(const auto& Point:Hull.Points) Max=FMath::Max(Max,(Point-Test.P)|Test.Outward);
        return Max;
    };
    const double Initial=Top();
    for(auto& A:Test.Fluid)
        if(((A.P-Test.P)|Test.Outward)>.14) A.P+=Test.Outward*.105;
    Hull.Extract(Test,Cloth,140.);
    Expect(Top()>Initial+.05,TEXT("A local parcel displacement moves the reconstructed free surface"));

    int Pins=0,Releases=0,Total=0;
    double Ratio=0,Lower=0,Thickness=0;
    bool Shear=false;
    for(int I=0;I<102;I++)
    {
        Study.Advance();
        Body=Study.Find(Flow);
        if(!Body) break;
        Pins=FMath::Max(Pins,Body->Pinned);
        Releases=Body->Released;
        for(const auto& A:Body->Fluid)
            if(A.Pin>0 && (A.V-FVector3f(Body->Velocity)).Size()>4.f) Shear=true;
        if(I>=20)
        {
            const FProfile Profile(*Body,Cloth.Sample(Body->UV));
            Ratio+=Profile.Length/Profile.Width;
            Lower+=Profile.Lower;
            Thickness+=Profile.Thickness;
        }
    }
    for(const auto& D:Study.Drops) Total+=D.Fluid.Num();
    UE_LOG(LogTemp,Display,TEXT("LiquidMetrics samples=%d vertices=%d maxPins=%d releases=%d aspect=%.3f lower=%.3f height=%.3f groups=%d"),
        Count,Vertices,Pins,Releases,Ratio/82.,Lower/82.,Thickness/82.,Study.Drops.Num());
    Expect(Shear && Pins>0 && Releases>0,TEXT("Individual yarn pins bear load and slip while the rest flows"));
    Expect(Ratio/82.>1.20 && Lower/82.>.55 && Thickness/82.>.25,
        TEXT("The moving drop has a narrow tail and the bulk of its water below mid-height"));
    Expect(Total==Count,TEXT("Detached satellites retain the original fluid parcels"));

    Study.Clear();
    const int Moving=Study.Add({1,{.51,.251}},ELiquid::Water,.465);
    Study.Find(Moving)->RestTime=.068;
    Study.Selected=Study.Add({1,{.514,.271}},ELiquid::Water,.34);
    Study.Find(Study.Selected)->RestTime=12.;
    const int Original=Study.Drops[0].Fluid.Num()+Study.Drops[1].Fluid.Num();
    int Contact=-1;
    double First=0,Last=0;
    for(int I=0;I<218;I++)
    {
        Study.Advance(true);
        if(Study.Selected!=Moving) continue;
        const auto* Joined=Study.Find(Moving);
        if(!Joined) break;
        if(Contact<0) Contact=I;
        if(I==Contact || I==Contact+24)
        {
            // Count the parcels from one lobe that are inside the SPH
            // support of the other lobe. The center of mass can miss the
            // waist entirely for different radii or a long pinned tail.
            int InNeck=0;
            for(const auto& A:Joined->Fluid)
            {
                if(A.Source!=Moving) continue;
                for(const auto& B:Joined->Fluid)
                    if(B.Source!=Moving && FVector::DistSquared(A.P,B.P)<4.*Joined->Pitch*Joined->Pitch)
                    {
                        ++InNeck;
                        break;
                    }
            }
            if(I==Contact) First=InNeck;
            else { Last=InNeck; break; }
        }
    }
    Total=0;
    for(const auto& D:Study.Drops) Total+=D.Fluid.Num();
    UE_LOG(LogTemp,Display,TEXT("Confluence step=%d samples=%d neck=%.0f later=%.0f"),Contact,Total,First,Last);
    Expect(Contact>0 && Total==Original && Study.Find(Study.Selected),TEXT("Coalescence preserves both populations and camera ownership"));
    Expect(First>0 && Last>First*1.15,TEXT("The fluid neck fills over time after first contact"));
    Study.Clear();
}

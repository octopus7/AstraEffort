#include "StockingStage.h"

#if !UE_BUILD_SHIPPING
#include "HAL/PlatformMemory.h"

// Exercise real CPU simulation, procedural geometry, texture uploads and draws
// together. No user input or profile settings are changed by this test.
void AStockingStage::StressFrame()
{
    using namespace Knit;
    constexpr int Frames=300, Cycles=24;
    const int Cycle=ReviewFrame/Frames, T=ReviewFrame%Frames;
    auto Require=[&](bool OK,const TCHAR* Description)
    {
        if(!OK && ++CheckFailures<=8)
        {
            UE_LOG(LogTemp,Error,TEXT("KnitStress FAIL cycle=%d frame=%d %s"),Cycle,T,Description);
        }
    };
    if(T==0)
    {
        if(Cycle>0)
        {
            for(const auto& C:Sim.Cloth)
                Require(C.Recover<=0. && C.Size==0. && C.Nodes==C.Rest,TEXT("rest shape after repair and recoil"));
            Require(!Sim.Grip.Valid() && !bPinned,TEXT("release"));
        }
        Clear();
        for(const auto& Paint:Sim.Paint)
            Require(!Paint.Live.CountSetBits() && !Paint.Soak.Live.CountSetBits(),TEXT("wet tile reset"));
        if(Cycle==Cycles)
        {
            Require(Sim.ThreadCount>0 && Sim.BreakCount>0,TEXT("gel bridges exercised"));
            UE_LOG(LogTemp,Display,TEXT("KnitStress frames=%d cycles=%d drops=%d detached=%d threads=%d broken=%d failures=%d"),
                ReviewFrame,Cycles,Sim.LastId,Sim.DetachCount,Sim.ThreadCount,Sim.BreakCount,CheckFailures);
            FPlatformMisc::RequestExitWithStatus(false,CheckFailures?1:0);
            return;
        }
        bIvory=(Cycle&2)!=0;
        Sim.Kind=ELiquid(Cycle%3);
        Sim.Feed=true;
        for(int I=0;I<136;I++)
        {
            const double X=I%4==0?(I%8==0?.997:.003):Sim.Random.FRand();
            Sim.Add({I%2,{X,Sim.Random.FRandRange(.022f,.91f)}},ELiquid(I%3),Sim.Random.FRandRange(.11f,.62f));
        }
        Require(Sim.Drops.Num()==128,TEXT("capacity cap"));
    }
    const int L=Cycle%2;
    const FVector2D UV(Cycle%3==0?.999:.39+.07*(Cycle%4),.19+.114*(Cycle%6));
    if(T==15 || T==113)
    {
        bPinned=true;
        Sim.Grip={L,T==15?UV:FVector2D(.57,.38)};
    }
    if(T>=15 && T<106)
    {
        const auto S=Sim.Cloth[L].Sample(UV,true);
        const double Amp=(Cycle%4==0?21.5:11.)*FMath::SmoothStep(0.,29.,double(T-15));
        Sim.Offset=S.N*Amp+S.Du.GetSafeNormal()*(3.*FMath::Sin(T*.11));
    }
    if(T==105 && Cycle%4==0)
        Require(Sim.Cloth[L].Size>0.,TEXT("sustained grip opens ladder"));
    if(T==106){Release();Sim.Repair();}
    if(T>=113 && T<182)
    {
        Sim.Offset=FVector(-7.,9.,1.);
        if(T==180) Sim.Add(Sim.Grip,ELiquid::Gel,.68);
    }
    if(T==182){Release();bSlow=true;}
    if(T==239) bSlow=false;
    if(T==252) {Sim.Feed=false;Sim.Repair();}
    if(T%15==0)
    {
        Require(Sim.Drops.Num()<=128,TEXT("particle cap during emission"));
        for(const auto& D:Sim.Drops)
        {
            for(const auto& A:D.Fluid)
                Require(!A.P.ContainsNaN() && !A.V.ContainsNaN() && !A.UV.ContainsNaN() &&
                    FMath::IsFinite(A.Volume) && A.Volume>0,TEXT("finite parcels with positive volumes"));
            Require(!D.P.ContainsNaN() && !D.Velocity.ContainsNaN() && !D.UV.ContainsNaN() &&
                D.UV.X>=0. && D.UV.X<1. && D.UV.Y>=0. && D.UV.Y<=1. && D.Radius>0. &&
                FMath::IsFinite(D.Radius) && FMath::IsFinite(D.Pitch) && D.Fluid.Num()>0,TEXT("finite drop state and wrapped UV"));
        }
        for(const auto& C:Sim.Cloth)
        {
            bool Good=true;
            for(const int I:C.Active)
                Good &= !C.Nodes[I].ContainsNaN() && !C.Normal[I].ContainsNaN() &&
                    FMath::IsFinite(C.RelativeArea[I]) && !C.Extension[I].ContainsNaN() &&
                    ((C.Nodes[I]-C.Rest[I])|C.RestNormal[I])>=-.00001;
            Require(Good,TEXT("finite mesh with non-penetrating local displacements"));
        }
    }
    if(T==Frames-1 && (Cycle==0 || (Cycle+1)%4==0))
    {
        const auto Stats=FPlatformMemory::GetStats();
        UE_LOG(LogTemp,Display,TEXT("KnitStress completed=%d process_MiB=%.1f peak_MiB=%.1f failures=%d"),
            Cycle+1,double(Stats.UsedPhysical)/1048576.,double(Stats.PeakUsedPhysical)/1048576.,CheckFailures);
    }
    ++ReviewFrame;
}
#endif

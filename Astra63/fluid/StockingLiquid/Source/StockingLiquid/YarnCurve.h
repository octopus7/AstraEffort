#pragma once
#include "CoreMinimal.h"

// Same material-space bundle centerline in the editor baker and fluid solver.
// Units are one wale, one course and one wale of depth, respectively.
namespace Knit::Yarn
{
inline uint32 Hash(int X,int Y,int Salt)
{
    uint32 V=uint32(X)*0x8da6b343u ^ uint32(Y)*0xd8163841u ^ uint32(Salt)*0xcb1ab31fu;
    V=(V^(V>>16))*0x7feb352du;
    V=(V^(V>>15))*0x846ca68bu;
    return V^(V>>16);
}

inline double Noise(int X,int Y,int Salt)
{
    return (Hash(X,Y,Salt)&0x00ffffff)*(2./16777215.)-1.;
}

inline FVector Loop(double S,int J)
{
    int I=FMath::FloorToInt(S);
    double U=S-I;
    double Smooth=U*U*(3.-2.*U);
    auto Vary=[&](int Seed)
    {
        return FMath::Lerp(Noise(I%8,J,Seed),Noise((I+1)%8,J,Seed),Smooth);
    };
    double Phase=U*2*UE_DOUBLE_PI;
    return FVector(
        (S+(.196+.021*Vary(8))*FMath::Sin(2*Phase)+.051*Vary(1)),
        (J+.5+(.934+.069*Vary(2))*FMath::Cos(Phase)+.086*Vary(3)),
        (-.112*FMath::Cos(2*Phase)+.014*Vary(4)));
}
}

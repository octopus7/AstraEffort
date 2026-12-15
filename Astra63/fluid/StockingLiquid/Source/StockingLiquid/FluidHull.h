#pragma once
#include "SurfaceModel.h"

namespace Knit
{
// A closed surface net over the 3D particle density field. Indices change
// freely as the neck between droplets grows or a trailing filament divides.
struct FFluidHull
{
    TArray<FVector> Points,Normals;
    TArray<int32> Indices;
    struct FShadow
    {
        FVector Position,Normal;
        FVector2D Tex;
    };
    TArray<FShadow> Shadow;
    int Columns=0,Rows=0;
    void Extract(const FDrop& Body,const FFabric& Fabric,double PixelRadius);
};
}

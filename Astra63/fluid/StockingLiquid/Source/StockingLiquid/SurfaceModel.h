#pragma once
#include "CoreMinimal.h"

namespace Knit
{
constexpr double Step = 1.0 / 120.0;
constexpr int32 Around=48, Down=88, W=384, H=768;
enum class ELiquid : uint8 { Water, Ink, Gel };

struct FSample
{
    FVector P, N, Du, Dv;
    FVector2D Resolve(FVector Velocity) const;
};
struct FHit
{
    int32 Leg=-1;
    FVector2D UV=FVector2D::ZeroVector;
    FVector P=FVector::ZeroVector;
    bool Inner=false;
    bool Valid() const { return Leg>=0; }
};
struct FEdge
{
    int32 A,B;
    double Length, Lambda;
};
struct FFabric
{
    TArray<FVector> Rest,Nodes,Previous,Normal;
    TArray<FEdge> Edges;
    TArray<double> Weights;
    FVector2D Opening=FVector2D::ZeroVector;
    double Size=0, Exposure=0, Recover=0;
    bool Dirty=true;
    static int32 Index(int32 X,int32 Y) { return Y*Around+(X+Around)%Around; }
    void Init(int32 Leg);
    FSample Sample(FVector2D UV,bool Inner=false) const;
    bool InOpening(FVector2D UV) const;
    void Solve(bool Pull,FVector2D Grip,FVector Offset);
    void RebuildNormals();
};
struct FPaint
{
    TArray<FColor> Pixels;
    bool Dirty=false;
    void Clear();
    void Stroke(FVector2D A, FVector2D B,ELiquid Type,double Radius);
    void Dry();
};
struct FDrop
{
    int32 Id=0,Leg=0;
    ELiquid Type=ELiquid::Water;
    FVector2D UV=FVector2D::ZeroVector;
    FVector P=FVector::ZeroVector,Velocity=FVector::ZeroVector,Outward=FVector::ZeroVector;
    double Radius=.4,Age=0,AirTime=0,RestTime=0;
    bool Inner=false,Air=false,Thread=false;
};
struct FStudy
{
    FFabric Cloth[2];
    FPaint Paint[4];
    TArray<FDrop> Drops;
    FHit Grip;
    FVector Offset=FVector::ZeroVector;
    FRandomStream Random{173};
    int32 LastId=0, Selected=-1,TickCount=0;
    int32 DetachCount=0,ThreadCount=0,BreakCount=0;
    double FeedTime=0;
    bool Feed=false;
    ELiquid Kind=ELiquid::Water;
    void Initialize();
    FHit Hit(const FVector& RayStart,const FVector& Direction,double Distance=600) const;
    int32 Add(const FHit& Where,ELiquid Type,double Radius=0);
    void Release();
    void Repair();
    void Clear();
    void Advance();
    void Merge();
    void Fly(FDrop& D,FVector Velocity,bool Stretch);
    FDrop* Find(int32 Id);
};
}

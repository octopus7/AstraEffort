#pragma once
#include "CoreMinimal.h"

namespace Knit
{
constexpr double Step = 1.0 / 120.0;
// 4 wales x 6 courses per mechanical element, UV space is material (rest) space.
constexpr int32 Around=128, Down=256;
constexpr int32 Wales=Around*4, Courses=Down*6;
constexpr int32 Block=8, BlockCols=Around/Block, BlockRows=Down/Block;
static_assert(Around%Block==0 && Down%Block==0);
constexpr int32 W=2048, H=4096;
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
    TArray<FVector> Rest,Nodes,Previous,Normal,RestNormal,Backing;
    TArray<FVector2f> InverseSpan,Extension;
    TArray<float> InvArea,RelativeArea;
    TArray<double> Perimeter;
    TArray<FBox> BackingBounds;
    mutable TArray<FBox> ShellBounds;
    mutable bool BoundsDirty=false;
    TArray<int32> Active;
    TArray<FEdge> MovingEdges;
    FVector2D Patch=FVector2D(-1,-1);
    FVector LastOffset=FVector::ZeroVector;
    int32 HeldSteps=0;
    double LastInterval=Step;
    TArray<FEdge> Edges;
    TArray<double> Weights;
    FVector2D Opening=FVector2D::ZeroVector;
    double Size=0, Exposure=0, Recover=0;
    bool Dirty=true;
    static int32 Index(int32 X,int32 Y) { return Y*Around+(X+Around)%Around; }
    void Init(int32 Leg);
    FSample Sample(FVector2D UV,bool Inner=false) const;
    bool InOpening(FVector2D UV) const;
    void Solve(bool Pull,FVector2D Grip,FVector Offset,double Interval=Step);
    void RebuildNormals();
    void PreparePatch(FVector2D Grip);
    void Refit(TArray<FBox>& Bounds,const TArray<FVector>& Points) const;
    void RefreshBounds() const;
    FVector2D LocalExtension(FVector2D UV) const;
};
// Tiles are sparse in time. Only touched rectangles cross to the render thread.
constexpr int32 Tile=32;
static_assert(W%Tile==0 && H%Tile==0 && Wales%Tile==0 && Courses%Tile==0);
struct FMaskPlane
{
    int32 Width=0,Height=0;
    TArray<FColor> Pixels;
    TBitArray<> Pending,Live;
    TArray<int32> Changed;
    void Allocate(int32 X,int32 Y);
    void Clear();
    int32 TileAt(int32 X,int32 Y) const { return (Y/Tile)*(Width/Tile)+X/Tile; }
    void Mark(int32 Id)
    {
        if(!Pending[Id]) {Pending[Id]=true;Changed.Add(Id);}
    }
    void Deposit(int32 X,int32 Y)
    {
        const int32 Id=TileAt(X,Y);
        Live[Id]=true;Mark(Id);
    }
    void Submitted();
    void TileOrigin(int32 Id,int32& X,int32& Y) const
    {
        X=Id%(Width/Tile)*Tile;Y=Id/(Width/Tile)*Tile;
    }
};
struct FPaint : FMaskPlane
{
    FMaskPlane Soak;
    void Clear();
    void Stroke(FVector2D A,FVector2D B,ELiquid Type,double Radius,
        FVector2D Metric=FVector2D(48,96),double Speed=0,bool OnKnit=true);
    void FeedStitches(FVector2D UV,FVector2D Metric,ELiquid Type,double Radius,double Age);
    void Dry(int32 Clock);
    void Wick(int32 Clock,const FFabric& Cloth);
    double Moisture(FVector2D UV,ELiquid Type) const;
};
constexpr double PinchAt=.59;
constexpr double RecoilDuration=.073;
inline double BridgeSag(double Length) {return FMath::Min(1.56,Length*.089);}
// A sample carries fluid, not a surface vertex. P and V are expressed in cm
// and cm/s. On cloth the velocity is relative to the moving contact frame.
struct FParcel
{
    FVector P, Bed;
    FVector2D UV, Anchor;
    FVector3f V=FVector3f::ZeroVector;
    float Volume=0, Pin=0, Cooldown=0;
    int32 Component=0, Source=0;
};
struct FDrop
{
    int32 Id=0,Leg=0;
    ELiquid Type=ELiquid::Water;
    FVector2D UV=FVector2D::ZeroVector;
    FVector P=FVector::ZeroVector,Velocity=FVector::ZeroVector,Outward=FVector::ZeroVector;
    double Radius=.4,Age=0,AirTime=0,RestTime=0;
    // Aggregate values are for picking, broad phase, the camera and wetting.
    TArray<FParcel> Fluid;
    double Pitch=0, Reach=0, ContactTime=0, Joined=1;
    int32 Pinned=0, Released=0, Pieces=1;
    void Seed(const FFabric& Fabric);
    void Summarize();
    void SetRadius(double NewRadius);
    void SolveFluid(const FFabric& Fabric,const FPaint& Film,double Dt);
    bool Touches(const FDrop& Other) const;
    void MoveTo(const FFabric& Fabric);
    bool Residual=false;
    double SnapAt=-1.;
    FVector BreakPoint=FVector::ZeroVector;
    bool Recoiling() const {return Air && SnapAt>=0. && AirTime-SnapAt<RecoilDuration;}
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
    int32 LastId=0, Selected=-1,TickCount=0,TransportTicks=0;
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
    void Advance(bool Slow=false);
    void Merge();
    void Split(int32 Index);
    void Fly(FDrop& D,FVector Velocity,bool Stretch);
    FDrop* Find(int32 Id);
};
}

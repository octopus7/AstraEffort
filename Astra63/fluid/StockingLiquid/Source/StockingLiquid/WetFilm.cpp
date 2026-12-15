#include "SurfaceModel.h"

namespace Knit
{
namespace
{
uint8& Channel(FColor& C,ELiquid Type)
{
    return Type==ELiquid::Water?C.R:(Type==ELiquid::Ink?C.G:C.B);
}
uint8 Subtract(uint8 Value,int Amount)
{
    return uint8(FMath::Max(0,int(Value)-Amount));
}
uint32 Mix(int X,int Y)
{
    uint32 H0=uint32(X)*0x9e3779b1u ^ uint32(Y)*0x85ebca6bu;
    H0=(H0^(H0>>16))*0x7feb352du;
    return H0^(H0>>15);
}

// Rasterize the swept contact patch in centimetres, including the wrap seam.
// The closest-point solution has no gap or stamp spacing at high velocities.
void Sweep(FMaskPlane& Map,FVector2D A,FVector2D B,FVector2D CmPerUV,ELiquid Type,double Radius,bool Absorb)
{
    const int Width=Map.Width,Height=Map.Height;
    const double Sx=CmPerUV.X/Width,Sy=CmPerUV.Y/Height;
    const int PadX=FMath::CeilToInt(Radius*1.18/Sx),PadY=FMath::CeilToInt(Radius*1.18/Sy);
    const int X0=FMath::FloorToInt(FMath::Min(A.X,B.X)*Width)-PadX;
    const int X1=FMath::CeilToInt(FMath::Max(A.X,B.X)*Width)+PadX;
    const int Y0=FMath::Max(0,FMath::FloorToInt(FMath::Min(A.Y,B.Y)*Height)-PadY);
    const int Y1=FMath::Min(Height-1,FMath::CeilToInt(FMath::Max(A.Y,B.Y)*Height)+PadY);
    const float Dx=float((B.X-A.X)*CmPerUV.X),Dy=float((B.Y-A.Y)*CmPerUV.Y);
    const float Reciprocal=1.f/FMath::Max(1.e-10f,Dx*Dx+Dy*Dy);
    const float InvRadius=1.f/float(Radius*Radius);
    const int Mask=Width-1;
    for(int Y=Y0;Y<=Y1;++Y)
    {
        const float Py=float((Y+.5-A.Y*Height)*Sy);
        for(int X=X0;X<=X1;++X)
        {
            const float Px=float((X+.5-A.X*Width)*Sx);
            const float T=FMath::Clamp((Px*Dx+Py*Dy)*Reciprocal,0.f,1.f);
            float D2=(FMath::Square(Px-T*Dx)+FMath::Square(Py-T*Dy))*InvRadius;
            if(D2>1.32f) continue;
            int C=X&Mask;
            const uint32 Hash=Mix(Absorb?C:C/4,Absorb?Y:Y/3);
            D2*=1.f+(int(Hash&255)-127)*(Absorb?.0028f:.0011f);
            const float Foot=FMath::Clamp(1.f-D2,0.f,1.f);
            if(Foot<=0) continue;
            const float Falloff=Absorb?FMath::Sqrt(Foot):Foot*Foot*(3.f-2.f*Foot);
            const uint8 Amount=uint8((Absorb?175.f:250.f)*Falloff);
            uint8& Current=Channel(Map.Pixels[Y*Width+C],Type);
            if(Current>=Amount) continue;
            Current=Amount;
            Map.Deposit(C,Y);
        }
    }
}
}

void FMaskPlane::Allocate(int32 X,int32 Y)
{
    if(Width==X && Height==Y) return;
    check(FMath::IsPowerOfTwo(uint32(X)) && X%Tile==0 && Y%Tile==0);
    Width=X; Height=Y;
    Pixels.SetNumZeroed(Width*Height);
    Pending.Init(false,(Width/Tile)*(Height/Tile));
    Live.Init(false,Pending.Num());
    Changed.Reset();
}
void FMaskPlane::Submitted()
{
    for(int32 Id:Changed) Pending[Id]=false;
    Changed.Reset();
}
void FMaskPlane::Clear()
{
    if(Pixels.IsEmpty()) return;
    for(TConstSetBitIterator<> It(Live);It;++It)
    {
        const int Id=It.GetIndex();
        int X,Y;
        TileOrigin(Id,X,Y);
        for(int J=Y;J<Y+Tile;++J)
            FMemory::Memzero(Pixels.GetData()+J*Width+X,Tile*sizeof(FColor));
        Mark(Id);
    }
    Live.SetRange(0,Live.Num(),false);
}

void FPaint::Clear()
{
    FMaskPlane::Clear(); Soak.Clear();
}

void FPaint::Stroke(FVector2D A,FVector2D B,ELiquid Type,double Radius,FVector2D Metric,double Speed,bool OnKnit)
{
    Allocate(W,H);
    A.X-=FMath::FloorToDouble(A.X); B.X-=FMath::FloorToDouble(B.X);
    if(FMath::Abs(A.X-B.X)>.5) A.X+=A.X<B.X?1.:-1.;
    Metric.X=FMath::Clamp(Metric.X,17.,225.);
    Metric.Y=FMath::Clamp(Metric.Y,55.,460.);
    const double T=FMath::Clamp(Speed/29.,0.,1.);
    const double WidthFactor=Type==ELiquid::Water?.41:(Type==ELiquid::Gel?.72:.48);
    const double Grain=1.+.142*FMath::Sin(B.Y*148.+B.X*118.)+.097*FMath::Cos(284.*B.Y-B.X*37.);
    const double WidthCm=FMath::Clamp(Radius*WidthFactor*Grain*(1.05-.49*T),.058,1.7);
    Sweep(*this,A,B,Metric,Type,WidthCm,false);
    if(OnKnit)
    {
        Soak.Allocate(Wales,Courses);
        Sweep(Soak,A,B,Metric,Type,WidthCm*(Type==ELiquid::Gel?1.07:1.35),true);
    }
}

void FPaint::FeedStitches(FVector2D UV,FVector2D Metric,ELiquid Type,double Radius,double Age)
{
    Soak.Allocate(Wales,Courses);
    Metric.X=FMath::Clamp(Metric.X,17.,225.);
    Metric.Y=FMath::Clamp(Metric.Y,55.,460.);
    const double Reach=Type==ELiquid::Water?1.14:(Type==ELiquid::Gel?.83:1.06);
    const double Spread=FMath::Clamp((.53+.47*(1.-FMath::Exp(-2.7*Age)))*Reach*Radius,.045,2.);
    Sweep(Soak,UV,UV,Metric,Type,Spread,true);
}

double FPaint::Moisture(FVector2D UV,ELiquid Type) const
{
    if(Pixels.IsEmpty()) return 0.;
    int X=FMath::FloorToInt(UV.X*W)&(W-1), Y=FMath::Clamp(FMath::FloorToInt(UV.Y*H),0,H-1);
    FColor C=Pixels[Y*W+X];
    return Channel(C,Type)/255.;
}

// Retire dry tiles. Stagger the 4 Hz evaporation over the 120 Hz solver so
// a full-surface scan and upload never land on the same frame.
void FPaint::Dry(int32 Clock)
{
    if(Pixels.IsEmpty()) return;
    const int Across=W/Tile;
    for(int Row=Clock%30;Row<H/Tile;Row+=30) for(int Column=0;Column<Across;++Column)
    {
        int Id=Row*Across+Column;
        if(!Live[Id]) continue;
        uint32 Remaining=0;
        for(int J=0;J<Tile;++J)
        {
            FColor* Pixel=Pixels.GetData()+(Row*Tile+J)*W+Column*Tile;
            for(int I=0;I<Tile;++I)
            {
                FColor& C=Pixel[I];
                C.R=Subtract(C.R,8); C.G=Subtract(C.G,2); C.B=Subtract(C.B,4);
                Remaining|=C.R|C.G|C.B;
            }
        }
        if(!Remaining) Live[Id]=false;
        Mark(Id);
    }
}

// One storage cell per stitch. Each pairwise exchange transfers exactly what
// its donor loses. An open stitch transfers less across the widened gap.
// Row batches run at 5 Hz. Evaporation is separate from redistribution.
void FPaint::Wick(int32 Clock,const FFabric& Cloth)
{
    if(Soak.Pixels.IsEmpty()) return;
    constexpr int Columns=Wales/Tile;
    const int Sign=(Clock/24)%2?-1:1;
    const bool Deformed=Cloth.Recover>0.;
    for(int Row=Clock%24;Row<Courses/Tile;Row+=24) for(int Column=0;Column<Columns;++Column)
    {
        const int Id=Row*Columns+Column;
        if(!Soak.Live[Id]) continue;
        uint32 Left=0;
        for(int J=0;J<Tile;++J) for(int I=0;I<Tile;++I)
        {
            int X=Column*Tile+(Sign==1?I:Tile-1-I);
            int Y=Row*Tile+(Sign==1?J:Tile-1-J);
            FColor& A=Soak.Pixels[Y*Wales+X];
            if(!(A.R|A.G|A.B)) continue;
            // A 32x32 upload tile spans several mechanical triangles. Read
            // the actual gauge at this wet stitch, even across a sharp pull.
            int Across=9,Along=18;
            if(Deformed)
            {
                const auto Strain=Cloth.LocalExtension({(X+.5)/Wales,(Y+.5)/Courses});
                if(Strain.X>0.) Across=FMath::Max(2,int(9./(1.+Strain.X)));
                if(Strain.Y>0.) Along=FMath::Max(4,int(18./(1.+Strain.Y)));
            }
            const int Thread=int(Mix(X,Y)&7u)-3;
            auto Flow=[&](int U,int V,int Rate)
            {
                FColor& B=Soak.Pixels[V*Wales+U];
                bool ChangedCell=false;
                auto Diffuse=[&](uint8& High,uint8& Low,int Viscosity)
                {
                    if(High<=Low) return;
                    int Amount=((High-Low)*Rate)>>Viscosity;
                    if(Amount>0) {High-=Amount;Low+=Amount;ChangedCell=true;}
                };
                Diffuse(A.R,B.R,7);Diffuse(A.G,B.G,8);Diffuse(A.B,B.B,9);
                if(ChangedCell && (U/Tile!=Column || V/Tile!=Row)) Soak.Deposit(U,V);
            };
            const int CrossRate=FMath::Max(2,Across+Thread);
            Flow((X+Sign)&(Wales-1),Y,CrossRate);
            Flow((X-Sign)&(Wales-1),Y,CrossRate);
            if(Y+1<Courses) Flow(X,Y+1,Along+Thread+2);
            if(Y>0) Flow(X,Y-1,FMath::Max(2,Along+Thread-1));
            A.R=Subtract(A.R,5); A.G=Subtract(A.G,1); A.B=Subtract(A.B,3);
            Left|=A.R|A.G|A.B;
        }
        if(!Left) Soak.Live[Id]=false;
        Soak.Mark(Id);
    }
}
}

#include "StitchAtlas.h"
#include "AssetRegistry/AssetRegistryModule.h"
#include "Engine/Texture2D.h"

namespace StudioAssets
{
bool StoreAsset(UObject* Asset);

namespace
{
// Eight wales and twelve courses. Bake subpixel coverage, not an sRGB picture.
// R,G are the tangent-space slopes. B is optical coverage. A carries self-shadow.
constexpr int Size=1024;
constexpr int Samples=2;
constexpr int VariationSize=512;
constexpr int Grid=Size*Samples;
constexpr int Columns=8, Rows=12;
constexpr double Pitch=double(Grid)/Columns, RowPitch=double(Grid)/Rows;

uint32 Hash(int X,int Y,int Salt)
{
    uint32 V=uint32(X)*0x8da6b343u ^ uint32(Y)*0xd8163841u ^ uint32(Salt)*0xcb1ab31fu;
    V=(V^(V>>16))*0x7feb352du;
    V=(V^(V>>15))*0x846ca68bu;
    return V^(V>>16);
}

double Noise(int X,int Y,int Salt)
{
    return (Hash(X,Y,Salt)&0x00ffffff)*(2./16777215.)-1.;
}

uint8 Encode(double Value)
{
    return uint8(FMath::Clamp(FMath::RoundToInt(Value*255),0,255));
}

struct FYarnSample
{
    double Top=-1.e9;
    FVector4f Detail=FVector4f(0.f,0.f,0.f,0.f);
};

// Project a swept multifilament cylinder onto the tile. Subsamples keep
// the highest strand at each interlock so the crossing direction survives.
void Span(TArray<FYarnSample>& Tile,FVector A,FVector B,double Radius,double Start,double Shade,double Density)
{
    const FVector Delta=B-A;
    const double Inv=1./FMath::Max(1.e-10,Delta.X*Delta.X+Delta.Y*Delta.Y);
    const double Length=Delta.Size();
    const FVector Tangent=Delta/Length;
    const FVector Across=FVector(-Delta.Y,Delta.X,0).GetSafeNormal();
    const FVector Rise=Tangent^Across;
    const int X0=FMath::FloorToInt(FMath::Min(A.X,B.X)-Radius);
    const int X1=FMath::CeilToInt(FMath::Max(A.X,B.X)+Radius);
    const int Y0=FMath::FloorToInt(FMath::Min(A.Y,B.Y)-Radius);
    const int Y1=FMath::CeilToInt(FMath::Max(A.Y,B.Y)+Radius);
    for(int Y=Y0;Y<=Y1;++Y)
        for(int X=X0;X<=X1;++X)
        {
            const FVector P(X+.5-A.X,Y+.5-A.Y,0);
            const double T=FMath::Clamp((P|Delta)*Inv,0.,1.);
            const double U=(P|Across)/Radius;
            const double D2=(FMath::Square(P.X-T*Delta.X)+FMath::Square(P.Y-T*Delta.Y))/FMath::Square(Radius);
            if(D2>1.) continue;
            const double Arc=FMath::Sqrt(1.-D2);
            const double Twist=U*6.+(Start+T*Length)*.032;
            const double Ridge=FMath::Cos(Twist);
            const double Top=A.Z+T*Delta.Z+Radius*(Arc+.034*Ridge);
            auto& Sample=Tile[(Y&(Grid-1))*Grid+(X&(Grid-1))];
            if(Top<=Sample.Top) continue;
            Sample.Top=Top;
            const FVector N=(Across*(U+.24*FMath::Sin(Twist))+Rise*Arc).GetSafeNormal();
            const double Occlusion=FMath::Clamp(.57+.27*Top/(.15*Pitch)+.056*Ridge+.094*Shade,.10,1.);
            Sample.Detail=FVector4f(float(N.X),float(N.Y),float(Density*(.55+.45*Arc)),float(Occlusion));
        }
}

// Plain knit centerlines after K. Crane's parametric yarn curve.
// Independent, periodic offsets vary the tension of adjacent loops.
TArray<FColor> BakeLoops()
{
    TArray<FYarnSample> Tile;
    Tile.SetNum(Grid*Grid);
    constexpr int Steps=144;
    for(int J=0;J<Rows;++J)
    {
        double Travel=J*121.;
        auto Loop=[J](double S)
        {
            int I=FMath::FloorToInt(S);
            double U=S-I;
            double W=U*U*(3.-2.*U);
            auto Vary=[&](int Seed)
            {
                return FMath::Lerp(Noise(I%Columns,J,Seed),Noise((I+1)%Columns,J,Seed),W);
            };
            double Phase=U*2*UE_DOUBLE_PI;
            return FVector(
                Pitch*(S+(.196+.021*Vary(8))*FMath::Sin(2*Phase)+.051*Vary(1)),
                RowPitch*(J+.5+(.934+.069*Vary(2))*FMath::Cos(Phase)+.086*Vary(3)),
                Pitch*(-.112*FMath::Cos(2*Phase)+.014*Vary(4)));
        };
        // A plated bundle flattens into a ribbon at the face of a loop. Trace
        // seven individual strands, each with its own wander, gauge and height.
        constexpr int Filaments=7;
        FVector Last[Filaments];
        for(int I=0;I<=Steps*Columns;I++)
        {
            const double S=double(I)/Steps;
            const FVector Center=Loop(S);
            const FVector TangentXY=(Loop(S+Columns+.001)-Loop(S+Columns-.001)).GetSafeNormal();
            const FVector Across=FVector(-TangentXY.Y,TangentXY.X,0).GetSafeNormal();
            const FVector Rise=TangentXY^Across;
            const double Angle=2*UE_DOUBLE_PI*S/Columns;
            const double Spread=.111+.016*FMath::Sin(7*Angle+J)+.012*FMath::Sin(16*Angle-.41);
            const double Twist=3*Angle+J*.74+.32*FMath::Sin(9*Angle);
            for(int Strand=0;Strand<Filaments;++Strand)
            {
                const double Offset=(Strand-3)/3.;
                const double Wander=FMath::Sin(Angle*(12+2*Strand)+Strand+J*.72);
                const double Level=FMath::Cos(Twist+Strand*1.9);
                const double Lateral=Spread*Offset+.011*Wander+.009*Level;
                const double Loft=.046*(1.-Offset*Offset)+.023*Level;
                const FVector P=Center+Pitch*(Lateral*Across+Loft*Rise);
                const double Radius=Pitch*(.024+.0025*Wander+.0019*Level);
                if(I)
                    Span(Tile,Last[Strand],P,Radius,Travel,Noise(J,Strand,5),1.-.76*FMath::Pow(FMath::Abs(Offset),1.38));
                Last[Strand]=P;
            }
            Travel+=Pitch*2.7/Steps;
        }
    }
    TArray<FColor> Result;
    Result.Reserve(Size*Size);
    for(int Y=0;Y<Size;Y++)
        for(int X=0;X<Size;X++)
        {
            FVector4f Detail(0.f,0.f,0.f,0.f);
            for(int J=0;J<Samples;J++) for(int I=0;I<Samples;I++)
                Detail+=Tile[(Y*Samples+J)*Grid+X*Samples+I].Detail;
            Detail*=1.f/(Samples*Samples);
            Result.Add(FColor(Encode(.5+.5*Detail.X),Encode(.5+.5*Detail.Y),Encode(Detail.Z),Encode(Detail.W)));
        }
    return Result;
}

double SmoothField(double X,double Y,int Period,int Seed)
{
    X*=Period; Y*=Period;
    int I=int(X),J=int(Y);
    X-=I; Y-=J;
    X=X*X*(3.-2.*X); Y=Y*Y*(3.-2.*Y);
    auto Row=[&](int K)
    {
        return FMath::Lerp(Noise(I%Period,K%Period,Seed),Noise((I+1)%Period,K%Period,Seed),X);
    };
    return FMath::Lerp(Row(J),Row(J+1),Y);
}

// R,G displace stitches in material space. B,A are independent, finer variations.
TArray<FColor> BakeVariation()
{
    TArray<FColor> Result;
    Result.Reserve(VariationSize*VariationSize);
    for(int Y=0;Y<VariationSize;Y++) for(int X=0;X<VariationSize;X++)
    {
        const double U=(X+.5)/VariationSize,V=(Y+.5)/VariationSize;
        auto Field=[&](int Seed)
        {
            double Sum=0.,Amplitude=.39;
            for(int P=8;P<=256;P*=2)
            {
                Sum+=Amplitude*SmoothField(U,V,P,Seed+P);
                Amplitude*=.545;
            }
            return .5+Sum;
        };
        Result.Add(FColor(Encode(Field(3)),Encode(Field(11)),Encode(.5+.5*Noise(X,Y,13)),Encode(.5+.5*Noise(X,Y,17))));
    }
    return Result;
}
}

UTexture2D* TextileMap(bool Loops,bool Force)
{
    const FString Path=Loops?TEXT("/Game/Materials/T_PlainKnit"):TEXT("/Game/Materials/T_FilamentVariation");
    UTexture2D* Tex=nullptr;
    if(FPackageName::DoesPackageExist(Path))
    {
        Tex=LoadObject<UTexture2D>(nullptr,*Path);
        if(Tex && !Force) return Tex;
    }
    if(!Tex)
    {
        Tex=NewObject<UTexture2D>(CreatePackage(*Path),*FPackageName::GetShortName(Path),RF_Public|RF_Standalone);
        FAssetRegistryModule::AssetCreated(Tex);
    }
    const TArray<FColor> Pixels=Loops?BakeLoops():BakeVariation();
    Tex->PreEditChange(nullptr);
    const int ImageSize=Loops?Size:VariationSize;
    Tex->Source.Init(ImageSize,ImageSize,1,1,TSF_BGRA8,reinterpret_cast<const uint8*>(Pixels.GetData()));
    Tex->SRGB=false;
    Tex->CompressionSettings=TC_VectorDisplacementmap;
    Tex->MipGenSettings=TMGS_SimpleAverage;
    Tex->AddressX=TA_Wrap;
    Tex->AddressY=TA_Wrap;
    Tex->Filter=TF_Trilinear;
    Tex->NeverStream=true;
    Tex->PostEditChange();
    return StoreAsset(Tex)?Tex:nullptr;
}
}

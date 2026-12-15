#include "StockingStage.h"
#include "ProceduralMeshComponent.h"
#include "Camera/CameraComponent.h"
#include "UObject/ObjectSaveContext.h"
#include "Engine/Texture2D.h"
#include "Materials/MaterialInstanceDynamic.h"

namespace
{
UTexture2D* NewMask(Knit::FMaskPlane& Map)
{
    auto Bytes=TConstArrayView64<uint8>(reinterpret_cast<const uint8*>(Map.Pixels.GetData()),
        int64(Map.Width)*Map.Height*sizeof(FColor));
    auto* Texture=UTexture2D::CreateTransient(Map.Width,Map.Height,PF_B8G8R8A8,NAME_None,Bytes);
    Texture->SRGB=false;
    Texture->AddressX=TA_Wrap;
    Texture->AddressY=TA_Clamp;
    Texture->NeverStream=true;
    Texture->Filter=TF_Bilinear;
    Texture->UpdateResource();
    Map.Submitted();
    return Texture;
}

void UploadMask(UTexture2D* Texture,Knit::FMaskPlane& Map)
{
    using namespace Knit;
    if(Map.Changed.IsEmpty() || !Texture || !Texture->GetResource()) return;
    const int Count=Map.Changed.Num();
    if(Count>Map.Pending.Num()/2)
    {
        // Large reset. Copy once instead of submitting thousands of regions.
        auto* Whole=new FUpdateTextureRegion2D(0,0,0,0,Map.Width,Map.Height);
        const int Bytes=Map.Pixels.Num()*sizeof(FColor);
        auto* Data=static_cast<uint8*>(FMemory::Malloc(Bytes));
        FMemory::Memcpy(Data,Map.Pixels.GetData(),Bytes);
        Texture->UpdateTextureRegions(0,1,Whole,Map.Width*4,4,Data,
            [](uint8* Buffer,const FUpdateTextureRegion2D* Region){FMemory::Free(Buffer);delete Region;});
        Map.Submitted();
        return;
    }
    auto* Regions=new FUpdateTextureRegion2D[Count];
    uint8* Bytes=static_cast<uint8*>(FMemory::Malloc(Count*Tile*Tile*sizeof(FColor)));
    // A private snapshot stays live until the RHI thread has consumed it.
    for(int I=0;I<Count;++I)
    {
        int X,Y;
        Map.TileOrigin(Map.Changed[I],X,Y);
        Regions[I]=FUpdateTextureRegion2D(X,Y,0,I*Tile,Tile,Tile);
        for(int J=0;J<Tile;++J)
            FMemory::Memcpy(Bytes+((I*Tile+J)*Tile)*4,Map.Pixels.GetData()+(Y+J)*Map.Width+X,Tile*4);
    }
    Texture->UpdateTextureRegions(0,Count,Regions,Tile*4,4,Bytes,
        [](uint8* Buffer,const FUpdateTextureRegion2D* Areas){FMemory::Free(Buffer);delete[] Areas;});
    Map.Submitted();
}

struct FBatch
{
    TArray<FVector> P,N;
    TArray<FVector2D> UV,Gauge;
    TArray<FColor> Color;
    TArray<int32> Tri;
    void Vertex(FVector Point,FVector Normal,FColor C,FVector2D Tex=FVector2D::ZeroVector)
    {
        P.Add(Point);N.Add(Normal);UV.Add(Tex);Color.Add(C);
    }
    void Grid(int Start,int Columns,int Rows)
    {
        int Stride=Columns+1;
        for(int Y=0;Y<Rows;++Y) for(int X=0;X<Columns;++X)
        {
            int I=Start+Stride*Y+X;
            Tri.Append({I,I+Stride,I+1,I+1,I+Stride,I+Stride+1});
        }
    }
    void Upload(UProceduralMeshComponent* Mesh,int Index,bool Create=true)
    {
        if(!P.Num()) {Mesh->ClearMeshSection(Index);return;}
        const TArray<FVector2D> Empty;
        if(Create)
            Mesh->CreateMeshSection(Index,P,Tri,N,UV,Gauge,Empty,Empty,Color,TArray<FProcMeshTangent>(),false);
        else
            Mesh->UpdateMeshSection(Index,P,N,UV,Gauge,Empty,Empty,Color,TArray<FProcMeshTangent>());
    }
};
}

AStockingStage::AStockingStage()
{
    PrimaryActorTick.bCanEverTick=true;
    RootComponent=CreateDefaultSubobject<USceneComponent>(TEXT("Origin"));
    Surface=CreateDefaultSubobject<UProceduralMeshComponent>(TEXT("KnitAndForms"));
    Liquid=CreateDefaultSubobject<UProceduralMeshComponent>(TEXT("Droplets"));
    for(auto* Mesh:{Surface.Get(),Liquid.Get()})
    {
        Mesh->SetupAttachment(RootComponent);
        Mesh->SetCollisionEnabled(ECollisionEnabled::NoCollision);
        Mesh->SetCastShadow(false);
        Mesh->SetGenerateOverlapEvents(false);
    }
    Lens=CreateDefaultSubobject<UCameraComponent>(TEXT("StudioLens"));
    Lens->SetupAttachment(RootComponent);
    Lens->SetFieldOfView(40.f);
    Lens->SetConstraintAspectRatio(false);
    Lens->SetRelativeLocation(FVector(-160,0,59));
    Lens->bOverrideAspectRatioAxisConstraint=true;
    Lens->AspectRatioAxisConstraint=AspectRatio_MaintainYFOV;
}
void AStockingStage::OnConstruction(const FTransform& Transform)
{
    Super::OnConstruction(Transform);
    if(!IsRunningCommandlet() && !GetWorld()->IsGameWorld()) { Sim.Initialize(); SetupView(); }
}
void AStockingStage::ClearDerivedGeometry()
{
    Surface->ClearAllMeshSections();
    Liquid->ClearAllMeshSections();
}
void AStockingStage::PostRegisterAllComponents()
{
    Super::PostRegisterAllComponents();
    if(!IsRunningCommandlet() && GetWorld() && !GetWorld()->IsGameWorld() && Surface && !Surface->GetNumSections())
    {
        Sim.Initialize();
        SetupView();
    }
}
#if WITH_EDITOR
void AStockingStage::PreSaveFromRoot(FObjectPreSaveRootContext Context)
{
    Super::PreSaveFromRoot(Context);
    if(GetWorld() && !GetWorld()->IsGameWorld()) ClearDerivedGeometry();
}
void AStockingStage::PostSaveFromRoot(FObjectPostSaveRootContext Context)
{
    Super::PostSaveFromRoot(Context);
    if(!IsRunningCommandlet() && GetWorld() && !GetWorld()->IsGameWorld()) {Sim.Initialize();SetupView();}
}
#endif
void AStockingStage::SetupView()
{
    using namespace Knit;
    Surface->ClearAllMeshSections();
    SurfaceMats.Reset(); Masks.Reset(); SpanMats.Reset(); SoakMaps.Reset();
    Liquid->SetTranslucentSortPriority(2);
    for(int I=0;I<4;I++)
    {
        Shell(I/2,I%2==1,true);
        auto* Mat=LoadObject<UMaterialInterface>(nullptr,I%2?TEXT("/Game/Materials/Nylon/M_Form.M_Form"):TEXT("/Game/Materials/Nylon/M_Knit.M_Knit"));
        Surface->SetMaterial(I,Mat);
        if(I%2) Surface->SetMeshSectionVisible(I,false);
        if(GetWorld()->IsGameWorld())
        {
            UTexture2D* Texture=nullptr;
            if(I%2==0)
            {
                Sim.Paint[I].Allocate(W,H);
                Sim.Paint[I].Soak.Allocate(Wales,Courses);
                Texture=NewMask(Sim.Paint[I]);
                SoakMaps.Add(NewMask(Sim.Paint[I].Soak));
            }
            Masks.Add(Texture);
            auto* Instance=Surface->CreateDynamicMaterialInstance(I,Mat);
            SurfaceMats.Add(Instance);
            if(I%2==0)
            {
                auto* Source=LoadObject<UMaterialInterface>(nullptr,TEXT("/Game/Materials/Nylon/M_Spanned.M_Spanned"));
                // Precompile this permutation before the first drag can ask for it.
                if(I==0 && Source) Source->EnsureIsComplete();
                auto* Span=Source ? UMaterialInstanceDynamic::Create(Source,this) : nullptr;
                SpanMats.Add(Span);
                if(Span)
                {
                    Span->SetVectorParameterValue(TEXT("Options"),FLinearColor(bIvory?1:0,1,0));
                    Span->SetTextureParameterValue(TEXT("TraceMap"),Texture);
                    Span->SetTextureParameterValue(TEXT("SoakMap"),SoakMaps[I/2]);
                }
                if(Instance) Instance->SetTextureParameterValue(TEXT("SoakMap"),SoakMaps[I/2]);
            }
            if(Instance)
            {
                if(Texture) Instance->SetTextureParameterValue(TEXT("TraceMap"),Texture);
                Instance->SetVectorParameterValue(TEXT("Options"),FLinearColor(bIvory?1:0,1,0));
            }
        }
    }
    FBatch Room;
    for(int J=0;J<=10;J++) for(int I=0;I<=20;I++)
    {
        double A=I*UE_DOUBLE_PI/10,B=J*UE_DOUBLE_PI/10;
        FVector N(FMath::Cos(A)*FMath::Sin(B),FMath::Sin(A)*FMath::Sin(B),FMath::Cos(B));
        Room.Vertex(N*750+FVector(0,0,48),-N,FColor::White);
    }
    Room.Grid(0,20,10);
    int Base=Room.P.Num();
    for(int J=0;J<5;J++) for(int I=0;I<=96;I++)
    {
        double A=I*UE_DOUBLE_PI/48;
        const double Radius[]={.01,27,27.35,27.35,27.05};
        const double Z[]={.12,.12,-.13,-1.8,-2.05};
        FVector Radial(FMath::Cos(A),FMath::Sin(A),0);
        const FVector Position=Radial*Radius[J]+FVector(-3,0,Z[J]);
        Room.Vertex(Position,J<=1?FVector::UpVector:Radial,FColor::Black,FVector2D(Position.X,Position.Y));
    }
    Room.Grid(Base,96,4);
    Room.Upload(Surface,4);
    Surface->SetMaterial(4,LoadObject<UMaterialInterface>(nullptr,TEXT("/Game/Materials/Nylon/M_Studio.M_Studio")));
    auto* Caps=LoadObject<UMaterialInterface>(nullptr,TEXT("/Game/Materials/Nylon/M_Liquid.M_Liquid"));
    if(Caps && GetWorld()->IsGameWorld()) Caps->EnsureIsComplete();
    Liquid->SetMaterial(0,Caps);
}
void AStockingStage::Shell(int32 Leg,bool Inner,bool Create)
{
    using namespace Knit;
    const auto& F=Sim.Cloth[Leg];
    FBatch B;
    constexpr int Count=(Around+1)*(Down+1);
    B.P.Reserve(Count); B.N.Reserve(Count); B.UV.Reserve(Count); B.Color.Reserve(Count);
    if(Create) B.Tri.Reserve(6*Around*Down);
    if(!Inner) B.Gauge.Reserve(Count);
    for(int Y=0;Y<=Down;Y++) for(int X=0;X<=Around;X++)
    {
        int I=FFabric::Index(X,Y);
        FVector2D UV(double(X)/Around,double(Y)/Down);
        const FVector P=Inner?F.Backing[I]:F.Nodes[I];
        const uint8 Lift=uint8(FMath::Clamp((P-F.Rest[I]).Size()*27.,0.,255.));
        const uint8 RelativeArea=uint8(FMath::Clamp(FMath::RoundToInt(F.RelativeArea[I]*48.f),0,255));
        if(!Inner) B.Gauge.Emplace(1.+F.Extension[I].X,1.+F.Extension[I].Y);
        const uint8 Fit=uint8(FMath::Clamp(FMath::RoundToInt(127.5+(Leg==0?-1.:1.)*F.Perimeter[Y]*(127.5/80.)),0,255));
        B.Vertex(P,Inner?F.RestNormal[I]:F.Normal[I],FColor(Lift,RelativeArea,Fit),UV);
    }
    if(Create) B.Grid(0,Around,Down);
    B.Upload(Surface,Leg*2+int(Inner),Create);
}
void AStockingStage::Upload()
{
    using namespace Knit;
    for(int L=0;L<2;L++)
    {
        auto& F=Sim.Cloth[L];
        if(F.Dirty)
        {
            Shell(L,false,false);
            F.Dirty=false;
        }
        // A physical backing behind a single optical layer at every lift.
        // The masked material remains a fallback for editor construction.
        const bool HasLayer=SpanMats.IsValidIndex(L) && SpanMats[L];
        const bool NeedsBacking=HasLayer || F.Size>0 || F.Recover>0;
        if(Surface->IsMeshSectionVisible(2*L+1)!=NeedsBacking) Surface->SetMeshSectionVisible(2*L+1,NeedsBacking);
        if(SurfaceMats.IsValidIndex(2*L) && SurfaceMats[2*L])
        {
            auto* Current=SurfaceMats[2*L].Get();
            if(HasLayer) Current=SpanMats[L].Get();
            if(Surface->GetMaterial(2*L)!=Current) Surface->SetMaterial(2*L,Current);
            const FLinearColor Opening(F.Opening.X,F.Opening.Y,F.Size);
            Current->SetVectorParameterValue(TEXT("Opening"),Opening);
            if(SurfaceMats[2*L+1]) SurfaceMats[2*L+1]->SetVectorParameterValue(TEXT("Opening"),Opening);
        }
    }
    for(int I=0;I<Masks.Num();++I)
    {
        auto& Paint=Sim.Paint[I];
        // A backing texture is needed only when liquid actually reaches a tear.
        if(!Masks[I] && !Paint.Changed.IsEmpty() && SurfaceMats[I])
        {
            Masks[I]=NewMask(Paint);
            SurfaceMats[I]->SetTextureParameterValue(TEXT("TraceMap"),Masks[I]);
        }
        UploadMask(Masks[I],Paint);
        if(I%2==0) UploadMask(SoakMaps[I/2],Paint.Soak);
    }
    DrawDrops();
}

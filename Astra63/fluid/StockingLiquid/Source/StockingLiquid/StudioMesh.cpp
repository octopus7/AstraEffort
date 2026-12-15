#include "StockingStage.h"
#include "ProceduralMeshComponent.h"
#include "Camera/CameraComponent.h"
#include "UObject/ObjectSaveContext.h"
#include "Engine/Texture2D.h"
#include "Materials/MaterialInstanceDynamic.h"

namespace
{
struct FBatch
{
    TArray<FVector> P,N;
    TArray<FVector2D> UV;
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
        if(Create)
            Mesh->CreateMeshSection(Index,P,Tri,N,UV,Color,TArray<FProcMeshTangent>(),false);
        else
            Mesh->UpdateMeshSection(Index,P,N,UV,Color,TArray<FProcMeshTangent>());
    }
    void Bead(FVector Center,FVector Axis,FVector Up,double Width,double Length,double Height,FColor C,double Taper)
    {
        FVector Across=(Axis^Up).GetSafeNormal();
        if(Across.IsNearlyZero()) return;
        Up=Across^Axis;
        int Start=P.Num();
        constexpr int M=16,K=12;
        for(int J=0;J<=K;J++)
        {
            double A=J*UE_DOUBLE_PI/K;
            double Z=FMath::Cos(A), S=FMath::Sin(A);
            double Lobe=1+Z*Taper;
            for(int I=0;I<=M;I++)
            {
                double Phi=I*2*UE_DOUBLE_PI/M;
                double X=S*FMath::Cos(Phi),Y=S*FMath::Sin(Phi);
                FVector Normal=(X/Width*Across+Y/Height*Up+(Z-Taper*S*S/Lobe)/Length*Axis).GetSafeNormal();
                Vertex(Center+X*Width*Lobe*Across+Y*Height*Lobe*Up+Z*Length*Axis,Normal,C);
            }
        }
        Grid(Start,M,K);
    }
    void Thread(FVector Head,FVector Tail,double Thickness,FColor C)
    {
        FVector E=(Tail-Head).GetSafeNormal(),Side,Up;
        if(E.IsNearlyZero()) return;
        E.FindBestAxisVectors(Side,Up);
        int Start=P.Num();
        for(int J=0;J<=12;J++)
        {
            double V=J/12.;
            FVector Mid=FMath::Lerp(Head,Tail,V)+FVector(0,0,-3*V*(1-V));
            for(int I=0;I<=6;I++)
            {
                double A=I*2*UE_DOUBLE_PI/6;
                FVector N0=Side*FMath::Cos(A)+Up*FMath::Sin(A);
                Vertex(Mid+Thickness*(1+2*FMath::Pow(FMath::Abs(2*V-1),6))*N0,N0,C);
            }
        }
        Grid(Start,6,12);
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
    SurfaceMats.Reset();Masks.Reset();
    for(int I=0;I<4;I++)
    {
        Shell(I/2,I%2==1,true);
        auto* Mat=LoadObject<UMaterialInterface>(nullptr,I%2?TEXT("/Game/Materials/M_Form.M_Form"):TEXT("/Game/Materials/M_Knit.M_Knit"));
        Surface->SetMaterial(I,Mat);
        if(I%2) Surface->SetMeshSectionVisible(I,false);
        if(GetWorld()->IsGameWorld())
        {
            UTexture2D* Texture=UTexture2D::CreateTransient(W,H,PF_B8G8R8A8);
            Texture->SRGB=false;
            Texture->AddressX=TA_Wrap;
            Texture->AddressY=TA_Clamp;
            Texture->NeverStream=true;
            Texture->Filter=TF_Bilinear;
            Texture->UpdateResource();
            Masks.Add(Texture);
            auto* Instance=Surface->CreateDynamicMaterialInstance(I,Mat);
            SurfaceMats.Add(Instance);
            if(Instance)
            {
                Instance->SetTextureParameterValue(TEXT("TraceMap"),Texture);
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
        Room.Vertex(Radial*Radius[J]+FVector(-3,0,Z[J]),J<=1?FVector::UpVector:Radial,FColor::Black);
    }
    Room.Grid(Base,96,4);
    Room.Upload(Surface,4);
    Surface->SetMaterial(4,LoadObject<UMaterialInterface>(nullptr,TEXT("/Game/Materials/M_Studio.M_Studio")));
    Liquid->SetMaterial(0,LoadObject<UMaterialInterface>(nullptr,TEXT("/Game/Materials/M_Liquid.M_Liquid")));
}
void AStockingStage::Shell(int32 Leg,bool Inner,bool Create)
{
    using namespace Knit;
    const auto& F=Sim.Cloth[Leg];
    FBatch B;
    for(int Y=0;Y<=Down;Y++) for(int X=0;X<=Around;X++)
    {
        int I=FFabric::Index(X,Y);
        FVector2D UV(double(X)/Around,double(Y)/Down);
        FVector P=Inner?F.Rest[I]-F.Normal[I]*.14:F.Nodes[I];
        uint8 Stretch=uint8(FMath::Clamp((P-F.Rest[I]).Size()*27.,0.,255.));
        B.Vertex(P,F.Normal[I],FColor(Stretch,0,0),UV);
    }
    if(Create) B.Grid(0,Around,Down);
    B.Upload(Surface,Leg*2+int(Inner),Create);
}
void AStockingStage::DrawDrops()
{
    using namespace Knit;
    FBatch B;
    for(auto& D:Sim.Drops)
    {
        // A droplet on the backing is visible only through the opening in the knit.
        if(D.Inner && !D.Air && !Sim.Cloth[D.Leg].InOpening(D.UV)) continue;
        FVector Axis=D.Velocity.GetSafeNormal();
        if(Axis.IsNearlyZero()) Axis=FVector::DownVector;
        FVector N=D.Air?-Lens->GetForwardVector():D.Outward;
        Axis=FVector::VectorPlaneProject(Axis,N).GetSafeNormal();
        if(Axis.IsNearlyZero()) Axis=(N^FVector::RightVector).GetSafeNormal();
        const FColor C=D.Type==ELiquid::Water?FColor::Red:(D.Type==ELiquid::Ink?FColor::Green:FColor::Blue);
        double Speed=FMath::Min(1.,D.Velocity.Size()/23.);
        double Stretch=D.Air?1.27:(1+Speed*(D.Type==ELiquid::Gel?1.1:.39));
        B.Bead(D.P,Axis,N,D.Radius*.86,D.Radius*Stretch,D.Radius*(D.Air?.82:.69),C,Speed*(D.Type==ELiquid::Gel?.46:.24));
        if(D.Thread)
        {
            auto Contact=Sim.Cloth[D.Leg].Sample(D.UV);
            B.Thread(Contact.P,D.P,FMath::Max(.038,.118*(1-D.AirTime/.21)),FColor::White);
        }
    }
    if(Sim.Grip.Valid())
    {
        auto Base=Sim.Cloth[Sim.Grip.Leg].Sample(Sim.Grip.UV);
        FVector Center=Base.P-Lens->GetForwardVector()*.65;
        FVector Right=Lens->GetRightVector(),Up=Lens->GetUpVector();
        for(int I=0;I<24;I++)
        {
            double A=UE_DOUBLE_PI*I/12;
            FVector O=Right*FMath::Cos(A)+Up*FMath::Sin(A);
            B.Bead(Center+O*.86,(O^Lens->GetForwardVector()).GetSafeNormal(),-Lens->GetForwardVector(),.085,.175,.06,FColor::Yellow,0);
        }
    }
    B.Upload(Liquid,0);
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
        if(Surface->IsMeshSectionVisible(2*L+1)!=(F.Size>0)) Surface->SetMeshSectionVisible(2*L+1,F.Size>0);
        if(SurfaceMats.IsValidIndex(2*L) && SurfaceMats[2*L])
            SurfaceMats[2*L]->SetVectorParameterValue(TEXT("Opening"),FLinearColor(F.Opening.X,F.Opening.Y,F.Size));
    }
    for(int I=0;I<Masks.Num();++I)
    {
        auto& Paint=Sim.Paint[I];
        if(!Paint.Dirty) continue;
        auto* Region=new FUpdateTextureRegion2D(0,0,0,0,W,H);
        uint8* Pixels=static_cast<uint8*>(FMemory::Malloc(W*H*4));
        FMemory::Memcpy(Pixels,Paint.Pixels.GetData(),W*H*4);
        Masks[I]->UpdateTextureRegions(0,1,Region,W*4,4,Pixels,[](uint8* Bytes,const FUpdateTextureRegion2D* Area)
        { FMemory::Free(Bytes);delete Area; });
        Paint.Dirty=false;
    }
    DrawDrops();
}

#pragma once
#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "GameFramework/GameModeBase.h"
#include "SurfaceModel.h"
#include "StockingStage.generated.h"

class UCameraComponent;
class UProceduralMeshComponent;
class UMaterialInstanceDynamic;
class UUserWidget;

UCLASS()
class STOCKINGLIQUID_API AStockingMode : public AGameModeBase
{
    GENERATED_BODY()
public:
    AStockingMode();
    virtual void StartPlay() override;
};

UCLASS()
class STOCKINGLIQUID_API AStockingStage : public AActor
{
    GENERATED_BODY()
public:
    AStockingStage();
    virtual void OnConstruction(const FTransform& Transform) override;
    virtual void BeginPlay() override;
    virtual void PostRegisterAllComponents() override;
    void ClearDerivedGeometry();
#if WITH_EDITOR
    virtual void PreSaveFromRoot(FObjectPreSaveRootContext Context) override;
    virtual void PostSaveFromRoot(FObjectPostSaveRootContext Context) override;
#endif
    virtual void Tick(float DeltaSeconds) override;

    UPROPERTY(EditAnywhere,Category="Study") bool bIvory=false;
    UPROPERTY(EditAnywhere,Category="Study") bool bStartDripping=false;
    UPROPERTY(EditAnywhere,Category="Study",meta=(ClampMin="0.2",ClampMax="1.5")) float DropScale=1.0f;
private:
    UPROPERTY(VisibleAnywhere) TObjectPtr<UProceduralMeshComponent> Surface;
    UPROPERTY(VisibleAnywhere) TObjectPtr<UProceduralMeshComponent> Liquid;
    UPROPERTY(VisibleAnywhere) TObjectPtr<UCameraComponent> Lens;
    UPROPERTY(Transient) TObjectPtr<APlayerController> Player;
    UPROPERTY(Transient) TObjectPtr<UUserWidget> Controls;
    UPROPERTY(Transient) TArray<TObjectPtr<UMaterialInstanceDynamic>> SurfaceMats;
    UPROPERTY(Transient) TArray<TObjectPtr<UTexture2D>> Masks;
    Knit::FStudy Sim;
    Knit::FHit Press;
    FVector2D Anchor=FVector2D::ZeroVector,LastMouse=FVector2D::ZeroVector;
    FVector Focus=FVector(-1,0,59);
    double TimeBank=0,Azimuth=0,Pitch=0,Range=159,Boom=159,Depth=0,LastUI=-1,Elapsed=0;
    bool bHolding=false,bPinned=false,bSlow=false,bLower=false,bTracking=false,bOrbit=false,bCheck=false;
    int32 CheckFrame=0,CheckFailures=0;
    FVector2D TestCursor=FVector2D::ZeroVector;
    void VerifyInteraction();
    void Expect(bool Result,const TCHAR* What);
    void SetupView();
    void Shell(int32 Leg,bool Inner,bool Create);
    void DrawDrops();
    void Upload();
    void BuildPanel();
    void UpdatePanel();
    void ReadInput();
    void UpdateCamera(float Dt);
    void CheckRun();
    void Release();
    void ConnectButton(FName Name,FName Callback);
    UFUNCTION() void Water();
    UFUNCTION() void Dye();
    UFUNCTION() void Gel();
    UFUNCTION() void Dark();
    UFUNCTION() void Pale();
    UFUNCTION() void Rain();
    UFUNCTION() void Slow();
    UFUNCTION() void Clear();
    UFUNCTION() void View();
    UFUNCTION() void Follow();
};

#include "StockingStage.h"
#include "Blueprint/UserWidget.h"
#include "Components/Button.h"
#include "GameFramework/PlayerController.h"
#include "InputKeyEventArgs.h"

void AStockingStage::Expect(bool Result,const TCHAR* What)
{
    if(Result)
    {
        UE_LOG(LogTemp,Display,TEXT("Studio check PASS %s"),What);
    }
    else
    {
        UE_LOG(LogTemp,Error,TEXT("Studio check FAIL %s"),What);
        ++CheckFailures;
    }
}

// Inject UE key events only in an explicit -StudioCheck run. The OS cursor is never moved.
void AStockingStage::VerifyInteraction()
{
    using namespace Knit;
    auto Key=[&](const FKey& Button,bool DownNow)
    {
        Player->InputKey(FInputKeyEventArgs::CreateSimulated(Button,DownNow?IE_Pressed:IE_Released,DownNow?1.f:0.f));
    };
    auto Click=[&](FName Name)
    {
        auto* B=Controls ? Cast<UButton>(Controls->GetWidgetFromName(Name)) : nullptr;
        if(B) B->OnClicked.Broadcast();
    };
    switch(CheckFrame)
    {
    case 3:
    {
        Click(TEXT("Clear"));Click(TEXT("Gel"));
        Expect(!Sim.Drops.Num() && Sim.Kind==ELiquid::Gel,TEXT("Widget Blueprint button bindings"));
        FVector Target=GetActorTransform().TransformPosition(Sim.Cloth[1].Sample({.58,.31}).P);
        Expect(Player->ProjectWorldLocationToScreen(Target,TestCursor),TEXT("Project test coordinate"));
        break;
    }
    case 7: Key(EKeys::LeftMouseButton,true);break;
    case 11: Key(EKeys::LeftMouseButton,false);break;
    case 16:
        Expect(Sim.Drops.Num()==1 && Sim.Drops[0].Leg==1 && FMath::Abs(Sim.Drops[0].UV.X-.58)<.006,TEXT("Click places one drop on selected triangle"));
        Key(EKeys::LeftMouseButton,true);
        break;
    case 29:
        Expect(Sim.Grip.Leg==1 && Sim.Offset.Size()>4,TEXT("Drag enters pull without another drop"));
        Key(EKeys::One,true);break;
    case 31:Key(EKeys::One,false);break;
    case 33:Key(EKeys::LeftMouseButton,false);break;
    case 38:
        Expect(bPinned && Sim.Grip.Valid() && Sim.Drops.Num()==1,TEXT("Pinned grip survives mouse release"));
        Key(EKeys::L,true);break;
    case 40:Key(EKeys::L,false);break;
    case 44:
        Expect(Sim.Drops.Num()>=2,TEXT("Add while pinned"));
        Key(EKeys::One,true);break;
    case 46:Key(EKeys::One,false);break;
    case 51:
        Expect(!bPinned && !Sim.Grip.Valid() && Sim.DetachCount>0,TEXT("Unpin releases stretched liquid"));
        Key(EKeys::Three,true);break;
    case 53:Key(EKeys::Three,false);break;
    case 56:
        Expect(bTracking && Sim.Selected>0,TEXT("Follow command"));
        Key(EKeys::Three,true);break;
    case 58:Key(EKeys::Three,false);break;
    case 60:
        Expect(!bTracking,TEXT("Return camera"));
        Key(EKeys::R,true);break;
    case 62:Key(EKeys::R,false);break;
    case 66:
        Expect(!Sim.Drops.Num(),TEXT("Reset command"));
        Sim.Add({0,{.55,.26}},ELiquid::Water,.4);
        Sim.Selected=Sim.Add({0,{.55,.26}},ELiquid::Water,.4);
        Sim.Merge();
        Expect(Sim.Drops.Num()==1 && Sim.Find(Sim.Selected) && FMath::IsNearlyEqual(FMath::Pow(Sim.Drops[0].Radius,3.),.128,1.e-6),TEXT("Merge retains volume and selection"));
        break;
    case 72:
    {
        const auto& Color=Sim.Paint[0].Pixels;
        FPaint Mask;
        Mask.Clear();
        Mask.Stroke({.999,.25},{.001,.25},ELiquid::Water,.57);
        Expect(Mask.Pixels[(H/4)*W].R>0 && Mask.Pixels[(H/4)*W+W-1].R>0 && !Mask.Pixels[(H/4)*W+W/2].R,TEXT("Seam painting wraps at UV boundary"));
        Expect(Color.Num()==W*H,TEXT("Surface trace map size"));
        break;
    }
    case 76:
        Expect(Sim.Cloth[1].Recover<=0 && Sim.Cloth[1].Nodes[FFabric::Index(28,27)].Equals(Sim.Cloth[1].Rest[FFabric::Index(28,27)]),TEXT("Knit recovers"));
        break;
    default: break;
    }
    if(CheckFrame>=20 && CheckFrame<27)
    {
        int Width,Height;
        Player->GetViewportSize(Width,Height);
        TestCursor.X+=Height*.023;
    }
    ReadInput();
}

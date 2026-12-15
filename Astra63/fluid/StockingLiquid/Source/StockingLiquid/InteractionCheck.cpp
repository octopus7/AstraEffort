#include "StockingStage.h"
#include "Blueprint/UserWidget.h"
#include "Camera/CameraComponent.h"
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
    auto ParcelCount=[&]()
    {
        int Count=0;
        for(const auto& Body:Sim.Drops) Count+=Body.Fluid.Num();
        return Count;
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
        CheckParcelCount=ParcelCount();
        Expect(Sim.Drops.Num()==1 && Sim.Drops[0].Leg==1 && FMath::Abs(Sim.Drops[0].UV.X-.58)<.006,TEXT("Click places one drop on selected triangle"));
        Key(EKeys::LeftMouseButton,true);
        break;
    case 29:
        Expect(Sim.Grip.Leg==1 && Sim.Offset.Size()>4,TEXT("Drag enters pull without another drop"));
        Key(EKeys::One,true);break;
    case 31:Key(EKeys::One,false);break;
    case 33:Key(EKeys::LeftMouseButton,false);break;
    case 38:
        // Dragging can detach satellites. The parcel count detects a
        // spurious click even when it coalesces with the first drop.
        Expect(bPinned && Sim.Grip.Valid() && CheckParcelCount>0 && ParcelCount()==CheckParcelCount,TEXT("Pinned grip survives mouse release"));
        Key(EKeys::L,true);break;
    case 40:Key(EKeys::L,false);break;
    case 44:
        Expect(ParcelCount()>CheckParcelCount,TEXT("Add while pinned"));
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
    case 77:
    {
        const FVector Detail=GetActorTransform().TransformPosition(Sim.Cloth[1].Sample({.54,.38}).P);
        Player->ProjectWorldLocationToScreen(Detail,TestCursor);
        Key(EKeys::M,true);break;
    }
    case 78:Key(EKeys::M,false);break;
    case 80:
        Expect(DetailAnchor.Leg==1 && FMath::Abs(DetailAnchor.UV.Y-.38)<.012,TEXT("Macro locks to the material point under the cursor"));
        Key(EKeys::H,true);break;
    case 81:Key(EKeys::H,false);break;
    case 82:
        Expect(bClean && Controls && Controls->GetVisibility()==ESlateVisibility::Collapsed,TEXT("Hide overlay for macro inspection"));
        Key(EKeys::M,true);Key(EKeys::H,true);break;
    case 84:Key(EKeys::M,false);Key(EKeys::H,false);break;
    case 86:
        Expect(!DetailAnchor.Valid() && !bClean && Controls && Controls->IsVisible(),TEXT("Return to default controls and lens"));break;
    case 700:
    {
        const FVector Probe=GetActorTransform().TransformPosition(Sim.Cloth[1].Sample({.584,.389}).P);
        Player->ProjectWorldLocationToScreen(Probe,TestCursor);
        Key(EKeys::M,true);break;
    }
    case 701:Key(EKeys::M,false);break;
    case 742:
    {
        const FVector PullPoint=GetActorTransform().TransformPosition(Sim.Cloth[1].Sample({.590,.368}).P);
        Player->ProjectWorldLocationToScreen(PullPoint,TestCursor);
        Key(EKeys::LeftMouseButton,true);break;
    }
    case 754:case 757:case 760:case 763:
        Key(EKeys::MouseScrollUp,true);break;
    case 755:case 758:case 761:case 764:
        Key(EKeys::MouseScrollUp,false);break;
    case 768:Key(EKeys::One,true);break;
    case 769:Key(EKeys::One,false);break;
    case 771:Key(EKeys::LeftMouseButton,false);break;
    case 810:
    {
        const auto Span=Sim.Cloth[1].LocalExtension(DetailAnchor.UV);
        const auto Probe=Sim.Cloth[1].Sample(DetailAnchor.UV);
        Expect(DetailAnchor.Leg==1 && bPinned && Sim.Grip.Leg==1 && Span.Y>.04,
            TEXT("Macro drag with wheel depth opens courses at a neighbouring stitch"));
        Expect((Lens->GetForwardVector()|(-Probe.N))>.98 && FVector::Distance(Focus,Probe.P)<.12,
            TEXT("Pinned macro lens follows the marked surface and normal"));
        break;
    }
    case 816: Key(EKeys::One,true);break;
    case 817: Key(EKeys::One,false);break;
    case 867:
        Expect(Sim.Cloth[1].LocalExtension(DetailAnchor.UV).IsNearlyZero() && !bPinned,
            TEXT("Unpin restores displayed gauge"));
        Key(EKeys::G,true);break;
    case 961:
    {
        const auto Gauge=Sim.Cloth[1].LocalExtension(DetailAnchor.UV);
        const auto Centre=Sim.Cloth[1].Sample(DetailAnchor.UV);
        UE_LOG(LogTemp,Display,TEXT("KnitReview G held width=%.3f height=%.3f"),1.+Gauge.X,1.+Gauge.Y);
        Expect(bGaugePull && Gauge.Y>.30 && Sim.Cloth[1].Size==0.,
            TEXT("Hold G stretches the focused rows without tearing"));
        Expect(FVector::Distance(Focus,Centre.P)<.001 &&
            FMath::Abs(FVector::Distance(Lens->GetRelativeLocation(),Centre.P)-DetailRange)<.001,
            TEXT("Gauge pull preserves magnification"));
        break;
    }
    case 972:Key(EKeys::G,false);break;
    case 1016:
        Expect(!Sim.Grip.Valid() && !bGaugePull && !bFollowGauge &&
            Sim.Cloth[1].LocalExtension(DetailAnchor.UV).IsNearlyZero(),
            TEXT("Letting go of G releases the fabric and returns the lens"));
        Key(EKeys::M,true);break;
    case 1017:Key(EKeys::M,false);break;
    case 1021:
        Sim.Clear();
        Key(EKeys::B,true);break;
    case 1022:Key(EKeys::B,false);break;
    case 1025:
        Expect(DetailAnchor.Valid() && bSlow && Sim.Drops.Num()==2 && ParcelCount()>300,
            TEXT("Pair shortcut opens two particle drops in slow macro view"));
        break;
    default: break;
    }
    if(CheckFrame>=20 && CheckFrame<27)
    {
        int Width,Height;
        Player->GetViewportSize(Width,Height);
        TestCursor.X+=Height*.023;
    }
    if(CheckFrame>=744 && CheckFrame<753)
    {
        int Width,Height;
        Player->GetViewportSize(Width,Height);
        TestCursor.X+=Height*.021;
    }
    ReadInput();
}

#include "BuildStudioCommandlet.h"
#include "StitchAtlas.h"
#include "Materials/MaterialExpressionTextureObjectParameter.h"
#include "Materials/MaterialExpressionSceneColor.h"
#include "AssetRegistry/AssetRegistryModule.h"
#include "FileHelpers.h"
#include "Engine/World.h"
#include "EngineUtils.h"
#include "StockingStage.h"
#include "Materials/Material.h"
#include "Materials/MaterialExpressionCustom.h"
#include "Materials/MaterialExpressionTextureCoordinate.h"
#include "Materials/MaterialExpressionTextureSampleParameter2D.h"
#include "Materials/MaterialExpressionVectorParameter.h"
#include "Materials/MaterialExpressionVertexColor.h"
#include "Materials/MaterialExpressionComponentMask.h"
#include "Materials/MaterialExpressionCameraVectorWS.h"
#include "Materials/MaterialExpressionPixelNormalWS.h"
#include "MaterialEditingLibrary.h"
#include "Engine/Texture2D.h"
#include "Engine/Font.h"
#include "UObject/SavePackage.h"
#include "Kismet2/KismetEditorUtilities.h"
#include "Kismet2/BlueprintEditorUtils.h"
#include "Blueprint/UserWidget.h"
#include "Blueprint/WidgetTree.h"
#include "Blueprint/WidgetBlueprintGeneratedClass.h"
#include "WidgetBlueprint.h"
#include "Components/CanvasPanel.h"
#include "Components/CanvasPanelSlot.h"
#include "Components/Button.h"
#include "Components/TextBlock.h"
#include "Components/Border.h"
#include "Brushes/SlateRoundedBoxBrush.h"

namespace StudioAssets
{
bool StoreAsset(UObject* Asset)
{
    UPackage* Pkg=Asset->GetOutermost();
    Pkg->MarkPackageDirty();
    const FString File=FPackageName::LongPackageNameToFilename(Pkg->GetName(), FPackageName::GetAssetPackageExtension());
    FSavePackageArgs Save;
    Save.TopLevelFlags=RF_Public|RF_Standalone;
    return UPackage::SavePackage(Pkg,Asset,*File,Save);
}

bool Surface(const FString& Name, EBlendMode Mode)
{
    const bool Spanned=Name==TEXT("Spanned");
    const FString Program=Spanned?TEXT("Knit"):Name;
    FString Path=TEXT("/Game/Materials/Nylon/M_")+Name;
    FString Code;
    if(!FFileHelper::LoadFileToString(Code,*(FPaths::ProjectDir()/TEXT("Tools")/(Program+TEXT(".hlsl"))))) return false;
    if(Program==TEXT("Knit") || Program==TEXT("Form"))
    {
        FString Ladder;
        if(!FFileHelper::LoadFileToString(Ladder,*(FPaths::ProjectDir()/TEXT("Tools/Ladder.hlsl")))) return false;
        Code=Ladder+TEXT("\n")+Code;
    }
    if(Program==TEXT("Knit") || Program==TEXT("Liquid"))
    {
        FString Optics;
        if(!FFileHelper::LoadFileToString(Optics,*(FPaths::ProjectDir()/TEXT("Tools/NylonOptics.hlsl")))) return false;
        Code=Optics+TEXT("\n")+Code;
    }
    UMaterial* Mat=nullptr;
    if(FPackageName::DoesPackageExist(Path)) Mat=LoadObject<UMaterial>(nullptr,*Path);
    if(!Mat)
    {
        Mat=NewObject<UMaterial>(CreatePackage(*Path),*FPackageName::GetShortName(Path),RF_Public|RF_Standalone);
        FAssetRegistryModule::AssetCreated(Mat);
    }
    Mat->PreEditChange(nullptr);
    using Edit=UMaterialEditingLibrary;
    Edit::DeleteAllMaterialExpressions(Mat);
    Mat->SetShadingModel(MSM_Unlit);
    Mat->BlendMode=Mode;
    Mat->TwoSided=!Spanned;
    UMaterialExpressionCustom* Node=CastChecked<UMaterialExpressionCustom>(Edit::CreateMaterialExpression(Mat,UMaterialExpressionCustom::StaticClass(),-570,-120));
    Node->Inputs.Reset();
    Node->Description=Name+TEXT(" / studio shading");
    Node->Code=Code;
    if(Program==TEXT("Knit"))
        Node->Code=FString(Spanned?TEXT("#define KNIT_SCATTER 1\nconst bool FreeSpan=true;\n"):
            TEXT("#define KNIT_SCATTER 0\nconst bool FreeSpan=false;\n"))+Code;
    Node->OutputType=CMOT_Float4;
    auto Add=[&](FName Input,UClass* Class)
    {
        auto* Source=Edit::CreateMaterialExpression(Mat,Class,-1080,-460+Node->Inputs.Num()*190);
        FCustomInput& Link=Node->Inputs.AddDefaulted_GetRef();
        Link.InputName=Input;
        Link.Input.Connect(0,Source);
        return Source;
    };
    Add(TEXT("Tex"),UMaterialExpressionTextureCoordinate::StaticClass());
    Add(TEXT("Nrm"),UMaterialExpressionPixelNormalWS::StaticClass());
    Add(TEXT("Eye"),UMaterialExpressionCameraVectorWS::StaticClass());
    auto* TintSource=Add(TEXT("Tint"),UMaterialExpressionVertexColor::StaticClass());
    if(Program==TEXT("Liquid"))
    {
        auto* Aux=CastChecked<UMaterialExpressionTextureCoordinate>(Add(TEXT("Shape"),UMaterialExpressionTextureCoordinate::StaticClass()));
        Aux->CoordinateIndex=1;
        auto* YarnHit=CastChecked<UMaterialExpressionTextureCoordinate>(Add(TEXT("YarnHit"),UMaterialExpressionTextureCoordinate::StaticClass()));
        YarnHit->CoordinateIndex=2;
        auto* YarnPatch=CastChecked<UMaterialExpressionTextureCoordinate>(Add(TEXT("YarnPatch"),UMaterialExpressionTextureCoordinate::StaticClass()));
        YarnPatch->CoordinateIndex=3;
        auto& Attenuation=Node->Inputs.AddDefaulted_GetRef();
        Attenuation.InputName=TEXT("YarnLight");
        Attenuation.Input.Connect(4,TintSource);
    }
    if(Spanned || Program==TEXT("Liquid"))
    {
        auto* Scene=CastChecked<UMaterialExpressionSceneColor>(Add(TEXT("Behind"),UMaterialExpressionSceneColor::StaticClass()));
        Scene->InputMode=EMaterialSceneAttributeInputMode::OffsetFraction;
        Scene->ConstInput=FVector2D::ZeroVector;
    }
    if(Program==TEXT("Knit") || Name==TEXT("Form"))
    {
        auto* S=CastChecked<UMaterialExpressionTextureSampleParameter2D>(Add(TEXT("TraceMap"),UMaterialExpressionTextureSampleParameter2D::StaticClass()));
        S->ParameterName=TEXT("TraceMap");
        S->Texture=LoadObject<UTexture2D>(nullptr,TEXT("/Engine/EngineResources/Black.Black"));
        S->SamplerType=SAMPLERTYPE_LinearColor;
        S->AutoSetSampleType();
        if(Program==TEXT("Knit"))
        {
            auto* Gauge=CastChecked<UMaterialExpressionTextureCoordinate>(Add(TEXT("Gauge"),UMaterialExpressionTextureCoordinate::StaticClass()));
            Gauge->CoordinateIndex=1;
            auto* W=CastChecked<UMaterialExpressionTextureSampleParameter2D>(Add(TEXT("SoakMap"),UMaterialExpressionTextureSampleParameter2D::StaticClass()));
            W->ParameterName=TEXT("SoakMap");
            W->Texture=S->Texture;
            W->AutoSetSampleType();
        }
        auto* P=CastChecked<UMaterialExpressionVectorParameter>(Add(TEXT("Opening"),UMaterialExpressionVectorParameter::StaticClass()));
        P->ParameterName=TEXT("Opening");
        P->DefaultValue=FLinearColor(0,0,0,0);
        auto* Q=CastChecked<UMaterialExpressionVectorParameter>(Add(TEXT("Options"),UMaterialExpressionVectorParameter::StaticClass()));
        Q->ParameterName=TEXT("Options");
        Q->DefaultValue=FLinearColor(0,0,0,0);
    }
    if(Program==TEXT("Knit") || Name==TEXT("Form") || Name==TEXT("Studio") || Program==TEXT("Liquid"))
    {
        auto TextureInput=[&](FName Key,bool Loops)
        {
            UTexture2D* Image=TextileMap(Loops,false);
            if(!Image) return false;
            auto* Obj=CastChecked<UMaterialExpressionTextureObjectParameter>(Add(Key,UMaterialExpressionTextureObjectParameter::StaticClass()));
            Obj->ParameterName=Key;
            Obj->Texture=Image;
            Obj->SamplerType=SAMPLERTYPE_LinearColor;
            return true;
        };
        if(!TextureInput(TEXT("Variation"),false)) return false;
        if((Program==TEXT("Knit") || Program==TEXT("Liquid")) && !TextureInput(TEXT("Stitches"),true)) return false;
    }
    Node->RebuildOutputs();
    auto Wire=[&](bool Alpha,EMaterialProperty Property)
    {
        auto* Mask=CastChecked<UMaterialExpressionComponentMask>(Edit::CreateMaterialExpression(Mat,UMaterialExpressionComponentMask::StaticClass(),-255,Alpha?200:-80));
        Mask->R=Mask->G=Mask->B=!Alpha;
        Mask->A=Alpha;
        Mask->Input.Connect(0,Node);
        return Edit::ConnectMaterialProperty(Mask,TEXT(""),Property);
    };
    if(!Wire(false,MP_EmissiveColor)) return false;
    if(Mode==BLEND_Masked && !Wire(true,MP_OpacityMask)) return false;
    if(Mode==BLEND_Translucent && !Wire(true,MP_Opacity)) return false;
    Mat->PostEditChange();
    for(const FString& E:Edit::RecompileMaterial(Mat)) UE_LOG(LogTemp,Warning,TEXT("%s"),*E);
    return StoreAsset(Mat);
}

// Authored for the GPT-6 model family. The host did not expose a reasoning-effort value.
// The editor saves a standard UUserWidget Blueprint. No runtime class builds a widget tree.
bool Controls()
{
    const FString Path=TEXT("/Game/UI/GPT6/WBP_SurfaceControls_GPT6");
    if(FPackageName::DoesPackageExist(Path)) return true;
    auto* BP=CastChecked<UWidgetBlueprint>(FKismetEditorUtilities::CreateBlueprint(UUserWidget::StaticClass(),CreatePackage(*Path),
        *FPackageName::GetShortName(Path),BPTYPE_Normal,UWidgetBlueprint::StaticClass(),UWidgetBlueprintGeneratedClass::StaticClass()));
    FAssetRegistryModule::AssetCreated(BP);
    UWidgetTree* Tree=BP->WidgetTree;
    UCanvasPanel* Root=Tree->ConstructWidget<UCanvasPanel>(UCanvasPanel::StaticClass(),TEXT("StudioCanvas"));
    Root->SetVisibility(ESlateVisibility::SelfHitTestInvisible);
    Tree->RootWidget=Root;
    auto Position=[&](UWidget* Widget,float X,float Y,float W,float H)
    {
        UCanvasPanelSlot* Slot=Root->AddChildToCanvas(Widget);
        Slot->SetAnchors(FAnchors(X<0?1.f:0.f,Y<0?1.f:0.f));
        Slot->SetPosition(FVector2D(X,Y));
        Slot->SetSize(FVector2D(W,H));
    };
    auto Color=[](const TCHAR* Hex){ return FLinearColor::FromSRGBColor(FColor::FromHex(Hex)); };
    auto* Font=LoadObject<UFont>(nullptr,TEXT("/Engine/EngineFonts/Roboto.Roboto"));
    auto Text=[&](FString Name,const TCHAR* Content,int32 Size,const TCHAR* Hex,bool Bold)
    {
        auto* T=Tree->ConstructWidget<UTextBlock>(UTextBlock::StaticClass(),*Name);
        T->SetText(FText::FromString(Content));
        T->SetFont(FSlateFontInfo(Font,Size,Bold?TEXT("Bold"):TEXT("Regular")));
        T->SetColorAndOpacity(FSlateColor(Color(Hex)));
        T->SetVisibility(ESlateVisibility::HitTestInvisible);
        return T;
    };
    auto Label=[&](const TCHAR* Name,const TCHAR* Content,int32 Size,const TCHAR* Hex,int32 X,int32 Y,int32 Width,bool Bold=false)
    {
        Position(Text(Name,Content,Size,Hex,Bold),X,Y,Width,Size*2.3f);
    };
    auto Panel=[&](const TCHAR* Name,int32 X,int32 Y,int32 W,int32 H,const TCHAR* Hex,float Radius)
    {
        auto* B=Tree->ConstructWidget<UBorder>(UBorder::StaticClass(),Name);
        B->SetBrush(FSlateRoundedBoxBrush(Color(Hex),Radius));
        B->SetVisibility(ESlateVisibility::HitTestInvisible);
        Position(B,X,Y,W,H);
    };
    auto Button=[&](FString Name,const TCHAR* Caption,int32 X,int32 Y,int32 W,int32 H,bool Compact=false)
    {
        auto* B=Tree->ConstructWidget<UButton>(UButton::StaticClass(),*Name);
        FButtonStyle Style;
        Style.SetNormal(FSlateRoundedBoxBrush(FLinearColor::White,7.f))
            .SetHovered(FSlateRoundedBoxBrush(FLinearColor::White,7.f,Color(TEXT("8BD9F6")),1.f))
            .SetPressed(FSlateRoundedBoxBrush(Color(TEXT("CADDEC")),7.f))
            .SetNormalPadding(FMargin(0)).SetPressedPadding(FMargin(0,1,0,0));
        B->SetStyle(Style);
        B->SetBackgroundColor(Color(TEXT("213443")));
        B->SetCursor(EMouseCursor::Hand);
        if(FBoolProperty* P=FindFProperty<FBoolProperty>(UButton::StaticClass(),TEXT("IsFocusable"))) P->SetPropertyValue_InContainer(B,false);
        auto* T=Text(Name+TEXT("Label"),Caption,Compact?10:11,TEXT("E6F1F7"),true);
        T->SetJustification(ETextJustify::Center);
        B->AddChild(T);
        Position(B,X,Y,W,H);
    };
    const TCHAR* Light=TEXT("F2F6FA"),*Blue=TEXT("81DEEE"),*Soft=TEXT("AEBDCC");
    Panel(TEXT("Accent"),36,38,23,3,Blue,1.f);
    Label(TEXT("Eyebrow"),TEXT("MATERIAL STUDY     /     01"),10,Blue,69,30,300,true);
    Label(TEXT("Title"),TEXT("Stocking Liquid"),24,Light,34,54,375,true);
    Label(TEXT("Status"),TEXT("Ready"),11,Soft,37,104,370);
    Panel(TEXT("Inspector"),-264,34,230,387,TEXT("0C1824EB"),16.f);
    Label(TEXT("LiquidHeading"),TEXT("LIQUID"),10,Soft,-244,51,160,true);
    Button(TEXT("Water"),TEXT("Water"),-244,79,190,35);
    Button(TEXT("Dye"),TEXT("Ruby ink"),-244,120,190,35);
    Button(TEXT("Gel"),TEXT("Pearl gel"),-244,161,190,35);
    Label(TEXT("FabricHeading"),TEXT("KNIT"),10,Soft,-244,214,115,true);
    Button(TEXT("Dark"),TEXT("Onyx"),-244,240,92,34);
    Button(TEXT("Pale"),TEXT("Ivory"),-146,240,92,34);
    Button(TEXT("Rain"),TEXT("Continuous drip"),-244,291,190,34);
    Button(TEXT("Slow"),TEXT("Slow motion"),-244,332,190,34);
    Button(TEXT("Clear"),TEXT("Clear liquid     R"),-244,373,190,32,true);
    Label(TEXT("MouseGuide"),TEXT("Click to drop     /     Drag to stretch"),13,Light,36,-104,445,true);
    Label(TEXT("CameraGuide"),TEXT("Right drag   Orbit       Wheel   Zoom / pull depth"),11,Soft,37,-72,485);
    Label(TEXT("KeyGuide"),TEXT("1   Pin / release      2   Repair      3   Follow      L   Drop / cycle"),11,Soft,37,-48,570);
    Button(TEXT("View"),TEXT("Lower view"),-264,-73,110,37,true);
    Button(TEXT("Follow"),TEXT("Follow"),-148,-73,114,37,true);
    for(UWidget* W:BP->GetAllSourceWidgets()) BP->WidgetVariableNameToGuidMap.FindOrAdd(W->GetFName())=FGuid::NewGuid();
    FBlueprintEditorUtils::MarkBlueprintAsStructurallyModified(BP);
    FKismetEditorUtilities::CompileBlueprint(BP);
    return BP->Status!=BS_Error && StoreAsset(BP);
}
}

UBuildStudioCommandlet::UBuildStudioCommandlet()
{
    IsEditor=true; IsClient=false; IsServer=false; LogToConsole=true;
}

int32 UBuildStudioCommandlet::Main(const FString& Params)
{
    using namespace StudioAssets;
    const bool Rebuild=FParse::Param(*Params,TEXT("RebuildTextiles"));
    if(!TextileMap(true,Rebuild) || !TextileMap(false,Rebuild)) return 7;
    if(!Surface(TEXT("Knit"),BLEND_Masked) || !Surface(TEXT("Spanned"),BLEND_Translucent) || !Surface(TEXT("Form"),BLEND_Opaque) ||
        !Surface(TEXT("Liquid"),BLEND_Translucent) || !Surface(TEXT("Studio"),BLEND_Opaque)) return 1;
    if(FParse::Param(*Params,TEXT("MaterialsOnly"))) return 0;
    if(!Controls()) return 2;
    if(FParse::Param(*Params,TEXT("CompactLevel")) && FPackageName::DoesPackageExist(TEXT("/Game/Studio")))
    {
        UWorld* World=UEditorLoadingAndSavingUtils::LoadMap(FPackageName::LongPackageNameToFilename(TEXT("/Game/Studio"),FPackageName::GetMapPackageExtension()));
        if(!World) return 5;
        for(TActorIterator<AStockingStage> It(World);It;++It) It->ClearDerivedGeometry();
        if(!UEditorLoadingAndSavingUtils::SaveMap(World,TEXT("/Game/Studio"))) return 6;
    }
    else if(!FPackageName::DoesPackageExist(TEXT("/Game/Studio")))
    {
        UClass* Stage=FindObject<UClass>(nullptr,TEXT("/Script/StockingLiquid.StockingStage"));
        if(!Stage) return 0;
        UWorld* World=UEditorLoadingAndSavingUtils::NewBlankMap(false);
        if(!World || !World->SpawnActor<AActor>(Stage,FVector::ZeroVector,FRotator::ZeroRotator)) return 3;
        if(!UEditorLoadingAndSavingUtils::SaveMap(World,TEXT("/Game/Studio"))) return 4;
    }
    return 0;
}

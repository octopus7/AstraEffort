#include "SalonAssets.h"
#include "AssetRegistry/AssetRegistryModule.h"
#include "AssetCompilingManager.h"
#include "UObject/SavePackage.h"
#include "ImageUtils.h"
#include "ImageCore.h"
#include "Materials/Material.h"
#include "Materials/MaterialInstanceConstant.h"
#include "Materials/MaterialExpressionTextureSampleParameter2D.h"
#include "Materials/MaterialExpressionVectorParameter.h"
#include "Materials/MaterialExpressionCustom.h"
#include "Materials/MaterialExpressionScalarParameter.h"
#include "Materials/MaterialExpressionVertexColor.h"
#include "Materials/MaterialExpressionCameraVectorWS.h"
#include "Materials/MaterialExpressionPixelNormalWS.h"
#include "Materials/MaterialExpressionWorldPosition.h"
#include "Materials/MaterialExpressionTextureCoordinate.h"
#include "MaterialEditingLibrary.h"

namespace SalonImport
{
void Save(UObject* Object)
{
    FAssetRegistryModule::AssetCreated(Object);
    UPackage* Package = Object->GetOutermost();
    Package->MarkPackageDirty();
    FString File = FPackageName::LongPackageNameToFilename(Package->GetName(), FPackageName::GetAssetPackageExtension());
    FSavePackageArgs Args;
    Args.TopLevelFlags = RF_Public | RF_Standalone;
    Args.SaveFlags = SAVE_NoError;
    if (!UPackage::SavePackage(Package, Object, *File, Args))
        UE_LOG(LogTemp, Fatal, TEXT("Save failed: %s"), *File);
}

UTexture2D* Texture(const FString& Id, bool UI)
{
    static TMap<FString,UTexture2D*> Cache;
    FString Key = (UI ? TEXT("UI_") : TEXT("T_")) + Id;
    if (UTexture2D* T = Cache.FindRef(Key)) return T;
    if(UI || Id==TEXT("White"))
    {
        const FString Existing=TEXT("/Game/Salon/")+FString(UI?TEXT("Interface/Art/"):TEXT("Paint/"))+Key+TEXT(".")+Key;
        if(auto* Old=LoadObject<UTexture2D>(nullptr,*Existing,nullptr,LOAD_NoWarn|LOAD_Quiet))
        {
            Cache.Add(Key,Old);
            return Old;
        }
    }
    const bool Decor=Id.StartsWith(TEXT("Studio_"));
    FString File = (Decor?FPaths::ProjectSavedDir()/TEXT("Decor/Import"):ImportDir()) / (UI ? TEXT("Art") : TEXT("")) / Id;
    FImage Image;
    if (Id == TEXT("White"))
    {
        Image.Init(4,4,ERawImageFormat::BGRA8,EGammaSpace::sRGB);
        FMemory::Memset(Image.RawData.GetData(),255,Image.RawData.Num());
    }
    else
    {
        File += FPaths::FileExists(File+TEXT(".png")) ? TEXT(".png") : TEXT(".jpg");
        if (!FImageUtils::LoadImage(*File,Image)) UE_LOG(LogTemp,Fatal,TEXT("Cannot load %s"), *File);
        Image.ChangeFormat(ERawImageFormat::BGRA8,EGammaSpace::sRGB);
    }
    UTexture2D* T = NewAsset<UTexture2D>(UI ? TEXT("Interface/Art") : TEXT("Paint"),Key);
    T->Source.Init(Image);
    T->SRGB = true;
    T->AddressX = T->AddressY = TA_Clamp;
    T->CompressionSettings = TC_EditorIcon; // Preserve delicate ink and alpha in the originals.
    T->LODGroup = UI ? TEXTUREGROUP_UI : (Decor?TEXTUREGROUP_World:TEXTUREGROUP_Character);
    T->MipGenSettings = UI ? TMGS_NoMipmaps : TMGS_SimpleAverage;
    T->NeverStream = UI;
    T->PostEditChange();
    Save(T);
    Cache.Add(Key,T);
    return T;
}

static UMaterial* Master(const FString& Kind)
{
    static TMap<FString,UMaterial*> Cache;
    if (UMaterial* M = Cache.FindRef(Kind)) return M;
    UMaterial* M = NewAsset<UMaterial>(TEXT("Materials"),TEXT("M_")+Kind);
    M->SetShadingModel(MSM_Unlit);
    M->BlendMode = Kind==TEXT("Smile") ? BLEND_Translucent : BLEND_Opaque;
    M->SetUsageByFlag(MATUSAGE_SkeletalMesh,Kind!=TEXT("Room"));
    M->SetUsageByFlag(MATUSAGE_MorphTargets,Kind!=TEXT("Room"));
    auto Node = [M]<class T>(int X, int Y)
    {
        return CastChecked<T>(UMaterialEditingLibrary::CreateMaterialExpression(M,T::StaticClass(),X,Y));
    };
    auto* UV = Node.operator()<UMaterialExpressionTextureCoordinate>(-1440,0);
    auto* Paint = Node.operator()<UMaterialExpressionTextureSampleParameter2D>(-830,0);
    Paint->ParameterName=TEXT("Paint");
    Paint->Texture=Texture(TEXT("White"));
    auto* Color = Node.operator()<UMaterialExpressionVertexColor>(-840,380);
    auto* Shader = Node.operator()<UMaterialExpressionCustom>(-400,40);
    Shader->Inputs.Reset();
    Shader->Description = Kind + TEXT(" / linear paint");
    Shader->OutputType = CMOT_Float3;
    auto Input = [](UMaterialExpressionCustom* C, const TCHAR* Name, UMaterialExpression* E, int Pin=0)
    {
        FCustomInput& I = C->Inputs.AddDefaulted_GetRef();
        I.InputName=Name;
        I.Input.Connect(Pin,E);
    };
    auto Param = [&](const TCHAR* Name, FLinearColor Initial, int X,int Y)
    {
        auto* P=Node.operator()<UMaterialExpressionVectorParameter>(X,Y);
        P->ParameterName=Name;
        P->DefaultValue=Initial;
        return P;
    };
    Input(Shader,TEXT("Pigment"),Paint);
    Input(Shader,TEXT("Tint"),Color);
    Shader->Code=TEXT("return Pigment * Tint;");
    if (Kind==TEXT("Room") || Kind==TEXT("Brow"))
    {
        Input(Shader,TEXT("LightTint"),Param(TEXT("LightTint"),FLinearColor::White,-840,580));
        Shader->Code=TEXT("return Pigment * Tint * LightTint;");
    }
    if (Kind==TEXT("Ribbon"))
    {
        Input(Shader,TEXT("Dye"),Param(TEXT("Dye"),FLinearColor::Black,-850,570));
        Shader->Code=TEXT("return Dye.x > 0 ? Tint.rrr + max(0.0, Tint.g - Tint.r) * Dye : Tint;");
    }
    UMaterialExpression* Coords=UV;
    if (Kind==TEXT("Iris"))
    {
        auto* Offset=Node.operator()<UMaterialExpressionCustom>(-1140,0);
        Offset->Inputs.Reset();
        Offset->OutputType=CMOT_Float2;
        Offset->Description=TEXT("Eyelid UV compensation");
        auto* LidUV=Node.operator()<UMaterialExpressionTextureCoordinate>(-1440,175);
        LidUV->CoordinateIndex=1;
        Input(Offset,TEXT("Pt"),UV);
        Input(Offset,TEXT("Delta"),LidUV);
        Input(Offset,TEXT("Lids"),Param(TEXT("Lids"),FLinearColor::Black,-1440,360));
        Input(Offset,TEXT("Gaze"),Param(TEXT("Gaze"),FLinearColor::Black,-1440,550));
        Offset->Code=TEXT("return Pt + Gaze.xy + float2(0,dot(Delta,Lids.xy));");
        Coords=Offset;
    }
    Paint->Coordinates.Connect(0,Coords);
    if (Kind==TEXT("Skin") || Kind==TEXT("Iris"))
    {
        Input(Shader,TEXT("Pt"),Coords);
        Input(Shader,TEXT("Style"),Param(TEXT("Style"),FLinearColor::Black,-830,580));
        FString Path = FPaths::ProjectDir()/TEXT("Tools/Eyes.hlsl");
        if (!FFileHelper::LoadFileToString(Shader->Code,*Path)) UE_LOG(LogTemp,Fatal,TEXT("Missing eye shader"));
        Shader->Code.ReplaceInline(TEXT("IS_IRIS"),Kind==TEXT("Iris")?TEXT("true"):TEXT("false"));
    }
    if (Kind==TEXT("Smile"))
    {
        auto* Alpha=Node.operator()<UMaterialExpressionCustom>(-410,410);
        Alpha->Inputs.Reset();
        Alpha->Description=TEXT("Ink coverage");
        Alpha->OutputType=CMOT_Float1;
        Input(Alpha,TEXT("Coverage"),Paint,4);
        Input(Alpha,TEXT("Ink"),Param(TEXT("Ink"),FLinearColor::White,-830,660));
        Alpha->Code=TEXT("return saturate(Coverage * Ink.r);");
        UMaterialEditingLibrary::ConnectMaterialProperty(Alpha,TEXT(""),MP_Opacity);
    }
    UMaterialExpression* Result=Shader;
    if(Kind!=TEXT("Room"))
    {
        auto* Bounce=Node.operator()<UMaterialExpressionCustom>(-116,-188);
        Bounce->Description=TEXT("Window and hearth bounce");
        Bounce->Inputs.Reset();
        Bounce->OutputType=CMOT_Float3;
        Input(Bounce,TEXT("Albedo"),Shader);
        Input(Bounce,TEXT("Studio"),Param(TEXT("StageLight"),FLinearColor(1,1,0),-890,-751));
        Input(Bounce,TEXT("DayMix"),Param(TEXT("DayMix"),FLinearColor(0,1,0),-890,-954));
        Input(Bounce,TEXT("Weather"),Param(TEXT("Weather"),FLinearColor::Black,-890,-1153));
        auto* Region=Node.operator()<UMaterialExpressionScalarParameter>(-557,-834);
        Region->ParameterName=TEXT("Part");
        Region->DefaultValue=Kind==TEXT("Skin")?1.f:Kind==TEXT("Iris")?2.f:Kind==TEXT("Brow")?3.f:
                             Kind==TEXT("Ribbon")?4.f:Kind==TEXT("Smile")?5.f:0.f;
        Input(Bounce,TEXT("Part"),Region);
        Input(Bounce,TEXT("SurfaceNormal"),Node.operator()<UMaterialExpressionPixelNormalWS>(-580,-288));
        Input(Bounce,TEXT("EyeDir"),Node.operator()<UMaterialExpressionCameraVectorWS>(-580,-455));
        Input(Bounce,TEXT("LocationCM"),Node.operator()<UMaterialExpressionWorldPosition>(-585,-594));
        if(!FFileHelper::LoadFileToString(Bounce->Code,*(FPaths::ProjectDir()/TEXT("Tools/Bounce.hlsl"))))
            UE_LOG(LogTemp,Fatal,TEXT("Missing Bounce.hlsl"));
        Result=Bounce;
    }
    UMaterialEditingLibrary::ConnectMaterialProperty(Result,TEXT(""),MP_EmissiveColor);
    M->PostEditChange();
    Save(M);
    Cache.Add(Kind,M);
    return M;
}

void RelightCharacter()
{
    for(auto* Kind:{TEXT("Skin"),TEXT("Paint"),TEXT("Brow"),TEXT("Iris"),TEXT("Ribbon"),TEXT("Smile")})Master(Kind);
    // The braid and hair share a material instance independent of skin and clothing.
    if(auto* Hair=LoadObject<UMaterialInstanceConstant>(nullptr,TEXT("/Game/Salon/Materials/Instances/MI_Paint_Princess_5.MI_Paint_Princess_5")))
    {
        Hair->SetScalarParameterValueEditorOnly(TEXT("Part"),6.f);
        Hair->PostEditChange();
        Save(Hair);
    }
}

UMaterialInterface* Surface(const FString& Kind, const FString& Paint)
{
    static TMap<FString, UMaterialInstanceConstant*> Cache;
    FString Key=TEXT("MI_")+Kind+TEXT("_")+Paint;
    if (auto* Mat = Cache.FindRef(Key)) return Mat;
    UMaterialInstanceConstant* Instance=NewAsset<UMaterialInstanceConstant>(TEXT("Materials/Instances"),Key);
    Instance->SetParentEditorOnly(Master(Kind));
    if(Kind==TEXT("Paint")&&Paint==TEXT("Princess_5"))Instance->SetScalarParameterValueEditorOnly(TEXT("Part"),6.f);
    Instance->SetTextureParameterValueEditorOnly(TEXT("Paint"),Texture(Paint));
    Instance->PostEditChange();
    Save(Instance);
    Cache.Add(Key,Instance);
    return Instance;
}
}

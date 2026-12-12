#include "SalonAssets.h"
#include "MaterialEditingLibrary.h"
#include "Materials/Material.h"
#include "Materials/MaterialExpressionCameraVectorWS.h"
#include "Materials/MaterialExpressionComponentMask.h"
#include "Materials/MaterialExpressionCustom.h"
#include "Materials/MaterialExpressionPixelNormalWS.h"
#include "Materials/MaterialExpressionTextureCoordinate.h"
#include "Materials/MaterialExpressionTextureSampleParameter2D.h"
#include "Materials/MaterialExpressionTime.h"
#include "Materials/MaterialExpressionVectorParameter.h"
#include "Materials/MaterialExpressionVertexColor.h"
#include "Materials/MaterialExpressionWorldPosition.h"
#include "Materials/MaterialInstanceConstant.h"

namespace SalonImport
{
namespace Daylight
{
static FString Code(const FString& File)
{
    FString Result;
    if(!FFileHelper::LoadFileToString(Result,*(FPaths::ProjectDir()/TEXT("Tools")/(File+TEXT(".hlsl")))))
        UE_LOG(LogTemp,Fatal,TEXT("Missing material source %s"),*File);
    return Result+TEXT("\n");
}
static void Wire(UMaterialExpressionCustom* Custom, const TCHAR* Key, UMaterialExpression* Source)
{
    auto& Pin=Custom->Inputs.AddDefaulted_GetRef();
    Pin.InputName=Key;
    Pin.Input.Connect(0,Source);
}

static UMaterial* Master(int32 Group)
{
    static TMap<int32,UMaterial*> Parents;
    if(auto* Entry=Parents.Find(Group))return *Entry;
    // Keep opaque surfaces separate from glass, atmospheric effects and sprites.
    const TCHAR* Labels[]={TEXT("M_Parlor"),TEXT("M_Orchard"),TEXT("M_Glass"),TEXT("M_Accents"),TEXT("M_Petals")};
    auto* M=NewAsset<UMaterial>(TEXT("Materials"),Labels[Group]);
    M->SetShadingModel(MSM_Unlit);
    M->BlendMode=Group>=2?BLEND_Translucent:BLEND_Opaque;
    M->TwoSided=Group>=2;
    if(Group>=2)
    {
        M->bUseTranslucencyVertexFog=false;
        M->TranslucencyPass=MTP_BeforeDOF;
        M->bEnableResponsiveAA=Group>=3;
    }
    if(Group==4)M->SetUsageByFlag(MATUSAGE_NiagaraSprites,true);
    auto Add=[M]<class T>(int X,int Y){
        return CastChecked<T>(UMaterialEditingLibrary::CreateMaterialExpression(M,T::StaticClass(),X,Y));
    };
    auto* Pos=Add.operator()<UMaterialExpressionWorldPosition>(-1630,-640);
    Pos->WorldPositionShaderOffset=WPT_ExcludeAllShaderOffsets;
    auto* UV=Add.operator()<UMaterialExpressionTextureCoordinate>(-1630,-430);
    auto* Time=Add.operator()<UMaterialExpressionTime>(-1590,-300);
    auto* Config=Add.operator()<UMaterialExpressionVectorParameter>(-1600,-150);
    Config->ParameterName=TEXT("SeasonClock");
    Config->DefaultValue=FLinearColor(1,1,2,1);
    auto* Style=Add.operator()<UMaterialExpressionVectorParameter>(-1600,100);
    Style->ParameterName=TEXT("Finish");
    Style->DefaultValue=FLinearColor(Group==1?10:0,0,0);
    auto* Tint=Add.operator()<UMaterialExpressionVertexColor>(-1600,350);
    auto Custom=[&](const TCHAR* Caption,int X,int Y,ECustomMaterialOutputType Output)
    {
        auto* C=Add.operator()<UMaterialExpressionCustom>(X,Y);
        C->Description=Caption;
        C->Inputs.Reset();
        C->OutputType=Output;
        Wire(C,TEXT("LocationCM"),Pos);
        Wire(C,TEXT("UV"),UV);
        Wire(C,TEXT("Seconds"),Time);
        Wire(C,TEXT("Options"),Config);
        Wire(C,TEXT("Design"),Style);
        if(Group!=4)Wire(C,TEXT("Tint"),Tint);
        return C;
    };
    auto* Color=Custom(Labels[Group],-540,30,CMOT_Float4);
    const FString Common=TEXT(
        "float3 P=LocationCM.yxz*.01;\n"
        "int k=(int)round(Design.x), s=(int)round(Options.x), h=(int)round(Options.y);\n"
        "float t=(fmod(Options.z,2.0)>.5)?0.0:Seconds;\n");
    if(Group<2)
    {
        auto* Paint=Add.operator()<UMaterialExpressionTextureSampleParameter2D>(-1010,-600);
        Paint->ParameterName=TEXT("Paint");
        Paint->Texture=Texture(TEXT("White"));
        if(Group==1)
        {
            auto* Cloud=Custom(TEXT("Distant clouds"),-1320,-830,CMOT_Float2);
            Cloud->Code=Common+TEXT("return UV+float2((k==12?.032:0.0)*sin(.034*t)*smoothstep(.76,.57,UV.y),0);");
            Paint->Coordinates.Connect(0,Cloud);
        }
        else Paint->Coordinates.Connect(0,UV);
        Wire(Color,TEXT("Pigment"),Paint);
        Wire(Color,TEXT("SurfaceNormal"),Add.operator()<UMaterialExpressionPixelNormalWS>(-980,100));
        Wire(Color,TEXT("EyeDir"),Add.operator()<UMaterialExpressionCameraVectorWS>(-980,220));
        Color->Code=Common+TEXT("float3 base=Pigment*Tint, N=SurfaceNormal.yxz, V=EyeDir.yxz;\n")
            + Code(Group==0?TEXT("Inside"):TEXT("Outside"));
    }
    else Color->Code=Common+Code(Group==2?TEXT("Glass"):Group==3?TEXT("Accents"):TEXT("Petals"));
    if(Group==0||Group==1||Group==3)
    {
        auto* Breeze=Custom(TEXT("Curtains, leaves, streams and sparks"),-540,500,CMOT_Float3);
        Breeze->Code=Common+Code(TEXT("Breeze"));
        UMaterialEditingLibrary::ConnectMaterialProperty(Breeze,TEXT(""),MP_WorldPositionOffset);
    }
    auto Channel=[&](bool Alpha, EMaterialProperty Property){
        auto* Mask=Add.operator()<UMaterialExpressionComponentMask>(-235,Alpha?278:30);
        Mask->R=Mask->G=Mask->B=!Alpha;
        Mask->A=Alpha;
        Mask->Input.Connect(0,Color);
        UMaterialEditingLibrary::ConnectMaterialProperty(Mask,TEXT(""),Property);
    };
    Channel(false,MP_EmissiveColor);
    if(Group>=2)Channel(true,MP_Opacity);
    M->PostEditChange();
    Save(M);
    Parents.Add(Group,M);
    return M;
}
}
void CreateDecorMaterials()
{
    for(int32 I=0;I<5;I++)Daylight::Master(I);
}

UMaterialInterface* DecorSurface(int32 Type,const FString& Paint)
{
    static TMap<FString,UMaterialInstanceConstant*> Cache;
    FString Key=FString::Printf(TEXT("MI_Studio%02d_%s"),Type,*Paint);
    if(auto* Existing=Cache.FindRef(Key))return Existing;
    auto* Mat=NewAsset<UMaterialInstanceConstant>(TEXT("Materials/Instances"),Key);
    Mat->SetParentEditorOnly(Daylight::Master(Type<10?0:Type<15||Type==24?1:Type==15?2:3));
    Mat->SetVectorParameterValueEditorOnly(TEXT("Finish"),FLinearColor(float(Type),0,0));
    if(Type<15)Mat->SetTextureParameterValueEditorOnly(TEXT("Paint"),Texture(Paint));
    Mat->PostEditChange();
    Save(Mat);
    Cache.Add(Key,Mat);
    return Mat;
}
}

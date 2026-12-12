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

// The garden sky and translucent effects have separate artwork for each time
// of day. Render only the selected state while idle. During a change, mix the
// active states in linear color so the light can be retargeted at any instant.
static FString TemporalColor(const FString& Source, bool Outdoor)
{
    FString Result=TEXT("struct FTimeSwatch { float4 Shade(int k,int s,int h,float t,float3 P,float2 UV,float3 Tint,float3 base,float3 N,float3 V,float3 Weather){\n");
    Result+=Source+TEXT("\n} };\nFTimeSwatch swatch;\n");
    if(!Outdoor)Result+=TEXT("float3 base=0,N=0,V=0;\n");
    Result+=TEXT(
        "float4 wt=float4(DayMix,nightAmount);\n"
        "[branch] if(wt[h]>.99999)return swatch.Shade(k,s,h,t,P,UV,Tint,base,N,V,Weather);\n"
        "float4 blend=0;\n"
        "[loop] for(int i=0;i<4;i++){ if(wt[i]>.00001){\n"
        "float4 sampleColor=swatch.Shade(k,s,i,t,P,UV,Tint,base,N,V,Weather);\n"
        "blend+=float4(sampleColor.rgb*sampleColor.a,sampleColor.a)*wt[i];}}\n"
        "return float4(blend.rgb/max(.000001,blend.a),blend.a);\n");
    return Result;
}

static UMaterial* Master(int32 Group)
{
    static TMap<int32,UMaterial*> Parents;
    if(auto* Entry=Parents.Find(Group))return *Entry;
    // Keep opaque surfaces separate from glass, atmospheric effects and sprites.
    const TCHAR* Labels[]={TEXT("M_Parlor"),TEXT("M_Orchard"),TEXT("M_Glass"),TEXT("M_Accents"),TEXT("M_Petals"),TEXT("M_Rain")};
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
    auto* Mix=Add.operator()<UMaterialExpressionVectorParameter>(-1600,650);
    Mix->ParameterName=TEXT("DayMix");
    Mix->DefaultValue=FLinearColor(0,1,0,1);
    auto* Sky=Add.operator()<UMaterialExpressionVectorParameter>(-1600,885);
    Sky->ParameterName=TEXT("Weather");
    Sky->DefaultValue=FLinearColor::Black;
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
        Wire(C,TEXT("DayMix"),Mix);
        Wire(C,TEXT("Weather"),Sky);
        Wire(C,TEXT("Design"),Style);
        if(Group!=4)Wire(C,TEXT("Tint"),Tint);
        return C;
    };
    auto* Color=Custom(Labels[Group],-540,30,CMOT_Float4);
    const FString Common=TEXT(
        "float3 P=LocationCM.yxz*.01;\n"
        "int k=(int)round(Design.x), s=(int)round(Options.x), h=(int)round(Options.y)%4;\n"
        "float FurnitureOn=Options.y<3.5?1.:0.;\n"
        "float Hearth=s==3?1.:Weather.z;\n"
        "float nightAmount=saturate(1.-dot(DayMix,float3(1.,1.,1.)));\n"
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
        Color->Code=Common+TEXT("float3 base=Pigment*Tint, N=SurfaceNormal.yxz, V=EyeDir.yxz;\n");
        if(Group==0)
        {
            FString Interior=Code(TEXT("Inside"));
            Interior.ReplaceInline(TEXT("// SHADOW_PASS"),*Code(TEXT("Shadows")));
            Color->Code+=Interior;
        }
        else Color->Code+=TemporalColor(Code(TEXT("Outside")),true);
    }
    else if(Group==3) Color->Code=Common+TemporalColor(Code(TEXT("Accents")),false);
    else Color->Code=Common+Code(Group==2?TEXT("Glass"):Group==4?TEXT("Petals"):TEXT("Rain"));
    if(Group==5)
    {
        // Collapse both rain sheets to zero area on dry days, avoiding any
        // shaded pixels or fullscreen overdraw while the sky is clear.
        auto* Gate=Custom(TEXT("Rain coverage"),-540,500,CMOT_Float3);
        Gate->Code=TEXT("return Weather.y>.0001?float3(0,0,0):-LocationCM;");
        UMaterialEditingLibrary::ConnectMaterialProperty(Gate,TEXT(""),MP_WorldPositionOffset);
    }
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
    for(int32 I=0;I<6;I++)Daylight::Master(I);
}

UMaterialInterface* DecorSurface(int32 Type,const FString& Paint)
{
    static TMap<FString,UMaterialInstanceConstant*> Cache;
    FString Key=FString::Printf(TEXT("MI_Studio%02d_%s"),Type,*Paint);
    if(auto* Existing=Cache.FindRef(Key))return Existing;
    auto* Mat=NewAsset<UMaterialInstanceConstant>(TEXT("Materials/Instances"),Key);
    const int32 Group=(Type<10||(Type>=25&&Type<=28))?0:
                      (Type<15||Type==24||Type==29||Type==30)?1:Type==15?2:Type==31?5:3;
    Mat->SetParentEditorOnly(Daylight::Master(Group));
    Mat->SetVectorParameterValueEditorOnly(TEXT("Finish"),FLinearColor(float(Type),0,0));
    if(Group<2)Mat->SetTextureParameterValueEditorOnly(TEXT("Paint"),Texture(Paint));
    Mat->PostEditChange();
    Save(Mat);
    Cache.Add(Key,Mat);
    return Mat;
}
}

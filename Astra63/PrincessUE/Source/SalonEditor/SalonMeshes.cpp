#include "SalonAssets.h"
#include "Engine/StaticMesh.h"
#include "Engine/SkeletalMesh.h"
#include "Engine/SkinnedAssetCommon.h"
#include "Animation/Skeleton.h"
#include "Animation/MorphTarget.h"
#include "Rendering/SkeletalMeshModel.h"
#include "SkeletalMeshAttributes.h"
#include "BoneWeights.h"
#include "Serialization/MemoryReader.h"
#include "AssetCompilingManager.h"

namespace SalonImport
{
static USkeleton* MakeSkeleton()
{
    auto* S=NewAsset<USkeleton>(TEXT("Character"),TEXT("SKEL_Elise"));
    const TCHAR* Names[]={TEXT("root"),TEXT("torso"),TEXT("head"),TEXT("upper_l"),TEXT("fore_l"),TEXT("hand_l"),
        TEXT("upper_r"),TEXT("fore_r"),TEXT("hand_r")};
    const int Parent[]={-1,0,1,1,3,4,1,6,7};
    const FVector P[]={{0,0,0},{0,0,95.3},{1.2,0,122.5},{.5,-11.6,116.4},{1,-13.9,95.9},{-6.9,-19.8,78.5},
        {.5,11.6,116.4},{1,13.9,95.9},{-3.3,20,78.5}};
    FReferenceSkeletonModifier Mod(S);
    for (int I=0;I<9;I++)
        Mod.Add(FMeshBoneInfo(FName(Names[I]),FString(Names[I]),Parent[I]),FTransform(I?P[I]-P[Parent[I]]:P[I]));
    return S;
}

static void ImportMesh(const FString& Name,USkeleton* Rig,bool IsDecor=false)
{
    TArray<uint8> Bytes;
    const auto Folder=IsDecor?FPaths::ProjectSavedDir()/TEXT("Decor/Import"):ImportDir();
    if (!FFileHelper::LoadFileToArray(Bytes,*(Folder/(Name+TEXT(".mesh"))))) UE_LOG(LogTemp,Fatal,TEXT("Read failed: %s"),*Name);
    FMemoryReader File(Bytes);
    int32 Skinned=0,Parts=0;
    File<<Skinned<<Parts;
    UE_LOG(LogTemp, Display,TEXT("Importing %s (%d primitives)"),*Name,Parts);
    FMeshDescription Desc;
    FStaticMeshAttributes Static(Desc);
    TUniquePtr<FSkeletalMeshAttributes> Skin;
    if (Skinned)
    {
        Skin=MakeUnique<FSkeletalMeshAttributes>(Desc);
        Skin->Register();
    }
    else Static.Register();
    auto UV=Static.GetVertexInstanceUVs();
    UV.SetNumChannels(Name==TEXT("Eyes")?2:1);
    auto Normals=Static.GetVertexInstanceNormals();
    auto Tangents=Static.GetVertexInstanceTangents();
    auto Signs=Static.GetVertexInstanceBinormalSigns();
    auto Colors=Static.GetVertexInstanceColors();
    auto Positions=Static.GetVertexPositions();
    auto Slots=Static.GetPolygonGroupMaterialSlotNames();
    TArray<FSkeletalMaterial> Materials;
    TArray<FStaticMaterial> StaticMaterials;
    FBox Bounds(ForceInit);
    for(int32 Part=0;Part<Parts;Part++)
    {
        FString Kind,TextureId;
        int32 N=0,Count=0;
        File<<Kind<<TextureId<<N<<Count;
        if(N<=0||N>1000000||Count<=0||Count>6000000||Count%3) UE_LOG(LogTemp,Fatal,TEXT("Incorrect part in %s"),*Name);
        TArray<float> V;
        V.SetNumUninitialized(16*N);
        File.Serialize(V.GetData(),V.Num()*sizeof(float));
        TArray<int32> Indices;
        Indices.SetNumUninitialized(Count);
        File.Serialize(Indices.GetData(),Count*sizeof(int32));
        auto* Mat=IsDecor?DecorSurface(FCString::Atoi(*Kind.Mid(5)),TextureId):Surface(Kind,TextureId);
        const FName Slot(*FString::Printf(TEXT("%s_%d"),*Kind,Part));
        const FPolygonGroupID Group=Desc.CreatePolygonGroup();
        Slots[Group]=Slot;
        if (Skin) Materials.Emplace(Mat,true,false,Slot,Slot);
        else StaticMaterials.Emplace(Mat,Slot,Slot);
        TArray<FVertexID> Vertices;
        Vertices.Reserve(N);
        for(int32 K=0;K<N;K++)
        {
            const float* A=&V[K*16];
            const FVertexID Id=Desc.CreateVertex();
            Vertices.Add(Id);
            Positions[Id]=FVector3f(A[0],A[1],A[2]);
            Bounds+=FVector(Positions[Id]);
            if(Skin)
            {
                FBoneIndexType Bones[]={FBoneIndexType(A[13]),FBoneIndexType(A[14])};
                float W[]={1-A[15],A[15]};
                Skin->GetVertexSkinWeights().Set(Id,UE::AnimationCore::FBoneWeights::Create(Bones,W,2));
            }
        }
        int32 MorphCount=0;
        File<<MorphCount;
        for(int32 I=0;I<MorphCount;I++)
        {
            FString Label;
            File<<Label;
            FName Morph(*Label);
            if(!Skin->HasMorphTargetPositionsAttribute(Morph)) Skin->RegisterMorphTargetAttribute(Morph,false);
            auto D=Skin->GetVertexMorphPositionDelta(Morph);
            for(FVertexID Id:Vertices)
            {
                FVector3f Offset;
                File.Serialize(&Offset,sizeof(Offset));
                D[Id]=Offset;
            }
        }
        // Reflected basis already converts glTF CCW triangles to UE front faces.
        for(int32 Tri=0;Tri<Count;Tri+=3)
        {
            if(Indices[Tri]==Indices[Tri+1]||Indices[Tri]==Indices[Tri+2]||Indices[Tri+1]==Indices[Tri+2]) continue;
            FVertexInstanceID Corners[3];
            for(int32 C=0;C<3;C++)
            {
                const int32 K=Indices[Tri+C];
                const float* A=&V[K*16];
                const FVertexInstanceID Id=Desc.CreateVertexInstance(Vertices[K]);
                Corners[C]=Id;
                const FVector3f Normal(A[3],A[4],A[5]);
                FVector3f T,B;
                Normal.FindBestAxisVectors(T,B);
                Normals[Id]=Normal;
                Tangents[Id]=T;
                Signs[Id]=1;
                FLinearColor Color(A[6],A[7],A[8]);
                // Static build converts to sRGB bytes, skeletal build writes linear bytes.
                if(!Skinned) Color=FLinearColor::FromSRGBColor(Color.ToFColor(false));
                Colors[Id]=FVector4f(Color);
                UV.Set(Id,0,FVector2f(A[9],A[10]));
                if(UV.GetNumChannels()>1)UV.Set(Id,1,FVector2f(A[11],A[12]));
            }
            Desc.CreateTriangle(Group,Corners);
        }
    }
    check(File.AtEnd()&&!File.IsError());
    if(!Skinned)
    {
        UStaticMesh* Mesh=NewAsset<UStaticMesh>(TEXT("Scenery"),TEXT("SM_")+Name);
        Mesh->SetStaticMaterials(StaticMaterials);
        FMeshBuildSettings& Build=Mesh->AddSourceModel().BuildSettings;
        Build.bRecomputeNormals=false;
        Build.bRecomputeTangents=false;
        Build.bUseMikkTSpace=false;
        Build.bGenerateLightmapUVs=false;
        Build.bUseFullPrecisionUVs=true;
        Mesh->CreateMeshDescription(0,MoveTemp(Desc));
        Mesh->CommitMeshDescription(0);
        if(IsDecor)
        {
            // Include the maximum wind displacement when culling small layers.
            Mesh->SetPositiveBoundsExtension(FVector(12,12,52));
            Mesh->SetNegativeBoundsExtension(FVector(12,12,52));
        }
        Mesh->Build(false);
        FAssetCompilingManager::Get().FinishAllCompilation();
        Save(Mesh);
        return;
    }

    const auto MorphNames=Skin->GetMorphTargetNames();
    USkeletalMesh* Mesh=NewAsset<USkeletalMesh>(TEXT("Character"),TEXT("SK_")+Name);
    {
        FScopedSkeletalMeshPostEditChange ScopedChange(Mesh);
        Mesh->PreEditChange(nullptr);
        Mesh->SetRefSkeleton(Rig->GetReferenceSkeleton());
        Mesh->CalculateInvRefMatrices();
        Mesh->GetImportedModel()->LODModels.Add(new FSkeletalMeshLODModel);
        FSkeletalMeshLODInfo& Info=Mesh->AddLODInfo();
        Info.BuildSettings.bRecomputeNormals=false;
        Info.BuildSettings.bRecomputeTangents=false;
        Info.BuildSettings.bUseMikkTSpace=false;
        Info.BuildSettings.bUseFullPrecisionUVs=true;
        Info.BuildSettings.MorphThresholdPosition=0.00001f;
        Info.ReductionSettings.NumOfTrianglesPercentage=1;
        Info.ReductionSettings.NumOfVertPercentage=1;
        Mesh->SetHasVertexColors(true);
        Mesh->SetVertexColorGuid(FGuid::NewGuid());
        Mesh->SetImportedBounds(FBoxSphereBounds(Bounds.ExpandBy(3)));
        Mesh->SetPositiveBoundsExtension(FVector(65));
        Mesh->SetNegativeBoundsExtension(FVector(65));
        Mesh->SetMaterials(Materials);
        Mesh->CreateMeshDescription(0,MoveTemp(Desc));
        Mesh->CommitMeshDescription(0);
    }
    FAssetCompilingManager::Get().FinishAllCompilation();
    Mesh->SetSkeleton(Rig);
    Rig->MergeAllBonesToBoneTree(Mesh);
    if(Name==TEXT("Elise"))Rig->SetPreviewMesh(Mesh);
    for(FName Morph:MorphNames)
        if(!Mesh->FindMorphTarget(Morph)) UE_LOG(LogTemp,Error,TEXT("%s missing morph %s"),*Name,*Morph.ToString());
    UE_LOG(LogTemp,Display,TEXT("%s saved with %d morphs"), *Name, Mesh->GetMorphTargets().Num());
    Save(Mesh);
}

void ImportDecor(bool FurnishingsOnly)
{
    TArray<FString> Assets;
    if(!FFileHelper::LoadFileToStringArray(Assets,*(FPaths::ProjectSavedDir()/TEXT("Decor/Import/assets.txt")))||Assets.Num()!=15)
        UE_LOG(LogTemp,Fatal,TEXT("Generate all three GLB sets and run node Tools/Decor.cjs"));
    CreateDecorMaterials();
    int32 Imported=0;
    for(const FString& Name:Assets)
    {
        if(FurnishingsOnly&&Name!=TEXT("Furniture")&&Name!=TEXT("Hearthlight")&&Name!=TEXT("Architecture")
           &&!Name.StartsWith(TEXT("Dressing")))continue;
        ImportMesh(Name,nullptr,true);
        ++Imported;
    }
    UE_LOG(LogTemp,Display,TEXT("DECOR_IMPORTED %d layers"),Imported);
}

void ImportModels()
{
    TArray<FString> Files;
    IFileManager::Get().FindFiles(Files,*(ImportDir()/TEXT("*.mesh")),true,false);
    Files.Sort();
    if (Files.Num()!=29) UE_LOG(LogTemp,Fatal,TEXT("Run node Tools/Extract.cjs first"));
    USkeleton* Rig=MakeSkeleton();
    for(auto& File:Files)ImportMesh(FPaths::GetBaseFilename(File),Rig);
    Save(Rig);
}
}

using UnrealBuildTool;

public class SalonEditor : ModuleRules
{
    public SalonEditor(ReadOnlyTargetRules Target) : base(Target)
    {
        PCHUsage = PCHUsageMode.UseExplicitOrSharedPCHs;
        PrivateDependencyModuleNames.AddRange(new[] {
            "Core", "CoreUObject", "Engine", "UnrealEd", "PrincessUE", "AssetRegistry",
            "MeshDescription", "StaticMeshDescription", "SkeletalMeshDescription", "AnimationCore",
            "MeshUtilities", "MaterialEditor", "UMG", "UMGEditor", "Slate", "SlateCore",
            "Kismet", "KismetCompiler", "ImageCore", "ImageWrapper", "Json", "RenderCore", "RHI"
        });
    }
}

using UnrealBuildTool;

public class PrincessUE : ModuleRules
{
    public PrincessUE(ReadOnlyTargetRules Target) : base(Target)
    {
        PCHUsage = PCHUsageMode.UseExplicitOrSharedPCHs;
        PublicDependencyModuleNames.AddRange(new[] { "Core", "CoreUObject", "Engine", "InputCore", "UMG", "SlateCore", "Slate" });
        PrivateDependencyModuleNames.AddRange(new[] { "RenderCore", "RHI", "Renderer", "Niagara" });
    }
}

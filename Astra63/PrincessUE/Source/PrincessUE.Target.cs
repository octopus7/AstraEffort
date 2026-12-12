using UnrealBuildTool;

public class PrincessUETarget : TargetRules
{
    public PrincessUETarget(TargetInfo Target) : base(Target)
    {
        Type = TargetType.Game;
        DefaultBuildSettings = BuildSettingsVersion.V7;
        IncludeOrderVersion = EngineIncludeOrderVersion.Unreal5_8;
        ExtraModuleNames.Add("PrincessUE");
    }
}

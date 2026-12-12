import unreal

path = '/Game/Salon/Maps/Parlor'
levels = unreal.get_editor_subsystem(unreal.LevelEditorSubsystem)
actors = unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
if unreal.EditorAssetLibrary.does_asset_exist(path):
    assert levels.load_level(path)
else:
    assert levels.new_level(path)
stage = actors.get_all_level_actors()
stage = next((a for a in stage if isinstance(a, unreal.SalonStage)), None)
if not stage:
    stage = actors.spawn_actor_from_class(unreal.SalonStage, unreal.Vector(0, 0, 0))
stage.set_actor_label('Elise | Four Seasons')
assert len(stage.get_components_by_class(unreal.SkeletalMeshComponent)) == 23
assert len(stage.get_components_by_class(unreal.StaticMeshComponent)) == 15
assert all(c.static_mesh for c in stage.get_components_by_class(unreal.StaticMeshComponent))
assert levels.save_current_level()
unreal.log('PARLOR_SAVED')

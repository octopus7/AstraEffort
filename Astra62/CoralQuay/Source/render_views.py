"""Render saved cameras. Optional arguments after -- : --draft DIR, or camera names."""

import sys
from pathlib import Path

import bpy


def main():
    args=sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else []
    scene=bpy.context.scene
    root=Path(__file__).resolve().parents[1]
    draft="--draft" in args
    if draft:
        i=args.index("--draft")
        out=Path(args[i+1])
        del args[i:i+2]
        scene.cycles.samples=5
        scene.render.resolution_percentage=55
    else:
        out=root/"Renders"
    out.mkdir(parents=True,exist_ok=True)
    for name in (args or ["overview","market","harbor"]):
        scene.camera=bpy.data.objects["View · "+name]
        scene.render.filepath=str(out/(name.title()+".png"))
        bpy.ops.render.render(write_still=True)
        if not draft:
            target=root/"StaticWeb"/"coral-quay"/"assets"/(name+".webp")
            scene.render.image_settings.file_format="WEBP"
            scene.render.image_settings.quality=90
            bpy.data.images["Render Result"].save_render(str(target),scene=scene)
            scene.render.image_settings.file_format="PNG"
        print("RENDERED",name,flush=True)


if __name__=="__main__":
    main()

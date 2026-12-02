"""ส่งออก public/models/desk.glb จากฉาก Desk (ไม่รวม collection review)

blender --background models/desk.blend --python models/export_desk.py -- public/models/desk.glb
"""
import bpy, json, sys
sc = bpy.context.scene
assert sc.name == "Desk", sc.name
for o in sc.objects:
    o.select_set(False)
sel = []
for name in ("desk", "computer", "rack", "notebook", "phone", "frame-competition", "frame-internship", "cloud"):
    r = bpy.data.objects[name]
    for o in [r] + list(r.children_recursive):
        o.select_set(True)
        sel.append(o.name)
out = sys.argv[sys.argv.index("--") + 1]
res = bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True, export_yup=True,
    export_apply=True, export_image_format='NONE', export_draco_mesh_compression_enable=False,
    export_materials='EXPORT', export_cameras=False, export_lights=False, export_extras=False,
    export_animations=False, will_save_settings=False)
print("EXPORT_RESULT", json.dumps({"res": list(res), "n": len(sel)}))

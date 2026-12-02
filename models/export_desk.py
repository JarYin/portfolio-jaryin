"""ส่งออก public/models/desk.glb จากฉาก Desk (ไม่รวม collection review)

blender --background models/desk.blend --python models/export_desk.py -- public/models/desk.glb

ส่งออกทุกวัตถุระดับบนสุดของฉาก Desk ที่ไม่อยู่ใน collection review พร้อมลูกทั้งหมด
ชื่อชิ้นที่ต้องมีอยู่ในข้อตกลงฝั่งเว็บ (src/world/model/pieces.ts) และ npm test ตรวจไฟล์ที่ได้
"""
import json
import sys

import bpy

SCENE_NAME = "Desk"
REVIEW_COLLECTION = "review"


def fail(message):
    print(f"EXPORT_FAILED {message}", file=sys.stderr)
    sys.exit(1)


def review_objects():
    """วัตถุใน collection review และ collection ย่อยของมัน (กล้อง แสง พื้นสำหรับเรนเดอร์ตรวจ)"""
    review = bpy.data.collections.get(REVIEW_COLLECTION)
    return set(review.all_objects) if review else set()


def main():
    if "--" not in sys.argv or sys.argv.index("--") + 1 >= len(sys.argv):
        fail("ต้องระบุไฟล์ปลายทางหลัง --")
    output_path = sys.argv[sys.argv.index("--") + 1]

    scene = bpy.context.scene
    if scene.name != SCENE_NAME:
        fail(f"ฉากที่เปิดอยู่คือ {scene.name} ต้องเป็น {SCENE_NAME}")

    excluded = review_objects()
    pieces = [obj for obj in scene.objects if obj.parent is None and obj not in excluded]
    if not pieces:
        fail(f"ไม่มีวัตถุให้ส่งออกในฉาก {SCENE_NAME}")

    for obj in scene.objects:
        obj.select_set(False)
    selected = []
    for piece in pieces:
        for obj in [piece, *piece.children_recursive]:
            obj.select_set(True)
            selected.append(obj.name)

    result = bpy.ops.export_scene.gltf(
        filepath=output_path,
        export_format="GLB",
        use_selection=True,
        export_yup=True,
        export_apply=True,
        export_image_format="NONE",
        export_draco_mesh_compression_enable=False,
        export_materials="EXPORT",
        export_cameras=False,
        export_lights=False,
        export_extras=False,
        export_animations=False,
        will_save_settings=False,
    )
    if "FINISHED" not in result:
        fail(f"ส่งออกไม่สำเร็จ: {sorted(result)}")

    print("EXPORT_RESULT", json.dumps({
        "result": sorted(result),
        "pieces": sorted(piece.name for piece in pieces),
        "objects": len(selected),
    }, ensure_ascii=False))


main()

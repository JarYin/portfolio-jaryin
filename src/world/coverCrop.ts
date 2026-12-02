/**
 * พิกัด texture ของแผ่นที่ภาพไปแปะ
 * 'three': แผ่นของ three.js (v = 0 อยู่ล่าง) ต้องกลับภาพ (flipY) ให้ขอบบนของภาพอยู่ที่ v = 1
 * 'gltf': พื้นผิวภาพจากโมเดล (v = 0 อยู่บน) ไม่กลับภาพ ขอบบนของภาพอยู่ที่ v = 0
 */
export type TextureCoordinates = 'three' | 'gltf';

/** ค่า repeat/offset/flipY ของ texture ให้เต็มแผ่นโดยไม่ยืดภาพ ภาพกว้างเกินตัดซ้ายขวาเท่ากัน ภาพสูงเกินเก็บส่วนบนไว้ */
export function coverCrop(imageAspect: number, frameAspect: number, coordinates: TextureCoordinates = 'three'): Crop {
  const flipY = coordinates === 'three';
  if (imageAspect > frameAspect) {
    const width = frameAspect / imageAspect;
    return { repeat: [width, 1], offset: [(1 - width) / 2, 0], flipY };
  }
  const height = imageAspect / frameAspect;
  return { repeat: [1, height], offset: [0, flipY ? 1 - height : 0], flipY };
}

interface Crop {
  repeat: [number, number];
  offset: [number, number];
  flipY: boolean;
}

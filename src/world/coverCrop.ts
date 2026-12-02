/** ค่า repeat/offset ของ texture ให้เต็มจอโดยไม่ยืดภาพ ภาพสูงเกินจะเก็บส่วนบนไว้ */
export function coverCrop(imageAspect: number, frameAspect: number): Crop {
  if (imageAspect > frameAspect) {
    const width = frameAspect / imageAspect;
    return { repeat: [width, 1], offset: [(1 - width) / 2, 0] };
  }
  const height = imageAspect / frameAspect;
  return { repeat: [1, height], offset: [0, 1 - height] };
}

interface Crop {
  repeat: [number, number];
  offset: [number, number];
}

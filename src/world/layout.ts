export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface StageLayout {
  /** side: แผงอยู่ขวา · bottom: แผงเลื่อนขึ้นจากด้านล่าง */
  placement: 'side' | 'bottom';
  headerHeight: number;
  panelWidth: number;
  panelHeight: number;
  /** พื้นที่ที่แผงและหัวเว็บไม่บัง ใช้จัดกล้อง */
  free: Rect;
}

export const panelGap = 12;
const collapsedHeight = 64;
/** เว้นแถบบนของฉากให้ปุ่มสลับโหมด ไม่ให้บังวัตถุ */
const switchStrip = 48;

/** ต้องตรงกับความสูงจริงของหัวเว็บ (จอกว้างน้อยกว่า 640px มีเมนูแถวที่สอง) */
const headerHeightFor = (width: number) => (width >= 640 ? 65 : 113);

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function stageLayout(width: number, height: number, collapsed = false): StageLayout {
  const headerHeight = headerHeightFor(width);

  if (width >= 640 && width > height) {
    const panelWidth = Math.round(clamp(width * 0.44, 300, 520));
    return {
      placement: 'side',
      headerHeight,
      panelWidth,
      panelHeight: height - headerHeight - panelGap * 2,
      free: {
        x: 0,
        y: headerHeight + switchStrip,
        width: width - panelWidth - panelGap * 2,
        height: height - headerHeight - switchStrip,
      },
    };
  }

  const panelHeight = collapsed ? collapsedHeight : Math.round(height * 0.5);
  return {
    placement: 'bottom',
    headerHeight,
    panelWidth: width,
    panelHeight,
    free: { x: 0, y: headerHeight + switchStrip, width, height: height - headerHeight - switchStrip - panelHeight },
  };
}

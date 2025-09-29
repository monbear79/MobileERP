import { Dimensions, PixelRatio } from "react-native";

/** Chốt thiết kế gốc dựa trên mock (ví dụ: 360x800) */
const { width, height } = Dimensions.get("window");
export const guidelineBaseWidth = 360;
export const guidelineBaseHeight = 800;

/** Scale theo chiều ngang (dùng cho width, padding horizontal, icon size…) */
export const s = (size: number) => (width / guidelineBaseWidth) * size;

/** Scale theo chiều dọc (dùng cho height, padding vertical, lineHeight…) */
export const vs = (size: number) => (height / guidelineBaseHeight) * size;

/** Scale “vừa phải” cho font-size, margin/padding nhỏ */
export const ms = (size: number, factor = 0.5) =>
  size + (s(size) - size) * factor;

/** Chuẩn hoá font theo pixel density (tuỳ chọn) */
export const font = (size: number) =>
  PixelRatio.roundToNearestPixel(ms(size, 0.6));

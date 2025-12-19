// SrcSplitDetail.styles.ts
import { StyleSheet } from "react-native";
import { s, vs, font } from "@/shared/utils/scale";

export const GREEN = "#1d7a44";
export const BLUE  = "#31ADFF";
export const RED   = "#E53935";

/* ============ Common (màn hình) ============ */
export const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#fff" },
  container: { flex: 1, backgroundColor: "#fff" },
  scrollInner: { padding: s(10), paddingBottom: vs(8), flexGrow: 1 },

  section: { backgroundColor: "#fff", borderRadius: s(4), overflow: "hidden" },
  sectionTitle: {
    backgroundColor: "#f2f2f2",
    paddingVertical: vs(6),
    paddingHorizontal: s(10),
    fontWeight: "400",
    color: "#26282e98",
    fontSize: font(16),
  },
  infoRow: {
    flexDirection: "row",
    paddingVertical: vs(6),
    paddingHorizontal: s(10),
  },
  infoLabel: { width: s(160), color: "#222", fontWeight: "700", fontSize: font(13) },
  infoValue: { flex: 1, color: "#222", fontWeight: "400", fontSize: font(13) },

  switchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: s(10),
    marginTop: vs(6),
  },
  linkText: { color: "#0066cc", flex: 1, fontSize: font(12) },

  footer: {
    flexDirection: "row",
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "#ddd",
  },
  btn: {
    flex: 1,
    paddingVertical: vs(16),
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#1A6634",
  },
  btnBack: { borderRightWidth: StyleSheet.hairlineWidth, borderRightColor: "#ddd" },
  btnBox: { backgroundColor: BLUE },
  btnShip: { backgroundColor: GREEN },
  btnText: { fontWeight: "700", fontSize: font(13) },

  dim: {
    position: "absolute",
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: "#BDC2D266",
    zIndex: 9,
  },
  scanOverlay: {
    position: "absolute",
    left: 0, right: 0, bottom: 0,
    zIndex: 10,
  },
  
});

/* ============ Accordion sản phẩm đã quét ============ */
export const prod = StyleSheet.create({
  accordion: { marginTop: vs(10), backgroundColor: "#fff", borderRadius: 4, overflow: "hidden" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f2f2f2",
    paddingVertical: vs(6),
    paddingHorizontal: s(10),
  },
  headerLeftText: { flexShrink: 1, color: "#26282e5e", fontWeight: "400", fontSize: font(14) },
  headerRightText: { marginLeft: 8, color: RED, fontWeight: "700", fontSize: font(12) },
  headerChevron: { marginLeft: "auto", color: "#6b6b6b" },
  body: { paddingVertical: 6 },
  row: { flexDirection: "row", alignItems: "center", paddingHorizontal: s(10), paddingVertical: vs(8) },
  rowSep: { borderTopWidth: 1, borderTopColor: "#f1f1f1" },
  thumb: { width: 40, height: 40, borderRadius: 4, marginRight: 10, backgroundColor: "#eee" },
  name: { color: "#26282E", fontWeight: "400", marginBottom: 2 },
  barcode: { color: "#26282E", fontWeight: "700", fontSize: font(12) },
  qtyOk: { color: GREEN, fontWeight: "700" },
  qtyOkNum: { color: GREEN, fontWeight: "700" },
  qtyRemain: { color: RED, fontWeight: "700" },
  qtyRemainNum: { color: RED, fontWeight: "700" },
});

/* ============ Accordion đơn hàng cần chia ============ */
export const ord = StyleSheet.create({
  accordion: { marginTop: vs(8), backgroundColor: "#fff", borderRadius: 4, overflow: "hidden" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f2f2f2",
    paddingVertical: vs(6),
    paddingHorizontal: s(10),
  },
  headerLeftText: { flexShrink: 1, color: GREEN, fontWeight: "700", fontSize: font(14) },

  // nhóm bên phải (đẩy sát mép phải)
  rightWrap: { marginLeft: "auto", flexDirection: "row", alignItems: "center" },

  headerRightText: { marginRight: 6, color: RED, fontWeight: "700", fontSize: font(12) },
  headerChevron: { color: "#6b6b6b" },
  extraText: { color: "#FD7676" },

  banner: {
    backgroundColor: "#FFB300",
    paddingVertical: vs(6),
    paddingHorizontal: s(10),
  },
  bannerText: { color: "#26282e", opacity: 0.65, fontWeight: "700" },

  /* item detail row */
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: s(10),
    paddingVertical: vs(8),
    backgroundColor: "#FAFAFA",
  },
  bannerRow: {
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "space-between",
},
bannerQtyText: {
  color: "#26282e",
  fontWeight: "700",
},

  itemRowSep: { borderTopWidth: 1, borderTopColor: "#f1f1f1" },

  // ✅ tô màu khi chọn
  itemRowSelected: { backgroundColor: "#F0F3F5" },

  itemThumb: { width: 40, height: 40, borderRadius: 4, marginRight: 10, backgroundColor: "#eee" },
  itemName: { color: "#26282E", fontWeight: "400", marginBottom: 2, },
  itemBarcode: { color: "#26282E", fontWeight: "700", fontSize: font(11) },
  itemQtyOk: { color: GREEN, fontWeight: "700" },
  itemQtyOkNum: { color: GREEN, fontWeight: "700" },
  itemQtyChia: { color: "#3b82f6", fontWeight: "700" },
  itemQtyRemainNum: { color: RED, fontWeight: "700" },
  itemQtyChiaNum: { color: "#1e90ff", fontWeight: "700" },

  selectedHeaderLeftText: { color: "#0B7A3B", fontWeight: "800" },


});
export const orderForUI = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", backgroundColor: "#f2f2f2",
 },
  headerLeft: { flex: 1, flexDirection: "row", alignItems: "center" },
  codeInline: {  color: "#6B7280", fontWeight: "600", fontSize: font(12),   },
  chevron: { marginRight: s(12) }
});
// SrcPickingMapStyles.ts
import { StyleSheet } from "react-native";

export const GREEN = "#1d7a44";
export const DARK_GREEN = "#0f5c36";
export const GREY = "#8391a1";
export const LIGHT_BORDER = "#b8d7d0";
export const SKY = "#31ADFF";
export const RED = "#c0423d";
export const BLACK = "#26282E";
export const EDGE_COLOR = "#36C8CF";

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: "#fff" },

  // ===== Sections =====
  section: {
    backgroundColor: "#fff",
    borderRadius: 6,
    padding: 10,
    paddingBottom: 0,
  },
  sectionTiny: { padding: 8 },
  sectionTitle: {
    color: "#26282E99",
    fontWeight: "400",
    marginBottom: 4,
    fontSize: 16,
  },
  sectionTitleTiny: { fontSize: 14 },
  appHeader: { width: "100%", backgroundColor: "#F0F3F5" },
  orderRow: {
    marginTop: 8,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  boldBlack: { fontWeight: "700", color: "#1d1d1f", fontSize: 12 },
  gray: { color: "#26282E", fontSize: 12 },
  sky: { color: BLACK, marginTop: 4, fontSize: 12 },
  linkRow: { marginTop: 8 },
  linkRightCol: { marginTop: 8, alignItems: "flex-end" },
  link: { color: SKY, textDecorationLine: "none", fontSize: 12, fontWeight: "400" },
  tiny12: { fontSize: 11 },

  // ===== Radio =====
  modeSwitchRow: { flexDirection: "row", alignItems: "center", flexShrink: 1 },
  radioWrap: { flexDirection: "row", alignItems: "center", marginRight: 9 },
  radioOuter: {
    width: 14,
    height: 14,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: GREY,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 6,
    marginBottom: 2,
  },
  radioInner: { width: 8, height: 8, borderRadius: 8, backgroundColor: GREEN },
  radioLabel: { color: "#34495e", fontSize: 12, flexShrink: 1, marginBottom: 4 },

  // ===== Grid =====
  gridWrap: { marginTop: 6, paddingTop: 10, paddingBottom: 10, paddingHorizontal: 8, backgroundColor: "#F0F3F5" },
  cellBase: {
    borderWidth: 1,
    borderRadius: 5,
    alignItems: "center",
    justifyContent: "center",
    flexGrow: 0,
    flexShrink: 0,
  },
    cellPartial: {
    backgroundColor: "#9AA9B1",
    borderColor: "#9AA9B1",
  },
  // viền theo yêu cầu #1A6634
  cellNormal: { backgroundColor: "#fff", borderColor: "#1A6634" },
  // nền disable theo yêu cầu, vẫn clickable
  cellDisabled: { backgroundColor: "#BDC2D266", borderColor: "#1A6634" },
  cellDanger: { backgroundColor: "#ffecee", borderColor: "#f3a6ac" },
  cellSelected: { backgroundColor: DARK_GREEN, borderColor: DARK_GREEN },

  cellText: { color: "#1A6634", fontWeight: "600" as const },
  cellTextDisabled: { color: "#1A6634", fontWeight: "600" as const },
  cellTextDanger: { color: RED, fontWeight: "700" as const },
  cellTextSelected: { color: "#fff", fontWeight: "700" as const },
  // label màu riêng cho StatusID=2 khi đang “disable look”
  cellTextDoneDisabled: { color: "#1A6634", fontWeight: "700" as const },

  // ===== No position box =====
  noPosBox: {
    marginTop: 8,
    borderWidth: 1,
    borderColor: LIGHT_BORDER,
    borderRadius: 8,
    backgroundColor: "#fff",
    paddingVertical: 12,
      justifyContent: "center",

    alignItems: "center",
     flexDirection: "row",         // <-- thêm
  flexWrap: "nowrap",           // <-- tránh xuống dòng
  paddingHorizontal: 12,  

  },
  noPosCount: { color: "#FD7676", fontWeight: "700" },
  noPosText: { color: GREEN, fontWeight: "600" },

  // ===== Dropdowns =====
  dropDown: { margin: 0, paddingTop: 5 },
  dropDownRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    flexWrap: "nowrap",
  },
  ddField: { marginRight: 10, flexShrink: 0 },
  ddLabel: { color: "#6B7280", fontSize: 12, marginBottom: 4 },
  ddInput: {
    minHeight: 36,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 6,
    paddingHorizontal: 12,
    backgroundColor: "#fff",
    overflow: "hidden",
  },
  ddMenu: { borderWidth: 1, borderColor: "#E5E7EB", borderRadius: 6 },
  ddItemText: { fontSize: 12, color: "#111827" },
  ddValue: { fontSize: 10, color: "#111827" },
  ddPlaceholder: { fontSize: 14, color: "#9CA3AF" },
  ddIcon: { width: 0, height: 0 },
  ddChev: { marginLeft: 8, fontSize: 14, color: "#9CA3AF" },

  // ===== Manual row =====
  manualRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 10,
    marginHorizontal: 10,
    marginTop: 19,
  },

  // ===== Footer =====
  footerBtns: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: "row",
    paddingTop:0
  },
  btn: {
    flex: 1,
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  btnOutline: { borderWidth: 1, borderColor: GREEN, backgroundColor: "#fff" },
  btnPrimary: { backgroundColor: GREEN },
  btnText: { fontWeight: "700", letterSpacing: 0.3, fontSize: 12 },
  btnTextOutline: { color: GREEN },

  sectionHeaderBar: {
    backgroundColor: "#F0F3F5",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 6,
    borderRadius: 4,
  },

});

export default styles;

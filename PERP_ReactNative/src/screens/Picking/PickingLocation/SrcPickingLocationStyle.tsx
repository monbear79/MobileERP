import { StyleSheet } from "react-native";

// ===== Theme tokens (export để dùng ngoài component) =====
export const GREEN = "#1d7a44";
export const SKY = "#31ADFF";
export const TEAL = "#4bb2a5";
export const GREY = "#657786";
export const LIGHT = "#e6eceb";
export const RED = "#ff3b30";

const st = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: "#fff" },

  // vùng giữa tự co theo màn hình
  middle: { flex: 1 },

  // list chiếm phần dư trong middle
  listWrap: { flex: 1, minHeight: 120, paddingTop:8 },

  appHeader: {
    width: "100%",
    backgroundColor: "#F0F3F5",
    padding: 0,
  },

  section: {
    backgroundColor: "#fff",
    marginHorizontal: 0,
    paddingHorizontal: 10,
    borderWidth: 0,
    borderColor: "transparent",
  },
  sectionTitle: {
    color: "#36C8CF",
    fontWeight: "400",
    marginBottom: 4,
    padding: 0,
  },
 sectionTitle2: {
    color: "#26282E99",
    fontWeight: "400",
    marginBottom: 4,
    padding: 0,
  },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
      backgroundColor: "#f3f5f6",
  },
  switchRow: { flexDirection: "row", alignItems: "center" },

  orderRow: { flexDirection: "row", justifyContent: "space-between" },
  boldDark: { fontWeight: "700", color: "#1d1d1f",fontSize: 12 },
  gray: { fontWeight: "400", color: "#26282E", fontSize: 12  },
  sky: { color: "#26282E", marginTop: 4, fontSize: 12 },
  graySmall: { color: "#26282E99", fontSize: 12 },
  Location: { color: "#FD7676", fontWeight: "700" },
  Location2:{ color: "#36C8CF", fontWeight: "400" },
  // List item
  itemDivider: { borderBottomWidth: 1, borderBottomColor: "#26282E99", borderStyle: "dashed"},
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 6,
    minHeight: 50,
  },
  itemImg: {
    width: 32,
    height: 32,
    borderRadius: 4,
    marginRight: 8,
    backgroundColor: "#eee",
  },
  itemName: {
    color: "#26282E",
    fontWeight: "400",
    fontSize: 12,
    lineHeight: 16,
  },
  itemBarcode: {
    color: "#26282E",
    marginTop: 2,
    fontWeight: "700",
    fontSize: 11,
    lineHeight: 14,
  },
  itemQtyLine: {
    marginTop: 2,
    fontSize: 11,
    lineHeight: 14,
    color: "#26282E",
  },

  metaLabelGreen: { color: GREEN, fontWeight: "600",fontSize:9},
      metaLabelRed: { color: RED, fontWeight: "600",fontSize:9 },
metaNumGreen: { color: GREEN, fontWeight: "700" },
  metaLabelBlack: { color: "#26282E", fontWeight: "600" },
  metaLabelOrange: { color: "#f39c12", fontWeight: "600",fontSize:9 },
  metaNumRed: { color: RED, fontWeight: "700" },
  metaNumYellow: { color: "#f39c12", fontWeight: "700" },
  itemRight: {
    width: 80,
    alignItems: "flex-end",
    justifyContent: "center",
    marginTop: 0,
  },
  pickRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
  },
  pickLabel: {
    color: GREEN,
    fontWeight: "600",
    fontSize: 16,
    marginRight: 4,
  },
  pickNumber: {
    color: RED,
    fontWeight: "700",
    fontSize: 16,
    fontVariant: ["tabular-nums"],
  },
  dateRow: {
    marginTop: 2,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
  },
  dateLabel: { color: "#ff7a70", fontWeight: "600", fontSize: 10, marginRight: 2 },
  dateValue: { color: RED, fontWeight: "500", fontSize: 13 },
  badgeDone: { borderRadius: 4, paddingVertical: 4, paddingHorizontal: 6 },
  badgeDoneText: { color: "#26282E99", fontWeight: "600", fontSize: 14 },

  // Current (picking)
  currentSlot: { minHeight: 90,  position: "relative", // 👈 cần để absolute con hoạt động
 },
  currentCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    paddingTop:5
  },
  currentImg: {
    width: 64,
    height: 64,
    borderRadius: 8,
    backgroundColor: "#eee",
  },
  currentBarcode: {
    color: "#1d1d1f",
    fontWeight: "700",
    fontSize: 16,
    lineHeight: 16,
    includeFontPadding: false,
  },
  currentName: {
    color: "#1d1d1f",
    fontWeight: "400",
    fontSize: 12,
    lineHeight: 18,
    marginTop: 2,
    flexShrink: 1,
    includeFontPadding: false,
  },
  currentNameClamp: {
    maxHeight: 36,
    overflow: "hidden",
  },
  currentRight: {
    alignItems: "flex-end",
    justifyContent: "center",
    minWidth: 96,
    paddingLeft: 8,
  },
  pickRowNow: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "flex-end",
  },
  pickLabelNow: { color: "#1A6634", fontWeight: "600", fontSize: 16 },
  pickNumberNow: {
    marginLeft: 6,
    fontWeight: "700",
    fontSize: 20,
    color: "red",
    fontVariant: ["tabular-nums"],
  },
  dateRowNow: { marginTop: 4, flexDirection: "row", alignItems: "baseline" },
  dateLabelNow: {
    color: "#ff7a70",
    fontWeight: "600",
    fontSize: 12,
    marginRight: 4,
  },
  dateValueNow: { color: "red", fontSize: 14, fontWeight: "700" },
  itemDone: {
    backgroundColor: "#bdc2d238",
  },
  // Inputs
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  inputBox: {
    borderColor: LIGHT,
    borderRadius: 4,
    paddingVertical: 1,
    backgroundColor: "#fff",
  },
  inputDisabled: {
    backgroundColor: "#f0f0f0",
    borderColor: "#d0d0d0",
  },

  // Footer absolute
footer: {
  position: "absolute",
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: "#fff",
  // đổi footer thành cột để có 2 hàng
  flexDirection: "column",
},
  footerInputs: {
  flexDirection: "row",
  alignItems: "center",
  padding:5,
},

footerActions: {
  flexDirection: "row",
  alignItems: "center",
},
btn: {
  flex: 1,              // mỗi nút chiếm đều chiều ngang
  justifyContent: "center",
  alignItems: "center",
    paddingVertical: 14,   // tăng độ dày nút

},
  btnPrimary: { backgroundColor: GREEN,borderWidth: 1, },
  btnOutline: { backgroundColor: "#fff", borderWidth: 1, borderColor: GREEN },
  btnWarming: { backgroundColor: "#EB273A",borderWidth: 1 },
  btnText: { fontWeight: "700", letterSpacing: -0.2, textAlign: "center", fontSize: 12, },
  btnTextOutline: { color: GREEN },
  btnTextOutlines: { color: "#fff" },

  // Bin UI
  binLink: { color: SKY, fontWeight: "700" },
 binBanner: {
  // ❌ bỏ marginBottom: 8,
  position: "absolute",
  left: 0,
  right: 0,
  bottom: 0,            // 👈 ghim đáy
  height: 28,           // 👈 cố định cao để tính paddingBottom
  backgroundColor: "#FFB400",
  alignItems: "center",
  justifyContent: "center", // căn giữa theo chiều dọc
},
  binBannerText: { color: "#000", fontWeight: "400" },
  binBannerCode: { letterSpacing: 1, fontWeight: "400" },
});

export default st;

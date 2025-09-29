// SrcSplitMasterStyle.ts
import { StyleSheet } from "react-native";

// === Palette ===
export const GREEN = "#1d7a44";
export const RED = "#FD7676";
export const SKY = "#31ADFF";
export const GREY_TEXT = "#666";
export const HEADER_BG = "#f0f3f4";
export const SEPARATOR = "#e6e6e6";

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 10,
    paddingHorizontal: 12,
    gap: 12,
    backgroundColor: "#fff",
  },
  rowSeparator: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: SEPARATOR,
  },
  leftCol: { flexShrink: 1, flexGrow: 1 },

  // 2 dòng xanh giống ảnh
  lineBlue: { color: SKY, fontSize: 14, fontWeight: "400" },
  boldBlue: { color: SKY, fontWeight: "400" },
  pipeBlue: { color: SKY },

  // (các style phụ nếu cần dùng tiếp sau này)
  codeLineWrap: { flexDirection: "row", alignItems: "center", flexWrap: "nowrap" },
  code: { fontWeight: "700", color: "#1d1d1f", fontSize: 14 },
  pipe: { color: "#8a8a8a", fontWeight: "400", marginHorizontal: 4 },
  spPrefix: { color: "#3b3b3b", fontWeight: "700" },
  spCount: { color: SKY, fontWeight: "700" },

  storeWrap: { marginTop: 4, flexDirection: "row", alignItems: "center", gap: 8 },
  store: { color: "#1d1d1f", fontSize: 14, maxWidth: "80%" },
  masterText: { color: RED },
  masterPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    backgroundColor: "#FFE9E9",
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#FFC9C9",
  },
  masterPillText: { fontSize: 10, fontWeight: "700", color: RED, letterSpacing: 0.4 },

  rightCol: { alignItems: "flex-end", minWidth: 140 },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 4 },
  metaRight: { color: GREY_TEXT, fontSize: 12, lineHeight: 16, textAlign: "right", maxWidth: 180 },

  codeLine: { fontSize: 14, color: "#1d1d1f" },
  metaLabel: { fontStyle: "italic", color: GREY_TEXT },

  // Accordion
  accordionWrapper: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: SEPARATOR,
  },
  header: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: HEADER_BG,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerLeft: { flexDirection: "row", alignItems: "center" },
  headerTitle: { fontWeight: "400", fontSize: 14 },
  headerRight: { flexDirection: "row", alignItems: "center", gap: 8 },
  headerCount: { fontWeight: "700", fontSize: 12 },
  sectionBody: { paddingVertical: 6, backgroundColor: "#fff" },

  sepText: { color: GREY_TEXT, fontWeight: "400" },
  spText: { fontWeight: "700" },
  rightText: { textAlign: "right", color: GREY_TEXT, fontSize: 13, lineHeight: 18 },
  italic: { fontStyle: "italic", color: GREY_TEXT },
  hint: { color: GREY_TEXT, paddingVertical: 10, fontStyle: "italic" },
    line: { fontWeight: "400" },
bold: { fontWeight: "700" },
});

export default styles;

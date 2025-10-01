// SrcPickingStyles.ts
import { StyleSheet } from "react-native";

const st = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },

  // Row / layout
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    paddingVertical: 10,
  },
  rowDashed: {
    borderBottomWidth: 1,
    borderStyle: "dashed",
    borderColor: "#9b9b9b",
  },
  leftCol: { flex: 1, minWidth: 0 },         // tránh xuống dòng SP
  rightCol: { alignItems: "flex-end", flexShrink: 0 },

  // Text
  topLine: { fontSize: 14, color: "#1d1d1f" },
  codeBold: { fontWeight: "700", color: "#26282E" },
  spValue: { fontWeight: "400", color: "#33B5C8" },
  store: { marginTop: 4, fontSize: 14, color: "#1d1d1f" },
  storeMaster: { color: "#EB273A", fontWeight: "400", fontSize: 12 },
  rightText: { textAlign: "right", color: "#4a4a4a", fontSize: 13 },

  // Accordion
  accordionWrapper: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#F0F3F5",
    paddingTop: 10,
  },
  header: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: "#f0f3f4",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerLeft: { flexDirection: "row", alignItems: "center", gap: 8 },
  headerTitle: { fontWeight: "700", fontSize: 14 },
  headerRight: { flexDirection: "row", alignItems: "center", gap: 6 },
  headerCount: { color: "#c0423d", fontWeight: "700", fontSize: 12 },
  sectionBody: { paddingVertical: 6, paddingHorizontal: 12, backgroundColor: "#fff" },

  // Chevron
  chevron: { transform: [{ rotate: "0deg" }] },
  chevronExpanded: { transform: [{ rotate: "180deg" }] },

  // Misc
  hint: { color: "#666", paddingVertical: 10, fontStyle: "italic" },
});

export default st;

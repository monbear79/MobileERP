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
rightCol: {
  alignItems: "flex-end",
  flexShrink: 1,     // ✅ cho phép co lại
  minWidth: 0,       // ✅ để Text bên trong cắt đuôi đúng
  maxWidth: "50%",   // ✅ hạn chế chiếm quá nhiều (tuỳ bạn, 45–55% đều được)
},

  // Text
  topLine: { fontSize: 14, color: "#1d1d1f" },
codeBold: {
  fontWeight: "700",
  color: "#26282E",
  flex: 1,          
  minWidth: 0,      
},  spValue: { fontWeight: "400", color: "#33B5C8", flexShrink: 0,fontSize: 12,marginTop: 4 },
  store: { marginTop: 4, fontSize: 12, color: "#1d1d1f",maxWidth: '70%' },
  storeMaster: { color: "#EB273A", fontWeight: "400", fontSize: 12 },
  rightText: { textAlign: "right", color: "#4a4a4a", fontSize: 13 },
    topLineRow: {
    flexDirection: "row",
    alignItems: "center",
    minWidth: 0,                
  },
 pipe: {
  marginTop: 4,
    marginHorizontal: 6,
    color: "#1d1d1f",
    flexShrink: 0,           
  },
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

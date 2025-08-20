// SrcPickingMap.tsx
import { useNavigation } from "@react-navigation/native";
import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  Switch,
} from "react-native";

type OrderBrief = {
  code: string;
  date: string;
  store: string;
  startAt: string;
  staff: string;
};

type ItemRow = {
  id: string;
  img: string;      // uri hoặc require cục bộ
  name: string;
  barcode: string;
  lineInfo: string; // “SL đơn: 27 | …”
  done?: boolean;   // hiện badge HOÀN TẤT
  pick?: number;    // số pick ở cột phải
  date?: string;    // “12/2/2026”
};

const GREEN = "#1d7a44";
const SKY = "#31ADFF";
const TEAL = "#4bb2a5";
const GREY = "#657786";
const LIGHT = "#e6eceb";
const BADGE_DONE = "#e8f5e9";
const BADGE_DONE_TEXT = "#2e7d32";
const RED = "#ff3b30";

const mockOrder: OrderBrief = {
  code: "DH00001",
  date: "12/12/2025",
  store: "Family Mart",
  startAt: "10/12/2025 11:12",
  staff: "Nguyễn Văn A | Nguyễn Thị B",
};

const mockList: ItemRow[] = [
  {
    id: "1",
    img: "https://www.easyhomefood.com/cdn/shop/files/12_908cd0d5-2efe-4d35-b69b-076d29f708e8.png?v=1736932669&width=480",
    name: "347 TPBVSX: Viên uống hỗ trợ bệnh tiểu đường Glucowel Bewel 45 viên",
    barcode: "4947316154347",
    lineInfo: "Số lượng đơn: 27 | Số lượng đã pick: 2 | Số lượng TỒI pick: 2",
    done: true,
  },
  {
    id: "2",
    img: "https://dummyimage.com/60x60/cccccc/000.png&text=%F0%9F%8D%8D",
    name: "347 TPBVSX: Viên uống hỗ trợ bệnh tiểu đường Glucowel Bewel 45 viên",
    barcode: "4947316154347",
    lineInfo: "Số lượng đơn: 12 | Số lượng đã pick: 2 | Số lượng TỒI pick: 2",
    pick: 18,
    date: "12/2/2026",
  },
  {
    id: "3",
    img: "https://dummyimage.com/60x60/cccccc/000.png&text=%F0%9F%8D%8D",
    name: "347 TPBVSX: Viên uống hỗ trợ bệnh tiểu đường Glucowel Bewel 45 viên",
    barcode: "4947316154347",
    lineInfo: "Số lượng đơn: 12 | Số lượng đã pick: 2 | Số lượng TỒI pick: 2",
    pick: 2,
    date: "12/2/2026",
  },
  {
    id: "4",
    img: "https://dummyimage.com/60x60/cccccc/000.png&text=%F0%9F%8D%8D",
    name: "347 TPBVSX: Viên uống hỗ trợ bệnh tiểu đường Glucowel Bewel 45 viên",
    barcode: "4947316154347",
    lineInfo: "Số lượng đơn: 12 | Số lượng đã pick: 2 | Số lượng TỒI pick: 2",
    pick: 1,
    date: "12/2/2026",
  },
  {
    id: "5",
    img: "https://dummyimage.com/60x60/cccccc/000.png&text=%F0%9F%8D%8D",
    name: "347 TPBVSX: Viên uống hỗ trợ bệnh tiểu đường Glucowel Bewel 45 viên",
    barcode: "4947316154347",
    lineInfo: "Số lượng đơn: 12 | Số lượng đã pick: 2 | Số lượng TỒI pick: 2",
    pick: 10,
    date: "12/2/2026",
  },
];

export default function SrcPickingLocation() {
  const [scanEach, setScanEach] = useState(false);
  const [qty, setQty] = useState("10");
  const current = useMemo(() => mockList[0], []);
  const navigation = useNavigation<any>();

  return (
    <View style={st.wrap}>
     

      <ScrollView contentContainerStyle={{ paddingBottom: 90 }}>
        {/* THÔNG TIN ĐƠN HÀNG */}
        <View style={st.section}>
          <View style={st.appHeader}>
            <Text style={st.sectionTitle}>1. THÔNG TIN ĐƠN HÀNG</Text>
          </View>
          <View style={st.orderRow}>
            <View style={{ flex: 1 }}>
              <Text style={st.boldDark}>
                {mockOrder.code} <Text style={st.gray}>| {mockOrder.date}</Text>
              </Text>
              <Text style={st.sky}>{mockOrder.store}</Text>
            </View>
            <View style={{ alignItems: "flex-end" }}>
              <Text style={[st.gray, { fontStyle: "italic" }]}>
                Bắt đầu: {mockOrder.startAt}
              </Text>
              <Text style={st.sky}>{mockOrder.staff}</Text>
            </View>
          </View>
        </View>

        {/* 1. SẢN PHẨM Ở VỊ TRÍ HIỆN TẠI */}
        <View style={st.section}>
          <View style={st.titleRow}>
            <Text style={st.sectionTitle}>
              1. SẢN PHẨM Ở VỊ TRÍ HIỆN TẠI <Text style={st.sky}>C.1.1</Text>
            </Text>
            <Text style={st.sectionTitle}>
              VỊ TRÍ TIẾP THEO <Text style={st.sky}>C.2.1</Text>
            </Text>
          </View>

          {mockList.map((it, idx) => (
            <View key={it.id} style={[st.itemRow, idx !== mockList.length - 1 && st.itemDivider]}>
              <Image source={{ uri: it.img }} style={st.itemImg} />
              <View style={{ flex: 1 }}>
                <Text style={st.itemName}  numberOfLines={1}
    ellipsizeMode="tail">{it.name}</Text>
                <Text style={st.itemBarcode}>{it.barcode}</Text>
                <Text style={st.itemLineInfo}>{it.lineInfo}</Text>
              </View>

              {/* Right status */}
              <View style={st.itemRight}>
                {it.done ? (
                  <View style={st.badgeDone}>
                    <Text style={st.badgeDoneText}>HOÀN TẤT</Text>
                  </View>
                ) : (
                  <>
                    <Text style={st.pickLabel}>PICK: <Text style={st.pickNumber}>{it.pick ?? 0}</Text></Text>
                    <Text style={st.pickDate}>Date: {it.date ?? "-"}</Text>
                  </>
                )}
              </View>
            </View>
          ))}
        </View>

        {/* 2. PICKING SẢN PHẨM */}
        <View style={st.section}>
          <View style={st.titleRow}>
            <Text style={st.sectionTitle}>2. PICKING SẢN PHẨM</Text>

            <View style={st.switchRow}>
              <Text style={st.graySmall}>Quét từng sản phẩm</Text>
              <Switch value={scanEach} onValueChange={setScanEach} thumbColor={"#fff"} trackColor={{ false: "#cfd8dc", true: "#9ad3c4" }} />
            </View>
          </View>

          <View style={st.currentCard}>
            <Image source={{ uri: current.img }} style={st.currentImg} />
            <View style={{ flex: 1 }}>
              <Text style={st.currentBarcode}>{current.barcode}</Text>
              <Text style={st.currentName}>{current.name}</Text>
            </View>
          </View>

          {/* Input code */}
          <View style={st.inputBox}>
            <TextInput
              placeholder="Nhập/Quét mã sản phẩm"
              placeholderTextColor="#9fb3c1"
              style={st.textInput}
              value={current.barcode}
            />
          </View>

          {/* Input qty */}
          <View style={st.inputBox}>
            <TextInput
              placeholder="Số lượng"
              placeholderTextColor="#9fb3c1"
              style={[st.textInput, { textAlign: "right" }]}
              keyboardType="number-pad"
              value={qty}
              onChangeText={setQty}
            />
          </View>
        </View>
      </ScrollView>

      {/* Footer buttons */}
      <View style={st.footer}>
        <TouchableOpacity style={[st.btn, st.btnOutline]}
          onPress={() => navigation.goBack()}

        >
          <Text style={[st.btnText, st.btnTextOutline]}>QUAY VỀ</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[st.btn, st.btnPrimary]}>
          <Text style={[st.btnText, { color: "#fff" }]}>XÁC NHẬN SỐ LƯỢNG</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: "#f3f5f6" },

   appHeader: {
    width: "100%",
    backgroundColor: "#F0F3F5",
  },
  ham: { width: 26, height: 3, backgroundColor: "#fff", marginBottom: 4 },
  appTitle: { color: "#fff", fontWeight: "800", letterSpacing: 0.5 },
  appSubtitle: {
    alignSelf: "flex-start",
    backgroundColor: "#cde9da",
    color: GREEN,
    paddingHorizontal: 6,
    paddingVertical: 2,
    fontSize: 12,
    borderRadius: 3,
    marginTop: 4,
  },

  section: {
    backgroundColor: "#fff",
    marginHorizontal: 10,
    marginTop: 10,
    borderRadius: 8,
    padding: 10,
    borderWidth: 1,
    borderColor: LIGHT,
  },
  sectionTitle: {
    color: "#26282E99",
    fontWeight: "400",
    marginBottom: 4,
    padding:0
 },
   titleRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },

  orderRow: { flexDirection: "row", justifyContent: "space-between" },
  boldDark: { fontWeight: "700", color: "#1d1d1f" },
  gray: { color: GREY },
  sky: { color: SKY, marginTop: 4 },
  graySmall: { color: GREY, fontSize: 12 },

  // list item
  itemRow: { flexDirection: "row", alignItems: "flex-start", paddingVertical: 10 },
  itemDivider: { borderBottomWidth: 1, borderBottomColor: LIGHT },
  itemImg: { width: 50, height: 70, borderRadius: 6, marginRight: 10 },
  itemName: { color: "#26282E", fontWeight: "400" },
  itemBarcode: { color: "#26282E", marginTop: 2, fontWeight: "700" },
  itemLineInfo: { color: "#26282E", marginTop: 2, fontSize: 12 },
  itemRight: { minWidth: 50, alignItems: "flex-end" },

  badgeDone: {  borderRadius: 6, paddingVertical: 20, paddingHorizontal: 10 },
  badgeDoneText: { color: "#26282E99", fontWeight: "600",fontSize: 20 },

  pickLabel: { color: GREY, fontWeight: "700", fontSize: 15, textAlign: "center" },
  pickNumber: { color: GREEN, fontWeight: "800" },
  pickDate: { color: GREY, fontSize: 12, marginTop: 4 },

  // switch
  switchRow: { flexDirection: "row", alignItems: "center", gap: 8 },

  // current card
  currentCard: { flexDirection: "row", gap: 12, alignItems: "center", paddingVertical: 8 },
  currentImg: { width: 74, height: 74, borderRadius: 8, backgroundColor: "#eee" },
  currentBarcode: { color: GREY, fontWeight: "700" },
  currentName: { color: "#1d1d1f", fontWeight: "700", marginTop: 4 },

  // inputs
  inputBox: {
    borderWidth: 1,
    borderColor: LIGHT,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginTop: 8,
    backgroundColor: "#fff",
  },
  textInput: { fontSize: 16, color: "#1d1d1f" },

  // footer
  footer: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: "row",
    gap: 10,
    padding: 10,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: LIGHT,
  },
  btn: { flex: 1, paddingVertical: 14, borderRadius: 6, alignItems: "center", justifyContent: "center" },
  btnPrimary: { backgroundColor: GREEN },
  btnOutline: { backgroundColor: "#fff", borderWidth: 1, borderColor: GREEN },
  btnText: { fontWeight: "700", letterSpacing: 0.2 },
  btnTextOutline: { color: GREEN },
  
});

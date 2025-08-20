// SrcPickingMap.tsx
import React, { useMemo, useState } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { Dropdown } from "react-native-element-dropdown";
import { ENUM_SCREEN_NAME } from "@/shared/enum/screen-name.enum";
import { useNavigation } from "@react-navigation/native";
import CCustomInput from "@/shared/components/C-CustomInput/CCustomInput";

type OrderBrief = {
  code: string;
  date: string;
  store: string;
  startAt: string;
  staff: string;
};

type Bin = {
  id: string;          // A.1.1
  arrow?: "left" | "right" | "up";
  disabled?: boolean;  // xám
  danger?: boolean;    // đỏ
};

const GREEN = "#1d7a44";
const DARK_GREEN = "#0f5c36";
const TEAL = "#4bb2a5";
const GREY = "#8391a1";
const LIGHT_BORDER = "#b8d7d0";
const SKY = "#31ADFF";
const RED = "#c0423d";
const BLACK = "#26282E"
const mockOrder: OrderBrief = {
  code: "DH00001",
  date: "12/12/2025",
  store: "Family Mart",
  startAt: "10/12/2025 11:12",
  staff: "Nguyễn Văn A | Nguyễn Thị B",
};

const mockBins: Bin[] = [
  { id: "A.1.1", arrow: "right", disabled: true },
  { id: "A.2.1", arrow: "right" },
  { id: "B.1.1", arrow: "right", danger: true },
  { id: "B.2.1", arrow: "right", disabled: true },
  { id: "B.2.2", arrow: "right", disabled: true },

  { id: "C.1.3", arrow: "left" },
  { id: "C.2.1", arrow: "left" },
  { id: "C.1.1", arrow: "left" },
  { id: "A.1.10", arrow: "left" },
  { id: "A.1.2", arrow: "left" }, // sẽ là selected

  { id: "A.2.1", arrow: "right" },
  { id: "A.2.1", arrow: "right" },
  { id: "A.2.1", arrow: "right" },
  { id: "A.2.1", arrow: "right" },
  { id: "A.2.1", arrow: "right" },

  { id: "A.2.1", arrow: "right" },
  { id: "A.2.1", arrow: "right" },
  { id: "A.2.1", arrow: "right" },
  { id: "A.2.1", arrow: "right" },
  { id: "A.2.1", arrow: "right" },
];

const CELL_PER_ROW = 5;

type Option = { label: string; value: string };

const SrcPickingMap = () => {
  const [modeAuto, setModeAuto] = useState(true);
  const [selected, setSelected] = useState<string>("A.1.2");

  const rows = useMemo(() => {
    const chunks: Bin[][] = [];
    for (let i = 0; i < mockBins.length; i += CELL_PER_ROW) {
      chunks.push(mockBins.slice(i, i + CELL_PER_ROW));
    }
    return chunks;
  }, []);

const warehouses: Option[] = [
  { label: "Kho 42", value: "42" },
  { label: "Kho 21", value: "21" },
];

const zones: Option[] = [
  { label: "KHU VỰC CHỨA HÀNG 1", value: "z1" },
  { label: "KHU VỰC CHỨA HÀNG 2", value: "z2" },
];

const floors: Option[] = [
  { label: "Tầng 1", value: "1" },
  { label: "Tầng 2", value: "2" },
];
const goNext = () => {
  navigation.navigate(ENUM_SCREEN_NAME.PICKING_LOCATION_SCREEN, {
    order: mockOrder,
    selectedBin: selected,
    filters: { warehouse: wh, zone, floor },
    mode: modeAuto ? "auto" : "manual",
  });
};
const [wh, setWh] = useState<Option>(warehouses[0]);
const [zone, setZone] = useState<Option>(zones[1]);
const [floor, setFloor] = useState<Option>(floors[0]);
const navigation = useNavigation<any>();
const [isFocusLocation, setIsFocusLocation] = useState(false);
const [isFocusShelfPosition, setIsFocusShelfPosition] = useState(false);
const [locationCode, setLocationCode] = useState<string>("");

const handleGetLoctionCodeInfo = (value: string) => {
  // TODO: gọi API lấy info vị trí
  setLocationCode(value?.trim());
};
  return (
    <View style={styles.wrap}>

      <View contentContainerStyle={{ paddingBottom: 20 }}>
        {/* Section 1: Thông tin đơn hàng */}

        <View>

        <View style={styles.section}>
          <View style={styles.appHeader}>
              <Text style={styles.sectionTitle}>1. THÔNG TIN ĐƠN HÀNG</Text>

          </View>

          <View style={styles.orderRow}>
            <View >
              <Text style={styles.boldBlack}>
                {mockOrder.code} <Text style={styles.gray}>| {mockOrder.date}</Text>
              </Text>
              <Text style={[styles.sky]}>{mockOrder.store}</Text>
              <View style={styles.linkRow}>
                <Text style={[styles.link]}>SẢN PHẨM CHƯA PICK</Text>
              </View>
            </View>

            <View style={{ alignItems: "flex-end" }}>
              <Text style={[styles.gray, { fontStyle: "italic" }]}>
                Bắt đầu: {mockOrder.startAt}
              </Text>
              <Text style={styles.sky}>{mockOrder.staff}</Text>
              <View style={styles.linkRightCol}>
                <Text style={styles.link}>SẢN PHẨM PICK CHƯA ĐỦ</Text>
                <Text style={styles.link}>SẢN PHẨM HOÀN TẤT</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Section 2: Sơ đồ quầy kệ */}
      <View style={styles.section}>
  <View style={styles.sectionHeaderBar}>
    <Text style={styles.sectionTitle}>2. SƠ ĐỒ QUẦY KỆ</Text>

    <View style={styles.modeSwitchRow}>
      <Radio
        checked={modeAuto}
        onPress={() => setModeAuto(true)}
        label="Tự động đề nghị chiến lược "
      />
      <Radio
        checked={!modeAuto}
        onPress={() => setModeAuto(false)}
        label="Bằng tay"
      />
    </View>
  </View>
<View style={styles.dropDown}>
  <View style={styles.dropDownRow}>
    <LabeledDropdown
      label="Kho hàng"
      data={warehouses}
      value={wh.value}
      onChange={(item: Option) => setWh(item)}
    />
    <LabeledDropdown
      label="Khu vực (zone)"
      data={zones}
      value={zone.value}
      onChange={(item: Option) => setZone(item)}
      flex={2} // ô giữa rộng hơn
    />
    <LabeledDropdown
      label="Tầng/Lầu"
      data={floors}
      value={floor.value}
      onChange={(item: Option) => setFloor(item)}
    />
  </View>
</View>



          {/* Grid bins */}
          <View style={styles.gridWrap}>
            {rows.map((r, idx) => (
              <View key={`r-${idx}`} style={styles.gridRow}>
                {r.map((b, j) => {
                  const isSelected = b.id === selected;
                  const stateStyle = b.disabled
                    ? styles.cellDisabled
                    : b.danger
                    ? styles.cellDanger
                    : isSelected
                    ? styles.cellSelected
                    : styles.cellNormal;
                  const textStyle = isSelected
                    ? styles.cellTextSelected
                    : b.disabled
                    ? styles.cellTextDisabled
                    : b.danger
                    ? styles.cellTextDanger
                    : styles.cellText;

                  return (
                    <TouchableOpacity
                      key={`${b.id}-${j}`}
                      activeOpacity={0.8}
                      onPress={() => !b.disabled && setSelected(b.id)}
                      style={[styles.cellBase, stateStyle]}
                    >
                      <Text style={textStyle}>{b.id}</Text>
                      {!!b.arrow && (
                        <Text style={[textStyle, { marginTop: 6 }]}>{b.arrow === "right" ? ">" : "<"}</Text>
                      )}
                    </TouchableOpacity>
                  );
                })}
              </View>
            ))}
          </View>

          {/* Box sản phẩm không có vị trí */}
          <View style={styles.noPosBox}>
            <Text style={styles.noPosCount}>03</Text>
            <Text style={styles.noPosText}> SẢN PHẨM KHÔNG CÓ VỊ TRÍ</Text>
          </View>

                  </View>
              
          {!modeAuto && (
  <View style={styles.manualRow}>
    <View style={{ flex: 1 }}>
      <CCustomInput
        showSoftInputOnFocus={false}
        selectTextOnFocus={true}
        requestFocus={isFocusLocation}
        isFocus={isFocusShelfPosition}
        value={locationCode}
        onBlurValue={(value: string) => handleGetLoctionCodeInfo(value)}
        height={44}
        label="Nhập hoặc quét mã VỊ TRÍ"
        showScanButton={true}
      />
    </View>

   
  </View>
)}
        </View>

        {/* Footer buttons */}
        <View style={styles.footerBtns}>
       <TouchableOpacity
  style={[styles.btn, styles.btnOutline]}
  onPress={() => navigation.goBack()}
>
  <Text style={[styles.btnText, styles.btnTextOutline]}>QUAY VỀ</Text>
</TouchableOpacity>
          <TouchableOpacity style={[styles.btn, styles.btnPrimary]}  onPress={goNext}  >
            <Text style={[styles.btnText, { color: "#fff" }]}>TIẾP TỤC PICK HÀNG</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const Radio = ({ checked, onPress, label }: { checked: boolean; onPress: () => void; label: string }) => {
  return (
    <TouchableOpacity style={styles.radioWrap} onPress={onPress} activeOpacity={0.7}>
      <View style={[styles.radioOuter, checked && { borderColor: GREEN }]}>
        {checked && <View style={styles.radioInner} />}
      </View>
      <Text style={styles.radioLabel}>{label}</Text>
    </TouchableOpacity>
  );
};
const LabeledDropdown = ({
  label,
  data,
  value,
  onChange,
  flex = 1,
}: {
  label: string;
  data: Option[];
  value: string;                   // value hiện tại (theo valueField)
  onChange: (item: Option) => void;
  flex?: number;
}) => {
  return (
    <View style={[styles.ddField, { flex }]}>
      <Text style={styles.ddLabel}>{label}</Text>

      <Dropdown
        style={styles.ddInput}
        containerStyle={styles.ddMenu}
        itemTextStyle={styles.ddItemText}
        selectedTextStyle={styles.ddValue}
        placeholderStyle={styles.ddPlaceholder}
        iconStyle={styles.ddIcon}
        data={data}
        labelField="label"
        valueField="value"
        value={value}
        placeholder=" "
        maxHeight={240}
        renderRightIcon={() => <Text style={styles.ddChev}>{"\u25BE"}</Text>}
        onChange={(item: Option) => onChange(item)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { flex:1,margin: 0,padding:0, backgroundColor: "#fff" },
manualRow: {
  flexDirection: "row",
  alignItems: "flex-end",
  gap: 10,
  marginHorizontal: 10,
  marginTop: 10,
},

cameraBtn: {
  width: 60,
  height: 60,
  borderRadius: 8,
  backgroundColor: GREEN,
  alignItems: "center",
  justifyContent: "center",
},

cameraIcon: {
  fontSize: 22,
  color: "#fff",
  fontWeight: "700",
},

  // ===== Header App =====
  appHeader: {
    width: "100%",
    backgroundColor: "#F0F3F5",
  },
  hamburger: {
    width: 26,
    height: 3,
    backgroundColor: "#fff",
    marginBottom: 4,
    
  },
  appTitle: {
    color: "#fff",
    fontWeight: "800",
    letterSpacing: 0.5,
    
  },
  appSubtitle: {
    alignSelf: "flex-start",
    backgroundColor: "#cde9da",
    color: DARK_GREEN,
    paddingHorizontal: 6,
    paddingVertical: 2,
    fontSize: 12,
    borderRadius: 3,
    marginTop: 4,
    
  },

  // ===== Section =====
  section: {
    backgroundColor: "#fff",
    marginHorizontal: 0,
    marginTop: 0,
    borderRadius: 6,
    padding: 10,
    paddingBottom: 0,
    borderWidth: 1,
    borderColor: "#fff",
    
  },
  sectionTitle: {
    color: "#26282E99",
    fontWeight: "400",
    marginBottom: 4,
    padding:0
 },

  // ===== Order brief =====
  orderRow: {
    marginTop: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    margin: 0,
    padding: 0
  },
  boldBlack: { fontWeight: "700", color: "#1d1d1f" },
  gray: { color: "#666" },
  sky: { color: BLACK, marginTop: 4 },
  linkRow: { marginTop: 8 },
  linkRightCol: { marginTop: 8, alignItems: "flex-end" },
  link: { color: SKY, textDecorationLine: "none", marginTop: 2,fontSize: 12,fontWeight:"400" },

  // ===== Section 2 header row =====
  sectionHeaderRow: {},
  modeSwitch: {
    flexDirection: "row",
    alignItems: "center",
    gap: 18,
    marginTop: 8,
    marginBottom: 8,
  },

  // ===== Radio =====
  radioOuter: {
    width: 16,
    height: 16,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: GREY,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 6,
  },
  radioInner: { width: 8, height: 8, borderRadius: 8, backgroundColor: GREEN },

  // ===== Grid =====
  gridWrap: { marginTop: 6, paddingTop:10 ,paddingHorizontal:8,   backgroundColor: "#F0F3F5",
 },
  gridRow: { flexDirection: "row", gap: 10, marginBottom: 10, justifyContent: "space-between" },
  cellBase: {
    flex: 1,
    minHeight: 70,
    borderWidth: 1,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 6,
  },
  cellNormal: {
    backgroundColor: "#fff",
    borderColor: LIGHT_BORDER,
  },
  cellDisabled: {
    backgroundColor: "#e8eef0",
    borderColor: LIGHT_BORDER,
  },
  cellDanger: {
    backgroundColor: "#ffecee",
    borderColor: "#f3a6ac",
  },
  cellSelected: {
    backgroundColor: DARK_GREEN,
    borderColor: DARK_GREEN,
  },

  cellText: { color: "#3c4c55", fontWeight: "600" },
  cellTextDisabled: { color: "#9aa9b1", fontWeight: "600" },
  cellTextDanger: { color: RED, fontWeight: "700" },
  cellTextSelected: { color: "#fff", fontWeight: "700" },

  // ===== No position box =====
  noPosBox: {
    marginTop: 8,
    borderWidth: 1,
    borderColor: LIGHT_BORDER,
    borderRadius: 8,
    backgroundColor: "#fff",
    paddingVertical: 14,
    alignItems: "center",
  },
  noPosCount: { color: RED, fontWeight: "700" },
  noPosText: { color: GREY },

  // ===== Footer buttons =====
  footerBtns: {
    flexDirection: "row",
    gap: 10,
    marginTop: 12,
    marginHorizontal: 10,
  },
  btn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  btnOutline: {
    borderWidth: 1,
    borderColor: GREEN,
    backgroundColor: "#fff",
  },
  btnPrimary: {
    backgroundColor: GREEN,
  },
  btnText: {
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  btnTextOutline: {
    color: GREEN,
  },
  // Thay vì appHeader, dùng bar chung cho cả tiêu đề + radio
sectionHeaderBar: {
  backgroundColor: "#F0F3F5",
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "space-between",
  paddingHorizontal: 0,
  paddingVertical: 6,
  borderRadius: 4,

},



modeSwitchRow: {
  flexDirection: "row",
  alignItems: "center",
  flexShrink: 1,      // để text radio co giãn thay vì tràn
},

// Tạo khoảng cách giữa 2 radio mà không cần 'gap'
radioWrap: {
  flexDirection: "row",
  alignItems: "center",
  marginRight: 9,    // radio đầu có khoảng cách với radio sau
},

radioLabel: {
  color: "#34495e",
  fontSize: 10,
  flexShrink: 1,      // cho phép label co khi không gian hẹp
},
dropDown: { margin: 0, paddingTop: 5 },
dropDownRow: {
  flexDirection: "row",
  alignItems: "flex-end",
  margin: 0,
  padding: 0,
  // nếu RN chưa hỗ trợ columnGap, bỏ dòng dưới và thêm marginRight cho ddField (trừ ô cuối)
  columnGap: 10,
},
ddField: { minWidth: 0, margin: 0, padding: 0 },
ddLabel: { color: "#6B7280", fontSize: 12, marginBottom: 4 },

// khung hiển thị
ddInput: {
  minHeight: 40,
  borderWidth: 1,
  borderColor: "#D1D5DB",
  borderRadius: 6,
  paddingHorizontal: 12,
  backgroundColor: "#fff",
  margin: 0,
  padding: 0,
},
// menu dropdown
ddMenu: {
  borderWidth: 1,
  borderColor: "#E5E7EB",
  borderRadius: 6,
},
ddItemText: { fontSize: 14, color: "#111827" },

// text trong khung (đã chọn)
ddValue: {
  fontSize: 12,
  color: "#111827",
  margin: 0,
  padding: 0,
},
// placeholder (để trống một khoảng, giống input rỗng)
ddPlaceholder: {
  fontSize: 14,
  color: "#9CA3AF",
  margin: 0,
  padding: 0,
},
// icon ▼ của thư viện (ta vẫn renderRightIcon riêng)
ddIcon: { width: 0, height: 0 },

// icon ▼ tự vẽ
ddChev: { marginLeft: 8, fontSize: 14, color: "#9CA3AF" },


});

export default SrcPickingMap;
// import React from 'react'
// import { Text, View } from 'react-native'

// const SrcPickingMap = () => {
//   return (
// <View>
//   <Text>asdad</Text>
// </View>  )
// }

// export default SrcPickingMap
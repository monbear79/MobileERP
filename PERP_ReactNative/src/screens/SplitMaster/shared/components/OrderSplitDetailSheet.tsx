// src/screens/split/components/OrderSplitDetailSheet.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { s, vs, font } from "@/shared/utils/scale";
import CCustomInput from "@/shared/components/C-CustomInput/CCustomInput";
import type { ImageSourcePropType } from "react-native";

type DetailData = {
  so: string;
  clientName?: string;
  productName: string;
  barcode: string;
  imageThumb?: string;
  confirmedQty: number; // SL đơn
  remainQty: number;    // SL còn
    isNew?: boolean;                 // 👈 nhận cờ

};

type Props = {
  visible: boolean;
  data: DetailData | null | undefined;
  onClose: () => void;
  onNext?: () => void;
  onSubmitShare?: (qty: number) => void;
    newBadgeSource?: ImageSourcePropType;  // 👈 ảnh nhãn NEW (tuỳ chọn)

};

const GREEN = "#1d7a44";
const RED   = "#E53935";
const DEFAULT_NEW_BADGE = require("@/assets/images/new.png"); // 🔁 đổi path theo dự án

const OrderSplitDetailSheet: React.FC<Props> = ({
  visible,
  data,
  onClose,
  onNext,
  onSubmitShare,
  newBadgeSource
}) => {
  const [qty, setQty] = useState<string>("");
  
useEffect(() => {
  if (visible && data) {
    // prefll = số còn, để user sửa nếu muốn
    setQty(String(Number(data.remainQty ?? 0)));
  }
}, [visible, data?.barcode, data?.remainQty]);

  if (!visible || !data) return null;

const suggested = String(Number(data.remainQty ?? 0));
  
const handleNext = () => {
  const v = qty.trim() === "" ? Number(suggested) : Number(qty) || 0;
  onSubmitShare?.(v);   // <-- gửi v để làm Quantity
  onNext?.();
};


  return (
    <KeyboardAvoidingView
      style={StyleSheet.absoluteFill}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      {/* lớp làm mờ toàn màn hình */}
      <View style={styles.dim} />

      {/* bottom sheet */}
      <View style={styles.sheet}>
        {/* tiêu đề trên: SO | ClientName */}
        <View style={styles.titleWrap}>
          <View style={styles.titleDivider} />
          <Text style={styles.topTitle} numberOfLines={1}>
            {data.so}
            {data.clientName ? ` | ${data.clientName}` : ""}
          </Text>
          <View style={styles.titleDivider} />
        </View>

        {/* dòng ảnh + SL */}
{/* dòng ảnh + SL + NEW ở phải */}
<View style={styles.headWrap}>
  <View style={styles.headRow}>
    <Image
      source={{ uri: data.imageThumb || "https://via.placeholder.com/60x60.png" }}
      style={styles.bigThumb}
    />
    <View style={styles.qtyCol}>
      <Text style={styles.qtyOk}>
        SL đơn : <Text style={styles.qtyOkNum}>{data.confirmedQty}</Text>
      </Text>
      <Text style={styles.qtyRemain}>
        SL còn : <Text style={styles.qtyRemainNum}>{data.remainQty}</Text>
      </Text>
    </View>
  </View>

  {data.isNew && (
    <Image
      source={newBadgeSource ?? DEFAULT_NEW_BADGE}
      style={styles.newBadgeAbs}   
    />
  )}
</View>

<View style={styles.nameRow}>
  <Text
    style={[styles.name, data.isNew && styles.newText]}
    numberOfLines={1}
  >
    {data.productName}
  </Text>
</View>

    {/* barcode */}
    <Text style={[styles.barcode, data.isNew && styles.newText]}>
      {data.barcode}
    </Text>


       {/* input số lượng chia */}
<View style={styles.fieldRow}>
  <Text style={styles.fieldLabel}>SỐ LƯỢNG CHIA</Text>
   <View style={{ width: s(220) }}>
    <CCustomInput
      label=""                 
      height={44}
     showSoftInputOnFocus={true}
      value={qty}
      placeholder={suggested}      
      isNumber                 
      keyboardType="number-pad"
     textAlign="center"         
      showScanButton={false}
      showClearButton={false}
      editable
      onChangeValue={(v) => setQty(v)}
      returnKeyType="done"
      blurOnSubmit
      onSubmitEditing={() => handleNext()}
    />
  </View>
</View>


        {/* actions */}
        <View style={styles.actions}>
          <TouchableOpacity style={[styles.btn, styles.btnBack]} onPress={onClose}>
            <Text style={[styles.btnText, { color: GREEN }]}>QUAY VỀ</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.btn, styles.btnPrimary]} onPress={handleNext}>
            <Text style={[styles.btnText, { color: "#fff" }]}>
              SẢN PHẨM TIẾP THEO  ›› 
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  dim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#BDC2D266",
  },
  sheet: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "#fff",
    borderTopLeftRadius: s(8),
    borderTopRightRadius: s(8),
    paddingHorizontal: s(16),
    paddingTop: vs(10),
    paddingBottom: vs(18),
    elevation: 24,
  },

  /* Title */
  titleWrap: { alignItems: "center", marginBottom: vs(8) },
  topTitle: {
    color: GREEN,
    fontWeight: "800",
    fontSize: font(15),
    textAlign: "center",
    paddingVertical: vs(4),
  },
  titleDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: GREEN,
    opacity: 0.7,
    alignSelf: "stretch",
  },

  name: {
    color: "#26282E",
    fontWeight: "400",
    maxWidth: "85%",
    textAlign: "center",
  },
  barcode: {
    color: "#26282E",
    fontWeight: "800",
    fontSize: font(12),
    textAlign: "center",
    marginTop: vs(2),
  },
  newText: { color: "#EB273A", fontWeight: "700" },   // 👈 tô đỏ
  newBadge: {
    width: s(66),
    height: vs(46),
    resizeMode: "contain",
    marginLeft: s(6),
  },
  /* Header row */
headWrap: {
  position: "relative",
  marginTop: vs(4),
  paddingRight: s(76),   // chừa chỗ cho badge (≈ width badge + margin)
  alignItems: "center",
  justifyContent: "center",
},

/* Hàng chính giữa: ảnh + SL */
headRow: {
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "center",
},

/* Nhãn NEW ở mép phải headRow */
newBadgeAbs: {
  position: "absolute",
  right: 50,
  top: 0,                // muốn canh giữa dọc: dùng top: "50%", transform: [{ translateY: -vs(23) }]
  width: s(76),
  height: vs(76),
  resizeMode: "contain",
},

/* nameRow chỉ để text ở giữa */
nameRow: {
  marginTop: vs(8),
  alignItems: "center",
  justifyContent: "center",
},
  bigThumb: {
    width: s(56),
    height: s(56),
    borderRadius: s(6),
    backgroundColor: "#eee",
  },
  qtyCol: {
    // KHÔNG dùng flex:1 để nó không giãn hết chiều ngang
    marginLeft: s(10),
  },



  qtyOk: { color: GREEN, fontWeight: "700", fontSize: font(13) },
  qtyOkNum: { color: GREEN, fontWeight: "800" },
  qtyRemain: { color: "#31ADFF", fontWeight: "700", fontSize: font(13), marginTop: 2 },
  qtyRemainNum: { color: "#FD7676", fontWeight: "800" },

  /* Product text */


  /* Field */
   fieldRow: {
    marginTop: vs(12),
    flexDirection: "row",
    alignItems: "center",
        justifyContent: "center",   // ⬅️ căn giữa cả cụm label + input

  },
  fieldLabel: {
    color: "#0F172A",
    fontWeight: "800",
    marginRight: s(12),
  },

  // Input nằm cùng hàng, chiếm phần còn lại
  inputInline: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    backgroundColor: "#FFFFFF",
    borderRadius: s(2),
    paddingHorizontal: s(14),
    paddingVertical: vs(3   ),
    fontWeight: "800",
    fontSize: font(15),
    textAlign: "right",
  },

  /* Actions */
  actions: { flexDirection: "row", marginTop: vs(14) },
  btn: {
    flex: 1,
    paddingVertical: vs(14),
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
  },
  btnBack: {
    backgroundColor: "#fff",
    borderColor: GREEN,
  },
  btnPrimary: {
    backgroundColor: GREEN,
    borderColor: GREEN,
  },
  btnText: { fontWeight: "900", fontSize: font(13), letterSpacing: 0.3 },
});

export default OrderSplitDetailSheet;

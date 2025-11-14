// src/screens/split/components/OrderSplitDetailSheet.tsx
import React, { useEffect, useState, useRef, useCallback } from "react";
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
import CLoading from "@/shared/components/C-Loading/C-Loading";

type DetailData = {
  so: string;
  clientName?: string;
  productName: string;
  barcode: string;
  imageThumb?: string;
  confirmedQty: number;
  remainQty: number;
  quantity?: number;     // <-- thêm quantity vào data
  isNew?: boolean;
};

type Props = {
  visible: boolean;
  data: DetailData | null | undefined;
  onClose: () => void;
  onNext?: () => void;
  onSubmitShare?: (qty: number) => void;
  newBadgeSource?: ImageSourcePropType;
};

const GREEN = "#1d7a44";
const RED = "#E53935";
const ORANGE = "#FF8C00"; // màu chữ cho sản phẩm 'đã chia'
const DEFAULT_NEW_BADGE = require("@/assets/images/new.png");

const OrderSplitDetailSheet: React.FC<Props> = ({
  visible,
  data,
  onClose,
  onNext,
  onSubmitShare,
  newBadgeSource
}) => {
  const [qty, setQty] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const qtyRef = useRef<TextInput>(null);

  // Khi mở sheet, khởi tạo giá trị input bằng `data.quantity` nếu có,
  // nếu không có thì fallback sang remainQty (như trước).
  useEffect(() => {
    if (visible && data) {
      const initial = Number.isFinite(Number(data.quantity)) ? Number(data.quantity) : Number(data.remainQty ?? 0);
      setQty(String(initial));
    }
  }, [visible, data?.barcode, data?.remainQty, data?.quantity]);

  if (!visible || !data) return null;

  const suggested = String(Number(data.remainQty ?? 0));
  const currentQuantity = Number(data.quantity ?? 0);
  const isSplit = currentQuantity !== 0; // nếu quantity != 0 => đã chia

const handleNext = async () => {
  const v = qty.trim() === "" ? Number(suggested) : Number(qty) || 0;
  try {
    setSubmitting(true);

    // gọi onSubmitShare (sync hoặc promise)
    let r1: any = undefined;
    if (typeof onSubmitShare === "function") {
      r1 = onSubmitShare(v);
      if (r1 && typeof r1.then === "function") {
        r1 = await r1;
      }
    }

    // Nếu onSubmitShare trả đúng `false` (nghĩa là lỗi / không thành công) thì dừng,
    // giữ nguyên sheet và focus back vào input để user sửa.
    if (r1 === false) {
      try { qtyRef.current?.focus(); } catch { /* ignore */ }
      return;
    }

    // còn không thì tiếp tục gọi onNext như cũ
    const r2: any = onNext?.();
    if (r2 && typeof r2.then === "function") { await r2; }
  } finally {
    setSubmitting(false);
  }
};


  return (

    <KeyboardAvoidingView
      style={StyleSheet.absoluteFill}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <CLoading loading={submitting} />
      <View style={styles.dim} />
      <View style={styles.sheet}>
        <View style={styles.titleWrap}>
          <View style={styles.titleDivider} />
          <Text style={styles.topTitle} numberOfLines={1}>
            {data.so}
            {data.clientName ? ` | ${data.clientName}` : ""}
          </Text>
          <View style={styles.titleDivider} />
        </View>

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
            {/* CCustomInput: mình truyền textStyle & placeholderTextColor để đổi màu chữ.
                Nếu trong project CCustomInput không nhận textStyle, bạn có thể đổi
                thành TextInput thuần theo ví dụ bên dưới. */}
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
              selectTextOnFocus
              // phong cách chữ số đã chia -> màu cam
              colorText={isSplit ? ORANGE : undefined}
            />
            {/* Nếu CCustomInput KHÔNG hỗ trợ textStyle/placeholderTextColor,
                thay bằng TextInput như dưới (bỏ comment) và xóa CCustomInput ở trên.
            <TextInput
              ref={qtyRef}
              value={qty}
              onChangeText={setQty}
              keyboardType="number-pad"
              style={[styles.inputInline, { color: isSplit ? ORANGE : "#0F172A" }]}
              placeholder={suggested}
              placeholderTextColor={isSplit ? ORANGE : "#9CA3AF"}
              returnKeyType="done"
              onSubmitEditing={() => handleNext()}
              selectTextOnFocus
            />
            */}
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
    top: 0,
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
    marginLeft: s(10),
  },

  qtyOk: { color: GREEN, fontWeight: "700", fontSize: font(13) },
  qtyOkNum: { color: GREEN, fontWeight: "800" },
  qtyRemain: { color: "#31ADFF", fontWeight: "700", fontSize: font(13), marginTop: 2 },
  qtyRemainNum: { color: "#FD7676", fontWeight: "800" },

  /* Field */
  fieldRow: {
    marginTop: vs(12),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  fieldLabel: {
    color: "#0F172A",
    fontWeight: "800",
    marginRight: s(12),
  },

  inputInline: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    backgroundColor: "#FFFFFF",
    borderRadius: s(2),
    paddingHorizontal: s(14),
    paddingVertical: vs(3),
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

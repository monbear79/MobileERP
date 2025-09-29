import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  ViewStyle,
} from "react-native";
import CCustomInput from "@/shared/components/C-CustomInput/CCustomInput";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { faQrcode } from "@fortawesome/free-solid-svg-icons/faQrcode";
const GREEN = "#1d7a44";
const RED = "#E53935";

type Variant = "split" | "replace" | "orderSplit";

type Props = {
  variant?: Variant;                 // "split" | "replace" | "orderSplit" (default: "split")
  onChangeVariant?: (v: Variant) => void; // ⬅️ NEW: cho phép component gợi ý đổi variant cho cha

  title?: string;
  hideTitle?: boolean;
  // input
  value: string;
  onChangeValue: (v: string) => void;
  onBlurValue?: (v: string) => void;
  requestFocus?: boolean;
  isFocus?: boolean;
  placeholder?: string;
  inputHeight?: number;

  // actions
  onBack?: () => void;
  onSubmit?: () => void;
  onInputEnter?: () => void;
  disableSubmit?: boolean;
  loadingSubmit?: boolean;

  // labels
  backLabel?: string;
  submitLabel?: string;

  // layout
  containerStyle?: ViewStyle;
  tiny?: boolean;

  // after-success group
  showSuccessGroup?: boolean;
  onSuccessBack?: () => void;
  onSuccessGoProducts?: () => void;
  onSuccessGoOrders?: () => void;
  successBackLabel?: string;
  successProductsLabel?: string;
  successOrdersLabel?: string;

  // header & banner chỉ dùng cho variant="replace"
  topTitle?: string;                 // "DH0001 | CỬA HÀNG …"
  currentCaseMask?: string | number; // "050012"
};

const ScanActionBox: React.FC<Props> = ({
  variant = "split",
  onChangeVariant,

  title,
  value,
  onChangeValue,
  onBlurValue,
  requestFocus,
  isFocus,
  placeholder,
  inputHeight,
  onBack,
  onSubmit,
  onInputEnter,
  disableSubmit,
  loadingSubmit,
  backLabel = "QUAY VỀ",
  submitLabel = "HOÀN TẤT",
  containerStyle,
  tiny,
  hideTitle = false,
  showSuccessGroup = false,
  onSuccessBack,
  onSuccessGoProducts,
  onSuccessGoOrders,
  successBackLabel = "QUAY VỀ",
  successProductsLabel = "SẢN PHẨM",
  successOrdersLabel = "ĐƠN HÀNG",

  topTitle,
  currentCaseMask,
}) => {
  const isReplace = variant === "replace";
  const isOrderSplit = variant === "orderSplit";
  const h = inputHeight ?? (tiny ? 56 : 62);

  // Mặc định title/placeholder theo variant
  const effectiveTitle =
    title ?? (isOrderSplit ? "QUÉT ĐƠN HÀNG CẦN CHIA" : "QUÉT SẢN PHẨM CẦN CHIA");

  const effectivePlaceholder =
    placeholder ?? (isOrderSplit ? "Nhập hoặc quét mã ĐƠN HÀNG" : "Nhập hoặc quét mã vị trí");

  // Khi showSuccessGroup: bỏ bg + padding
  const wrapStyle = [
    st.wrap,
    showSuccessGroup && {
      backgroundColor: "transparent",
      paddingHorizontal: 0,
      paddingBottom: 0,
    },
    containerStyle,
  ];

  // ⬇️ Handler fallback: nếu không truyền onSuccessGoOrders thì tự đề nghị đổi variant
  const handleGoOrders = () => {
    if (onSuccessGoOrders) {
      onSuccessGoOrders();
    } else {
      onChangeVariant?.("orderSplit");
    }
  };

  return (
    <View style={wrapStyle}>
      {/* Header & Divider chỉ cho replace */}
      {isReplace && !!topTitle && !showSuccessGroup && (
        <>
          <Text style={st.topTitle} numberOfLines={2}>{topTitle}</Text>
          <View style={st.topDivider} />
        </>
      )}

      {/* Banner thùng hiện tại chỉ cho replace */}
      {isReplace && !!currentCaseMask && !showSuccessGroup && (
        <View style={st.caseBanner}>
          <Text style={st.caseBannerText}>
            THÙNG HÀNG HIỆN TẠI : {String(currentCaseMask)}
          </Text>
        </View>
      )}

      {/* Form scan */}
      {!showSuccessGroup && (
        <>
          {!hideTitle && <Text style={st.title}>{effectiveTitle}</Text>}

          <View style={st.inputRow}>
            <CCustomInput
              showSoftInputOnFocus={true}
              selectTextOnFocus
              requestFocus={requestFocus}
              isFocus={isFocus}
              value={value}
              onChangeValue={onChangeValue}
              onBlurValue={onBlurValue}
              height={h}
              showScanButton
              label=""
              placeholder={effectivePlaceholder}
              returnKeyType="done"
              blurOnSubmit={false}
              onSubmitEditing={onInputEnter}
              onKeyPress={(e: any) => {
                if (e?.nativeEvent?.key === "Enter") {
                  onInputEnter?.();
                }
              }}
            />
          </View>

          <View style={st.btnRow}>
            <TouchableOpacity
              onPress={onBack}
              activeOpacity={0.7}
              style={[st.btn, st.btnOutline]}
            >
              <Text style={[st.btnText, st.btnTextOutline]}>{backLabel}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={onSubmit}
              activeOpacity={0.7}
              disabled={disableSubmit || loadingSubmit}
              style={[
                st.btn,
                st.btnSolid,
                (disableSubmit || loadingSubmit) && { opacity: 0.6 },
              ]}
            >
              {loadingSubmit ? (
                <ActivityIndicator />
              ) : (
                <Text style={[st.btnText, st.btnTextSolid]}>{submitLabel}</Text>
              )}
            </TouchableOpacity>
          </View>
        </>
      )}

      {/* Group sau hoàn tất */}
      {showSuccessGroup && (
        <View style={st.groupRow}>
          <TouchableOpacity
            onPress={onSuccessBack}
            activeOpacity={1}
            style={[st.groupBtn, st.groupBack]}
          >
            <Text style={[st.groupText, st.groupTextBack]}>
              {successBackLabel}
            </Text>
          </TouchableOpacity>

          {/* SẢN PHẨM */}
<TouchableOpacity
  activeOpacity={1}
  onPress={onSuccessGoProducts}
  style={[st.groupBtn, st.groupProducts]}
>
  <View style={st.groupBtnCol}>
    <FontAwesomeIcon icon={faQrcode} size={20} color="#fff" style={st.iconTop} />
    <Text style={[st.groupText, st.groupTextSolid]}>
      {successProductsLabel}
    </Text>
  </View>
</TouchableOpacity>

{/* ĐƠN HÀNG */}
<TouchableOpacity
  activeOpacity={1}
  onPress={handleGoOrders}
  style={[st.groupBtn, st.groupOrders]}
>
  <View style={st.groupBtnCol}>
    <FontAwesomeIcon icon={faQrcode} size={20} color="#fff" style={st.iconTop} />
    <Text style={[st.groupText, st.groupTextSolid]}>
      {successOrdersLabel}
    </Text>
  </View>
</TouchableOpacity>

        </View>
      )}
    </View>
  );
};

export default ScanActionBox;

const st = StyleSheet.create({
  wrap: { backgroundColor: "#fff", paddingHorizontal: 16, paddingBottom: 12 },

  // header for replace
  topTitle: {
    textAlign: "center",
    fontWeight: "700",
    fontSize: 14,
    color: GREEN,
    marginTop: 8,
  },
    groupBtnContent: { flexDirection: "row", alignItems: "center" },
  iconGap: { marginRight: 6 },
    groupBtnCol: {
    alignItems: "center",
    justifyContent: "center",
  },
  iconTop: {
    marginBottom: 4, // tạo khoảng cách giữa icon và text
  },
  topDivider: {
    height: 2,
    backgroundColor: GREEN,
    opacity: 0.35,
    marginTop: 6,
    marginBottom: 6,
  },
  caseBanner: {
    backgroundColor: "#FFB300",
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 2,
    marginBottom: 8,
  },
  caseBannerText: { color: "#26282e63", fontWeight: "700", fontSize: 12 },

  // common
  title: {
    textAlign: "center",
    fontWeight: "700",
    fontSize: 16,
    color: GREEN,
    marginTop: 8,
    marginBottom: 12,
    textTransform: "uppercase",
    textDecorationLine: "underline",
  },
  inputRow: { marginBottom: 14 },
  btnRow: { flexDirection: "row" },
  btn: {
    flex: 1,
    height: 50,
    borderRadius: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  btnOutline: { borderWidth: 1, borderColor: GREEN, backgroundColor: "#fff" },
  btnSolid: { backgroundColor: GREEN },
  btnText: { fontSize: 16, fontWeight: "700" },
  btnTextOutline: { color: GREEN },
  btnTextSolid: { color: "#fff" },

  // success group
  groupRow: {
    flexDirection: "row",
    borderWidth: 1,
    borderColor: GREEN,
    borderRadius: 1,
    overflow: "hidden",
    height: 46,
  },
  groupBtn: { flex: 1, alignItems: "center", justifyContent: "center" },
  groupBack: { backgroundColor: "#fff" },
  groupText: { fontSize: 14, fontWeight: "700" },
  groupTextBack: { color: GREEN },
  groupProducts: {
    backgroundColor: RED,
    borderLeftWidth: 1,
    borderLeftColor: GREEN,
  },
  groupOrders: {
    backgroundColor: GREEN,
    borderLeftWidth: 1,
    borderLeftColor: GREEN,
  },
  groupTextSolid: { color: "#fff" },
});

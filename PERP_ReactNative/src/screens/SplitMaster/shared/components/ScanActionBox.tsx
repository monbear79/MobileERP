// ScanActionBox.tsx
import React from "react";
import {
  View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, ViewStyle, Pressable, StyleSheet as RNStyleSheet
} from "react-native";
import CCustomInput from "@/shared/components/C-CustomInput/CCustomInput";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { faQrcode } from "@fortawesome/free-solid-svg-icons/faQrcode";

const GREEN = "#1d7a44";
const RED = "#E53935";

type Variant = "split" | "replace" | "orderSplit";

type Props = {
  variant?: Variant;
  onChangeVariant?: (v: Variant) => void;

  title?: string;
  hideTitle?: boolean;

  value: string;
  onChangeValue: (v: string) => void;
  onBlurValue?: (v: string) => void;
  requestFocus?: boolean;
  isFocus?: boolean;
  placeholder?: string;
  inputHeight?: number;
  onInputEnter?: (text: string) => void;

  onBack?: () => void;
  onSubmit?: () => void;
  disableSubmit?: boolean;
  loadingSubmit?: boolean;

  backLabel?: string;
  submitLabel?: string;

  containerStyle?: ViewStyle;
  tiny?: boolean;

  showSuccessGroup?: boolean;
  onSuccessBack?: () => void;
  onSuccessGoProducts?: () => void;
  onSuccessGoOrders?: () => void;
  successBackLabel?: string;
  successProductsLabel?: string;
  successOrdersLabel?: string;

  topTitle?: string;
  currentCaseMask?: string | number;

  rightValue?: string;
  onChangeRightValue?: (v: string) => void;
  onBlurRightValue?: (v: string) => void;
  onRightInputEnter?: (text: string) => void;
  rightPlaceholder?: string;
  rightRequestFocus?: boolean;
  rightIsFocus?: boolean;
  rightInputHeight?: number;
  deferKeyboard?: boolean;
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
  onInputEnter,

  onBack,
  onSubmit,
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

  rightValue,
  onChangeRightValue,
  onBlurRightValue,
  onRightInputEnter,
  rightPlaceholder,
  rightRequestFocus,
  rightIsFocus,
  rightInputHeight,

  deferKeyboard = true,
}) => {
  const isReplace = variant === "replace";
  const isOrderSplit = variant === "orderSplit";
  const h = inputHeight ?? (tiny ? 56 : 62);

  const effectiveTitle =
    title ?? (isOrderSplit ? "QUÉT ĐƠN HÀNG CẦN CHIA" : "QUÉT SẢN PHẨM CẦN CHIA");

  const effectivePlaceholder =
    placeholder ?? (isOrderSplit ? "Nhập hoặc quét mã ĐƠN HÀNG" : "Nhập hoặc quét mã vị trí");

  const wrapStyle = [
    st.wrap,
    showSuccessGroup && { backgroundColor: "transparent", paddingHorizontal: 0, paddingBottom: 0 },
    containerStyle,
  ];

  const handleGoOrders = () => {
    if (onSuccessGoOrders) onSuccessGoOrders();
    else onChangeVariant?.("orderSplit");
  };

  const [imeEnabledLeft, setImeEnabledLeft] = React.useState(!deferKeyboard);
  const [leftFocusTick, setLeftFocusTick] = React.useState(0);
  const [leftFocusArm, setLeftFocusArm] = React.useState(false);
  const [imeEnabledRight, setImeEnabledRight] = React.useState(!deferKeyboard);
  const [rightFocusTick, setRightFocusTick] = React.useState(0);
  const mountedRef = React.useRef(false);
  React.useEffect(() => { mountedRef.current = true; }, []);
  const leftShouldFocus = (requestFocus || isFocus) || leftFocusTick > 0;
  const rightShouldFocus =
    mountedRef.current &&
    imeEnabledRight &&
    ((rightRequestFocus || rightIsFocus) || (rightFocusTick > 0));



  const enableLeftIME = React.useCallback(() => {
    if (imeEnabledLeft) return;
    setImeEnabledLeft(true);      
    setLeftFocusArm(true);        
    setTimeout(() => setLeftFocusArm(false), 120); 
  }, [imeEnabledLeft]);

  const enableRightIME = React.useCallback(() => {
    if (imeEnabledRight) return;
    setImeEnabledRight(true);
    setRightFocusTick(t => t + 1);
    requestAnimationFrame(() => setRightFocusTick(0));
  }, [imeEnabledRight]);

  const normalizePosInt = (raw?: string) => {
    const n = Number(String(raw ?? "").replace(/[^\d]/g, ""));
    return Number.isFinite(n) && n > 0 ? String(n) : "1";
  };
  React.useEffect(() => {
    if (!isReplace) return;
    if (typeof rightValue !== "string") return;

    const onlyDigits = (rightValue || "").replace(/[^\d]/g, "");
    if (onlyDigits.length === 0 || Number(onlyDigits) <= 0) {
      onChangeRightValue?.("1");
    }
  }, [isReplace, rightValue, onChangeRightValue]);
  return (

    <View style={wrapStyle}>
      {isReplace && !!topTitle && !showSuccessGroup && (
        <>
          <Text style={st.topTitle} numberOfLines={2}>{topTitle}</Text>
          <View style={st.topDivider} />
        </>
      )}

      {isReplace && !!currentCaseMask && !showSuccessGroup && (
        <View style={st.caseBanner}>
          <Text style={st.caseBannerText}>THÙNG HÀNG HIỆN TẠI : {String(currentCaseMask)}</Text>
        </View>
      )}

      {!showSuccessGroup && (
        <>
          {!hideTitle && <Text style={st.title}>{effectiveTitle}</Text>}

          <View style={[st.inputRow, isReplace && { flexDirection: "row", columnGap: 8 }]}>
            {/* LEFT */}
            <View style={st.leftWrap}>
              <CCustomInput
                key={`left-${imeEnabledLeft ? "ime" : "noime"}`}
                showSoftInputOnFocus={imeEnabledLeft}
                selectTextOnFocus
                requestFocus={(requestFocus || isFocus || leftFocusArm)}
                isFocus={!!leftShouldFocus}
                value={value}
                onChangeValue={onChangeValue}
                onBlurValue={onBlurValue}
                height={inputHeight ?? (tiny ? 56 : 62)}
                showScanButton
                label=""
                placeholder={effectivePlaceholder}
                keyboardType="default"
                returnKeyType="done"
                blurOnSubmit
                onSubmitEditing={(e) => onInputEnter?.(e?.nativeEvent?.text ?? value)}
                onKeyPress={(e) => {
                  if (e?.nativeEvent?.key === "Enter") onInputEnter?.(value);
                }}
              />
              {deferKeyboard && !imeEnabledLeft && (
                <Pressable
                  onPress={enableLeftIME}
                  style={RNStyleSheet.absoluteFillObject}
                />
              )}
            </View>

            {isReplace && typeof rightValue === "string" && (
              <View style={st.rightWrap}>
                <CCustomInput
                  key={`right-${imeEnabledRight ? "ime" : "noime"}`}
                  showSoftInputOnFocus={imeEnabledRight}
                  requestFocus={rightShouldFocus}
                  isFocus={!!rightShouldFocus}
                  selectTextOnFocus
                  keyboardType="numeric"
                  value={normalizePosInt(rightValue)}
                  onChangeValue={(v) => {
                    const onlyDigits = (v || "").replace(/[^\d]/g, "");
                    onChangeRightValue?.(onlyDigits);
                  }}
                  onBlurValue={(v) => {
                    const fixed = normalizePosInt(v);
                    onChangeRightValue?.(fixed);
                    onBlurRightValue?.(fixed);
                  }}
                  height={rightInputHeight ?? (tiny ? 56 : 62)}
                  label=""
                  placeholder={rightPlaceholder ?? "SL thùng"}
                  returnKeyType="done"
                  blurOnSubmit
                  onSubmitEditing={(e) => {
                    const fixed = normalizePosInt(e?.nativeEvent?.text ?? rightValue);
                    onChangeRightValue?.(fixed);
                    onRightInputEnter?.(fixed);
                  }}
                  onKeyPress={(e) => {
                    if (e?.nativeEvent?.key === "Enter") {
                      const fixed = normalizePosInt(rightValue);
                      onChangeRightValue?.(fixed);
                      onRightInputEnter?.(fixed);
                    }
                  }}
                />

                {deferKeyboard && !imeEnabledRight && (
                  <Pressable
                    onPress={enableRightIME}                         
                    style={RNStyleSheet.absoluteFillObject}
                  />
                )}
              </View>
            )}


          </View>

          <View style={st.btnRow}>
            <TouchableOpacity onPress={onBack} activeOpacity={0.7} style={[st.btn, st.btnOutline]}>
              <Text style={[st.btnText, st.btnTextOutline]}>{backLabel}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={onSubmit}
              activeOpacity={0.7}
              disabled={disableSubmit || loadingSubmit}
              style={[st.btn, st.btnSolid, (disableSubmit || loadingSubmit) && { opacity: 0.6 }]}
            >
              {loadingSubmit ? <ActivityIndicator /> : <Text style={[st.btnText, st.btnTextSolid]}>{submitLabel}</Text>}
            </TouchableOpacity>
          </View>
        </>
      )}

      {showSuccessGroup && (
        <View style={st.groupRow}>
          <TouchableOpacity onPress={onSuccessBack} activeOpacity={1} style={[st.groupBtn, st.groupBack]}>
            <Text style={[st.groupText, st.groupTextBack]}>{successBackLabel}</Text>
          </TouchableOpacity>

          <TouchableOpacity activeOpacity={1} onPress={onSuccessGoProducts} style={[st.groupBtn, st.groupProducts]}>
            <View style={st.groupBtnCol}>
              <FontAwesomeIcon icon={faQrcode} size={20} color="#fff" style={st.iconTop} />
              <Text style={[st.groupText, st.groupTextSolid]}>{successProductsLabel}</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity activeOpacity={1} onPress={handleGoOrders} style={[st.groupBtn, st.groupOrders]}>
            <View style={st.groupBtnCol}>
              <FontAwesomeIcon icon={faQrcode} size={20} color="#fff" style={st.iconTop} />
              <Text style={[st.groupText, st.groupTextSolid]}>{successOrdersLabel}</Text>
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
  topTitle: { textAlign: "center", fontWeight: "700", fontSize: 14, color: GREEN, marginTop: 8 },
  groupBtnCol: { alignItems: "center", justifyContent: "center" },
  iconTop: { marginBottom: 4 },
  topDivider: { height: 2, backgroundColor: GREEN, opacity: 0.35, marginTop: 6, marginBottom: 6 },
  caseBanner: { backgroundColor: "#FFB300", paddingVertical: 4, paddingHorizontal: 10, borderRadius: 2, marginBottom: 8 },
  caseBannerText: { color: "#26282e63", fontWeight: "700", fontSize: 12 },
  title: { textAlign: "center", fontWeight: "700", fontSize: 16, color: GREEN, marginTop: 8, marginBottom: 12, textTransform: "uppercase", textDecorationLine: "underline" },
  btnRow: { flexDirection: "row" },
  btn: { flex: 1, height: 50, borderRadius: 1, alignItems: "center", justifyContent: "center" },
  btnOutline: { borderWidth: 1, borderColor: GREEN, backgroundColor: "#fff" },
  btnSolid: { backgroundColor: GREEN },
  btnText: { fontSize: 16, fontWeight: "700" },
  btnTextOutline: { color: GREEN },
  btnTextSolid: { color: "#fff" },
  groupRow: { flexDirection: "row", borderWidth: 1, borderColor: GREEN, borderRadius: 1, overflow: "hidden", height: 46 },
  groupBtn: { flex: 1, alignItems: "center", justifyContent: "center" },
  groupBack: { backgroundColor: "#fff" },
  groupText: { fontSize: 14, fontWeight: "700" },
  groupTextBack: { color: GREEN },
  groupProducts: { backgroundColor: RED, borderLeftWidth: 1, borderLeftColor: GREEN },
  groupOrders: { backgroundColor: GREEN, borderLeftWidth: 1, borderLeftColor: GREEN },
  groupTextSolid: { color: "#fff" },
  inputRow: { marginBottom: 14 },
  leftWrap: { flex: 1, position: "relative" },
  rightWrap: { width: 75, position: "relative" },
});

// src/screens/split/SrcSplitPackage.tsx
import React, { useCallback, useMemo, useRef, useState } from "react";
import {
  View, StyleSheet, BackHandler, KeyboardAvoidingView, Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, useNavigation, useRoute } from "@react-navigation/native";
import ScanActionBox from "../shared/components/ScanActionBox";

import { ENUM_FUNCTION_NAME } from "@/shared/enum/function-name.enum";
import useApiFunction from "@/shared/services/hooks/useApiFunction";
import { zustandMMKVStorage } from "@/shared/utils/storage";

// Kiểu params truyền từ SrcSplitDetail
type RouteParams = {
  parentID: number;          // Code của đơn master (ParentID khi gọi API con)
  masterSO?: string;         // (tuỳ) để prefill header bước 1
  masterClientName?: string; // (tuỳ) để prefill header bước 1
};

const SrcSplitPackage: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { parentID, masterSO, masterClientName } = (route?.params || {}) as RouteParams;

  // ===== UI state =====
  const [code, setCode] = useState("");               // input người dùng
  const [isFocus, setIsFocus] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Bước quét
  const [step2, setStep2] = useState(false);          // false: QUÉT THÙNG, true: HOÀN TẤT
  const [title, setTitle] = useState("QUÉT ĐƠN HÀNG CẦN THAY THÙNG");
  const [submitLabel, setSubmitLabel] = useState("QUÉT THÙNG");

  // Header + banner vàng ở bước 2
  const [topTitle, setTopTitle] = useState<string | undefined>(() =>
    [masterSO, masterClientName].filter(Boolean).join(" | ") || undefined
  );
  const [currentCaseMask, setCurrentCaseMask] = useState<string | undefined>(undefined);

  // ===== API hook =====
  const functionCache = zustandMMKVStorage.getItem(ENUM_FUNCTION_NAME.SPLIT_MASTER_FUNCTION);
  const apiFunction = useApiFunction(functionCache);
  const APIGetOrderMasterBySO = apiFunction.GetOrderMasterBySO();
  const apiRef = useRef(APIGetOrderMasterBySO);
  // luôn giữ ref mới nhất (không đổi deps)
  React.useEffect(() => { apiRef.current = APIGetOrderMasterBySO; }, [APIGetOrderMasterBySO]);

  // ===== Handler =====
  const handleBack = useCallback(() => {
    navigation.goBack();
    return true;
  }, [navigation]);

  useFocusEffect(
    useCallback(() => {
      const sub = BackHandler.addEventListener("hardwareBackPress", handleBack);
      return () => sub.remove();
    }, [handleBack])
  );

  const callGetOrderChild = useCallback(async (soText: string) => {
    if (!parentID) {
      console.warn("Thiếu parentID (Code đơn master) để gọi GetOrderMasterBySO");
      return;
    }
    const payload = { SO: soText.trim(), ParentID: parentID };

    const res: any = await apiRef.current?.fetchData?.(payload);
    const obj = res?.ObjectReturn ?? res?.data ?? res;

    // Lấy dữ liệu để bind UI
    const childSO = obj?.SO ?? soText.trim();
    const store = obj?.ClientName ?? obj?.TypedataName ?? "";
    const mask = obj?.CurrentCaseMask ?? obj?.currentCaseMask ?? "";

    setTopTitle([childSO, store].filter(Boolean).join(" | ") || undefined);
    setCurrentCaseMask(mask ? String(mask) : undefined);
  }, [parentID]);

  const handleSubmit = useCallback(async () => {
    // Bước 1: bấm QUÉT THÙNG => gọi API con, chuyển sang bước 2 với banner
    if (!step2) {
      if (!code.trim()) return;
      try {
        setIsSubmitting(true);
        await callGetOrderChild(code);
        // Chuyển giao diện sang bước 2
        setStep2(true);
        setTitle("QUÉT SẢN PHẨM CẦN CHIA");
        setSubmitLabel("HOÀN TẤT");
        setCode("");
        setIsFocus(true);
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    // Bước 2: HOÀN TẤT (tuỳ bạn làm gì tiếp)
    // TODO: Gọi API finalize/confirm thay thùng, hoặc điều hướng
    navigation.goBack();
  }, [step2, code, callGetOrderChild, navigation]);

  // Nếu bạn muốn bắn API khi blur input ở bước 1, có thể reuse:
  const handleBlur = useCallback(async (v: string) => {
    if (!step2 && v?.trim()) {
      // tuỳ ý: gọi sớm khi blur
      // await handleSubmit();
    }
  }, [step2 /*, handleSubmit*/]);

  return (
    <SafeAreaView style={st.safe} edges={["bottom"]}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <View style={st.container}>
          {/* Không có content list ở đây, chỉ 1 ScanActionBox */}
          <View style={{ flex: 1 }} />

          {/* ScanActionBox */}
          <View style={st.scanOverlay}>
            <ScanActionBox
              // Header + banner (chỉ hiện khi có)
              topTitle={topTitle}
              currentCaseMask={currentCaseMask}

              title={title}
              value={code}
              onChangeValue={setCode}
              onBlurValue={handleBlur}
              requestFocus={isFocus}
              isFocus={isFocus}
              onBack={handleBack}
              onSubmit={handleSubmit}
              disableSubmit={step2 ? false : !code.trim()}
              loadingSubmit={isSubmitting}
              submitLabel={submitLabel}
              // Không dùng success group ở flow này
              showSuccessGroup={false}
            />
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const st = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#fff" },
  container: { flex: 1, backgroundColor: "#fff" },
  scanOverlay: {
    position: "absolute",
    left: 0, right: 0, bottom: 0,
  },
});

export default SrcSplitPackage;

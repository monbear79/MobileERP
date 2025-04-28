import { ENUM_FUNCTION_NAME } from "@/shared/enum/function-name.enum";
import useApiFunction from "@/shared/services/hooks/useApiFunction";
import { zustandMMKVStorage } from "@/shared/utils/storage";
import React, { useState } from "react";
import { BackHandler, StyleSheet, Text, View } from "react-native";
import MDomesticOrder from "../shared/models/M-DomesticOrder.model";
import { useToast } from "@/shared/contexts/toast.context";
import useSound from "@/shared/services/hooks/useSound";
import CLoading from "@/shared/components/C-Loading/C-Loading";
import CDialog from "@/shared/components/C-Dialog/C-Dialog";
import CCustomInput from "@/shared/components/C-CustomInput/CCustomInput";
import MReponseModel from "@/shared/models/M-Reponse.model";
import { ENumToastType } from "@/shared/enum/toast-type.enum";
import { ENUM_SCREEN_NAME } from "@/shared/enum/screen-name.enum";
import Validator from "@/shared/utils/dataValidate";

const SrcDomesticReceivingOrder: React.FC = (props: any) => {
  const functionCache = zustandMMKVStorage.getItem(
    ENUM_FUNCTION_NAME.DOMESTIC_RECEIVING__FUNCTION
  );
  const apiFunction = useApiFunction(functionCache);
  const APIGetDomesticOrderByCode = apiFunction.GetDomesticOrderByCode();
  const [order, setOrder] = useState(new MDomesticOrder());

  const { showToast } = useToast();
  const { handleSound } = useSound();

  const [showDialog, setShowDialog] = React.useState(false);
  const [messageDialog, setMessageDialog] = React.useState(null);
  const [requestFocusCode, setRequestFocusCode] = React.useState(false);
  const [codePrinter, setCodePrinter] = React.useState("");
  const [requestFocusPrintCode, setRequestFocusPrintCode] =
    React.useState(false);
  const code = zustandMMKVStorage.getItem("PrinterCode");

  const [preventBlur, setPreventBlur] = useState(false);

  //#region  Effect
  React.useEffect(() => {
    const backAction = () => {
      props.navigation.navigate(ENUM_SCREEN_NAME.DASHBOARD_SCREEN);
      return true; // Ngăn chặn hành vi mặc định
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );

    return () => backHandler.remove();
  }, []);

  //#endregion
  //#region API
  const GetDomesticOrderByCode = async (order: string) => {
    try {
      const result: MReponseModel = await APIGetDomesticOrderByCode.fetchData(
        order
      );
      // console.log(result);
      if (result && result.StatusCode == 0) {
        if (result.ObjectReturn) {
          setOrder(result.ObjectReturn);
          showToast(
            "Lấy thông tin phiếu xuất kho thành công",
            ENumToastType.SUCCESS
          );
          handleSound("success");
          props.navigation.navigate(
            ENUM_SCREEN_NAME.DOMESTIC_RECEIVING_SCREEN,
            result.ObjectReturn
          );
          zustandMMKVStorage.setItem(
            "OrderMaster",
            JSON.stringify(result.ObjectReturn)
          );
        } else {
          setShowDialog(true);
          setMessageDialog(`Không tìm thấy phiếu xuất kho`);
          handleSound("error");
        }
      } else {
        setShowDialog(true);
        setMessageDialog(
          `Đã xảy ra lỗi khi Lấy phiếu xuất kho:  ${result?.ErrorString}`
        );
        handleSound("error");
      }
    } catch (error) {
      setShowDialog(true);
      setMessageDialog(error instanceof Error ? error.message : String(error));
    }
  };

  //#endregion

  //#region Function
  const handleValueInput = (value) => {
    setRequestFocusCode(false);
    if (value) {
      GetDomesticOrderByCode(value);
    } else {
      showToast("Vui lòng quét mã phiếu xuất kho");
    }
  };

  const handleGetPrintCode = React.useCallback(async (data) => {
    setRequestFocusPrintCode(false);
    if (data) {
      zustandMMKVStorage.setItem("PrinterCode", JSON.stringify(data));
      setCodePrinter(data);
      showToast("Lấy Mã máy in thành công", ENumToastType.SUCCESS);
      setRequestFocusCode(true);
    } else {
      if (codePrinter) {
        setCodePrinter(data);
      }
      showToast("Vui lòng nhập vào mã máy in");
    }
  }, []);

  React.useEffect(() => {
    if (!codePrinter) {
      const code = zustandMMKVStorage.getItem("PrinterCode");
      if (code) {
        const parseCode = JSON.parse(code.toString());
        setCodePrinter(parseCode);
      }
    }
  }, [codePrinter]);

  const handleBack = () => {
    props.navigation.goBack();
  };

  //#endregion

  //#region Render
  return (
    <View style={styles.container}>
      <CLoading loading={APIGetDomesticOrderByCode.loading} />
      <CDialog
        visible={showDialog}
        onClose={() => setShowDialog(false)}
        title={"Thông báo"}
        showButtonClose={false}
        message={messageDialog}
        onPressOK={() => {
          order.Code == 0 && setRequestFocusCode(true);
        }}
      />

      <View style={styles.input}>
        <CCustomInput
          label="Phiếu xuất kho"
          placeholder="Nhập hoặc quét mã phiếu xuất kho"
          selectTextOnFocus={true}
          isFocus={true}
          showScanButton={true}
          requestFocus={requestFocusCode}
          value={order && order.OrderNo ? order.OrderNo : ""}
          height={70}
          onBlurValue={handleValueInput}
          preventBlur={preventBlur} // Truyền trạng thái preventBlur
        />
        <CCustomInput
          label="Mã máy in"
          placeholder="Nhập hoặc quét mã máy in"
          // isFocus={initialFocus}
          value={codePrinter}
          onBlurValue={(value) => handleGetPrintCode(value)}
          editable={!codePrinter}
          showScanButton={true}
          // isFocus={true}
          selectTextOnFocus={true}
          height={40}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  input: {
    flexDirection: "column",
    gap: 20,
  },
});

export default SrcDomesticReceivingOrder;

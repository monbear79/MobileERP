import React, { useEffect, useState } from "react";
import { zustandMMKVStorage } from "@/shared/utils/storage";
import {
  Alert,
  BackHandler,
  Dimensions,
  NativeEventEmitter,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import CCustomInput from "@/shared/components/C-CustomInput/CCustomInput";
import { palette } from "@/theme/themes";
import { HEIGHT, WIDTH } from "@/shared/utils/responsive";
import { ENUM_SCREEN_NAME } from "@/shared/enum/screen-name.enum";
import { ENUM_FUNCTION_NAME } from "@/shared/enum/function-name.enum";
import useApiFunction from "@/shared/services/hooks/useApiFunction";
import Validator from "@/shared/utils/dataValidate";
import MDomesticOrder from "../shared/models/M-DomesticOrder.model";
import CLoading from "@/shared/components/C-Loading/C-Loading";
import MDeliveryOrder from "../shared/models/M-DeliveryOrder.model";
import CDialog from "@/shared/components/C-Dialog/C-Dialog";
import MReponseModel from "@/shared/models/M-Reponse.model";
import { useToast } from "@/shared/contexts/toast.context";
import { ENumToastType } from "@/shared/enum/toast-type.enum";
import FormContainerAnimated from "@/shared/components/C-FormContainerAnimated/FormContainerAnimated";
import useSound from "@/shared/services/hooks/useSound";
import { getStatusColor } from "@/shared/utils/status-color";
import { NativeModules } from "react-native";

const scaleFont = (size) => {
  const baseWidth = 375; // Reference width (e.g., iPhone 8)
  const scaled = (size * WIDTH) / baseWidth;
  return Math.max(scaled, size * 0.8); // Ensure font doesn't shrink too much
};

const scaleWidth = (percentage) => {
  return Math.max(WIDTH * percentage, 80); // Reduced minimum width for small screens
};

const SrcDomesticReceiving: React.FC = (props: any) => {
  // API service
  // const order: MDomesticOrder = props.route.params;
  const functionCache = zustandMMKVStorage.getItem(
    ENUM_FUNCTION_NAME.DOMESTIC_RECEIVING__FUNCTION
  );
  const apiFunction = useApiFunction(functionCache);
  const APIPrintDomesticOrder = apiFunction.PrintDomesticOrder();
  const APIGetListOrderInvoice = apiFunction.GetListOrderInvoice();

  const [listOrderInvoice, setListOrderInvoice] = useState<MDeliveryOrder[]>(
    []
  );
  const [hasOrderNo, setHasOrderNo] = useState(false);
  const [showDialog, setShowDialog] = React.useState(false);
  const [messageDialog, setMessageDialog] = React.useState(null);
  const [selectCode, setSelectCode] = React.useState(false);
  const [requestFocusCode, setRequestFocusCode] = React.useState(false);
  const [order, setOrder] = useState(new MDomesticOrder());

  const { showToast } = useToast();
  const { handleSound } = useSound();

  const { KeyEventModule } = NativeModules;

  const printerCode = zustandMMKVStorage.getItem("PrinterCode");

  const fnKeyMap: Record<number, string> = {
    131: "Fn + 1",
    132: "Fn + 2",
    133: "Fn + 3",
    134: "Fn + 4",
    135: "Fn + 5",
    136: "Fn + 6",
    137: "Fn + 7",
    138: "Fn + 8",
    139: "Fn + 9",
    140: "Fn + 0",
  };

  // #region Effect
  React.useEffect(() => {
    const backAction = () => {
      handleBack();
      return true; // Prevent default behavior
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );
    return () => backHandler.remove();
  }, []);

  // useEffect(() => {
  //   GetListOrderInvoice(order);
  // }, []);

  useEffect(() => {
    const cacheOrder = zustandMMKVStorage.getItem("OrderMaster");
    if (cacheOrder) {
      setOrder(JSON.parse(cacheOrder.toString()));
      GetListOrderInvoice(JSON.parse(cacheOrder.toString()));
    }
  }, []);

  let isAlertShown = false;

  useEffect(() => {
    const eventEmitter = new NativeEventEmitter(KeyEventModule);
    const subscription = eventEmitter.addListener("onKeyEvent", (event) => {
      console.log("Key pressed:", event.keyCode);
      const keyLabel = fnKeyMap[event.keyCode] || `KeyCode: ${event.keyCode}`;
      if (!isAlertShown) {
        isAlertShown = true;
        Alert.alert("Thông báo", `Phím được nhấn: ${keyLabel}`, [
          {
            text: "OK",
            onPress: () => {
              isAlertShown = false;
            },
          },
        ]);
      }
    });

    return () => {
      subscription.remove();
    };
  }, []);

  // #endregion

  // #region API
  const GetListOrderInvoice = async (order: MDomesticOrder) => {
    try {
      const result: MReponseModel = await APIGetListOrderInvoice.fetchData(
        order
      );
      // Alert.alert(result);
      if (result && result.StatusCode == 0) {
        if (result.ObjectReturn) {
          setListOrderInvoice(result.ObjectReturn);
        }
      } else {
        if (Validator.hasValue(result.ErrorString)) {
          setShowDialog(true);
          setMessageDialog(result.ErrorString);
        } else {
          showToast(
            "Đã xảy ra lỗi khi Lấy danh sách hóa đơn",
            ENumToastType.ERROR
          );
        }
      }
    } catch (error) {
      setShowDialog(true);
      setMessageDialog(error instanceof Error ? error.message : String(error));
    }
  };

  const PrintDomesticOrder = async (order: MDomesticOrder) => {
    if (!(printerCode && Validator.hasValue(printerCode.toString()))) {
      showToast("Vui lòng nhập vào mã máy in", ENumToastType.WARNING);
      return;
    }
    try {
      const result: MReponseModel = await APIPrintDomesticOrder.fetchData(
        order
      );
      if (result && result.StatusCode == 0) {
        if (result.ObjectReturn == 0) {
          handleSound("success");
          showToast("In phiếu xuất kho thành công!", ENumToastType.SUCCESS);
        } else {
          handleSound("error");
          if (Validator.hasValue(result.ErrorString)) {
            setShowDialog(true);
            setMessageDialog(result.ErrorString);
          } else {
            setShowDialog(true);
            setMessageDialog("Đã xảy ra lỗi khi In phiếu xuất kho");
          }
        }
      } else {
        handleSound("error");
        setShowDialog(true);
        setMessageDialog("Đã xảy ra lỗi khi In phiếu xuất kho");
      }
    } catch (error) {
      setShowDialog(true);
      setMessageDialog(error instanceof Error ? error.message : String(error));
    }
  };
  // #endregion

  // #region Functions
  const handleBack = () => {
    props.navigation.goBack();
  };

  const handleEditProduct = (value: MDeliveryOrder) => {
    if (value.StatusID == 6) {
      props.navigation.navigate(ENUM_SCREEN_NAME.RECEIVING_DETAIL_SCREEN, {
        ...value,
        SupplierName: order.SupplierName,
      });
    } else {
      props.navigation.navigate(
        ENUM_SCREEN_NAME.DOMESTIC_RECEIVING_DETAIL_SCREEN,
        {
          ...value,
          SupplierName: order.SupplierName,
        }
      );
    }
  };

  const [isExpanded, setIsExpanded] = useState(false);
  const [isTextTruncated, setIsTextTruncated] = useState(false);

  const handleTextLayout = (event) => {
    const { lines } = event.nativeEvent;
    setIsTextTruncated(lines.length > 2);
  };

  const renderHeader = () => (
    <View style={styles.info}>
      <View style={styles.label}>
        <Text style={styles.labelWidth}>Phiếu xuất kho</Text>
        <Text style={styles.colon}>:</Text>
        <Text
          style={[
            styles.value,
            { color: palette.DarkGreen, fontWeight: "bold" },
          ]}
        >
          {order.OrderNo}
        </Text>
      </View>
      <View style={styles.label}>
        <Text style={styles.labelWidth}>Nhà cung cấp</Text>
        <Text style={styles.colon}>:</Text>
        <Text
          numberOfLines={2}
          style={[
            styles.value,
            {
              color: palette.Black,
              fontWeight: "bold",
              width: scaleWidth(0.58),
            },
          ]}
        >
          {order.SupplierName}
        </Text>
      </View>
      <View style={styles.label}>
        <Text style={styles.labelWidth}>Đăng ký giao</Text>
        <Text style={styles.colon}>:</Text>
        <Text style={[styles.value, { color: palette.Black }]}>
          {Validator.formatDate(order.DeliveryDate, "date")}{" "}
          {order.DeliveryPeriod}
        </Text>
      </View>
      <View style={styles.label}>
        <Text style={styles.labelWidth}>Hóa đơn giao</Text>
        <Text style={styles.colon}>:</Text>
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <Text style={[styles.value, { color: palette.Black }]}>
            {listOrderInvoice?.length > 0 ? listOrderInvoice.length : 0} |
          </Text>
          <Text style={[styles.value, { color: palette.Orange_500 }]}>
            Đã nhận :{" "}
            {
              listOrderInvoice.filter(
                (s) => s.StatusID !== null && s.StatusID === 6
              ).length
            }
          </Text>
        </View>
      </View>
      <View
        style={[
          styles.label,
          { flexDirection: "column", gap: 5, alignItems: "flex-start" },
        ]}
      >
        <Text style={[styles.labelWidth]}>Ghi chú</Text>
        <Text
          style={styles.text}
          numberOfLines={isExpanded ? undefined : 2}
          onTextLayout={handleTextLayout}
        >
          {order.RemarkFromSupplier || "Không có ghi chú"}
        </Text>
        {isTextTruncated && (
          <TouchableOpacity onPress={() => setIsExpanded(!isExpanded)}>
            <Text style={styles.readMore}>
              {isExpanded ? "Thu gọn" : "Xem thêm"}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  const renderItem = () => (
    <View style={{ marginTop: 15, flex: 1 }}>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          borderBottomWidth: 1,
          borderStyle: "solid",
          paddingBottom: 5,
        }}
      >
        <Text style={[styles.listHeaderText, { flex: 1 }]}>Hóa đơn</Text>
        <Text
          style={[
            styles.listHeaderText,
            { width: scaleWidth(0.25), textAlign: "center" },
          ]}
        >
          Số lượng
        </Text>
        <Text
          style={[
            styles.listHeaderText,
            { width: scaleWidth(0.25), textAlign: "center" },
          ]}
        >
          Tình trạng
        </Text>
      </View>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: HEIGHT * 0.15 }}
      >
        {listOrderInvoice.map((item, index) => (
          <TouchableOpacity
            key={index}
            onPress={() =>
              (item.StatusID == 2 ||
                item.StatusID == 3 ||
                item.StatusID == 6) &&
              handleEditProduct(item)
            }
            style={{
              flexDirection: "row",
              // backgroundColor: (item.StatusID == 2 || item.StatusID == 3 || item.StatusID == 6) ? palette.Light_Green : "white",
              alignItems: "center",
              justifyContent: "space-between",
              borderBottomWidth: 1,
              borderStyle: "dotted",
              paddingVertical: 5,
            }}
            activeOpacity={0.7}
          >
            <View style={{ flex: 1 }}>
              <Text style={{ color: palette.Light_Blue, fontWeight: "bold" }}>
                {item.InvoiceNo}
              </Text>
              <Text style={{ color: palette.Black }}>
                {Validator.formatDate(item.InvoiceDate, "date")} |{" "}
                <Text style={{ fontWeight: "bold" }}>
                  {Math.floor(item.AmountAfterVAT).toLocaleString("en-US")}
                </Text>
              </Text>
            </View>
            <View style={{ width: scaleWidth(0.3), alignItems: "center" }}>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  width: "80%",
                }}
              >
                <Text style={{ color: palette.Black }}>SKU:</Text>
                <Text style={{ color: palette.Black }}>
                  {
                    item.ListProduct.filter(
                      (product) =>
                        product.ReceivedQuantity !== null &&
                        product.ReceivedQuantity > 0
                    ).length
                  }
                  /{item.SKU}
                </Text>
              </View>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  width: "80%",
                }}
              >
                <Text style={{ color: palette.Black }}>SL:</Text>
                <Text style={{ color: palette.Black }}>
                  {item.TotalReceivedQuantity ? item.TotalReceivedQuantity : 0}/
                  {Math.floor(item.Quantity).toLocaleString("en-US")}
                </Text>
              </View>
            </View>
            <View style={{ width: scaleWidth(0.3), alignItems: "center" }}>
              <Text
                style={{
                  color: getStatusColor.getStatusDomesticOrderColor(
                    item.StatusID
                  ),
                  textAlign: "center",
                }}
                numberOfLines={2}
                ellipsizeMode="tail"
              >
                {item.StatusName}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
  // #endregion

  // #region Render
  return (
    <View style={styles.container2}>
      <CLoading loading={APIGetListOrderInvoice.loading}></CLoading>
      <CDialog
        visible={showDialog}
        onClose={() => setShowDialog(false)}
        title={"Lỗi"}
        message={messageDialog}
        showButtonClose={false}
      />
      <View style={{ flex: 1 }}>
        {renderHeader()}
        {renderItem()}
      </View>
      <View style={styles.footer}>
        <FormContainerAnimated show={true}>
          <View style={styles.btnArea}>
            <TouchableOpacity style={[styles.btnAction]} onPress={handleBack}>
              <Text style={[styles.textBtn]}>QUAY LẠI</Text>
            </TouchableOpacity>
            {(order.OrderTypeID == 3 ||
              listOrderInvoice[0]?.OrderTypeID == 3) && (
              <TouchableOpacity
                style={[styles.btnAction]}
                onPress={() => PrintDomesticOrder(order)}
              >
                <Text style={[styles.textBtn]}>IN PHIẾU</Text>
              </TouchableOpacity>
            )}
          </View>
        </FormContainerAnimated>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 10,
    flexDirection: "column",
    justifyContent: "center",
  },
  container2: {
    flex: 1,
    padding: 10,
  },
  info: {
    // paddingHorizontal: WIDTH * 0.03,
    // paddingVertical: HEIGHT * 0.01,
  },
  label: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: HEIGHT * 0.008,
  },
  labelWidth: {
    width: scaleWidth(0.28),
    fontSize: scaleFont(14),
    color: palette.Black,
  },
  colon: {
    fontSize: scaleFont(14),
    color: palette.Black,
  },
  value: {
    paddingLeft: 10,
    fontSize: scaleFont(14),
    flexShrink: 1,
  },
  text: {
    paddingLeft: 10,
    fontSize: scaleFont(14),
    color: palette.Black,
    width: scaleWidth(0.9),
  },
  readMore: {
    fontSize: scaleFont(14),
    color: palette.Orange_500,
    marginTop: HEIGHT * 0.003,
  },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "white",
    padding: 10,
  },
  btnArea: {
    flexDirection: "row",
    width: "100%",
    gap: 20,
  },
  btnAction: {
    backgroundColor: palette.DarkGreen,
    padding: 15,
    borderRadius: 5,
    alignItems: "center",
    justifyContent: "center",
  },
  textBtn: {
    color: "white",
    fontWeight: "bold",
    textAlign: "center",
  },
  listHeaderText: {
    color: palette.Gray_700,
    fontWeight: "bold",
    fontSize: scaleFont(14),
  },
});

export default SrcDomesticReceiving;

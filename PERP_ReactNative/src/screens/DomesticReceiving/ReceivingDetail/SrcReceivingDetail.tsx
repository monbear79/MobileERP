import * as React from "react";
import { zustandMMKVStorage } from "@/shared/utils/storage";
import { ENUM_FUNCTION_NAME } from "@/shared/enum/function-name.enum";
import {
  BackHandler,
  FlatList,
  Image,
  Text,
  TouchableOpacity,
  View,
  StyleSheet,
} from "react-native";
import { HEIGHT, WIDTH } from "@/shared/utils/responsive";
import { palette } from "@/theme/themes";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { faList } from "@fortawesome/free-solid-svg-icons";
import CCustomInput from "@/shared/components/C-CustomInput/CCustomInput";
import FormContainerAnimated from "@/shared/components/C-FormContainerAnimated/FormContainerAnimated";
import { ENUM_SCREEN_NAME } from "@/shared/enum/screen-name.enum";
import useApiFunction from "@/shared/services/hooks/useApiFunction";
import Validator from "@/shared/utils/dataValidate";
import MDeliveryOrder from "../shared/models/M-DeliveryOrder.model";
import MProductOrder from "../shared/models/M-ProductOrder.model";
import CLoading from "@/shared/components/C-Loading/C-Loading";
import MReponseModel from "@/shared/models/M-Reponse.model";
import { useToast } from "@/shared/contexts/toast.context";
import CDialog from "@/shared/components/C-Dialog/C-Dialog";
import { ENumToastType } from "@/shared/enum/toast-type.enum";

const scaleFont = (size) => {
  const baseWidth = 375; // Reference width (e.g., iPhone 8)
  const scaled = (size * WIDTH) / baseWidth;
  return Math.max(scaled, size * 0.8); // Ensure font doesn't shrink too much
};

const scaleWidth = (percentage) => {
  return Math.max(WIDTH * percentage, 80); // Reduced minimum width for small screens
};

const SrcDomesticReceivingDetail: React.FC = (props: any) => {
  const itemInvoice = props.route.params;
  const functionCache = zustandMMKVStorage.getItem(
    ENUM_FUNCTION_NAME.DOMESTIC_RECEIVING__FUNCTION
  );
  const apiFunction = useApiFunction(functionCache);
  const APIGetOrderInvoiceByCode = apiFunction.GetOrderInvoiceByCode();
  const APIUpdateInvoiceStatus = apiFunction.UpdateInvoiceStatus();

  const [orderInvoice, setOrderInvoice] = React.useState(new MDeliveryOrder());
  const [listProductOfInvoice, setListProductOfInvoice] = React.useState<
    MProductOrder[]
  >([]);
  const [showDialog, setShowDialog] = React.useState(false);
  const [messageDialog, setMessageDialog] = React.useState(null);
  const [titleDialog, setTitleDialog] = React.useState("");
  const [dialogAction, setDialogAction] = React.useState(null); // Store the action for onPressOK
  const { showToast } = useToast();
  const [loadingStates, setLoadingStates] = React.useState({
    GetOrderInvoiceByCode: false,
    APIUpdateInvoiceStatus: false,
  });

  // #region Effect
  React.useEffect(() => {
    setLoadingStates((prev) => ({
      ...prev,
      GetOrderInvoiceByCode: APIGetOrderInvoiceByCode.loading,
      UpdateInvoiceStatus: APIUpdateInvoiceStatus.loading,
    }));
  }, [APIGetOrderInvoiceByCode.loading, APIUpdateInvoiceStatus.loading]);

  React.useEffect(() => {
    if (itemInvoice && Validator.hasValue(itemInvoice.InvoiceNo)) {
      if (itemInvoice.StatusID != 6) {
        GetOrderInvoiceByCode(itemInvoice.InvoiceNo);
      } else {
        setOrderInvoice(itemInvoice);
        setListProductOfInvoice(itemInvoice.ListProduct);
      }
    }
  }, [itemInvoice]);

  React.useEffect(() => {
    const backAction = () => {
      handleBack();
      return true;
    };
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );
    return () => backHandler.remove();
  }, []);
  // #endregion

  // #region API
  const GetOrderInvoiceByCode = async (invoice: string) => {
    try {
      const result: MReponseModel = await APIGetOrderInvoiceByCode.fetchData(
        {
          InvoiceNo: invoice,
          OrderMaster: itemInvoice.OrderMaster,
        }
      );
      if (result) {
        if (result.ObjectReturn || result.StatusCode == 0) {
          setOrderInvoice(result.ObjectReturn);
          setListProductOfInvoice(result.ObjectReturn.ListProduct);
        } else {
          if (Validator.hasValue(result.ErrorString)) {
            setShowDialog(true);
            setTitleDialog("Lỗi");
            setMessageDialog(result.ErrorString);
            setDialogAction(null);
          } else {
            showToast(
              "Đã xảy ra lỗi khi Lấy thông tin hóa đơn",
              ENumToastType.ERROR
            );
          }
        }
      }
    } catch (error) {
      setShowDialog(true);
      setTitleDialog("Lỗi");
      setMessageDialog(error instanceof Error ? error.message : String(error));
      setDialogAction(null);
      handleBack();
    }
  };

  const UpdateInvoiceStatus = async (
    orderInvoice: MDeliveryOrder,
    StatusID: number
  ) => {
    try {
      const params = { ListDTO: [orderInvoice], StatusID };
      const result: MReponseModel = await APIUpdateInvoiceStatus.fetchData(
        params
      );
      if (result) {
        if (result.ObjectReturn == 0 || result.StatusCode == 0) {
          if (APIUpdateInvoiceStatus.loading == false) {
            if (StatusID == 4) {
              showToast("Trả hóa đơn thành công", ENumToastType.SUCCESS);
            } else if (StatusID == 6) {
              showToast("Hoàn tất nhận hàng thành công", ENumToastType.SUCCESS);
            }
            props.navigation.navigate(
              ENUM_SCREEN_NAME.DOMESTIC_RECEIVING_SCREEN
            );
            zustandMMKVStorage.setItem(
              "orderInvoice",
              JSON.stringify(orderInvoice)
            );
          }
        } else {
          if (Validator.hasValue(result.ErrorString)) {
            setShowDialog(true);
            setTitleDialog("Lỗi");
            setMessageDialog(result.ErrorString);
            setDialogAction(null);
          } else {
            showToast("Đã xảy ra lỗi khi Trả hóa đơn", ENumToastType.ERROR);
          }
        }
      }
    } catch (error) {
      setShowDialog(true);
      setTitleDialog("Lỗi");
      setMessageDialog(error instanceof Error ? error.message : String(error));
      setDialogAction(null);
      handleBack();
    }
  };
  // #endregion

  // #region Function
  const handleReturnInvoice = () => {
    setShowDialog(true);
    setTitleDialog("Xác nhận");
    const message = (
      <Text style={styles.dialogText}>
        Bạn có chắc chắn muốn trả hóa đơn{" "}
        <Text style={[styles.dialogTextBold, { color: palette.Black }]}>
          {orderInvoice.InvoiceNo}
        </Text>{" "}
        không?
      </Text>
    );
    setMessageDialog(message);
    setDialogAction(() => () => UpdateInvoiceStatus(orderInvoice, 4));
  };

  const handleCompleteReceiving = () => {
    setShowDialog(true);
    setTitleDialog("Xác nhận");
    const message = (
      <Text style={styles.dialogText}>
        Bạn có chắc chắn muốn hoàn tất nhận hóa đơn{" "}
        <Text style={[styles.dialogTextBold, { color: palette.Black }]}>
          {orderInvoice.InvoiceNo}
        </Text>{" "}
        không?
      </Text>
    );
    setMessageDialog(message);
    setDialogAction(() => () => UpdateInvoiceStatus(orderInvoice, 6));
  };

  const handleUpdateInvoiceStatus = (
    orderInvoice: MDeliveryOrder,
    status: number
  ) => {
    if (orderInvoice.Code > 0) {
      if (status === 4) {
        handleReturnInvoice();
      } else if (status === 6) {
        handleCompleteReceiving();
      }
    }
  };

  const handleBack = () => {
    props.navigation.goBack();
    zustandMMKVStorage.setItem("orderInvoice", JSON.stringify(orderInvoice));
  };

  const onCloseDialog = () => {
    setShowDialog(false);
    setDialogAction(null);
    if (
      !Validator.hasValue(orderInvoice.Code) ||
      !Validator.hasValue(orderInvoice.InvoiceNo)
    ) {
      props.navigation.goBack();
      zustandMMKVStorage.setItem("orderInvoice", JSON.stringify(itemInvoice));
    }
  };
  // #endregion

  // #region Render Item for FlatList
  const renderItem = ({ item, index }: { item: any; index: number }) => {
    if (item.isHeader) {
      return (
        <View style={styles.headerRow}>
          <Text style={styles.headerText}>Tên sản phẩm</Text>
          <Text style={[styles.headerText, styles.quantityHeader]}>SL</Text>
          <Text style={styles.headerText}>Đơn giá</Text>
        </View>
      );
    }

    return (
      <View style={styles.productRow}>
        <View style={styles.productNameContainer}>
          <Text
            style={[
              styles.productBarcode,
              item.Quantity == item.ReceivedQuantity && {
                color: palette.DarkGreen,
                fontWeight: "bold",
              },
            ]}
          >
            {item.Barcode}
          </Text>
          <Text
            numberOfLines={2}
            style={[
              styles.productName,
              item.Quantity == item.ReceivedQuantity && {
                color: palette.DarkGreen,
                fontWeight: "bold",
              },
              { fontSize: 12 },
            ]}
          >
            {item.VNName}
          </Text>
        </View>
        <Text
          style={[
            styles.quantityText,
            item.Quantity == item.ReceivedQuantity && {
              color: palette.DarkGreen,
              fontWeight: "bold",
            },
          ]}
        >
          {Math.floor(item.Quantity).toLocaleString("en-US")}
        </Text>
        <Text
          style={[
            styles.priceText,
            item.Quantity == item.ReceivedQuantity && {
              color: palette.DarkGreen,
              fontWeight: "bold",
            },
          ]}
        >
          {item.Price?.toLocaleString("en-US", {
            minimumFractionDigits: 0,
            maximumFractionDigits: 1,
          })}
        </Text>
      </View>
    );
  };
  // #endregion

  // #region Render
  return (
    <View style={styles.container}>
      <CLoading
        loading={Object.values(loadingStates).some((loading) => loading)}
      />
      <CDialog
        visible={showDialog}
        onClose={onCloseDialog}
        title={titleDialog}
        message={messageDialog}
        onPressOK={dialogAction || (() => {})}
      />
      {/* body1 */}
      <View style={styles.container1}>
        <View style={styles.header}>
          <Text style={styles.headerText}>Thông tin nhận hàng</Text>
        </View>
        <View style={styles.infoContainer}>
          <View style={styles.infoRow}>
            <Text style={styles.labelWidth}>SKU</Text>
            <Text style={styles.colon}>:</Text>
            <Text
              style={[
                styles.value,
                styles.valueBold,
                { color: palette.DarkGreen },
              ]}
            >
              {
                orderInvoice.ListProduct.filter(
                  (product) =>
                    product.ReceivedQuantity !== null &&
                    product.ReceivedQuantity > 0
                ).length
              }{" "}
              / {orderInvoice.SKU}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.labelWidth}>Số lượng</Text>
            <Text style={styles.colon}>:</Text>
            <Text style={styles.value}>
              <Text
                style={[
                  styles.valueBold,
                  {
                    color:
                      orderInvoice.TotalReceivedQuantity < orderInvoice.Quantity
                        ? palette.Red_600
                        : palette.DarkGreen,
                  },
                ]}
              >
                {orderInvoice.TotalReceivedQuantity
                  ? Math.floor(
                      orderInvoice.TotalReceivedQuantity
                    ).toLocaleString("en-US")
                  : 0}
              </Text>{" "}
              /{" "}
              <Text style={{ fontWeight: "bold" }}>
                {Math.floor(orderInvoice.Quantity).toLocaleString("en-US")}
              </Text>
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.labelWidth}>Giá trị hóa đơn (-VAT)</Text>
            <Text style={styles.colon}>:</Text>
            <Text
              style={[styles.value, styles.valueBold, { color: palette.Black }]}
            >
              {orderInvoice.AmountBeforeVAT?.toLocaleString("en-US", {
                minimumFractionDigits: 0,
                maximumFractionDigits: 1,
              })}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.labelWidth}>Giá trị hóa đơn (+VAT)</Text>
            <Text style={styles.colon}>:</Text>
            <Text
              style={[styles.value, styles.valueBold, { color: palette.Black }]}
            >
              {orderInvoice.AmountAfterVAT?.toLocaleString("en-US", {
                minimumFractionDigits: 0,
                maximumFractionDigits: 1,
              })}
            </Text>
          </View>
        </View>
      </View>
      {/* FlatList */}
      <FlatList
        data={[{ isHeader: true }, ...listProductOfInvoice]}
        renderItem={renderItem}
        keyExtractor={(item, index) =>
          item.isHeader ? "header" : `${item.Barcode}_${index}`
        }
        stickyHeaderIndices={[0]} // Make the header row sticky
        showsVerticalScrollIndicator={false}
        ListFooterComponent={<View style={styles.listFooter} />}
      />
      {/* Buttons */}
      <View style={styles.footer}>
        <FormContainerAnimated show={true}>
          <View style={styles.btnArea}>
            <TouchableOpacity
              style={[styles.btnAction, styles.btnBack]}
              onPress={handleBack}
            >
              <Text style={styles.textBtn}>QUAY LẠI</Text>
            </TouchableOpacity>
            {orderInvoice.StatusID !== 6 ? (
              <>
                <TouchableOpacity
                  style={[styles.btnAction, styles.btnReturn]}
                  onPress={() => handleUpdateInvoiceStatus(orderInvoice, 4)}
                >
                  <Text style={styles.textBtn}>TRẢ HÓA ĐƠN</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.btnAction,
                    styles.btnComplete,
                    orderInvoice.Quantity == orderInvoice.TotalReceivedQuantity
                      ? {}
                      : { pointerEvents: "none", opacity: 0.7 },
                  ]}
                  onPress={() => handleUpdateInvoiceStatus(orderInvoice, 6)}
                >
                  <Text style={styles.textBtn}>F5</Text>
                  <Text style={styles.textBtn}>HOÀN TẤT</Text>
                </TouchableOpacity>
              </>
            ) : null}
          </View>
        </FormContainerAnimated>
      </View>
    </View>
  );
  // #endregion
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 10,
  },
  container1: {
    flexDirection: "column",
    gap: 5,
    borderBottomWidth: 1,
    borderStyle: "dotted",
    paddingBottom: HEIGHT * 0.01,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerText: {
    fontWeight: "bold",
    color: palette.Black,
    fontSize: scaleFont(14),
  },
  infoContainer: {
    paddingHorizontal: WIDTH * 0.03,
    paddingVertical: HEIGHT * 0.01,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: HEIGHT * 0.008,
  },
  labelWidth: {
    width: scaleWidth(0.4),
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
  valueBold: {
    fontWeight: "bold",
  },
  listFooter: {
    height: HEIGHT * 0.15, // Ensure content isn't obscured by footer
  },
  headerRow: {
    paddingTop: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderStyle: "solid",
    paddingBottom: 5,
    backgroundColor: "white", // Ensure the header has a background when sticky
  },
  quantityHeader: {
    marginLeft: 30,
  },
  productRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "white",
    borderBottomWidth: 1,
    borderStyle: "dotted",
    paddingVertical: 5,
  },
  productNameContainer: {
    width: WIDTH * 0.5,
  },
  productBarcode: {
    color: palette.Black,
    fontWeight: "bold",
    fontSize: scaleFont(14),
  },
  productName: {
    color: palette.Black,
    fontSize: scaleFont(11),
  },
  quantityText: {
    color: palette.Black,
    textAlign: "left",
    fontSize: scaleFont(16),
    width: WIDTH * 0.13,
  },
  priceText: {
    color: palette.Black,
    textAlign: "right",
    fontSize: scaleFont(14),
    width: WIDTH * 0.25,
  },
  dialogText: {
    paddingBottom: 10,
    color: palette.Black,
    textAlign: "center",
    fontSize: scaleFont(14),
  },
  dialogTextBold: {
    fontWeight: "bold",
  },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 10,
    backgroundColor: "white",
  },
  btnArea: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
  },
  btnAction: {
    backgroundColor: palette.DarkGreen,
    padding: 7,
    borderRadius: 5,
    alignItems: "center",
    justifyContent: "center",
  },
  btnBack: {
    width: "29%",
    padding: 12,
  },
  btnReturn: {
    width: "34%",
    backgroundColor: palette.Orange_500,
  },
  btnComplete: {
    width: "34%",
  },
  textBtn: {
    color: "white",
    fontWeight: "bold",
    textAlign: "center",
  },
});

export default SrcDomesticReceivingDetail;

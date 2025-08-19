import * as React from "react";
import { zustandMMKVStorage } from "@/shared/utils/storage";
import { ENUM_FUNCTION_NAME } from "@/shared/enum/function-name.enum";
import {
  BackHandler,
  Image,
  Keyboard,
  Text,
  TouchableOpacity,
  View,
  StyleSheet,
  TextInput,
  Alert,
  Platform,
  DeviceEventEmitter,
  EmitterSubscription,
  NativeEventEmitter,
  NativeModules,
} from "react-native";
import { HEIGHT, WIDTH } from "@/shared/utils/responsive";
import { palette } from "@/theme/themes";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { faList } from "@fortawesome/free-solid-svg-icons";
import CCustomInput from "@/shared/components/C-CustomInput/CCustomInput";
import FormContainerAnimated from "@/shared/components/C-FormContainerAnimated/FormContainerAnimated";
import { ENUM_SCREEN_NAME } from "@/shared/enum/screen-name.enum";
import useApiFunction from "@/shared/services/hooks/useApiFunction";
import MDeliveryOrder from "../shared/models/M-DeliveryOrder.model";
import Validator from "@/shared/utils/dataValidate";
import MProductOrder from "../shared/models/M-ProductOrder.model";
import { useToast } from "@/shared/contexts/toast.context";
import { ENumToastType } from "@/shared/enum/toast-type.enum";
import CLoading from "@/shared/components/C-Loading/C-Loading";
import MReponseModel from "@/shared/models/M-Reponse.model";
import CDialog from "@/shared/components/C-Dialog/C-Dialog";
import { ScrollView } from "react-native-gesture-handler";
import useSound from "@/shared/services/hooks/useSound";
import { useEffect, useRef, useState } from "react";
import { number } from "zod";
import { ENUM_FN_KEY } from "@/shared/enum/fnkey.enum";

const scaleFont = (size) => {
  const baseWidth = 375; // Reference width (e.g., iPhone 8)
  const scaled = (size * WIDTH) / baseWidth;
  return Math.max(scaled, size * 0.8); // Ensure font doesn't shrink too much
};

const scaleWidth = (percentage) => {
  return Math.max(WIDTH * percentage, 80); // Reduced minimum width for small screens
};

const SrcReceivingDetail: React.FC = (props: any) => {
  const itemInvoice = props.route.params;
  // API service
  const functionCache = zustandMMKVStorage.getItem(
    ENUM_FUNCTION_NAME.DOMESTIC_RECEIVING__FUNCTION
  );
  const apiFunction = useApiFunction(functionCache);
  const APIGetOrderInvoiceByCode = apiFunction.GetOrderInvoiceByCode();
  const APIUpdateReceivedQuantityProduct =
    apiFunction.UpdateReceivedQuantityProduct();
  const APIUpdateInvoiceStatus = apiFunction.UpdateInvoiceStatus();

  const [orderInvoice, setOrderInvoice] = React.useState(new MDeliveryOrder());
  const [listProductOfInvoice, setListProductOfInvoice] = React.useState<
    MProductOrder[]
  >([]);
  const [product, setProduct] = React.useState(new MProductOrder());
  const [loadingSearch, setLoadingSearch] = React.useState(false);
  const [isKeyboardVisible, setKeyboardVisible] = React.useState(false);
  const [selectCode, setSelectCode] = React.useState(false);
  const [requestFocusCode, setRequestFocusCode] = React.useState(false);
  const [titleAction, setTitleAction] = React.useState("");
  const { showToast } = useToast();
  const [loadingStates, setLoadingStates] = React.useState({
    GetOrderInvoiceByCode: false,
    SearchProduct: false,
    UpdateReceivedQuantityProduct: false,
    APIUpdateInvoiceStatus: false,
  });
  const [showDialog, setShowDialog] = React.useState(false);
  const [messageDialog, setMessageDialog] = React.useState(null);
  const [titleDialog, setTitleDialog] = React.useState("");
  const [dialogAction, setDialogAction] = React.useState(null); // Store the action for onPressOK
  const { handleSound } = useSound();
  const [shownBtnClose, setShowBtnClose] = React.useState(true);
  const [preventBlur, setPreventBlur] = React.useState(false);

  const { KeyEventModule } = NativeModules;
  // #region Effect
  React.useEffect(() => {
    const keyboardShowListener = Keyboard.addListener("keyboardDidShow", () =>
      setKeyboardVisible(true)
    );
    const keyboardHideListener = Keyboard.addListener("keyboardDidHide", () =>
      setKeyboardVisible(false)
    );
    return () => {
      keyboardShowListener.remove();
      keyboardHideListener.remove();
    };
  }, []);

  React.useEffect(() => {
    setLoadingStates((prev) => ({
      ...prev,
      GetOrderInvoiceByCode: APIGetOrderInvoiceByCode.loading,
      UpdateReceivedQuantityProduct: APIUpdateReceivedQuantityProduct.loading,
      SearchProduct: loadingSearch,
      UpdateInvoiceStatus: APIUpdateInvoiceStatus.loading,
    }));
  }, [
    APIGetOrderInvoiceByCode.loading,
    APIUpdateReceivedQuantityProduct.loading,
    loadingSearch,
    APIUpdateInvoiceStatus.loading,
  ]);

  React.useEffect(() => {
    if (itemInvoice && Validator.hasValue(itemInvoice.InvoiceNo)) {
      GetOrderInvoiceByCode(itemInvoice.InvoiceNo);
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

  // F5 key listener để mở dialog
  useEffect(() => {
    const eventEmitter = new NativeEventEmitter(KeyEventModule);

    const subscription = eventEmitter.addListener("onKeyEvent", (event) => {
      const keyCode = event?.keyCode;
      console.log("🟨 Main Key Event:", keyCode, "Dialog visible:", showDialog);

      // F5 để mở dialog confirm nhận sản phẩm
      if (keyCode === ENUM_FN_KEY.F5 && !showDialog) {
        handleReceivedProduct(product);
      }
    });

    return () => subscription.remove();
  }, [product, showDialog]);

  // let isAlertShown = false;

  // useEffect(() => {
  //   const eventEmitter = new NativeEventEmitter(KeyEventModule);
  //   const subscription = eventEmitter.addListener("onKeyEvent", (event) => {
  //     console.log("Key pressed:", event.keyCode);
  //     const keyLabel = `KeyCode: ${event.keyCode}`;
  //     if (!isAlertShown) {
  //       isAlertShown = true;
  //       Alert.alert("Thông báo", `Phím được nhấn: ${keyLabel}`, [
  //         {
  //           text: "OK",
  //           onPress: () => {
  //             isAlertShown = false;
  //           },
  //         },
  //       ]);
  //     }
  //   });
  //   return () => {
  //     subscription.remove();
  //   };
  // }, []);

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
          if (
            result.ObjectReturn.Quantity ===
            result.ObjectReturn.TotalReceivedQuantity
          ) {
            setShowDialog(true);
            setSelectCode(false);
            const message = (
              <View>
                <Text style={{ textAlign: "center", marginBottom: 20 }}>
                  {" "}
                  Hóa đơn
                  <Text style={{ color: palette.Black, fontWeight: "bold" }}>
                    {" "}
                    {result.ObjectReturn.InvoiceNo}{" "}
                  </Text>
                  Đã nhận đủ sản phẩm nên
                  <Text
                    style={{ color: palette.Orange_500, fontWeight: "bold" }}
                  >
                    {" "}
                    HOÀN TẤT NHẬN HÀNG{" "}
                  </Text>
                </Text>
              </View>
            );
            setShowBtnClose(true);
            setMessageDialog(message);
            setDialogAction(() => () => {
              handleUpdateInvoiceStatus(orderInvoice, 6);
              // setRequestFocusCode(true);
            });
          }
        } else {
          if (Validator.hasValue(result.ErrorString)) {
            setShowDialog(true);
            setMessageDialog(result.ErrorString);
            setTitleDialog("Lỗi");
            setDialogAction(null);
          } else {
            showToast("Đã xảy ra lỗi khi Lấy hóa đơn", ENumToastType.ERROR);
          }
        }
      }
    } catch (error) {
      setTitleDialog("Lỗi");
      setShowDialog(true);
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
      const params = {
        ListDTO: [{ ...orderInvoice, CodeSync: null }],
        StatusID,
      };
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
            handleBack();
            handleSound("success");
          }
        } else {
          if (Validator.hasValue(result.ErrorString)) {
            setTitleDialog("Lỗi");
            setShowDialog(true);
            setMessageDialog(result.ErrorString);
            setDialogAction(null);
          } else {
            showToast("Đã xảy ra lỗi khi Trả hóa đơn", ENumToastType.ERROR);
          }
          handleSound("error");
        }
      }
    } catch (error) {
      handleSound("error");
      setTitleDialog("Lỗi");
      setShowDialog(true);
      setMessageDialog(error instanceof Error ? error.message : String(error));
      setDialogAction(null);
      handleBack();
    }
  };

  const UpdateReceivedQuantityProduct = async (product: MProductOrder) => {
    try {
      const result: MReponseModel =
        await APIUpdateReceivedQuantityProduct.fetchData(product);
      // console.log(result);
      if (result && result.StatusCode == 0) {
        if (result.ObjectReturn) {
          if (
            result.ObjectReturn.Quantity ===
            result.ObjectReturn.TotalReceivedQuantity
          ) {
            // setShowDialog(true);
            // const message = (
            //   <View>
            //     <Text style={{ textAlign: "center", marginBottom: 20 }}>
            //       {" "}
            //       Hóa đơn
            //       <Text style={{ color: palette.Black, fontWeight: "bold" }}>
            //         {" "}
            //         {result.ObjectReturn.InvoiceNo}{" "}
            //       </Text>
            //       Đã nhận đủ sản phẩm nên
            //       <Text
            //         style={{ color: palette.Orange_500, fontWeight: "bold" }}
            //       >
            //         {" "}
            //         HOÀN TẤT NHẬN HÀNG{" "}
            //       </Text>
            //     </Text>
            //   </View>
            // );
            // setShowBtnClose(true);
            // setMessageDialog(message);
            // setDialogAction(() => () => {
            //   handleUpdateInvoiceStatus(orderInvoice, 6);
            //   // setRequestFocusCode(true);
            // });
            GetOrderInvoiceByCode(itemInvoice.InvoiceNo);
          } else {
            setRequestFocusCode(true);
          }

          setOrderInvoice(result.ObjectReturn);
          setListProductOfInvoice(result.ObjectReturn.ListProduct);
          setProduct(new MProductOrder());
          handleSound("success");
          showToast("Nhận sản phẩm thành công", ENumToastType.SUCCESS);
        }
      } else {
        handleSound("error");
        if (Validator.hasValue(result.ErrorString)) {
          setTitleDialog("Lỗi");
          setShowDialog(true);
          setMessageDialog(result.ErrorString);
          setDialogAction(null);
        } else {
          setTitleDialog("Lỗi");
          setShowDialog(true);
          setMessageDialog("Đã xảy ra lỗi khi Nhận sản phẩm");
          setDialogAction(null);
        }
      }
    } catch (error) {
      setTitleDialog("Lỗi");
      setShowDialog(true);
      setMessageDialog(error instanceof Error ? error.message : String(error));
      setDialogAction(null);
      handleBack();
    }
  };
  // #endregion

  // #region Function
  const handleSearchProduct = (barcode: string) => {
    setSelectCode(false);
    setRequestFocusCode(false);
    if (Validator.hasValue(barcode)) {
      setLoadingSearch(true);
      const searchBarcode = barcode.trim();
      setTimeout(() => {
        // Tìm tất cả sản phẩm có Barcode khớp
        const matchedProducts = listProductOfInvoice.filter(
          (product) => product.Barcode === searchBarcode
        );

        if (matchedProducts.length > 0) {
          // Tìm sản phẩm chưa nhận đủ số lượng
          const availableProduct = matchedProducts.find(
            (product) => product.ReceivedQuantity < product.Quantity
          );

          if (availableProduct) {
            // Trường hợp tìm thấy sản phẩm chưa nhận đủ
            handleSound("success");
            setProduct(availableProduct);
            showToast("Quét sản phẩm thành công", ENumToastType.SUCCESS);
          } else {
            // Tất cả sản phẩm với Barcode này đã nhận đủ
            handleSound("success");
            setShowDialog(true);
            setTitleDialog("Thông báo");
            setShowBtnClose(false);
            const message = (
              <Text style={styles.dialogText}>
                Sản phẩm{" "}
                <Text
                  style={[styles.dialogTextBold, { color: palette.DarkGreen }]}
                >
                  {searchBarcode}
                </Text>{" "}
                đã nhận đủ số lượng
              </Text>
            );
            setMessageDialog(message);
            setDialogAction(() => () => setRequestFocusCode(true));
          }
        } else {
          // Không tìm thấy sản phẩm với Barcode này
          setShowDialog(true);
          const message = (
            <Text style={styles.dialogText}>
              Sản phẩm
              <Text style={[styles.dialogTextBold, { color: palette.Black }]}>
                {" "}
                {barcode}{" "}
              </Text>
              <Text
                style={[styles.dialogTextBold, { color: palette.Orange_500 }]}
              >
                {" "}
                KHÔNG{" "}
              </Text>
              tồn tại trong hóa đơn
            </Text>
          );

          setShowBtnClose(false);
          setMessageDialog(message);
          setLoadingSearch(false);
          setSelectCode(true);
          setRequestFocusCode(true);
          handleSound("error");
          setProduct(new MProductOrder());
        }
        setLoadingSearch(false);
      }, 100);
    } else {
      showToast("Vui lòng quét sản phẩm nhận hàng");
    }
  };

  const handleReceivedProduct = (product: MProductOrder) => {
    if (product && product.Code > 0) {
      setShowDialog(true);
      setTitleDialog("Xác nhận");
      setShowBtnClose(true);
      const message = (
        <Text style={styles.dialogText}>
          Bạn có chắc chắn muốn nhận sản phẩm{" "}
          <Text style={[styles.dialogTextBold, { color: palette.DarkGreen }]}>
            {product.Barcode} | {product.VNName}
          </Text>{" "}
          không?
        </Text>
      );
      setMessageDialog(message);
      setDialogAction(() => () => UpdateReceivedQuantityProduct(product));
      // setRequestFocusCode(true)
    } else {
      showToast("Vui lòng quét để nhận sản phẩm");
    }
  };

  const handleReturnInvoice = () => {
    setPreventBlur(true); // Ngăn blur khi nhấn button

    // Thực hiện hành động của button
    setShowDialog(true);
    setTitleDialog("Xác nhận");
    setShowBtnClose(true);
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

    setTimeout(() => setPreventBlur(false), 100); // Đặt lại trạng thái
  };

  const handleUpdateInvoiceStatus = (
    orderInvoice: MDeliveryOrder,
    status: number
  ) => {
    setPreventBlur(true); // Ngăn blur khi nhấn button
    // Thực hiện hành động của button
    if (orderInvoice.Code > 0) {
      UpdateInvoiceStatus(orderInvoice, status);
    }
    setTimeout(() => setPreventBlur(false), 100); // Đặt lại trạng thái
  };

  const handleBack = () => {
    setPreventBlur(true); // Ngăn blur khi nhấn button
    props.navigation.goBack();
    zustandMMKVStorage.setItem("orderInvoice", JSON.stringify(orderInvoice));
    // Thực hiện hành động của button
    setTimeout(() => setPreventBlur(false), 100); // Đặt lại trạng thái
  };

  const onCloseDialog = () => {
    setShowDialog(false);
    setDialogAction(null); // Reset the action after closing
    if (
      !Validator.hasValue(orderInvoice.Code) ||
      !Validator.hasValue(orderInvoice.InvoiceNo)
    ) {
      props.navigation.goBack();
      zustandMMKVStorage.setItem("orderInvoice", JSON.stringify(itemInvoice));
    }
  };

  const handleNavigateDetail = () => {
    setPreventBlur(true); // Ngăn blur khi nhấn button
    props.navigation.navigate(ENUM_SCREEN_NAME.RECEIVING_DETAIL_SCREEN, {
      ...orderInvoice,
    });
    setTimeout(() => setPreventBlur(false), 100); // Đặt lại trạng thái
  };

  // Scroll to bottom when product list changes or new product is selected
  useEffect(() => {
    if (listProductOfInvoice.length > 0 || product.Code > 0) {
      setTimeout(scrollToBottom, 100);
    }
  }, [listProductOfInvoice, product]);

  // Function to scroll to the bottom of body2Container
  const body2ContainerRef = useRef(null);
  const scrollToBottom = () => {
    if (body2ContainerRef.current) {
      body2ContainerRef.current.scrollToEnd({ animated: true });
    }
  };
  // #endregion
  // #endregion

  // #region Render
  return (
    <View style={styles.container}>
      <CLoading
        loading={Object.values(loadingStates).some((loading) => loading)}
      />
      <CDialog
        visible={showDialog}
        onClose={() => onCloseDialog()}
        showButtonClose={shownBtnClose}
        title={titleDialog}
        message={messageDialog}
        onPressOK={dialogAction}
        enableKeyboardShortcut={true} // Enable Enter key shortcut
      />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollViewContent}
        ref={body2ContainerRef}
      >
        {/* body1 */}
        <View style={styles.container1}>
          <View style={styles.header}>
            <Text style={styles.headerText}>Thông tin nhận hàng</Text>
            <TouchableOpacity
              style={styles.buttonKH}
              onPress={handleNavigateDetail}
            >
              <FontAwesomeIcon
                size={18}
                color={palette.Light_Blue}
                icon={faList}
              />
              <Text style={styles.buttonText}>Xem chi tiết</Text>
            </TouchableOpacity>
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
                        orderInvoice.TotalReceivedQuantity <
                        orderInvoice.Quantity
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
                style={[
                  styles.value,
                  styles.valueBold,
                  { color: palette.Black },
                ]}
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
                style={[
                  styles.value,
                  styles.valueBold,
                  { color: palette.Black },
                ]}
              >
                {orderInvoice.AmountAfterVAT?.toLocaleString("en-US", {
                  minimumFractionDigits: 0,
                  maximumFractionDigits: 1,
                })}
              </Text>
            </View>
          </View>
        </View>
        {/* body2 */}
        <View style={styles.body2Container}>
          <CCustomInput
            label="Quét sản phẩm nhận hàng"
            isFocus={true}
            showSoftInputOnFocus={false}
            selectTextOnFocus={true}
            focusable={selectCode}
            requestFocus={requestFocusCode}
            showScanButton={true}
            onBlurValue={handleSearchProduct}
            preventBlur={preventBlur}
            showClearButton={true}
          />
          {product && product.Code > 0 && (
            <View>
              <View style={styles.productItem}>
                <Image
                  resizeMode="cover"
                  source={
                    product?.ImageThumb
                      ? { uri: product.ImageThumb }
                      : require("../../../assets/images/no-product.png")
                  }
                  style={styles.imageProduct}
                />
                <View style={styles.productNameContainer}>
                  <Text style={styles.productText}>
                    {product.Barcode} | {product.VNName}
                  </Text>
                </View>
              </View>
              <View style={styles.productDetails}>
                <View style={styles.quantityPriceRow}>
                  <View style={styles.quantityContainer}>
                    <Text style={styles.labelText}>Số lượng phải nhận</Text>
                    <Text
                      style={[styles.valueText, { color: palette.Red_600 }]}
                    >
                      {product.Quantity}
                    </Text>
                  </View>
                  <View style={styles.priceContainer}>
                    <Text style={styles.labelText}>Đơn giá</Text>
                    <Text style={[styles.valueText, { color: palette.Black }]}>
                      {product.Price?.toLocaleString("en-US", {
                        minimumFractionDigits: 0,
                        maximumFractionDigits: 1,
                      })}
                    </Text>
                  </View>
                </View>
                {product.DateMin && (
                  <View style={styles.dateRow}>
                    <Text style={styles.labelText}>Yêu cầu date tối thiếu</Text>
                    <Text
                      style={[styles.valueText, { color: palette.Red_600 }]}
                    >
                      {Validator.formatDate(product.DateMin, "date")}
                    </Text>
                  </View>
                )}
                {product.RemarkWarehouse && (
                  <View
                    style={[
                      styles.dateRow,
                      {
                        backgroundColor: "yellow",
                        alignItems: "center",
                        padding: 7,
                        borderRadius: 5,
                        width: "auto",
                      },
                    ]}
                  >
                    <Text style={[styles.labelText, { fontWeight: "bold" }]}>
                      {product.RemarkWarehouse}
                    </Text>
                  </View>
                )}
              </View>
            </View>
          )}
        </View>
      </ScrollView>
      {/* Footer */}
      <View style={styles.footer}>
        <FormContainerAnimated show={!isKeyboardVisible}>
          <View style={styles.btnArea}>
            <TouchableOpacity
              style={[styles.btnAction, styles.btnBack]}
              onPress={handleBack}
            >
              <Text style={styles.textBtn}>QUAY LẠI</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.btnAction, styles.btnReturn]}
              onPress={handleReturnInvoice}
            >
              <Text style={styles.textBtn}>TRẢ HÓA ĐƠN</Text>
            </TouchableOpacity>
            {orderInvoice.Quantity != orderInvoice.TotalReceivedQuantity ? (
              <TouchableOpacity
                style={[styles.btnAction, styles.btnReceive]}
                onPress={() => handleReceivedProduct(product)}
              >
                <Text style={styles.textBtn}>F5</Text>
                <Text style={styles.textBtn}>NHẬN SẢN PHẨM</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={[styles.btnAction, styles.btnComplete]}
                onPress={() => handleUpdateInvoiceStatus(orderInvoice, 6)}
              >
                <Text style={styles.textBtn}>F5</Text>
                <Text style={styles.textBtn}>HOÀN TẤT NHẬN</Text>
              </TouchableOpacity>
            )}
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
  scrollView: {
    flex: 1,
  },
  scrollViewContent: {
    paddingBottom: HEIGHT * 0.15,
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
  buttonKH: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingVertical: 5,
    paddingHorizontal: 10,
  },
  buttonText: {
    color: palette.Light_Blue,
    fontWeight: "500",
    fontSize: scaleFont(14),
    marginTop: 3,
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
  body2Container: {
    marginTop: 10,
    paddingBottom: 20,
  },

  productItem: {
    flexDirection: "row",
    justifyContent: "flex-start",
    alignItems: "center",
    gap: WIDTH * 0.03, // Scaled gap (originally 10)
    paddingVertical: HEIGHT * 0.015, // Scaled padding (originally 10)
  },
  imageProduct: {
    width: WIDTH * 0.15, // Scaled image width (originally 50)
    height: WIDTH * 0.15, // Scaled image height (originally 50)
  },
  productNameContainer: {
    flex: 1, // Allow the name to take remaining space
  },
  productText: {
    color: palette.Black,
    fontSize: scaleFont(14), // Already using scaleFont
  },
  productDetails: {
    paddingHorizontal: WIDTH * 0.08, // Scaled padding (originally 30)
  },
  quantityPriceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  quantityContainer: {
    alignItems: "center",
    width: scaleWidth(0.35), // Scaled width for quantity (adjusted to fit)
  },
  priceContainer: {
    alignItems: "flex-end",
    width: scaleWidth(0.35), // Scaled width for price (adjusted to fit)
  },
  dateRow: {
    marginTop: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
  },
  labelText: {
    color: palette.Black,
    fontSize: scaleFont(14), // Scaled font size (originally 14)
  },
  valueText: {
    fontSize: scaleFont(25), // Scaled font size (originally 25)
    fontWeight: "bold",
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
  },
  btnReturn: {
    width: "34%",
    backgroundColor: palette.Orange_500,
  },
  btnReceive: {
    width: "34%",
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

export default SrcReceivingDetail;

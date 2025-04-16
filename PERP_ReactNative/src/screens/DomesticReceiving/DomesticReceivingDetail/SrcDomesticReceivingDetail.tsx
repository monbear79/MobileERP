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
} from "react-native";
import { StyleSheet } from "react-native";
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

const SrcReceivingDetail: React.FC = (props: any) => {
  const itemInvoice = props.route.params;
  //api service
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

  const { showToast } = useToast();

  const [loadingStates, setLoadingStates] = React.useState({
    GetOrderInvoiceByCode: false,
    SearchProduct: false,
    UpdateReceivedQuantityProduct: false,
    APIUpdateInvoiceStatus: false,
  });
  //Dialog
  const [showDialog, setShowDialog] = React.useState(false);
  const [messageDialog, setMessageDialog] = React.useState(null);
  const [titleDialog, setTitleDialog] = React.useState("");

  //#region  Effect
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
      return true; // Ngăn chặn hành vi mặc định
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );

    return () => backHandler.remove();
  }, []);
  //#endregion

  //#region  API

  const GetOrderInvoiceByCode = async (invoice: string) => {
    try {
      const result: MReponseModel = await APIGetOrderInvoiceByCode.fetchData(
        invoice
      );
      if (result) {
        if (result.ObjectReturn || result.StatusCode == 0) {
          setOrderInvoice(result.ObjectReturn);
          setListProductOfInvoice(result.ObjectReturn.ListProduct);
          // if(APIGetOrderInvoiceByCode.loading == false){
          //     showToast("Lấy thông tin hóa đơn thành công",ENumToastType.SUCCESS)
          // }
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
            setMessageDialog(message);
          }
        } else {
          if (Validator.hasValue(result.ErrorString)) {
            setShowDialog(true);
            setMessageDialog(result.ErrorString);
            setTitleDialog("Lỗi");
          } else {
            showToast("Đã xảy ra lỗi khi Lấy hóa đơn", ENumToastType.ERROR);
          }
        }
      }
    } catch (error) {
      setTitleDialog("Lỗi");
      setShowDialog(true);
      setMessageDialog(error instanceof Error ? error.message : String(error));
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
        StatusID: StatusID,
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
          }
        } else {
          if (Validator.hasValue(result.ErrorString)) {
            setTitleDialog("Lỗi");
            setShowDialog(true);
            setMessageDialog(result.ErrorString);
          } else {
            showToast("Đã xảy ra lỗi khi Trả hóa đơn", ENumToastType.ERROR);
          }
        }
      }
    } catch (error) {
      setTitleDialog("Lỗi");
      setShowDialog(true);
      setMessageDialog(error instanceof Error ? error.message : String(error));
      handleBack();
    }
  };

  const UpdateReceivedQuantityProduct = async (product: MProductOrder) => {
    try {
      const result: MReponseModel =
        await APIUpdateReceivedQuantityProduct.fetchData(product);

      if (result) {
        if (result.ObjectReturn || result.StatusCode == 0) {
          setOrderInvoice(result.ObjectReturn);
          setListProductOfInvoice(result.ObjectReturn.ListProduct);
          setProduct(new MProductOrder());
          if (APIGetOrderInvoiceByCode.loading == false) {
            showToast("Nhận sản phẩm thành công", ENumToastType.SUCCESS);
          }
          if (
            result.ObjectReturn.Quantity ===
            result.ObjectReturn.TotalReceivedQuantity
          ) {
            setShowDialog(true);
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
            setMessageDialog(message);
          }
        } else {
          if (Validator.hasValue(result.ErrorString)) {
            setTitleDialog("Lỗi");
            setShowDialog(true);
            setMessageDialog(result.ErrorString);
          } else {
            showToast("Đã xảy ra lỗi khi Nhận sản phẩm");
          }
        }
      }
    } catch (error) {
      setTitleDialog("Lỗi");
      setShowDialog(true);
      setMessageDialog(error instanceof Error ? error.message : String(error));
      handleBack();
    }
  };
  //#endregion

  //#region Function

  const handleSearchProduct = (barcode: string) => {
    setSelectCode(false);
    setRequestFocusCode(false);
    if (Validator.hasValue(barcode)) {
      setLoadingSearch(true);
      const searchBarcode = barcode.trim();

      // Simulate a 0.5-second delay
      setTimeout(() => {
        // Find the product with exactly matching barcode
        const foundProduct = listProductOfInvoice.find(
          (product) => product.Barcode === searchBarcode
        );

        if (Validator.hasValue(foundProduct)) {
          if (foundProduct.Quantity == foundProduct.ReceivedQuantity) {
            setShowDialog(true);
            setTitleDialog("Thông báo");
            const message = (
              <Text
                style={{
                  paddingBottom: 10,
                  color: palette.Black,
                  alignItems: "center",
                  textAlign: "center",
                }}
              >
                Sản phẩm{" "}
                <Text style={{ color: palette.DarkGreen, fontWeight: "bold" }}>
                  {foundProduct.Barcode}
                </Text>{" "}
                đã nhận đủ số lượng
              </Text>
            );
            setMessageDialog(message);
          } else if (foundProduct.ReceivedQuantity < foundProduct.Quantity) {
            setProduct(foundProduct);
            showToast("Quét sản phẩm thành công", ENumToastType.SUCCESS);
          }
          setLoadingSearch(false);
        } else {
          setShowDialog(true);
          const message = (
            <Text style={{ textAlign: "center", marginBottom: 20 }}>
              Sản phẩm
              <Text style={{ color: palette.Black, fontWeight: "bold" }}>
                {" "}
                {barcode}{" "}
              </Text>
              <Text style={{ color: palette.Orange_500, fontWeight: "bold" }}>
                {" "}
                KHÔNG{" "}
              </Text>
              tồn tại trong hóa đơn
            </Text>
          );
          setMessageDialog(message);
          setLoadingSearch(false);
          setSelectCode(true);
          setRequestFocusCode(true);
        }
      }, 100);
    } else {
      showToast("Vui lòng quét sản phẩm nhận hàng");
    }
  };

  const handleReceivedProduct = (product: MProductOrder) => {
    if (product && product.Code > 0) {
      UpdateReceivedQuantityProduct(product);
    } else {
      showToast("Vui lòng quét để nhận sản phẩm");
    }
  };

  const handleUpdateInvoiceStatus = (
    orderInvoice: MDeliveryOrder,
    status: number
  ) => {
    if (orderInvoice.Code > 0) {
      UpdateInvoiceStatus(orderInvoice, status);
    }
  };

  const handleBack = () => {
    props.navigation.goBack();
    zustandMMKVStorage.setItem("orderInvoice", JSON.stringify(orderInvoice));
  };

  const onCloseDialog = () => {
    setShowDialog(false);
    if (
      !Validator.hasValue(orderInvoice.Code) ||
      !Validator.hasValue(orderInvoice.InvoiceNo)
    ) {
      props.navigation.goBack();
      zustandMMKVStorage.setItem("orderInvoice", JSON.stringify(itemInvoice));
    }
  };
  //#endregion

  return (
    <ScrollView>
      <View style={styles.container}>
        <CLoading
          loading={Object.values(loadingStates).some((loading) => loading)}
        />
        <CDialog
          visible={showDialog}
          onClose={() => onCloseDialog()}
          title={titleDialog}
          message={messageDialog}
          onPressOK={() => {
            setSelectCode(true);
            setRequestFocusCode(true);
          }}
        />
        {/* body1 */}
        <View
          style={{
            flexDirection: "column",
            gap: 5,
            borderBottomWidth: 1,
            borderStyle: "dotted",
          }}
        >
          <View style={styles.label}>
            <Text style={styles.labelWidth}>Nhà cung cấp</Text>
            <Text
              numberOfLines={2}
              style={{
                color: palette.Black,
                fontWeight: "bold",
                width: WIDTH - 120,
              }}
            >
              : {itemInvoice.SupplierName}
            </Text>
          </View>
          <View style={styles.label}>
            <Text style={styles.labelWidth}>Đăng ký giao</Text>
            <Text
              numberOfLines={2}
              style={{
                color: palette.Black,
                fontWeight: "bold",
                width: WIDTH - 120,
              }}
            >
              :{" "}
              <Text style={{ color: palette.DarkGreen }}>
                {orderInvoice?.InvoiceNo}
              </Text>{" "}
              | {Validator.formatDate(orderInvoice?.InvoiceDate, "date")}
            </Text>
          </View>
          <View
            style={{ flexDirection: "row", justifyContent: "space-between" }}
          >
            <Text style={{ fontWeight: "bold", color: palette.Black }}>
              Thông tin nhận hàng
            </Text>
            <TouchableOpacity
              style={styles.buttonKH}
              onPress={() =>
                props.navigation.navigate(
                  ENUM_SCREEN_NAME.RECEIVING_DETAIL_SCREEN,
                  { ...orderInvoice, SupplierName: itemInvoice.SupplierName }
                )
              }
            >
              <FontAwesomeIcon
                size={18}
                color={palette.Light_Blue}
                icon={faList}
              />
              <Text
                style={[
                  styles.label,
                  {
                    color: palette.Light_Blue,
                    fontWeight: "500",
                    marginTop: 3,
                  },
                ]}
              >
                Xem chi tiết
              </Text>
            </TouchableOpacity>
          </View>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              paddingLeft: 20,
              paddingRight: 20,
              alignItems: "center",
              gap: 10,
              paddingBottom: 10,
            }}
          >
            <View style={styles.infoItem}>
              <View style={styles.infoDetail}>
                <Text style={styles.labelInfo}>SKU</Text>
                <Text style={{ color: palette.DarkGreen, fontWeight: "bold" }}>
                  :{" "}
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
              <View style={styles.infoDetail}>
                <Text style={styles.labelInfo}>Số lượng</Text>
                <Text style={{ color: palette.DarkGreen, fontWeight: "bold" }}>
                  :{" "}
                  <Text
                    style={{
                      color:
                        orderInvoice.TotalReceivedQuantity <
                        orderInvoice.Quantity
                          ? palette.Red_600
                          : palette.DarkGreen,
                    }}
                  >
                    {orderInvoice.TotalReceivedQuantity
                      ? orderInvoice.TotalReceivedQuantity
                      : 0}
                  </Text>{" "}
                  / {orderInvoice.Quantity}
                </Text>
              </View>
              <View style={styles.infoDetail}>
                <Text style={styles.labelInfo}>Giá trị hóa đơn</Text>
                <Text style={{ color: palette.Black, fontWeight: "bold" }}>
                  :{" "}
                  {Math.floor(orderInvoice.AmountAfterVAT).toLocaleString(
                    "en-US"
                  )}
                </Text>
              </View>
            </View>
            {/* <View style={{width:WIDTH-230, backgroundColor:'yellow',padding:5}}>
                  <Text style={{color:palette.Black,fontWeight:'bold',fontStyle:'italic'}}>hàng quà tặng kèm theo sản phẩm là gấu bông, xe, hộp sữa</Text>
                </View> */}
          </View>
        </View>
        {/* body2 */}
        <View style={{ marginTop: 10, height: HEIGHT - 300 }}>
          <CCustomInput
            label="Quét sản phẩm nhận hàng"
            isFocus={true}
            selectTextOnFocus={true}
            focusable={selectCode}
            requestFocus={requestFocusCode}
            showScanButton={true}
            onBlurValue={handleSearchProduct}
          />
          {product && product.Code > 0 && (
            <View>
              <View style={styles.productItem2}>
                <Image
                  resizeMode="cover"
                  source={
                    product?.ImageThumb
                      ? { uri: product.ImageThumb }
                      : require("../../../assets/images/no-product.png")
                  }
                  style={styles.imageProduct}
                />
                <View>
                  <Text style={{ color: palette.Black }}>
                    {product.Barcode} | {product.VNName}
                  </Text>
                </View>
              </View>

              <View>
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    paddingLeft: 30,
                    paddingRight: 30,
                  }}
                >
                  <View style={{ alignItems: "center", marginLeft: 30 }}>
                    <Text style={{ color: palette.Black }}>
                      Số lượng phải nhận
                    </Text>
                    <Text
                      style={{
                        fontSize: 25,
                        color: palette.Red_600,
                        fontWeight: "bold",
                      }}
                    >
                      {product.Quantity}
                    </Text>
                  </View>
                  <View style={{ alignItems: "flex-end" }}>
                    <Text style={{ color: palette.Black }}>Đơn giá</Text>
                    <Text
                      style={{
                        fontSize: 25,
                        color: palette.Black,
                        fontWeight: "bold",
                      }}
                    >
                      {Math.floor(product.TotalAmountWithVAT).toLocaleString(
                        "en-US"
                      )}
                    </Text>
                  </View>
                </View>
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    paddingLeft: 30,
                    paddingRight: 30,
                    alignItems: "baseline",
                  }}
                >
                  <Text
                    style={{
                      color: palette.Black,
                      alignItems: "center",
                      marginLeft: 30,
                    }}
                  >
                    Yêu cầu date tối thiếu
                  </Text>
                  <Text
                    style={{
                      fontSize: 25,
                      color: palette.Red_600,
                      fontWeight: "bold",
                    }}
                  >
                    {Validator.formatDate(product.DateMin, "date")}
                  </Text>
                </View>
                {/* <View style={{backgroundColor:'yellow',padding:5,marginTop:5}}>
                    <Text style={{color:palette.Black,fontWeight:'bold',fontStyle:'italic'}}>hàng quà tặng kèm theo sản phẩm là gấu bông, xe, hộp sữa</Text>
                  </View> */}
              </View>
            </View>
          )}
        </View>

        <View style={styles.footer}>
          <FormContainerAnimated show={!isKeyboardVisible}>
            <View style={styles.btnArea}>
              <TouchableOpacity
                style={[styles.btnAction, { width: "29%" }]}
                onPress={handleBack}
              >
                <Text style={[styles.textBtn]}>QUAY LẠI</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.btnAction,
                  { width: "34%", backgroundColor: palette.Orange_500 },
                ]}
                onPress={() => handleUpdateInvoiceStatus(orderInvoice, 4)}
              >
                <Text style={styles.textBtn}>TRẢ HÓA ĐƠN</Text>
              </TouchableOpacity>
              {orderInvoice.Quantity != orderInvoice.TotalReceivedQuantity ? (
                <TouchableOpacity
                  style={[styles.btnAction, { width: "34%" }]}
                  onPress={() => handleReceivedProduct(product)}
                >
                  <Text style={styles.textBtn}>F5</Text>
                  <Text style={styles.textBtn}>NHẬN SẢN PHẨM</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  style={[styles.btnAction, { width: "34%" }]}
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
    </ScrollView>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 10,
  },
  label: {
    flexDirection: "row",
    fontSize: 14,
    paddingBottom: 5,
  },
  labelWidth: {
    width: WIDTH - 250,
    color: palette.Black,
    fontWeight: "bold",
  },
  buttonKH: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    justifyContent: "center",
  },
  infoItem: {},
  infoDetail: {
    flexDirection: "row",
  },
  labelInfo: {
    width: WIDTH - 220,
    color: palette.Black,
  },
  productItem2: {
    flexDirection: "row",
    justifyContent: "flex-start",
    alignItems: "center",
    gap: 10,
    paddingTop: 10,
    paddingBottom: 5,
    paddingRight: WIDTH - 350,
  },
  imageProduct: {
    // flex: 1,
    width: 50,
    height: 50,
    // width: 400,
    // objectFit: 'contain'
  },
  footer: {
    // position:'absolute',
    // bottom: 0,
    // left: 0,
    // right: 0,
    // backgroundColor:'white',
    // padding: 10,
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
  textBtn: {
    color: "white",
    fontWeight: "bold",
    textAlign: "center",
  },
});
export default SrcReceivingDetail;

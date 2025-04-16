import * as React from "react";
import { zustandMMKVStorage } from "@/shared/utils/storage";
import { ENUM_FUNCTION_NAME } from "@/shared/enum/function-name.enum";
import { BackHandler, Image, Text, TouchableOpacity, View } from "react-native";
import { StyleSheet } from "react-native";
import { HEIGHT, WIDTH } from "@/shared/utils/responsive";
import { palette } from "@/theme/themes";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { faList } from "@fortawesome/free-solid-svg-icons";
import CCustomInput from "@/shared/components/C-CustomInput/CCustomInput";
import FormContainerAnimated from "@/shared/components/C-FormContainerAnimated/FormContainerAnimated";
import { ENUM_SCREEN_NAME } from "@/shared/enum/screen-name.enum";
import CCustomSwipeList from "@/shared/components/C-CustomSwipeList/CCustomSwipeList";
import useApiFunction from "@/shared/services/hooks/useApiFunction";
import Validator from "@/shared/utils/dataValidate";
import MDeliveryOrder from "../shared/models/M-DeliveryOrder.model";
import MProductOrder from "../shared/models/M-ProductOrder.model";
import CLoading from "@/shared/components/C-Loading/C-Loading";
import MReponseModel from "@/shared/models/M-Reponse.model";
import { useToast } from "@/shared/contexts/toast.context";
import CDialog from "@/shared/components/C-Dialog/C-Dialog";
import { ENumToastType } from "@/shared/enum/toast-type.enum";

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

  const { showToast } = useToast();

  const [loadingStates, setLoadingStates] = React.useState({
    GetOrderInvoiceByCode: false,
    APIUpdateInvoiceStatus: false,
  });

  //#region Effect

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
        // const ListProductOfInvoice = [].concat(...Array(10).fill(itemInvoice.ListProduct));
        setListProductOfInvoice(itemInvoice.ListProduct);
      }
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

  //#region API
  const GetOrderInvoiceByCode = async (invoice: string) => {
    try {
      const result: MReponseModel = await APIGetOrderInvoiceByCode.fetchData(
        invoice
      );
      if (result) {
        if (result.ObjectReturn || result.StatusCode == 0) {
          setOrderInvoice(result.ObjectReturn);
          // const ListProductOfInvoice = [].concat(...Array(10).fill(result.ObjectReturn.ListProduct)); // push list

          setListProductOfInvoice(result.ObjectReturn.ListProduct);
          // if(APIUpdateInvoiceStatus.loading == false){
          //   showToast("Lấy thông tin hóa đơn thành công",ENumToastType.SUCCESS)
          // }
        } else {
          if (Validator.hasValue(result.ErrorString)) {
            setShowDialog(true);
            setMessageDialog(result.ErrorString);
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
        ListDTO: [orderInvoice],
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
            setMessageDialog(result.ErrorString);
          } else {
            showToast("Đã xảy ra lỗi khi Trả hóa đơn", ENumToastType.ERROR);
          }
        }
      }
    } catch (error) {
      setShowDialog(true);
      setMessageDialog(error instanceof Error ? error.message : String(error));
      handleBack();
    }
  };
  //#endregion

  //#region Function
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

  //#endregion
  return (
    <View style={styles.container}>
      <CLoading
        loading={Object.values(loadingStates).some((loading) => loading)}
      />
      <CDialog
        visible={showDialog}
        onClose={() => setShowDialog(false)}
        title={"Lỗi"}
        message={messageDialog}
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
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <Text style={{ fontWeight: "bold", color: palette.Black }}>
            Thông tin nhận hàng
          </Text>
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
                      orderInvoice.TotalReceivedQuantity < orderInvoice.Quantity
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
        </View>
      </View>
      {/* Grid */}
      {/* <View style={{paddingTop:10,height:HEIGHT - 360,backgroundColor:'red'}}> */}
      <CCustomSwipeList
        height={190}
        data={listProductOfInvoice}
        hasSearch={false}
        hasTitleHeader={false}
        customTitleGrid={
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              borderBottomWidth: 1,
              borderStyle: "solid",
              marginTop: 10,
            }}
          >
            <Text style={{ color: palette.Gray_700, fontWeight: "bold" }}>
              Tên sản phẩm
            </Text>
            <Text
              style={{
                color: palette.Gray_700,
                fontWeight: "bold",
                marginLeft: 30,
              }}
            >
              SL
            </Text>
            <Text style={{ color: palette.Gray_700, fontWeight: "bold" }}>
              Đơn giá
            </Text>
          </View>
        }
        showDeleteBtn={false}
        showEditBtn={false}
        customRenderItem={({ item }) => (
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              backgroundColor: "white",
              borderBottomWidth: 1,
              borderStyle: "dotted",
              paddingTop: 5,
              paddingBottom: 5,
            }}
          >
            <View style={{ width: WIDTH - 200 }}>
              <View>
                <Text
                  style={{
                    color:
                      item.Quantity == item.ReceivedQuantity
                        ? palette.DarkGreen
                        : palette.Gray_700,
                    fontWeight: "bold",
                  }}
                >
                  {item.Barcode}
                </Text>
                <Text
                  numberOfLines={2}
                  style={{
                    color:
                      item.Quantity == item.ReceivedQuantity
                        ? palette.DarkGreen
                        : palette.Black,
                    fontSize: 11,
                  }}
                >
                  {item.VNName}
                </Text>
              </View>
            </View>

            <View style={{ flexDirection: "column", justifyContent: "center" }}>
              <Text
                style={{
                  color:
                    item.Quantity == item.ReceivedQuantity
                      ? palette.DarkGreen
                      : palette.Black,
                  alignItems: "center",
                  textAlign: "center",
                }}
              >
                {item.Quantity}
              </Text>
            </View>
            <View
              style={{
                width: WIDTH - 250,
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "flex-end",
              }}
            >
              <Text
                style={{
                  color:
                    item.Quantity == item.ReceivedQuantity
                      ? palette.DarkGreen
                      : palette.Black,
                }}
              >
                {Math.floor(item.TotalAmountWithVAT).toLocaleString("en-US")}
              </Text>
            </View>
          </View>
        )}
      />
      {/* </View> */}
      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
        <TouchableOpacity
          style={[styles.btnAction, { width: "29%" }]}
          onPress={handleBack}
        >
          <Text style={styles.textBtn}>QUAY LẠI</Text>
        </TouchableOpacity>
        {orderInvoice.StatusID !== 6 ? (
          <>
            <TouchableOpacity
              onPress={() => handleUpdateInvoiceStatus(orderInvoice, 4)}
              style={[
                styles.btnAction,
                { width: "34%", backgroundColor: palette.Orange_500 },
              ]}
            >
              <Text style={styles.textBtn}>TRẢ HÓA ĐƠN</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => handleUpdateInvoiceStatus(orderInvoice, 6)}
              style={[
                styles.btnAction,
                { width: "34%", backgroundColor: palette.DarkGreen },
                orderInvoice.Quantity == orderInvoice.TotalReceivedQuantity
                  ? {}
                  : { pointerEvents: "none", opacity: 0.7 },
              ]}
            >
              <Text style={styles.textBtn}>F5</Text>
              <Text style={styles.textBtn}>HOÀN TẤT NHẬN</Text>
            </TouchableOpacity>
          </>
        ) : null}
      </View>
    </View>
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
    width: WIDTH - 230,
    color: palette.Black,
    fontWeight: "bold",
  },
  infoItem: {},
  infoDetail: {
    flexDirection: "row",
  },
  labelInfo: {
    width: WIDTH - 220,
    color: palette.Black,
  },
  btnAction: {
    backgroundColor: palette.DarkGreen,
    padding: 7,
    borderRadius: 5,
    height: 50,
    alignItems: "center",
    justifyContent: "center",
  },
  textBtn: {
    color: "white",
    fontWeight: "bold",
    textAlign: "center",
  },
});

export default SrcDomesticReceivingDetail;

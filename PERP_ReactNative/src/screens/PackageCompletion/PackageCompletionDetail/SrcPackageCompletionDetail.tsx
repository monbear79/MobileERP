import {
  Alert,
  BackHandler,
  Keyboard,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import * as React from "react";
import styles from "./SrcPackageCompletionDetailStyles";
import CCustomInput from "@/shared/components/C-CustomInput/CCustomInput";

import { ENUM_SCREEN_NAME } from "@/shared/enum/screen-name.enum";
import { zustandMMKVStorage } from "@/shared/utils/storage";
import { ENUM_FUNCTION_NAME } from "@/shared/enum/function-name.enum";
import useApiFunction from "@/shared/services/hooks/useApiFunction";
import MPackedOrder from "../shared/models/M-PackedOrder.model";
import { useToast } from "@/shared/contexts/toast.context";
import { ENumToastType } from "@/shared/enum/toast-type.enum";
import Validator from "@/shared/utils/dataValidate";
import CLoading from "@/shared/components/C-Loading/C-Loading";
import CDialog from "@/shared/components/C-Dialog/C-Dialog";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { faPrint } from "@fortawesome/free-solid-svg-icons";
import { s } from "@/shared/utils/responsive";
import useSound from "@/shared/services/hooks/useSound";
import MReponseModel from "@/shared/models/M-Reponse.model";

const SrcPackageCompletion: React.FC = (props: any) => {
  const [cartNo, setCartNo] = React.useState("");
  const defaultOrder = new MPackedOrder();
  const [order, setOrder] = React.useState(defaultOrder);
  const [codeOrder, setCodeOrder] = React.useState<string>("");
  const [statusCode, setStatusCode] = React.useState(-1);
  const [codePrinter, setCodePrinter] = React.useState("");
  const [isEditInput, setIsEditInput] = React.useState(false);
  const [selectCode, setSelectCode] = React.useState(false);
  const [requestFocusCode, setRequestFocusCode] = React.useState(false);
  const [requestFocusPrintCode, setRequestFocusPrintCode] =
    React.useState(false);

  const code = zustandMMKVStorage.getItem("PrinterCode");
  const initialFocus = !code;

  const [requestOpen, setRequestOpen] = React.useState(false);

  const [loadingStates, setLoadingStates] = React.useState({
    GetOrder: false,
    FinishPacking: false,
    PrintLabel: false,
  });
  //Dialog
  const [showDialog, setShowDialog] = React.useState(false);
  const [showDialogUpdate, setShowDialogUpdate] = React.useState(false);
  const [messageDialog, setMessageDialog] = React.useState("");
  const [titleDialog, setTitleDialog] = React.useState("");

  const [isFinish, setIsFinish] = React.useState(false);
  //toast
  const { showToast } = useToast();

  const { handleSound } = useSound();
  //api service
  const functionCache = zustandMMKVStorage.getItem(
    ENUM_FUNCTION_NAME.PACKAGE_COMPLETION_FUNCTION
  );
  const apiFunction = useApiFunction(functionCache);
  // api call
  const APIGetOrder = apiFunction.GetOrder2(cartNo);
  const APIFinishPacking = apiFunction.FinishPacking(order);
  const APIPrintLabelAgain = apiFunction.PrintLabelAgain();
  const data = 0;

  //#region hooks

  //loading
  React.useEffect(() => {
    setLoadingStates((prev) => ({
      ...prev,
      getMobileProduct: APIGetOrder.loading,
      getPrintUpdate: APIFinishPacking.loading,
      getPrintLabel: APIPrintLabelAgain.loading,
    }));
  }, [
    APIGetOrder.loading,
    APIFinishPacking.loading,
    APIPrintLabelAgain.loading,
  ]);

  //lỗi server
  React.useEffect(() => {
    // if (APIGetOrder.error) {
    //   setShowDialog(true);
    //   setMessageDialog(`Đã xảy ra lỗi khi lấy dữ liệu: ${APIGetOrder.error}`);
    //   setTitleDialog("Lỗi Server");
    //   handleSound("error");
    //   setRequestFocusCode(true);
    //   setIsEditInput(false);
    //   setCodeOrder("");
    // }
    if (APIFinishPacking.error) {
      // setOrder(defaultOrder)
      // setCodeOrder(null)
      // setStatusCode(-1)

      //message
      setShowDialogUpdate(true);
      setTitleDialog("Lỗi Server");
      setMessageDialog(
        `Đã xảy ra lỗi khi Hoàn tất đóng gói: ${APIFinishPacking.error}`
      );
      handleSound("error");
    }
    if (APIPrintLabelAgain.error) {
      handleSound("error");
      setShowDialogUpdate(true);
      setMessageDialog(
        `Đã xảy ra lỗi khi In Vận Đơn: ${APIPrintLabelAgain.error}`
      );
      setTitleDialog("Lỗi Server");
    }
    // setOrder({...defaultOrder})
    // setSelectCode(true)
  }, [APIFinishPacking.error, APIPrintLabelAgain.error]);

  //Init UI

  //Lấy đơn hàng
  React.useEffect(() => {
    if (APIGetOrder.data) {
      if (APIGetOrder.data.ObjectReturn) {
        setIsFinish(false);
        if (APIGetOrder.data.StatusCode == 0) {
          showToast(
            "Quét và hoàn tất đơn hàng thành công",
            ENumToastType.SUCCESS
          );
          setIsEditInput(false);
          setRequestFocusCode(true);
          setIsFinish(true);
        } else if (APIGetOrder.data.StatusCode == 1) {
          setOrder(APIGetOrder.data.ObjectReturn);
          setMessageDialog("Đơn hàng đã hoàn tất");
          setShowDialog(true);
          setTitleDialog("Hoàn tất");
          // setRequestFocusCode(true);
          // setSelectCode(true)
          setIsEditInput(false);
        } else if (APIGetOrder.data.StatusCode == 2) {
          setIsFinish(false);
          const setNoOfPackage = APIGetOrder.data.ObjectReturn.NoOfPackage;
          const setWeightReal = APIGetOrder.data.ObjectReturn.WeightReal;
          setOrder({
            ...APIGetOrder.data.ObjectReturn,
            NoOfPackage:
              setNoOfPackage && setNoOfPackage > 0 ? setNoOfPackage : 1,
            WeightReal: setWeightReal && setWeightReal > 0 ? setWeightReal : 2,
          });
          showToast("Quét đơn hàng thành công", ENumToastType.SUCCESS);
          setIsEditInput(true);
        }
        handleSound("success");
        setStatusCode(APIGetOrder.data.StatusCode);
        setCodeOrder(cartNo);
      } else {
        //set lại value đã nhập cho trường hợp cập nhật
        setShowDialog(true);
        setTitleDialog("Lỗi Server");
        setMessageDialog(
          `Đã xảy ra lỗi khi quét đơn: ${APIGetOrder.data.ErrorString}`
        );
        handleSound("error");
        setOrder({ ...defaultOrder, CartNo: cartNo });
        setCodeOrder("");
      }
    }
  }, [APIGetOrder.data]);

  // Hoàn tất đơn hàng
  React.useEffect(() => {
    if (APIFinishPacking.data && !APIFinishPacking.data?.ObjectReturn) {
      showToast("Hoàn tất đóng gói thành công", ENumToastType.SUCCESS);
      // setOrder(defaultOrder);
      setIsEditInput(false);
      handleSound("success");
      setIsFinish(true);
      setRequestFocusCode(true);
    } else if (
      APIFinishPacking.data &&
      APIFinishPacking.data?.StatusCode == 0 &&
      APIFinishPacking.data?.ObjectReturn
    ) {
      showToast("Hoàn tất đóng gói thành công", ENumToastType.SUCCESS);
      // setOrder(defaultOrder);
      setIsEditInput(false);
      handleSound("success");
      setIsFinish(true);
      setRequestFocusCode(true);
    } else if (
      APIFinishPacking.data &&
      APIFinishPacking.data?.StatusCode != 0
    ) {
      setShowDialogUpdate(true);
      setTitleDialog("Lỗi Server");
      setMessageDialog(
        `Đã xảy ra lỗi khi Hoàn tất đóng gói: ${APIFinishPacking.data?.ErrorString}`
      );
      handleSound("error");
    }
  }, [APIFinishPacking.data]);

  // back navigate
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

  React.useEffect(() => {
    const code = zustandMMKVStorage.getItem("PrinterCode");
    if (code) {
      const parseCode = JSON.parse(code.toString());
      setCodePrinter(parseCode);
    } else {
      setTitleDialog("Thông báo");
      setShowDialog(true);
      setMessageDialog("Mã máy in không hợp lệ. Vui lòng quét lại mã QR");
    }
  }, []);

  //#endregion

  //#region  function
  const handleCartNo = async (cartNo: string) => {
    setSelectCode(false);
    setRequestFocusCode(false);
    if (Validator.hasValue(cartNo)) {
      setCartNo(cartNo);
      await APIGetOrder.fetchData(cartNo);
    } else {
      setCartNo(cartNo);
      setOrder(defaultOrder);
      setCodeOrder(null);
      setStatusCode(-1);
      showToast("Vui lòng nhập vào mã đơn hàng");
    }
  };

  const handleGetOrderPacked = (value: any, fieldName: string) => {
    setOrder((prev) => ({
      ...prev,
      [fieldName]: value,
    }));
  };

  const handleUpdateOrderPacked = (orderPacked: MPackedOrder) => {
    // if(!Validator.hasValue(orderPacked.CartNo)){
    //     showToast("Bạn chưa nhập vào Đơn hàng",ENumToastType.WARNING)
    // }else if(!Validator.hasValue(orderPacked.NoOfPackage)){
    //     showToast("Bạn chưa nhập vào Số kiện hàng",ENumToastType.WARNING)
    // }else if(!Validator.hasValue(orderPacked.WeightReal)){
    //     showToast("Bạn chưa nhập vào Cân nặng",ENumToastType.WARNING)
    // }else if(orderPacked.NoOfPackage < 0 || orderPacked.WeightReal < 0){
    //     showToast("Số kiện hàng và Cân nặng phải lớn hơn 0",ENumToastType.WARNING)
    // }else{
    APIFinishPacking.fetchData();
    // }
  };

  const handleBack = () => {
    props.navigation.navigate(ENUM_SCREEN_NAME.DASHBOARD_SCREEN);
  };

  const handleCloseDialog = (isFocusPrintCode: boolean) => {
    setShowDialog(false); // Đóng modal
    if (isFocusPrintCode) {
      setRequestFocusPrintCode(true);
    } else {
      setRequestFocusCode(true);
    }
  };

  const handleCheckInfo = () => {
    if (
      order.WeightReal > 0 &&
      order.NoOfPackage > 0 &&
      codePrinter &&
      isFinish == false
    ) {
      return true;
    } else {
      return false;
    }
  };

  // const handleGetPrintCode = (data) => {
  //     if (data) {
  //         setCodePrinter(data)
  //         zustandMMKVStorage.setItem('PrinterCode', JSON.stringify(data))
  //     }else{
  //         showToast("Mã máy in không được để trống", ENumToastType.WARNING)
  //         const code = zustandMMKVStorage.getItem('PrinterCode')
  //         if(code){
  //             setCodePrinter(JSON.parse(code.toString()))
  //         }else{
  //             setTitleDialog("Thông báo")
  //             setShowDialog(true)
  //             setMessageDialog("Mã máy in không hợp lệ. Vui lòng quét lại mã QR")
  //         }
  //     }
  // }

  const handleGetPrintCode = React.useCallback(async (data) => {
    setRequestFocusPrintCode(false);
    if (data) {
      zustandMMKVStorage.setItem("PrinterCode", JSON.stringify(data));
      setCodePrinter(data);
      showToast("Lấy Mã máy in thành công", ENumToastType.SUCCESS);
    } else {
      if (codePrinter) {
        setCodePrinter(data);
      }
      showToast("Vui lòng nhập vào mã máy");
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

  // In lại vận đơn
  const handlePrintLabel = async (order: MPackedOrder) => {
    setRequestFocusCode(false);
    if (order.Code == 0) {
      showToast(
        "Mã đơn hàng không tồn tại trong hệ thống",
        ENumToastType.ERROR
      );
      return;
    }
    if (!codePrinter) {
      setShowDialog(true);
      setMessageDialog("Mã máy in không được để trống");
      return;
    }

    try {
      const param = [order.Code];
      const result: MReponseModel = await APIPrintLabelAgain.fetchData(param);
      if (result && result.StatusCode == 0) {
        if (result.ObjectReturn == 0) {
          showToast("In lại vận đơn thành công ", ENumToastType.SUCCESS);
          handleSound("success");
        } else {
          handleSound("error");
          setShowDialogUpdate(true);
          setTitleDialog("Lỗi Server");
          if (Validator.hasValue(result?.ErrorString)) {
            setMessageDialog(
              `Đã xảy ra lỗi khi In lại Vận Đơn: ${result?.ErrorString}`
            );
          } else {
            setMessageDialog(`Đã xảy ra lỗi khi In lại Vận Đơn`);
          }
        }
      } else {
        handleSound("error");
        setShowDialogUpdate(true);
        setTitleDialog("Lỗi Server");
        if (Validator.hasValue(result?.ErrorString)) {
          setMessageDialog(
            `Đã xảy ra lỗi khi In lại Vận Đơn: ${result?.ErrorString}`
          );
        } else {
          setMessageDialog(`Đã xảy ra lỗi khi In lại Vận Đơn`);
        }
      }
    } catch (error) {
      // setShowDialogUpdate(true);
      // setMessageDialog(`Đã xảy ra lỗi khi IN VẬN ĐƠN : ${error}`);
    }
  };

  const handlePressScanButton = () => {
    return true;
  };

  // React.useEffect(() => {
  //     if(requestOpen){
  //         setRequestFocusCode(true)
  //     }
  //     setRequestOpen(false)
  // }, [requestOpen])

  //#region Render
  return (
    <ScrollView>
      <CDialog
        visible={showDialog || showDialogUpdate}
        onClose={() =>
          showDialog
            ? handleCloseDialog(initialFocus)
            : showDialogUpdate
            ? setShowDialogUpdate(false)
            : setShowDialogUpdate(false)
        }
        title={titleDialog}
        message={messageDialog}
        showButtonClose={false}
        onPressOK={() => {
          APIGetOrder?.data?.StatusCode == 1 && setRequestFocusCode(false);
        }}
      />
      <CLoading
        loading={Object.values(loadingStates).some((loading) => loading)}
      />
      <View style={styles.container}>
        <View style={styles.viewArea}>
          <View style={styles.area}>
            <CCustomInput
              requestFocus={
                APIGetOrder?.data?.StatusCode !== 1 && requestFocusCode
              }
              selectTextOnFocus={true}
              isFocus={!initialFocus}
              height={30}
              onBlurValue={handleCartNo}
              label="Đơn hàng hoàn tất đóng gói"
              showScanButton={true}
              showSoftInputOnFocus={false}
              // value={order.CartNo}
            />
          </View>

          <View style={styles.area}>
            <CCustomInput
              height={30}
              label="Số kiện hàng"
              showScanButton={false}
              value={order.NoOfPackage}
              onBlurValue={(value) =>
                handleGetOrderPacked(value, "NoOfPackage")
              }
              isNumber={true}
              editable={isEditInput}
              keyboardType="numeric"
              selectTextOnFocus={true}
            />
          </View>

          <View style={[styles.areaFlex]}>
            <View style={styles.inputFlexArea}>
              <CCustomInput
                label="Cân nặng (kg)"
                height={25}
                showScanButton={false}
                value={order.WeightReal}
                onBlurValue={(value) =>
                  handleGetOrderPacked(value, "WeightReal")
                }
                isNumber={true}
                editable={isEditInput}
                keyboardType="numeric"
                selectTextOnFocus={true}
              />
            </View>
            <View style={styles.inputFlexArea}>
              <CCustomInput
                label="Dài (cm)"
                height={25}
                showScanButton={false}
                value={order.L && order.L > 0 ? order.L : 0}
                onBlurValue={(value) => handleGetOrderPacked(value, "L")}
                isNumber={true}
                editable={isEditInput}
                keyboardType="numeric"
                selectTextOnFocus={true}
              />
            </View>
          </View>
          <View style={[styles.areaFlex]}>
            <View style={styles.inputFlexArea}>
              <CCustomInput
                label="Rộng (cm)"
                height={25}
                showScanButton={false}
                value={order.W && order.W > 0 ? order.W : 0}
                onBlurValue={(value) => handleGetOrderPacked(value, "W")}
                isNumber={true}
                editable={isEditInput}
                keyboardType="numeric"
                selectTextOnFocus={true}
              />
            </View>
            <View style={styles.inputFlexArea}>
              <CCustomInput
                label="Cao (cm)"
                height={25}
                showScanButton={false}
                value={order.H && order.H > 0 ? order.H : 0}
                onBlurValue={(value) => handleGetOrderPacked(value, "H")}
                isNumber={true}
                editable={isEditInput}
                keyboardType="numeric"
                selectTextOnFocus={true}
              />
            </View>
          </View>

          <View style={styles.blockInfo}>
            <View style={styles.areaInfo}>
              <View style={styles.blockText}>
                <Text style={styles.primaryText}>
                  Khách hàng: {order?.ReceivedBy}
                </Text>
              </View>
            </View>

            <View style={styles.areaInfo}>
              <View style={styles.blockText}>
                <Text style={styles.primaryText}>Địa chỉ giao hàng</Text>
                <Text numberOfLines={2} style={styles.primaryText}>
                  {order?.Address}
                </Text>
              </View>
            </View>

            <View style={styles.areaInfo}>
              <View style={styles.blockText}>
                <Text style={styles.primaryText}>
                  Kênh bán hàng: {order?.ChannelName}
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.printerArea}>
            <View style={styles.inputPrintArea}>
              <CCustomInput
                selectTextOnFocus={true}
                isFocus={initialFocus}
                requestFocus={requestFocusPrintCode}
                value={codePrinter}
                onBlurValue={(value) => handleGetPrintCode(value)}
                height={30}
                editable={!codePrinter}
                showScanButton={true}
                label="Mã máy in"
              />
            </View>
            {/* <TouchableOpacity onPress={() => handleUnlockPrinter()} style={styles.btnPrinter}>
                            <FontAwesomeIcon style={styles.iconPrinter} icon={faLockOpen}/>
                        </TouchableOpacity> */}
          </View>
        </View>

        <View style={styles.btnArea}>
          <TouchableOpacity
            onPress={() => handleBack()}
            style={[styles.btnAction, styles.btnBack]}
          >
            <Text numberOfLines={1} style={styles.textBtn}>
              QUAY VỀ
            </Text>
          </TouchableOpacity>

          {!codeOrder && (
            <TouchableOpacity
              style={[
                styles.btnAction,
                styles.btnDelete,
                order.CartNo && order.Code > 0
                  ? {}
                  : { pointerEvents: "none", opacity: 0.7 },
              ]}
            >
              <Text style={[styles.textBtn]}>IN VẬN ĐƠN</Text>
            </TouchableOpacity>
          )}

          {/* Hiển thị nút dưới nếu codeOrder có giá trị */}
          {codeOrder && (
            <TouchableOpacity
              style={[
                styles.btnAction,
                styles.btnComplete,
                styles.btnPrinter,
                statusCode == 2 && isFinish == false
                  ? { pointerEvents: "none", opacity: 0.7 }
                  : {},
              ]}
              onPress={() => handlePrintLabel(order)}
            >
              <FontAwesomeIcon icon={faPrint} size={20} color="white" />
              <Text
                numberOfLines={2}
                style={[styles.textBtnCen, styles.textbtnPrinter]}
              >
                {codeOrder}
                {/* {codeOrder.length > 7 ? `${codeOrder.slice(0, 7)}...` : codeOrder} */}
              </Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={[
              styles.btnAction,
              styles.btnNext,
              statusCode == 2 && handleCheckInfo()
                ? {}
                : { pointerEvents: "none", opacity: 0.7 },
            ]}
            onPress={() => handleUpdateOrderPacked(order)}
          >
            <Text style={styles.textBtn}>HOÀN TẤT</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
};

export default SrcPackageCompletion;

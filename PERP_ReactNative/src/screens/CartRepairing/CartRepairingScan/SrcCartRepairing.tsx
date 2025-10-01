import React, {
  useState,
  useRef,
  useCallback,
  useEffect,
  useMemo,
} from "react";
import {
  View,
  Text,
  Alert,
  BackHandler,
  TouchableOpacity,
  Keyboard,
} from "react-native";
import styles from "./SrcCartRepairingStyles";
import CCustomInput from "@/shared/components/C-CustomInput/CCustomInputForCartRepairing";
import useApiFunction from "@/shared/services/hooks/useApiFunction";
import { ENUM_FUNCTION_NAME } from "@/shared/enum/function-name.enum";
import { zustandMMKVStorage } from "@/shared/utils/storage";
import CartList from "../shared/components/C-CartList";
import CLoading from "@/shared/components/C-Loading/C-Loading";
import CDialog from "@/shared/components/C-Dialog/C-Dialog";
import { useToast } from "@/shared/contexts/toast.context";
import { ENumToastType } from "@/shared/enum/toast-type.enum";
import { palette } from "@/theme/themes";
import useSound from "@/shared/services/hooks/useSound";
import { ENUM_SCREEN_NAME } from "@/shared/enum/screen-name.enum";
import MReponseModel from "@/shared/models/M-Reponse.model";
import DTOCartReparing from "../shared/dto/DTOCartReparing.dto";
import Validator from "@/shared/utils/dataValidate";
import DTOStaffRepairing from "../shared/dto/DTOStaffRepairing.dto";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { faList } from "@fortawesome/free-solid-svg-icons";
import FormContainerAnimated from "@/shared/components/C-FormContainerAnimated/FormContainerAnimated";

// Constants
const INACTIVITY_TIMEOUT = 10 * 60 * 1000;
const CONFIRM_COUNTDOWN = 10; // 10 seconds

interface DialogState {
  show: boolean;
  title: string;
  message: string;
}

const SrcCartRepairing: React.FC<{ navigation: any; route: any }> = ({
  route,
  navigation,
}) => {
  const functionCache = zustandMMKVStorage.getItem(
    ENUM_FUNCTION_NAME.CART_REPAIRING_FUNCTION
  );
  const apiFunction = useApiFunction(functionCache);

  // API instances - called at top level
  const APIGetStaff = apiFunction.GetStaff();
  const APIGetListCartPickingByStaff = apiFunction.GetListCartPickingByStaff();
  const APIUpdateCartRepairing = apiFunction.UpdateCartRepairing();

  // Consolidated state for better performance
  const [formState, setFormState] = useState({
    staffName: "",
    cartNo: "",
    staffId: null as number | null,
    staffInputDisabled: false,
    focusOrderInput: false,
    focusStaffTrigger: 0 as any,
  });

  const [listCart, setListCart] = useState<DTOCartReparing[]>([]);
  const [dialogState, setDialogState] = useState<DialogState>({
    show: false,
    title: "",
    message: "",
  });
  const [confirmDialogVisible, setConfirmDialogVisible] = useState(false);
  const [countdown, setCountdown] = useState(CONFIRM_COUNTDOWN);

  const [requestFocusCartNo, setRequestFocusCartNo] = useState(false);
  const [requestFocusStaff, setRequestFocusStaff] = useState(false);

  const [isKeyboardVisible, setKeyboardVisible] = React.useState(false);

  const inactivityTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const countdownRef = useRef<NodeJS.Timeout | null>(null);
  const { showToast } = useToast();
  const { handleSound } = useSound();

  //#region Effect
  React.useEffect(() => {
    const backAction = () => {
      navigation.navigate(ENUM_SCREEN_NAME.DASHBOARD_SCREEN);
      return true; // Ngăn chặn hành vi mặc định
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );

    return () => backHandler.remove();
  }, []);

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

  //#endregion

  //#region handle timing
  // Cleanup function
  const cleanupTimers = useCallback(() => {
    if (inactivityTimeoutRef.current) {
      clearTimeout(inactivityTimeoutRef.current);
      inactivityTimeoutRef.current = null;
    }
    if (countdownRef.current) {
      clearInterval(countdownRef.current);
      countdownRef.current = null;
    }
  }, []);

  // Auto clear function
  const handleAutoClear = useCallback(() => {
    setListCart([]);
    setRequestFocusCartNo(false);
    setFormState({
      staffName: "",
      cartNo: "",
      staffId: null,
      staffInputDisabled: false,
      focusOrderInput: false,
      focusStaffTrigger: (prev) => prev + 1,
    });
    setConfirmDialogVisible(false);
    cleanupTimers();
  }, [cleanupTimers]);

  // Start inactivity timer
  const startInactivityTimer = useCallback(() => {
    cleanupTimers();

    // if (listCart.length > 0) {
    inactivityTimeoutRef.current = setTimeout(() => {
      setConfirmDialogVisible(true);
      setCountdown(CONFIRM_COUNTDOWN);

      // Start countdown
      countdownRef.current = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(countdownRef.current!);
            handleAutoClear();
            return CONFIRM_COUNTDOWN;
          }
          return prev - 1;
        });
      }, 1000);
    }, INACTIVITY_TIMEOUT);
    // }
  }, [cleanupTimers, handleAutoClear]);

  // Reset timer on user activity
  const resetInactivityTimer = useCallback(() => {
    startInactivityTimer();
  }, [startInactivityTimer]);

  // User actions for confirm dialog
  const handleUserCancelAutoClear = useCallback(() => {
    setConfirmDialogVisible(false);
    cleanupTimers();
    resetInactivityTimer();
    setRequestFocusStaff(true);
    setRequestFocusCartNo(false);
  }, [cleanupTimers]);

  const handleUserConfirm = useCallback(() => {
    setConfirmDialogVisible(false);
    cleanupTimers();
    resetInactivityTimer();
    setRequestFocusStaff(true);
    setRequestFocusCartNo(false);
  }, [cleanupTimers, resetInactivityTimer]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      cleanupTimers();
    };
  }, [cleanupTimers]);

  //#endregion

  //#region API

  const GetStaff = async (code: string) => {
    setRequestFocusStaff(false);
    setRequestFocusCartNo(false);
    if (!code) return showToast("Vui lòng nhập mã nhân viên");
    try {
      const result: MReponseModel = await APIGetStaff.fetchData(code);
      if (result) {
        if (result.StatusCode == 0 && result.ObjectReturn) {
          const staff: DTOStaffRepairing = result.ObjectReturn;
          setFormState((prev) => ({
            ...prev,
            staffName: staff.FullName,
            staffId: staff.Code,
            staffInputDisabled: true,
            focusOrderInput: true,
          }));
          showToast(
            "Lấy thông tin nhân viên thành công",
            ENumToastType.SUCCESS
          );
          handleSound("success");
          setRequestFocusCartNo(true);
          startInactivityTimer();
        } else {
          setRequestFocusStaff(true);
          handleSound("error");
          setDialogState({
            show: true,
            title: "Thông báo",
            message: result?.ErrorString,
          });
        }
      }
    } catch (error) {
      handleSound("error");
      setDialogState({
        show: true,
        title: "Thông báo",
        message: error instanceof Error ? error.message : String(error),
      });
    }
  };

  const handleGetListCartPickingByStaff = useCallback(
    async (staffId: number) => {
      try {
        const resCart: MReponseModel =
          await APIGetListCartPickingByStaff.fetchData(staffId);

        if (
          resCart &&
          resCart.StatusCode === 0 &&
          Validator.hasListValue(resCart.ObjectReturn)
        ) {
          setListCart(resCart.ObjectReturn.reverse());
          setFormState((prev) => ({
            ...prev,
            staffInputDisabled: true,
            focusOrderInput: true,
          }));

          showToast("Lấy thành công danh sách đơn hàng", ENumToastType.SUCCESS);
          handleSound("success");
        } else {
          handleSound("error");
          setListCart([]);
          setDialogState({
            show: true,
            title: "Thông báo",
            message: resCart?.ErrorString,
          });
        }
      } catch (error) {
        setDialogState({
          show: true,
          title: "Thông báo",
          message: error instanceof Error ? error.message : String(error),
        });
      }
    },
    [APIGetListCartPickingByStaff, showToast, startInactivityTimer]
  );

  const UpdateCartRepairing = useCallback(
    async (cartCode: string) => {
      if (!cartCode) return showToast("Vui lòng nhập mã đơn hàng");
      setRequestFocusCartNo(false);
      try {
        const result = await APIUpdateCartRepairing.fetchData({
          CartNo: cartCode,
          StaffID: formState.staffId,
        });

        if (result) {
          if (result.StatusCode === 0 && result.ObjectReturn) {
            setListCart((prev) => [result.ObjectReturn, ...prev]);
            showToast("Quét thành công đơn hàng", ENumToastType.SUCCESS);
            setFormState((prev) => ({ ...prev, cartNo: "" }));
            handleSound("success");
            // Reset timer on successful scan
            setRequestFocusCartNo(true);
            resetInactivityTimer();
          } else {
            setRequestFocusCartNo(true);
            handleSound("error");
            setDialogState({
              show: true,
              title: "Lỗi",
              message: result?.ErrorString,
            });
          }
        }
      } catch (error) {
        setRequestFocusCartNo(true);
        handleSound("error");
        setDialogState({
          show: true,
          title: "Thông báo",
          message: error instanceof Error ? error.message : String(error),
        });
      }
    },
    [
      formState.staffName,
      APIUpdateCartRepairing,
      showToast,
      resetInactivityTimer,
    ]
  );

  //#endregion

  //#region Functions
  // Form handlers
  const handlestaffNameChange = useCallback((value: string) => {
    setFormState((prev) => ({ ...prev, staffName: value }));
  }, []);

  const handleCartNoChange = useCallback(
    (value: string) => {
      setFormState((prev) => ({ ...prev, cartNo: value }));
      // Reset timer on any input activity
      if (listCart.length > 0) {
        resetInactivityTimer();
      }
    },
    [listCart.length, resetInactivityTimer]
  );

  const handleDialogClose = useCallback(() => {
    setDialogState((prev) => ({ ...prev, show: false }));
    // if (formState.staffId <= 0 && !formState.cartNo) {
    //   setRequestFocusStaff(true);
    //   return;
    // }
  }, []);

  const handleRefreshList = useCallback(() => {
    setListCart([]);
    setRequestFocusStaff(true);
    handleAutoClear();
    // setFormState((prev) => ({ ...prev, cartNo: "" }));
    showToast("Đã làm mới thành công", ENumToastType.SUCCESS);
    handleSound("success");
  }, []);

  //#endregion

  //#region  render
  // Memoized loading states
  const isLoading = useMemo(() => {
    return (
      APIGetListCartPickingByStaff.loading ||
      APIUpdateCartRepairing.loading ||
      APIGetStaff.loading
    );
  }, [
    APIGetStaff.loading,
    APIGetListCartPickingByStaff.loading,
    APIUpdateCartRepairing.loading,
  ]);

  // Memoized components to prevent unnecessary re-renders
  const renderLoading = useMemo(
    () => <CLoading loading={isLoading} />,
    [isLoading]
  );

  const renderCartList = useMemo(
    () => <CartList data={listCart} />,
    [listCart]
  );

  const renderConfirmDialog = useMemo(
    () => (
      <CDialog
        visible={confirmDialogVisible}
        onClose={handleUserCancelAutoClear}
        title="Xác nhận"
        message={
          <Text style={{ textAlign: "center", fontSize: 16 }}>
            Bạn có muốn tiếp tục quét đơn hàng không? Tự động xác nhận sau
            <Text style={{ color: palette.DarkGreen, fontWeight: "bold" }}>
              {"  "}
              {countdown}s
            </Text>
          </Text>
        }
        onPressOK={handleUserConfirm}
      />
    ),
    [
      confirmDialogVisible,
      countdown,
      handleUserCancelAutoClear,
      handleUserConfirm,
    ]
  );

  return (
    <View style={styles.container}>
      {renderLoading}

      <View style={styles.area}>
        <CCustomInput
          label="Mã nhân viên"
          value={formState.staffName}
          typeInput={formState.staffInputDisabled ? "text" : "password"}
          onChangeValue={handlestaffNameChange}
          onBlurValue={GetStaff}
          onQRButtonPress={(isEditable) => {
            handleAutoClear();
          }}
          showCameraIcon={true}
          isFocus={true}
          requestFocus={requestFocusStaff}
          editable={!formState.staffInputDisabled}
          selectTextOnFocus={true}
          // key={formState.focusStaffTrigger}
        />
      </View>

      <View style={styles.area}>
        <CCustomInput
          label="Đơn hàng cần soạn hàng"
          value={formState.cartNo}
          onChangeValue={handleCartNoChange}
          onBlurValue={UpdateCartRepairing}
          showCameraIcon={true}
          // showScanButton={true}
          showSoftInputOnFocus={false}
          isFocus={formState.focusOrderInput}
          editable={formState.staffInputDisabled}
          selectTextOnFocus={true}
          requestFocus={requestFocusCartNo}
        />
      </View>

      <View style={styles.area}>
        <View
          style={{
            // paddingTop: 10,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Text style={styles.title}>
            Danh sách đơn hàng: {"  "}
            <Text style={{ fontSize: 16 }}>{listCart.length}</Text>
          </Text>
          {formState.staffId && formState.staffInputDisabled && (
            <TouchableOpacity
              style={styles.buttonKH}
              onPress={() => handleGetListCartPickingByStaff(formState.staffId)}
            >
              <FontAwesomeIcon
                size={18}
                color={palette.Light_Blue}
                icon={faList}
              />
              <Text style={styles.buttonText}>Xem tất cả</Text>
            </TouchableOpacity>
          )}
        </View>
        {renderCartList}

        <View style={styles.footer}>
          <FormContainerAnimated show={!isKeyboardVisible}>
            <View style={styles.btnArea}>
              <TouchableOpacity
                style={[
                  styles.btnAction,
                  { paddingHorizontal: 60 },
                  listCart.length === 0 ? { opacity: 0.5 } : {},
                ]}
                disabled={listCart.length === 0}
                onPress={handleRefreshList}
              >
                <Text
                  style={{
                    color: palette.White,
                    fontSize: 16,
                    fontWeight: "bold",
                  }}
                >
                  Làm mới
                </Text>
              </TouchableOpacity>
            </View>
          </FormContainerAnimated>
        </View>
      </View>

      <CDialog
        visible={dialogState.show}
        onClose={handleDialogClose}
        title={dialogState.title}
        message={dialogState.message}
        showButtonClose={false}
      />

      {renderConfirmDialog}
    </View>
  );
};

export default React.memo(SrcCartRepairing);

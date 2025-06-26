import React, { useState, useRef, useEffect } from 'react';
import { View, Text, Alert } from 'react-native';
import styles from './SrcCartRepairingStyles';
import CCustomInput from '@/shared/components/C-CustomInput/CCustomInput';
import useApiFunction from '@/shared/services/hooks/useApiFunction';
import { ENUM_FUNCTION_NAME } from '@/shared/enum/function-name.enum';
import { zustandMMKVStorage } from '@/shared/utils/storage';
import CartList from '../shared/components/C-CartList';
import CLoading from '@/shared/components/C-Loading/C-Loading';
import CDialog from '@/shared/components/C-Dialog/C-Dialog';
import { useToast } from "@/shared/contexts/toast.context";
import { ENumToastType } from "@/shared/enum/toast-type.enum";

const SrcCartRepairing: React.FC = () => {
  const functionCache = zustandMMKVStorage.getItem(ENUM_FUNCTION_NAME.CART_REPARING_FUNCTION);
  const apiFunction = useApiFunction(functionCache);

  const APIGetStaff = apiFunction.GetStaff();
  const APIGetListCartPickingByStaff = apiFunction.GetListCartPickingByStaff();
  const APIGetCartPicking = apiFunction.GetCartPicking();

  const [staffCode, setStaffCode] = useState<string>('');
  const [listCart, setListCart] = useState<any[]>([]);
  const [staffInputDisabled, setStaffInputDisabled] = useState(false);
  const [focusOrderInput, setFocusOrderInput] = useState(false);
  const [staffId, setStaffId] = useState<number | null>(null);
  const [cartNo, setCartNo] = useState<string>('');
  const [dialogState, setDialogState] = useState({
    show: false,
    title: '',
    message: '',
  });
  const { showToast } = useToast();
  const [confirmDialogVisible, setConfirmDialogVisible] = useState(false);
  const [countdown, setCountdown] = useState(10);
  const countdownRef = useRef<NodeJS.Timeout | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleAutoClear = () => {
    setListCart([]);
    setCartNo('');
    setStaffCode('');
    setStaffId(null);
    setStaffInputDisabled(false);
    setFocusOrderInput(false);
    setConfirmDialogVisible(false);

    if (countdownRef.current) clearInterval(countdownRef.current);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
  };

  const handleUserCancelAutoClear = () => {
    setConfirmDialogVisible(false);

    if (countdownRef.current) clearInterval(countdownRef.current);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
  };

  const handleUserConfirm = () => {
    setConfirmDialogVisible(false);

    if (countdownRef.current) clearInterval(countdownRef.current);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    triggerAutoClearDialogIfEligible(); // tiếp tục chạy lại nếu đủ điều kiện
  };

  const triggerAutoClearDialogIfEligible = () => {
    const eligible = staffInputDisabled && staffCode.trim() !== '' && listCart.length > 0;
    if (!eligible) return;

    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (countdownRef.current) clearInterval(countdownRef.current);

    timeoutRef.current = setTimeout(() => {
      setCountdown(10);
      setConfirmDialogVisible(true);

      countdownRef.current = setInterval(() => {
        setCountdown(prev => {
          if (prev <= 1) {
            clearInterval(countdownRef.current!);
            handleAutoClear();
          }
          return prev - 1;
        });
      }, 1000);
    }, 5000);
  };

  const APIGetCartByStaff = async (code: string) => {
    if (!code) return;

    try {
      const resStaff = await APIGetStaff.fetchData(code);

      if (resStaff && resStaff.StatusCode === 0 && typeof resStaff.ObjectReturn === 'number') {
        const id = resStaff.ObjectReturn;
        setStaffId(id);
        await handleGetListCartPickingByStaff(id);
      } else {
        setListCart([]);
        setDialogState({
          show: true,
          title: 'Thông báo',
          message: 'Không có nhân viên trong hệ thống.',
        });
      }
    } catch (error) {
      Alert.alert('Lỗi hệ thống', error instanceof Error ? error.message : String(error));
    }
  };

  const handleGetListCartPickingByStaff = async (staffId: number) => {
    try {
      const resCart = await APIGetListCartPickingByStaff.fetchData(staffId);

      if (resCart && resCart.StatusCode === 0 && resCart.ObjectReturn) {
        setListCart(resCart.ObjectReturn);
        setStaffInputDisabled(true);
        setTimeout(() => setFocusOrderInput(true), 300);
        showToast("Lấy thành công đơn hàng ", ENumToastType.SUCCESS);

        // Gọi dialog hẹn tự động
        triggerAutoClearDialogIfEligible();
      } else {
        setListCart([]);
        setDialogState({
          show: true,
          title: 'Thông báo',
          message: 'Không có đơn hàng nào.',
        });
      }
    } catch (error) {
      Alert.alert('Lỗi hệ thống', error instanceof Error ? error.message : String(error));
    }
  };

  const APIGetCartPickings = async (cartCode: string) => {
    if (!cartCode || !staffId) return;

    try {
      const res = await APIGetCartPicking.fetchData({
        CartNo: cartCode,
        StaffID: staffId,
      });

      if (res && res.StatusCode === 0 && res.ObjectReturn) {
        setListCart(prev => [...prev, ...res.ObjectReturn]);
        showToast("Lấy thành công đơn hàng ", ENumToastType.SUCCESS);
        setCartNo('');
      } else {
        setDialogState({
          show: true,
          title: 'Lỗi',
          message: res?.ErrorString || 'Không tìm thấy đơn hàng.',
        });
      }
    } catch (error) {
      Alert.alert('Lỗi hệ thống', error instanceof Error ? error.message : String(error));
    }
  };

  useEffect(() => {
    triggerAutoClearDialogIfEligible();
  }, [listCart, staffInputDisabled, staffCode]);

  const loadingStates = React.useMemo(() => ({
    GetStaff: APIGetStaff.loading,
    GetListCartPickingByStaff: APIGetListCartPickingByStaff.loading,
    GetCartPicking: APIGetCartPicking.loading,
  }), [APIGetStaff.loading, APIGetListCartPickingByStaff.loading, APIGetCartPicking.loading]);

  const isLoading = React.useMemo(() =>
    Object.values(loadingStates).some(loading => loading),
    [loadingStates]);

  return (
    <View style={styles.container}>
      <CLoading loading={isLoading} />

      <View style={styles.area}>
        <CCustomInput
          label="Mã nhân viên"
          value={staffCode}
          onChangeValue={setStaffCode}
          onBlurValue={APIGetCartByStaff}
          showScanButton={true}
          isFocus={true}
          requestFocus={true}
          editable={!staffInputDisabled}
          showSoftInputOnFocus={false}
        />
      </View>

      <View style={styles.area}>
        <CCustomInput
          label="Đơn hàng cần soạn hàng"
          value={cartNo}
          onChangeValue={setCartNo}
          onBlurValue={APIGetCartPickings}
          showScanButton={true}
          showSoftInputOnFocus={false}
          isFocus={focusOrderInput}
          editable={staffInputDisabled}
          selectTextOnFocus={true}
          requestFocus={true}
        />
      </View>

      <View style={styles.area}>
        <Text style={styles.title}>
          Danh sách đơn hàng cần soạn hàng: <Text>{listCart.length}</Text>
        </Text>
        <CartList data={listCart} />
      </View>

      <CDialog
        visible={dialogState.show}
        onClose={() => setDialogState(prev => ({ ...prev, show: false }))}
        title={dialogState.title}
        message={dialogState.message}
      />

      <CDialog
        visible={confirmDialogVisible}
        onClose={handleUserConfirm}
        title="Xác nhận"
        message={`Bạn có muốn giữ lại dữ liệu? Tự động xóa sau ${countdown}s\nNhấn "Đồng ý" để giữ lại.`}
      />
    </View>
  );
};

export default React.memo(SrcCartRepairing);

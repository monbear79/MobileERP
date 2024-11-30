import * as React from 'react';
import { useEffect, useState } from 'react';
import { Alert, BackHandler, Keyboard, SafeAreaView, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import styles from './ShiftStyles';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { zustandMMKVStorage } from '@/shared/utils/storage';
import { ENUM_FUNCTION_NAME } from '@/shared/enum/function-name.enum';
import useApiFunction from '@/shared/services/hooks/useApiFunction';
import MShiftModel from '@/screens/Dashborad/shared/models/M-Shift.model';
import MTerminalModel from '../models/M-Terminal.model';
import Validator from '@/shared/utils/dataValidate';
import CLoading from '@/shared/components/C-Loading/C-Loading';
import CDialog from '@/shared/components/C-Dialog/C-Dialog';
import CCustomInput from '@/shared/components/C-CustomInput/CCustomInput';
import { boolean, number } from 'zod';
import { ENUM_SCREEN_NAME } from '@/shared/enum/screen-name.enum';
import MReponseModel from '@/shared/models/M-Reponse.model';
import { useToast } from '@/shared/contexts/toast.context';
import { ENumToastType } from '@/shared/enum/toast-type.enum';
import FormContainerAnimated from '@/shared/components/C-FormContainerAnimated/FormContainerAnimated';

// Định nghĩa props interface
interface ShiftProps {
    type: 1 | 2; // 1 là openshift, 2 là endshift
    // onSubmit?: () => void;
}

const CShiftTerminal: React.FC<ShiftProps> = ({ type }) => {

    const [textBoxFocus, setTextBoxFocus] = useState(false)
    const navigation: NavigationProp<{ [key: string]: any }> = useNavigation()
    
    const functionCache = zustandMMKVStorage.getItem(ENUM_FUNCTION_NAME.ONLINE_MARKETPLACE_FUNCTION);
    const deviceCode = zustandMMKVStorage.getItem("IMEI");
    //api service
    const apiFunction = useApiFunction(functionCache);
    // api call
    const APIGetShiftOpen = apiFunction.GetShiftOpen();
    const APIShiftOpen = apiFunction.ShiftOpen();
    const APIGetShiftClose = apiFunction.GetShiftClose();
    const APIShiftClosed = apiFunction.ShiftClosed();
    const APICheckPassword = apiFunction.Checkpassword();

    //model - variable
    const shift = new MShiftModel();
    const [amount, setAmount] = useState(0); 
    const [terminal, setTerminal] = useState(new MTerminalModel());
    const [password,setPassword] = useState('');
    
     //Dialog
     const [showDialog, setShowDialog] = useState(false)
     const [messageDialog, setMessageDialog] = useState('')
     const [titleDialog, setTitleDialog] = useState('');
     const [backDashboard, setBackDashboard] = useState(false)
     const [isKeyboardVisible, setKeyboardVisible] = useState(false);
     const [selectCode, setSelectCode] = React.useState(false)
     const [requestFocusCode, setRequestFocusCode] = React.useState(false)

     const {showToast} = useToast();

     const [loadingStates, setLoadingStates] = useState({
        APIGetShiftOpen: false,
        APIShiftOpen: false,
        APIGetShiftClose: false,
        APIShiftClosed: false,
        APICheckPassword: false,
       
    });

    //#region useEffect
    useEffect(() => {
        getData();
    },[])

    //Tự  động gọi hàm nếu có value - không để user tự nhấn nút
    useEffect(() => {
       if(password){
        handleShiftClose();
       }
       if(amount){
        handleShiftOpen();
       }
    },[password,amount])

    React.useEffect(() => {
        const backAction = () => {
            handleBack()
            return true; // Ngăn chặn hành vi mặc định
        };

        const backHandler = BackHandler.addEventListener(
            "hardwareBackPress",
            backAction
        );

        return () => backHandler.remove();
    }, []);

    useEffect(() => {
        const keyboardShowListener = Keyboard.addListener(
            'keyboardDidShow',
            () => setKeyboardVisible(true)
        );
        const keyboardHideListener = Keyboard.addListener(
            'keyboardDidHide',
            () => setKeyboardVisible(false)
        );
    
        return () => {
            keyboardShowListener.remove();
            keyboardHideListener.remove();
        };
    }, []);


    //loading
    useEffect(() => {
        setLoadingStates(prev => ({
            ...prev,
            APIGetShiftOpen: APIGetShiftOpen.loading,
            APIShiftOpen: APIShiftOpen.loading,
            APIGetShiftClose: APIGetShiftClose.loading,
            APIShiftClosed: APIShiftClosed.loading,
            APICheckPassword: APICheckPassword.loading,

        }));
    },[
        APIGetShiftOpen.loading,
        APIShiftOpen.loading,
        APIGetShiftClose.loading,
        APIShiftClosed.loading,
        APICheckPassword.loading,
    ])
    //#endregion

    //#region hàm xử lý 
   const getData = () => {
        return type == 1 ? GetShiftOpen() : GetShiftClose()
    }
    const setShiftMaxID = () => {
        if (deviceCode) {
            shift.MaxID = JSON.parse(deviceCode.toString());
        }
    };
    const setDialogDynamic = (title:string,message:string) => {
        setShowDialog(true)
        setTitleDialog(title)
        setMessageDialog(message)
    }
    //init data
    const GetShiftOpen = async () => {
            if (deviceCode) {
                try {
                    setShiftMaxID()
                    const result = await APIGetShiftOpen.fetchData(shift);
                    if (Validator.hasValue(result.ObjectReturn)) {
                        setTerminal(result.ObjectReturn)
                        zustandMMKVStorage.setItem('ShiftOpen',JSON.stringify(result.ObjectReturn))
                    } else {
                            setDialogDynamic("Lỗi",result.ErrorString)
                    }
                    } catch (error) {
                        setDialogDynamic("Lỗi",error)
                }
        }
    }
    //init
    const GetShiftClose = async () => {
        setBackDashboard(false)
        if (deviceCode) {
            try {
                setShiftMaxID()
                const result: MReponseModel = await APIGetShiftClose.fetchData(shift);
                if (Validator.hasValue(result.ObjectReturn)) {
                    setTerminal(result.ObjectReturn)
                } else {
                    setDialogDynamic('Thông báo',result.ErrorString)
                    setBackDashboard(true)
                }
                } catch (error) {
                    setDialogDynamic('Thông báo',error)
            }
    }
}


//Hàm cập mở ca

    const getOpenAmount = (value: number) => {
        if(value){
            setAmount(value)
        }
    }
    const handleShiftOpen = async () => {
        if(Validator.hasValue(amount)){
            try {
                setShiftMaxID()
                shift.OpenAmount = amount
                const result = await APIShiftOpen.fetchData(shift);
                if (Validator.hasValue(result.ObjectReturn)) {
                    showToast("Mở ca thành công",ENumToastType.SUCCESS)
                    navigation.navigate(ENUM_SCREEN_NAME.LOYAL_CUSTOMER_SCREEN)
                } else {
                    setSelectCode(true)
                    setRequestFocusCode(true)
                    setDialogDynamic("Đã xảy ra lỗi khi mở ca", result.ErrorString)
                }
            } catch (error) {
                setDialogDynamic("Đã xảy ra lỗi khi mở ca", error)
            }
        }else{
            showToast("Vui lòng nhập số tiền vào ca",ENumToastType.WARNING)
        }
    }

    //đóng ca
    const getPassword = (value: string) => {
        if(value){
            setPassword(value)
        }
    }
    const handleCheckPassword = async () => {
        if (Validator.hasValue(password)) {
            try {
                const result = await APICheckPassword.fetchData({ Password: password });
                
                // Kiểm tra kết quả từ API
                if (result === true) {
                    // Mật khẩu đúng
                    return true;
                } else if (result === false) {
                    // Mật khẩu sai
                    setDialogDynamic('Thông báo',"Mật khẩu không chính xác")
                    setSelectCode(true)
                    setRequestFocusCode(true)
                    return false;
                } else {
                    // Trường hợp kết quả không phải boolean
                    setDialogDynamic('Thông báo',"Đã xảy ra lỗi khi kiểm tra mật khẩu");
                    return false;
                }
            } catch (error) {
                // Xử lý lỗi từ API
                setDialogDynamic("Lỗi", error instanceof Error ? error.message : "Đã có lỗi xảy ra")
                return false;
            }
        } else {
            // Chưa nhập mật khẩu
            showToast("Vui lòng nhập mật khẩu",ENumToastType.WARNING);
            return false;
        }
    }

    const handleShiftClose = async () => {
         const isPasswordCorrect = await handleCheckPassword();
        if(isPasswordCorrect){
            try {
                setShiftMaxID()
                const result = await APIShiftClosed.fetchData(shift);
                if (Validator.hasValue(result.ObjectReturn)) {
                    showToast("Đóng ca thành công",ENumToastType.SUCCESS);
                    navigation.navigate(ENUM_SCREEN_NAME.LOGIN_SCREEN)
                    zustandMMKVStorage.removeItem("token");
                    zustandMMKVStorage.removeItem("refreshToken");
                    zustandMMKVStorage.removeItem("ShiftOpen")
                } else {
                    setSelectCode(true)
                    setRequestFocusCode(true)
                    setDialogDynamic("Đã xảy ra lỗi khi đóng ca", result.ErrorString)
                }
            } catch (error) {
                setDialogDynamic("Đã xảy ra lỗi khi đóng ca", error)
            }
        }
    }

    const handleBlur = (value: string) => {
        setSelectCode(false)
        setRequestFocusCode(false)
        if (type === 1) {
            // Khi blur, truyền giá trị số không có dấu phẩy
            const rawValue = value.replace(/,/g, '');
            getOpenAmount(Number(rawValue));
        } else {
            getPassword(value);
        }
    };


    // Hàm xử lý submit dựa trên type
    const handleSubmit = () => {
      switch (type) {
        case 1: // End Shift
            handleShiftOpen();
          break;
        case 2: // Open Shift
            handleShiftClose();
        break;
      }
  
      
    };
  
    // Render tiêu đề và nội dung dựa trên type
    const renderTitle = () => {
      return type === 1 
        ? 'Tiếp nhận vào ca' 
        : 'Vui lòng nhập mật khẩu để đóng ca làm việc';
    };
  
    const renderButtonText = () => {
      return type === 1 
        ? 'MỞ CA LÀM VIỆC' 
        : 'ĐÓNG CA LÀM VIỆC' ;
    };
  
    const handlePress = (back?:boolean) => {
        if(back){
            navigation.navigate(ENUM_SCREEN_NAME.DASHBOARD_SCREEN)
        }
        
    };
      const handleBack = () => {
          navigation.goBack()
      }
    //#endregion
 
    return(
        
            <View style={styles.container}>
            <CLoading loading={Object.values(loadingStates).some(loading => loading)} />
            <CDialog visible={showDialog}
             onClose={() => setShowDialog(false)}
             onPressOK={() => {
                handlePress(backDashboard)
            }}
            title={titleDialog} message={messageDialog} />
                <View style={styles.body}>
                    <View style={styles.area}>
                        <Text style={styles.title}>Thông tin ca làm việc</Text>
                        <View style={styles.infoArea}>
                            <View style={styles.infoBlock}>
                                <Text style={styles.titleInfo}>Trạm tính tiền</Text>
                                <Text style={styles.nameInfo}>: {terminal.TerminalName}</Text>
                            </View>
                            <View style={styles.infoBlock}>
                                <Text style={styles.titleInfo}>Nhân sự mở ca</Text>
                                <Text style={styles.nameInfo}>: {terminal.StaffName}</Text>
                            </View>
                            <View style={styles.infoBlock}>
                                <Text style={styles.titleInfo}>Thời điểm mở ca</Text>
                                <Text style={styles.nameInfo}>: {Validator.formatDate(terminal.ShiftOpen)}</Text>
                            </View>
                            <View style={styles.infoBlock}>
                                <Text style={styles.titleInfo}>Ca làm việc</Text>
                                <Text style={styles.nameInfo}>: {terminal.ShiftNo}</Text>
                            </View>
                        </View>
                </View>

                <View style={styles.area}>
                    {/* <Text style={styles.title}>{renderTitle()}</Text> */}
                    <CCustomInput
                    isFocus={true}
                    selectTextOnFocus={true}
                    focusable={selectCode}  requestFocus={requestFocusCode}
                     colorText={type == 1 ? 'red': ''}
                     label={renderTitle( )}
                     isNumber={type == 1 ? true : false}
                     typeInput={type == 1 ? 'text' : 'password'}
                     onBlurValue={handleBlur}
                     placeholder={type == 1 ? 'Nhập số tiền vào ca': 'Nhập mật khẩu'}/>
                </View>
                </View>
            

                <FormContainerAnimated show={!isKeyboardVisible}>
                    <View style={styles.footer}>
                        <View style={styles.btnArea}>
                            <TouchableOpacity onPress={() => handleBack()} style={[styles.btnAction, styles.btnBack]}>
                                <Text numberOfLines={1} style={styles.textBtn}>QUAY VỀ</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.btnAction, styles.btnClose]} onPress={() => handleSubmit()}> 
                                <Text style={styles.textBtn}>{renderButtonText()}</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                    </FormContainerAnimated>
            </View>
      
    )
}

export default CShiftTerminal
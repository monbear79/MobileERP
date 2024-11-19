import * as React from 'react';
import { useEffect, useState } from 'react';
import { Alert, SafeAreaView, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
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
    const APIGetShiftClose = apiFunction.GetShiftClose()
    const APIShiftClosed = apiFunction.ShiftClosed();
    const APICheckPassword = apiFunction.Checkpassword();

    //model - variable
    const shift = new MShiftModel();
    const [amount, setAmount] = useState(Number); 
    const [terminal, setTerminal] = useState(new MTerminalModel());
    const [password,setPassword] = useState('')
     //Dialog
     const [showDialog, setShowDialog] = React.useState(false)
     const [messageDialog, setMessageDialog] = React.useState('')
     const [titleDialog, setTitleDialog] = React.useState('')

     const [loadingStates, setLoadingStates] = React.useState({
        GetShiftOpen: false,
        APIShiftOpen: false,
       
    });

    //#region useEffect
    useEffect(() => {
        getData();
    },[])
    //#endregion

    useEffect(() => {
        setLoadingStates(prev => ({
            ...prev,
            GetShiftOpen: APIGetShiftOpen.loading,
            ShiftOpen: APIShiftOpen.loading
        }));
    },[APIGetShiftOpen.loading,APIShiftOpen.loading])

    //#region hàm xử lý 
   const getData = () => {
        return type == 1 ? GetShiftOpen() : GetShiftClose()
    }

    //init data
    const GetShiftOpen = async () => {
            if (deviceCode) {
                try {
                    shift.MaxID = JSON.parse(deviceCode.toString())
                    const result = await APIGetShiftOpen.fetchData(shift);
                    console.log(result)
                    if (Validator.hasValue(result.ObjectReturn)) {
                        setTerminal(result.ObjectReturn)
                    } else {
                            
                    }
                    } catch (error) {
                       Alert.alert(error)
                }
        }
    }
    //init
    const GetShiftClose = async () => {
        if (deviceCode) {
            try {
                shift.MaxID = JSON.parse(deviceCode.toString())
                const result: MReponseModel = await APIGetShiftClose.fetchData(shift);
                console.log(result)
                if (Validator.hasValue(result.ObjectReturn)) {
                    setTerminal(result.ObjectReturn)
                } else {
                    Alert.alert(result.ErrorString)
                }
                } catch (error) {
                   Alert.alert(error)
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
                shift.MaxID = JSON.parse(deviceCode.toString())
                shift.OpenAmount = amount
                console.log(shift)
                const result = await APIShiftOpen.fetchData(shift);
                if (Validator.hasValue(result.ObjectReturn)) {
                    Alert.alert("Thành công")
                } else {
                    
                }
            } catch (error) {
                
            }
            
        }
    }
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
                    Alert.alert("Mật khẩu không chính xác");
                    return false;
                } else {
                    // Trường hợp kết quả không phải boolean
                    Alert.alert("Đã xảy ra lỗi khi kiểm tra mật khẩu");
                    return false;
                }
            } catch (error) {
                // Xử lý lỗi từ API
                Alert.alert(
                    "Lỗi", 
                    error instanceof Error ? error.message : "Đã có lỗi xảy ra"
                );
                return false;
            }
        } else {
            // Chưa nhập mật khẩu
            Alert.alert("Vui lòng nhập mật khẩu");
            return false;
        }
    }

    const handleShiftClose = async () => {
         const isPasswordCorrect = await handleCheckPassword();
        if(isPasswordCorrect){
            try {
                shift.MaxID = JSON.parse(deviceCode.toString())
                const result = await APIShiftClosed.fetchData(shift);
                if (Validator.hasValue(result.ObjectReturn)) {
                    Alert.alert("Thành công")
                    navigation.navigate(ENUM_SCREEN_NAME.LOGIN_SCREEN)
                } else {
                    
                }
            } catch (error) {
                
            }
        }
    }

    //hàm đóng cả

    // Hàm xử lý submit dựa trên type
    const handleSubmit = () => {
      switch (type) {
        case 1: // End Shift
        console.log('Mở ca làm việc');
        handleShiftOpen();
          // Logic đóng ca
          break;
        case 2: // Open Shift
        console.log('Đóng ca làm việc');
        handleShiftClose();
          // Logic mở ca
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
  
    const handleCloseDialog = () => {
        setShowDialog(false); // Đóng modal
    };
      const handleBack = () => {
          navigation.goBack()
      }
    //#endregion
 
    return(
        <ScrollView>
            <View style={styles.container}>
            <CLoading loading={Object.values(loadingStates).some(loading => loading)} />
            <CDialog visible={showDialog} onClose={handleCloseDialog} title={titleDialog} message={messageDialog} />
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
                     label={renderTitle( )} 
                     isNumber={type == 1 ? true : false} 
                     onBlurValue={(value) => type == 1 ? getOpenAmount(Number(value)) : getPassword(value)}
                     placeholder={type == 1 ? 'Nhập số tiền vào ca': 'Nhập mật khẩu'}/>
                </View>
                </View>
            

                {/* Các nút Action */}
                <View style={styles.btnArea}>
                    <TouchableOpacity onPress={() => handleBack()} style={[styles.btnAction, styles.btnBack]}>
                        <Text numberOfLines={1} style={styles.textBtn}>QUAY VỀ</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.btnAction, styles.btnClose]} onPress={() => handleSubmit()}> 
                        <Text style={styles.textBtn}>{renderButtonText()}</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </ScrollView>
    )
}

export default CShiftTerminal
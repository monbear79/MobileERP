import CCustomInput from "@/shared/components/C-CustomInput/CCustomInput";
import { useToast } from "@/shared/contexts/toast.context";
import { ENUM_FUNCTION_NAME } from "@/shared/enum/function-name.enum";
import MReponseModel from "@/shared/models/M-Reponse.model";
import useApiFunction from "@/shared/services/hooks/useApiFunction";
import Validator from "@/shared/utils/dataValidate";
import { zustandMMKVStorage } from "@/shared/utils/storage";
import { palette } from "@/theme/themes";
import CheckBox from "@react-native-community/checkbox";
import React, { useEffect, useState } from "react";
import { BackHandler, Dimensions, Keyboard, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native"
import MListCardModel from "../shared/models/M-ListCard.model";
import CDialog from "@/shared/components/C-Dialog/C-Dialog";
import { ENumToastType } from "@/shared/enum/toast-type.enum";
import { ENUM_SCREEN_NAME } from "@/shared/enum/screen-name.enum";
import CLoading from "@/shared/components/C-Loading/C-Loading";

const getWidth = () => {
    return Dimensions.get('window').width;
}

const getHeight = () => {
    return Dimensions.get('window').height;
}

const SrcLoyalCustomer: React.FC = (props: any) => {
    const [customerData, setCustomerData] = useState<MListCardModel[]>([])
    const [saveCustomer, setSaveCustomer] = useState(new MListCardModel());
    const functionCache = zustandMMKVStorage.getItem(ENUM_FUNCTION_NAME.ONLINE_MARKETPLACE_FUNCTION);
    const apiFunction = useApiFunction(functionCache);
    const loyalCustomerCache = zustandMMKVStorage.getItem('LoyalCustomer')
    const [isKeyboardVisible, setKeyboardVisible] = useState(false);
    // api call
    const APIGetListCard = apiFunction.GetListCard();
    
    //variable
    const {showToast} = useToast();

    //Dialog
    const [showDialog, setShowDialog] = React.useState(false)
    const [messageDialog, setMessageDialog] = React.useState('')


    //#region effect
    useEffect(() => {
        if(loyalCustomerCache){
            const dataCache = JSON.parse(loyalCustomerCache.toString())
            if(dataCache && dataCache.Code != 0){
                const setValue = {...dataCache, IsChecked: true}
                setCustomerData([setValue])
                setSaveCustomer(setValue)
            }
        }
    },[loyalCustomerCache])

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
    //#endregion

    //#region  function
    const GetListCard = async (cellphone:string) => {
        if(Validator.hasValue(cellphone)){
            try {
                const result: MReponseModel = await APIGetListCard.fetchData({CellPhone:cellphone})
                if(result){
                    if(result.ObjectReturn){
                        result.ObjectReturn[0].IsChecked = true
                        setSaveCustomer(result.ObjectReturn[0])
                        setCustomerData(result.ObjectReturn)
                        if(APIGetListCard.loading == false){
                            zustandMMKVStorage.removeItem('LoyalCustomer')
                            showToast("Tìm thành công danh sách KHTT",ENumToastType.SUCCESS)
                        }
                    }
                    else{
                        if(result.StatusCode && result.StatusCode != 0 || Validator.hasValue(result.ErrorString)){
                            setShowDialog(true)
                            setMessageDialog(result.ErrorString);
                        }else{
                            showToast("Không tìm thấy thông tin")
                        }
                    }
                }
            } catch (error) {
                setShowDialog(true)
                setMessageDialog(error);
            }
        }else{
            showToast("Vui lòng nhập số điện thoại hoặc tên khách hàng",ENumToastType.WARNING)
            
        }
    }


    const handleCheck = (index, customer) => {
        const updatedData = customerData.map((cust, i) => {
          if (i === index) {
            // Nếu click vào item đã được chọn, toggle trạng thái
            return {
              ...cust,
              IsChecked: !cust.IsChecked
            };
          } else {
            // Các item khác sẽ được uncheck
            return {
              ...cust,
              IsChecked: false
            };
          }
        });
      
        // Tìm customer được chọn
        const selectedCustomer = updatedData.find(cust => cust.IsChecked);
        if(selectedCustomer){
            setSaveCustomer(selectedCustomer);
        }else{
            setSaveCustomer(new MListCardModel());
        }
        
        setCustomerData(updatedData);
      };
      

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

    const handleBack = () => {
        props.navigation.navigate(ENUM_SCREEN_NAME.SHOPPING_CART_SCREEN)
        zustandMMKVStorage.removeItem('LoyalCustomer');
    }
    const handleContinue = () => {
        props.navigation.navigate(ENUM_SCREEN_NAME.SHOPPING_CART_SCREEN)
        zustandMMKVStorage.removeItem("newCart");
        zustandMMKVStorage.removeItem('CartDeferred')
        // console.log(saveCustomer)
        if(saveCustomer){
            if(saveCustomer.IsChecked == true){
                zustandMMKVStorage.setItem('LoyalCustomer',JSON.stringify(saveCustomer))
            }else{
                zustandMMKVStorage.removeItem('LoyalCustomer');

            }
        }
       

    }
      //#endregion
    
      return (
        <View style={styles.container}>
            <CLoading loading={APIGetListCard.loading}></CLoading>
            <CDialog visible={showDialog} onClose={() => setShowDialog(false)} title={'Lỗi'} message={messageDialog} />
          {customerData.length > 0 && <Text style={styles.title}>Thông tin Khách hàng</Text>}
          <ScrollView style={styles.grid}>
          {customerData.map((customer, index) => (
            
              <View key={index} style={styles.gridCustomer} >
                <TouchableOpacity onPress={() => handleCheck(index,customer)}>

             <View style={styles.itemGrid}>
                <Text style={styles.label}>Họ tên khách hàng: </Text>
                <Text numberOfLines={2} style={[styles.bold,styles.label]}>{customer.FullName}</Text>
              </View>
              <View style={styles.itemGrid}>
                <Text style={styles.label}>Mã KHTT: </Text>
                <Text style={styles.label}>{customer.CardNo}</Text>
              </View>
              <View style={styles.itemGrid}>
                <Text style={styles.label}>Số điện thoại: </Text>
                <Text style={[styles.bold,styles.label]}>{customer.Cellphone}</Text>
              </View>

              <View style={styles.itemGrid}>
                <Text style={styles.label}>Chọn</Text>
                <CheckBox
                  tintColors={{ true: palette.DarkGreen, false: palette.DarkGreen }}
                  disabled={false}
                  value={customer.IsChecked}
                  onValueChange={() => handleCheck(index,customer)}
                />
              </View>
            </TouchableOpacity>
            </View>
          ))}
          </ScrollView>

        <View style={styles.footer}>
            <CCustomInput label="Nhập số điện thoại/Tên khách hàng" placeholder="Nhập số điện thoại/Tên khách hàng"  onBlurValue={GetListCard} colorText="red"></CCustomInput>
            {!isKeyboardVisible && <View style={styles.btnArea}>
                <TouchableOpacity style={[styles.btnAction, styles.btnCancel]} onPress={handleBack}>
                    <Text style={styles.textBtn}>ĐÓNG</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.btnAction, styles.btnF7]} onPress={() => props.navigation.navigate(ENUM_SCREEN_NAME.DEFERRED_TRANSACTION_LIST_SCREEN)}>
                    <Text style={styles.textBtn}>F7</Text>
                    <Text style={styles.textBtn}>GDỊCH HOÃN</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.btnAction, styles.btnChooseContinue]} onPress={handleContinue}>
                    <Text style={styles.textBtn}>CHỌN &</Text>
                    <Text style={styles.textBtn}>TIẾP TỤC</Text>
                </TouchableOpacity>
            </View>}
        </View>
        </View>
      );

}

const styles = StyleSheet.create({
    container:{
        flex: 1,
        backgroundColor:'white',
        padding:10,
    },
    title:{
        fontSize:14,
        fontWeight:'bold',
        color:palette.DarkGreen,
        paddingBottom:10,
    },
    grid:{
       marginBottom:130,
    },
    gridCustomer:{
        borderTopWidth:1,
        borderColor:'gray',
    },
    itemGrid: {
        flexDirection: 'row',
        justifyContent: 'flex-start',
        alignItems: 'center',
        padding: 3,
        color: 'black',
    },
    bold:{
        fontWeight:'bold',
    },
    label:{
        color:'black',
        fontSize:14,
        width:170
    },
    footer:{
        position:'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor:'white',
        padding: 10,
    },
    btnArea: {
        flexDirection: 'row',
        paddingTop:10,
        justifyContent:'space-between',
        width:'100%'
    },
    btnAction: {
        backgroundColor: palette.DarkGreen,
        padding: 7,
        borderRadius: 5,
        
        alignItems: 'center',
        justifyContent: 'center',
    },
    btnCancel: {
       width: '19%'
    },
    btnF7: {
        width: '39%'
    },
    btnChooseContinue: {
      width: '39%'
    },
    textBtn: {
        color: 'white',
        fontWeight: 'bold',
        textAlign: 'center',
    },
    
});

export default SrcLoyalCustomer;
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
import { BackHandler, Dimensions, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native"
import MListCardModel from "../shared/models/M-ListCard.model";
import CDialog from "@/shared/components/C-Dialog/C-Dialog";
import { ENumToastType } from "@/shared/enum/toast-type.enum";
import { ENUM_SCREEN_NAME } from "@/shared/enum/screen-name.enum";
import CLoading from "@/shared/components/C-Loading/C-Loading";
import MDetailCardModel from "../shared/models/M-DetailCart.model";
import { useNavigation } from "@react-navigation/native";
import CCustomSwipeList from "@/shared/components/C-CustomSwipeList/CCustomSwipeList";

const getWidth = () => {
    return Dimensions.get('window').width;
}

const getHeight = () => {
    return Dimensions.get('window').height;
}

const SrcDeferredTransactionList: React.FC = (props: any) => {
    const [cartData, setCartData] = useState<MDetailCardModel[]>([])
    const functionCache = zustandMMKVStorage.getItem(ENUM_FUNCTION_NAME.ONLINE_MARKETPLACE_FUNCTION);
    const apiFunction = useApiFunction(functionCache);
    const navigate = useNavigation();

    // api call
    const APIGetListHoldCart = apiFunction.GetListHoldCart();
    
    //variable
    const {showToast} = useToast();

    //Dialog
    const [showDialog, setShowDialog] = React.useState(false)
    const [messageDialog, setMessageDialog] = React.useState('')


    //#region effect
    useEffect(() => {
        GetListHoldCart();
    },[])

    //#endregion

    //#region  function
    const GetListHoldCart = async () => {
            try {
                const result: MReponseModel = await APIGetListHoldCart.fetchData()
                if(result){
                    if(result.ObjectReturn){
                        setCartData(result.ObjectReturn)
                        if(APIGetListHoldCart.loading == false){
                            showToast("Lấy thành công danh sách Giao dịch hoãn",ENumToastType.SUCCESS)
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
    }
    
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

    const handleEditCart = (item) => {
        props.navigation.navigate(ENUM_SCREEN_NAME.SHOPPING_CART_SCREEN);
        zustandMMKVStorage.setItem("CartDeferred",JSON.stringify(item))
    }

    const handleBack = () => {
        navigate.goBack();
    }
    
      //#endregion
    
      return (
        <View style={styles.container}>
            <CLoading loading={APIGetListHoldCart.loading}></CLoading>
            <CDialog visible={showDialog} onClose={() => setShowDialog(false)} title={'Lỗi'} message={messageDialog} />
                <CCustomSwipeList

                    data={cartData}
                    callBackUpdate={handleEditCart}
                    hasSearch={false}
                    showDeleteBtn={false}
                    customTitleLeft={
                        <Text style={styles.title}>Giao dịch</Text>
                    }
                    customTitleRight={` `}
                    customRenderItem={({item}) => (
                        <View style={styles.gridCustomer}>

                        <View style={styles.itemGrid}>
                           <Text style={[styles.label,{fontWeight:'bold',color:palette.DarkGreen}]}>{item.CartNo} <Text style={{fontWeight:'400'}}>{item.CardName ? ` | ${item.CardName}` : '' }</Text></Text>
                         </View>
                         <View style={styles.itemGrid}>
                           <Text style={styles.label}>Thu ngân: {item.StaffName} </Text>
                           <Text style={styles.label}>{item.CartPayment.toLocaleString('en-US')}</Text>
                         </View>
           
                       </View>
                    )}
                />
          {/* {cartData.length > 0 && <Text style={styles.title}>Giao dịch</Text>}
          <ScrollView style={styles.grid}>
          {cartData.map((cart, index) => (
            <View key={index} style={styles.gridCustomer}>

             <View style={styles.itemGrid}>
                <Text style={[styles.label,{fontWeight:'bold',color:palette.DarkGreen}]}>{cart.CartNo} <Text style={{fontWeight:'400'}}>{cart.CardName ? ` | ${cart.CardName}` : '' }</Text></Text>
              </View>
              <View style={styles.itemGrid}>
                <Text style={styles.label}>Thu ngân: {cart.StaffName} </Text>
                <Text style={styles.label}>{cart.CartPayment.toLocaleString('en-US')}</Text>
              </View>

            </View>
          ))}
          </ScrollView> */}

        <View style={styles.footer}>
            <View style={styles.btnArea}>
            <TouchableOpacity style={[styles.btnAction, styles.btnCancel]} onPress={() => handleBack()}>
                <Text style={styles.textBtn}>QUAY VỀ</Text>
            </TouchableOpacity>
            </View>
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
       marginBottom:70,
    },
    gridCustomer:{
        backgroundColor:'white',
        borderTopWidth:1,
        borderColor:'gray',
    },
    itemGrid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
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
        gap:10
    },
    btnAction: {
        backgroundColor: palette.DarkGreen,
        padding: 7,
        borderRadius: 5,
        
        alignItems: 'center',
        justifyContent: 'center',
    },
    btnCancel:{
        padding:15,
        width: getWidth() * 0.5
    },
    textBtn: {
        color: 'white',
        fontWeight: 'bold',
        textAlign: 'center',
    },
    
});


export default SrcDeferredTransactionList;
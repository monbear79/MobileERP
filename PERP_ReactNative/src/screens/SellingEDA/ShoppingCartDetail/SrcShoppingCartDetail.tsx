import CDialog from "@/shared/components/C-Dialog/C-Dialog";
import CLoading from "@/shared/components/C-Loading/C-Loading";
import { useToast } from "@/shared/contexts/toast.context";
import { ENumToastType } from "@/shared/enum/toast-type.enum";
import MReponseModel from "@/shared/models/M-Reponse.model";
import useApiFunction from "@/shared/services/hooks/useApiFunction";
import Validator from "@/shared/utils/dataValidate";
import { palette } from "@/theme/themes";
import { useNavigation } from "@react-navigation/native";
import React, { useEffect, useState } from "react";
import { BackHandler, Dimensions, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native"
import MDetailCardModel from "../shared/models/M-DetailCart.model";
import { ENUM_FUNCTION_NAME } from "@/shared/enum/function-name.enum";
import { zustandMMKVStorage } from "@/shared/utils/storage";
import MProductModel from "../shared/models/M-Product.model";
import { ENUM_SCREEN_NAME } from "@/shared/enum/screen-name.enum";

const getWidth = () => {
    return Dimensions.get('window').width;
}

const getHeight = () => {
    return Dimensions.get('window').height;
}

const SrcShoppingCartDetail: React.FC = (props: any) => {
    {
    const [productData, setProductData] = useState<MProductModel[]>([])
    const functionCache = zustandMMKVStorage.getItem(ENUM_FUNCTION_NAME.ONLINE_MARKETPLACE_FUNCTION);
    const apiFunction = useApiFunction(functionCache);
    const navigate = useNavigation();
    const cart = props.route.params
    // api call
    const APIGetCartDetails = apiFunction.GetCartDetails();
    
    //variable
    const {showToast} = useToast();

    //Dialog
    const [showDialog, setShowDialog] = React.useState(false)
    const [messageDialog, setMessageDialog] = React.useState('')


    //#region effect
    useEffect(() => {
        GetCartDetails();
    },[])

    //#endregion

    //#region  function
    const GetCartDetails = async () => {
        try {
    
            const result: MReponseModel = await APIGetCartDetails.fetchData(cart)
            if(result){
                if(result.ObjectReturn){
                    setProductData(result.ObjectReturn)
                    console.log(result.ObjectReturn)
                    if(APIGetCartDetails.loading == false){
                        showToast("Lấy thành công danh sách sản phẩm trong giỏ hàng",ENumToastType.SUCCESS)
                    }
                }
                else{
                    if(result.StatusCode && result.StatusCode != 0 || Validator.hasValue(result.ErrorString)){
                        setShowDialog(true)
                        setMessageDialog(result.ErrorString);
                    }else{
                        showToast("Không tìm thấy sản phẩm nào trong giỏ")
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

    const handleBack = () => {
        props.navigation.navigate(ENUM_SCREEN_NAME.SHOPPING_CART_SCREEN)
    }
    const navigateBill = () => {
        props.navigation.navigate(ENUM_SCREEN_NAME.CART_CHECKOUT_SCREEN,cart)
    }
    
      //#endregion
    
      return (
        <View style={styles.container}>
            <CLoading loading={APIGetCartDetails.loading}></CLoading>
            <CDialog visible={showDialog} onClose={() => setShowDialog(false)} title={'Lỗi'} message={messageDialog} />
          {productData.length > 0 && 
          <View style={{flexDirection:'row', justifyContent:'space-between'}}>  
            <Text style={styles.title}>Tên sản phẩm
                <Text style={{color:palette.Red_500}}>  | SKU: {cart ? cart.TotalSKU : 0}</Text>
                <Text style={{color:palette.Light_Blue}}>  | SL: {cart ? cart.TotalQuantity: 0}</Text>
           </Text>
           
           <Text style={{color:palette.DarkGreen,fontWeight:'bold'}}>SL quét</Text>
           </View>
        
          
          }
          <ScrollView style={styles.grid}>
          {productData.map((product, index) => (
            <View key={index} style={styles.gridCustomer}>

             <View style={styles.itemGrid}>
                <Text style={[styles.label,{fontWeight:'bold', color: product.QuantityBase != product.Quantity && product.Quantity == 0  ? palette.Red_500 : palette.Black}]}>{product.Barcode}</Text>
                <Text style={{color: product.QuantityBase != product.Quantity && product.Quantity == 0 ? palette.Red_500 : palette.DarkGreen}}>{product.Quantity + ' x ' + product.Price.toLocaleString('en-US')}</Text>
              </View>
              <View style={styles.itemGrid}>
                <Text  style={[styles.label,{width:getWidth()* 0.7,paddingBottom:5,
                    color: product.QuantityBase != product.Quantity && product.Quantity == 0 ? palette.Red_500 : palette.Black
                }]}>{product.ProductName} </Text>
              <View style={{flexDirection:'row', gap:15}}>
                <Text 
                    style={{
                        color: palette.Red_500,
                        textDecorationLine: 'line-through',
                        fontWeight: 'bold', 
                        textDecorationStyle: 'solid',
                        opacity: product.QuantityBase != product.Quantity && product.Quantity == 0 
                            ? 1 
                            : 0
                    }}
                >
                    {product.QuantityBase || ' '}
                </Text>
                <Text 
                    style={{
                        color: product.QuantityBase != product.Quantity && product.Quantity == 0 
                            ? palette.Red_500 
                            : palette.Black,
                        textDecorationLine: 'line-through',
                        textAlign: "center",
                        opacity: product.PriceBase != product.Price 
                            ? 1 
                            : 0
                    }}
                >
                    {product.PriceBase?.toLocaleString('en-US') || ' '}
                </Text>
            </View>
                </View>

            </View>
          ))}
          </ScrollView>

        <View style={styles.footer}>
            <View style={styles.btnArea}>
            <TouchableOpacity style={[styles.btnAction, styles.btnCancel]} onPress={() => handleBack()}>
                <Text style={styles.textBtn}>QUAY VỀ</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.btnAction,styles.btnReturn, cart.Quantity,cart.TotalSKU > 0 && cart.TotalQuantity > 0  && cart.IsProcess ? {} : {pointerEvents: 'none', opacity: 0.7}]} onPress={() => props.navigation.navigate(ENUM_SCREEN_NAME.REFUND_PRODUCT_SCREEN,cart)}>
                <Text style={styles.textBtn}>TRẢ HÀNG</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.btnAction, styles.btnF9,cart.TotalSKU > 0 && cart.TotalQuantity > 0 && cart.IsProcess ? {} : {pointerEvents: 'none', opacity: 0.7}]} onPress={navigateBill}>
                <Text style={styles.textBtn}>F9</Text>
                <Text style={styles.textBtn}>THANH TOÁN</Text>
            </TouchableOpacity>
            </View>
        </View>
        </View>
      );
    }
};
  


const styles = StyleSheet.create({
    container:{
        flex: 1,
        backgroundColor:'white',
        padding:10,
    },
    title:{
        fontSize:14,
        fontWeight:'bold',
        color:'black',
        paddingBottom:5,
    },
    grid:{
       marginBottom:80,
    },
    gridCustomer:{
        borderTopWidth:1,
        borderColor:'gray',
    },
    itemGrid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        // paddingTop: 3,
        // paddingBottom: 3,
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
        paddingTop:0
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
    btnCancel:{
        width: '29%'
    },
    btnReturn:{
        width: '29%'
    },
    btnF9:{
        width: '39%'
    },
    textBtn: {
        color: 'white',
        fontWeight: 'bold',
        textAlign: 'center',
    },
    
});


export default SrcShoppingCartDetail;